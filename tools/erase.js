// يمسح مستطيل (يخليه شفاف) في PNG: erase.js file x0 y0 x1 y1
ObjC.import('AppKit');
function run(argv){
  var f=argv[0], x0=+argv[1], y0=+argv[2], x1=+argv[3], y1=+argv[4];
  var rep = $.NSBitmapImageRep.imageRepWithData($.NSData.dataWithContentsOfFile(f));
  var clear = $.NSColor.colorWithDeviceRedGreenBlueAlpha(0,0,0,0);
  for (var y=y0; y<=y1; y++) for (var x=x0; x<=x1; x++) rep.setColorAtXY(clear, x, y);
  rep.representationUsingTypeProperties(4, $()).writeToFileAtomically(f, true);
  return 'erased '+x0+','+y0+' – '+x1+','+y1;
}
