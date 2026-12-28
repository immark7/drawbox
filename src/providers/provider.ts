export type Request = {
  prompt: string
  refs: string[]
  out: string
  /** Lets the person watch the page. */
  show: boolean
}

/** A site that draws. Everything particular to it stays in its own file. */
export type Provider = {
  /** Lets the person sign in, and returns when they close the window. */
  login(): Promise<void>
  /** Draws one picture and saves it at `out`. */
  draw(request: Request): Promise<void>
}
