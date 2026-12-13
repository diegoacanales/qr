// Funciones sin interfaz: validar, acortar con TinyURL y nombrar el archivo.
(function (raiz) {
  function limpiarLiga(texto) {
    var t = (texto || '').trim();
    if (!t) return { error: 'Pega la liga que quieres compartir.' };
    if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
    var u;
    try { u = new URL(t); } catch (e) { return { error: 'Eso no parece una liga. Cópiala completa desde la barra de direcciones.' }; }
    if (!u.hostname || u.hostname.indexOf('.') === -1) return { error: 'Eso no parece una liga. Cópiala completa desde la barra de direcciones.' };
    return { liga: t };
  }

  // TinyURL acepta letras, números y guion; aquí se piden de 5 a 30 caracteres.
  function limpiarFinal(texto) {
    var t = (texto || '').trim();
    if (!t) return { final: '' };
    t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    t = t.replace(/[\s_\-]+/g, '-').replace(/[^A-Za-z0-9\-]/g, '').replace(/^-+|-+$/g, '');
    if (t.length < 5) return { error: 'El final de la liga necesita al menos 5 letras o números.' };
    if (t.length > 30) return { error: 'El final de la liga puede tener como máximo 30 caracteres.' };
    return { final: t };
  }

  function nombreArchivo(texto) {
    var t = (texto || '').trim().replace(/[\/\\:*?"<>|]+/g, '-').replace(/\s+/g, ' ');
    if (!t) {
      var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
      t = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + p(d.getMinutes());
    }
    return 'QR ' + t + '.png';
  }

  var PUENTE = 'https://qr-acortar.vercel.app/api/acortar';

  // Devuelve {corta} o {error, tipo}: tipo 'liga', 'final' o 'servicio'.
  function acortar(liga, final) {
    // El navegador no puede llamar a TinyURL directo; PUENTE hace la llamada.
    var url = PUENTE + '?url=' + encodeURIComponent(liga);
    if (final) url += '&final=' + encodeURIComponent(final);
    return fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.corta) return { corta: d.corta };
      var c = d && d.tipo;
      if (c === 'liga') return { tipo: 'liga', error: 'El acortador no aceptó esa liga. Revisa que esté completa.' };
      if (c === 'final') return { tipo: 'final', error: 'Ese final ya está ocupado o no es válido. Prueba con otro, por ejemplo agregando tu materia o el año.' };
      return { tipo: 'servicio', error: 'El acortador no está disponible en este momento.' };
    }).catch(function () {
      return { tipo: 'servicio', error: 'No se pudo conectar con el acortador.' };
    });
  }

  var api = { limpiarLiga: limpiarLiga, limpiarFinal: limpiarFinal, nombreArchivo: nombreArchivo, acortar: acortar };
  if (typeof module === 'object' && module.exports) module.exports = api; else raiz.QRLib = api;
})(typeof window !== 'undefined' ? window : this);
