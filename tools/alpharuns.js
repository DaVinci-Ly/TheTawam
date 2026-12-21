ObjC.import('AppKit');
function run(argv){
  var rep = $.NSBitmapImageRep.imageRepWithData($.NSData.dataWithContentsOfFile(argv[0]));
  var W = rep.pixelsWide, H = rep.pixelsHigh, y0=+argv[1], y1=+argv[2], out=[];
  out.push(W+'x'+H);
  for (var y=y0; y<=y1; y++){
    var segs=[], inside=false, s=0;
    for (var x=0; x<W; x++){
      var a = rep.colorAtXY(x,y).alphaComponent > 0.03;
      if (a && !inside){inside=true; s=x;}
      if (!a && inside){inside=false; segs.push(s+'-'+(x-1));}
    }
    if (inside) segs.push(s+'-'+(W-1));
    out.push(y+': '+segs.join(' '));
  }
  return out.join('\n');
}
