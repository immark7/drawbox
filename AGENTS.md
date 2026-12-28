# drawbox: repository rules

`npm run build` makes `dist/`, which is what `drawbox` runs; build again after a change. An import goes only down this list.

| Path | Owns |
| --- | --- |
| `src/cli.ts` | Arguments, the one JSON reply, exit code |
| `src/providers/` | One file a site; `provider.ts` is the interface. What is particular to a site is nowhere else. A second site is a new file, and only then a `--with` option |
| `src/chrome.ts` | The tool's own Chrome window, and `~/.drawbox` (`DRAWBOX_HOME`), where its sign-in lives |
| `src/failure.ts` | The error codes. A new code needs a new thing for the caller to do |

- **The page is found by test ids, links and icon names**, never by label: labels change with the language and the day.
  All of them are in `at`, at the top of the provider. After a `site` error, look at `~/.drawbox/error.png` and repair them there.
- **The person signs in.** No cookies or passwords are read, nothing hides that this is a program, and a captcha or a used-up
  limit stops it.
- **No debugging port and no local server.** Chrome is driven through a private pipe and closed after each picture, so no other
  program can reach the signed-in window. The person signs in in a plain Chrome that nothing is attached to.
- **One picture a run, one run at a time.** A caller that wants many calls it in a loop and stops at the first `error`.
- **The tool knows nothing about what it draws.** The caller writes the prompt and picks the reference pictures.

Verify: `npm run check && npm run build`, then one real picture with `--ref`.
