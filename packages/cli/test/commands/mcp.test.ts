import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { detectPackageManager } from 'nypm'
import path from 'pathe'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { mcp } from '../../src/commands/mcp'
import { server } from '../../src/mcp'
import { searchRegistries } from '../../src/registry'
import { getRegistriesConfig } from '../../src/registry/api'

vi.mock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
  StdioServerTransport: class {},
}))
vi.mock('@/src/utils/env-loader', () => ({ loadEnvFiles: vi.fn() }))
vi.mock('nypm', () => ({ detectPackageManager: vi.fn() }))
vi.mock('@/src/registry', () => ({
  searchRegistries: vi.fn(),
  getRegistryItems: vi.fn(),
}))
vi.mock('@/src/registry/api', () => ({
  getRegistriesConfig: vi.fn(),
}))

describe('mcp --cwd', () => {
  const client = new Client({ name: 'mcp-test', version: '1.0.0' })
  const projectDir = path.resolve('fixtures-app')

  beforeAll(async () => {
    vi.mocked(getRegistriesConfig).mockResolvedValue({
      registries: {
        '@shadcn': 'https://example.com/r/{name}.json',
        '@acme': 'https://acme.example/r/{name}.json',
      },
    })
    vi.mocked(detectPackageManager).mockResolvedValue({ name: 'pnpm', command: 'pnpm' } as never)
    vi.mocked(searchRegistries).mockResolvedValue({
      pagination: { total: 1, offset: 0, limit: 20, hasMore: false },
      items: [{ name: 'button', type: 'registry:ui', registry: '@acme', addCommandArgument: '@acme/button' }],
    })

    // The command connects the server to stdio; connect it to the test client instead.
    vi.spyOn(server, 'connect').mockResolvedValueOnce(undefined)
    await mcp.parseAsync(['--cwd', 'fixtures-app'], { from: 'user' })

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await server.connect(serverTransport)
    await client.connect(clientTransport)
  })

  afterAll(async () => {
    await client.close()
    await server.close()
  })

  it('reads the project registries from the --cwd directory', async () => {
    const result = await client.callTool({ name: 'get_project_registries', arguments: {} })

    expect(result.isError).not.toBe(true)
    expect(getRegistriesConfig).toHaveBeenCalledWith(projectDir)
    expect(getRegistriesConfig).not.toHaveBeenCalledWith(process.cwd())
  })

  it('detects the package manager in the --cwd directory', async () => {
    const result = await client.callTool({
      name: 'list_items_in_registries',
      arguments: { registries: ['@acme'] },
    })

    expect(result.isError).not.toBe(true)
    expect(detectPackageManager).toHaveBeenCalledWith(projectDir)
    expect(getRegistriesConfig).toHaveBeenLastCalledWith(projectDir)
  })
})
