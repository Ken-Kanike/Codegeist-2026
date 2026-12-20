"""Makes the demo video from real runs. python video/make.py [--fps 30] [--voice local|edge] [--stills]

--voice local uses the voice built into Windows. --voice edge sends the text in script.json to Microsoft: ask first.
"""
import argparse, json, pathlib, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
here = pathlib.Path(__file__).parent.resolve()
out = here / 'out'
PAUSE, LEAD, TAIL = .3, .45, .45
SPEAKER, RATE = 'en-US-AndrewNeural', '+0%'
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'

def say(script, voice):
    """One sound file for each sentence, so captions and pictures follow the real voice."""
    folder = out / voice
    folder.mkdir(parents=True, exist_ok=True)
    lines = [(f'{s["id"]}-{i}', t) for s in script for i, t in enumerate(s['say'])]
    key = lambda t: f'{SPEAKER} {RATE} {t}' if voice == 'edge' else t
    todo = [(n, t) for n, t in lines if not (folder / f'{n}.txt').exists() or (folder / f'{n}.txt').read_text('utf-8') != key(t)]
    if todo and voice == 'edge':
        import asyncio, edge_tts
        gate = asyncio.Semaphore(4)
        async def one(n, t):
            async with gate:
                for wait in (2, 5, 10, 0):
                    try: return await edge_tts.Communicate(t, SPEAKER, rate=RATE).save(str(folder / f'{n}.mp3'))
                    except Exception:
                        if not wait: raise
                        await asyncio.sleep(wait)
        async def every(): await asyncio.gather(*(one(n, t) for n, t in todo))
        asyncio.run(every())
        for n, _ in todo: ff('-i', folder / f'{n}.mp3', '-af', TRIM, '-ar', '48000', '-ac', '1', folder / f'{n}.wav')
    elif todo:
        (folder / 'todo.json').write_text(json.dumps([{'f': str(folder / f'{n}.raw.wav'), 't': t} for n, t in todo]), 'utf-8')
        ps = ("Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft David Desktop');"
              f"foreach ($x in (Get-Content -Raw -Encoding UTF8 '{folder / 'todo.json'}' | ConvertFrom-Json)) {{ $s.SetOutputToWaveFile($x.f); $s.Speak($x.t) }}; $s.Dispose()")
        subprocess.run(['powershell', '-NoProfile', '-Command', ps], check=True)
        for n, _ in todo: ff('-i', folder / f'{n}.raw.wav', '-af', TRIM, '-ar', '48000', '-ac', '1', folder / f'{n}.wav')
    for n, t in todo: (folder / f'{n}.txt').write_text(key(t), 'utf-8')
    return folder

def ff(*args): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *map(str, args)], check=True)

def plan(script, folder):
    start, timing = 0, []
    for s in script:
        t, at, dur = LEAD, [], []
        for i in range(len(s['say'])):
            with wave.open(str(folder / f'{s["id"]}-{i}.wav')) as w: d = w.getnframes() / w.getframerate()
            at.append(round(t, 3)); dur.append(round(d, 3)); t += d + PAUSE
        length = round(t - PAUSE + s.get('hold', TAIL), 3)
        timing.append({**s, 'start': round(start, 3), 'len': length, 'at': at, 'dur': dur}); start += length
    return timing, start

def frames(job):
    from playwright.sync_api import sync_playwright
    times, timing, data, folder = job
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1920, 'height': 1080})
        page.goto((here / 'page.html').as_uri())
        page.evaluate('([t, d]) => setup(t, d)', [timing, data])
        for name, t in times:
            page.evaluate('(t) => seek(t)', t)
            page.screenshot(path=f'{folder}/{name}.jpg', type='jpeg', quality=93)
        browser.close()

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--fps', type=int, default=30); a.add_argument('--voice', choices=['local', 'edge'], default='local'); a.add_argument('--stills', action='store_true'); a.add_argument('--sound', action='store_true', help='make only the sound, for pictures that exist'); a.add_argument('--only', default='', help='with --stills: only these scenes, separated by commas')
    a = a.parse_args()
    script = json.loads((here / 'script.json').read_text('utf-8')); data = json.loads((here / 'data.json').read_text('utf-8'))
    folder = say(script, a.voice)
    timing, total = plan(script, folder)
    print(f'{total:.1f} seconds')
    pics = out / ('stills' if a.stills else 'frames'); pics.mkdir(parents=True, exist_ok=True)
    (out / 'timing.json').write_text(json.dumps(timing), 'utf-8')
    if a.stills: times = [(f'{n:02}-{s["id"]}-{i}', s['start'] + s['at'][i] + s['dur'][i] - .05) for n, s in enumerate(timing) for i in range(len(s['at'])) if not a.only or s['id'] in a.only.split(',')]
    else: times = [(f'{i:05}', i / a.fps) for i in range(int(total * a.fps))]
    if not a.sound:
        for old in pics.glob('*.jpg'): old.unlink()
        jobs = 7
        with ProcessPoolExecutor(jobs) as pool: list(pool.map(frames, [(times[i::jobs], timing, data, str(pics)) for i in range(jobs)]))
    if a.stills: sys.exit()
    lines = [(s['start'] + s['at'][i], s['dur'][i], s['say'][i], folder / f'{s["id"]}-{i}.wav') for s in timing for i in range(len(s['say']))]
    def stamp(x): return f'{int(x // 3600):02}:{int(x // 60 % 60):02}:{int(x % 60):02},{int(x * 1000 % 1000):03}'
    (out / 'airspace.srt').write_text('\n'.join(f'{n}\n{stamp(b)} --> {stamp(b + d + .2)}\n{t}\n' for n, (b, d, t, _) in enumerate(lines, 1)), 'utf-8')
    import sound
    sound.mix(timing, total, lines, out / 'mix.wav')
    # Two passes: measure first, then bring the whole track to the loudness that YouTube plays.
    test = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(out / 'mix.wav'), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(test[test.rindex('{'):test.rindex('}') + 1])
    level = f'loudnorm=I=-15:TP=-1.5:LRA=11:linear=true:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}:measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}'
    # 160k on purpose: the AAC encoder of ffmpeg 9.1 can hang at 192k.
    ff('-i', out / 'mix.wav', '-af', level, '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', out / 'sound.m4a')
    if not a.sound: ff('-framerate', a.fps, '-i', pics / '%05d.jpg', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-tune', 'animation', '-pix_fmt', 'yuv420p', out / 'picture.mp4')
    ff('-i', out / 'picture.mp4', '-i', out / 'sound.m4a', '-c', 'copy', '-movflags', '+faststart', out / f'airspace-{a.voice}.mp4')
    print(out / f'airspace-{a.voice}.mp4')
