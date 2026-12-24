"""Generate new narration using the shared language presets."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
PRESETS = {
    'filipino-story': ('qnvoice_tts.py', []),
    'documentary-en': ('edge_voice.py', [
        '--voice=en-US-AndrewNeural', '--rate=-4%', '--pitch=-2Hz']),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preset', choices=PRESETS, required=True)
    parser.add_argument('--text-file', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    if not args.text_file.is_file():
        parser.error('Text file does not exist')
    if args.output.exists():
        parser.error('Output already exists; choose a new path')
    script, options = PRESETS[args.preset]
    cmd = [sys.executable, str(HERE / script), '--text-file',
           str(args.text_file.resolve()), '--output', str(args.output.resolve()), *options]
    if args.dry_run:
        print(json.dumps(cmd))
    else:
        subprocess.run(cmd, check=True)


if __name__ == '__main__':
    main()
