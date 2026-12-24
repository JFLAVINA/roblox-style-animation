"""Mux a rendered scene, narration and optional licensed music into a vertical MP4."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
from captions import write_ass

ROOT = Path(__file__).resolve().parents[1]
config = json.loads((ROOT / '.runtime/config.json').read_text(encoding='utf-8-sig'))
parser = argparse.ArgumentParser()
parser.add_argument('--video', required=True)
parser.add_argument('--voice', required=True)
parser.add_argument('--music', help='User-provided or licensed soundtrack')
parser.add_argument('--captions', help='Word-timestamp JSON from transcribe.py')
parser.add_argument('--output', required=True)
args = parser.parse_args()
output = Path(args.output).resolve()
output.parent.mkdir(parents=True, exist_ok=True)
cmd = [config['ffmpeg'], '-hide_banner', '-y', '-i', str(Path(args.video).resolve()), '-i', str(Path(args.voice).resolve())]
if args.music:
    cmd += ['-stream_loop', '-1', '-i', str(Path(args.music).resolve()), '-filter_complex',
            '[1:a]highpass=f=80,acompressor,loudnorm=I=-14:TP=-1.5:LRA=11[v];'
            '[2:a]volume=0.14[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]']
else:
    cmd += ['-filter_complex', '[1:a]highpass=f=80,acompressor,loudnorm=I=-14:TP=-1.5:LRA=11[a]']
with tempfile.TemporaryDirectory() as temp:
    video_filter = 'scale=1080:1920:flags=lanczos,setsar=1'
    if args.captions:
        write_ass(args.captions, Path(temp) / 'captions.ass')
        video_filter += ',ass=filename=captions.ass'
    cmd += ['-map', '0:v:0', '-map', '[a]', '-vf', video_filter,
            '-r', '30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', str(output)]
    subprocess.run(cmd, check=True, cwd=temp)
