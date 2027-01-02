const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'shifotop', 'Shifotop', 'index.html'), 'utf8');

// Narrow-phone service tiles previously had 58px artwork inside a fixed 75px
// tile. Two-line labels such as Xorijda davolanish were clipped below it.
const fix = source.match(/<style id="shifotop-v31-mobile-tile-label-fix">([\s\S]*?)<\/style>/);
assert(fix, 'mobile tile label regression guard is present');
assert.match(fix[1], /height:auto!important/);
assert.match(fix[1], /min-height:82px!important/);
assert.match(fix[1], /max-height:none!important/);
assert.match(fix[1], /\.tiles>button b\{[\s\S]*?min-height:20px!important/);
assert.match(fix[1], /line-height:1\.08!important/);

for (const label of ['Xorijda davolanish', 'Ish vakansiyalari', 'Smart Check-up', 'Aloqa va yordam']) {
  assert(source.includes(label), 'fixture keeps the long service label: ' + label);
}

console.log('PASS: narrow-phone service tiles reserve room for two-line labels');
