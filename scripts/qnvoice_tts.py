"""Local Filipino narration with the pinned QnVoice runtime and model."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import wave

ROOT = Path(__file__).resolve().parents[1]


def chunks(text, limit=160):
    result = []
    for sentence in re.split(r'(?<=[.!?])\s+', ' '.join(text.split())):
        part = ''
        for word in sentence.split():
            if part and len(part) + len(word) + 1 > limit:
                result.append(part)
                part = ''
            part = (part + ' ' + word).strip()
        if part:
            result.append(part)
    return result


def synthesize(text, output):
    config = json.loads((ROOT / '.runtime/config.json').read_text(encoding='utf-8-sig'))
    cli, model, ffmpeg = Path(config['cli']), Path(config['model_dir']), config['ffmpeg']
    output = Path(output).resolve()
    if not text.strip() or output.suffix.lower() not in ('.wav', '.mp3'):
        raise ValueError('Provide narration and a WAV or MP3 output path')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        folder = Path(temp)
        parts = chunks(text)
        for i, phrase in enumerate(parts):
            target = folder / f'part-{i:03}.wav'
            result = subprocess.run([str(cli), '--cpu', '--text', phrase, '--reference',
                                     str(model / 'voice-reference.wav'), '--steps', '160',
                                     '--timesteps', '6', '--seed', '98000', '--output', str(target),
                                     str(model / 'voice-language.gguf'), str(model / 'voice-acoustic.gguf')],
                                    stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            if result.returncode:
                raise RuntimeError(result.stderr.decode(errors='replace')[-4000:])
            if not target.is_file() or target.stat().st_size < 1000:
                raise RuntimeError(f'No usable audio for part {i}')
        if len(parts) > 1:
            with wave.open(str(folder / 'part-000.wav'), 'rb') as source:
                params = source.getparams()
            with wave.open(str(folder / 'silence.wav'), 'wb') as silence:
                silence.setparams(params)
                silence.writeframes(b'\0' * (int(params.framerate * .28) * params.nchannels * params.sampwidth))
        entries = []
        for i in range(len(parts)):
            if i:
                entries.append("file 'silence.wav'")
            entries.append(f"file 'part-{i:03}.wav'")
        listing = folder / 'concat.txt'
        listing.write_text('\n'.join(entries) + '\n', encoding='ascii')
        final = folder / ('final' + output.suffix.lower())
        codec = ['-c:a', 'libmp3lame', '-b:a', '160k'] if output.suffix.lower() == '.mp3' else ['-c:a', 'pcm_s16le']
        subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat',
                        '-safe', '0', '-i', str(listing), *codec, str(final)], check=True)
        final.replace(output)
    return output


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--text')
    source.add_argument('--text-file')
    parser.add_argument('--output', required=True)
    args = parser.parse_args()
    text = args.text if args.text is not None else Path(args.text_file).read_text(encoding='utf-8')
    print(synthesize(text, args.output))
