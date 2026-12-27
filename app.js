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
    $('widgetHtml').value = url ? WaLink.widgetHtml(url, { side: $('side').value, greeting: $('greet').value.trim() }) : '';
    bulkRender();
    localStorage.setItem('walg', JSON.stringify({ country: $('country').value, phone: $('phone').value, text: $('text').value }));
  }
  function dl(href, name) { var a = document.createElement('a'); a.href = href; a.download = name; a.click(); }
  $('copy').onclick = function () { if (url) navigator.clipboard.writeText(url).then(function () { $('msg').textContent = 'Link copied.'; }); };
  $('png').onclick = function () { if (url) dl(QR.draw(document.createElement('canvas'), url, { scale: 12 }).toDataURL('image/png'), 'whatsapp-qr.png'); };
  $('svg').onclick = function () { if (url) dl(URL.createObjectURL(new Blob([QR.svg(url)], { type: 'image/svg+xml' })), 'whatsapp-qr.svg'); };
  var rows = [];
  function bulkRender() {
    rows = WaLink.bulk($('bulk').value, $('country').value, $('text').value.trim());
    var tb = $('bulkTbl').tBodies[0]; tb.innerHTML = ''; $('bulkTbl').hidden = !rows.length;
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      [r.name, r.ok ? '+' + r.digits : r.input].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
      var td = document.createElement('td');
      if (r.ok) { var a = document.createElement('a'); a.href = r.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open chat'; td.appendChild(a); }
      else { td.textContent = r.note; td.className = 'bad'; }
      tr.appendChild(td); tb.appendChild(tr);
    });
  }
  $('copyWidget').onclick = function () { if ($('widgetHtml').value) navigator.clipboard.writeText($('widgetHtml').value).then(function () { $('msg').textContent = 'Bubble code copied. Paste it just before </body> on your site.'; }); };
  $('bulkCsv').onclick = function () { if (rows.length) dl(URL.createObjectURL(new Blob([WaLink.csv(rows)], { type: 'text/csv' })), 'whatsapp-links.csv'); };
  $('poster').onclick = function () {
    if (!url) return;
    var sh = $('posterSheet'); sh.innerHTML = '';
    var h = document.createElement('h2'); h.textContent = 'Chat with us on WhatsApp'; sh.appendChild(h);
    var q = document.createElement('div'); q.className = 'big'; q.innerHTML = QR.svg(url, { ecc: 'M' }); sh.appendChild(q);
    var p = document.createElement('p'); p.textContent = 'Scan with your phone camera · +' + WaLink.normalise($('phone').value, $('country').value).digits; sh.appendChild(p);
    document.body.classList.add('print-poster'); window.print();
    setTimeout(function () { document.body.classList.remove('print-poster'); }, 500);
  };
  ['greet', 'side', 'bulk'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['country', 'phone', 'text'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  update();
})();
