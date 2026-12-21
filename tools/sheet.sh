#!/bin/zsh
# صفحة مصغّرات لمجلدات الصور المستخرجة: sheet.sh out.png 19 22 ...
out=$1; shift; root=${0:A:h:h}; html="$root/shots/.sheet.html"
print -r -- "<!doctype html><meta charset=utf-8><style>body{margin:0;background:#9cf;display:flex;flex-wrap:wrap;gap:4px;padding:4px;font:10px sans-serif}img{height:120px;display:block;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/12px 12px}figure{margin:0}</style>" > $html
for d in $@; do for f in $root/source/extracted/$d/*; do
  case $f in *alpha*|*_list*) continue;; esac
  print -r -- "<figure><img src='file://$f'><figcaption>${f:t}</figcaption></figure>" >> $html
done; done
ruby $root/tools/cdp.rb "file://$html" "${out:A}" 1400 900 1 full 0 1500
