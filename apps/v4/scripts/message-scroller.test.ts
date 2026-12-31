import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, reactive } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { provideMessageScroller as provideReka } from '../registry/bases/reka/ui/message-scroller/useMessageScroller'
import { provideMessageScroller as provideVase } from '../registry/bases/vase/ui/message-scroller/useMessageScroller'

const VIEWPORT_HEIGHT = 200
const MESSAGE_HEIGHT = 80

// The engine only reads geometry, so a minimal element with a fixed layout is
// enough to drive it without a DOM.
class FakeElement {
  children: FakeElement[] = []
  dataset: Record<string, string> = {}
  style: Record<string, string> = {}
  hidden = false
  isConnected = true
  parentElement: FakeElement | null = null
  scrollTop = 0
  clientHeight = 0
  top = 0
  height = 0
  viewport: FakeElement | null = null

  get scrollHeight() {
    return this.children.reduce((height, child) => Math.max(height, child.top + child.height), 0)
  }

  getBoundingClientRect() {
    const top = this.top - (this.viewport?.scrollTop ?? 0)
    return { top, bottom: top + this.height, height: this.height }
  }

  contains(element: FakeElement) {
    return this.children.includes(element)
  }

  scrollTo({ top }: { top: number }) {
    this.scrollTop = Math.min(top, Math.max(0, this.scrollHeight - this.clientHeight))
  }
}

let frames: Array<() => void> = []

function flushFrames() {
  while (frames.length > 0) {
    const pending = frames
    frames = []
    pending.forEach(callback => callback())
  }
}

beforeEach(() => {
  frames = []
  vi.stubGlobal('HTMLElement', FakeElement)
  vi.stubGlobal('window', {
    cancelAnimationFrame: () => {},
    clearTimeout: () => {},
    getComputedStyle: () => ({}),
    requestAnimationFrame: (callback: () => void) => frames.push(callback),
    setTimeout: () => 0,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

async function setup(provideMessageScroller: typeof provideReka) {
  const props = reactive({ autoScroll: true })
  let engine!: ReturnType<typeof provideMessageScroller>
  await renderToString(createSSRApp({
    setup() {
      engine = provideMessageScroller(props)
      return () => null
    },
  }))

  const viewport = new FakeElement()
  viewport.clientHeight = VIEWPORT_HEIGHT
  viewport.height = VIEWPORT_HEIGHT
  const content = new FakeElement()
  content.parentElement = viewport
  viewport.children.push(content)
  const spacer = new FakeElement()
  spacer.parentElement = content
  const messages: FakeElement[] = []

  // Mirrors a MessageScrollerItem being added to MessageScrollerContent.
  function append() {
    const message = new FakeElement()
    message.dataset.messageId = `message-${messages.length + 1}`
    message.dataset.scrollAnchor = 'false'
    message.top = messages.length * MESSAGE_HEIGHT
    message.height = MESSAGE_HEIGHT
    message.viewport = viewport
    message.parentElement = content
    messages.push(message)
    content.children = [...messages, spacer]
    content.height = messages.length * MESSAGE_HEIGHT
    engine.context.handleContentChange()
    flushFrames()
  }

  // Mirrors the reader moving the viewport, which fires a scroll event.
  function scrollBy(delta: number) {
    viewport.scrollTo({ top: viewport.scrollTop + delta })
    engine.context.syncAfterScroll()
    flushFrames()
  }

  const { context } = engine
  context.setContentElement(content as unknown as HTMLElement)
  context.setSpacerElement(spacer as unknown as HTMLElement)
  context.setViewportElement(viewport as unknown as HTMLElement)
  append()
  append()
  append()

  return { append, context, scrollBy, viewport }
}

describe.each([
  ['reka', provideReka],
  ['vase', provideVase],
])('%s message scroller', (_, provideMessageScroller) => {
  it('follows the live edge as messages are appended', async () => {
    const { append, context, viewport } = await setup(provideMessageScroller)
    expect(viewport.scrollTop).toBe(40)

    append()

    expect(viewport.scrollTop).toBe(120)
    expect(context.scrollable.value.end).toBe(false)
  })

  it('keeps following after a gesture toward the end at the live edge', async () => {
    const { append, context, viewport } = await setup(provideMessageScroller)
    expect(viewport.scrollTop).toBe(40)

    // A downward wheel tick at the bottom moves nothing, so no scroll event
    // follows it.
    context.userScrollIntent('end')
    append()

    expect(viewport.scrollTop).toBe(120)
    expect(context.scrollable.value.end).toBe(false)
  })

  it('releases the view after a gesture toward the start', async () => {
    const { append, context, scrollBy, viewport } = await setup(provideMessageScroller)

    context.userScrollIntent('start')
    scrollBy(-30)
    append()

    expect(viewport.scrollTop).toBe(10)
    expect(context.scrollable.value.end).toBe(true)
  })

  it('releases the view after a gesture with no direction', async () => {
    const { append, context, viewport } = await setup(provideMessageScroller)

    context.userScrollIntent()
    append()

    expect(viewport.scrollTop).toBe(40)
    expect(context.scrollable.value.end).toBe(true)
  })

  it('resumes following once the reader returns to the live edge', async () => {
    const { append, context, scrollBy, viewport } = await setup(provideMessageScroller)

    context.userScrollIntent('start')
    scrollBy(-30)
    context.userScrollIntent('end')
    scrollBy(30)
    append()

    expect(viewport.scrollTop).toBe(120)
    expect(context.scrollable.value.end).toBe(false)
  })
})
