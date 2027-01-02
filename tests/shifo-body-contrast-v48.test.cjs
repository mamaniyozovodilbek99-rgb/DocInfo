const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const css = fs.readFileSync(path.resolve(__dirname, '..', 'shifotop', 'Shifotop', 'assets', 'shifo-body-v41.css'), 'utf8');
const rule = css.match(/html\.dark #sfBodyDialog \.sf-body-controls \[data-action=reset\],[\s\S]*?color:(#[0-9a-f]{6})/i);
assert(rule, 'dark-mode reset contrast rule is present');
assert.equal(rule[1].toLowerCase(), '#06213a');

function luminance(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}
const ratio = (luminance('#8ad3ff') + .05) / (luminance(rule[1]) + .05);
assert(ratio >= 3, 'dark-mode reset action must meet the 3:1 UI contrast target');
console.log('PASS: dark-mode ShifoBody reset action contrast is ' + ratio.toFixed(2) + ':1');
