# QR

Página y script para acortar una liga y generar su código QR en PNG.

## Página web

Abre https://diegoacanales.github.io/qr/ en cualquier navegador (Mac, Windows o celular). Pega la liga, escribe para qué es y descarga el QR. No requiere cuenta ni instalar nada.

La liga corta se crea con TinyURL, por medio de una función pequeña en Vercel (qr-acortar) que hace la llamada, porque TinyURL no acepta llamadas directas desde el navegador. El QR se dibuja en el navegador con la librería qrcode-generator de Kazuhiko Arase (licencia MIT, copia en la carpeta vendor).

## Script para Mac

Hace lo mismo desde Terminal, con TinyURL. Usa solo programas que ya vienen en macOS.

### Instalación

Abre Terminal, pega esta línea y da Enter:

```
curl -fsSL https://raw.githubusercontent.com/diegoacanales/qr/main/qr.command -o ~/Desktop/QR.command && chmod +x ~/Desktop/QR.command
```

Queda un archivo QR.command en tu Escritorio.

### Uso

1. Copia la liga que quieres compartir.
2. Da doble clic en QR.command.
3. Da Enter para usar la liga copiada y escribe para qué es el QR.

El código se guarda en tu Escritorio como "QR nombre.png" y la liga corta queda en tu portapapeles.
