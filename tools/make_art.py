"""Generates the isometric illustrations in img/.  Run:  python tools/make_art.py

Style: isometric objects with three-tone shading (light top, mid left, dark right),
surrounded by small floating UI chips. Palette matches the site (dusty rose, violet,
mint, sand, slate, paper).
"""
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")
os.makedirs(OUT, exist_ok=True)

C = {
    "slate":  ("#5b6170", "#464b58", "#343844"),
    "paper":  ("#f6f2ec", "#ddd6cb", "#c2b9ac"),
    "rose":   ("#f2a0b4", "#e26584", "#b64b67"),
    "violet": ("#c6ccff", "#a3adff", "#7a84d4"),
    "mint":   ("#bfe9cd", "#8fd1a8", "#64a67f"),
    "sand":   ("#f4d3aa", "#e8b27a", "#bf8753"),
    "ink":    ("#2a2733", "#211f29", "#18161e"),
}
INK = "#1a1720"
MONO = "Geist Mono, ui-monospace, Menlo, Consolas, monospace"
COS, SIN = 0.866, 0.5


class Scene:
    def __init__(self, w, h, cx, cy):
        self.w, self.h, self.cx, self.cy = w, h, cx, cy
        self.parts = []

    def P(self, x, y, z):
        return (self.cx + (x - y) * COS, self.cy + (x + y) * SIN - z)

    def poly(self, pts, fill, extra=""):
        s = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        self.parts.append(f'<polygon points="{s}" fill="{fill}" {extra}/>')

    def box(self, x, y, z, w, d, h, color, edge=True):
        top, left, right = C[color] if isinstance(color, str) else color
        P = self.P
        st = 'stroke="rgba(0,0,0,.12)" stroke-width=".8" stroke-linejoin="round"' if edge else ""
        self.poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], left, st)
        self.poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], right, st)
        self.poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top, st)

    # quads drawn on a box face
    def on_top(self, z, x0, x1, y0, y1, fill, extra=""):
        P = self.P
        self.poly([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], fill, extra)

    def on_right(self, x, y0, y1, z0, z1, fill, extra=""):
        P = self.P
        self.poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, extra)

    def on_left(self, y, x0, x1, z0, z1, fill, extra=""):
        P = self.P
        self.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, extra)

    def shadow(self, x, y, w, d, grow=10):
        P = self.P
        self.poly([P(x - grow, y - grow, 0), P(x + w + grow, y - grow, 0),
                   P(x + w + grow, y + d + grow, 0), P(x - grow, y + d + grow, 0)],
                  "rgba(0,0,0,.22)", 'filter="url(#blur)"')

    def raw(self, s):
        self.parts.append(s)

    def chip(self, x, y, w, label, icon="dot", color="mint", float_cls="f1", dark=False):
        """Flat floating UI chip with a small icon and mono label."""
        h = 30
        bg, fg = ("#23212b", "#f3efe8") if dark else ("#fbf8f3", INK)
        top, mid, _ = C[color]
        ic = ""
        ix, iy = x + 15, y + h / 2
        if icon == "check":
            ic = (f'<circle cx="{ix}" cy="{iy}" r="8" fill="{mid}"/>'
                  f'<path d="M{ix-3.5} {iy}l2.4 2.4 4.6-5" fill="none" stroke="{INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')
        elif icon == "mail":
            ic = (f'<rect x="{ix-8}" y="{iy-6}" width="16" height="12" rx="2" fill="{mid}"/>'
                  f'<path d="M{ix-8} {iy-5}l8 6 8-6" fill="none" stroke="{INK}" stroke-width="1.4" stroke-linejoin="round"/>')
        elif icon == "chat":
            ic = (f'<path d="M{ix-8} {iy-6}h16v10h-9l-4 3v-3h-3z" fill="{mid}"/>')
        elif icon == "cal":
            ic = (f'<rect x="{ix-7}" y="{iy-7}" width="14" height="14" rx="2" fill="#fff" stroke="{INK}" stroke-width="1.2"/>'
                  f'<rect x="{ix-7}" y="{iy-7}" width="14" height="4.5" rx="1.5" fill="{mid}"/>')
        else:
            ic = f'<circle cx="{ix}" cy="{iy}" r="5" fill="{mid}"/>'
        self.parts.append(
            f'<g class="{float_cls}">'
            f'<rect x="{x+2}" y="{y+4}" width="{w}" height="{h}" rx="8" fill="rgba(0,0,0,.25)"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{bg}"/>'
            f'{ic}<text x="{x+30}" y="{y+19.5}" font-family="{MONO}" font-size="11" fill="{fg}">{label}</text></g>')

    def dashed(self, d, color="rgba(255,255,255,.35)"):
        self.parts.append(f'<path class="dash" d="{d}" fill="none" stroke="{color}" stroke-width="1.5" stroke-dasharray="4 5" stroke-linecap="round"/>')

    def svg(self, title):
        style = """
  <style>
    .f1{animation:bob 5s ease-in-out infinite}
    .f2{animation:bob 6s ease-in-out -2s infinite}
    .f3{animation:bob 5.5s ease-in-out -3.5s infinite}
    .dash{animation:march 1.4s linear infinite}
    @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
    @keyframes march{to{stroke-dashoffset:-18}}
    @media (prefers-reduced-motion: reduce){.f1,.f2,.f3,.dash{animation:none}}
  </style>"""
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" role="img" aria-label="{title}">'
                f'<title>{title}</title>{style}'
                '<defs><filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>'
                + "".join(self.parts) + "</svg>")


def save(name, scene, title):
    with open(f"{OUT}/{name}.svg", "w", encoding="utf-8") as f:
        f.write(scene.svg(title))


# ---------------------------------------------------------------- agents: a friendly agent cube
s = Scene(320, 220, 160, 100)
s.shadow(-14, -14, 98, 98, 4)
s.box(-14, -14, 0, 98, 98, 10, "slate")
s.box(0, 0, 10, 70, 70, 60, "violet")
s.on_right(70, 12, 28, 38, 54, INK)                          # eyes
s.on_right(70, 42, 58, 38, 54, INK)
s.on_right(70, 14, 56, 22, 27, C["violet"][2])               # mouth
s.box(31, 31, 70, 7, 7, 18, "slate")
cx, cy = s.P(34.5, 34.5, 94)
s.raw(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="6" fill="{C["rose"][1]}"/>')
s.chip(8, 40, 118, "Move to Fri?", "chat", "paper", "f1", dark=True)
s.chip(200, 176, 104, "Booked", "check", "mint", "f2", dark=True)
save("agents", s, "An AI agent answering a customer message")

# ---------------------------------------------------------------- ops: documents on a conveyor into a tray
s = Scene(320, 220, 118, 70)
s.shadow(0, 0, 210, 44, 4)
s.box(0, 0, 0, 160, 44, 16, "slate")                          # conveyor
for i in range(8):
    s.on_top(16.1, 6 + i * 20, 9 + i * 20, 2, 42, C["slate"][2])
for i, xx in enumerate((12, 62, 112)):
    s.box(xx, 8, 16, 30, 28, 4 + i, "paper")
    s.on_top(20.1 + i, xx + 6, xx + 24, 14, 17, "#cfc6b8")
    s.on_top(20.1 + i, xx + 6, xx + 20, 22, 25, "#cfc6b8")
s.box(166, -6, 0, 52, 56, 34, "mint")                         # tray
s.on_top(34.1, 172, 212, 0, 44, C["mint"][2])
# gear (flat, floating)
gx, gy = 232, 52
s.raw(f'<g class="f3"><circle cx="{gx}" cy="{gy}" r="20" fill="none" stroke="{C["sand"][1]}" stroke-width="9" stroke-dasharray="6.3 4.2"/>'
      f'<circle cx="{gx}" cy="{gy}" r="15" fill="{C["sand"][1]}"/><circle cx="{gx}" cy="{gy}" r="6" fill="#23212b"/></g>')
s.chip(14, 150, 124, "Invoice sent", "check", "mint", "f1", dark=True)
save("ops", s, "Documents moving along a conveyor into a finished tray")

# ---------------------------------------------------------------- sales: calendar block + paper plane
s = Scene(320, 220, 188, 66)
s.shadow(0, 0, 90, 90, 4)
s.box(0, 0, 0, 90, 90, 22, "paper")
s.on_top(22.1, 0, 90, 0, 20, C["rose"][1])                    # header band
for r in range(3):
    for k in range(4):
        fill = C["rose"][1] if (r, k) == (1, 2) else "#d9d1c4"
        s.on_top(22.1, 28 + r * 20, 40 + r * 20, 8 + k * 20, 20 + k * 20, fill)
# paper plane (flat) with trail
s.dashed("M14 176 C 40 160, 40 120, 58 104", "rgba(255,255,255,.4)")
s.raw('<g transform="translate(-52 6)"><g class="f1"><path d="M110 76 L162 92 L120 112 Z" fill="#fbf8f3"/>'
      '<path d="M120 112 L128 96 L162 92 Z" fill="#ddd6cb"/>'
      '<path d="M128 96 L124 108" stroke="#c2b9ac" stroke-width="1.5"/></g></g>')
s.chip(170, 168, 140, "Follow-up sent", "mail", "violet", "f2", dark=True)
save("sales", s, "A calendar with a booked date and a follow-up paper plane")

# ---------------------------------------------------------------- software: laptop with a dashboard
s = Scene(320, 220, 146, 112)
s.shadow(0, 0, 120, 90, 4)
s.box(0, 0, 0, 120, 90, 7, "slate")                           # laptop base
s.on_top(7.1, 30, 112, 20, 74, C["slate"][2])                 # keyboard area
s.box(0, 0, 7, 120, 6, 78, "slate")                           # screen lid
Y = 6
s.on_left(Y, 6, 114, 13, 80, C["ink"][0])                     # display

def ui(x0, x1, z0, z1, fill):
    s.on_left(Y, x0, x1, z0, z1, fill)

ui(10, 30, 18, 76, "#34313d")                                 # sidebar
ui(36, 66, 58, 76, C["violet"][1])
ui(70, 110, 58, 76, "#4a4656")
for i, h in enumerate((12, 22, 16, 30, 24, 36)):
    ui(38 + i * 12, 46 + i * 12, 20, 20 + h, C["rose"][1] if i == 5 else C["mint"][1])
s.chip(196, 14, 118, "Lead updated", "check", "mint", "f2", dark=True)
s.raw('<g class="f1"><path d="M262 128 l0 26 l7 -6 l5 11 l5 -2 l-5 -11 l9 0 z" fill="#fbf8f3" stroke="#1a1720" stroke-width="1.4" stroke-linejoin="round"/></g>')
save("software", s, "A laptop showing a custom dashboard")

# ---------------------------------------------------------------- contact: an envelope with a seal
s = Scene(360, 260, 176, 78)
s.shadow(0, 0, 140, 96, 6)
s.box(0, 0, 0, 140, 96, 10, "paper")
P = s.P
s.poly([P(0, 0, 10.1), P(140, 0, 10.1), P(70, 48, 10.1)], "#e9e2d7")          # flap
s.poly([P(0, 96, 10.1), P(140, 96, 10.1), P(70, 48, 10.1)], "#efe9df")
s.raw(f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in (P(0,0,10.1), P(70,48,10.1), P(140,0,10.1)))}" fill="none" stroke="#c2b9ac" stroke-width="1.5"/>')
sx, sy = P(70, 48, 10.1)
s.raw(f'<ellipse cx="{sx:.1f}" cy="{sy:.1f}" rx="15" ry="9" fill="{C["rose"][1]}"/><ellipse cx="{sx:.1f}" cy="{sy-1.5:.1f}" rx="9" ry="5.2" fill="{C["rose"][0]}"/>')
s.chip(16, 26, 150, "Reply within 1 day", "check", "mint", "f1", dark=True)
s.chip(206, 196, 130, "30-min call", "cal", "rose", "f2", dark=True)
save("contact", s, "An envelope sealed and ready to send")

print("written:", sorted(os.listdir(OUT)))
