import type { CodemodPlugin } from 'vue-metamorph'
import type { TransformOpts } from '.'
import { promises as fs } from 'node:fs'

const FONT_HEADING_CLASS = 'cn-font-heading'

// Transforms the cn-font-heading class of titles.
// If the project's CSS defines --font-heading, replaces it with font-heading.
// Otherwise, removes it, because Tailwind has no such utility then.
export async function transformFont(opts: TransformOpts): Promise<CodemodPlugin> {
  const hasFontHeading = opts.raw.includes(FONT_HEADING_CLASS)
    && /--font-heading\s*:/.test(await readCss(opts.config.resolvedPaths.tailwindCss))

  const processClassString = (classString: string) => hasFontHeading
    ? classString.replace(/\bcn-font-heading\b/g, 'font-heading')
    : classString.replace(/\bcn-font-heading\s|\s?\bcn-font-heading$/g, '')

  return {
    type: 'codemod',
    name: 'transform heading font class',

    transform({ scriptASTs, sfcAST, utils: { traverseScriptAST, traverseTemplateAST } }) {
      let transformCount = 0

      const processNode = (node: { value?: unknown }) => {
        if (typeof node.value === 'string' && node.value.includes(FONT_HEADING_CLASS)) {
          node.value = processClassString(node.value)
          transformCount++
        }
      }

      for (const scriptAST of scriptASTs) {
        traverseScriptAST(scriptAST, {
          visitLiteral(path) {
            processNode(path.node)
            return this.traverse(path)
          },
        })
      }

      if (sfcAST) {
        traverseTemplateAST(sfcAST, {
          enterNode(node) {
            // A string in a bound attribute, or a static class attribute
            if (
              node.type === 'Literal'
              || (node.type === 'VLiteral' && node.parent.key.name === 'class')
            ) {
              processNode(node)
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

function readCss(path: string) {
  return fs.readFile(path, 'utf8').catch(() => '')
}
