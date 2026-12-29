import type { CodemodPlugin } from 'vue-metamorph'
import { transform } from 'vue-metamorph'

// Before `lt;` or `#38;`, a bare `&` starts a character reference, so that one stays escaped.
const ESCAPED_AMPERSAND_RE = /&amp;(?!#|[a-z\d]+(?![a-z\d=]))/gi

/**
 * vue-metamorph prints `&` as `&amp;` in a static class that a plugin changes.
 * Tailwind CSS reads class names from the source text and does not decode it.
 * An attribute that no plugin changes stays as its author wrote it.
 */
export function runCodemods(source: string, filename: string, plugins: CodemodPlugin[]) {
  return transform(source, filename, plugins).code.replace(
    /(?<=\s)class(?:es)?="[^"]*"/g,
    attribute => source.includes(attribute) ? attribute : attribute.replace(ESCAPED_AMPERSAND_RE, '&'),
  )
}
