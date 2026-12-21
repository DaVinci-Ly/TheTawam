// يرسم صفحة PDF كصورة PNG: osascript -l JavaScript pdfpage.js file.pdf PAGE(1-based) WIDTH out.png
ObjC.import('AppKit'); ObjC.import('PDFKit');
function run(argv) {
  const [file, pageStr, widthStr, out] = argv;
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(file));
  const page = doc.pageAtIndex(parseInt(pageStr, 10) - 1);
  const box = page.boundsForBox($.kPDFDisplayBoxMediaBox);
  const w = parseInt(widthStr, 10), s = w / box.size.width, h = Math.round(box.size.height * s);
  const rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
    null, w, h, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0);
  const ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep);
  $.NSGraphicsContext.saveGraphicsState;
  $.NSGraphicsContext.setCurrentContext(ctx);
  const cg = ctx.CGContext;
  $.CGContextSetRGBFillColor(cg, 1, 1, 1, 1);
  $.CGContextFillRect(cg, $.CGRectMake(0, 0, w, h));
  $.CGContextScaleCTM(cg, s, s);
  page.drawWithBoxToContext($.kPDFDisplayBoxMediaBox, cg);
  $.NSGraphicsContext.restoreGraphicsState;
  rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $()).writeToFileAtomically(out, true);
  return w + 'x' + h;
}
