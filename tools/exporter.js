<script type="module">
/* ============================================================
   Export MP4: renders every frame offline (no dropped frames),
   encodes H.264 + AAC with WebCodecs and saves a real .mp4.
   Needs Google Chrome / Edge (WebCodecs + H.264 encoder).
   ============================================================ */
const MUXER_URL = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.mjs';
const qs = new URLSearchParams(location.search);
const ui = document.getElementById('ui'), statusEl = document.getElementById('status');
const btn = document.createElement('button');
btn.id = 'mp4'; btn.textContent = '⬇ Export MP4';
btn.style.background = '#2a9d8f'; btn.style.color = '#fff';
ui.appendChild(btn);
const FPS = 30, VW = 1080, VH = 1920, SR = 48000;

async function pickVideo() {
  for (const codec of ['avc1.640028', 'avc1.4D4028', 'avc1.42E028', 'avc1.640033', 'avc1.42E033']) {
    const cfg = { codec, width: VW, height: VH, bitrate: 14e6, framerate: FPS, avc: { format: 'avc' } };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch {}
  }
  return null;
}
async function pickAudio() {
  for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) {
    const cfg = { codec, sampleRate: SR, numberOfChannels: 2, bitrate: 192000 };
    try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return [cfg, mux]; } catch {}
  }
  return [null, null];
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function exportMp4() {
  const L = window.__louder;
  if (!('VideoEncoder' in window) || !('AudioEncoder' in window)) { statusEl.textContent = 'No WebCodecs here. Use Google Chrome.'; return; }
  for (const b of ui.querySelectorAll('button')) b.disabled = true;
  window.__exporting = true;
  try {
    statusEl.textContent = 'loading...';
    await L.shoutReady;
    const { Muxer, ArrayBufferTarget } = await import(MUXER_URL);
    const vcfg = await pickVideo();
    if (!vcfg) throw new Error('this browser has no H.264 encoder (use Google Chrome)');
    const [acfg, amux] = await pickAudio();
    const secs = qs.has('exportsec') ? +qs.get('exportsec') : L.DUR;
    const total = Math.ceil(secs * FPS);

    statusEl.textContent = 'rendering audio...';
    const oc = new OfflineAudioContext(2, Math.ceil(total / FPS * SR), SR);
    L.buildAudio(oc, 0, [oc.destination]);
    const audio = await oc.startRendering();

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target, fastStart: 'in-memory', firstTimestampBehavior: 'offset',
      video: { codec: 'avc', width: VW, height: VH, frameRate: FPS },
      ...(acfg ? { audio: { codec: amux, numberOfChannels: 2, sampleRate: SR } } : {}),
    });
    let err = null;

    if (acfg) {
      const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => err = e });
      aenc.configure(acfg);
      const CH = 1024, l = audio.getChannelData(0), r = audio.getChannelData(1);
      for (let i = 0; i < audio.length; i += CH) {
        const n = Math.min(CH, audio.length - i), data = new Float32Array(n * 2);
        data.set(l.subarray(i, i + n), 0); data.set(r.subarray(i, i + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data });
        aenc.encode(ad); ad.close();
      }
      await aenc.flush(); aenc.close();
    }

    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => err = e });
    venc.configure(vcfg);
    const canvas = document.getElementById('out');
    const t0 = performance.now();
    for (let i = 0; i < total; i++) {
      if (err) throw err;
      L.frame(i / FPS);
      const vf = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      venc.encode(vf, { keyFrame: i % (FPS * 2) === 0 });
      vf.close();
      while (venc.encodeQueueSize > 6) await sleep(1);
      if (i % 10 === 0) {
        const el = (performance.now() - t0) / 1000, eta = el / (i + 1) * (total - i - 1);
        statusEl.textContent = `exporting ${Math.round(i / total * 100)}%  (~${Math.ceil(eta)} s left)`;
        await sleep(0);
      }
    }
    await venc.flush(); venc.close();
    if (err) throw err;
    muxer.finalize();

    const base = (location.pathname.split('/').pop() || 'video.html').replace(/\.html?$/i, '');
    const name = base + (qs.has('short') ? '_short' : '') + '.mp4';
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    window.__lastExport = { name, size: blob.size, frames: total, video: vcfg.codec, audio: acfg ? acfg.codec : 'none' };
    statusEl.textContent = `saved ${name} (${(blob.size / 1e6).toFixed(1)} MB)` +
      (amux === 'opus' ? ' · audio is Opus, if TikTok complains: ffmpeg -i in.mp4 -c:v copy -c:a aac out.mp4' : '') +
      (!acfg ? ' · WARNING: no audio encoder, video is silent' : '');
  } catch (e) {
    statusEl.textContent = 'export failed: ' + (e && e.message || e);
    console.error(e);
    window.__lastExport = { error: String(e && e.message || e) };
  } finally {
    window.__exporting = false;
    for (const b of ui.querySelectorAll('button')) b.disabled = false;
  }
}
btn.onclick = exportMp4;
window.__exportMp4 = exportMp4;
</script>
