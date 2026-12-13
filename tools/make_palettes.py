"""Writes palettes.css from the app's palette code (the five palettes, light and dark).

Usage: python tools/make_palettes.py <app>/app/src/main/java/com/anddev/flavorshelf/ui/theme palettes.css
"""
import re, sys
pal_src = open(sys.argv[1] + '/Palettes.kt', encoding='utf-8-sig').read()
ext_src = open(sys.argv[1] + '/ExtendedColor.kt', encoding='utf-8-sig').read()
out = sys.argv[2]

def col(hexv, alpha=None):
    a = int(hexv[0:2], 16) / 255; r, g, b = (int(hexv[i:i+2], 16) for i in (2, 4, 6))
    if alpha is not None: a = float(alpha)
    return f'#{hexv[2:].lower()}' if a >= 0.999 else f'rgba({r}, {g}, {b}, {a:g})'

def parse_block(body):
    d = {}
    for m in re.finditer(r'(\w+)\s*=\s*Color\(0x([0-9A-Fa-f]{8})\)(?:\.copy\(alpha\s*=\s*([0-9.]+)f\))?', body):
        d[m.group(1)] = col(m.group(2), m.group(3))
    return d

schemes = {}
for m in re.finditer(r'private val (\w+?)(Light|Dark) = (?:light|dark)ColorScheme\((.*?)\n\)', pal_src, re.S):
    schemes[(m.group(1), m.group(2))] = parse_block(m.group(3))
swatches = {}
for m in re.finditer(r'private val (\w+)Palette = FsPalette\(.*?swatches = listOf\((.*?)\),\n\)', pal_src, re.S):
    swatches[m.group(1)] = [col(h) for h in re.findall(r'0x([0-9A-Fa-f]{8})', m.group(2))]
ext = {}
for m in re.finditer(r'(Light|Dark)\w* = ExtendedColors\((.*?)\n\)', ext_src, re.S):
    ext[m.group(1)] = parse_block(m.group(2))
if len(ext) < 2:
    # fall back: first block light, second dark
    blocks = re.findall(r'ExtendedColors\((.*?)\n\)', ext_src, re.S)
    ext = {'Light': parse_block(blocks[-2]), 'Dark': parse_block(blocks[-1])}

names = {'GraphiteEmber': 'graphite', 'GrapeOrchid': 'grape', 'InkAmber': 'ink', 'PineBrass': 'pine', 'EspressoCaramel': 'espresso'}
roles = ['primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer', 'secondary', 'onSecondary', 'secondaryContainer',
         'onSecondaryContainer', 'tertiary', 'tertiaryContainer', 'onTertiaryContainer', 'error', 'background', 'onBackground',
         'surface', 'onSurface', 'onSurfaceVariant', 'outline', 'outlineVariant', 'surfaceContainerLowest', 'surfaceContainerLow',
         'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest', 'inverseSurface', 'inverseOnSurface']
ext_roles = ['success', 'successContainer', 'onSuccessContainer', 'favorite', 'premium', 'premiumContainer', 'onPremiumContainer']
kebab = lambda s: re.sub(r'([A-Z])', lambda m: '-' + m.group(1).lower(), s)

def decls(kt, mode, ind):
    s, d = schemes[(kt, mode)], schemes[(kt, 'Dark')]
    lines = [f'color-scheme: {mode.lower()};']
    lines += [f'--{kebab(r)}: {s[r]};' for r in roles]
    lines += [f'--{kebab(r)}: {ext[mode][r]};' for r in ext_roles if r in ext[mode]]
    lines += [f'--hero-base: {d["background"]};', f'--hero-raised: {d["surfaceContainerHigh"]};', f'--hero-glow: {d["primary"]};',
              f'--hero-glow-deep: {d["primaryContainer"]};', f'--hero-accent: {d["secondary"]};', f'--hero-accent-deep: {d["secondaryContainer"]};',
              f'--hero-text: {d["onSurface"]};', f'--hero-muted: {d["onSurfaceVariant"]};', f'--hero-on-glow: {d["onPrimary"]};']
    return '\n'.join(ind + l for l in lines)

css = ['/* FlavorShelf site palettes. GENERATED from the app (ui/theme/Palettes.kt + ExtendedColor.kt): the same five',
       '   palettes, light and dark, with the same Material 3 roles. Graphite & ember is the default, as in the app.',
       '   The hero and CTA bands always use the palette\'s dark look (--hero-*), like the Play feature graphic. */', '']
for kt, short in names.items():
    base = ':root' if short == 'graphite' else f':root[data-palette="{short}"]'
    css += [f'{base} {{', decls(kt, 'Light', '  '), '}']
    css += [f'{base}[data-theme="dark"] {{', decls(kt, 'Dark', '  '), '}']
    css += ['@media (prefers-color-scheme: dark) {', f'  {base}:not([data-theme="light"]) {{', decls(kt, 'Dark', '    '), '  }', '}', '']
open(out, 'w', encoding='utf-8', newline='\n').write('\n'.join(css))
print('extended light', ext['Light']); print('extended dark', ext['Dark'])
for kt, short in names.items(): print(short, swatches[kt])
