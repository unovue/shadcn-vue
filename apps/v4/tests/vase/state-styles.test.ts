// @vitest-environment happy-dom
import type { Component, VNodeChild } from 'vue'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { afterEach, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { Accordion, AccordionItem } from '@/registry/bases/vase/ui/accordion'
import { AlertDialog, AlertDialogContent } from '@/registry/bases/vase/ui/alert-dialog'
import { Combobox, ComboboxList } from '@/registry/bases/vase/ui/combobox'
import { ContextMenu, ContextMenuContent, ContextMenuSub, ContextMenuSubContent } from '@/registry/bases/vase/ui/context-menu'
import { Dialog, DialogContent, DialogScrollContent } from '@/registry/bases/vase/ui/dialog'
import { Drawer, DrawerContent } from '@/registry/bases/vase/ui/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuSub, DropdownMenuSubContent } from '@/registry/bases/vase/ui/dropdown-menu'
import { HoverCard, HoverCardContent } from '@/registry/bases/vase/ui/hover-card'
import { Menubar, MenubarContent, MenubarMenu, MenubarSub, MenubarSubContent } from '@/registry/bases/vase/ui/menubar'
import { Popover, PopoverContent } from '@/registry/bases/vase/ui/popover'
import { Select, SelectContent } from '@/registry/bases/vase/ui/select'
import { Sheet, SheetContent } from '@/registry/bases/vase/ui/sheet'
import { Tooltip, TooltipContent } from '@/registry/bases/vase/ui/tooltip'
import { createStyleMap } from '@/scripts/lib/create-style-map'
import { flush, mount } from './mount'

// Luma is a style with a state color on the accordion item.
const sharedStyle = createStyleMap(readFileSync('registry/styles/style-luma.css', 'utf8'))
const open = ref(false)
const Card = defineComponent((_props, { slots }) => () => h('article', slots.default?.()))
let unmount: (() => void) | undefined

afterEach(() => unmount?.())

/** The classes of the element, with the utilities of the shared style in place of its `cn-*` classes. */
function utilities(element: Element) {
  return [...element.classList].flatMap(name => sharedStyle[name]?.split(' ') ?? name)
}

/** Whether the element matches a state variant, such as `data-[state=open]:`, of the utility. */
function applies(element: Element, utility: string) {
  return utilities(element)
    .map(name => /^data-\[?([^:\]]+)\]?:(.+)$/.exec(name))
    .some(match => match?.[2] === utility && element.matches(`[data-${match[1]}]`))
}

async function render(content: () => VNodeChild, selectors: string[]) {
  open.value = false
  unmount = mount(content as Component).unmount
  await flush()

  open.value = true
  await flush()

  return selectors.map((selector) => {
    const element = document.querySelector(selector)
    assert.ok(element, selector)

    return element
  })
}

function popup(Root: Component, Content: Component, props?: Record<string, unknown>) {
  return () => h(Root, { open: open.value }, () => h(Content, props))
}

function submenu(Root: Component, Content: Component, Sub: Component, SubContent: Component) {
  return () => h(Root, { open: true }, () => h(Content, null, popup(Sub, SubContent)))
}

const popups: [string, () => VNodeChild, string[]][] = [
  ['alert dialog', popup(AlertDialog, AlertDialogContent), ['[data-slot=alert-dialog-overlay]', '[data-slot=alert-dialog-content]']],
  ['combobox', popup(Combobox, ComboboxList), ['[data-slot=combobox-content]']],
  ['context menu', popup(ContextMenu, ContextMenuContent), ['[data-slot=context-menu-content]']],
  ['context menu submenu', submenu(ContextMenu, ContextMenuContent, ContextMenuSub, ContextMenuSubContent), ['[data-slot=context-menu-sub-content]']],
  ['dialog', popup(Dialog, DialogContent), ['[data-slot=dialog-overlay]', '[data-slot=dialog-content]']],
  ['dialog with a scroll area', popup(Dialog, DialogScrollContent), ['[data-slot=dialog-overlay]', '[role=dialog]']],
  ['drawer', popup(Drawer, DrawerContent), ['[data-slot=drawer-overlay]', '[data-slot=drawer-content]']],
  ['dropdown menu', popup(DropdownMenu, DropdownMenuContent), ['[data-slot=dropdown-menu-content]']],
  ['dropdown menu submenu', submenu(DropdownMenu, DropdownMenuContent, DropdownMenuSub, DropdownMenuSubContent), ['[data-slot=dropdown-menu-sub-content]']],
  ['hover card', popup(HoverCard, HoverCardContent), ['[data-slot=hover-card-content]']],
  ['menubar submenu', () => h(Menubar, null, submenu(MenubarMenu, MenubarContent, MenubarSub, MenubarSubContent)), ['[data-slot=menubar-sub-content]']],
  ['popover', popup(Popover, PopoverContent), ['[data-slot=popover-content]']],
  ['select', popup(Select, SelectContent, { position: 'popper' }), ['[data-slot=select-content]']],
  ['sheet', popup(Sheet, SheetContent), ['[data-slot=sheet-overlay]', '[data-slot=sheet-content]']],
  ['tooltip', popup(Tooltip, TooltipContent), ['[data-slot=tooltip-content]']],
]

const menubarMenu: typeof popups[number] = ['menubar menu', () => h(Menubar, null, popup(MenubarMenu, MenubarContent)), ['[data-slot=menubar-content]']]

it.each(popups)('animates the open and the close: %s', async (_name, content, selectors) => {
  const elements = await render(content, selectors)

  assert.ok(elements.every(element => applies(element, 'animate-in')))
  assert.ok(!elements.some(element => applies(element, 'animate-out')))

  open.value = false
  await flush()

  assert.ok(!elements.some(element => applies(element, 'animate-in')))
  assert.ok(elements.every(element => applies(element, 'animate-out')))
})

it('animates only the open of a menubar menu', async () => {
  const [_name, content, selectors] = menubarMenu
  const [element] = await render(content, selectors)

  assert.equal(applies(element!, 'animate-in'), true)

  open.value = false
  await flush()

  assert.equal(applies(element!, 'animate-in'), false)
})

it.each([...popups, menubarMenu])('hides the outline of the browser on each part that can take the focus: %s', async (_name, content, selectors) => {
  const element = (await render(content, selectors)).at(-1)!
  const parts = [element, ...element.querySelectorAll('[tabindex="-1"]')]

  assert.ok(parts.every(part => utilities(part).some(name => /^outline-(?:none|hidden)$/.test(name))))
})

it('limits the height of a select only beside the trigger', async () => {
  const [over] = await render(popup(Select, SelectContent), ['[data-slot=select-content]'])

  assert.equal(applies(over!, '[--available-height:none]'), true)

  unmount?.()
  const [beside] = await render(popup(Select, SelectContent, { position: 'popper' }), ['[data-slot=select-content]'])

  assert.equal(applies(beside!, '[--available-height:none]'), false)
})

const accordionItems: [string, keyof HTMLElementTagNameMap | Component | undefined, string][] = [
  ['a div', undefined, 'DIV'],
  ['another tag', 'section', 'SECTION'],
  ['a component', Card, 'ARTICLE'],
]

it.each(accordionItems)('colors an accordion item only while it is open: %s', async (_name, as, tagName) => {
  const [element] = await render(
    () => h(Accordion, { modelValue: open.value ? ['a'] : [] }, () => h(AccordionItem, { value: 'a', as })),
    ['[data-slot=accordion-item]'],
  )

  assert.equal(element!.tagName, tagName)
  assert.equal(applies(element!, 'bg-muted/50'), true)

  open.value = false
  await flush()

  assert.equal(applies(element!, 'bg-muted/50'), false)
})
