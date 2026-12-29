import type { Locator, Page } from 'playwright-core'
import { ERROR_SCREENSHOT, openForPerson, openForTool } from '../chrome.ts'
import { Failure } from '../failure.ts'
import type { Provider, Request } from './provider.ts'

const HOME = 'https://gemini.google.com/app'
const DRAW_MS = 180_000

// Labels change with the language and the day. These are test ids, links and icon names, which do not.
const at = {
  box: '[data-test-id=prompt-input]',
  signedOut: 'a[href*="accounts.google.com/ServiceLogin"]',
  signedIn: 'a[href*="accounts.google.com/SignOutOptions"]',
  file: 'input[type=file]',
  attached: 'main img[src^="blob:"]',
  send: '[data-test-id=send-button]:enabled',
  answer: '[data-test-id=model-response]',
  menu: '[data-test-id=image-overflow-menu-button]',
}

export const geminiWeb: Provider = {
  login: () => openForPerson(HOME),

  async draw(request) {
    const page = await openForTool(request.show)
    try {
      await ask(page, request)
      await save(page, await waitForPicture(page.locator(at.answer).last()), request.out)
    } catch (error) {
      if (error instanceof Failure) throw error
      const seen = await page.screenshot({ path: ERROR_SCREENSHOT }).then(() => `See ${ERROR_SCREENSHOT}. `, () => '')
      throw new Failure('site', `The Gemini page did not work as expected. ${seen}${(error as Error).message.split('\n')[0]}`)
    } finally {
      await page.context().close()
    }
  },
}

async function ask(page: Page, { prompt, refs }: Request) {
  await page.goto(HOME)
  await page.locator(`${at.signedIn}, ${at.signedOut}`).first().waitFor({ state: 'attached' })
  if (!(await page.locator(at.signedIn).count())) throw new Failure('login', 'Not signed in. Run "drawbox login" and sign in in the window it opens.')
  // Without its picture tool on, Gemini guesses what is wanted, and may think for long or answer in words.
  await page.locator('button').filter({ hasText: /^\s*plus\s*$/ }).click()
  await page.locator('[role=menuitemcheckbox]').filter({ hasText: 'image_create' }).click()
  if (refs.length) {
    await page.locator(at.file).first().setInputFiles(refs)
    await page.locator(at.attached).nth(refs.length - 1).waitFor()
  }
  await page.locator(at.box).fill(prompt)
  await page.locator(at.send).click()
  await page.locator(at.answer).first().waitFor() // Now and then Gemini does not take a prompt; then nothing comes.
}

/** Waits for the answer to hold a picture. An answer that ends in words is Gemini saying no, and why. */
async function waitForPicture(answer: Locator): Promise<Locator> {
  const menu = answer.locator(at.menu)
  const finished = answer.locator('button').filter({ hasText: 'thumb_up' })
  await menu.or(finished).first().waitFor({ timeout: DRAW_MS })
  await menu.first().waitFor({ timeout: 5_000 }).catch(async () => {
    throw new Failure('no-picture', `Gemini answered without a picture: ${(await answer.innerText()).split('thumb_up')[0]!.replace(/\s+/g, ' ').trim().slice(0, 400)}`)
  })
  return menu.first()
}

async function save(page: Page, menu: Locator, out: string) {
  await menu.click()
  const item = page.locator('[role=menuitem]').filter({ hasText: 'download' })
  const [file] = await Promise.all([page.waitForEvent('download', { timeout: 60_000 }), item.click()])
  await file.saveAs(out)
}
