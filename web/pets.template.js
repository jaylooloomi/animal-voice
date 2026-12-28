// Generated from the same WASM and WAV writer as the offline instrument.
const petNames = PET_NAMES;
const petGroups = {dog:'狗狗',java:'白文鳥',capy:'水豚',parrot:'鸚鵡',guinea:'天竺鼠'};
const engines=[];
function petSamples(index, old=false) {
  const slot=Number(old);
  let petEngine=engines[slot];
  if (!petEngine) {
    const bytes = Uint8Array.from(atob(old ? baselineWasm : 'WASM_BASE64'), c=>c.charCodeAt(0));
    const stub=()=>8;
    const engine = new WebAssembly.Instance(new WebAssembly.Module(bytes),
      {wasi_snapshot_preview1:{fd_close:stub,fd_seek:stub,fd_write:stub}}).exports;
    engine._initialize();
    if (engine.init() !== 350) throw Error('Invalid preset count');
    engines[slot]=petEngine=engine;
  }
  const n=petEngine.generate(index,1,1,1,.17,.1,42);
  if(!n) throw Error('Empty preset');
  return new Float32Array(petEngine.memory.buffer,petEngine.buffer(),n);
}
WAV_HELPER
// Run only at build time. Measure the preview envelope and duration.
function measurePets(){
  const rows=[];
  for(let i=100;i<350;i++){
    const x=petSamples(i);
    const bins=Array(52).fill(0);
    let peak=0;
    x.forEach((v,j)=>{
      const k=Math.floor(j*52/x.length);
      bins[k]=Math.max(bins[k],Math.abs(v));
      if(Math.abs(v)>peak){peak=Math.abs(v)}
    });
    if(!peak || !x.every(Number.isFinite))throw Error(String(i));
    rows.push([Math.round(x.length/48),bins.map(v=>Math.round(100*v/peak))]);
  }
  console.log(JSON.stringify(rows));
}
// Install catalog
const petIndex=new Map();
(PET_METADATA).forEach(([ms,bins],i)=>{
  const id=Object.keys(petGroups)[Math.floor(i/50)]+String(i%50+1).padStart(2,'0');
  calls.push([id,ms,null]);
  petIndex.set(id,i+100);
  waveforms[id]=bins;
  levels[id]=1;
});
