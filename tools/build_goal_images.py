"""Build the saving-goal card images in assets/goals/ (docs/specs/smart-saving.md).

One semi-realistic scene per goal icon code, drawn as SVG, rendered at 1440x800 with
rsvg-convert and saved as WebP with Pillow. The subject sits in the right 60 percent;
the left side stays calm because the card draws text and a blue fade over it.

Usage: python3 tools/build_goal_images.py   (needs rsvg-convert and Pillow)
"""
import os
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "goals")
W, H = 720, 400
# Scene name -> goal icon code (src/features/saving/goals.ts).
ICON_CODES = {
    "gadget": "smartphone",
    "konser": "music",
    "liburan": "map",
    "hadiah": "gift",
    "belajar": "book",
    "dana-darurat": "shield",
    "rumah": "home",
    "lainnya": "star",
}

BLUR = '<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>' \
       '<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>' \
       '<filter id="b20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>'


def lg(i, stops, x2=0, y2=1):
    s = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">{s}</linearGradient>'


def rg(i, stops, cx=0.5, cy=0.5, r=0.5):
    s = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}">{s}</radialGradient>'


SCENES = {}

# ------------------------------------------------------------------ liburan (beach, rock islands)
SCENES["liburan"] = f'''<defs>{BLUR}
{lg("sky", [(0, "#7FB8F0"), (0.55, "#BFE0F7"), (1, "#FDE7C8")])}
{lg("sea", [(0, "#2C9DC9"), (0.5, "#2FB6C8"), (1, "#7FDCD3")])}
{lg("sand", [(0, "#F3DDB5"), (1, "#E8C892")])}
{lg("rock", [(0, "#6E8A5A"), (0.5, "#4C6A45"), (1, "#3A4F3A")], 1, 0)}
{lg("cliff", [(0, "#B9A27E"), (1, "#7E6A4E")], 1, 0)}
{rg("sun", [(0, "#FFF6D8", 1), (0.4, "#FFE6A8", 0.6), (1, "#FFE6A8", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<circle cx="610" cy="120" r="140" fill="url(#sun)"/>
<g fill="#FFFFFF" opacity="0.8" filter="url(#b8)"><ellipse cx="200" cy="80" rx="90" ry="18"/><ellipse cx="420" cy="60" rx="70" ry="14"/></g>
<rect y="200" width="{W}" height="200" fill="url(#sea)"/>
<g opacity="0.35" stroke="#FFFFFF" stroke-width="2" filter="url(#b2)"><path d="M0 230h720M40 255h300M380 262h300M0 290h720"/></g>
<path d="M430 210c10-60 30-120 70-150 30 30 40 90 45 150z" fill="url(#rock)"/>
<path d="M455 110c20-10 50-6 70 10-20-4-45-2-70-10z" fill="#5E8C4E"/>
<path d="M440 210c4-40 14-80 30-100 8 30 10 70 10 100z" fill="url(#cliff)" opacity="0.8"/>
<path d="M560 212c6-40 22-90 52-110 30 20 40 70 44 110z" fill="url(#rock)"/>
<path d="M585 120c15-10 40-10 60 5-20-3-40-1-60-5z" fill="#6A9A55"/>
<g opacity="0.25" filter="url(#b2)"><path d="M430 214h120M560 216h100" stroke="#FFFFFF" stroke-width="3"/></g>
<path d="M360 400c60-60 200-110 360-120v120z" fill="url(#sand)"/>
<path d="M360 400c60-60 200-110 360-120" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="5" filter="url(#b2)"/>
<path d="M690 400c-6-60-2-120 10-170" stroke="#7A5A3A" stroke-width="9" fill="none" stroke-linecap="round"/>
<g fill="#2F7A44"><path d="M700 230c-30-20-70-18-90 0 30-6 60-4 90 0z"/><path d="M700 230c10-30 30-40 20-60-10 18-20 38-20 60z"/><path d="M700 230c-20-30-50-40-70-34 26 8 50 18 70 34z"/><path d="M700 230c30-10 40-30 20-50 0 20-8 36-20 50z"/></g>'''

# ------------------------------------------------------------------ rumah (modern house, golden hour)
SCENES["rumah"] = f'''<defs>{BLUR}
{lg("sky", [(0, "#F6C79A"), (0.55, "#FBE2C2"), (1, "#FFF3E2")])}
{lg("grass", [(0, "#7DB46A"), (1, "#4E8A47")])}
{lg("wall", [(0, "#F7F2EA"), (1, "#E3D9CA")], 1, 0)}
{lg("wood", [(0, "#A0673C"), (1, "#7A4A28")], 1, 0)}
{lg("glass", [(0, "#FFE3A6"), (1, "#F5B35E")])}
{rg("glow", [(0, "#FFD9A0", 0.9), (1, "#FFD9A0", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<circle cx="250" cy="250" r="220" fill="url(#glow)"/>
<g fill="#B8C9A8" opacity="0.7" filter="url(#b8)"><ellipse cx="120" cy="290" rx="140" ry="50"/><ellipse cx="700" cy="280" rx="120" ry="50"/></g>
<rect y="300" width="{W}" height="100" fill="url(#grass)"/>
<rect x="380" y="150" width="300" height="160" fill="url(#wall)"/>
<rect x="360" y="140" width="340" height="14" rx="3" fill="#3B3F46"/>
<rect x="430" y="80" width="200" height="72" fill="url(#wood)"/>
<rect x="415" y="72" width="230" height="12" rx="3" fill="#3B3F46"/>
<rect x="450" y="94" width="160" height="48" fill="url(#glass)"/>
<path d="M530 94v48M490 94v48M570 94v48" stroke="#3B3F46" stroke-width="3"/>
<rect x="400" y="180" width="120" height="110" fill="url(#glass)"/>
<path d="M440 180v110M480 180v110M400 235h120" stroke="#3B3F46" stroke-width="3"/>
<rect x="560" y="200" width="56" height="100" fill="#4A3424"/><circle cx="606" cy="252" r="3" fill="#E8C070"/>
<rect x="630" y="186" width="40" height="50" fill="url(#glass)"/>
<path d="M590 300l-40 100h70l10-100z" fill="#D9D2C5"/>
<g fill="#3E7A3E"><circle cx="350" cy="270" r="40"/><circle cx="330" cy="250" r="28"/><circle cx="690" cy="280" r="26"/></g>
<rect x="346" y="290" width="8" height="24" fill="#5A3C24"/>
<g fill="#5D9E4E"><ellipse cx="420" cy="306" rx="30" ry="12"/><ellipse cx="520" cy="308" rx="34" ry="12"/><ellipse cx="660" cy="306" rx="30" ry="12"/></g>
<rect y="0" width="{W}" height="{H}" fill="#FFB86B" opacity="0.08"/>'''

# ------------------------------------------------------------------ gadget (desk with phone & laptop)
SCENES["gadget"] = f'''<defs>{BLUR}
{lg("wall", [(0, "#DCE6F5"), (1, "#C4D2EA")])}
{lg("desk", [(0, "#C99A6B"), (1, "#A9784C")])}
{lg("screen", [(0, "#5B8DEF"), (0.5, "#8B6CF0"), (1, "#FF8FB1")], 1, 1)}
{lg("phone", [(0, "#2A3350"), (1, "#151B2E")], 1, 0)}
{rg("light", [(0, "#FFFFFF", 0.8), (1, "#FFFFFF", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#wall)"/>
<circle cx="560" cy="60" r="200" fill="url(#light)"/>
<rect x="60" y="40" width="120" height="150" rx="6" fill="#FFFFFF" opacity="0.4"/>
<rect y="270" width="{W}" height="130" fill="url(#desk)"/>
<rect y="270" width="{W}" height="6" fill="#E3B888" opacity="0.6"/>
<ellipse cx="520" cy="300" rx="190" ry="14" fill="#5A3A22" opacity="0.35" filter="url(#b8)"/>
<path d="M370 130h260a12 12 0 0 1 12 12v130H358V142a12 12 0 0 1 12-12z" fill="#2B2F3A"/>
<rect x="372" y="144" width="256" height="124" rx="4" fill="url(#screen)"/>
<g fill="#FFFFFF" opacity="0.85"><rect x="392" y="166" width="90" height="10" rx="5"/><rect x="392" y="186" width="140" height="8" rx="4" opacity="0.6"/><rect x="392" y="228" width="60" height="26" rx="8"/></g>
<path d="M330 272h340l-18 18H348z" fill="#C9CED8"/>
<rect x="460" y="274" width="80" height="4" rx="2" fill="#9AA1AE"/>
<g transform="rotate(-12 650 300)"><rect x="620" y="230" width="66" height="128" rx="12" fill="url(#phone)"/><rect x="626" y="240" width="54" height="108" rx="6" fill="#9CC3F5"/><rect x="632" y="250" width="20" height="20" rx="5" fill="#FFC93C"/><rect x="656" y="250" width="20" height="20" rx="5" fill="#FF8FB1"/><rect x="632" y="276" width="20" height="20" rx="5" fill="#3CC48A"/><rect x="656" y="276" width="20" height="20" rx="5" fill="#8B6CF0"/></g>
<g><rect x="250" y="236" width="44" height="40" rx="6" fill="#FFFFFF"/><path d="M294 246c14 0 14 20 0 20" stroke="#FFFFFF" stroke-width="5" fill="none"/><rect x="254" y="240" width="36" height="8" rx="3" fill="#7A4A28"/></g>
<g fill="#4E8C5E"><ellipse cx="120" cy="230" rx="16" ry="34" transform="rotate(-20 120 230)"/><ellipse cx="140" cy="226" rx="16" ry="36" transform="rotate(15 140 226)"/></g>
<rect x="104" y="246" width="54" height="30" rx="6" fill="#F3E3CF"/>'''

# ------------------------------------------------------------------ konser (stage lights, crowd)
SCENES["konser"] = f'''<defs>{BLUR}
{lg("bg", [(0, "#1A1240"), (0.6, "#3B1D6E"), (1, "#5B2A86")])}
{lg("beamA", [(0, "#FF8FB1"), (1, "#FF8FB1")])}
{rg("stage", [(0, "#FFD27A", 0.9), (0.5, "#FF8FB1", 0.5), (1, "#8B6CF0", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<ellipse cx="520" cy="250" rx="300" ry="160" fill="url(#stage)"/>
<g opacity="0.45" filter="url(#b8)">
<path d="M520 0L380 300h80z" fill="#FFD27A"/><path d="M520 0L560 300h80z" fill="#9CC3F5"/><path d="M520 0L640 300h70z" fill="#FF8FB1"/><path d="M420 0L330 300h60z" fill="#8B6CF0"/><path d="M640 0L700 300h20z" fill="#3CC48A"/>
</g>
<g fill="#FFFFFF" opacity="0.9" filter="url(#b2)"><circle cx="520" cy="14" r="8"/><circle cx="420" cy="14" r="6"/><circle cx="640" cy="14" r="6"/></g>
<rect x="340" y="232" width="380" height="20" fill="#120C2C"/>
<g fill="#FFFFFF" opacity="0.5" filter="url(#b2)"><circle cx="300" cy="120" r="2"/><circle cx="250" cy="80" r="1.5"/><circle cx="360" cy="60" r="2"/><circle cx="460" cy="110" r="1.5"/><circle cx="600" cy="90" r="2"/></g>
<g fill="#0B0820">
<path d="M0 400V320c20-10 40-10 50 0 8-24 40-24 48 0 10-18 36-18 44 2 12-20 40-20 50 0 10-16 34-16 44 2 10-22 40-22 50 0 12-18 38-18 46 2 10-20 40-20 50 0 10-16 34-16 44 2 12-22 42-22 50 0 10-18 36-18 44 2 10-20 38-20 48 0 12-16 36-16 44 4 10-20 40-20 48 0 10-18 36-18 44 2 v80z"/>
<rect x="690" y="322" width="30" height="78"/>
<path d="M300 330l-14-60 12-4 12 58zM470 322l10-64 12 2-8 64zM612 330l-6-62 12-2 4 62z"/>
</g>
<g fill="#FFD27A" opacity="0.8"><circle cx="292" cy="268" r="4"/><circle cx="486" cy="258" r="4"/><circle cx="612" cy="266" r="4"/></g>'''

# ------------------------------------------------------------------ hadiah (gift boxes, bokeh)
SCENES["hadiah"] = f'''<defs>{BLUR}
{lg("bg", [(0, "#FFE3EC"), (1, "#FFD0DF")])}
{lg("boxA", [(0, "#FF6B8F"), (1, "#E2486F")], 1, 0)}
{lg("boxB", [(0, "#5B8DEF"), (1, "#3D6FD6")], 1, 0)}
{lg("boxC", [(0, "#FFD27A"), (1, "#F0A91C")], 1, 0)}
{lg("table", [(0, "#F6EDE6"), (1, "#E8D9CC")])}
</defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/>
<g opacity="0.55" filter="url(#b8)"><circle cx="120" cy="80" r="26" fill="#FFFFFF"/><circle cx="260" cy="140" r="18" fill="#FFD27A"/><circle cx="380" cy="60" r="22" fill="#FFFFFF"/><circle cx="660" cy="70" r="30" fill="#FFFFFF"/><circle cx="560" cy="40" r="16" fill="#FFB0C6"/></g>
<rect y="300" width="{W}" height="100" fill="url(#table)"/>
<ellipse cx="540" cy="306" rx="190" ry="12" fill="#B07A80" opacity="0.35" filter="url(#b8)"/>
<rect x="420" y="170" width="150" height="132" rx="6" fill="url(#boxA)"/>
<rect x="408" y="150" width="174" height="32" rx="6" fill="#FF8FAA"/>
<rect x="485" y="150" width="20" height="152" fill="#FFE8A8"/>
<path d="M495 150c-30-40-70-20-50 0zM495 150c30-40 70-20 50 0z" fill="#FFE8A8" stroke="#F0C060" stroke-width="2"/>
<rect x="590" y="220" width="100" height="82" rx="6" fill="url(#boxB)"/>
<rect x="582" y="206" width="116" height="24" rx="5" fill="#7AA6F5"/>
<rect x="632" y="206" width="16" height="96" fill="#FFFFFF" opacity="0.9"/>
<rect x="340" y="240" width="74" height="62" rx="5" fill="url(#boxC)"/>
<rect x="334" y="230" width="86" height="18" rx="4" fill="#FFE29A"/>
<rect x="370" y="230" width="12" height="72" fill="#FF6B8F"/>
<g fill="#FFFFFF" opacity="0.4"><rect x="426" y="182" width="10" height="110" rx="4"/><rect x="596" y="232" width="8" height="64" rx="3"/></g>'''

# ------------------------------------------------------------------ belajar (graduation cap & books)
SCENES["belajar"] = f'''<defs>{BLUR}
{lg("wall", [(0, "#E7EEF8"), (1, "#D5E0F0")])}
{lg("desk", [(0, "#B98A5E"), (1, "#966A42")])}
{rg("win", [(0, "#FFF6DC", 1), (1, "#FFF6DC", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#wall)"/>
<rect x="470" y="30" width="200" height="190" rx="8" fill="#BFDBF7"/>
<path d="M570 30v190M470 125h200" stroke="#FFFFFF" stroke-width="8"/>
<circle cx="570" cy="125" r="160" fill="url(#win)" opacity="0.7"/>
<rect y="280" width="{W}" height="120" fill="url(#desk)"/>
<ellipse cx="520" cy="290" rx="180" ry="12" fill="#5A3A22" opacity="0.3" filter="url(#b8)"/>
<rect x="400" y="246" width="230" height="36" rx="4" fill="#2B67D1"/><rect x="400" y="246" width="230" height="6" fill="#5B8DEF"/>
<rect x="415" y="214" width="200" height="34" rx="4" fill="#E2486F"/><rect x="415" y="214" width="200" height="6" fill="#FF6B8F"/>
<rect x="428" y="186" width="176" height="30" rx="4" fill="#3CC48A"/><rect x="428" y="186" width="176" height="6" fill="#6ED8A6"/>
<g fill="#FFFFFF" opacity="0.8"><rect x="600" y="252" width="24" height="26"/><rect x="590" y="220" width="20" height="24"/><rect x="580" y="192" width="18" height="20"/></g>
<path d="M516 110l120 44-120 44-120-44z" fill="#1F2F5E"/>
<path d="M456 170v28c0 14 27 24 60 24s60-10 60-24v-28l-60 22z" fill="#2B3A6E"/>
<path d="M516 154l70 26v40" stroke="#FFC93C" stroke-width="4" fill="none"/>
<circle cx="586" cy="224" r="7" fill="#FFC93C"/>
<g transform="rotate(-8 300 280)"><rect x="250" y="250" width="110" height="30" rx="4" fill="#FFFFFF"/><path d="M305 250v30" stroke="#C5CEDB" stroke-width="2"/><g stroke="#C5CEDB" stroke-width="2"><path d="M262 260h34M262 268h30M314 260h34M314 268h30"/></g></g>'''

# ------------------------------------------------------------------ dana darurat (umbrella in rain, city dusk)
SCENES["dana-darurat"] = f'''<defs>{BLUR}
{lg("sky", [(0, "#3A4C7A"), (0.6, "#6C7FA8"), (1, "#A9B6CF")])}
{lg("road", [(0, "#5B6478"), (1, "#3E4558")])}
{lg("umb", [(0, "#5B8DEF"), (1, "#2B67D1")], 1, 0)}
{rg("lamp", [(0, "#FFE7A8", 0.9), (1, "#FFE7A8", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<g fill="#2C3858" opacity="0.8"><rect x="20" y="150" width="70" height="150"/><rect x="100" y="110" width="60" height="190"/><rect x="170" y="170" width="80" height="130"/><rect x="640" y="130" width="70" height="170"/></g>
<g fill="#FFD27A" opacity="0.6"><rect x="34" y="170" width="8" height="10"/><rect x="60" y="200" width="8" height="10"/><rect x="114" y="140" width="8" height="10"/><rect x="138" y="190" width="8" height="10"/><rect x="190" y="200" width="8" height="10"/><rect x="660" y="160" width="8" height="10"/><rect x="690" y="210" width="8" height="10"/></g>
<rect y="300" width="{W}" height="100" fill="url(#road)"/>
<g opacity="0.35" fill="#FFE7A8" filter="url(#b8)"><ellipse cx="340" cy="330" rx="50" ry="8"/><ellipse cx="560" cy="350" rx="80" ry="10"/></g>
<rect x="336" y="150" width="6" height="150" fill="#2C3858"/><circle cx="339" cy="148" r="70" fill="url(#lamp)"/><circle cx="339" cy="150" r="8" fill="#FFE7A8"/>
<g stroke="#DDE6F5" stroke-width="1.5" opacity="0.5"><path d="M30 10l-10 40M90 40l-10 40M150 0l-10 40M210 60l-10 40M270 20l-10 40M390 30l-10 40M450 70l-10 40M520 10l-10 40M600 40l-10 40M680 0l-10 40M60 140l-10 40M240 120l-10 40M420 160l-10 40M640 90l-10 40M700 160l-10 40M120 230l-10 40M300 240l-10 40M480 260l-10 40"/></g>
<path d="M440 190a120 90 0 0 1 240 0c-20-12-40-12-60 0-20-12-40-12-60 0-20-12-40-12-60 0-20-12-40-12-60 0z" fill="url(#umb)"/>
<path d="M470 170a90 70 0 0 1 60-50" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="5" fill="none"/>
<path d="M560 190v100a16 16 0 0 1-32 0" stroke="#1F2F5E" stroke-width="7" fill="none" stroke-linecap="round"/>
<g><ellipse cx="560" cy="300" rx="60" ry="10" fill="#2A2F3E" opacity="0.4" filter="url(#b8)"/>
<ellipse cx="560" cy="282" rx="34" ry="9" fill="#F0A91C"/><rect x="526" y="262" width="68" height="20" fill="#F0A91C"/><ellipse cx="560" cy="262" rx="34" ry="9" fill="#FFC93C"/>
<ellipse cx="560" cy="252" rx="34" ry="9" fill="#F0A91C"/><rect x="526" y="236" width="68" height="16" fill="#F0A91C"/><ellipse cx="560" cy="236" rx="34" ry="9" fill="#FFD866"/></g>'''

# ------------------------------------------------------------------ lainnya (starry mountains, path)
SCENES["lainnya"] = f'''<defs>{BLUR}
{lg("sky", [(0, "#152048"), (0.55, "#3B3F86"), (1, "#E59FB6")])}
{lg("m1", [(0, "#3C4C86"), (1, "#25305C")])}
{lg("m2", [(0, "#2A3466"), (1, "#18204A")])}
{rg("glow", [(0, "#FFD7E4", 0.8), (1, "#FFD7E4", 0)])}
</defs>
<rect width="{W}" height="{H}" fill="url(#sky)"/>
<ellipse cx="520" cy="300" rx="320" ry="120" fill="url(#glow)"/>
<g fill="#FFFFFF"><circle cx="80" cy="40" r="1.6"/><circle cx="160" cy="90" r="1.2"/><circle cx="240" cy="30" r="1.8"/><circle cx="330" cy="70" r="1.2"/><circle cx="420" cy="30" r="1.6"/><circle cx="500" cy="80" r="1.2"/><circle cx="580" cy="40" r="2"/><circle cx="660" cy="100" r="1.4"/><circle cx="700" cy="30" r="1.2"/><circle cx="120" cy="140" r="1"/><circle cx="380" cy="130" r="1.2"/><circle cx="620" cy="150" r="1"/></g>
<g filter="url(#b2)"><path d="M520 70l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="#FFE8A8"/></g>
<circle cx="520" cy="90" r="40" fill="#FFE8A8" opacity="0.25" filter="url(#b20)"/>
<path d="M0 320l120-110 90 70 120-140 140 130 100-90 150 140v80H0z" fill="url(#m1)"/>
<path d="M330 140l40 40-20 4-20-14-18 18-16-6z" fill="#E8EEFF" opacity="0.8"/>
<path d="M0 360l160-90 140 70 160-110 260 130v40H0z" fill="url(#m2)"/>
<g fill="#0E1433"><path d="M600 360l8-40 8 40z"/><path d="M630 362l10-52 10 52z"/><path d="M662 360l8-36 8 36z"/></g>'''


os.makedirs(OUT, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    for name, body in SCENES.items():
        svg_path = os.path.join(tmp, f"{name}.svg")
        png_path = os.path.join(tmp, f"{name}.png")
        with open(svg_path, "w") as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{body}</svg>\n')
        subprocess.run(["rsvg-convert", "-w", str(W * 2), "-h", str(H * 2), svg_path, "-o", png_path], check=True)
        out = os.path.join(OUT, f"{ICON_CODES[name]}.webp")
        Image.open(png_path).convert("RGB").save(out, "WEBP", quality=86)
        print(out)
