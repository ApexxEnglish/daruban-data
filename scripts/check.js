// Checks drugs.json before it goes live: valid JSON, 14-digit product codes with a correct
// GS1 check digit, a name for every drug. Run: node scripts/check.js
const fs = require('fs');
const data = JSON.parse(fs.readFileSync(__dirname + '/../drugs.json', 'utf8'));
const bad = [];
const checkDigit = g => {
  let s = 0;
  for (let i = 0; i < 13; i++) s += +g[i] * (i % 2 ? 1 : 3);
  return (10 - s % 10) % 10 === +g[13];
};
if (!data.drugs || typeof data.drugs !== 'object' || Array.isArray(data.drugs)) bad.push('"drugs" must be an object');
for (const [gtin, d] of Object.entries(data.drugs || {})) {
  if (!/^\d{14}$/.test(gtin)) bad.push(gtin + ': the code must be 14 digits (put a 0 before a 13-digit barcode)');
  else if (!checkDigit(gtin)) bad.push(gtin + ': the last digit does not match; check the code');
  if (!d || typeof d.name !== 'string' || !d.name.trim()) bad.push(gtin + ': name is missing');
  else if (d.name.length > 80) bad.push(gtin + ': name is longer than 80 characters');
  if (d && d.maker !== undefined && typeof d.maker !== 'string') bad.push(gtin + ': maker must be text');
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('drugs.json is fine: ' + Object.keys(data.drugs).length + ' drugs');
