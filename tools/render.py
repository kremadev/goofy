#!/usr/bin/env python3
"""render.py page.html out.mp4 [--seconds N]  — frame-stepped render (JPEG frames + offline WAV audio -> ffmpeg)."""
import sys, pathlib, base64, subprocess, shutil, time, argparse
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from stills import launch, route
ap = argparse.ArgumentParser(); ap.add_argument('html'); ap.add_argument('out'); ap.add_argument('--seconds', type=float); ap.add_argument('--workers', type=int, default=3)
a = ap.parse_args(); html = pathlib.Path(a.html).resolve(); out = pathlib.Path(a.out).resolve()
work = out.parent/(out.stem+'_work'); shutil.rmtree(work, ignore_errors=True); (work/'frames').mkdir(parents=True)
FPS = 30
def open_page(p):
    b = launch(p); pg = b.new_page(viewport={'width':540,'height':960}); route(pg); pg.set_default_timeout(0)
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto(html.as_uri()+'?clean'); pg.wait_for_function('window.__louder'); pg.evaluate('window.__louder.shoutReady'); pg.evaluate('window.__exporting=true')
    return b, pg
t0 = time.time()
with sync_playwright() as p:
    b, pg = open_page(p)
    dur = pg.evaluate('window.__louder.DUR'); total = min(dur, a.seconds) if a.seconds else dur; N = int(total*FPS)+1
    print(f'DUR {dur:.2f}s  frames {N}')
    # audio
    b64 = pg.evaluate("""async () => {
      const L = window.__louder, sr = 48000, oc = new OfflineAudioContext(2, Math.ceil(sr*(L.DUR+0.3)), sr);
      L.buildAudio(oc, 0, [oc.destination]); const buf = await oc.startRendering();
      const l = buf.getChannelData(0), r = buf.getChannelData(1), n = l.length, u = new Uint8Array(44+n*4), dv = new DataView(u.buffer);
      const w = (o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
      w(0,'RIFF'); dv.setUint32(4,36+n*4,true); w(8,'WAVEfmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,2,true); dv.setUint32(24,sr,true); dv.setUint32(28,sr*4,true); dv.setUint16(32,4,true); dv.setUint16(34,16,true); w(36,'data'); dv.setUint32(40,n*4,true);
      for (let i=0;i<n;i++){ dv.setInt16(44+i*4, Math.max(-1,Math.min(1,l[i]))*32767, true); dv.setInt16(46+i*4, Math.max(-1,Math.min(1,r[i]))*32767, true); }
      let s=''; for (let i=0;i<u.length;i+=0x8000) s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(s); }""")
    (work/'audio.wav').write_bytes(base64.b64decode(b64)); print('audio ok', round(time.time()-t0), 's')
    b.close()
    chunks = [range(i, N, a.workers) for i in range(a.workers)]
    def worker(idx):
        with sync_playwright() as pp:
            bb, g = open_page(pp)
            for i in idx:
                d = g.evaluate(f"(()=>{{window.__louder.frame({i/FPS});return document.getElementById('out').toDataURL('image/jpeg',0.93)}})()")
                (work/'frames'/f'f{i:05d}.jpg').write_bytes(base64.b64decode(d.split(',')[1]))
                if i % 150 == 0: print('  frame', i, '/', N, flush=True)
            bb.close()
    with ThreadPoolExecutor(a.workers) as ex: list(ex.map(worker, chunks))
print('frames done', round(time.time()-t0), 's')
cmd = ['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',str(work/'frames'/'f%05d.jpg'),'-i',str(work/'audio.wav'),'-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-ar','48000','-ac','2','-t',f'{total:.3f}','-movflags','+faststart',str(out)]
subprocess.run(cmd, check=True); print('saved', out, round(out.stat().st_size/1e6,1), 'MB', round(time.time()-t0), 's')
