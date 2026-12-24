import sys
from huggingface_hub import snapshot_download

snapshot_download(
    repo_id="Systran/faster-whisper-base",
    revision="ebe41f70d5b6dfa9166e2c581c45c9c0cfc57b66",
    local_dir=sys.argv[1],
    allow_patterns=["*.bin", "*.json", "*.txt", "*.model"],
)
