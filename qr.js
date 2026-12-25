/*
 * Small helpers around qrcode-generator (MIT, Kazuhiko Arase): SVG markup and canvas drawing.
 * Browser: window.QR (needs window.qrcode). Node: require('./qr-helpers.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./vendor/qrcode.js'));
  else root.QR = factory(root.qrcode);
})(typeof self !== 'undefined' ? self : this, function (qrcode) {
  'use strict';
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  /** Returns a matrix of booleans. ecc: 'L' | 'M' | 'Q' | 'H'. */
  function matrix(text, ecc) {
    var q = qrcode(0, ecc || 'M');
    q.addData(String(text), 'Byte');
    q.make();
    var n = q.getModuleCount(), m = [];
    for (var r = 0; r < n; r++) { var row = []; for (var c = 0; c < n; c++) row.push(q.isDark(r, c)); m.push(row); }
    return m;
  }
  function svg(text, o) {
    o = o || {};
    var m = matrix(text, o.ecc), n = m.length, margin = o.margin == null ? 4 : o.margin, size = n + margin * 2, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) d += 'M' + (c + margin) + ' ' + (r + margin) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges"' + (o.px ? ' width="' + o.px + '" height="' + o.px + '"' : '') + '>' +
      '<rect width="100%" height="100%" fill="' + (o.light || '#ffffff') + '"/><path d="' + d + '" fill="' + (o.dark || '#000000') + '"/></svg>';
  }
  function draw(canvas, text, o) {
    o = o || {};
    var m = matrix(text, o.ecc), n = m.length, margin = o.margin == null ? 4 : o.margin, scale = o.scale || 8, size = (n + margin * 2) * scale;
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d'); if (!ctx) return canvas;
    ctx.fillStyle = o.light || '#ffffff'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = o.dark || '#000000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c]) ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
    return canvas;
  }
  return { matrix: matrix, svg: svg, draw: draw };
});
