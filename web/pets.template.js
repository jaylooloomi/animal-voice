// Generated from the same WASM and WAV writer as the offline instrument.
const petNames = PET_NAMES;
const petGroups = {cat:'貓咪',bird:'通用鳥鳴',dog:'狗狗',java:'白文鳥',capy:'水豚',parrot:'鸚鵡',guinea:'天竺鼠',rabbit:'兔子',hamster:'倉鼠',duck:'鴨子',chick:'小雞',hedgehog:'刺蝟'};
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
    if (engine.init() !== petNames.length*5) throw Error('Invalid preset count');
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
  for(let i=0;i<petNames.length*5;i++){
    const x=petSamples(i);
    const bins=Array(52).fill(0);
    let peak=0;
    x.forEach((v,j)=>{
      const k=Math.floor(j*52/x.length);
      bins[k]=Math.max(bins[k],Math.abs(v));
      if(Math.abs(v)>peak){peak=Math.abs(v)}
    });
    if(!peak || !x.every(Number.isFinite))throw Error(String(i));
    // Account for pauses in phrases when matching active loudness.
    let energy=0, count=0;
    for(let start=0; start<x.length; start+=480){
      const end=Math.min(x.length,start+480);
      let sum=0;
      for(let j=start; j<end; j++)sum+=x[j]*x[j];
      if(sum>(end-start)*peak*peak*.001){energy+=sum;count+=end-start;}
    }
    const level=Math.min(1,.055*Math.sqrt(count/energy));
    rows.push([Math.round(x.length/48),bins.map(v=>Math.round(100*v/peak)),+level.toFixed(5)]);
  }
  console.log(JSON.stringify(rows));
}
// Install catalog
const petIndex=new Map(), calls=[], waveforms={}, levels={};
(PET_METADATA).forEach(([ms,bins,level],i)=>{
  const id=Object.keys(petGroups)[Math.floor(i/50)]+String(i%50+1).padStart(2,'0');
  calls.push([id,ms,null]);
  petIndex.set(id,i);
  waveforms[id]=bins;
  levels[id]=level;
});
