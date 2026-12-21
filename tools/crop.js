// قص مستطيل من صورة PNG مع الحفاظ على الشفافية: osascript -l JavaScript crop.js in.png x y w h out.png
ObjC.import('AppKit');
function run(argv) {
  const [src, xs, ys, ws, hs, out] = argv;
  const x = +xs, y = +ys, w = +ws, h = +hs;
  const img = $.NSImage.alloc.initWithContentsOfFile(src);
  const rep0 = $.NSBitmapImageRep.imageRepWithData(img.TIFFRepresentation);
  const W = rep0.pixelsWide, H = rep0.pixelsHigh;
  const rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
    null, w, h, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0);
  const ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep);
  $.NSGraphicsContext.saveGraphicsState;
  $.NSGraphicsContext.setCurrentContext(ctx);
  // إحداثيات AppKit تبدا من تحت
  rep0.drawInRectFromRectOperationFractionRespectFlippedHints(
    $.NSMakeRect(0, 0, w, h), $.NSMakeRect(x, H - y - h, w, h), $.NSCompositingOperationCopy, 1, false, $());
  $.NSGraphicsContext.restoreGraphicsState;
  rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $()).writeToFileAtomically(out, true);
  return W + 'x' + H + ' -> ' + w + 'x' + h;
}
