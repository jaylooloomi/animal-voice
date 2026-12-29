// Run with node from project root. Verify all 600 presets and the new bank.
const fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert');
const hashes = new Set();
const render = new Function(fs.readFileSync('pets.js','utf8')+';return petSamples')();
for(let i=0;i<600;i++){
  const x = render(i);
  assert(x.length>1200 && x.every(Number.isFinite),String(i));
  assert(x.some(y=>Math.abs(y)>.01) && !x.some(y=>Math.abs(y)>.73),String(i));
  const digest=crypto.createHash('sha256').update(x).digest('hex');
  assert(!hashes.has(digest),'identical output at '+i);
  hashes.add(digest);
}
console.log(hashes.size+' distinct non-silent renders');
