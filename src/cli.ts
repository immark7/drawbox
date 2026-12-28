#!/usr/bin/env node
import { mkdirSync, statSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { Failure } from './failure.ts'
import { geminiWeb } from './providers/gemini-web.ts'
import type { Provider } from './providers/provider.ts'

const HELP = `drawbox login      sign in to Google, then close the window
drawbox draw "<prompt>" [--ref <picture>]... [--out <file.png>] [--show]

Chrome works hidden; --show lets you watch it.

Prints one line of JSON: {"file", "seconds"}, or {"error": {"code", "message"}}.
  usage       the command is wrong
  login       run "drawbox login" and sign in
  chrome      the tool's Chrome window is in use, or did not open
  no-picture  the site said no or its limit is used up; the message holds its words
  site        no network, or the page has changed; the message says where its screenshot is`

const provider: Provider = geminiWeb

async function run(): Promise<object | undefined> {
  const { values, positionals } = readArguments()
  const [command, prompt, ...rest] = positionals
  if (values.help || !command) return void console.log(HELP)
  if (command === 'login' && !prompt) {
    await provider.login()
    return { next: 'The window is closed. If you signed in, "drawbox draw" works now.' }
  }
  if (command !== 'draw' || !prompt || rest.length) throw new Failure('usage', 'Expected "drawbox login" or "drawbox draw <prompt>", with the prompt in quotes. See "drawbox --help".')

  const refs = values.ref.map((file) => resolve(file))
  const missing = refs.find((file) => !statSync(file, { throwIfNoEntry: false })?.isFile())
  if (missing) throw new Failure('usage', `No such picture: ${missing}`)
  const out = resolve(values.out)
  if (extname(out).toLowerCase() !== '.png') throw new Failure('usage', `The picture is a PNG; end --out in .png: ${out}`)
  makeFolder(dirname(out))

  const start = Date.now()
  await provider.draw({ prompt, refs, out, show: values.show })
  if (statSync(out).size < 10_000) throw new Failure('site', `The file that came is too small to be a picture: ${out}`)
  return { file: out, seconds: Math.round((Date.now() - start) / 1000) }
}

function readArguments() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        ref: { type: 'string', multiple: true, default: [] },
        out: { type: 'string', default: 'picture.png' },
        show: { type: 'boolean', default: false },
        help: { type: 'boolean', short: 'h' },
      },
    })
  } catch (error) {
    throw new Failure('usage', (error as Error).message)
  }
}

function makeFolder(folder: string) {
  try {
    mkdirSync(folder, { recursive: true })
  } catch (error) {
    throw new Failure('usage', `Cannot write to ${folder}. ${(error as Error).message}`)
  }
}

try {
  const reply = await run()
  if (reply) console.log(JSON.stringify(reply))
} catch (error) {
  if (!(error instanceof Failure)) throw error
  console.log(JSON.stringify({ error: { code: error.code, message: error.message } }))
  process.exitCode = 1
}
