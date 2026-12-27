const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../walink.js');

test('Oman local and international forms', () => {
  assert.equal(W.normalise('9000 0000', 'OM').digits, '96890000000');
  assert.equal(W.normalise('+968 9000-0000', 'AE').digits, '96890000000');
  assert.equal(W.normalise('00968 90000000', 'IN').digits, '96890000000');
  assert.equal(W.normalise('96890000000', 'OM').digits, '96890000000');
  assert.equal(W.normalise('9000 0000', 'OM').country, 'OM');
});

test('UAE trunk zero is dropped', () => {
  assert.equal(W.normalise('050 123 4567', 'AE').digits, '971501234567');
  assert.equal(W.normalise('050 123 4567', 'AE').country, 'AE');
  assert.equal(W.normalise('09876543210', 'IN').digits, '919876543210');
});

test('validation notes', () => {
  assert.equal(W.normalise('', 'OM').ok, false);
  assert.equal(W.normalise('123', 'OM').ok, false);
  assert.equal(W.normalise('+1 415 555 0100', 'OM').note, 'Check the country code');
});

test('links and button html', () => {
  assert.equal(W.link('96890000000', 'Hi & salam'), 'https://wa.me/96890000000?text=Hi%20%26%20salam');
  assert.equal(W.link('96890000000', ''), 'https://wa.me/96890000000');
  const b = W.buttonHtml('https://wa.me/1?text=a"b', 'Chat <now>');
  assert.ok(b.includes('&quot;') && b.includes('&lt;now&gt;') && !b.includes('<now>'));
});

test('fill replaces known placeholders only', () => {
  assert.equal(W.fill('Hi {name}, order {extra} {other}', { name: 'Ali', extra: '#12' }), 'Hi Ali, order #12 {other}');
});

test('bulk links personalise each line', () => {
  const rows = W.bulk('9000 0000, Ali, #12\n123, Bad\n\n+971 50 123 4567, Sara', 'OM', 'Hi {name}, your order {extra} is ready');
  assert.equal(rows.length, 3);
  assert.equal(rows[0].link, 'https://wa.me/96890000000?text=' + encodeURIComponent('Hi Ali, your order #12 is ready'));
  assert.equal(rows[1].ok, false);
  assert.equal(rows[2].digits, '971501234567');
  assert.ok(W.csv(rows).split('\n')[2].endsWith('Number looks too short or too long'));
});

test('widget snippet is escaped and positioned', () => {
  const h = W.widgetHtml('https://wa.me/1', { side: 'left', greeting: 'Hi <b>', label: 'Chat' });
  assert.ok(h.includes('left:20px'));
  assert.ok(h.includes('Hi &lt;b&gt;') && !h.includes('<b>'));
  assert.ok(W.widgetHtml('https://wa.me/1').includes('right:20px'));
});
