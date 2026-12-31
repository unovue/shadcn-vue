import type { CodemodPlugin } from 'vue-metamorph'
import type { TransformOpts } from '.'

// The nodes that hold the path of a module: `import ... from`, `export ... from`,
// `import()` and the type `import().Foo`.
const MODULE_SPECIFIER_PARENTS = [
  'ImportDeclaration',
  'ExportNamedDeclaration',
  'ExportAllDeclaration',
  'ImportExpression',
  'TSImportType',
]

// `@/lib/utils`, also as the path of a registry style.
const UTILS_PATH = /^@\/(?:registry\/[^/]+\/)?lib\/utils$/

export function transformImport(opts: TransformOpts): CodemodPlugin {
  return {
    type: 'codemod',
    name: 'modify import based on user config',

    transform({ scriptASTs, utils: { traverseScriptAST } }) {
      let transformCount = 0
      const { config, isRemote } = opts

      const utilsAlias = config.aliases?.utils
      const workspaceAlias
        = typeof utilsAlias === 'string' && utilsAlias.includes('/')
          ? utilsAlias.split('/')[0]
          : '@'
      const utilsImport = `${workspaceAlias}/lib/utils`

      for (const scriptAST of scriptASTs) {
        traverseScriptAST(scriptAST, {
          visitLiteral(path) {
            if (typeof path.node.value === 'string') {
              const parent = path.parent.value

              if (MODULE_SPECIFIER_PARENTS.includes(parent.type)) {
                const sourcePath = path.node.value
                const updatedImport = updateImportAliases(sourcePath, config, isRemote)

                if (updatedImport !== sourcePath) {
                  path.node.value = updatedImport
                  transformCount++
                }

                // Replace `import { cn } from "@/lib/utils"` or `await import("@/lib/utils")`
                if ((utilsImport === updatedImport || updatedImport === '@/lib/utils' || UTILS_PATH.test(sourcePath))
                  && config.aliases.utils
                  && takesCn(path.parent)) {
                  path.node.value = config.aliases.utils
                  transformCount++
                }
              }
            }
            return this.traverse(path)
          },
        })
      }

      return transformCount
    },
  }
}

// Whether `cn` can come from this import. When it takes the whole module, such as `export *`
// or `await import()`, it can.
function takesCn(parentPath: any): boolean {
  const { type, specifiers, qualifier } = parentPath.value

  if (type === 'TSImportType') {
    return !qualifier || qualifier.name === 'cn'
  }

  if (type === 'ImportExpression') {
    const user = parentPath.parent?.value

    if (user?.type === 'AwaitExpression') {
      const target = parentPath.parent.parent?.value

      // `(await import()).cn` or `const { cn } = await import()`
      return target?.type === 'MemberExpression' && !target.computed
        ? target.property.name === 'cn'
        : patternTakesCn(target?.id)
    }

    // `import().then(({ cn }) => {})`
    if (user?.type === 'MemberExpression' && user.property.name === 'then') {
      return patternTakesCn(parentPath.parent.parent?.value.arguments?.[0]?.params?.[0])
    }

    return true
  }

  return specifiers?.some((specifier: any) =>
    specifier.type === 'ImportNamespaceSpecifier'
    || isCn(specifier.imported ?? specifier.local)) ?? true
}

function patternTakesCn(pattern: any): boolean {
  return pattern?.type !== 'ObjectPattern'
    || pattern.properties.some((property: any) =>
      property.type !== 'Property' || isCn(property.key))
}

// The name `cn`, or the string `"cn"`.
function isCn(name: any): boolean {
  return (name?.name ?? name?.value) === 'cn'
}

function updateImportAliases(
  moduleSpecifier: string,
  config: TransformOpts['config'],
  isRemote: boolean = false,
) {
  // Not a local import.
  if (!moduleSpecifier.startsWith('@/') && !isRemote) {
    return moduleSpecifier
  }

  // This treats the remote as coming from a faux registry.
  if (isRemote && moduleSpecifier.startsWith('@/')) {
    moduleSpecifier = moduleSpecifier.replace(/^@\//, `@/registry/new-york/`)
  }

  // Normalize `@/styles/<style>/` paths to `@/registry/<style>/` so the
  // matching logic below handles them. The build pipeline for per-style
  // registries rewrites `@/registry/bases/reka/` → `@/styles/reka-<style>/`
  // but the CLI transform only knows about `@/registry/` prefixes.
  if (moduleSpecifier.match(/^@\/styles\//)) {
    moduleSpecifier = moduleSpecifier.replace(/^@\/styles\//, '@/registry/')
  }

  // Not a registry import.
  if (!moduleSpecifier.startsWith('@/registry/')) {
    // We fix the alias and return.
    const alias = config.aliases.components.split('/')[0]
    return moduleSpecifier.replace(/^@\//, `${alias}/`)
  }

  if (moduleSpecifier.match(/^@\/registry\/(.+)\/ui/)) {
    return moduleSpecifier.replace(
      /^@\/registry\/(.+)\/ui/,
      config.aliases.ui ?? `${config.aliases.components}/ui`,
    )
  }

  if (
    config.aliases.components
    && moduleSpecifier.match(/^@\/registry\/(.+)\/components/)
  ) {
    return moduleSpecifier.replace(
      /^@\/registry\/(.+)\/components/,
      config.aliases.components,
    )
  }

  if (config.aliases.lib && moduleSpecifier.match(/^@\/registry\/(.+)\/lib/)) {
    return moduleSpecifier.replace(
      /^@\/registry\/(.+)\/lib/,
      config.aliases.lib,
    )
  }

  if (
    config.aliases.composables
    && moduleSpecifier.match(/^@\/registry\/(.+)\/composables/)
  ) {
    return moduleSpecifier.replace(
      /^@\/registry\/(.+)\/composables/,
      config.aliases.composables,
    )
  }

  return moduleSpecifier.replace(
    /^@\/registry\/[^/]+/,
    config.aliases.components,
  )
}
