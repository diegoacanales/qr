#!/bin/bash
# Liga corta + QR. Uso: doble clic, o en Terminal: qr.command [liga] [nombre]
# Solo usa herramientas que ya vienen en macOS (curl, osascript).

liga="$1"; nombre="$2"

if [ -z "$liga" ]; then
  sugerida=$(pbpaste 2>/dev/null | head -1)
  case "$sugerida" in http*) ;; *) sugerida="" ;; esac
  if [ -n "$sugerida" ]; then
    echo "Liga en el portapapeles: $sugerida"
    read -r -p "Enter para usarla, o pega otra liga: " liga
    [ -z "$liga" ] && liga="$sugerida"
  else
    read -r -p "Pega la liga y da Enter: " liga
  fi
fi
case "$liga" in http*) ;; *) echo "Eso no parece una liga (debe empezar con http)."; exit 1 ;; esac

if [ -z "$nombre" ]; then
  read -r -p "¿Para qué es este QR? (nombre del archivo): " nombre
fi
[ -z "$nombre" ] && nombre=$(date "+%Y-%m-%d %H%M")
nombre=$(printf '%s' "$nombre" | tr '/:' '--')

corta=$(curl -s -m 20 --get --data-urlencode "url=$liga" "https://tinyurl.com/api-create.php")
case "$corta" in
  https://tinyurl.com/*) ;;
  *) echo "No se pudo acortar la liga. Revisa tu conexión a internet."; exit 1 ;;
esac

salida="$HOME/Desktop/QR $nombre.png"

osascript -l JavaScript - "$corta" "$salida" <<'JXA' >/dev/null
ObjC.import('AppKit'); ObjC.import('CoreImage');
function run(argv) {
  var datos = $.NSString.alloc.initWithUTF8String(argv[0]).dataUsingEncoding($.NSUTF8StringEncoding);
  var filtro = $.CIFilter.filterWithName('CIQRCodeGenerator');
  filtro.setValueForKey(datos, 'inputMessage');
  filtro.setValueForKey('M', 'inputCorrectionLevel');
  var chico = $.NSBitmapImageRep.alloc.initWithCIImage(filtro.outputImage);
  var n = chico.pixelsWide, escala = 24, margen = 3 * escala, lado = n * escala + 2 * margen;
  var grande = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
    null, lado, lado, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0);
  var ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(grande);
  $.NSGraphicsContext.saveGraphicsState;
  $.NSGraphicsContext.setCurrentContext(ctx);
  ctx.setImageInterpolation($.NSImageInterpolationNone);
  $.NSColor.whiteColor.set;
  $.NSRectFill($.NSMakeRect(0, 0, lado, lado));
  chico.drawInRect($.NSMakeRect(margen, margen, n * escala, n * escala));
  $.NSGraphicsContext.restoreGraphicsState;
  var png = grande.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $.NSDictionary.dictionary);
  if (!png.writeToFileAtomically(argv[1], true)) throw new Error('no se pudo guardar');
}
JXA
if [ ! -s "$salida" ]; then echo "No se pudo crear el QR."; exit 1; fi

printf '%s' "$corta" | pbcopy
echo
echo "Listo."
echo "  Liga corta (ya está en tu portapapeles): $corta"
echo "  QR guardado en tu Escritorio: QR $nombre.png"
open "$salida"
