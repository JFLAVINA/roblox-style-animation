"""Convert transcribe.py word timestamps into highlighted vertical ASS captions."""
import argparse
import json
from pathlib import Path


def ass_time(seconds):
    cs = max(0, round(seconds * 100))
    return f'{cs // 360000}:{cs // 6000 % 60:02}:{cs // 100 % 60:02}.{cs % 100:02}'


def escape(text):
    return text.replace('\\', ' ').replace('{', '(').replace('}', ')').replace('\n', ' ')


def write_ass(source, destination):
    data = json.loads(Path(source).read_text(encoding='utf-8'))
    words = [w for segment in data['segments'] for w in segment['words'] if w['word'].strip()]
    header = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,60,&H00FFFFFF,&H00FFFFFF,&H001A1420,&H80000000,-1,0,0,0,100,100,0,0,1,5,2,2,65,65,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
    events = []
    for offset in range(0, len(words), 5):
        group = words[offset:offset + 5]
        for i, word in enumerate(group):
            start = word['start']
            end = max(group[i + 1]['start'] if i + 1 < len(group) else word['end'], start + .01)
            labels = []
            for j, item in enumerate(group):
                color = '&H000B9EF5&' if i == j else '&H00FFFFFF&'
                labels.append('{\\c' + color + '}' + escape(item['word'].strip()))
            text = '{\\an2\\pos(540,1500)}' + ' '.join(labels)
            events.append(f'Dialogue: 0,{ass_time(start)},{ass_time(end)},Default,,0,0,0,,{text}')
    target = Path(destination)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(header + '\n'.join(events) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('source')
    parser.add_argument('destination')
    args = parser.parse_args()
    write_ass(args.source, args.destination)
