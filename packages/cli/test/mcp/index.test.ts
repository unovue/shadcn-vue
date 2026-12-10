import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { detectPackageManager } from 'nypm'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createServer, server } from '../../src/mcp'
import { getRegistryItems, searchRegistries } from '../../src/registry'
import { getRegistriesConfig } from '../../src/registry/api'

vi.mock('nypm', () => ({ detectPackageManager: vi.fn() }))
vi.mock('@/src/registry', () => ({
  searchRegistries: vi.fn(),
  getRegistryItems: vi.fn(),
}))
vi.mock('@/src/registry/api', () => ({
  getRegistriesConfig: vi.fn().mockResolvedValue({ registries: { '@shadcn': 'https://example.com/r/{name}.json' } }),
}))

describe('mcp search and list add commands', () => {
  const client = new Client({ name: 'mcp-test', version: '1.0.0' })

  beforeAll(async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await server.connect(serverTransport)
    await client.connect(clientTransport)
  })

  beforeEach(() => {
    vi.mocked(detectPackageManager).mockResolvedValue({ name: 'pnpm', command: 'pnpm' })
    vi.mocked(searchRegistries).mockResolvedValue({
      pagination: { total: 5, offset: 1, limit: 2, hasMore: true },
      items: [
        { name: 'button', type: 'registry:ui', description: 'A button', registry: '@shadcn', addCommandArgument: '@shadcn/button' },
        { name: 'card', type: 'registry:ui', registry: '@shadcn', addCommandArgument: '@shadcn/card' },
      ],
    })
  })

  afterAll(async () => {
    await client.close()
    await server.close()
  })

  it.each(['search_items_in_registries', 'list_items_in_registries'])(
    '%s resolves add commands and preserves item order and pagination',
    async (name) => {
      const result = await client.callTool({
        name,
        arguments: { registries: ['@shadcn'], query: 'button', limit: 2, offset: 1 },
      })

      expect(result.isError).not.toBe(true)
      expect(result.content).toEqual([{
        type: 'text',
        text: expect.stringContaining('- button (registry:ui) - A button [@shadcn] \n  Add command: `pnpm shadcn-vue add @shadcn/button`\n\n- card (registry:ui) [@shadcn] \n  Add command: `pnpm shadcn-vue add @shadcn/card`'),
      }])
      expect(result.content).toEqual([{
        type: 'text',
        text: expect.stringContaining('Showing items 2-3 of 5:'),
      }])
      expect(result.content).toEqual([{
        type: 'text',
        text: expect.stringContaining('More items available. Use offset: 3 to see the next page.'),
      }])
    },
  )

  it.each(['search_items_in_registries', 'list_items_in_registries'])(
    '%s returns command-generation failures as MCP errors',
    async (name) => {
      vi.mocked(detectPackageManager).mockRejectedValue(new Error('Package manager detection failed'))

      const result = await client.callTool({
        name,
        arguments: { registries: ['@shadcn'], query: 'button' },
      })

      expect(result).toMatchObject({
        isError: true,
        content: [{ type: 'text', text: 'Error: Package manager detection failed' }],
      })
    },
  )
})

describe('createServer cwd option', () => {
  const cwd = '/project/app'

  async function connect(options?: Parameters<typeof createServer>[0]) {
    const mcpServer = createServer(options)
    const mcpClient = new Client({ name: 'mcp-cwd-test', version: '1.0.0' })
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await mcpServer.connect(serverTransport)
    await mcpClient.connect(clientTransport)
    return {
      client: mcpClient,
      close: async () => {
        await mcpClient.close()
        await mcpServer.close()
      },
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(detectPackageManager).mockResolvedValue({ name: 'pnpm', command: 'pnpm' })
    vi.mocked(getRegistriesConfig).mockResolvedValue({
      registries: {
        '@shadcn': 'https://example.com/r/{name}.json',
        '@acme': 'https://acme.com/r/{name}.json',
      },
    })
    vi.mocked(searchRegistries).mockResolvedValue({
      pagination: { total: 1, offset: 0, limit: 20, hasMore: false },
      items: [
        { name: 'button', type: 'registry:ui', registry: '@acme', addCommandArgument: '@acme/button' },
      ],
    })
    vi.mocked(getRegistryItems).mockResolvedValue([
      { name: 'button', type: 'registry:ui', files: [] },
    ] as any)
  })

  it('reads registries and detects the package manager from the cwd option', async () => {
    const { client: mcpClient, close } = await connect({ cwd })

    try {
      const result = await mcpClient.callTool({ name: 'get_project_registries', arguments: {} })

      expect(result.isError).not.toBe(true)
      expect(result.content).toEqual([{
        type: 'text',
        text: expect.stringContaining('- @acme'),
      }])
      expect(getRegistriesConfig).toHaveBeenCalledWith(cwd)
      expect(detectPackageManager).toHaveBeenCalledWith(cwd)
      expect(detectPackageManager).not.toHaveBeenCalledWith(process.cwd())
    }
    finally {
      await close()
    }
  })

  it.each([
    ['search_items_in_registries', { registries: ['@acme'], query: 'button' }],
    ['list_items_in_registries', { registries: ['@acme'] }],
    ['view_items_in_registries', { items: ['@acme/button'] }],
    ['get_item_examples_from_registries', { registries: ['@acme'], query: 'button' }],
  ])('%s reads registries from the cwd option', async (name, args) => {
    const { client: mcpClient, close } = await connect({ cwd })

    try {
      const result = await mcpClient.callTool({ name, arguments: args })

      expect(result.isError).not.toBe(true)
      expect(getRegistriesConfig).toHaveBeenCalledWith(cwd)
      expect(getRegistriesConfig).not.toHaveBeenCalledWith(process.cwd())
    }
    finally {
      await close()
    }
  })

  it.each([
    ['search_items_in_registries', { registries: ['@acme'], query: 'button' }],
    ['get_add_command_for_items', { items: ['@acme/button'] }],
  ])('%s builds add commands for the cwd option', async (name, args) => {
    const { client: mcpClient, close } = await connect({ cwd })

    try {
      const result = await mcpClient.callTool({ name, arguments: args })

      expect(result.isError).not.toBe(true)
      expect(result.content).toEqual([{
        type: 'text',
        text: expect.stringContaining('pnpm shadcn-vue add @acme/button'),
      }])
      expect(detectPackageManager).toHaveBeenCalledWith(cwd)
      expect(detectPackageManager).not.toHaveBeenCalledWith(process.cwd())
    }
    finally {
      await close()
    }
  })

  it('defaults to process.cwd() when no cwd is given', async () => {
    const { client: mcpClient, close } = await connect()

    try {
      await mcpClient.callTool({ name: 'get_project_registries', arguments: {} })

      expect(getRegistriesConfig).toHaveBeenCalledWith(process.cwd())
      expect(detectPackageManager).toHaveBeenCalledWith(process.cwd())
    }
    finally {
      await close()
    }
  })
})
