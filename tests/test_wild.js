const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const {createHash}=require("node:crypto");
const mod=new WebAssembly.Module(readFileSync("web/wild.wasm"));
assert.deepEqual(WebAssembly.Module.imports(mod),[]);
const {render,data,memory}=new WebAssembly.Instance(mod).exports;
const hashes=new Set();
for(let animal=0;animal<12;animal++)for(let preset=1;preset<=50;preset++){
  const n=render(animal,preset);
  assert(n>2000 && n<48000*7);
  const samples=new Float32Array(memory.buffer,data(),n);
  let power=0;
  for(const s of samples){assert(Math.abs(s)<.79);power+=s*s}
  assert(power/n>.0001);
  assert(Math.abs(samples[0])<.001 && Math.abs(samples[n-1])<.001);
  hashes.add(createHash("sha256").update(samples).digest("hex"));
}
assert.equal(hashes.size,600);
for(const [k,id] of [[12,1],[1,51],[-1,1],[1,0]])assert.equal(render(k,id),0);
console.log("600 unique non-silent Wild presets, no clipping, smooth endpoints");
