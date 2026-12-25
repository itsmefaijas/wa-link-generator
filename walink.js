/* WhatsApp click-to-chat links. Browser: window.WaLink. Node: require('./walink.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WaLink = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // country code, national number length(s), trunk prefix to drop
  var COUNTRIES = {
    OM: { cc: '968', len: [8], trunk: '' }, AE: { cc: '971', len: [8, 9], trunk: '0' }, SA: { cc: '966', len: [9], trunk: '0' },
    QA: { cc: '974', len: [8], trunk: '' }, BH: { cc: '973', len: [8], trunk: '' }, KW: { cc: '965', len: [8], trunk: '' },
    IN: { cc: '91', len: [10], trunk: '0' }, PK: { cc: '92', len: [10], trunk: '0' }, EG: { cc: '20', len: [10], trunk: '0' }, GB: { cc: '44', len: [10], trunk: '0' }
  };
  /** Normalise a phone number to digits with country code. Returns { digits, ok, note }. */
  function normalise(input, country) {
    var s = String(input || '').trim(), c = COUNTRIES[country] || null;
    var intl = /^(\+|00)/.test(s);
    var d = s.replace(/^00/, '').replace(/\D/g, '');
    if (!d) return { digits: '', ok: false, note: 'Enter a phone number' };
    if (!intl && c) {
      if (d.indexOf(c.cc) === 0 && c.len.indexOf(d.length - c.cc.length) !== -1) { /* already has code */ }
      else { if (c.trunk && d.indexOf(c.trunk) === 0) d = d.slice(c.trunk.length); d = c.cc + d; }
    }
    var ok = d.length >= 8 && d.length <= 15;
    var match = null;
    Object.keys(COUNTRIES).forEach(function (k) { var x = COUNTRIES[k]; if (d.indexOf(x.cc) === 0 && x.len.indexOf(d.length - x.cc.length) !== -1) match = k; });
    return { digits: d, ok: ok, country: match, note: ok ? (match ? '' : 'Check the country code') : 'Number looks too short or too long' };
  }
  function link(digits, text) {
    return 'https://wa.me/' + digits + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function buttonHtml(url, label) {
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener" style="display:inline-block;background:#25D366;color:#073b1d;font:600 16px Arial,sans-serif;padding:12px 18px;border-radius:24px;text-decoration:none;">' + esc(label || 'Chat on WhatsApp') + '</a>';
  }
  var TEMPLATES = {
    en: ['Hello! I would like to know more about your services.', 'Hi, I want to place an order.', 'Hello, I would like to book an appointment.', 'Hi, can you send me your price list?'],
    ar: ['مرحبًا! أود معرفة المزيد عن خدماتكم.', 'مرحبًا، أريد تقديم طلب.', 'مرحبًا، أود حجز موعد.', 'مرحبًا، هل يمكنكم إرسال قائمة الأسعار؟']
  };
  return { COUNTRIES: COUNTRIES, normalise: normalise, link: link, buttonHtml: buttonHtml, TEMPLATES: TEMPLATES };
});
