#!/bin/zsh
# shot.sh URL OUT WIDTH HEIGHT [SCALE]
# لقطة شاشة بكروم بدون واجهة. كروم يفرض عرض نافذة أدنى 500px،
# فالصفحة تنعرض داخل إطار بالمقاس المطلوب بالضبط، وبعدها تنقص الصورة على الإطار.
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
URL="$1"; OUT="$2"; W="$3"; H="$4"; S="${5:-1}"
DIR="${0:A:h:h}/shots"; mkdir -p "$DIR"
FRAME="$DIR/.frame.html"
cat > "$FRAME" <<EOF
<!doctype html><html><head><style>html,body{margin:0;background:#888}iframe{display:block;border:0;width:${W}px;height:${H}px;background:#fff}</style></head>
<body><iframe src="$URL"></iframe></body></html>
EOF
WW=$(( W < 520 ? 520 : W + 20 )); WH=$(( H + 160 ))
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --no-first-run --no-default-browser-check \
  --allow-file-access-from-files --run-all-compositor-stages-before-draw --virtual-time-budget=5000 \
  --user-data-dir=/tmp/tawam-chrome --force-device-scale-factor=$S \
  --window-size=$WW,$WH --screenshot="$OUT" "file://$FRAME" >/dev/null 2>&1
sips -c $(( H * S )) $(( W * S )) --cropOffset 0 0 "$OUT" >/dev/null
echo "$OUT"
