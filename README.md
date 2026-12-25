<p align="center"><img src="docs/img/banner.png" alt="Pixelharmonia: a pixel art orchestra on stage, seen from the balcony" width="100%"></p>

<h1 align="center">Pixelharmonia</h1>

<h3 align="center">Put an AI model on the podium. Watch its orchestra work on your code.</h3>

<p align="center">
  <a href="#tonights-performance">Performance</a> ·
  <a href="#the-orchestra">The orchestra</a> ·
  <a href="#rehearse-first-then-apply">Safe edits</a> ·
  <a href="#take-your-seat">Install</a> ·
  <a href="#credits">Credits</a> ·
  <a href="README.tr.md"><b>Türkçe</b></a>
</p>

Pixelharmonia is a desktop app for running a team of AI coding agents. Drag a model onto the podium and it becomes the **Chief**. You chat with the Chief, and it hands the work to instrument sections. Each section is an agent running through your own **Claude Code** or **Antigravity** login. **Codex** and **OpenCode** are wired in too, but not tested yet.

**Status:** early version. **Windows, macOS and Linux.** The interface speaks **10 languages**: English, Türkçe, Deutsch, Español, Français, Português, Русский, 日本語, 한국어 and 简体中文. It starts in the language of your computer, and you can switch in the top bar.

> **Built on [Orchestra](https://github.com/poyrazpala/orchestra) by [Poyraz Pala](https://github.com/poyrazpala).** The provider engine, the Chief loop and the quota readers come from that project (MIT). Pixelharmonia adds the stage, the music, the review flow and the desktop app. [What was taken and what changed](pixelharmonia/engine/README.md)

## Tonight's performance

<p align="center"><img src="docs/img/concert.gif" alt="Three sections light up and play while their agents work" width="100%"></p>
<p align="center"><i>A real run: three agents reviewing the same file at once. A section lights up and joins the music only while its agent is working.</i></p>

<p align="center"><img src="docs/img/app.png" alt="The whole window: models on the left, stage in the middle, chat with the Chief on the right" width="100%"></p>
<p align="center"><i>Models on the left, the stage in the middle, the Chief on the right.</i></p>

- **Drag and drop casting.** You choose who sits where, or let the Chief fill the empty seats.
- **Saved choirs.** Keep a lineup by name and bring it back with one click.
- **Usage screen.** Remaining quota, plus messages, tokens and time for each section.
- **Live score.** Every section has its own loop that stands on its own and locks into one song with the others. A section plays while its agent works. Or play the *Orchestra* song and your own audio files; the conductor follows the tempo of the song.
- **Rehearsal.** Switch sections on and off by hand to hear them alone or together. No agent runs, no quota is used.

## The orchestra

| Section | Role | Who can play |
|---|---|---|
| Conductor | Chief | Any model except OpenCode |
| Strings | Code | Any model (OpenCode untested) |
| Woodwinds | Reasoning | Any model except OpenCode |
| Brass | Research | Any model except OpenCode |
| Pianos | Debugging | Any model except OpenCode |
| Percussion | Testing | Any model except OpenCode |
| Harps | Images | Antigravity (unverified), Codex (untested) |
| Xylophones | Computer use | Codex (untested) |

Up to three sections read at the same time. A section that writes plays alone.

## Rehearse first, then apply

<p align="center"><img src="docs/img/review.png" alt="Reviewing the changed files before applying them" width="100%"></p>

1. Write access is **off** until you turn it on.
2. Agents then work in a **copy** of your project, which must be a git repository.
3. You read the diff and apply only the files you tick. You can undo it, and nothing is committed for you.
4. When the Chief wants to run a command, it asks you first.

> [!WARNING]
> The copy is not a sandbox. A command you approve runs under your own user account and can reach files outside the copy. What you type, and the files the agents read, go to the provider of the model you picked.

<details>
<summary><b>Backstage: how it stays in bounds</b></summary>

- The server listens only on `127.0.0.1` and creates a new key every time it starts.
- In our test on 25 December 2026, `agy --sandbox` could still write outside its folder on Windows. So only Claude edits files directly, on every system. The other models return their edits as text, and Pixelharmonia checks the path and writes them.
- Claude gets no shell tool. A command runs only after you approve it.
- The usage log stores counts, not messages.
- The engine and server use only the Python standard library. The stage is plain JavaScript on a canvas.

</details>

## Download

| System | File | How to open |
|---|---|---|
| Windows 10/11 | [Pixelharmonia-Windows.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-Windows.zip) | Unzip, then run `Pixelharmonia.exe`. If SmartScreen appears: **More info**, **Run anyway** |
| Mac with Apple chip | [Pixelharmonia-macOS-AppleSilicon.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-macOS-AppleSilicon.zip) | Open it once, then allow it under System Settings, **Privacy & Security**, **Open Anyway** |
| Mac with Intel chip | [Pixelharmonia-macOS-Intel.zip](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-macOS-Intel.zip) | Same as above |
| Linux (x64) | [Pixelharmonia-Linux.tar.gz](https://github.com/Caglar-Coban/Pixelharmonia/releases/latest/download/Pixelharmonia-Linux.tar.gz) | `tar xzf Pixelharmonia-Linux.tar.gz && Pixelharmonia/Pixelharmonia` |

The warnings appear because the app is not signed with a paid certificate. The packages are built from this repository by GitHub Actions. You also need at least one signed-in tool: [Claude Code](https://code.claude.com/docs) or [Antigravity](https://antigravity.google). If the window does not open on Linux, install `libxcb-cursor0` and `libwayland-server0`.

[All versions](https://github.com/Caglar-Coban/Pixelharmonia/releases)

## Build from source

You need Python 3.10+, Node.js to build the interface, and at least one signed-in tool: [Claude Code](https://code.claude.com/docs) or [Antigravity](https://antigravity.google).

```sh
git clone https://github.com/Caglar-Coban/Pixelharmonia.git
cd Pixelharmonia/web
npm install
npm run build
cd ..
python -m pixelharmonia
```

This opens the app in your browser.

**Desktop app**

| System | Build with | Result |
|---|---|---|
| Windows | `paket\derle.cmd` | `dist\Pixelharmonia\Pixelharmonia.exe` |
| macOS | `sh paket/derle.sh` | `dist/Pixelharmonia.app` |
| Linux | `sh paket/derle.sh` | `dist/Pixelharmonia/Pixelharmonia` |

On Windows and Linux, keep the folder together when you move it.

**Translations** live in `pixelharmonia/diller/`, one JSON file per language. Corrections by native speakers are welcome.

**Tests:** `python -m unittest tests.test_konser tests.test_yazma`

### Limitations

- Real concerts were run on Windows 11 with Claude Code and Antigravity. On macOS and Linux no concert with real agents has been run yet. Codex and OpenCode are **not tested yet**.
- The translations other than English and Turkish were made with Gemini and have not been checked by native speakers.
- Image generation has not been verified end to end. The service was out of capacity when we tried.

## Credits

- **[Orchestra](https://github.com/poyrazpala/orchestra)** by **Poyraz Pala**, MIT: provider engine, Chief loop and quota readers. [Details](pixelharmonia/engine/README.md) · [License](pixelharmonia/engine/LICENSE)
- Instrument recordings: FluidR3 GM, CC BY 3.0. The song *Orchestra* is by Poyraz Pala and is not under the MIT License. [Details](web/ses/KAYNAK.md)
- MP3 decoding on Linux: [mpg123-decoder](https://github.com/eshaz/wasm-audio-decoders), MIT, with mpg123, LGPL 2.1
- Typeface: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans), OFL 1.1
- Model logos: [LobeHub Icons](https://github.com/lobehub/lobe-icons), MIT. Names and logos belong to their owners, and this project is not affiliated with them. [Details](web/logo/KAYNAK.md)

## License

[MIT](LICENSE) © 2026 Caglar Coban. The parts taken from Orchestra are MIT © 2026 Poyraz Pala.
