#!/usr/bin/env python3
"""build.py <slug> "<Title>"  — stitch <slug>_defs.js + kit + <slug>_fx.js + <slug>_audio.js into ../pages/<slug>.html"""
import pathlib, sys
D = pathlib.Path(__file__).parent; slug, title = sys.argv[1], sys.argv[2]
J = (D/'jump_body.js').read_text().split('\n'); sl = lambda a, b: '\n'.join(J[a-1:b]) + '\n'
rd = lambda n: (D/n).read_text()
body = (sl(1, 20) + rd(f'{slug}_defs.js') + rd('kit_part.js') + sl(68, 140) + rd('kit_scene.js') + rd('kit_props.js') + rd(f'{slug}_fx.js')
        + sl(435, 498) + rd('kit_audio.js') + rd(f'{slug}_audio.js') + rd('kit_audio_end.js') + sl(544, 580)).replace('everyone_jumps', slug)
mo = rd('src_moon.html').split('\n')
head = '\n'.join(mo[:30]).replace('<title>Moon Crash</title>', f'<title>{title}</title>')
out = head + '\n' + body + '\n</script>\n' + (D.parent/'tools'/'exporter.js').read_text() + '\n</body>\n</html>\n'
out = out.replace('__SHOUT_B64__', (D.parent/'sound'/'shout.b64').read_text().strip())
dst = D.parent/'pages'/f'{slug}.html'; dst.write_text(out); print('wrote', dst, len(out)//1024, 'KB')
