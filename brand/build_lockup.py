"""Compose symbol and outlined wordmark into lockup SVGs."""

from pathlib import Path

from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

import build_mark

OUT = Path(__file__).resolve().parent
FONTS = OUT / "fonts"

BURGUNDY = "#12070a"
RED = "#ff2d2d"
IVORY = "#f7f1ea"


def load_font(filename, weight):
    font = TTFont(FONTS / filename)
    return instantiateVariableFont(font, {"wght": weight}, inplace=False)


PLAYFAIR = load_font("PlayfairDisplay-Medium.ttf", 500)
PLAYFAIR_ITALIC = load_font("PlayfairDisplay-MediumItalic.ttf", 500)
OUTFIT = load_font("Outfit-Medium.ttf", 500)


def text_paths(font, text, x, baseline, size, tracking, fill):
    cmap = font.getBestCmap()
    glyphset = font.getGlyphSet()
    scale = size / font["head"].unitsPerEm
    cursor = x
    commands = []
    for ch in text:
        name = cmap[ord(ch)]
        glyph = glyphset[name]
        pen = SVGPathPen(glyphset)
        glyph.draw(TransformPen(pen, Transform(scale, 0, 0, -scale, cursor, baseline)))
        command = pen.getCommands()
        if command:
            commands.append(f'<path d="{command}"/>')
        cursor += glyph.width * scale + tracking
    width = cursor - x - (tracking if text else 0)
    return f'<g fill="{fill}">{"".join(commands)}</g>', width


def symbol_group(hand, adult, child, x, y, width):
    body, pts = build_mark.artwork(hand, adult, child)
    minx, miny, vw, vh = build_mark.viewbox_of(pts, pad=0)
    scale = width / vw
    tx = x - minx * scale
    ty = y - miny * scale
    height = vh * scale
    wrapped = (
        f'<g transform="translate({tx:.2f} {ty:.2f}) scale({scale:.4f})">\n{body}</g>'
    )
    return wrapped, width, height


def svg_wrap(width, height, body, bg=None):
    background = ""
    if bg:
        background = f'  <rect width="{width:.2f}" height="{height:.2f}" fill="{bg}"/>\n'
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.2f} {height:.2f}" fill="none">\n'
        f"{background}{body}</svg>\n"
    )


def stacked(hand, adult, child, name_fill, found_fill, bg=None):
    symbol_w = 280
    name_size = 78
    found_size = 15.5
    found_tracking = 3.35
    gap_symbol = 28
    gap_found = 34

    sym, sw, sh = symbol_group(hand, adult, child, 0, 0, symbol_w)
    name, name_w = text_paths(PLAYFAIR, "Chinyere Udoma", 0, 0, name_size, 0, name_fill)
    found, found_w = text_paths(
        OUTFIT, "FOUNDATION", 0, 0, found_size, found_tracking, found_fill
    )

    content_w = max(sw, name_w, found_w)
    pad_x, pad_y = 24, 28
    sym_x = (content_w - sw) / 2
    name_x = (content_w - name_w) / 2
    found_x = (content_w - found_w) / 2

    # Name baseline sits below the symbol. Playfair descender on y is about 0.3em.
    name_baseline = sh + gap_symbol + name_size * 0.78
    found_baseline = name_baseline + gap_found + found_size * 0.72
    height = found_baseline + found_size * 0.35 + pad_y
    width = content_w + pad_x * 2

    body = (
        f'<g transform="translate({pad_x + sym_x:.2f} {pad_y:.2f})">{sym}</g>\n'
        f'<g transform="translate({pad_x + name_x:.2f} {pad_y + name_baseline:.2f})">{name}</g>\n'
        f'<g transform="translate({pad_x + found_x:.2f} {pad_y + found_baseline:.2f})">{found}</g>\n'
    )
    return svg_wrap(width, height, body, bg)


def horizontal(hand, adult, child, name_fill, found_fill, bg=None):
    symbol_w = 118
    name_size = 52
    found_size = 12.25
    found_tracking = 2.55
    gap = 18

    sym, sw, sh = symbol_group(hand, adult, child, 0, 0, symbol_w)
    name, name_w = text_paths(PLAYFAIR, "Chinyere Udoma", 0, 0, name_size, 0, name_fill)
    found, found_w = text_paths(
        OUTFIT, "FOUNDATION", 0, 0, found_size, found_tracking, found_fill
    )

    name_drop = name_size * 0.72
    gap_after_name = name_size * 0.38
    found_drop = found_size * 0.75
    text_h = name_drop + gap_after_name + found_drop + found_size * 0.3
    block_h = max(sh, text_h)
    sym_y = (block_h - sh) / 2
    text_top = (block_h - text_h) / 2
    name_baseline = text_top + name_drop
    found_baseline = name_baseline + gap_after_name + found_drop

    pad_x, pad_y = 8, 8
    width = pad_x * 2 + sw + gap + name_w
    height = pad_y * 2 + block_h
    body = (
        f'<g transform="translate({pad_x:.2f} {pad_y + sym_y:.2f})">{sym}</g>\n'
        f'<g transform="translate({pad_x + sw + gap:.2f} {pad_y + name_baseline:.2f})">{name}</g>\n'
        f'<g transform="translate({pad_x + sw + gap:.2f} {pad_y + found_baseline:.2f})">{found}</g>\n'
    )
    return svg_wrap(width, height, body, bg)


def letterhead():
    symbol_w = 210
    name_size = 64
    found_size = 13.5
    found_tracking = 2.9
    line_size = 20

    sym, sw, sh = symbol_group(BURGUNDY, BURGUNDY, RED, 0, 0, symbol_w)
    name, name_w = text_paths(PLAYFAIR, "Chinyere Udoma", 0, 0, name_size, 0, BURGUNDY)
    found, found_w = text_paths(
        OUTFIT, "FOUNDATION", 0, 0, found_size, found_tracking, RED
    )
    line = "Care for the household left to manage alone."
    line_svg, line_w = text_paths(PLAYFAIR_ITALIC, line, 0, 0, line_size, 0.2, "#6e6260")

    content_w = max(sw, name_w, found_w, line_w)
    pad_x, pad_y = 36, 40
    name_baseline = sh + 26 + name_size * 0.74
    found_baseline = name_baseline + name_size * 0.36 + found_size * 0.75
    line_baseline = found_baseline + 32 + line_size * 0.75
    width = content_w + pad_x * 2
    height = line_baseline + line_size * 0.45 + pad_y

    def place(fragment, item_w, y):
        x = pad_x + (content_w - item_w) / 2
        return f'<g transform="translate({x:.2f} {y:.2f})">{fragment}</g>\n'

    body = (
        place(sym, sw, pad_y)
        + place(name, name_w, pad_y + name_baseline)
        + place(found, found_w, pad_y + found_baseline)
        + place(line_svg, line_w, pad_y + line_baseline)
    )
    return svg_wrap(width, height, body)


def main():
    files = {
        "lockup-stacked.svg": stacked(BURGUNDY, BURGUNDY, RED, BURGUNDY, RED),
        "lockup-stacked-dark.svg": stacked(IVORY, IVORY, RED, IVORY, RED, BURGUNDY),
        "lockup-horizontal.svg": horizontal(BURGUNDY, BURGUNDY, RED, BURGUNDY, RED),
        "lockup-horizontal-dark.svg": horizontal(IVORY, IVORY, RED, IVORY, RED, BURGUNDY),
        "lockup-mono.svg": stacked(BURGUNDY, BURGUNDY, BURGUNDY, BURGUNDY, BURGUNDY),
        "lockup-letterhead.svg": letterhead(),
    }
    for name, text in files.items():
        (OUT / name).write_text(text, encoding="utf-8")
        print("wrote", name)


if __name__ == "__main__":
    main()
