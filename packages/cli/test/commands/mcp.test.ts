import type { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { detectPackageManager } from 'nypm'
import path from 'pathe'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { mcp } from '../../src/commands/mcp'
import { createServer } from '../../src/mcp'
import { getRegistriesConfig } from '../../src/registry/api'
import { loadEnvFiles } from '../../src/utils/env-loader'
import { handleError } from '../../src/utils/handle-error'

// The command connects to stdio; a no-op transport lets the real connect() succeed.
vi.mock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
  StdioServerTransport: class {
    onclose?: () => void
    start = vi.fn(async () => {})
    send = vi.fn(async () => {})
    // Like a real transport, report the close so the server detaches from it.
    close = vi.fn(async () => this.onclose?.())
  },
}))
vi.mock('@/src/utils/env-loader', () => ({ loadEnvFiles: vi.fn() }))
// The real handler calls process.exit; a mock lets errors fail the test instead.
vi.mock('@/src/utils/handle-error', () => ({ handleError: vi.fn() }))
vi.mock('nypm', () => ({ detectPackageManager: vi.fn() }))
vi.mock('@/src/registry/api', () => ({ getRegistriesConfig: vi.fn() }))
// Pass-through spy: real createServer, so the test can reach the instance the command built.
vi.mock('@/src/mcp', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/src/mcp')>()
  return { ...actual, createServer: vi.fn(actual.createServer) }
})

describe('mcp command', () => {
  const client = new Client({ name: 'mcp-command-test', version: '1.0.0' })
  let server: Server | undefined

  afterAll(async () => {
    await client.close()
    await server?.close()
  })

  it('reads the project from a relative --cwd', async () => {
    const projectDir = path.resolve('app')
    vi.mocked(detectPackageManager).mockResolvedValue({ name: 'pnpm', command: 'pnpm' })
    vi.mocked(getRegistriesConfig).mockResolvedValue({
      registries: {
        '@shadcn': 'https://example.com/r/{name}.json',
        '@acme': 'https://acme.com/r/{name}.json',
      },
    })

    await mcp.parseAsync(['--cwd', 'app'], { from: 'user' })

    expect(handleError).not.toHaveBeenCalled()
    expect(loadEnvFiles).toHaveBeenCalledWith(projectDir)
    expect(createServer).toHaveBeenCalledTimes(1)

    // Move the server the command started from the stub stdio transport to a test client.
    server = vi.mocked(createServer).mock.results[0]!.value as Server
    await server.close()
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await server.connect(serverTransport)
    await client.connect(clientTransport)

    const result = await client.callTool({ name: 'get_project_registries', arguments: {} })

    expect(result.isError).not.toBe(true)
    expect(result.content).toEqual([{
      type: 'text',
      text: expect.stringContaining('- @acme'),
    }])
    expect(getRegistriesConfig).toHaveBeenCalledWith(projectDir)
    expect(getRegistriesConfig).not.toHaveBeenCalledWith(process.cwd())
  })
})
