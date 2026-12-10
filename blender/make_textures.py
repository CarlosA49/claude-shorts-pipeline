"""Original decal faces for the blocky cast (drawn here, no third-party art). Run with the project venv."""
from PIL import Image, ImageDraw
import os
out = os.path.join(os.path.dirname(__file__), "assets")
def face(name, mouth="smile", brows=False):
    S = 512; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for cx in (185, 327):
        d.ellipse([cx - 28, 190, cx + 28, 270], fill=(20, 20, 24, 255))
        d.ellipse([cx - 12, 202, cx + 4, 222], fill=(255, 255, 255, 255))
    if brows:
        d.line([150, 160, 215, 175], fill=(20, 20, 24, 255), width=14); d.line([297, 175, 362, 160], fill=(20, 20, 24, 255), width=14)
    if mouth == "smile":
        d.arc([180, 260, 332, 380], 20, 160, fill=(20, 20, 24, 255), width=16)
    elif mouth == "o":
        d.ellipse([228, 310, 284, 372], fill=(60, 20, 24, 255))
    im.save(os.path.join(out, f"face_{name}.png"))
face("smile"); face("worried", "o", brows=True)
# plain 256px wood-ish floor and wall paint swatches stay as flat colours (smooth plastic look); no image needed
print("ok")


# ======================================================================================================================
# Track B prototype "The Late Book" (2026-12-05): face decals for Theo (T_), Mom (M_) and the Book (B_), and prop
# textures (cover art, signs, calendar, slips, envelope ...). All original, drawn here. Appended below the PoC code,
# so face_smile.png and face_worried.png above are unchanged.
# ======================================================================================================================
import random
from PIL import ImageFont

DK = (20, 20, 24, 255)
WH = (255, 255, 255, 255)
BLUE = (125, 200, 250, 255)
BLUE_D = (50, 120, 190, 255)
FD = "C:/Windows/Fonts/"


def font(name, size):
    for n in (name, "arialbd.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(FD + n, size)
        except Exception:
            pass
    return ImageFont.load_default()


def eye(d, cx, cy, kind, look=(0, 0)):
    lx, ly = look
    if kind == "dot":
        d.ellipse([cx - 28, cy - 40, cx + 28, cy + 40], fill=DK)
        d.ellipse([cx - 12, cy - 28, cx + 4, cy - 8], fill=WH)
    elif kind in ("wide", "tiny"):
        d.ellipse([cx - 46, cy - 58, cx + 46, cy + 58], fill=WH, outline=DK, width=9)
        r = 17 if kind == "wide" else 9
        d.ellipse([cx + lx - r, cy + ly - r, cx + lx + r, cy + ly + r], fill=DK)
    elif kind == "side":
        d.ellipse([cx - 40, cy - 48, cx + 40, cy + 48], fill=WH, outline=DK, width=8)
        d.ellipse([cx + lx - 18, cy + ly - 18, cx + lx + 18, cy + ly + 18], fill=DK)
    elif kind == "happy":
        d.arc([cx - 36, cy - 14, cx + 36, cy + 46], 200, 340, fill=DK, width=15)
    elif kind == "closed":
        d.arc([cx - 36, cy - 34, cx + 36, cy + 22], 20, 160, fill=DK, width=15)
    elif kind == "half":
        d.chord([cx - 34, cy - 30, cx + 34, cy + 42], 0, 180, fill=DK)
        d.line([cx - 40, cy + 6, cx + 40, cy + 6], fill=DK, width=10)
    elif kind == "slit":
        d.ellipse([cx - 40, cy - 14, cx + 40, cy + 20], fill=WH, outline=DK, width=8)
        d.ellipse([cx - 12, cy - 12, cx + 12, cy + 16], fill=DK)
    elif kind == "bloodshot":
        d.ellipse([cx - 44, cy - 50, cx + 44, cy + 50], fill=(255, 238, 230, 255), outline=DK, width=9)
        d.ellipse([cx + lx - 16, cy + ly - 16, cx + lx + 16, cy + ly + 16], fill=(170, 0, 0, 255))
        for a in (-0.9, -0.3, 0.4, 1.0):
            d.line([cx + 40 * (-1 if cx < 256 else 1) * 0.9, cy + 45 * a, cx + lx * 0.4, cy + ly * 0.4 + 14 * a], fill=(200, 40, 40, 255), width=3)


def brows(d, kind, w=14):
    L = {"worried": ((145, 188), (225, 150)), "angry": ((145, 150), (225, 190)), "level": ((150, 165), (225, 165)),
         "raised": ((148, 138), (225, 120)), "curious": ((148, 142), (225, 108)), "low": ((150, 172), (225, 175)),
         "old": ((135, 175), (235, 135)), "soft": ((148, 160), (225, 148))}
    if kind not in L:
        return
    (x0, y0), (x1, y1) = L[kind]
    R = {"curious": ((290, 168), (364, 176))}.get(kind, ((512 - x1, y1), (512 - x0, y0)))
    d.line([x0, y0, x1, y1], fill=DK, width=w)
    d.line([R[0][0], R[0][1], R[1][0], R[1][1]], fill=DK, width=w)


def mouth(d, kind):
    if kind == "smile":
        d.arc([180, 260, 332, 380], 20, 160, fill=DK, width=16)
    elif kind == "big_smile":
        d.chord([170, 285, 342, 395], 0, 180, fill=DK)
        d.ellipse([222, 350, 290, 392], fill=(220, 90, 100, 255))
    elif kind == "small_smile":
        d.arc([210, 300, 302, 362], 20, 160, fill=DK, width=14)
    elif kind == "lop":
        d.arc([215, 280, 345, 370], 10, 120, fill=DK, width=15)
        d.line([200, 322, 218, 336], fill=DK, width=12)
    elif kind == "o":
        d.ellipse([228, 310, 284, 372], fill=(60, 20, 24, 255))
    elif kind == "O_big":
        d.ellipse([206, 296, 306, 408], fill=(60, 20, 24, 255), outline=DK, width=8)
        d.ellipse([228, 360, 284, 404], fill=(200, 80, 90, 255))
    elif kind == "scream":
        # tall open oval with upper teeth: reads as fear, not a grin (the old lower-half chord read as laughing)
        d.ellipse([204, 296, 308, 428], fill=(60, 20, 24, 255), outline=DK, width=8)
        d.chord([214, 304, 298, 352], 180, 360, fill=WH)
        d.ellipse([228, 384, 284, 422], fill=(200, 80, 90, 255))
    elif kind == "flat":
        d.line([196, 340, 316, 340], fill=DK, width=16)
    elif kind == "wobble":
        pts = [(190, 345), (215, 330), (240, 350), (265, 330), (290, 350), (322, 335)]
        d.line(pts, fill=DK, width=14, joint="curve")
    elif kind == "frown":
        d.arc([186, 335, 326, 430], 200, 340, fill=DK, width=16)
    elif kind == "teeth":
        d.rounded_rectangle([176, 312, 336, 392], radius=18, fill=WH, outline=DK, width=10)
        for x in range(208, 336, 32):
            d.line([x, 316, x, 388], fill=DK, width=6)
        d.line([180, 352, 332, 352], fill=DK, width=6)
    elif kind == "grumpy":
        d.arc([186, 340, 326, 420], 200, 340, fill=DK, width=17)
        d.line([178, 352, 160, 372], fill=DK, width=8)
        d.line([334, 352, 352, 372], fill=DK, width=8)
    elif kind == "tiny_o":
        d.ellipse([240, 322, 276, 362], fill=(60, 20, 24, 255))


def sweat(d, cx=412, cy=128):
    d.polygon([(cx, cy - 48), (cx - 20, cy - 8), (cx + 20, cy - 8)], fill=BLUE, outline=BLUE_D)
    d.ellipse([cx - 23, cy - 14, cx + 23, cy + 30], fill=BLUE, outline=BLUE_D, width=3)
    d.ellipse([cx - 10, cy - 4, cx - 2, cy + 8], fill=WH)


def tears(d):
    for cx in (185, 327):
        d.ellipse([cx - 14, 285, cx + 14, 335], fill=BLUE, outline=BLUE_D, width=3)


def zz(d):
    f = font("ariblk.ttf", 60)
    d.text((372, 90), "z", font=f, fill=(60, 80, 160, 255))
    d.text((410, 40), "Z", font=f, fill=(60, 80, 160, 255))


def face2(name, eyes="dot", look=(0, 0), brow=None, mth="smile", extra=(), bw=14, eyes_dy=0):
    S = 512
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, cx in enumerate((185, 327)):
        lk = look if not isinstance(look, list) else look[i]
        eye(d, cx, 230 + eyes_dy, eyes, lk)
    if brow:
        brows(d, brow, bw)
    mouth(d, mth)
    for e in extra:
        {"sweat": sweat, "tears": tears, "zz": zz}[e](d)
    im.save(os.path.join(out, f"face_{name}.png"))


# Theo: guilt = raised inner brows + sweat drop, never angled-down brows
face2("T_smile", "dot", mth="smile")
face2("T_curious", "dot", look=(10, -10), brow="curious", mth="lop")
face2("T_sheepish", "side", look=(16, 6), brow="worried", mth="lop", extra=("sweat",), bw=11)
face2("T_worried", "dot", brow="worried", mth="wobble", extra=("sweat",))
face2("T_scared", "tiny", brow="worried", mth="scream", bw=15)
face2("T_sorry", "dot", look=(0, 0), brow="worried", mth="frown", extra=("tears",), bw=15)
face2("T_relieved", "happy", brow="soft", mth="big_smile")
face2("T_sleep", "closed", mth="tiny_o", extra=("zz",))
face2("T_wake", "wide", look=(0, 0), brow="raised", mth="o")
# Mom: stern has level brows
face2("M_warm", "happy", brow="soft", mth="smile")
face2("M_stern", "dot", brow="level", mth="flat", bw=17)
face2("M_shock", "wide", brow="raised", mth="O_big")
face2("M_pale", "tiny", brow="worried", mth="wobble", extra=("sweat",))
# Book: angled-down brows only here
face2("B_sleepy", "closed", mth="tiny_o")
face2("B_soft", "dot", brow="soft", mth="small_smile")
face2("B_glare", "slit", brow="angry", mth="flat", bw=20)
face2("B_furious", "bloodshot", look=(0, 4), brow="angry", mth="teeth", bw=24)
face2("B_happy", "happy", mth="big_smile")
face2("B_grumpy_old", "half", brow="old", mth="grumpy", bw=22, eyes_dy=10)


# ---- prop textures ------------------------------------------------------------------------------------------------
def fit(d, text, fname, maxw, maxh, start=200, stroke=0):
    for s in range(start, 8, -4):
        f = font(fname, s)
        b = d.textbbox((0, 0), text, font=f, stroke_width=stroke)
        if b[2] - b[0] <= maxw and b[3] - b[1] <= maxh:
            return f, b
    return f, b


def ctext(d, cx, cy, text, fname, maxw, maxh, fill, stroke=0, sfill=None, start=200):
    f, b = fit(d, text, fname, maxw, maxh, start, stroke)
    d.text((cx - (b[0] + b[2]) / 2, cy - (b[1] + b[3]) / 2), text, font=f, fill=fill, stroke_width=stroke, stroke_fill=sfill)


def save(im, name):
    im.convert("RGBA" if im.mode == "RGBA" else "RGB").save(os.path.join(out, name))


def volcano(d, x0, y0, x1, y1, muted=False):
    sky = (255, 226, 150) if not muted else (170, 150, 120)
    d.rounded_rectangle([x0, y0, x1, y1], radius=22, fill=sky, outline=(90, 35, 15), width=8)
    w, h = x1 - x0, y1 - y0
    cx = x0 + w * 0.5
    brown = (110, 60, 40) if not muted else (85, 70, 58)
    d.polygon([(x0 + 8, y1 - 8), (cx - w * 0.10, y0 + h * 0.34), (cx + w * 0.10, y0 + h * 0.34), (x1 - 8, y1 - 8)], fill=brown)
    d.polygon([(cx + w * 0.10, y0 + h * 0.34), (x1 - 8, y1 - 8), (cx + w * 0.12, y1 - 8)], fill=tuple(int(c * 0.78) for c in brown))
    lava = (255, 90, 20) if not muted else (150, 100, 60)
    d.ellipse([cx - w * 0.13, y0 + h * 0.28, cx + w * 0.13, y0 + h * 0.40], fill=lava)
    d.polygon([(cx - w * 0.06, y0 + h * 0.36), (cx - w * 0.16, y1 - 8), (cx - w * 0.08, y1 - 8), (cx - w * 0.01, y0 + h * 0.40)], fill=lava)
    d.polygon([(cx + w * 0.02, y0 + h * 0.38), (cx + w * 0.05, y1 - 8), (cx + w * 0.13, y1 - 8), (cx + w * 0.08, y0 + h * 0.38)], fill=(255, 190, 40) if not muted else (170, 130, 80))
    for i, (dx, dy, r) in enumerate([(-0.05, 0.16, 0.07), (0.04, 0.08, 0.09), (0.12, 0.17, 0.06)]):
        d.ellipse([cx + w * (dx - r), y0 + h * (dy - r * 0.9), cx + w * (dx + r), y0 + h * (dy + r * 0.9)], fill=(120, 120, 126) if not muted else (110, 105, 100))
    d.ellipse([x0 + w * 0.08, y0 + h * 0.08, x0 + w * 0.18, y0 + h * 0.08 + w * 0.10], fill=(255, 245, 190) if not muted else (200, 185, 150))


def cover(name, dusty=False):
    W, H = 560, 728
    bg = (232, 112, 30) if not dusty else (150, 124, 94)
    edge = (120, 40, 15) if not dusty else (72, 56, 40)
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W - 1, H - 1], outline=edge, width=14)
    d.rectangle([22, 22, W - 23, H - 23], outline=tuple(min(255, int(c * 1.25)) for c in bg), width=6)
    cream = (255, 238, 190) if not dusty else (214, 200, 170)
    ctext(d, W / 2, 92, "BIG", "ariblk.ttf", 300, 80, cream, 5, edge, 110)
    ctext(d, W / 2, 172, "VOLCANOES", "ariblk.ttf", 490, 92, cream, 5, edge, 110)
    volcano(d, 70, 238, W - 70, 400, muted=dusty)
    d.rectangle([40, 560, W - 41, 566], fill=tuple(int(c * 0.8) for c in bg))
    d.rectangle([40, 690, W - 41, 696], fill=tuple(int(c * 0.8) for c in bg))
    if dusty:
        rnd = random.Random(7)
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        for _ in range(900):
            x, y, r = rnd.randrange(W), rnd.randrange(H), rnd.choice((1, 1, 2, 3))
            od.ellipse([x - r, y - r, x + r, y + r], fill=(205, 195, 175, rnd.randrange(70, 160)))
        for _ in range(14):
            y = rnd.randrange(H)
            od.line([rnd.randrange(W), y, rnd.randrange(W), y + rnd.randrange(-14, 14)], fill=(200, 190, 170, 70), width=rnd.randrange(8, 24))
        im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
    save(im, name)


cover("cover_volcano.png")
cover("cover_dusty.png", dusty=True)


def cobweb():
    im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = (240, 240, 240, 215)
    for a in range(0, 91, 18):
        x, y = 255 * math.cos(math.radians(a)) if a < 90 else 0, 255 * math.sin(math.radians(a))
        d.line([0, 0, x, y], fill=c, width=3)
    for r in (50, 95, 140, 190):
        pts = []
        for a in range(0, 91, 6):
            rr = r * (1 - 0.07 * math.sin(a * 0.35))
            pts.append((rr * math.cos(math.radians(a)), rr * math.sin(math.radians(a))))
        d.line(pts, fill=c, width=2)
    save(im, "cobweb.png")


import math
cobweb()


def paper(w, h, bg=(250, 245, 228)):
    im = Image.new("RGB", (w, h), bg)
    return im, ImageDraw.Draw(im)


def stamp_img(name, lines, w, h, rot, fsize=150):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    red = (205, 25, 30, 240)
    d.rounded_rectangle([10, 10, w - 11, h - 11], radius=26, outline=red, width=12)
    n = len(lines)
    for i, t in enumerate(lines):
        ctext(d, w / 2, h * (i + 0.5) / n, t, "ariblk.ttf", w - 70, h / n - 36, red, start=fsize)
    rnd = random.Random(3)
    px = im.load()
    for _ in range(w * h // 18):  # ink wear
        x, y = rnd.randrange(w), rnd.randrange(h)
        r, g, b, a = px[x, y]
        if a:
            px[x, y] = (r, g, b, int(a * 0.55))
    im = im.rotate(rot, expand=True, resample=Image.BICUBIC)
    save(im, name)


stamp_img("stamp_late.png", ["LATE"], 420, 190, 8)
stamp_img("stamp_26.png", ["DUE 26", "YEARS AGO"], 520, 320, 6, 130)

im, d = paper(400, 560)
d.rectangle([0, 0, 399, 74], fill=(60, 110, 190))
ctext(d, 200, 38, "DUE DATE", "ariblk.ttf", 340, 52, WH[:3])
for i in range(7):
    y = 112 + i * 62
    d.line([30, y + 36, 370, y + 36], fill=(150, 160, 190), width=3)
    if i < 5:
        ctext(d, 118, y + 10, f"MAR {3 + i * 2}", "Inkfree.ttf", 150, 40, (50, 55, 110))
d.rectangle([40, 500, 360, 536], fill=(30, 30, 30))
for x in range(46, 356, 9):
    d.line([x, 502, x, 534], fill=(250, 245, 228), width=random.Random(x).choice((2, 3, 4)))
save(im, "slip_due.png")

im, d = paper(700, 450, (255, 250, 235))
d.rounded_rectangle([0, 0, 699, 449], radius=26, fill=(255, 250, 235), outline=(150, 105, 60), width=22)
d.rounded_rectangle([30, 30, 669, 419], radius=14, outline=(205, 40, 40), width=6)
ctext(d, 350, 118, "RULE #1", "ariblk.ttf", 520, 120, (205, 35, 35), start=140)
ctext(d, 350, 252, "WE GIVE", "ariblk.ttf", 560, 100, (45, 40, 50), start=120)
ctext(d, 350, 352, "THINGS BACK", "ariblk.ttf", 580, 100, (45, 40, 50), start=120)
save(im, "sign_rule1.png")

im, d = paper(460, 520, (255, 232, 105))
d.polygon([(460, 520), (400, 520), (460, 460)], fill=(225, 200, 70))
ctext(d, 230, 120, "RULE #2", "Inkfree.ttf", 380, 120, (200, 30, 30), start=130)
ctext(d, 230, 270, "NOBODY OPENS", "Inkfree.ttf", 410, 90, (35, 35, 45), start=100)
ctext(d, 230, 380, "THE ATTIC", "Inkfree.ttf", 380, 100, (35, 35, 45), start=120)
d.line([40, 190, 420, 196], fill=(200, 30, 30), width=5)
save(im, "note_rule2.png")

im, d = paper(600, 360, (252, 248, 236))
d.rectangle([0, 0, 599, 359], outline=(190, 150, 150), width=10)
for x in range(0, 600, 36):  # airmail stripes
    d.polygon([(x, 0), (x + 18, 0), (x + 4, 10), (x - 14, 10)], fill=(200, 60, 60))
    d.polygon([(x + 18, 349), (x + 36, 349), (x + 22, 359), (x + 4, 359)], fill=(60, 90, 190))
d.rounded_rectangle([470, 30, 570, 120], radius=6, outline=(60, 90, 190), width=6)
ctext(d, 520, 75, "STAMP", "arialbd.ttf", 80, 30, (60, 90, 190))
ctext(d, 125, 70, "LIBRARY", "ariblk.ttf", 190, 36, (190, 40, 40))
ctext(d, 125, 106, "NOTICE", "ariblk.ttf", 190, 36, (190, 40, 40))
ctext(d, 300, 225, "12 OAK ST", "ariblk.ttf", 480, 130, (30, 30, 40), start=160)
d.line([90, 300, 510, 300], fill=(150, 150, 160), width=4)
save(im, "envelope.png")

# calendar: 5 columns x 6 rows, days 1..30 left to right, top to bottom
CAL_W, CAL_H, CAL_TOP, CAL_COLS, CAL_ROWS = 600, 760, 140, 5, 6
im, d = paper(CAL_W, CAL_H, (252, 250, 244))
d.rectangle([0, 0, CAL_W - 1, 110], fill=(205, 45, 45))
ctext(d, 300, 56, "MARCH", "ariblk.ttf", 420, 78, WH[:3])
d.rectangle([0, 0, CAL_W - 1, CAL_H - 1], outline=(120, 120, 130), width=8)
cw, ch = CAL_W / CAL_COLS, (CAL_H - CAL_TOP - 10) / CAL_ROWS
for day in range(1, 31):
    r, c = divmod(day - 1, CAL_COLS)
    x0, y0 = c * cw, CAL_TOP + r * ch
    d.rectangle([x0, y0, x0 + cw, y0 + ch], outline=(190, 190, 200), width=3)
    ctext(d, x0 + cw / 2, y0 + ch / 2, str(day), "arialbd.ttf", cw * 0.6, ch * 0.55, (50, 50, 70), start=70)
save(im, "calendar.png")

im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.line([20, 20, 108, 108], fill=(215, 30, 35, 255), width=18)
d.line([108, 22, 22, 106], fill=(215, 30, 35, 255), width=18)
save(im, "xmark.png")
im = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.ellipse([12, 12, 244, 244], outline=(215, 30, 35, 255), width=20)
save(im, "ring.png")

im, d = paper(420, 560, (252, 250, 240))
for y in range(60, 560, 38):
    d.line([0, y, 420, y], fill=(150, 175, 225), width=2)
d.line([58, 0, 58, 560], fill=(225, 110, 110), width=3)
rnd = random.Random(11)
for r in range(9):
    y = 70 + r * 38
    x = 72
    for _ in range(rnd.randrange(3, 6)):
        wd = rnd.randrange(30, 70)
        d.line([x, y + rnd.randrange(-3, 3), x + wd, y + rnd.randrange(-6, 6)], fill=(70, 70, 90), width=3)
        x += wd + 14
ctext(d, 330, 70, "F", "ariblk.ttf", 150, 130, (215, 30, 35), start=170)
d.ellipse([255, 10, 405, 130], outline=(215, 30, 35), width=8)
save(im, "homework.png")

im = Image.new("RGBA", (256, 512), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
g = (55, 45, 40, 175)
d.ellipse([40, 20, 216, 300], fill=g)
d.ellipse([60, 270, 196, 500], fill=g)
for y in range(40, 480, 28):
    d.line([60, y, 196, y], fill=(0, 0, 0, 0), width=6)
d.polygon([(110, 292), (150, 292), (160, 330), (100, 330)], fill=(0, 0, 0, 0))
save(im, "footprint.png")

im = Image.new("RGB", (600, 200), (40, 90, 190))
d = ImageDraw.Draw(im)
d.rounded_rectangle([8, 8, 591, 191], radius=22, outline=(255, 255, 255), width=8)
ctext(d, 300, 100, "BOOK DROP", "ariblk.ttf", 520, 110, WH[:3], start=130)
save(im, "sign_bookdrop.png")

# wood plank floor (1024^2) and striped bedroom wallpaper (1024^2); mid-tone on purpose (caption contrast)
rnd = random.Random(5)
im = Image.new("RGB", (1024, 1024), (170, 115, 70))
d = ImageDraw.Draw(im)
pw = 102
for i in range(0, 1024, pw):
    off = rnd.randrange(0, 1024)
    for j in range(0, 1024 + 400, 400):
        c = rnd.randrange(-14, 14)
        y0 = (j + off) % 1024
        d.rectangle([i, y0, i + pw, y0 + 400], fill=(170 + c, 115 + c, 70 + c))
        d.line([i, y0, i + pw, y0], fill=(95, 60, 35), width=3)
    d.line([i, 0, i, 1024], fill=(95, 60, 35), width=4)
save(im, "wood_floor.png")
im = Image.new("RGB", (1024, 1024), (110, 150, 190))
d = ImageDraw.Draw(im)
for x in range(0, 1024, 128):
    d.rectangle([x, 0, x + 64, 1024], fill=(125, 168, 208))
for _ in range(60):
    x, y = rnd.randrange(1024), rnd.randrange(1024)
    d.polygon([(x, y - 14), (x + 4, y - 4), (x + 15, y - 4), (x + 6, y + 3), (x + 9, y + 14), (x, y + 7), (x - 9, y + 14), (x - 6, y + 3), (x - 15, y - 4), (x - 4, y - 4)], fill=(250, 235, 140))
save(im, "bed_wall.png")
im = Image.new("RGB", (800, 160), (40, 38, 52))
d = ImageDraw.Draw(im)
d.rounded_rectangle([6, 6, 793, 153], radius=18, outline=(240, 200, 90), width=6)
ctext(d, 400, 82, "LIBRARY", "ariblk.ttf", 680, 110, (245, 205, 90), start=140)
save(im, "sign_library.png")
print("trackb textures ok")
