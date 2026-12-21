ObjC.import('AppKit');
// usage: sample.js img x1,y1 x2,y2 ... (fractions 0-1)
function run(argv){ var rep=$.NSBitmapImageRep.imageRepWithContentsOfFile(argv[0]); var w=rep.pixelsWide, h=rep.pixelsHigh, out=[];
  for(var i=1;i<argv.length;i++){ var p=argv[i].split(','); var c=rep.colorAtXY(Math.floor(p[0]*w),Math.floor(p[1]*h)).colorUsingColorSpace($.NSColorSpace.sRGBColorSpace);
    var hx=[c.redComponent,c.greenComponent,c.blueComponent].map(function(v){var s=Math.round(v*255).toString(16);return s.length<2?'0'+s:s}).join('');
    out.push(argv[i]+'=#'+hx); } return out.join('  '); }
