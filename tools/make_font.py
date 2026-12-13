"""Makes assets/fonts/literata-display.woff2 from the app's Literata (fonttools and brotli needed).

Pins the optical size to 28 as the app does, keeps weights 500-700 and Latin letters only.
Usage: python tools/make_font.py <app>/app/src/main/res/font/literata_variable.ttf assets/fonts
"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
src, dst = sys.argv[1], sys.argv[2]
f = TTFont(src)
print('axes', [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in f['fvar'].axes])
f = instancer.instantiateVariableFont(f, {"opsz": 28, "wght": (500, 700)})
import io; b = io.BytesIO(); f.save(b); b.seek(0); f = TTFont(b)
opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'pnum', 'lnum']
opts.name_IDs = ['*']; opts.notdef_outline = True
unicodes = set(range(0x20, 0x7F)) | set(range(0xA0, 0x180)) | {0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC, 0x2122, 0x2192}
sub = subset.Subsetter(opts); sub.populate(unicodes=unicodes); sub.subset(f)
out = os.path.join(dst, 'literata-display.woff2'); f.flavor = 'woff2'; f.save(out)
print(out, os.path.getsize(out) // 1024, 'KB')
