# drawbox

Draw a picture from the command line, through the Gemini web page, signed in as you.

```bash
drawbox draw "The sheep in the picture eats a bowl of noodles" --ref sheep.png --out noodles.png
```

```json
{"file":"/home/you/noodles.png","seconds":41}
```

## Before you use it

drawbox is a learning project, not affiliated with Google. **Google's terms do not allow automated use of this page**, and
Google can limit or close an account for it. Use it by hand, now and then, with an account you can afford to lose. For
anything that must keep working, use the [Gemini API](https://ai.google.dev/gemini-api/docs/image-generation).

drawbox does not hide that it is a program, and it stops at a captcha, a refusal or a used-up limit.

## Install

Needs Node 24 or later and Google Chrome. Used on Linux; macOS is untried.

```bash
npm install -g https://github.com/immark7/drawbox/releases/latest/download/drawbox.tgz
drawbox login
```

`login` opens a Chrome window of drawbox's own. Sign in, then close it. You do this once.

## Use

- `--ref <picture>` gives Gemini a picture to follow. Repeat it for more.
- `--out <file.png>` is where the picture goes; without it, `picture.png`.
- `--show` lets you watch Chrome work. It is hidden otherwise.

Every run prints one line of JSON, so a script or an agent can use it. `drawbox --help` lists the error codes. It draws one
picture at a time.

| Setting | |
| --- | --- |
| `DRAWBOX_CHROME` | Path of another Chrome |
| `DRAWBOX_HOME` | Where the sign-in is kept, instead of `~/.drawbox` |

Keep `~/.drawbox` to yourself: it holds your Google sign-in, and `error.png` there can show your name and your chats.

## Change it

```bash
git clone https://github.com/immark7/drawbox.git && cd drawbox
npm install && npm run build && npm link
```

`AGENTS.md` has the rules of the code.
