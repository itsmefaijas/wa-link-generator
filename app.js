(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var url = '';
  WaLink.TEMPLATES.en.concat(WaLink.TEMPLATES.ar).forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (/[\u0600-\u06FF]/.test(t)) b.dir = 'rtl';
    b.onclick = function () { $('text').value = t; update(); }; $('tpl').appendChild(b);
  });
  try { var s = JSON.parse(localStorage.getItem('walg') || '{}'); if (s.country) $('country').value = s.country; if (s.phone) $('phone').value = s.phone; if (s.text) $('text').value = s.text; } catch (_) {}
  function update() {
    var n = WaLink.normalise($('phone').value, $('country').value);
    $('note').textContent = n.digits ? '+' + n.digits + (n.note ? ' · ' + n.note : '') : '';
    url = n.ok ? WaLink.link(n.digits, $('text').value.trim()) : '';
    $('url').textContent = url || 'Enter a number to make your link.';
    $('open').hidden = !url; $('open').href = url || '#';
    $('qr').innerHTML = url ? QR.svg(url, { ecc: 'M' }) : '';
    var html = url ? WaLink.buttonHtml(url, 'Chat on WhatsApp') : '';
    $('btnHtml').value = html; $('btnPreview').innerHTML = html;
    localStorage.setItem('walg', JSON.stringify({ country: $('country').value, phone: $('phone').value, text: $('text').value }));
  }
  function dl(href, name) { var a = document.createElement('a'); a.href = href; a.download = name; a.click(); }
  $('copy').onclick = function () { if (url) navigator.clipboard.writeText(url).then(function () { $('msg').textContent = 'Link copied.'; }); };
  $('png').onclick = function () { if (url) dl(QR.draw(document.createElement('canvas'), url, { scale: 12 }).toDataURL('image/png'), 'whatsapp-qr.png'); };
  $('svg').onclick = function () { if (url) dl(URL.createObjectURL(new Blob([QR.svg(url)], { type: 'image/svg+xml' })), 'whatsapp-qr.svg'); };
  ['country', 'phone', 'text'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  update();
})();
