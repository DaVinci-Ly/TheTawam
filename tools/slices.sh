#!/bin/zsh
# يقسم لقطة طويلة لأعمدة جنب بعض: slices.sh in.png out-prefix width sliceH perImage
in=$1; pre=$2; w=$3; sh=$4; per=$5
H=$(sips -g pixelHeight $in | tail -1 | awk '{print $2}')
n=$(( (H + sh - 1) / sh )); img=0; i=0
while (( i < n )); do
  html="$pre-$img.html"; print -r -- "<body style='margin:0;display:flex;gap:10px;background:#777'>" > $html
  for (( k=0; k<per && i<n; k++, i++ )); do
    print -r -- "<div style='width:${w}px;height:${sh}px;overflow:hidden;flex:none'><img src='$(basename $in)' style='display:block;margin-top:-$((i*sh))px'></div>" >> $html
  done
  ruby ${0:A:h}/cdp.rb "file://${html:A}" "${pre:A}-$img.png" $(( per*(w+10) )) $sh 1 viewport 0 300 >/dev/null
  echo "${pre}-$img.png"; img=$((img+1))
done
