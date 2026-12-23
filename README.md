# Roblox-style animation skill

A Codex skill for creating original 3D block-character videos with expressive acting, varied cinematic framing, narration, music and captions.

## Install

Clone or copy this repository into a folder named roblox-style-animation under your Codex skills directory. Codex also discovers repository skills under .agents/skills.

For a personal installation, the standard location is ~/.agents/skills/roblox-style-animation. Back up an existing skill of the same name before replacing it. Restart Codex if the skill does not appear.

## Contents

- SKILL.md contains the workflow and approved camera guidance.
- agents/openai.yaml supplies optional interface metadata.
- assets/block-template contains editable animation source and setup instructions.
- assets/block-template/render3d/aswang-camera-example.js shows the approved camera approach. Its coordinates are specific to the Aswang scene.

## Render requirements

See [the block template guide](assets/block-template/README.md) for Node.js, Chrome, FFmpeg and Three.js setup. Generated videos and recordings are excluded.

## Uploading

Create a GitHub repository and upload the contents of this folder, keeping their directory structure. Review the files before making the repository public. Add a license if you want others to have permission to reuse the code.
