import type { Locator, Page } from 'playwright-core'

import packageJson from '../../package.json' with { type: 'json' }

import type { GifPoint } from './cursor.mts'
import { message } from './message.mts'

type GifRect = Readonly<{ height: number; width: number; x: number; y: number }>

const markedFileViewId = 'markFilesPlus.markedFileView'

const half = 0.5

const paneSettleMs = 700

const paneTop = 380

const sidebarWidth = 330

async function readRect(locator: Locator): Promise<GifRect> {
  const box = (await locator.boundingBox()) ?? undefined
  if (box === undefined) {
    throw new Error(message.error.elementHidden(String(locator)))
  }
  return box
}

function readCommandTitle(command: string): string {
  const entry = packageJson.contributes.commands.find(
    (each) => each.command === command
  )
  return entry?.title ?? command
}

function locateExplorerRow(page: Page, name: string): Locator {
  return page
    .locator('.explorer-folders-view .monaco-list-row .label-name')
    .getByText(name, { exact: true })
}

function locateMenu(page: Page): Locator {
  return page.locator('.monaco-menu')
}

function locateMenuItem(page: Page, command: string): Locator {
  return locateMenu(page)
    .locator('.action-label')
    .getByText(readCommandTitle(command), { exact: true })
}

function readViewName(view: string): string {
  const entry = packageJson.contributes.views.explorer.find(
    (each) => each.id === view
  )
  return entry?.name ?? view
}

function locateSidebar(page: Page): Locator {
  return page.locator('.part.sidebar')
}

function locatePane(page: Page, name: string): Locator {
  return locateSidebar(page).locator('.pane-header').filter({ hasText: name })
}

function locateQuickInput(page: Page): Locator {
  return page.locator('.quick-input-widget')
}

function locateDialogButton(page: Page, label: string): Locator {
  return page
    .locator('.monaco-dialog-box')
    .getByRole('button', { exact: true, name: label })
}

function locateNotificationButton(page: Page, label: string): Locator {
  return page
    .locator('.notifications-toasts')
    .getByRole('button', { exact: true, name: label })
}

async function hidePane(page: Page, name: string): Promise<undefined> {
  await locatePane(page, name).click({ button: 'right' })
  await locateMenuItem(page, `Hide '${name}'`).click()
  await locatePane(page, name).waitFor({ state: 'hidden' })
}

async function drag(
  page: Page,
  from: GifPoint,
  to: GifPoint
): Promise<undefined> {
  await page.mouse.move(from.left, from.top)
  await page.mouse.down()
  await page.mouse.move(to.left, to.top)
  await page.mouse.up()
}

async function widenSidebar(page: Page): Promise<undefined> {
  const { height, width, x: left, y: top } = await readRect(locateSidebar(page))
  const middle = top + height * half
  await drag(
    page,
    { left: left + width, top: middle },
    { left: left + sidebarWidth, top: middle }
  )
}

async function openMarkedFileView(page: Page): Promise<undefined> {
  const header = locatePane(page, readViewName(markedFileViewId))
  await header.click()
  await page.waitForTimeout(paneSettleMs)
  const { width, x: left, y: top } = await readRect(header)
  const middle = left + width * half
  await drag(page, { left: middle, top }, { left: middle, top: paneTop })
}

async function arrangeExplorer(page: Page): Promise<undefined> {
  await hidePane(page, 'Outline')
  await hidePane(page, 'Timeline')
  await widenSidebar(page)
  await openMarkedFileView(page)
}

export {
  arrangeExplorer,
  locateDialogButton,
  locateExplorerRow,
  locateMenu,
  locateMenuItem,
  locateNotificationButton,
  locateQuickInput,
  readCommandTitle,
}
