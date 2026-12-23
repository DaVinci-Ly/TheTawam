#!/bin/zsh
# Builds web images in site/img from the extracted originals in source/extracted.
# jpg SRC DEST MAX   -> JPEG quality 82, longest side MAX
# png SRC DEST MAX   -> trim transparent margins, then longest side MAX
set -e
ROOT="${0:A:h:h}"
SRC="$ROOT/source/extracted"
OUT="$ROOT/site/img"
TMP="$ROOT/source/.tmp"; mkdir -p "$TMP"

# longest side of an image
maxdim() { sips -g pixelWidth -g pixelHeight "$1" | awk '/pixel/{if($2>m)m=$2} END{print m}'; }
# scale down only: never enlarge a small original
fit() { local m=$(maxdim "$1"); if (( m > $2 )); then echo "-Z $2"; fi; }

jpg() { mkdir -p "$(dirname "$OUT/$2")"; sips -s format jpeg -s formatOptions 82 ${=$(fit "$SRC/$1" $3)} "$SRC/$1" --out "$OUT/$2" >/dev/null; }
png() { mkdir -p "$(dirname "$OUT/$2")"; perl "$ROOT/tools/trim.pl" "$SRC/$1" "$TMP/t.png" 6 >/dev/null; sips -s format png ${=$(fit "$TMP/t.png" $3)} "$TMP/t.png" --out "$OUT/$2" >/dev/null; }

# ---- Garnata (21)
png garnata/2025-12-to-2026-02-campaign/g-0428-1080x1080.png garnata/door.png 900
jpg garnata/2025-12-to-2026-02-campaign/g-0119-593x578.png  garnata/before.jpg 593
jpg garnata/2025-12-to-2026-02-campaign/g-0120-588x574.png  garnata/after.jpg 588
png garnata/2025-12-to-2026-02-campaign/g-0356-540x540.png  garnata/label-main.png 540
png garnata/2025-12-to-2026-02-campaign/g-0358-756x567.png  garnata/label-khalli.png 600
png garnata/2025-12-to-2026-02-campaign/g-0359-945x709.png  garnata/label-gharnatiyat.png 600
png garnata/2025-12-to-2026-02-campaign/g-0360-756x567.png  garnata/label-haja.png 600
jpg garnata/2025-12-to-2026-02-campaign/g-0140-901x1120.jpg garnata/haja-sheet.jpg 900
jpg garnata/2025-12-to-2026-02-campaign/g-0127-972x972.jpg  garnata/haja-rouh.jpg 800
n=1
for f in g-0141-972x972.jpg g-0236-540x660.jpg g-0222-540x540.jpg g-0238-540x660.jpg g-0231-540x660.jpg g-0223-540x660.jpg \
         g-0213-540x540.jpg g-0240-540x660.jpg g-0226-432x528.jpg g-0254-540x540.jpg g-0237-540x660.jpg g-0261-540x675.jpg; do
  jpg garnata/2025-12-to-2026-02-campaign/$f garnata/post-$(printf %02d $n).jpg 800; n=$((n+1))
done

# ---- Nawras (19, 18, 02)
png nawras/2025-06-to-09-four-months/x19-0279-688x798.png  nawras/seagull-cap.png 700
png nawras/2025-06-to-09-four-months/x19-0280-864x1080.png nawras/seagull-purple.png 700
png nawras/2025-06-to-09-four-months/x19-0282-618x1037.png nawras/seagull-student.png 700
png nawras/2025-11-monthly/x18-0200-868x936.png  nawras/seagull-smart.png 700
png nawras/2025-11-monthly/x18-0209-538x732.png  nawras/seagull-hadeq.png 700
png nawras/2025-11-monthly/x18-0218-620x692.png  nawras/seagull-strong.png 700
png nawras/2025-06-to-09-four-months/x19-0422-2010x691.png nawras/sticker-nawrasha.png 900
png nawras/2025-06-to-09-four-months/x19-0423-1110x563.png nawras/sticker-taalamha.png 700
png nawras/2025-06-to-09-four-months/x19-0424-683x364.png  nawras/sticker-matwasalhash.png 700
png nawras/2025-06-to-09-four-months/x19-0425-503x289.png  nawras/sticker-tayreen.png 500
png nawras/2025-06-to-09-four-months/x19-0426-540x540.png  nawras/sticker-zidha.png 540
png nawras/2025-12-monthly/x17-0047-1075x1019.png nawras/flying.png 900
png nawras/2025-06-monthly/x14-1358-1080x998.png  nawras/tablet-new.png 720
png nawras/2025-06-monthly/x14-1361-1080x998.png  nawras/tablet-old.png 720
png nawras/2026-q1-strategy/x13-0511-344x366.png   nawras/sticker-sabqin.png 344
png nawras/2026-q3-quarterly/x02-0637-820x820.png   nawras/sticker-ainzara.png 600
jpg nawras/2025-06-to-09-four-months/x19-0474-432x540.jpg   nawras/post-01.jpg 600
jpg nawras/2025-06-to-09-four-months/x19-0476-540x675.jpg   nawras/post-02.jpg 600
jpg nawras/2025-06-to-09-four-months/x19-0487-648x810.png   nawras/post-03.jpg 600
jpg nawras/2025-06-to-09-four-months/x19-0483-540x675.jpg   nawras/post-04.jpg 600
jpg nawras/2025-12-monthly/x17-0881-540x660.jpg   nawras/post-05.jpg 600
jpg nawras/2025-10-monthly/x16-1543-648x648.jpg   nawras/post-06.jpg 600
jpg nawras/2026-04-monthly/x05-1525-461x576.jpg   nawras/post-07.jpg 600
jpg nawras/2026-07-monthly/x10-1832-540x675.jpg   nawras/post-08.jpg 600
jpg nawras/2026-07-monthly/x10-1972-540x675.jpg   nawras/post-09.jpg 600
jpg nawras/2026-03-monthly/x07-1967-540x675.jpg   nawras/post-10.jpg 600
jpg nawras/2026-06-monthly/x11-2189-512x640.png   nawras/post-11.jpg 600
jpg nawras/2026-q3-quarterly/x02-0408-512x640.jpg   nawras/post-12.jpg 600

# ---- Jet Clean (20)
png jetclean/2026-06-to-07-campaign/x20-0057-900x900.png  jetclean/khat-fat.png 700
png jetclean/2026-06-to-07-campaign/x20-0327-900x900.png  jetclean/team-khat.png 600
png jetclean/2026-06-to-07-campaign/x20-0328-900x900.png  jetclean/team-fat.png 600
png jetclean/2026-06-to-07-campaign/x20-1473-1229x820.png jetclean/car-green.png 800
png jetclean/2026-06-to-07-campaign/x20-1474-1229x820.png jetclean/car-blue.png 800
png jetclean/2026-06-to-07-campaign/x20-1487-1260x1255.png jetclean/tablet-old.png 720
png jetclean/2026-06-to-07-campaign/x20-1415-1260x1255.png jetclean/tablet-new.png 720
# تصاميم الحملة: الأصول صغيرة (324 بكسل)، تتبدّل بالأصلية بعد العرض
n=1
for f in x20-0192-324x405.png x20-0204-324x405.png x20-1453-540x675.png x20-0186-324x405.png x20-0190-324x405.png x20-0176-324x405.png \
         x20-0188-324x405.png x20-1447-432x540.png x20-1450-540x675.png x20-0196-324x405.png x20-0195-324x405.png x20-0185-324x405.png \
         x20-0180-324x405.png x20-0205-324x405.png; do
  jpg jetclean/2026-06-to-07-campaign/$f jetclean/post-$(printf %02d $n).jpg 600; n=$((n+1))
done

# ---- Maison (01)
png maison/2026-10-strategy/x01-0394-811x951-t.png maison/door-open.png 800
png maison/2026-10-strategy/x01-0768-436x289-t.png maison/up.png 436
# مراحل فتح الباب: بدون قص الحواف، باش تقعد الأبواب الثلاثة على نفس المحور (القياسات في work.css)
crop() { osascript -l JavaScript "$ROOT/tools/crop.js" "$SRC/$1" $2 $3 $4 $5 "$TMP/$6" >/dev/null; }
raw()  { mkdir -p "$(dirname "$OUT/$2")"; sips -s format png -Z $3 "$1" --out "$OUT/$2" >/dev/null; }
crop maison/2026-10-strategy/x01-0355-659x1171-t.png 0 0 659 886 d0.png          # الباب المسكّر من غير المصطبة
raw "$TMP/d0.png"                    maison/door-s0.png 749
raw "$SRC/maison/2026-10-strategy/x01-0381-615x922-t.png" maison/door-s1.png 815
raw "$SRC/maison/2026-10-strategy/x01-0394-811x951-t.png" maison/door-s2.png 749
# البلاط وشريط الحافة
crop maison/2026-10-strategy/x01-0153-736x1041-t.png 398 72 266 268 tile-a.png
crop maison/2026-10-strategy/x01-0153-736x1041-t.png 398 391 266 270 tile-b.png
crop maison/2026-10-strategy/x01-0153-736x1041-t.png 82 710 268 272 tile-c.png
crop maison/2026-10-strategy/x01-0096-736x1104-t.png 234 0 268 1104 border.png
for t in a b c; do png ../.tmp/tile-$t.png maison/tile-$t.png 240; done
sips -r 90 "$TMP/border.png" --out "$TMP/border-h.png" >/dev/null
raw "$TMP/border-h.png" maison/border.png 900

# ---- تنظيف: خط شارد على يمين النورس (بقايا من ملف PDF)
osascript -l JavaScript "$ROOT/tools/erase.js" "$OUT/nawras/seagull-purple.png" 595 505 699 522

rm -rf "$TMP"

# ---- آخر خطوة: كل الصور لـ WebP (أخف بكثير، والشفافية تقعد)
"$ROOT/tools/.venv/bin/python" "$ROOT/tools/webp.py" | tail -1
echo done
