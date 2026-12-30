// Run from the repository root with Node 18+. No reference audio is needed.
const fs = require('node:fs'), crypto = require('node:crypto'), assert = require('node:assert');
const {petSamples, wav} = new Function(fs.readFileSync('pets.js','utf8')+';return {petSamples,wav}')();

async function verify(){
  const hashes = new Set();
  const stage51 = crypto.createHash('sha256');
  const legacy = crypto.createHash('sha256');
  for(let i=0;i<600;i++){
    const x = petSamples(i);
    assert(x.length>1200 && x.every(Number.isFinite),String(i));
    assert(x.some(y=>Math.abs(y)>.01) && !x.some(y=>Math.abs(y)>.73),String(i));
    const digest=crypto.createHash('sha256').update(x).digest('hex');
    assert(!hashes.has(digest),'identical output at '+i);
    hashes.add(digest);
    const bytes = Buffer.from(await wav(x,3).arrayBuffer());
    stage51.update(bytes);
    if(i<350) legacy.update(bytes);
    else assert(x[0]===0 && x.at(-1)===0,'nonzero boundary at '+i);
  }
  // Concatenated 24-bit WAVs in preset order at 5598043.
  assert.equal(legacy.digest('hex'),'f32c8dcebbf2643f03306098546e33a8ef024511e173c3536be8542e7c616273');
  // All 600 concatenated 24-bit WAVs rendered from 8f90eaf.
  assert.equal(stage51.digest('hex'),'69e89f0582a47925a2f658caab5107abff9c7962dccd889421066679e5dad1d4');
  console.log(hashes.size+' distinct non-silent renders; 600 WAVs unchanged');
}
verify().catch(error=>{ console.error(error);process.exitCode=1; });
