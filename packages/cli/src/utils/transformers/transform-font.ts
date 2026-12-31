import type { CodemodPlugin } from 'vue-metamorph'
import type { TransformOpts } from '.'
import { promises as fs } from 'node:fs'

const FONT_HEADING_CLASS = 'cn-font-heading'
// Whole class names, with or without variants, so that my-cn-font-heading and import paths don't match.
const RE_FONT_HEADING = /(?<!\S)(\S+:)?cn-font-heading(?!\S)/g
const RE_FONT_HEADING_WITH_SPACE = /\s+(?:\S+:)?cn-font-heading(?!\S)|^(?:\S+:)?cn-font-heading(?:\s+|$)/g

// Transforms the cn-font-heading class of titles.
// If the project's CSS defines --font-heading, replaces it with font-heading.
// Otherwise, removes it, because Tailwind has no such utility then.
export async function transformFont(opts: TransformOpts): Promise<CodemodPlugin> {
  const hasFontHeading = opts.raw.includes(FONT_HEADING_CLASS)
    && /--font-heading\s*:/.test(await readCss(opts.config.resolvedPaths.tailwindCss))

  const processClassString = (classString: string) => hasFontHeading
    ? classString.replace(RE_FONT_HEADING, '$1font-heading')
    : classString.replace(RE_FONT_HEADING_WITH_SPACE, '')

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
