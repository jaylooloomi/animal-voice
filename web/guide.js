// Listening prompts for synthetic examples. Each row compares two sounds
// heard in a possible setting, without assigning a meaning to a call.
(() => {
  const notes = {
    cat: [
      '窗邊休息時，聽聽呼嚕的節拍，再比較迎接人時的上揚喵聲。',
      'Compare a steady purr by the window with a rising meow at the door.',
      '窓辺でくつろぐ時のゴロゴロと、玄関で迎える時の上がる声を比べよう。',
      '창가에서 쉬는 골골송과 문 앞에서 반기는 높은 야옹 소리를 비교해 보세요.',
      '窗边休息时，听听呼噜的节拍，再比较迎接人时的上扬猫叫。',
      'Compara el ronroneo junto a la ventana con el maullido ascendente al saludar.',
      'Compare le ronron près de la fenêtre au miaulement montant à la porte.',
      'Vergleiche das Schnurren am Fenster mit dem ansteigenden Miauen an der Tür.',
      'Compare o ronronar na janela com o miado ascendente na chegada de alguém.',
      'Bandingkan dengkur di jendela dengan nada mengeong yang naik saat menyapa.',
      'So sánh tiếng rừ rừ bên cửa sổ với tiếng meo lên giọng khi chào đón.',
      'ลองเทียบเสียงครางริมหน้าต่างกับเสียงเหมียวที่สูงขึ้นตอนทักทาย'
    ],
    bird: [
      '想像清晨的樹林，比較獨立哨音和成串的碎鳴。這組沒有指定鳥種。',
      'Picture a dawn chorus. Compare single whistles with clusters of notes. No specific species is modeled.',
      '朝の森で、一声の笛音と細かな連鳴を聴き比べよう。特定の種は想定していません。',
      '새벽 숲에서 단일 휘파람과 짧은 연속음을 비교해 보세요. 특정 종의 소리는 아니에요.',
      '想象清晨的树林，比较独立哨音和成串的碎鸣。这组没有指定鸟种。',
      'Al amanecer, compara silbidos sueltos y trinos. No representan una especie concreta.',
      'À l’aube, compare sifflements isolés et séries de notes. Aucune espèce précise.',
      'Vergleiche im Morgenchor Pfiffe mit kurzen Tonfolgen. Keine bestimmte Vogelart.',
      'Ao amanhecer, compare assobios isolados e sequências de notas. Sem espécie definida.',
      'Saat fajar, bandingkan siulan tunggal dan kicau beruntun. Tanpa spesies tertentu.',
      'Lúc bình minh, so sánh tiếng huýt đơn và chuỗi âm ngắn. Không mô phỏng loài cụ thể.',
      'ยามเช้าลองเทียบเสียงผิวปากเดี่ยวกับเสียงรัว ไม่ได้เจาะจงชนิดนก'
    ],
    dog: [
      '想像門外傳來腳步聲，聽單聲吠叫和連吠之間的停頓。',
      'Imagine footsteps outside. Listen for the pauses between single and repeated barks.',
      '外の足音を想像して、一声と連続した吠え声の間を聴こう。',
      '밖에서 발소리가 날 때 한 번 짖는 소리와 연달아 짖는 소리의 간격을 들어 보세요.',
      '想象门外传来脚步声，听单声吠叫和连吠之间的停顿。',
      'Imagina pasos fuera. Escucha las pausas entre ladridos sueltos y repetidos.',
      'Imagine des pas dehors. Écoute les pauses entre aboiements isolés et répétés.',
      'Stell dir Schritte vor der Tür vor. Achte auf die Pausen beim Bellen.',
      'Imagine passos lá fora. Ouça as pausas entre latidos isolados e repetidos.',
      'Bayangkan langkah di luar. Dengarkan jeda antara gonggongan tunggal dan berulang.',
      'Hình dung có bước chân bên ngoài. Nghe khoảng nghỉ giữa các tiếng sủa.',
      'ลองนึกถึงเสียงฝีเท้านอกบ้าน ฟังช่วงเว้นระหว่างเสียงเห่าครั้งเดียวกับเห่าซ้ำ'
    ],
    java: [
      '想像兩隻白文鳥在枝頭對唱，試著分辨單啾和雙啾。',
      'Imagine two Java sparrows trading calls on a branch. Can you pick out single and double chirps?',
      '枝の上で呼び交わす白文鳥。一声と二声を聴き分けよう。',
      '나뭇가지에서 서로 부르는 백문조의 한 번과 두 번 지저귀는 소리를 구별해 보세요.',
      '想象两只白文鸟在枝头对唱，试着分辨单啾和双啾。',
      'Imagina dos gorriones de Java en una rama. Distingue los píos simples y dobles.',
      'Deux paddas se répondent sur une branche. Distingue les cris simples et doubles.',
      'Zwei Reisfinken rufen auf einem Ast. Hörst du einzelne und doppelte Töne?',
      'Dois calafates chamam no galho. Distinga pios simples e duplos.',
      'Bayangkan dua gelatik jawa di dahan. Bedakan cicitan tunggal dan ganda.',
      'Hai chú chim di Java gọi nhau trên cành. Hãy phân biệt âm đơn và âm đôi.',
      'ลองฟังนกกระจอกชวาสองตัวร้องโต้กันบนกิ่งไม้ แยกเสียงร้องเดี่ยวกับเสียงคู่'
    ],
    capy: [
      '想像水邊成群的水豚，比較輕柔哨音和短促吠聲。',
      'Picture a group at the water’s edge. Compare soft whistles with short barks.',
      '水辺の群れを想像し、柔らかな笛音と短い吠え声を比べよう。',
      '물가에 모인 무리를 떠올리며 부드러운 휘파람과 짧게 짖는 소리를 비교해 보세요.',
      '想象水边成群的水豚，比较轻柔哨音和短促吠声。',
      'En grupo junto al agua, compara silbidos suaves y ladridos cortos.',
      'Au bord de l’eau, compare les sifflements doux et les aboiements brefs du groupe.',
      'Am Ufer ruft die Gruppe. Vergleiche leises Pfeifen und kurzes Bellen.',
      'Na margem do rio, compare os assobios suaves e os latidos curtos do grupo.',
      'Bayangkan kawanan di tepi air. Bandingkan siulan lembut dan gonggongan singkat.',
      'Hình dung cả đàn bên bờ nước. So sánh tiếng huýt nhẹ với tiếng sủa ngắn.',
      'ลองนึกถึงฝูงริมสระ เทียบเสียงผิวปากเบา ๆ กับเสียงเห่าสั้น ๆ'
    ],
    parrot: [
      '在鳥舍裡，比較虎皮鸚鵡的碎語和玄鳳鸚鵡綿長的哨音。',
      'In an aviary, compare budgie chatter with the longer whistles of a cockatiel.',
      '鳥舎でセキセイインコのおしゃべりとオカメインコの長い笛音を比べよう。',
      '새장에서 사랑앵무의 재잘거림과 왕관앵무의 긴 휘파람을 비교해 보세요.',
      '在鸟舍里，比较虎皮鹦鹉的碎语和玄凤鹦鹉绵长的哨音。',
      'En el aviario, compara el parloteo del periquito y los largos silbidos de la ninfa.',
      'En volière, compare le babillage de la perruche et le long sifflement de la calopsitte.',
      'Vergleiche in der Voliere das Plaudern des Wellensittichs und die langen Pfiffe des Nymphensittichs.',
      'No viveiro, compare a tagarelice do periquito e os assobios longos da calopsita.',
      'Di kandang burung, bandingkan ocehan parkit dan siulan panjang falk.',
      'Trong lồng chim, so sánh tiếng ríu rít của yến phụng và tiếng huýt dài của vẹt mào Úc.',
      'ในกรงนกใหญ่ เทียบเสียงเจื้อยแจ้วของหงส์หยกกับเสียงผิวปากยาวของค็อกคาเทล'
    ],
    guinea: [
      '想像打開蔬菜袋時的聲音，分辨天竺鼠的長咻聲和低咕嚕。',
      'Imagine a bag of greens rustling. Compare a long wheek with a low rumble.',
      '野菜の袋が鳴る時を想像して、長い鳴き声と低いゴロゴロを比べよう。',
      '채소 봉지가 바스락거릴 때 길게 우는 소리와 낮게 울리는 소리를 비교해 보세요.',
      '想象打开蔬菜袋时的声音，分辨豚鼠的长哨声和低咕噜。',
      'Imagina una bolsa de verduras. Compara el chillido largo con el gruñido grave.',
      'Un sac de légumes bruisse. Compare le long cri aigu au grondement grave.',
      'Eine Gemüsetüte raschelt. Vergleiche langes Quieken und tiefes Brummen.',
      'Imagine o som de uma sacola de verduras. Compare o guincho longo e o ronco grave.',
      'Bayangkan gemerisik kantong sayur. Bandingkan pekikan panjang dan gemuruh rendah.',
      'Hình dung túi rau sột soạt. So sánh tiếng rít dài và tiếng gừ trầm.',
      'ลองนึกถึงเสียงถุงผักกรอบแกรบ เทียบเสียงร้องยาวกับเสียงครางต่ำ'
    ],
    rabbit: [
      '想像兔子靠近草堆，聽鼻息和輕輕磨牙的質感差異。',
      'Imagine a rabbit near the hay. Compare a soft sniff with the texture of teeth rubbing.',
      '干し草に近づくウサギの鼻息と、軽い歯ぎしりの音を比べよう。',
      '건초에 다가온 토끼의 코로 숨 쉬는 소리와 이를 살짝 가는 소리를 비교해 보세요.',
      '想象兔子靠近草堆，听鼻息和轻轻磨牙的质感差异。',
      'Junto al heno, compara el olfateo con el suave roce de los dientes.',
      'Près du foin, compare les reniflements au léger frottement des dents.',
      'Vergleiche am Heu das Schnuppern mit dem leisen Reiben der Zähne.',
      'Perto do feno, compare o farejar com o leve roçar dos dentes.',
      'Di dekat jerami, bandingkan suara mengendus dengan gesekan gigi pelan.',
      'Bên đống cỏ khô, so sánh tiếng hít nhẹ và tiếng nghiến răng khẽ.',
      'ใกล้กองหญ้าแห้ง ลองเทียบเสียงสูดจมูกกับเสียงฟันเสียดสีกันเบา ๆ'
    ],
    hamster: [
      '想像傍晚的墊材窸窣作響，聽單聲短吱和連續三聲的節奏。',
      'Picture bedding rustling at dusk. Compare one short squeak with a three-beat pattern.',
      '夕暮れの床材の音を想像し、短い一声と三連のリズムを比べよう。',
      '해 질 녘 바닥재가 바스락거릴 때 짧은 한 번의 소리와 세 번 연속 소리를 비교해 보세요.',
      '想象傍晚的垫材窸窣作响，听单声短吱和连续三声的节奏。',
      'Al atardecer, entre la viruta, compara un chillido breve con una serie de tres.',
      'À la tombée du jour, compare un petit couinement à une série de trois dans la litière.',
      'Abends raschelt die Streu. Vergleiche ein kurzes Quieken und eine Dreierfolge.',
      'Ao anoitecer, compare um guincho curto com uma sequência de três na forração.',
      'Saat senja, bayangkan alas kandang berdesir. Bandingkan satu cicitan dengan tiga.',
      'Lúc chạng vạng, lớp lót sột soạt. So sánh một tiếng chít với ba tiếng liên tiếp.',
      'ยามเย็นเมื่อวัสดุรองพื้นขยับ ลองเทียบเสียงจี๊ดสั้น ๆ กับเสียงสามครั้งติดกัน'
    ],
    duck: [
      '池塘裡的鴨群游過，數數連續的嘎聲，再找出幼鴨的細鳴。',
      'As a flock swims past, count the quacks and pick out the duckling’s peep.',
      '池を泳ぐ群れの声を数え、ひなの細い声を探そう。',
      '연못을 지나가는 무리의 꽥꽥 소리를 세고 새끼 오리의 가는 소리를 찾아보세요.',
      '池塘里的鸭群游过，数数连续的嘎声，再找出幼鸭的细鸣。',
      'Al pasar la bandada por el estanque, cuenta los graznidos y busca el pío del patito.',
      'Sur l’étang, compte les coins-coins et repère le petit cri du caneton.',
      'Zähle das Quaken auf dem Teich und finde das Piepsen des Kükens.',
      'No lago, conte os grasnidos e identifique o piado do patinho.',
      'Di kolam, hitung suara kwek dan cari suara anak bebek.',
      'Trên ao, đếm tiếng quạc và tìm tiếng kêu của vịt con.',
      'ในสระ ลองนับเสียงก๊าบแล้วหาเสียงร้องเล็ก ๆ ของลูกเป็ด'
    ],
    chick: [
      '想像小雞跟著母雞走，聽啾聲尾音往上或往下。',
      'Imagine chicks following a hen. Which peeps end higher, and which end lower?',
      '親鳥を追うひなの声。語尾が上がる音と下がる音を探そう。',
      '어미를 따라가는 병아리의 끝소리가 올라가는지 내려가는지 들어 보세요.',
      '想象小鸡跟着母鸡走，听啾声尾音往上或往下。',
      'Los pollitos siguen a la gallina. ¿Qué píos terminan más altos o más bajos?',
      'Les poussins suivent la poule. Quels pépiements montent ou descendent à la fin ?',
      'Küken folgen der Henne. Welche Pieptöne steigen oder fallen am Ende?',
      'Os pintinhos seguem a galinha. Quais pios sobem ou descem no final?',
      'Saat anak ayam mengikuti induknya, dengarkan nada akhir yang naik atau turun.',
      'Gà con theo mẹ. Tiếng chiếp nào lên giọng, tiếng nào xuống giọng ở cuối?',
      'ลูกไก่เดินตามแม่ไก่ ลองฟังว่าเสียงไหนลงท้ายสูงหรือต่ำ'
    ],
    hedgehog: [
      '想像刺蝟鑽進落葉間，聽連續吸鼻和短促噴氣的差別。',
      'Picture a hedgehog in fallen leaves. Compare repeated sniffs with a short puff.',
      '落ち葉に潜るハリネズミ。連続する鼻息と短く吐く息を比べよう。',
      '낙엽 속 고슴도치의 연속해서 킁킁대는 소리와 짧게 내쉬는 소리를 비교해 보세요.',
      '想象刺猬钻进落叶间，听连续吸鼻和短促喷气的差别。',
      'Entre las hojas caídas, compara los olfateos seguidos con un soplido corto.',
      'Dans les feuilles mortes, compare les reniflements répétés à un souffle bref.',
      'Im Laub schnuppert ein Igel. Vergleiche mehrmaliges Schnüffeln und kurzes Schnauben.',
      'Nas folhas secas, compare as fungadas repetidas com um sopro curto.',
      'Di dedaunan gugur, bandingkan endusan berulang dan embusan pendek.',
      'Trong đám lá rụng, so sánh tiếng hít liên tiếp và tiếng phì ngắn.',
      'ในกองใบไม้ ลองเทียบเสียงสูดจมูกซ้ำ ๆ กับเสียงพ่นลมสั้น ๆ'
    ]
  };

  // A reference animal for each voice family. Approximate adult masses (kg)
  // and example locations follow ADW, rather than implying the preset
  // represents a recording at that location. Blank fields indicate no data.
  const profiles = {
    cat:['Felis catus','4.1–5.4',5.4,'🏡 🌙','45–64000'],
    dog:['Canis lupus familiaris','<1–70',70,'🏡 🐾','67–45000'],
    bird:['Aves','','','🌳 🪺'],
    java:['Padda oryzivora','','','🌾 🌱','',110,-7],
    capy:['Hydrochoerus hydrochaeris','35–66',66,'🌊 🌿','',-56,-17],
    parrot:['Melopsittacus undulatus','0.03',.03,'🌾 🌱','200–8500',135,-25],
    guinea:['Cavia porcellus','0.7–1.1',1.1,'🏡 🌿','54–50000'],
    rabbit:['Oryctolagus cuniculus','1.5–2.5',2.5,'🌾 🌿','360–42000',-5,40],
    hamster:['Mesocricetus auratus','0.10–0.125',.125,'🌾 🌙','',37,36],
    duck:['Anas platyrhynchos','1.082',1.082,'💧 🦆','',-93,48],
    chick:['Gallus gallus','2.58',2.58,'🌳 🌱','125–2000',101,15],
    hedgehog:['Erinaceus europaeus','0.8–1.2',1.2,'🌳 🌙','250–45000',5,50],
    owl:['Bubo virginianus','1.3–1.7',1.7,'🌳 🌙','200–12000',-101,40],
    goose:['Anser anser','2.16–4.56',4.56,'💧 🌿','',15,55],
    rooster:['Gallus gallus','2.58',2.58,'🌳 🌅','125–2000',101,15],
    frog:['Lithobates catesbeianus','≤0.5',.5,'💧 🪲','100–3000',-85,36],
    sheep:['Ovis aries','20–200',200,'🌾 🌿','100–30000'],
    cow:['Bos taurus','147–1363',1363,'🌾 🌿','23–35000'],
    horse:['Equus caballus','227–900',900,'🌾 🌿','55–33500'],
    pig:['Sus scrofa','66–272',272,'🌳 🍄','',14,49],
    fox:['Vulpes vulpes','3–14',14,'🌳 🐁','',-102,52],
    monkey:['Macaca mulatta','4–12',12,'🌳 🍎','',80,24],
    elephant:['Elephas maximus','2000–6000',6000,'🌳 🌿','16–12000',77,12],
    lion:['Panthera leo','126–272',272,'🌾 🥩','',35,-3]
  };
  const vocabulary=[
    '兒童|進階|成體體重參考|分布例點|聽覺範圍約|人類|喉頭|鳴管|比較前兩聲，哪一聲比較長？|參考物種|聲帶振動|氣流振動薄膜',
    'Kids|Explore|Adult mass|Example locality|Approx. hearing|Human|Larynx|Syrinx|Which of the first two calls lasts longer?|Example taxon|Vocal folds vibrate|Air vibrates membranes',
    'こども|くわしく|成体の体重|分布例|可聴域の目安|人間|喉頭|鳴管|最初の二つの声、どちらが長い？|参考分類群|声帯が振動|空気で膜が振動',
    '어린이|자세히|성체 무게|분포 예시|가청 범위 약|사람|후두|명관|첫 두 소리 중 어느 쪽이 더 긴가요?|참고 분류군|성대의 진동|공기에 의한 막의 진동',
    '儿童|进阶|成体体重参考|分布示例|听觉范围约|人类|喉头|鸣管|比较前两声，哪一声更长？|参考物种|声带振动|气流振动薄膜',
    'Infantil|Explorar|Masa adulta|Ejemplo de ubicación|Audición aprox.|Humano|Laringe|Siringe|¿Cuál de los dos primeros sonidos dura más?|Taxón ilustrativo|Vibran las cuerdas vocales|El aire hace vibrar membranas',
    'Enfants|Explorer|Masse adulte|Exemple de lieu|Audition approx.|Humain|Larynx|Syrinx|Lequel des deux premiers sons dure le plus longtemps ?|Exemple de taxon|Les cordes vocales vibrent|L’air fait vibrer les membranes',
    'Kinder|Entdecken|Adultgewicht|Beispielort|Hörbereich ca.|Mensch|Kehlkopf|Syrinx|Welcher der ersten zwei Rufe dauert länger?|Beispieltaxon|Stimmlippen schwingen|Luft bewegt Membranen',
    'Crianças|Explorar|Massa adulta|Exemplo de local|Audição aprox.|Humano|Laringe|Siringe|Qual dos dois primeiros sons dura mais?|Táxon de exemplo|Pregas vocais vibram|O ar faz vibrar membranas',
    'Anak|Jelajah|Massa dewasa|Contoh lokasi|Perkiraan pendengaran|Manusia|Laring|Siring|Dari dua suara pertama, mana yang lebih lama?|Contoh takson|Pita suara bergetar|Udara menggetarkan membran',
    'Trẻ em|Khám phá|Khối lượng trưởng thành|Ví dụ phân bố|Khoảng nghe gần đúng|Người|Thanh quản|Minh quản|Trong hai âm đầu, âm nào dài hơn?|Ví dụ phân loại|Dây thanh rung|Không khí làm rung màng',
    'เด็ก|สำรวจ|น้ำหนักตัวเต็มวัย|ตัวอย่างพื้นที่|ช่วงการได้ยินโดยประมาณ|มนุษย์|กล่องเสียง|ไซรินซ์|เสียงใดยาวกว่ากันในสองเสียงแรก|ตัวอย่างชนิด|สายเสียงสั่น|อากาศทำให้เยื่อสั่น'
  ].map(line=>line.split('|'));
  const text=i=>vocabulary[languages.indexOf(locale)][i];
  const keys=()=>wildMode ? window.voiceWild.keys : Object.keys(categories);
  const label=id=>wildMode ? window.voiceWild.name(id) : animalName(id);
  let wildMode=false, detail=false, pending=0, source;
  function reset(){
    pending++;
    if(source){source.stop(); source=null}
    halt();
    status.textContent='';
  }
  async function hear(id,button){
    const again=button.classList.contains('active');
    reset();
    if(again)return;
    if(!deviceVolume&&!level.valueAsNumber){status.textContent=tr("請調高音量");return}
    const ticket=pending;
    try{
      if(!context||context.state==="closed"){
        context=new (window.AudioContext||window.webkitAudioContext)();
        buffers.clear();
      }
      const [data]=await Promise.all([window.voiceWild.samples(picker.value,+id.slice(-2)),context.resume()]);
      if(ticket!==pending || !guide.open || document.hidden)return;
      const audio=context.createBuffer(1,data.length,48000);
      audio.copyToChannel(data,0);
      const node=context.createGain();
      node.gain.value=deviceVolume?.35:level.valueAsNumber/100;
      source=context.createBufferSource();
      source.buffer=audio;
      source.connect(node).connect(context.destination);
      source.onended=()=>{
        node.disconnect();
        if(ticket!==pending)return;
        source=null;
        button.classList.remove('active');
        button.setAttribute('aria-pressed','false');
      };
      source.start();
      button.classList.add('active');
      button.setAttribute('aria-pressed','true');
      status.textContent=id+' · '+Math.round(data.length/48)+' ms';
      document.dispatchEvent(new CustomEvent('wildplayed',{detail:id}));
    }catch{if(ticket===pending)status.textContent=tr('無法播放')}
  }
  document.addEventListener('visibilitychange',()=>{if(guide.open && document.hidden)reset()});
  function facts(key){
    const [species,kg,high,icons,range,lon,lat]=profiles[key];
    const path=key==='java'?'https://ebird.org/species/javspa1':
      'https://animaldiversity.org/accounts/'+species.replaceAll(' ','_')+'/';
    const bird=['bird','java','parrot','duck','chick','rooster','owl','goose'].includes(key);
    const names=[...new Set(languages.map((l,i)=>wildMode?window.voiceWild.name(key,i):animalName(key,l)))];
    const ruler=(val,max)=>'<meter aria-hidden="true" min="0" max="'+max+'" value="'+val+'"></meter>';
    $('#guideFacts').innerHTML=`
      <div><strong>${text(9)} · ${icons}</strong>
      <a href="${path}" target="_blank" rel="noopener"><i>${species}</i></a>
      ${detail?'<p>'+text(bird?7:6)+' · '+text(bird?11:10)+'</p>':''}
      ${kg?'<p>'+text(2)+' ≈ '+kg+' kg</p>'+ruler(Math.log10(high*1000),7):''}
      ${detail&&range?'<a href="https://www.lsu.edu/vetmed/deafness/hearingrange.php" target="_blank" rel="noopener">'+text(4)+'</a><p>'+range+' Hz</p>'+ruler(+range.split('–')[1],64000)+'<p>'+text(5)+' 64–23000 Hz</p>'+ruler(23000,64000):''}
      </div>
      ${lon===undefined?'':`<div><strong>${text(3)}</strong>
      <svg viewBox="0 0 360 160" aria-hidden="true">
        <path fill="#46a789" d="M14 24L61 14L113 28L116 45L87 65L81 79L67 72L51 49L26 45ZM100 14L147 9L122 31ZM99 76L117 73L148 97L117 146L109 116L96 98ZM167 59L189 50L213 63L224 87L236 90L206 126L193 105L191 87L162 83ZM171 45L199 26L240 17L342 23L302 59L283 73L290 92L265 77L257 84L237 63L226 78L206 51L189 48L180 54ZM293 113L322 102L334 124L325 132L292 124ZM277 95L309 98L303 101L282 99Z"/>
        <circle cx="${180+lon}" cy="${90-lat}" r="7" stroke="white" stroke-width="3" fill="#df3d38"/>
      </svg><a href="https://www.openstreetmap.org/#map=4/${lat}/${lon}" target="_blank" rel="noopener">${Math.abs(lat)}°${lat>0?'N':'S'} · ${Math.abs(lon)}°${lon>0?'E':'W'}</a></div>`}
      ${detail?'<p>🌐 '+names.join(' · ')+'</p>':''}`;
  }

  const guide = document.createElement('dialog');
  guide.id = 'guide';
  guide.setAttribute('aria-labelledby','guideTitle');
  guide.innerHTML = `<div class="guideHead">
    <h2 id="guideTitle"></h2><button id="guideClose" autofocus>×</button>
    </div>
    <div id="guideTabs"><button id="guidePets"></button><button id="guideWild"></button>
    <button id="guideKids"></button><button id="guideMore"></button></div>
    <div class="guideIntro">
    <i class="toy friend" aria-hidden="true"></i>
    <div><select id="guideAnimal"></select><p id="guideNote"></p></div></div>
    <div id="guideFacts"></div><div id="guideSounds"></div><output aria-live="polite"></output>`;
  document.body.append(guide);
  const picker = $('#guideAnimal');
  const sounds = $('#guideSounds');
  const status = guide.querySelector('output');
  const opener = $('#guideOpen');

  function draw() {
    const key = picker.value;
    const index = Object.keys(categories).indexOf(key);
    for(const [id,active] of [['guidePets',!wildMode],['guideWild',wildMode],['guideKids',!detail],['guideMore',detail]]){
      document.getElementById(id).setAttribute('aria-pressed',active);
    }
    facts(key);
    const avatar=guide.querySelector('.toy');
    avatar.classList.toggle('guideEmoji',wildMode);
    if(wildMode){
      avatar.innerHTML=wildPortrait(key);
      $('#guideNote').textContent=text(8);
      sounds.replaceChildren();
      for(let i=0;i<10;i++){
        const id=key+String(5*i+1).padStart(2,'0');
        const b=clip(id,'<span aria-hidden="true"></span><b></b>','guideCall',tr('play')+' '+id);
        b.querySelector('b').textContent=label(key)+' '+id.slice(-2);
        b.onclick=()=>hear(id,b);
        sounds.append(b);
      }
      return;
    }
    avatar.innerHTML=animalArt(index,0);
    $('#guideNote').textContent = notes[key][languages.indexOf(locale)];
    sounds.replaceChildren();
    for (const slot of curated[key]) {
      const id = key + String(slot).padStart(2,'0');
      const name = callNames[locale][Math.floor(petIndex.get(id)/5)];
      const item = clip(id, '<span aria-hidden="true"></span><b></b>', 'guideCall', name+' '+id);
      item.querySelector('b').textContent = name;
      sounds.append(item);
    }
  }

  function translate(key) {
    $('#guideTitle').textContent = opener.textContent;
    $('#guideClose').setAttribute('aria-label',gameText('close'));
    picker.setAttribute('aria-label',tr('animals'));
    $('#guidePets').textContent='🐾 '+tr('home');
    $('#guideWild').textContent=$('#wildOpen')?.textContent || '🦉';
    $('#guideWild').disabled=!window.voiceWild;
    $('#guideKids').textContent=text(0);
    $('#guideMore').textContent=text(1);
    picker.replaceChildren(...keys().map(id => new Option(label(id), id)));
    picker.value = key;
    draw();
  }
  opener.onclick = () => {
    halt();
    wildMode=false;
    translate(group);
    guide.showModal();
    guide.scrollTop = 0;
  };
  for(const [id,value] of [['guidePets',false],['guideWild',true]]){
    document.getElementById(id).onclick=()=>{
      if(wildMode===value)return;
      reset();wildMode=value;translate(value?'owl':group);
    };
  }
  for(const [id,value] of [['guideKids',false],['guideMore',true]]){
    document.getElementById(id).onclick=()=>{reset();detail=value;draw()};
  }
  picker.onchange = () => { reset(); draw(); };
  $('#guideClose').onclick = () => guide.close();
  guide.onclose = () => { reset(); sounds.replaceChildren(); };
  new MutationObserver(() => {
    if (guide.open && !wildMode) status.textContent = info.textContent;
  }).observe(info,{childList:true});
  new MutationObserver(() => {
    if (guide.open) { reset(); translate(picker.value); }
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
