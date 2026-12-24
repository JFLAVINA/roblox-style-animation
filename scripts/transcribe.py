import argparse
import json
from pathlib import Path
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description='Create word timestamps and SRT locally.')
parser.add_argument('audio')
parser.add_argument('--output', required=True, help='Output path without extension')
parser.add_argument('--language', default=None, help='Whisper language code, e.g. tl or en')
args = parser.parse_args()
config = json.loads((ROOT / '.runtime/config.json').read_text(encoding='utf-8-sig'))
model = WhisperModel(config['whisper_dir'], device='cpu', compute_type='int8')
segments, info = model.transcribe(args.audio, language=args.language, word_timestamps=True)
rows = []
for segment in segments:
    rows.append({'start': segment.start, 'end': segment.end, 'text': segment.text,
                 'words': [{'word': w.word, 'start': w.start, 'end': w.end} for w in segment.words or []]})

def timestamp(seconds):
    ms = round(seconds * 1000)
    return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'

base = Path(args.output)
base.parent.mkdir(parents=True, exist_ok=True)
base.with_suffix('.json').write_text(json.dumps({'language': info.language, 'segments': rows}, ensure_ascii=False, indent=2), encoding='utf-8')
base.with_suffix('.srt').write_text('\n\n'.join(
    f'{i}\n{timestamp(r["start"])} --> {timestamp(r["end"])}\n{r["text"].strip()}'
    for i, r in enumerate(rows, 1)) + '\n', encoding='utf-8')
