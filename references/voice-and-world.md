# Voice and world upgrades

## Recorded voice workflow

Use a recording you own or have permission to use. The repository contains an
importer and an example playlist. It contains no Discord recordings, cloned
voice models, keys or finished videos. An MP3 download alone does not establish
permission to redistribute it or use it in monetized videos.

The sample delivery style is conversational documentary narration. Use clear
sentence endings, short pauses between beats, emphasis on the reveal, and a
relaxed pace. For a new script, record your own narration or use the existing
language-appropriate TTS workflow. The importer edits supplied speech and does
not generate new speech in the source speaker's voice.

Prepare a single local recording:

~~~powershell
$python = "$skill/.runtime/venv/Scripts/python.exe"
& $python "$skill/scripts/recorded_voice.py" --input "C:/MyVoices/narration.mp3" --output "C:/MyProject/voice.wav"
& $python "$skill/scripts/transcribe.py" "C:/MyProject/voice.wav" --language tl --output "C:/MyProject/captions"
~~~

For multiple clips, copy `references/recorded-voice.example.json` into your
project, replace its paths with authorized files, and run
`recorded_voice.py --playlist playlist.json --output voice.wav`. Paths in the
playlist are relative to the playlist file. `start` and `duration` are seconds
in the source, `tempo` ranges from 0.5 to 2, and `gap` adds seconds of silence
after a clip. Use `--language en` for English. Review captions and pronunciation
before muxing with `finalize.py`. The importer refuses to overwrite an existing
output unless `--force` is supplied.

For new scripts, choose a reusable narration preset. Filipino uses the local
QnVoice model. English uses Edge TTS and sends the script text to Microsoft's
speech service. These presets have their own voices and do not imitate the
downloaded speakers.

~~~powershell
& $python "$skill/scripts/narrate.py" --preset filipino-story --text-file story.txt --output voice.wav
& $python "$skill/scripts/narrate.py" --preset documentary-en --text-file story-en.txt --output voice-en.mp3
~~~

## Living environments

`assets/block-template/render3d/world-life.js` supplies reusable walkers,
closed paths, contact shadows, a market stall, a parcel and hand-grip controls.
Walkers plant their feet during stance. Use background paths away from the main
action and keep faces and props visible in the camera. Animate props through
the giver's reach, the receiver's grip, transfer and release.

The eight-second street handoff demo is available in both modes' shared
template. Create an isolated project with `scripts/new-project.ps1`, then:

~~~powershell
$env:BLOCK_SCENE = 'world-life'
try {
  & "$skill/scripts/render.ps1" -Project "C:/MyProject" -Still
  & "$skill/scripts/render.ps1" -Project "C:/MyProject" -Seconds 8
} finally {
  Remove-Item Env:BLOCK_SCENE -ErrorAction SilentlyContinue
}
~~~

Set `STILL_AT` to preview a specific moment. The demo is a silent visual track.
Add authorized narration, captions and licensed music in the project handoff.
For a new story, adapt `world-life-demo.js` or import its helpers into your scene.
Use the existing camera-path and grounded animation controls for shot changes.
