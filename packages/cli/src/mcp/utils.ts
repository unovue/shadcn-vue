import type { z } from 'zod'
import type { registryItemSchema, searchResultsSchema } from '@/src/schema'
import { detectPackageManager } from 'nypm'
import { getRegistriesConfig } from '@/src/registry/api'

const SHADCN_CLI_COMMAND = 'shadcn-vue'

export async function npxShadcnVue(command: string, cwd = process.cwd()) {
  const packageRunner = await detectPackageManager(cwd)

  return `${packageRunner?.name} ${SHADCN_CLI_COMMAND} ${command}`
}

export async function getMcpConfig(cwd = process.cwd()) {
  const config = await getRegistriesConfig(cwd)

  return {
    registries: config.registries,
  }
}

/**
 * Formats registry search or list results with resolved add commands and pagination.
 * Awaits command generation while preserving item order and metadata.
 *
 * @param results - Registry items and their pagination information.
 * @param options - Optional heading details and project directory.
 * @param options.query - Search query to include in the heading.
 * @param options.registries - Registry names to include in the heading.
 * @param options.cwd - Project directory used to detect the package manager for add commands.
 * @returns Formatted MCP response text, including a next-page hint when available.
 */
export async function formatSearchResultsWithPagination(
  results: z.infer<typeof searchResultsSchema>,
  options?: {
    query?: string
    registries?: string[]
    cwd?: string
  },
) {
  const { query, registries, cwd } = options || {}

  const formattedItems = await Promise.all(results.items.map(async (item) => {
    const parts: string[] = [`- ${item.name}`]

    if (item.type) {
      parts.push(`(${item.type})`)
    }

    if (item.description) {
      parts.push(`- ${item.description}`)
    }

    if (item.registry) {
      parts.push(`[${item.registry}]`)
    }

    parts.push(
      `\n  Add command: \`${await npxShadcnVue(`add ${item.addCommandArgument}`, cwd)}\``,
    )

    return parts.join(' ')
  }))

  let header = `Found ${results.pagination.total} items`
  if (query) {
    header += ` matching "${query}"`
  }
  if (registries && registries.length > 0) {
    header += ` in registries ${registries.join(', ')}`
  }
  header += ':'

  const showingRange = `Showing items ${
    results.pagination.offset + 1
  }-${Math.min(
    results.pagination.offset + results.pagination.limit,
    results.pagination.total,
  )} of ${results.pagination.total}:`

  let output = `${header}\n\n${showingRange}\n\n${formattedItems.join('\n\n')}`

  if (results.pagination.hasMore) {
    output += `\n\nMore items available. Use offset: ${
      results.pagination.offset + results.pagination.limit
    } to see the next page.`
  }

  return output
}

export function formatRegistryItems(
  items: z.infer<typeof registryItemSchema>[],
) {
  return items.map((item) => {
    const parts: string[] = [
      `## ${item.name}`,
      item.description ? `\n${item.description}\n` : '',
      item.type ? `**Type:** ${item.type}` : '',
      item.files && item.files.length > 0
        ? `**Files:** ${item.files.length} file(s)`
        : '',
      item.dependencies && item.dependencies.length > 0
        ? `**Dependencies:** ${item.dependencies.join(', ')}`
        : '',
      item.devDependencies && item.devDependencies.length > 0
        ? `**Dev Dependencies:** ${item.devDependencies.join(', ')}`
        : '',
    ]
    return parts.filter(Boolean).join('\n')
  })
}

export function formatItemExamples(
  items: z.infer<typeof registryItemSchema>[],
  query: string,
) {
  const sections = items.map((item) => {
    const parts: string[] = [
      `## Example: ${item.name}`,
      item.description ? `\n${item.description}\n` : '',
    ]

    if (item.files?.length) {
      item.files.forEach((file) => {
        if (file.content) {
          parts.push(`### Code (${file.path}):\n`)
          parts.push('```tsx')
          parts.push(file.content)
          parts.push('```')
        }
      })
    }

    return parts.filter(Boolean).join('\n')
  })

  const header = `# Usage Examples\n\nFound ${items.length} example${
    items.length > 1 ? 's' : ''
  } matching "${query}":\n`

  return header + sections.join('\n\n---\n\n')
}
