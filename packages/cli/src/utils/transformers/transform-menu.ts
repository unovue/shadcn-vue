import type { CodemodPlugin } from 'vue-metamorph'
import type { TransformOpts } from '.'

const TRANSLUCENT_CLASSES
  = 'animate-none! relative bg-popover/70 before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 **:data-[slot$=-item]:focus:bg-foreground/10 **:data-[slot$=-item]:data-highlighted:bg-foreground/10 **:data-[slot$=-separator]:bg-foreground/5 **:data-[slot$=-trigger]:focus:bg-foreground/10 **:data-[slot$=-trigger]:aria-expanded:bg-foreground/10! **:data-[variant=destructive]:focus:bg-foreground/10! **:data-[variant=destructive]:text-accent-foreground! **:data-[variant=destructive]:**:text-accent-foreground!'

const MENU_CLASS_RE = /cn-menu-(?:target|translucent)/g

function hasMenuClass(value: string) {
  return value.includes('cn-menu-target') || value.includes('cn-menu-translucent')
}

// Transforms cn-menu-target and cn-menu-translucent classes based on config.menuColor.
// If menuColor is inverted, replaces cn-menu-target with "dark"; if it is translucent, inlines the .cn-menu-translucent styles.
// Otherwise, removes the placeholders entirely.
export function transformMenu(opts: TransformOpts): CodemodPlugin {
  return {
    type: 'codemod',
    name: 'transform menu color classes',

    transform({ scriptASTs, sfcAST, utils: { traverseScriptAST, traverseTemplateAST } }) {
      let transformCount = 0
      const { config } = opts
      const menuColor = config.menuColor

      const replacements: Record<string, string> = {
        'cn-menu-target': menuColor === 'inverted' || menuColor === 'inverted-translucent' ? 'dark' : '',
        'cn-menu-translucent': menuColor === 'default-translucent' || menuColor === 'inverted-translucent' ? TRANSLUCENT_CLASSES : '',
      }

      const processClassString = (classString: string): string => {
        if (!hasMenuClass(classString)) {
          return classString
        }

        let removed = false

        // Replace each placeholder with its replacement value.
        let newText = classString.replace(MENU_CLASS_RE, (placeholder) => {
          const replacement = replacements[placeholder]
          removed ||= !replacement
          return replacement
        })

        // Clean up extra spaces if we removed a class.
        if (removed) {
          // Remove double spaces.
          newText = newText.replace(/\s{2,}/g, ' ')
          // Clean up leading/trailing spaces.
          newText = newText.trim()
        }

        return newText
      }

      for (const scriptAST of scriptASTs) {
        traverseScriptAST(scriptAST, {
          visitLiteral(path) {
            // Skip import declarations
            if (path.parent.value.type === 'ImportDeclaration') {
              return this.traverse(path)
            }

            if (typeof path.node.value === 'string' && hasMenuClass(path.node.value)) {
              const original = path.node.value
              const processed = processClassString(original)

              if (processed !== original) {
                path.node.value = processed
                transformCount++
              }
            }

            return this.traverse(path)
          },

          visitJSXAttribute(path) {
            const attrName = path.node.name?.name
            if (attrName !== 'className') {
              return this.traverse(path)
            }

            const value = path.node.value
            if (!value) {
              return this.traverse(path)
            }

            // Handle string literal
            if (value.type === 'Literal' && typeof value.value === 'string') {
              if (hasMenuClass(value.value)) {
                const original = value.value
                const processed = processClassString(original)

                if (processed !== original) {
                  value.value = processed
                  transformCount++
                }
              }
            }

            return this.traverse(path)
          },
        })
      }

      if (sfcAST) {
        traverseTemplateAST(sfcAST, {
          enterNode(node) {
            // Handle static class attributes
            if (node.type === 'VLiteral' && typeof node.value === 'string') {
              if (node.parent?.type === 'VAttribute'
                && node.parent.key?.type === 'VIdentifier'
                && ['class', 'className'].includes(node.parent.key.name)) {
                if (hasMenuClass(node.value)) {
                  const cleanValue = node.value.replace(/"/g, '')
                  const processed = processClassString(cleanValue)

                  if (processed !== cleanValue) {
                    // vue-eslint-parser's VLiteral.value stores the inner text
                    // unquoted; vue-metamorph re-wraps it on serialization.
                    // Don't add literal `"` chars here or they get double-quoted.
                    node.value = processed
                    transformCount++
                  }
                }
              }
            }
            // Handle bound class attributes
            else if (node.type === 'Literal' && typeof node.value === 'string') {
              if (hasMenuClass(node.value)) {
                const original = node.value
                const processed = processClassString(original)

                if (processed !== original) {
                  node.value = processed
                  transformCount++
                }
              }
            }
          },
          leaveNode() {
          },
        })
      }

      return transformCount
    },
  }
}
