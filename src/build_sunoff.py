#!/usr/bin/env python3
"""Stitch sunoff_* into one self-contained HTML (see README section 4)."""
import pathlib
D = pathlib.Path(__file__).parent
J = (D/'jump_body.js').read_text().split('\n')
sl = lambda a, b: '\n'.join(J[a-1:b]) + '\n'
body = (sl(1, 20) + (D/'sunoff_part.js').read_text() + sl(68, 140) + (D/'sunoff_scene.js').read_text()
        + sl(435, 498) + (D/'sunoff_audio.js').read_text() + sl(544, 580)).replace('everyone_jumps', 'sun_off')
body = body.replace('What if everyone on Earth jumped at once?', 'What if the Sun turned off?')
mo = (D/'src_moon.html').read_text().split('\n')
head = '\n'.join(mo[:30]).replace('<title>Moon Crash</title>', '<title>What if the Sun turned off?</title>')
exp = (D.parent/'tools'/'exporter.js').read_text()
out = head + '\n' + body + '\n</script>\n' + exp + '\n</body>\n</html>\n'
out = out.replace('__SHOUT_B64__', (D.parent/'sound'/'shout.b64').read_text().strip())
dst = D.parent/'pages'/'sun_off.html'
dst.write_text(out); print('wrote', dst, len(out)//1024, 'KB')
