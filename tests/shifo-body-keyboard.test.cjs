'use strict';
// ST-JS-002: only model controls should pause rotation on a focused canvas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../shifotop/Shifotop/assets/shifo-body-v41.js'), 'utf8');
const window = { addEventListener() {} };
const document = { currentScript: { src: 'https://example.test/assets/shifo-body-v41.js' } };
const hook = 'window.ShifoBody = Object.freeze(';
assert.ok(source.includes(hook));
vm.runInNewContext(source.replace(hook, `
  window.test = { wireCanvas, setSpin, isSpinning: () => spinning };
  ${hook}`), { window, document, URL });

const canvas = new EventTarget();
const api = window.test;
api.wireCanvas(canvas, new AbortController().signal);
function press(key, shiftKey = false) {
  const event = Object.assign(new Event('keydown', { cancelable: true }), { key, shiftKey });
  canvas.dispatchEvent(event);
  return event.defaultPrevented;
}

api.setSpin(true);
for (const [key, shift] of [['Tab', false], ['Tab', true], ['Shift'], ['a']]) {
  assert.equal(press(key, shift), false, key + ' must keep its normal behavior');
  assert.equal(api.isSpinning(), true, key + ' must not pause rotation');
}
for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', 'Home']) {
  api.setSpin(true);
  assert.equal(press(key), true, key + ' must be handled');
  assert.equal(api.isSpinning(), false, key + ' should pause rotation');
}
console.log('PASS: ST-JS-002 keyboard navigation and manual controls');
