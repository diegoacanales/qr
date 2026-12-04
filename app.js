(function () {
  var $ = function (id) { return document.getElementById(id); };
  var L = window.QRLib, archivo = 'QR.png';

  function mostrar(tipo, texto) {
    var m = $('mensaje');
    if (!texto) { m.hidden = true; return; }
    m.className = 'mensaje ' + tipo; m.textContent = texto; m.hidden = false;
  }

  function partir(ctx, texto, ancho) {
    var palabras = texto.split(' '), lineas = [], actual = '';
    palabras.forEach(function (p) {
      var prueba = actual ? actual + ' ' + p : p;
      if (ctx.measureText(prueba).width <= ancho || !actual) actual = prueba;
      else { lineas.push(actual); actual = p; }
    });
    if (actual) lineas.push(actual);
    return lineas.slice(0, 2);
  }

  function dibujar(contenido, titulo, pie) {
    var qr = qrcode(0, 'M'); qr.addData(contenido); qr.make();
    var n = qr.getModuleCount(), margen = 4;
    var escala = Math.max(8, Math.floor(1000 / (n + 2 * margen)));
    var lado = (n + 2 * margen) * escala;
    var lienzo = $('lienzo'), ctx = lienzo.getContext('2d');
    var fTitulo = Math.round(lado * 0.062), fPie = Math.round(lado * 0.045);
    ctx.font = 'bold ' + fTitulo + 'px Helvetica, Arial, sans-serif';
    var lineas = titulo ? partir(ctx, titulo, lado - 2 * margen * escala) : [];
    var extra = lineas.length * fTitulo * 1.25 + (pie ? fPie * 1.6 : 0);
    if (extra) extra += fPie * 0.8;
    lienzo.width = lado; lienzo.height = Math.round(lado + extra);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.fillStyle = '#000';
    for (var f = 0; f < n; f++) for (var c = 0; c < n; c++)
      if (qr.isDark(f, c)) ctx.fillRect((c + margen) * escala, (f + margen) * escala, escala, escala);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    var y = lado - margen * escala * 0.45;
    ctx.font = 'bold ' + fTitulo + 'px Helvetica, Arial, sans-serif';
    lineas.forEach(function (l) { ctx.fillText(l, lado / 2, y); y += fTitulo * 1.25; });
    if (pie) { ctx.font = fPie + 'px Helvetica, Arial, sans-serif'; ctx.fillStyle = '#333'; ctx.fillText(pie, lado / 2, y + fPie * 0.2); }
  }

  $('forma').addEventListener('submit', function (ev) {
    ev.preventDefault(); mostrar();
    var a = L.limpiarLiga($('liga').value);
    if (a.error) { mostrar('error', a.error); $('liga').focus(); return; }
    var b = L.limpiarFinal($('final').value);
    if (b.error) { mostrar('error', b.error); $('final').focus(); return; }
    if (b.final) $('final').value = b.final;
    var titulo = $('nombre').value.trim().replace(/\s+/g, ' ');
    var boton = $('crear'); boton.disabled = true; boton.textContent = 'Creando...';

    L.acortar(a.liga, b.final).then(function (r) {
      boton.disabled = false; boton.textContent = 'Crear liga corta y QR';
      if (r.error && r.tipo !== 'servicio') {
        mostrar('error', r.error); $(r.tipo === 'final' ? 'final' : 'liga').focus(); return;
      }
      var destino = r.corta || a.liga, enlace = $('corta');
      enlace.textContent = destino.replace(/^https?:\/\//, ''); enlace.href = destino;
      $('tituloLiga').textContent = r.corta ? 'Tu liga corta' : 'Tu liga';
      $('copiar').dataset.liga = destino; $('copiar').textContent = 'Copiar';
      dibujar(destino, titulo, r.corta ? destino.replace(/^https?:\/\//, '') : '');
      archivo = L.nombreArchivo(titulo);
      $('resultado').hidden = false;
      if (!r.corta) mostrar('aviso', r.error + ' El QR de abajo lleva a tu liga original y funciona igual. Si quieres la liga corta, intenta de nuevo en unos minutos.');
      $('resultado').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  $('copiar').addEventListener('click', function () {
    var b = this, t = b.dataset.liga, ok = function () { b.textContent = 'Copiada'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { window.prompt('Copia la liga:', t); });
    else window.prompt('Copia la liga:', t);
  });

  $('descargar').addEventListener('click', function () {
    $('lienzo').toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = archivo;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }, 'image/png');
  });
})();
