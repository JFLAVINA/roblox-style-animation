"""Prepare locally supplied, authorized recordings for the video pipeline."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--input', type=Path, help='Local audio or video file')
    source.add_argument('--playlist', type=Path, help='JSON list of local clips')
    parser.add_argument('--output', type=Path, required=True, help='Output WAV or MP3')
    parser.add_argument('--ffmpeg', help='FFmpeg executable; defaults to runtime config or PATH')
    parser.add_argument('--force', action='store_true', help='Replace existing output')
    args = parser.parse_args()
    config = ROOT / '.runtime/config.json'
    ff = args.ffmpeg or (json.loads(config.read_text(encoding='utf-8-sig'))['ffmpeg'] if config.exists() else 'ffmpeg')
    out = args.output.resolve()
    if out.suffix.lower() not in ('.wav', '.mp3'):
        parser.error('Output must be WAV or MP3')
    if out.exists() and not args.force:
        parser.error('Output exists; choose a new path or use --force')
    if args.playlist:
        manifest = args.playlist.resolve()
        entries = json.loads(manifest.read_text(encoding='utf-8-sig'))
        base = manifest.parent
    else:
        entries = [{'path': str(args.input.resolve())}]
        base = Path.cwd()
    if not isinstance(entries, list) or not entries:
        parser.error('Playlist must contain at least one clip')
    clips = []
    for entry in entries:
        path = (base / entry['path']).resolve()
        if not path.is_file() or path == out:
            parser.error(f'Missing input or output matches input: {path}')
        start = float(entry.get('start', 0))
        duration = float(entry['duration']) if 'duration' in entry else None
        tempo = float(entry.get('tempo', 1))
        gap = float(entry.get('gap', 0))
        if not all(math.isfinite(v) for v in (start, tempo, gap)) or start < 0 or gap < 0 or not .5 <= tempo <= 2:
            parser.error('Use nonnegative start/gap and tempo between 0.5 and 2')
        if duration is not None and (not math.isfinite(duration) or duration <= 0):
            parser.error('Duration must be positive')
        clips.append((path, start, duration, tempo, gap))
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        parts = []
        for i, (path, start, duration, tempo, gap) in enumerate(clips):
            cmd = [ff, '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start), '-i', str(path)]
            filters = ([f'atrim=duration={duration}'] if duration is not None else [])
            filters += ['asetpts=PTS-STARTPTS', f'atempo={tempo}', 'aresample=48000', 'aformat=channel_layouts=stereo']
            if gap:
                filters.append(f'apad=pad_dur={gap}')
            part = Path(temp) / f'{i:04}.wav'
            subprocess.run(cmd + ['-vn', '-af', ','.join(filters), '-c:a', 'pcm_s16le', str(part)], check=True)
            parts.append(part)
        codec = ['-c:a', 'libmp3lame', '-b:a', '192k'] if out.suffix.lower() == '.mp3' else ['-c:a', 'pcm_s16le']
        cmd = [ff, '-hide_banner', '-loglevel', 'error', '-y' if args.force else '-n']
        for part in parts:
            cmd += ['-i', str(part)]
        inputs = ''.join(f'[{i}:a]' for i in range(len(parts)))
        filters = (f'{inputs}concat=n={len(parts)}:v=0:a=1,'
                   'highpass=f=80,acompressor,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
        subprocess.run(cmd + ['-filter_complex', filters, '-map', '[a]', *codec, str(out)], check=True)
    print(out)


if __name__ == '__main__':
    main()
