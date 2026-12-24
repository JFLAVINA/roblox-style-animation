import argparse
import asyncio
from pathlib import Path
import edge_tts

parser = argparse.ArgumentParser(description='Online Edge neural voice for English or dialogue.')
source = parser.add_mutually_exclusive_group(required=True)
source.add_argument('--text')
source.add_argument('--text-file')
parser.add_argument('--voice', default='en-US-AndrewNeural')
parser.add_argument('--rate', default='+0%')
parser.add_argument('--pitch', default='+0Hz')
parser.add_argument('--output', required=True)
args = parser.parse_args()
text = args.text if args.text is not None else Path(args.text_file).read_text(encoding='utf-8')
output = Path(args.output)
output.parent.mkdir(parents=True, exist_ok=True)
asyncio.run(edge_tts.Communicate(text, args.voice, rate=args.rate, pitch=args.pitch).save(str(output)))
