# Roblox-style animation for Codex

One Codex skill with two selectable video modes, sharing the same expressive Roblox-style characters and cinematic visual standard.

## Modes

- **Teacher Mode** creates presenter-led explainers and destination guides with animated maps, landmarks and supporting graphics. Default platform: YouTube Shorts.
- **Standard Mode** (also called **our Standard**) creates character-led stories with acting, emotional beats, comedy or suspense. Default platform: Facebook Reels.

Install this repository once. Then choose a mode in your prompt:

```text
Teacher Mode: Japan’s Fushimi Inari Shrine, Tagalog, 30 seconds. Explain the red gates and end with a useful visitor tip.
```

```text
Our Standard: A funny, touching story about a young couple missing each other. Tagalog, 60 seconds.
```

The mode guides are in [references/teacher-mode.md](references/teacher-mode.md) and [references/standard-mode.md](references/standard-mode.md).

## Install under Codex

Clone the repository into a skill directory:

```powershell
git clone https://github.com/JFLAVINA/roblox-style-animation.git "$HOME/.agents/skills/roblox-style-animation"
```

Restart Codex or reload skills if it does not appear. If that directory already exists, back it up before replacing it.

Codex also discovers skills from a project's `.agents/skills` directory. For a project-level install, clone into `.agents/skills/roblox-style-animation` from the project root.

## Render resources

See [the block template guide](assets/block-template/README.md) for the free local rendering setup and source template. Generated videos and recordings are not included in this repository.

The shared skill prioritizes free local tools, adds suitable background music and captions by default, and never uploads or schedules videos automatically.
