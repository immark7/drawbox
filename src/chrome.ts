import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium, type Page } from 'playwright-core'
import { Failure } from './failure.ts'

/** Holds the person's sign-in, so it is outside the program's folder, which an update replaces. */
const HOME = process.env.DRAWBOX_HOME ?? join(homedir(), '.drawbox')
const PROFILE = join(HOME, 'profile')
const CHROME = process.env.DRAWBOX_CHROME
  ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome')

/** Where a provider leaves a screenshot of a page it did not understand. */
export const ERROR_SCREENSHOT = join(HOME, 'error.png')

/** Opens a plain Chrome on the tool's profile, with nothing attached to it, and waits until the person closes it. */
export async function openForPerson(url: string): Promise<void> {
  makeHome()
  const chrome = spawn(CHROME, [`--user-data-dir=${PROFILE}`, '--no-first-run', url], { stdio: 'ignore' })
  await once(chrome, 'exit').catch((error: Error) => { throw new Failure('chrome', `Chrome did not open. ${error.message}`) })
}

/**
 * Opens Chrome for one picture, hidden unless `show`; closing the page's context closes it. It is driven through a
 * private pipe, so no other program can reach the signed-in window.
 */
export async function openForTool(show: boolean): Promise<Page> {
  makeHome()
  try {
    const context = await chromium.launchPersistentContext(PROFILE, {
      executablePath: CHROME,
      headless: !show,
      args: ['--window-size=1280,900'],
      chromiumSandbox: true,
      viewport: null,
      ignoreDefaultArgs: ['--password-store=basic', '--use-mock-keychain'], // Else the person's sign-in cannot be read back.
    })
    return context.pages()[0] ?? await context.newPage()
  } catch (error) {
    throw new Failure('chrome', `Chrome did not open. Close the tool's Chrome window, or wait for the other picture. ${(error as Error).message.split('\n')[0]}`)
  }
}

function makeHome() {
  mkdirSync(HOME, { recursive: true, mode: 0o700 })
}
