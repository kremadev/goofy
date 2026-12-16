#!/usr/bin/env python3
"""stills.py page.html out_dir t1 t2 ...  -> PNG per time + contact sheet. Uses system chromium."""
import sys, os, pathlib, base64, http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
# Overridable for CI: GOOFY_THREE, GOOFY_CHROMIUM ('' = Playwright's bundled browser), GOOFY_ANGLE (gl | swiftshader)
THREE = pathlib.Path(os.environ.get('GOOFY_THREE') or pathlib.Path.home()/'Videos/tiktok/tools/node_modules/three/build/three.module.js')
CHROMIUM = os.environ.get('GOOFY_CHROMIUM', '/usr/bin/chromium') or None
ANGLE = os.environ.get('GOOFY_ANGLE', 'gl')
def launch(p):
    return p.chromium.launch(executable_path=CHROMIUM, headless=True,
        args=['--use-gl=angle',f'--use-angle={ANGLE}','--enable-gpu-rasterization','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
def route(page):
    page.route('**/three.module.js', lambda r: r.fulfill(path=str(THREE), content_type='text/javascript'))
if __name__ == '__main__':
    html = pathlib.Path(sys.argv[1]).resolve(); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    times = [float(x) for x in sys.argv[3:]]
    with sync_playwright() as p:
        b = launch(p); pg = b.new_page(viewport={'width':540,'height':960}); route(pg)
        pg.on('console', lambda m: print('console:', m.text) if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: print('PAGEERROR', e))
        pg.goto(html.as_uri()+'?clean'); pg.wait_for_function('window.__louder', timeout=60000); pg.evaluate('window.__louder.shoutReady')
        files = []
        for t in times:
            d = pg.evaluate(f"(()=>{{window.__exporting=true;window.__louder.frame({t});return document.getElementById('out').toDataURL('image/png')}})()")
            f = out/f'f_{t:07.2f}.png'; f.write_bytes(base64.b64decode(d.split(',')[1])); files.append(f)
        b.close()
    th = [Image.open(f).resize((270,480)) for f in files]; cols = 6; rows = (len(th)+cols-1)//cols
    sheet = Image.new('RGB',(cols*270, rows*480)); [sheet.paste(im,((i%cols)*270,(i//cols)*480)) for i,im in enumerate(th)]
    sheet.save(out/'sheet.png'); print('ok', len(files), out/'sheet.png')
