/** A code is what the caller does next: fix the command, sign in, free the Chrome window, read the site's answer, or repair the provider. */
export type Code = 'usage' | 'login' | 'chrome' | 'no-picture' | 'site'

export class Failure extends Error {
  readonly code: Code
  constructor(code: Code, message: string) {
    super(message)
    this.code = code
  }
}
