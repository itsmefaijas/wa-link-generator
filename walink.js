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
    en: ['Hello! I would like to know more about your services.', 'Hi {name}, your order is ready to collect.', 'Hi, I want to place an order.', 'Hello, I would like to book an appointment.', 'Hi, can you send me your price list?'],
    ar: ['مرحبًا! أود معرفة المزيد عن خدماتكم.', 'مرحبًا {name}، طلبك جاهز للاستلام.', 'مرحبًا، أريد تقديم طلب.', 'مرحبًا، أود حجز موعد.', 'مرحبًا، هل يمكنكم إرسال قائمة الأسعار؟']
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /** Replace {name}, {order} and other {words} with values; unknown ones stay as they are. */
  function fill(template, vars) {
    return String(template || '').replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null && vars[k] !== '' ? String(vars[k]) : m; });
  }

  /**
   * Many personalised links at once. Lines: "number, name, any other value".
   * Values fill {name} and {extra} in the message.
   */
  function bulk(text, country, template) {
    return String(text || '').split(/\r?\n/).map(function (line) {
      var parts = line.split(/[,;\t]/).map(function (x) { return x.trim(); });
      if (!parts[0]) return null;
      var n = normalise(parts[0], country), msg = fill(template, { name: parts[1] || '', extra: parts[2] || '' });
      return { input: parts[0], name: parts[1] || '', digits: n.digits, ok: n.ok, link: n.ok ? link(n.digits, msg) : '', note: n.note };
    }).filter(Boolean);
  }

  function csv(rows) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return ['number,name,link,status'].concat(rows.map(function (r) { return [r.digits, r.name, r.link, r.ok ? 'ok' : r.note].map(q).join(','); })).join('\n');
  }

  /** A floating WhatsApp bubble for any website: one self-contained snippet, no outside files. */
  function widgetHtml(url, o) {
    o = o || {};
    var side = o.side === 'left' ? 'left' : 'right', label = esc(o.label || 'Chat with us'), greet = o.greeting ? esc(o.greeting) : '';
    return '<!-- WhatsApp chat bubble -->\n' +
      '<a href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="' + label + '" title="' + label + '" ' +
      'style="position:fixed;bottom:20px;' + side + ':20px;z-index:9999;display:flex;align-items:center;gap:10px;text-decoration:none;font:600 15px Arial,sans-serif;color:#073b1d;">' +
      (greet ? '<span style="background:#fff;color:#111;padding:8px 12px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.18);max-width:220px;">' + greet + '</span>' : '') +
      '<span style="width:56px;height:56px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(0,0,0,.25);">' +
      '<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7a.6.6 0 0 0 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.4 3.4 14.6 14.6 0 0 0 5.6 4.9c2.1.9 2.9 1 4 .8a3.3 3.3 0 0 0 2.2-1.6 2.7 2.7 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.4z"/></svg></span></a>';
  }

  return { COUNTRIES: COUNTRIES, normalise: normalise, link: link, buttonHtml: buttonHtml, TEMPLATES: TEMPLATES, fill: fill, bulk: bulk, csv: csv, widgetHtml: widgetHtml };
});
