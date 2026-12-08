"""Symbol for the Chinyere Udoma Foundation.

Two open hands, a taller person, and a smaller child.
The drawing is the one checked in the browser: fingers and thumbs
are visible, and each person is a head on a body.
"""

from pathlib import Path

OUT = Path(__file__).resolve().parent

BURGUNDY = "#12070a"
RED = "#ff2d2d"
IVORY = "#f7f1ea"

HAND = (
    "M 70 196 C 46 184 38 150 48 122 L 58 96 "
    "C 62 84 74 80 78 92 L 84 112 L 90 78 "
    "C 94 64 108 62 112 76 L 116 112 L 122 86 "
    "C 126 72 140 72 144 86 L 140 120 "
    "C 156 112 176 124 170 146 C 164 168 140 176 124 168 "
    "C 116 188 96 204 70 196 Z"
)


def placed(x, y, sx, sy):
    corners = []
    for px, py in ((38, 62), (180, 62), (38, 204), (180, 204)):
        corners.append((x + px * sx, y + py * sy))
    return corners


def artwork(hand, adult, child):
    body = f"""  <g fill="{hand}">
    <g transform="translate(-6 78) scale(1.28)">
      <path d="{HAND}"/>
    </g>
    <g transform="translate(526 78) scale(-1.28 1.28)">
      <path d="{HAND}"/>
    </g>
  </g>
  <g fill="{adult}">
    <rect x="188" y="132" width="64" height="112" rx="28"/>
    <circle cx="220" cy="112" r="36"/>
  </g>
  <g fill="{child}">
    <rect x="262" y="164" width="44" height="80" rx="20"/>
    <circle cx="284" cy="152" r="24"/>
  </g>
"""
    pts = placed(-6, 78, 1.28, 1.28) + placed(526, 78, -1.28, 1.28)
    pts += [
        (188, 76),
        (252, 244),
        (262, 128),
        (308, 244),
        (184, 112),
        (256, 112),
    ]
    return body, pts


def viewbox_of(pts, pad=12):
    minx = min(p[0] for p in pts) - pad
    miny = min(p[1] for p in pts) - pad
    maxx = max(p[0] for p in pts) + pad
    maxy = max(p[1] for p in pts) + pad
    return minx, miny, maxx - minx, maxy - miny


def svg(viewbox, body):
    vx, vy, vw, vh = viewbox
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.2f} {vy:.2f} {vw:.2f} {vh:.2f}">\n'
        f"{body}</svg>\n"
    )


def icon_svg(viewbox, body):
    vx, vy, vw, vh = viewbox
    side = 32
    pad = 2.2
    inner = side - pad * 2
    scale = min(inner / vw, inner / vh)
    draw_w, draw_h = vw * scale, vh * scale
    x = (side - draw_w) / 2
    y = (side - draw_h) / 2
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {side} {side}">\n'
        f'  <rect width="{side}" height="{side}" fill="{BURGUNDY}"/>\n'
        f'  <svg x="{x:.2f}" y="{y:.2f}" width="{draw_w:.2f}" height="{draw_h:.2f}" '
        f'viewBox="{vx:.2f} {vy:.2f} {vw:.2f} {vh:.2f}">\n'
        f"{body}  </svg>\n"
        "</svg>\n"
    )


def main():
    pairs = {
        "symbol.svg": (BURGUNDY, BURGUNDY, RED),
        "symbol-dark.svg": (IVORY, IVORY, RED),
        "symbol-mono.svg": (BURGUNDY, BURGUNDY, BURGUNDY),
        "symbol-mono-light.svg": (IVORY, IVORY, IVORY),
    }
    light, pts = artwork(*pairs["symbol.svg"])
    vb = viewbox_of(pts)
    for name, colors in pairs.items():
        body, _ = artwork(*colors)
        (OUT / name).write_text(svg(vb, body), encoding="utf-8")
        print("wrote", name)
    dark, _ = artwork(IVORY, IVORY, RED)
    (OUT / "icon.svg").write_text(icon_svg(vb, dark), encoding="utf-8")
    print("wrote icon.svg")


if __name__ == "__main__":
    main()
