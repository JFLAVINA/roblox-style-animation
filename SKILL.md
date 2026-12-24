---
name: roblox-style-animation
description: Create original Roblox-style animated videos using either Teacher Mode for visual explainers and destination guides or Standard Mode for character-led stories. Use when the user asks for either mode or says "our standard."
---

# Roblox-style animation

For living environments and supplied recordings, follow [Voice and world upgrades](references/voice-and-world.md). Use the shared world-life helpers for background walkers, contact shadows and prop handoffs. Import authorized local narration with `scripts/recorded_voice.py`. The importer does not clone a speaker.

## Eye acting

Use the shared eye-motion helper for natural blinks and gaze shifts in both modes. Follow [Eye acting](references/eye-acting.md) for directed attention, blink overrides and preview checks.

## First-use setup

On Windows x64, check `.runtime/config.json` in this skill directory and run `scripts/doctor.py` using `.runtime/venv/Scripts/python.exe`. If setup is missing or fails, explain the free downloads and disk requirements, then run `install.ps1` with permission to install and access the network. The [README](README.md) provides a one-command installation workflow. Never assume cloning executed the installer. Do not install paid services, collect API keys or enable posting.

Use the installed local QnVoice adapter `scripts/qnvoice_tts.py` for Tagalog narration. Use `scripts/edge_voice.py` for English narration or requested character voices. Edge TTS sends text to Microsoft's online service. Use `scripts/transcribe.py` for local word timestamps and SRT, `scripts/new-project.ps1` for an isolated project and `scripts/render.ps1` for the block renderer. Read the README for command examples. Check pronunciations by listening and correct awkward delivery. Use the same voice standard in both modes.

Use `scripts/finalize.py` to mux the silent render with narration and a suitable licensed soundtrack. Pass the transcription JSON through `--captions` to burn word-highlighted captions. Keep the SRT alongside the finished video. Check the final duration and playback. Upscaling the template's 720p render does not create additional detail.

This skill provides two formats with one shared visual identity. The user's mode phrase selects the format for the current video. Read only the matching guide before planning: [Teacher Mode](references/teacher-mode.md) or [Standard Mode](references/standard-mode.md).

## Approved visual quality baseline

Use the approved 10-second chocolate handoff sample as the quality reference for both modes. Keep the recognizable block characters, grounded movement and readable physical interactions.

- Keep feet planted during holds, match footsteps to body travel, and use contact shadows beneath each foot.
- Show the reach, grip, transfer and release of important props. Keep each prop attached to the appropriate hand through contact. Apply this to teaching props, maps and boards as well.
- Layer foreground, characters and background. Use motivated lighting, readable silhouettes and consistent colors.
- Use a wide establishing view, an interaction angle and a reaction view when the scene calls for them. Keep hands, faces and key graphics visible.

## Grounded interaction workflow

Read [grounded animation](references/grounded-animation.md) when staging steps, prop transfers or teacher gestures. The block template includes a two-mode example and reusable foot and hand controls.

## Shared visual and production standard

- Build original 3D block avatars with distinct silhouettes, square heads, articulated limbs, readable faces and designed clothing. Keep character identity consistent across shots.
- Give the environment as much attention as the characters. Build layered scenery, textured surfaces, motivated light sources, contact shadows and atmosphere suited to the setting.
- Animate the full body. Lead with gaze and head turns, shift the torso, plant feet during steps, and move arms through clear poses. Add secondary movement to hair, clothing or props when useful.
- Use motivated camera cuts and varied framing. Favor wide and medium-wide shots that show the location and action. Use side or rear three-quarter tracking, over-the-shoulder views, and two-shots when they help tell the story. Reserve close-ups for brief, important reactions. Avoid repeated face-filling shots and cosmetic zooms.
- Keep action axes and sightlines consistent. Keep faces, props, graphics and captions inside the vertical safe area. Preview key frames and correct clipped framing, intersecting geometry, blocked action and distracting glare.
- Use 1080 x 1920, 30 fps by default. Follow the requested length and language. Include a strong opening, readable timed captions, suitable background music, clear dialogue, and sound effects that match visible action. Use original or properly licensed audio.
- Stage narrated events visibly. Important props should be picked up, passed, placed or touched on screen rather than appearing without an action.
- Use the [block animation template](assets/block-template/README.md) for the editable local renderer and setup. Adapt its scene and camera paths to the story.
- Prefer free local tools where possible. Save each project separately in the user's preferred location and preserve previous exports. Do not publish, schedule or enable automated posting unless the user asks.
- For factual topics, verify claims with current authoritative sources. Keep source links in project notes. Do not invent visitor, safety, price, opening-hour or cultural details.

## Choose a mode

- **Teacher Mode**: presenter-led facts, explainers and destination guides. Read [references/teacher-mode.md](references/teacher-mode.md).
- **Standard Mode**, **our Standard**, or **our standard**: character-led narrative, comedy, romance, school, family, suspense, horror or inspirational stories. Read [references/standard-mode.md](references/standard-mode.md).
- Do not blend the formats unless requested. If the mode and topic are clear, proceed with sensible defaults. If the mode is specified without a topic, ask for the topic.

## Project handoff

Return the finished video and a caption file when requested or when the workflow creates them. State the output path and any material render limitation plainly.
