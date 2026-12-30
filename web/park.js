// The forest and games reuse the existing buffers at their original sample rate.
(()=>{
  const names=Object.keys(categories);
  const labels={
    day:"白天|Day|昼|낮|白天|Día|Jour|Tag|Dia|Siang|Ngày|กลางวัน",
    night:"夜晚|Night|夜|밤|夜晚|Noche|Nuit|Nacht|Noite|Malam|Đêm|กลางคืน",
    rain:"下雨|Rain|雨|비|下雨|Lluvia|Pluie|Regen|Chuva|Hujan|Mưa|ฝน",
    wander:"自由漫遊|Roam|お散歩|산책|自由漫游|Paseo|Balade|Streifzug|Passeio|Jelajah|Dạo chơi|เดินเล่น",
    listen:"點動物聽叫聲，遠近與左右會改變音場。|Tap an animal. Distance and direction shape its sound.|動物をタップ。距離と方向で聞こえ方が変わるよ。|동물을 눌러 보세요. 거리와 방향에 따라 소리가 달라져요.|点动物听叫声，远近与左右会改变声场。|Toca un animal. Cambian la distancia y la dirección del sonido.|Touchez un animal. Le son dépend de sa position.|Tippe auf ein Tier. Die Position bestimmt den Klang.|Toque num animal. O som depende da posição.|Ketuk hewan. Posisi menentukan arah dan volume suara.|Chạm con vật. Âm thanh thay đổi theo vị trí.|แตะสัตว์เพื่อฟังเสียงตามระยะและทิศทาง",
    pair:"找出相同的兩個聲音|Match two identical calls|同じ声を探そう|같은 소리 찾기|找出相同的两个声音|Encuentra sonidos iguales|Retrouvez les cris identiques|Gleiche Laute finden|Combine sons iguais|Cari suara yang sama|Tìm hai âm giống nhau|จับคู่เสียงที่เหมือนกัน",
    stamp:"點選動物，聽一個未收集的聲音|Tap an animal to hear a new call|動物をタップして未収集の声を聴く|동물을 눌러 새 소리 듣기|点动物听未收集的声音|Toca un animal para oír un sonido nuevo|Touchez un animal pour découvrir un cri|Tippe auf ein Tier für einen neuen Laut|Toque para ouvir um novo som|Ketuk untuk mendengar suara baru|Chạm để nghe âm mới|แตะสัตว์เพื่อฟังเสียงใหม่"
  };
  const word=k=>labels[k].split("|")[languages.indexOf(locale)];
  function panel(id,inside){
    const d=document.createElement("dialog");
    d.className="wild";
    d.id=id;
    d.setAttribute("aria-labelledby",id+"Title");
    d.innerHTML='<div class="quizHead"><h2 id="'+id+'Title"></h2><button id="'+id+'Close">×</button></div>'+inside;
    d.querySelector("button").onclick=()=>d.close();
    document.body.append(d);
    $("#"+id+"Open").onclick=()=>{
      halt();silence();d.showModal();d.scrollTop=0;
      if(id==="park")populate();
      if(id==="memory")deal();
      translate();
    };
    d.onclose=cleanup;
    return d;
  }
  const park=panel("park",'<div class="parkOptions"><select id="biome"></select><label>⏱ <select id="roamTime"><option value="1">1:00</option><option value="5">5:00</option><option value="15">15:00</option><option value="30">30:00</option></select></label><label>🍃 <input type="range" id="climate" value="35" min="0" max="100"></label></div><div id="animalPicks" hidden></div><div class="wildBar"><button id="sky"></button><button id="rain"></button><button id="wander"></button><button id="swap"></button></div><div id="grove"><i class="sun"></i><i class="mist"></i><div class="trees"></div><div id="residents"></div><button id="parkTreasure" hidden>🥚</button><strong id="timeLeft"></strong></div><p id="parkHint" role="status"></p>');
  const passport=panel("passport",'<p id="passportHint"></p><output id="scoreStamps"></output><progress max="600"></progress><div id="stamps"></div>');
  const memory=panel("memory",'<p id="memoryHint"></p><div id="tiles"></div><div class="wildBar"><output id="pairs"></output><button id="deal"></button></div>');
  const art=k=>'<i>'+animalArt(names.indexOf(k))+'</i>';
  const key="voice.stamps.1";
  const load=()=>{try{return JSON.parse(localStorage.getItem(key)||"[]").filter(id=>petIndex.has(id))}catch{return []}};
  const heard=new Set(load());
  function stamp(id){
    if(heard.has(id))return;
    heard.add(id);
    load().forEach(x=>heard.add(x));
    try{localStorage.setItem(key,JSON.stringify([...heard]))}catch{}
    if(passport.open)drawStamps();
  }
  document.addEventListener("voiceplayed",e=>stamp(e.detail));
  function drawStamps(){
    $("#passportHint").textContent=word("stamp");
    $("#scoreStamps").textContent="★ "+heard.size+" / 600  ·  "+[12,60,120,300,600].map((n,i)=>heard.size>=n?["🌱","🌼","🌳","🏅","🏆"][i]:"○").join(" ");
    passport.querySelector("progress").value=heard.size;
    names.forEach((k,i)=>{
      const count=[...heard].filter(id=>id.startsWith(k)).length;
      let b=$("#stamps").children[i];
      if(!b){
        b=document.createElement("button");
        b.innerHTML=art(k)+"<b></b><small></small>";
        b.onclick=()=>{
          const id=calls.find(([id])=>id.startsWith(k)&&!heard.has(id))?.[0]||k+"01";
          sound(id,b);
        };
        $("#stamps").append(b);
      }
      b.querySelector("b").textContent=animalName(k);
      b.querySelector("small").textContent=(count===50?"🏆 ":"")+count+"/50";
    });
  }
  let sessionId=0,roaming,limit,flip,phase=0;
  async function sound(id,b,pan=0,distance=1){
    if(!level.valueAsNumber&&!deviceVolume)return false;
    const ticket=++sessionId;
    try{
      if(!context||context.state==="closed"){
        context=new (window.AudioContext||window.webkitAudioContext)();buffers.clear();
      }
      if(context.state!=="running")await context.resume();
      if(ticket!==sessionId||document.hidden||!b.closest("dialog")?.open)return false;
      const volume=.6*distance*(deviceVolume?.5:level.valueAsNumber/100);
      let raw;
      if(!petIndex.has(id)){
        raw=await window.voiceWild.samples(id.slice(0,-2),Number(id.slice(-2)));
        if(ticket!==sessionId||!park.open||document.hidden)return false;
      }
      silence();
      const panner=context.createStereoPanner();
      panner.pan.value=pan;
      panner.connect(context.destination);
      let src;
      if(raw){
        src=context.createBufferSource();
        src.buffer=context.createBuffer(1,raw.length,window.voiceWild.rate);
        src.buffer.copyToChannel(raw,0);
        const gain=context.createGain();
        gain.gain.value=volume;
        src.connect(gain).connect(panner);
        voices.add(src);src.onended=()=>{voices.delete(src);gain.disconnect()};src.start();
      }else src=trigger(id,1,panner,volume);
      b.classList.add("calling");
      src.addEventListener("ended",()=>{panner.disconnect();b.classList.remove("calling")});
      if(!raw)stamp(id);
      return true;
    }catch{b.closest("dialog")?.querySelector("p").replaceChildren(tr("無法播放"));return false}
  }
  function cleanup(){
    sessionId++;silence();halt();stopRoam();
    clearTimeout(flip);
    if(memory.open && first){deal()}
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&document.querySelector(".wild[open]"))cleanup()});
  const grove=$("#grove");
  for(let i=0;i<20;i++){
    const tree=document.createElement("i");
    tree.style.cssText='left:'+((i*37)%103-4)+'%;height:'+(24+(i*13)%30)+'%;';
    $(".trees").append(tree);
  }
  const scenes=[
    ["🌳", "forest", "bird rabbit hedgehog owl fox frog chick java"],
    ["🌾", "farm", "sheep cow horse rooster pig chick duck goose"],
    ["🏠", "home", "cat dog guinea rabbit hamster parrot java"],
    ["🌙", "moon", "owl fox hedgehog rabbit frog bird"],
    ["💧", "pond", "duck frog goose bird capy rabbit"],
    ["🌴", "jungle", "parrot monkey capy bird frog java"],
    ["🌅", "grass", "elephant lion monkey bird frog rabbit"],
    ["❄️", "snow", "fox owl rabbit dog goose bird"],
    ["🎨", "custom", ""]
  ];
  Object.assign(labels,{
    home:"寵物之家|Pet house|ペットの家|반려동물 집|宠物之家|Mascotas|Maison|Tierhaus|Casa|Rumah|Thú cưng|บ้านสัตว์",
    moon:"夜林|Night woods|夜の森|밤 숲|夜林|Bosque nocturno|Bois de nuit|Nachtwald|Mata à noite|Hutan malam|Rừng đêm|ป่ากลางคืน",
    pond:"雨池|Rain pond|雨の池|연못|雨池|Estanque|Étang|Regenteich|Lagoa|Kolam|Ao mưa|บ่อน้ำ",
    jungle:"叢林|Jungle|密林|정글|丛林|Selva|Jungle|Dschungel|Selva|Rimba|Rừng rậm|ป่าดงดิบ",
    grass:"草原|Savanna|草原|초원|草原|Sabana|Savane|Savanne|Savana|Sabana|Đồng cỏ|ทุ่งหญ้า",
    snow:"雪地|Snow|雪原|설원|雪地|Nieve|Neige|Schnee|Neve|Salju|Tuyết|หิมะ",
    custom:"自訂|Custom|自由設定|직접 설정|自定义|Personalizar|Sur mesure|Eigene|Personalizar|Kustom|Tùy chọn|กำหนดเอง",
    timer:"漫遊時間|Roam timer|散歩タイマー|산책 시간|漫游时间|Duración|Durée|Dauer|Duração|Durasi|Thời gian|เวลา",
    ambience:"環境音量|Ambience|環境音|환경음|环境音量|Ambiente|Ambiance|Umgebung|Ambiente|Suasana|Âm nền|เสียงรอบตัว"
  });
  const terrain=$("#biome"),timer=$("#roamTime"),mix=$("#climate"),picks=$("#animalPicks");
  scenes.forEach(([icon,s])=>terrain.add(new Option(icon,s)));
  const fullName=k=>names.includes(k)?animalName(k):window.voiceWild.name(k);
  function pool(){
    return names.concat(window.voiceWild?.keys||[]);
  }
  function animalPicker(){
    const choices=pool();
    picks.hidden=terrain.value!=="custom";
    if(picks.hidden)return;
    if(!picks.childElementCount){
      names.slice(0,6).forEach((k,i)=>{
        const s=document.createElement("select");
        choices.forEach(n=>s.add(new Option(fullName(n),n)));
        s.value=k;
        s.onchange=populate;picks.append(s);
      });
    }
    Array.from(picks.children).forEach((s,i)=>{
      s.setAttribute("aria-label",word("custom")+" "+(i+1));
      Array.from(s.options).forEach(o=>o.text=fullName(o.value));
    });
  }
  let finishAt,clock,breeze,air;
  function updateClock(){
    const seconds=Math.max(0,Math.ceil((finishAt-Date.now())/1000));
    $("#timeLeft").textContent=roaming?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):"";
  }
  function hush(){
    if(breeze){breeze.stop();breeze.disconnect();air.disconnect();breeze=air=null}
  }
  function atmosphere(){
    hush();
    if(!roaming||!context||!mix.valueAsNumber||document.hidden)return;
    const wet=grove.classList.contains("rain")&&terrain.value!=="snow";
    const noise=context.createBuffer(1,context.sampleRate*4,context.sampleRate);
    const a=noise.getChannelData(0);
    let low=0;
    for(let j=0;j<a.length;j++){
      low=low*.983+.07*(Math.random()-.5);
      a[j]=(wet?(Math.random()-.5)*.22:0)+low*(.69-.31*Math.cos(2*Math.PI*j/a.length));
    }
    breeze=context.createBufferSource();air=context.createGain();
    breeze.buffer=noise;breeze.loop=true;
    air.gain.value=.3*(deviceVolume?.5:level.valueAsNumber/100)*mix.valueAsNumber/100;
    breeze.connect(air).connect(context.destination);breeze.start();
  }
  mix.oninput=()=>{
    if(air)air.gain.value=.3*(deviceVolume?.5:level.valueAsNumber/100)*mix.valueAsNumber/100;
    else atmosphere();
  };
  timer.onchange=()=>{if(roaming)countdown()};
  function countdown(){
    clearTimeout(limit);clearInterval(clock);
    const ms=Number(timer.value)*60000;
    finishAt=Date.now()+ms;clock=setInterval(updateClock,1000);updateClock();
    limit=setTimeout(cleanup,ms);
  }
  terrain.onchange=()=>{
    grove.dataset.scene=terrain.value;
    grove.classList.toggle("night",terrain.value==="moon");
    grove.classList.toggle("rain",["pond","snow"].includes(terrain.value));
    populate();atmosphere();
  };
  const treasure=$("#parkTreasure");
  treasure.onclick=()=>{
    treasure.hidden=true;
    $("#residents").children[Math.floor(Math.random()*6)].click();
    $("#parkHint").prepend("🥚✨ ");
  };

  function populate(){
    animalPicker();
    const allowed=scenes[terrain.selectedIndex][2].split(" ").filter(k=>pool().includes(k));
    const order=terrain.value==="custom"?Array.from(picks.children,s=>s.value):
      shuffle(allowed).concat(shuffle(names.filter(n=>!allowed.includes(n)))).slice(0,6);
    treasure.hidden=Math.random()>.25;
    treasure.setAttribute("aria-label","🥚 "+gameText("hear"));
    $("#residents").replaceChildren(...order.map((k,i)=>{
      const b=document.createElement("button");
      b.dataset.key=k;
      b.innerHTML=(names.includes(k)?art(k):'<i class="wildIcon">'+wildPortrait(k)+'</i>')+"<small></small>";
      b.onclick=()=>{
        const rect=b.getBoundingClientRect(),box=grove.getBoundingClientRect();
        const x=(rect.left+rect.width/2-box.left)/box.width;
        const y=(rect.top+rect.height/2-box.top)/box.height;
        const id=k+String(curated[k]?.[Math.floor(Math.random()*10)]||1+Math.floor(Math.random()*50)).padStart(2,"0");
        sound(id,b,x*2-1,.26+y*.8);
        $("#parkHint").textContent="♫ "+fullName(k)+" · "+(petIndex.has(id)?callNames[locale][Math.floor(petIndex.get(id)/5)]:id.slice(-2));
      };
      return b;
    }));
    move();weather();
  }
  function move(){
    const slots=shuffle([0,1,2,3,4,5]);
    Array.from($("#residents").children).forEach((b,i)=>{
      const row=Math.floor(slots[i]/3);
      b.style.left=(slots[i]%3*32+2+Math.random()*4)+"%";
      b.style.top=(row*35+21+Math.random()*6)+"%";
      b.style.zIndex=row+1;
      b.style.width=(row?29:23)+"%";
    });
  }
  function weather(){
    terrain.setAttribute("aria-label",hubName("park"));
    mix.setAttribute("aria-label",word("ambience"));timer.setAttribute("aria-label",word("timer"));
    scenes.forEach(([icon,k],i)=>terrain.options[i].text=icon+" "+(i<2?gameText(k):word(k)));
    animalPicker();
    $("#sky").textContent=grove.classList.contains("night")?"🌙 "+word("night"):"☀ "+word("day");
    $("#rain").textContent=terrain.value==="snow"?"❄ "+word("snow"):"🌧 "+word("rain");
    $("#rain").setAttribute("aria-pressed",grove.classList.contains("rain"));
    $("#swap").textContent="↻ "+activityLabel("change");
    $("#wander").textContent=roaming?tr("stop"):"▶ "+word("wander");
    $("#parkHint").textContent=word("listen");
    for(const b of $("#residents").children)b.lastChild.textContent=fullName(b.dataset.key);
  }
  $("#sky").onclick=()=>{grove.classList.toggle("night");weather()};
  $("#rain").onclick=()=>{grove.classList.toggle("rain");weather();atmosphere()};
  $("#swap").onclick=populate;
  function stopRoam(){
    clearInterval(roaming);clearTimeout(limit);roaming=null;phase=0;clearInterval(clock);updateClock();hush();
    if(park.open)weather();
  }
  $("#wander").onclick=()=>{
    if(roaming){cleanup();return}
    if(!deviceVolume&&!level.valueAsNumber)return;
    const visit=()=>{
      if(phase && phase%4===0){grove.classList.toggle("night");populate()}
      else if(phase)move();
      $("#residents").children[Math.floor(Math.random()*6)].click();
      phase++;
    };
    visit();roaming=setInterval(visit,4200);countdown();atmosphere();weather();
  };

  let first,matched,turns,locked,hand=0;
  function tally(){
    $("#pairs").textContent=(matched===6?"🏆 ":"")+"✓ "+matched+"/6 · ↻ "+turns;
  }
  function deal(){
    sessionId++;hand++;clearTimeout(flip);silence();
    first=null;matched=turns=0;locked=false;tally();
    const keys=shuffle(names).slice(0,6);
    $("#tiles").replaceChildren(...shuffle([...keys,...keys]).map((k,i)=>{
      const b=document.createElement("button");
      b.textContent="♫ "+(i+1);b.dataset.key=k;
      b.onclick=async()=>{
        if(locked||first===b||b.disabled)return;
        locked=true;
        const round=hand;
        if(!await sound(k+String(curated[k][0]).padStart(2,"0"),b)){
          if(hand===round)locked=false;
          return;
        }
        if(round!==hand)return;
        b.classList.add("up");
        if(!first){first=b;locked=false;return}
        turns++;
        if(first.dataset.key===k){
          matched++;
          for(const card of [b,first]){
            card.innerHTML=art(k)+"<small></small>";
            card.lastChild.textContent=animalName(k);card.disabled=true;
          }
          first=null;locked=false;
        }else{
          flip=setTimeout(()=>{first.classList.remove("up");b.classList.remove("up");first=null;locked=false},850);
        }
        tally();
      };
      return b;
    }));
  }
  $("#deal").onclick=deal;
  function translate(){
    for(const d of [memory,park,passport]){
      d.querySelector("h2").textContent=hubName(d.id);
      d.querySelector("button").setAttribute("aria-label",gameText("close"));
    }
    if(park.open)weather();
    if(passport.open)drawStamps();
    if(memory.open){
      $("#memoryHint").textContent=word("pair");
      $("#deal").textContent=gameText("again");
      for(const b of $("#tiles button")?.parentElement.children||[])if(b.disabled)b.lastChild.textContent=animalName(b.dataset.key);
    }
  }
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
