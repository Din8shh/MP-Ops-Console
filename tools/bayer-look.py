#!/usr/bin/env python3
"""Builds bayer/look.js and bayer/look.css, the Bayer page's own copy of the Field look.

The Bayer page must load nothing from the console, so it cannot import field-kit.js, field-pages.js or the two
stylesheets. Run this after changing any of them, then bump LOOK_V in bayer/index.html:
    python3 tools/bayer-look.py
Comments are left out: they describe the console's other logins, which are no business of a partner page.
"""
import re
from pathlib import Path

R = Path(__file__).resolve().parent.parent
read = lambda f: (R / f).read_text(encoding='utf-8')


def bare(s, js=False):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    if js:
        s = re.sub(r'^\s*//.*$', '', s, flags=re.M)
        s = re.sub(r'[ \t]+// .*$', '', s, flags=re.M)
    return re.sub(r'\n\s*\n+', '\n', s).strip() + '\n'


note = '/* Built by tools/bayer-look.py. Do not edit here. */\n'
kit = re.sub(r'^export function', 'function', read('field-kit.js'), flags=re.M)
pages = re.sub(r"^import .*$", '', read('field-pages.js'), flags=re.M)
(R / 'bayer/look.js').write_text(note + bare(kit, True) + bare(pages, True), encoding='utf-8')
(R / 'bayer/look.css').write_text(note + bare(read('wheat-field.css')) + bare(read('field-pages.css')), encoding='utf-8')
