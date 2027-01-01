// Local instrument recipes stay outside the shared catalog ID lists.
(() => {
  const root = $("#boardTones"), dialog = $("#collection")
  const key = "voices.tones.1"
  const label = values=>values.split("|")[languages.indexOf(locale)]
  const ranges = [[0,599],[.65,1.5],[.5,2],[.7,1.4],[0,1],[0,1],[1,99999]]
  const valid = p => Array.isArray(p) && p.length===7 && Number.isInteger(p[0]) &&
    Number.isInteger(p[6]) && p.every((n,i)=>Number.isFinite(n) && n>=ranges[i][0] && n<=ranges[i][1])
  function read(){
    try {
      return JSON.parse(localStorage.getItem(key)||"[]").filter(t=>typeof t?.name==="string" &&
        t.data?.format==="AnimalSynth1" && valid(t.data.params) && valid(t.data.other) &&
        ["A","B"].includes(t.data.side) && Number.isInteger(t.data.balance) &&
        t.data.balance>=0 && t.data.balance<=100 && typeof t.data.mix==="boolean")
    } catch { return [] }
  }
  function synthesize(data){
    if(!engines[0]) petSamples(data.params[0])
    const engine=engines[0]
    function generate(params){
      const n=(data.v3?engine.generateV3:engine.generate)(...params)
      if(!n) throw Error()
      return new Float32Array(engine.memory.buffer,engine.buffer(),n).slice()
    }
    const x=generate(data.params)
    if(!data.mix)return x
    const y=generate(data.other), r=data.side==="A"?data.balance/100:1-data.balance/100
    return Float32Array.from({length:Math.max(x.length,y.length)},(_,i)=>(x[i]||0)*(1-r)+(y[i]||0)*r)
  }
  let player=null
  function silence(){
    if(!player)return
    player.pause()
    URL.revokeObjectURL(player.src)
    player=null
    root.querySelectorAll("[aria-pressed=true]").forEach(b=>b.setAttribute("aria-pressed","false"))
  }
  function playCustom(tone,btn){
    const same=btn.getAttribute("aria-pressed")==="true"
    silence()
    halt()
    if(same)return
    function failed(){
      silence()
      $("#boardStatus").textContent=tr("failed")
    }
    try {
      const volume=deviceVolume?1:level.valueAsNumber/100
      if(!volume){$("#boardStatus").textContent=tr("muted");return}
      const samples=synthesize(tone.data)
      const sound=new Audio(URL.createObjectURL(wav(samples.map(x=>x*volume),2)))
      player=sound
      btn.setAttribute("aria-pressed","true")
      sound.onended=()=>{if(player===sound)silence()}
      sound.play().catch(()=>{if(player===sound)failed()})
    } catch {failed()}
  }
  function update(){
    silence()
    const items=read()
    root.replaceChildren()
    if(!items.length)return
    const title=document.createElement("strong")
    title.textContent=label("自訂音色 · 僅此裝置|Custom tones · This device|自作音色 · この端末のみ|내 음색 · 이 기기만|自定义音色 · 仅此设备|Mis sonidos · Local|Mes sons · Cet appareil|Eigene Klänge · Lokal|Meus sons · Local|Suara saya · Lokal|Âm riêng · Trên máy|เสียงของฉัน · อุปกรณ์นี้")
    root.append(title)
    for(const tone of items){
      const row=document.createElement("div")
      const listen=document.createElement("button")
      listen.textContent="▶ "+tone.name
      listen.setAttribute("aria-pressed","false")
      listen.onclick=()=>playCustom(tone,listen)
      const edit=document.createElement("a")
      edit.textContent=tr("edit")
      edit.href="synth.html?v=animalvoice-1&lang="+locale+"#preset="+encodeURIComponent(JSON.stringify(tone.data))
      const remove=document.createElement("button")
      const message=label("刪除|Delete|削除|삭제|删除|Eliminar|Supprimer|Löschen|Excluir|Hapus|Xóa|ลบ")+" "+tone.name
      remove.setAttribute("aria-label",message)
      remove.textContent="×"
      remove.classList.add("removeItem")
      remove.onclick=()=>{
        if(!confirm(message+"?"))return
        try {
          localStorage.setItem(key,JSON.stringify(read().filter(item=>JSON.stringify(item)!==JSON.stringify(tone))))
          update()
        } catch {$("#boardStatus").textContent=tr("invalid")}
      }
      row.append(listen,edit,remove)
      root.append(row)
    }
  }
  dialog.addEventListener("click",e=>{if(!root.contains(e.target))silence()},true)
  dialog.addEventListener("close",silence)
  new MutationObserver(()=>dialog.open?update():silence()).observe(dialog,{attributes:true,attributeFilter:["open"]})
  new MutationObserver(()=>{if(dialog.open)update()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})
  window.addEventListener("storage",e=>{if(dialog.open && e.key===key)update()})
  window.addEventListener("pagehide",silence)
  document.addEventListener("visibilitychange",()=>{if(document.hidden)silence()})
  if(dialog.open)update()
})()
