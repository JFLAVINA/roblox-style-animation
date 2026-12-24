# Roblox-style animation for Codex

One skill, two modes, one shared production toolkit. Make original block-character videos with grounded acting, expressive faces, varied camera angles, lighting, captions and sound.

- **Standard Mode** creates character-led stories, comedy, romance and suspense.
- **Teacher Mode** creates presenter-led explainers, maps, visual facts and travel guides.

## Install on Windows x64

Run this PowerShell block once. It clones the skill and installs its free dependencies into the skill folder. An internet connection and several GB of free disk space are required. QnVoice model files make up most of the download. The installer verifies pinned checksums for the runtime and voice files.

```powershell
$skill = Join-Path $HOME '.agents/skills/roblox-style-animation'
if (Test-Path -LiteralPath $skill) { throw "Skill already exists at $skill. Back it up before replacing it." }
New-Item -ItemType Directory -Force -Path (Split-Path $skill -Parent) | Out-Null
git clone https://github.com/JFLAVINA/roblox-style-animation.git $skill
if ($LASTEXITCODE -ne 0) { throw 'Git clone failed' }
powershell -NoProfile -ExecutionPolicy Bypass -File "$skill/install.ps1"
```

Restart Codex if the skill is not visible. Git clone alone does not run installers. The skill also checks setup on first use and can run the installer with the user's permission. For project-local installation, use `.agents/skills/roblox-style-animation` inside the project instead.

The installer sets up Node.js, Puppeteer Chrome, Three.js, FFmpeg, Python via uv, Edge TTS, faster-whisper, the Windows QnVoice runtime and its Filipino voice models. All have free options. QnVoice synthesis and Whisper transcription run locally after setup. Edge TTS uses Microsoft's online speech service and requires internet. The installer downloads from the official projects and the pinned QnVoice model repository. It does not configure paid services or posting.

Check setup with the installed Python

```powershell
& "$skill/.runtime/venv/Scripts/python.exe" "$skill/scripts/doctor.py"
```

Automatic setup currently supports Windows x64. Other platforms need a compatible local toolchain and a VoxCPM2 runtime built from the source listed in [vendor notes](vendor/README.md). The Windows executable will not run on macOS or Linux.

## Prompt examples

```text
Teacher Mode: Japan's Fushimi Inari Shrine, Tagalog, 30 seconds. Explain the red gates and end with a visitor tip.
```

```text
Our Standard: A touching story about a young couple missing each other, with a funny ending. Tagalog, 60 seconds.
```

Use the same folder for either mode. Codex selects the matching guide and creates a separate project for each video. No upload or scheduling is enabled.

## Production tools

Create a project in a new directory of your choice, then edit the copied scene and render it

```powershell
& "$skill/scripts/new-project.ps1" -Destination "$HOME/Videos/my-story"
& "$skill/scripts/render.ps1" -Project "$HOME/Videos/my-story" -Still
& "$skill/scripts/render.ps1" -Project "$HOME/Videos/my-story"
```

The template's example render is silent and is 720 × 1280 at 30 fps. Follow the mode guides to adapt the scene, produce voice, captions and music, and mux the finished delivery with FFmpeg. Upscaling to 1080 × 1920 does not add source detail. See [the template guide](assets/block-template/README.md) for the scene layout and controls.

Generate Filipino narration locally or English narration with Edge TTS

```powershell
$python = "$skill/.runtime/venv/Scripts/python.exe"
& $python "$skill/scripts/qnvoice_tts.py" --text 'Isang araw, may pangarap siya.' --output "$HOME/Videos/narration.mp3"
& $python "$skill/scripts/edge_voice.py" --text 'Welcome to the story.' --voice en-US-AndrewNeural --output "$HOME/Videos/english.mp3"
& $python "$skill/scripts/transcribe.py" "$HOME/Videos/narration.mp3" --language tl --output "$HOME/Videos/captions"
```

The transcription command writes word-timed JSON and SRT. Verify Filipino pronunciation and caption timing by listening. Use properly licensed music and sound effects, or the Sound plugin when available. The repository contains no finished videos, private voice recordings, API keys or downloaded models.

After rendering and preparing captions, mux the deliverable with an optional licensed soundtrack

```powershell
& $python "$skill/scripts/finalize.py" --video "$HOME/Videos/my-story/assets/world.mp4" --voice "$HOME/Videos/narration.mp3" --captions "$HOME/Videos/captions.json" --music "$HOME/Videos/licensed-music.mp3" --output "$HOME/Videos/final.mp4"
```

The muxer burns word-highlighted captions when `--captions` is supplied and mixes music when `--music` is supplied. It trims to the shorter of video and narration. Allow enough scene time for the complete narration. The delivery is scaled to 1080 × 1920 at 30 fps. The SRT remains a separate file.

## Attribution

QnVoice model and reference terms are in [vendor/licenses/NOTICE](vendor/licenses/NOTICE). Cite Asis, O. P. (2026), *Offline Filipino Speech on iOS with Quantized VoxCPM2*, [preprint](https://doi.org/10.5281/zenodo.24022272) when using QnVoice in an application. Third-party runtime provenance and licenses are in [vendor/README.md](vendor/README.md).

## Living worlds and recorded voices

See [Voice and world upgrades](references/voice-and-world.md) for the reusable NPC and prop controls, the street handoff demo, and importing authorized local recordings. The repository includes an importer and example playlist, without third-party voice recordings or cloned models.
