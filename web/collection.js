// The board and the landing-page playlist share one ordered Set.
// Shared links are compact catalog indices. Never auto-save or play a link.
(() => {
  const labels = {
    create: '新增音板|New board|新規ボード|새 보드|新建音板|Nuevo panel|Nouveau tableau|Neues Board|Novo painel|Papan baru|Bảng mới|บอร์ดใหม่',
    rename: '重新命名|Rename|名前を変更|이름 변경|重命名|Renombrar|Renommer|Umbenennen|Renomear|Ubah nama|Đổi tên|เปลี่ยนชื่อ',
    remove: '刪除|Delete|削除|삭제|删除|Eliminar|Supprimer|Löschen|Excluir|Hapus|Xóa|ลบ',
    taken: '音板名稱已存在|Board name in use|同じ名前があります|이미 사용한 이름|音板名称已存在|Nombre en uso|Nom déjà pris|Name vergeben|Nome em uso|Nama sudah ada|Tên đã dùng|มีชื่อนี้แล้ว',
    added: '新增|New|新規|신규|新增|Nuevos|Nouveaux|Neu|Novos|Baru|Mới|ใหม่',
    duplicate: '重複|Duplicates|重複|중복|重复|Duplicados|Doublons|Duplikate|Repetidos|Duplikat|Trùng|ซ้ำ',

    recent: '最近播放|Recent|最近再生|최근 재생|最近播放|Recientes|Récents|Verlauf|Recentes|Terbaru|Gần đây|ล่าสุด',
    clear: '清除紀錄|Clear history|履歴を消去|기록 삭제|清除记录|Borrar historial|Effacer l’historique|Verlauf löschen|Limpar histórico|Hapus riwayat|Xóa lịch sử|ล้างประวัติ',
    fileIn: '匯入|Import|読込|가져오기|导入|Importar|Importer|Importieren|Importar|Impor|Nhập|นำเข้า',
    fileOut: '匯出|Export|書出|내보내기|导出|Exportar|Exporter|Exportieren|Exportar|Ekspor|Xuất|ส่งออก',
    first: '點 ♡ 收藏聲音|Tap ♡ to save a sound|♡ で音を保存|♡로 소리 저장|点 ♡ 收藏声音|Pulsa ♡ para guardar|Touchez ♡ pour enregistrer|Mit ♡ speichern|Toque em ♡ para salvar|Ketuk ♡ untuk menyimpan|Nhấn ♡ để lưu|แตะ ♡ เพื่อบันทึก',
    none: '尚未播放|Nothing played yet|再生履歴なし|재생 기록 없음|尚未播放|Sin reproducciones|Aucune écoute|Noch nichts abgespielt|Nada reproduzido|Belum diputar|Chưa phát|ยังไม่ได้เล่น',
    prev: '往前移|Move earlier|前に移動|앞으로|向前移|Adelantar|Avancer|Nach vorn|Adiantar|Majukan|Đưa lên|เลื่อนขึ้น',
    next: '往後移|Move later|後ろに移動|뒤로|向后移|Retrasar|Reculer|Nach hinten|Atrasar|Mundurkan|Đưa xuống|เลื่อนลง',
    merge: '加入收藏|Add to favorites|お気に入りに追加|즐겨찾기에 추가|加入收藏|Añadir a favoritos|Ajouter aux favoris|Zu Favoriten hinzufügen|Adicionar aos favoritos|Tambah ke favorit|Thêm vào yêu thích|เพิ่มในรายการโปรด',
    cancel: '取消|Cancel|キャンセル|취소|取消|Cancelar|Annuler|Abbrechen|Cancelar|Batal|Hủy|ยกเลิก',
    bad: '清單無效|Invalid list|無効なリスト|잘못된 목록|列表无效|Lista inválida|Liste incorrecte|Ungültige Liste|Lista inválida|Daftar tidak valid|Danh sách không hợp lệ|รายการไม่ถูกต้อง',
    local: '無法儲存到裝置|Cannot save on device|端末に保存できません|기기에 저장할 수 없음|无法保存到设备|No se pudo guardar|Enregistrement impossible|Speichern fehlgeschlagen|Falha ao salvar|Gagal menyimpan|Không thể lưu|บันทึกไม่ได้',
    link: '複製連結|Copy link|リンクをコピー|링크 복사|复制链接|Copiar enlace|Copier le lien|Link kopieren|Copiar link|Salin tautan|Sao chép liên kết|คัดลอกลิงก์'
  };
  const word = key => labels[key].split('|')[languages.indexOf(locale)];
  const dialog = document.createElement('dialog');
  dialog.id = 'collection';
  dialog.setAttribute('aria-labelledby','boardTitle');
  dialog.innerHTML = `
    <div class="boardHead"><h2 id="boardTitle"></h2><button id="boardClose">×</button></div>
    <div class="boardTabs"><button id="boardFavorites"></button><button id="boardRecent"></button></div>
    <div id="boardBar">
      <select id="boardPicker"></select>
      <button id="boardCreate">＋</button><button id="boardRename">✎</button><button id="boardDelete">✕</button>
    </div>
    <div class="boardTools">
      <button id="boardImport"></button><input hidden type="file" accept=".json,application/json" id="boardFile">
      <button id="boardExport"></button><button id="boardShare"></button>
    </div>
    <div id="boardHistory"><button id="boardClear"></button><button id="boardUndo"></button></div>
    <input id="boardLink" type="text" readonly hidden>
    <div id="boardConfirm" hidden>
      <p></p><div id="boardList"></div>
      <button id="boardMerge"></button><button id="boardNewCopy"></button><button id="boardCancel"></button>
    </div>
    <div role="status" id="boardStatus"></div>
    <div id="boardTones"></div>
    <div id="boardPads"></div>`;
  document.body.append(dialog);
  const key = 'voice.recent';
  const pads = $('#boardPads');
  const status = $('#boardStatus');
  const preview = $('#boardConfirm');
  const link = $('#boardLink');
  const file = $('#boardFile');
  let historyView = false, pending = [], undoHistory = null;
  // Keep the active board in the existing favorites key so homepage shortcuts,
  // playlist and old installations share the same ordered data.
  const boardKey = 'voice.boards.v1';
  const picker = $('#boardPicker');
  function readBoards(){
    try {
      const data = JSON.parse(localStorage.getItem(boardKey));
      if(typeof data?.active === 'string' && Array.isArray(data.others) &&
          data.others.every(([name,ids])=>typeof name==='string' &&
            Array.isArray(ids) && ids.every(id=>petIndex.has(id))))
        return {active:data.active, others:new Map(data.others)};
    } catch {}
    return {active:'', others:new Map()};
  }
  let boards = readBoards();
  function saveBoards(){
    save(boardKey,{active:boards.active,others:[...boards.others]});
  }
  function switchBoard(name,ids,remove=false){
    halt();
    reset();
    if(!remove) boards.others.set(boards.active,[...favorites]);
    boards.others.delete(name);
    boards.active=name;
    saveBoards();
    write(ids);
    pads.scrollTop=0;
  }
  function nameBoard(action){
    const name=prompt(word(action),action==='rename'?boards.active:'')?.trim().slice(0,40);
    if(!name || name===boards.active && action==='rename')return;
    if(name===tr('list') || name===boards.active || boards.others.has(name)){
      status.textContent=word('taken');
      return;
    }
    return name;
  }
  picker.onchange=()=>{
    if(boards.others.has(picker.value))switchBoard(picker.value, boards.others.get(picker.value));
  };
  $('#boardCreate').onclick=()=>{
    const name=nameBoard('create');
    if(name)switchBoard(name,[]);
  };
  $('#boardNewCopy').onclick=()=>{
    const name=nameBoard('create');
    if(name)switchBoard(name,pending);
  };
  $('#boardRename').onclick=()=>{
    const name=nameBoard('rename');
    if(!name || !boards.active)return;
    boards.active=name;
    saveBoards();
    render();
  };
  $('#boardDelete').onclick=()=>{
    if(boards.active && confirm(word('remove')+' «'+boards.active+'»?'))
      switchBoard('',boards.others.get('')||[],true);
  };
  function readHistory(){
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      if(Array.isArray(ids)) return ids.filter(id=>petIndex.has(id)).slice(0,24);
    } catch {}
    return [];
  }
  let recent = readHistory();
  function save(name, ids){
    try { localStorage.setItem(name,JSON.stringify(ids)); }
    catch { status.textContent = word('local'); }
  }
  document.addEventListener('voiceplayed', e => {
    if (!petIndex.has(e.detail)) return;
    recent = [e.detail,...recent.filter(id=>id!==e.detail)].slice(0,24);
    save(key,recent);
    if(dialog.open && historyView && !preview.contains(document.activeElement)){
      const focused=pads.contains(document.activeElement);
      render();
      pads.scrollTop=0;
      if(focused)pads.querySelector('button')?.focus({preventScroll:true});
    }
  });
  const title = id => animalName(id.slice(0,-2))+' '+id.slice(-2);
  function write(ids){
    favorites = new Set(ids);
    save(favoriteKey,[...favorites]);
    refreshShelf();
    render();
  }
  function makeButton(label, text, action){
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.setAttribute('aria-label',label);
    btn.title = label;
    btn.onclick = action;
    return btn;
  }
  // Keep a full 600-take collection light by drawing only nearby puppets.
  const portraits = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting || !target.isConnected) continue;
      const index = petIndex.get(target.parentElement.dataset.call);
      if(!target.firstElementChild) target.innerHTML=animalArt(Math.floor(index/50),Math.floor(index/5)%10);
      portraits.unobserve(target);
    }
  },{root:pads,rootMargin:'200px'});
  function render(){
    portraits.disconnect();
    const ids = historyView ? recent : [...favorites];
    $('#boardFavorites').setAttribute('aria-pressed',!historyView);
    $('#boardRecent').setAttribute('aria-pressed',historyView);
    $('#boardFavorites').textContent = tr('list')+' · '+favorites.size;
    $('#boardRecent').textContent = word('recent');
    $('#boardBar').hidden = $('#boardTones').hidden = historyView;
    $('#boardHistory').hidden=!historyView;
    $('#boardClear').hidden=!ids.length;
    $('#boardUndo').hidden=!undoHistory;
    const names=[boards.active,...boards.others.keys()].sort();
    picker.replaceChildren(...names.map(name=>new Option(name||tr('list'),name)));
    picker.value=boards.active;
    $('#boardDelete').disabled=$('#boardRename').disabled=!boards.active;
    dialog.querySelector('.boardTools').hidden = historyView;
    $('#boardExport').disabled = $('#boardShare').disabled = !favorites.size;
    link.hidden = true;
    pads.replaceChildren();
    if (!ids.length) {
      pads.textContent = word(historyView?'none':'first');
      return;
    }
    ids.forEach((id,i)=>{
      const tile = document.createElement('div');
      const index = petIndex.get(id);
      const name = title(id);
      const face = Math.floor(index/5);
      const pad = clip(id,
        '<i class="toy friend" aria-hidden="true"></i>'+
        '<b>▶ '+name+'</b><span>'+callNames[locale][face]+'</span>',
        'boardPlay',tr('play')+' '+name+' '+callNames[locale][face]);
      if(current?.id === id) {
        pad.classList.add('active');
        pad.setAttribute('aria-pressed',true);
      }
      tile.append(pad);
      if(!historyView){
        for(const step of [-1,1]){
          const j = i + step;
          const btn = makeButton(word(step<0?'prev':'next')+' '+name,step<0?'←':'→',()=>{
            [ids[i],ids[j]] = [ids[j],ids[i]];
            write(ids);
            const buttons = pads.children[j].querySelectorAll('button');
            const target = buttons[step<0?1:2];
            (target.disabled ? buttons[0] : target).focus();
          });
          btn.disabled = j<0 || j>=ids.length;
          tile.append(btn);
        }
      }
      if(historyView){
        const del=makeButton(word('remove')+' '+name,'✕',()=>{
          changeHistory(recent.filter(item=>item!==id));
        });
        del.classList.add("removeItem");
        tile.append(del);
      }
      const saved = favorites.has(id);
      const heart = makeButton(tr('favorite')+' '+name,saved?'♥':'♡',()=>{
        const next = new Set(favorites);
        if(saved) next.delete(id); else next.add(id);
        write(next);
        pads.children[Math.min(i,pads.children.length-1)]?.lastElementChild.focus();
      });
      heart.setAttribute('aria-pressed',saved);
      tile.append(heart);
      pads.append(tile);
      if(i<12) pad.firstElementChild.innerHTML=animalArt(Math.floor(index/50),face%10);
      else portraits.observe(pad.firstElementChild);
    });
  }
  function reset(){
    pending = [];
    preview.hidden = link.hidden = true;
    $('#boardList').replaceChildren();
    status.textContent = '';
  }
  function view(history){
    reset();
    historyView = history;
    render();
    pads.scrollTop = 0;
  }
  function translateBoard(){
    $('#boardTitle').textContent = $('#collectionOpen').textContent.trim();
    $('#boardClose').setAttribute('aria-label',gameText('close'));
    $('#boardImport').textContent = word('fileIn');
    $('#boardExport').textContent = word('fileOut');
    $('#boardShare').textContent = tr('share');
    picker.setAttribute('aria-label',activityLabel('collection'));
    for(const [id,action] of [['boardCreate','create'],['boardRename','rename'],['boardDelete','remove']]){
      const b=$('#'+id);
      b.title=word(action);
      b.setAttribute('aria-label',word(action));
    }
    $('#boardUndo').textContent = tr('undo');
    $('#boardNewCopy').textContent = word('create');
    $('#boardClear').textContent = word('clear');
    $('#boardMerge').textContent = word('merge');
    $('#boardCancel').textContent = word('cancel');
    link.setAttribute('aria-label',word('link'));
    if(pending.length) showPreview(pending);
    render();
  }
  function openBoard(){
    halt();
    reset();
    historyView = false;
    translateBoard();
    if (!dialog.open) dialog.showModal();
    pads.scrollTop = 0;
  }
  $('#collectionOpen').onclick = openBoard;
  $('#boardClose').onclick = ()=>dialog.close();
  dialog.onclose = ()=>{if(!dialog.open){halt(); reset(); portraits.disconnect(); pads.replaceChildren();}};
  $('#boardFavorites').onclick = ()=>view(false);
  $('#boardRecent').onclick = ()=>view(true);
  function changeHistory(ids){
    undoHistory=recent;
    recent=ids;
    save(key,recent);
    render();
  }
  $('#boardClear').onclick=()=>changeHistory([]);
  $('#boardUndo').onclick=()=>{
    if(!undoHistory)return;
    const added=recent.filter(id=>!undoHistory.includes(id));
    recent=[...added,...undoHistory].slice(0,24);
    undoHistory=null;
    save(key,recent);
    render();
  };
  addEventListener('storage',e=>{
    if(e.key===key){recent=readHistory();undoHistory=null;}
    if(e.key===boardKey){boards=readBoards();reset();}
    if(dialog.open && [favoriteKey,key,boardKey].includes(e.key)){
      if(pending.length)showPreview(pending);
      render();
    }
  });
  new MutationObserver(()=>{if(dialog.open) translateBoard();})
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

  function showPreview(ids){
    reset();
    if (!Array.isArray(ids) || !ids.length || ids.length>petIndex.size || !ids.every(id=>petIndex.has(id))){
      status.textContent = word('bad');
      return;
    }
    pending = [...new Set(ids)];
    const fresh=pending.filter(id=>!favorites.has(id)).length;
    preview.querySelector('p').textContent = (boards.active||tr('list'))+' · '+word('added')+' '+fresh+' · '+word('duplicate')+' '+(ids.length-fresh);
    $('#boardMerge').disabled=!fresh;
    $('#boardList').replaceChildren(...pending.map(id=>{
      const name=title(id)+' · '+callNames[locale][Math.floor(petIndex.get(id)/5)];
      const button=clip(id,'','boardSample',tr('play')+' '+name);
      button.textContent='▶ '+name+(favorites.has(id)?' ✓':'');
      return button;
    }));
    preview.hidden = false;
  }
  $('#boardCancel').onclick = reset;
  $('#boardMerge').onclick = ()=>{
    const before=favorites.size;
    const incoming=pending;
    reset();
    write([...favorites,...incoming]);
    if(!status.textContent)status.textContent='✓ '+word('added')+' '+(favorites.size-before);
    pads.scrollTop=0;
  };
  $('#boardExport').onclick = ()=>{
    const data = JSON.stringify({version:1,favorites:[...favorites]},null,2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.download = 'voice-favorites.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  };
  $('#boardImport').onclick = ()=>file.click();
  file.onchange = async()=>{
    const input = file.files[0];
    file.value='';
    if(!input) return;
    try {
      if(input.size>32768) return showPreview(null);
      const data = JSON.parse(await input.text());
      showPreview(data?.version===1 ? data.favorites : null);
    } catch { showPreview(null); }
  };
  $('#boardShare').onclick = async()=>{
    reset();
    const url = new URL(location.href);
    url.search = '';
    url.hash = 'board='+[...favorites].map(id=>petIndex.get(id).toString(36).padStart(2,'0')).join('');
    link.hidden=false;
    link.value=url.href;
    link.select();
    status.textContent=word('link');
    try {
      await navigator.clipboard.writeText(link.value);
      if(!link.hidden) status.textContent=tr('copied');
    } catch {}
  };
  link.onclick = ()=>link.select();
  function receive(){
    if(!location.hash.startsWith('#board=')) return;
    const raw = location.hash.slice(7);
    openBoard();
    history.replaceState(null,'',location.pathname+location.search);
    if(raw.length>petIndex.size*2 || !/^(?:[a-z0-9]{2})+$/.test(raw)) return showPreview(null);
    showPreview(raw.match(/../g).map(code=>calls[parseInt(code,36)]?.[0]));
  }
  addEventListener('hashchange',receive);
  receive();
})();
