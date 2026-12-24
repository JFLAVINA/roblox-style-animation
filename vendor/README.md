# Runtime provenance

`windows-x64/voxcpm2-cli.exe` is a Windows x64 CPU build of [llama.cpp-omni](https://github.com/tc-mb/llama.cpp-omni), commit `e0eca9d8f57ac8f5a5ad6191a8007b93436c1e71`. It was built with Zig 0.17.1 and CMake with a Windows GNU target. The Windows build adds an `iovec` definition in `src/llama-moe-slot.cpp` for compatibility. Its SHA-256 is `208f80fa247f74b7c7cee33908c6e265f0102eee4cb07998d83a323a7b7deea7`.

The installer checks that hash. The compatibility change is recorded in `windows-iovec.patch`. Upstream licenses and notices are in `licenses/`. The voice models are downloaded separately from [QnVoice Filipino VoxCPM2 GGUF](https://huggingface.co/CholoAsis/qnvoice-filipino-voxcpm2-gguf/tree/87f3d9dffcea97c195755a171da6802bc841ecfc), with pinned hashes. Review the model notice before redistribution.

Node.js comes from nodejs.org, uv from astral-sh/uv, Chrome from Puppeteer, and FFmpeg from ffmpeg-static. Python packages are installed from PyPI. Exact versions are pinned in `install.ps1` and `assets/block-template/package-lock.json`.
