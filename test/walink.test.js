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
