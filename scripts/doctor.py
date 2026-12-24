import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
config = json.loads((ROOT / '.runtime/config.json').read_text(encoding='utf-8-sig'))
for key in ('node', 'python', 'chrome', 'ffmpeg', 'cli'):
    if not Path(config[key]).is_file():
        sys.exit(f'Missing {key}: {config[key]}')
for name in ('voice-language.gguf', 'voice-acoustic.gguf', 'voice-reference.wav'):
    if not (Path(config['model_dir']) / name).is_file():
        sys.exit(f'Missing voice model: {name}')
for name in ('model.bin', 'config.json', 'tokenizer.json'):
    if not (Path(config['whisper_dir']) / name).is_file():
        sys.exit(f'Missing Whisper model: {name}')
subprocess.run([config['node'], '--version'], check=True)
subprocess.run([config['ffmpeg'], '-version'], check=True, stdout=subprocess.DEVNULL)
import edge_tts
import faster_whisper
print('Ready: Node, Chrome, FFmpeg, Edge TTS, faster-whisper and local QnVoice assets.')
