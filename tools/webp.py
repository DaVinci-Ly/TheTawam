"""يحوّل كل صور site/img من PNG وJPG لـ WebP، ويمسح الأصل.
الشفافية تقعد زي ما هي. يشتغل من البيئة المعزولة:  tools/.venv/bin/python tools/webp.py
"""
import pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent / "site" / "img"
before = after = 0
for src in sorted(ROOT.rglob("*")):
    if src.suffix.lower() not in (".png", ".jpg", ".jpeg"):
        continue
    dst = src.with_suffix(".webp")
    im = Image.open(src)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if has_alpha else "RGB")
    # الرسومات الشفافة: جودة أعلى شوي باش الحواف تقعد نظيفة
    im.save(dst, "WEBP", quality=86 if has_alpha else 82, method=6, alpha_quality=90)
    b, a = src.stat().st_size, dst.stat().st_size
    before += b; after += a
    print(f"{src.relative_to(ROOT)}: {b // 1024}K -> {a // 1024}K")
    src.unlink()
print(f"\nالمجموع: {before // 1024}K -> {after // 1024}K")
