"""Makes the thumbnail and the 3:2 gallery pictures for Devpost from the same scenes as the video."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from make import here, out, plan, say
media = here.parent / 'airspace' / 'media'
GALLERY = [('1-without-airspace', 'broken', 1), ('2-hold-in-jira', 'hold', 0), ('3-accepted', 'accepted', 0), ('4-agents-with-airspace', 'finish', 2), ('5-results', 'results', 2), ('6-pull-request-check', 'pr', 0, .3)]
THUMB = '''<style>body{margin:0;width:1280px;height:720px;background:#0d1729;color:#eef3fb;font:600 40px "Segoe UI";display:flex;flex-direction:column;justify-content:center;padding:0 80px;box-sizing:border-box}
b{font-size:104px;line-height:1.08;letter-spacing:-2px;font-weight:700}div{display:flex;align-items:center;gap:26px;margin-top:56px;font-size:52px}</style>
<b>Both agents passed.<br><span style="color:#ff8585">Together they broke.</span></b><div>LOGO<span>Airspace for Jira</span></div>'''
timing, _ = plan(*(lambda s: (s, say(s, 'local')))(json.loads((here / 'script.json').read_text('utf-8'))))
data = json.loads((here / 'data.json').read_text('utf-8'))
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1920, 'height': 1280})
    page.goto((here / 'page.html').as_uri())
    page.add_style_tag(content='body{height:1280px}.cap,.parts{display:none}.scene{padding-bottom:64px}')
    page.evaluate('([t, d]) => setup(t, d)', [timing, data])
    for name, scene, line, *early in GALLERY:
        s = next(x for x in timing if x['id'] == scene)
        end = s['start'] + s['at'][line] + s['dur'][line]
        # A scene's last sentence ends as the next scene slides in. 'early' takes that picture before the slide starts.
        page.evaluate('(t) => seek(t)', end - early[0] if early else end + (.25 if line == len(s['at']) - 1 else 0))
        page.screenshot(path=media / f'{name}.png')
    logo = (here.parent / 'airspace' / 'media' / 'logo.svg').read_text('utf-8').replace('<svg', '<svg width="110"', 1)
    page.set_viewport_size({'width': 1280, 'height': 720})
    page.set_content(THUMB.replace('LOGO', logo))
    page.screenshot(path=media / 'thumbnail.png')
    browser.close()
