/* Comentarios y correcciones: un botón pequeño (⚑) en cada foto, video y ficha, y uno flotante en toda la página.
   Al pincharlo se abre un cuadro con el tipo de problema y un comentario; "Enviar" abre el correo ya escrito
   (destinatario: correoFeedback en config.js) con el producto, el código, la foto y el enlace de la página.
   No hay servidor: el correo sale desde el programa de correo de quien comenta. */
(function () {
  'use strict';
  var CFG = window.RECURSOS_CONFIG || {};
  var TIPOS = [
    'La foto está mala (borrosa, cortada, oscura)',
    'La foto es de otro producto o está en el producto equivocado',
    'Falta una foto o un video',
    'El código o el nombre está mal',
    'Descarga con problemas (medida, formato, ZIP)',
    'Idea de mejora para el sitio',
    'Otro comentario'
  ];
  var ref = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function productoDeLaPagina() {
    var m = /#\/p\/([^/?]+)/.exec(location.hash || '');
    if (!m) return null;
    var id = decodeURIComponent(m[1]);
    var P = (window.CATALOGO && window.CATALOGO.productos) || [];
    for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i];
    return null;
  }

  function cerrar() { var v = document.getElementById('fb-modal'); if (v) v.remove(); }

  function abrir(r) {
    cerrar();
    ref = r || {};
    var p = productoDeLaPagina();
    var donde = ref.etq ? ref.etq : (p ? 'Producto completo' : 'Página en general');
    var h = '<div id="fb-modal" class="fb-fondo" role="dialog" aria-modal="true" aria-labelledby="fb-t"><div class="fb-caja">' +
      '<button type="button" class="fb-x" data-fb-cerrar aria-label="Cerrar">×</button>' +
      '<h2 id="fb-t">Avisar un problema o dejar un comentario</h2>' +
      '<p class="fb-donde"><strong>' + esc(p ? p.t + (p.cod ? ' (' + p.cod + ')' : '') : 'Recursos Imex') + '</strong><br><span>' + esc(donde) + '</span></p>' +
      '<label for="fb-tipo">¿Qué pasa?</label><select id="fb-tipo">' + TIPOS.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<label for="fb-txt">Cuéntanos más (qué viste y cómo debería ser)</label><textarea id="fb-txt" rows="5" placeholder="Ej.: la foto 3 sale cortada arriba; falta la foto del empaque."></textarea>' +
      '<label for="fb-nom">Tu nombre</label><input id="fb-nom" type="text" autocomplete="name">' +
      '<div class="fb-acc"><button type="button" class="btn sec" data-fb-cerrar>Cancelar</button><button type="button" class="btn" id="fb-enviar">Enviar por correo</button></div>' +
      '<p class="fb-nota">Se abre tu programa de correo con el mensaje ya escrito; solo presiona enviar.</p>' +
      '</div></div>';
    document.body.insertAdjacentHTML('beforeend', h);
    var t = document.getElementById('fb-txt'); if (t) t.focus();
  }

  function enviar() {
    var p = productoDeLaPagina();
    var tipo = document.getElementById('fb-tipo').value;
    var txt = document.getElementById('fb-txt').value.trim();
    var nom = document.getElementById('fb-nom').value.trim();
    if (!txt) { document.getElementById('fb-txt').focus(); document.getElementById('fb-txt').classList.add('fb-falta'); return; }
    var L = [];
    L.push('Tipo: ' + tipo);
    L.push('Comentario: ' + txt);
    L.push('');
    L.push('Producto: ' + (p ? p.t : '(no es una página de producto)'));
    if (p && p.cod) L.push('Código: ' + p.cod);
    L.push('Dónde: ' + (ref && ref.etq ? ref.etq : (p ? 'producto completo' : 'página en general')));
    if (ref && ref.path) L.push('Archivo: ' + ref.path);
    L.push('Página: ' + location.href);
    if (nom) { L.push(''); L.push('Enviado por: ' + nom); }
    var asunto = 'Recursos Imex: ' + (p ? (p.cod || p.t) : 'comentario') + ' · ' + tipo.split(' (')[0];
    var para = CFG.correoFeedback || CFG.correoContacto;
    var a = 'mailto:' + para + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(L.join('\n'));
    cerrar();
    window.location.href = a;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fb]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      abrir({ etq: b.getAttribute('data-fb-etq') || '', path: b.getAttribute('data-fb-path') || '' });
      return;
    }
    if (e.target.closest && e.target.closest('[data-fb-cerrar]')) { cerrar(); return; }
    if (e.target.id === 'fb-modal') { cerrar(); return; }
    if (e.target.id === 'fb-enviar') { enviar(); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

  var f = document.createElement('button');
  f.type = 'button'; f.id = 'fb-flotante'; f.setAttribute('data-fb', '1');
  f.setAttribute('aria-label', 'Avisar un problema o dejar un comentario');
  f.innerHTML = '<span aria-hidden="true">⚑</span> Avisar un problema';
  document.body.appendChild(f);
  var cab = document.querySelector('.cab-in'), ct = document.getElementById('contacto-cab');
  if (cab) {
    var t = document.createElement('button');
    t.type = 'button'; t.id = 'fb-cab'; t.setAttribute('data-fb', '1');
    t.innerHTML = '<span aria-hidden="true">⚑</span> Avisar un problema';
    cab.insertBefore(t, ct || null);
  }
})();
