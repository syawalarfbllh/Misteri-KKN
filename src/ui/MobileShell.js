// Browser-specific controls live outside the game canvas to keep a constant tap size.
export function isTouch(scene){
  if(typeof window==='undefined')return false;
  const query=new URLSearchParams(window.location.search);
  if(query.has('touch'))return query.get('touch')!=='0';
  return Boolean(scene?.game.device.input.touch||navigator.maxTouchPoints>0||
    window.matchMedia?.('(pointer: coarse)').matches);
}
export function fullscreenController(doc,orientation,onChange){
  const root=doc.documentElement;
  const active=()=>Boolean(doc.fullscreenElement||doc.webkitFullscreenElement);
  let fallback=false,busy=false,locked=false;
  function sync(){
    if(active())fallback=false;
    if(!active()&&locked){try{orientation?.unlock?.();}catch{} locked=false;}
    onChange(active()?'native':fallback?'focus':'normal');
  }
  async function toggle(){
    if(busy)return;
    busy=true;
    try{
      if(active()){
        const exit=doc.exitFullscreen||doc.webkitExitFullscreen;
        if(exit)await exit.call(doc);
      }else if(fallback){
        fallback=false;
      }else{
        const enter=root.requestFullscreen||root.webkitRequestFullscreen;
        if(!enter){fallback=true;return;}
        await enter.call(root);
        if(active()&&orientation?.lock){
          try{
            await orientation.lock('landscape');
            locked=true;
          }catch{} // Rotation lock is optional.
        }
      }
    }catch{fallback=!active();}
    finally{busy=false;sync();}
  }
  return {toggle,sync};
}
// Prevent native taps on DOM controls from also selecting a Phaser object behind them.
export function isolateControls(node,options){
  for(const name of ['touchstart','touchmove','touchend','touchcancel','mousedown','mouseup']){
    node.addEventListener(name,event=>event.stopPropagation(),options);
  }
}
export function mountShell(game){
  const doc=document,frame=doc.getElementById('screen'),button=doc.getElementById('expand');
  const note=doc.getElementById('screen-note'),touch=isTouch();
  doc.documentElement.classList.toggle('touch',touch);
  let mode='normal',sceneName='',pending=0,timer;
  function position(){
    if(!game.canvas)return;
    const bounds=game.canvas.getBoundingClientRect(),box=frame.getBoundingClientRect();
    const inside=sceneName==='GameScene';
    const width=inside?Math.min(70,Math.max(32,Math.round(bounds.width*.067))):null;
    button.classList.toggle('compact',inside);
    button.querySelector('span').hidden=inside&&width<96&&bounds.width>bounds.height&&box.width>box.height;
    button.style.width=width?width+'px':'';
    button.style.left=inside?(bounds.left-box.left+bounds.width*.953-width/2)+'px':'';
    button.style.top=inside?(bounds.top-box.top+Math.max(2,bounds.height*.024))+'px':'';
  }
  function resize(){
    if(pending)return;
    pending=requestAnimationFrame(()=>{
      pending=0;
      if(!game.canvas||!game.scale?.canvas)return;
      game.scale.refresh();
      position();
    });
  }
  const controller=fullscreenController(doc,touch?window.screen?.orientation:null,next=>{
    const entering=mode!==next;
    mode=next;
    const text=next==='normal'?'Layar penuh':next==='focus'?'Tutup fokus':'Perkecil';
    button.querySelector('span').textContent=text;
    button.setAttribute('aria-pressed',String(next!=='normal'));
    button.setAttribute('aria-label',text);
    button.title=text+' (F)';
    frame.classList.toggle('focus',next==='focus');
    if(entering){
      clearTimeout(timer);
      note.hidden=next!=='focus';
      if(!note.hidden){
        note.textContent='Layar penuh dibatasi browser. Mode fokus aktif. Untuk area lebih luas, coba buka dari layar utama HP.';
        timer=setTimeout(()=>{note.hidden=true},5200);
      }
    }
    resize();
  });
  // Reflow long dialogue and essential buttons in the space below a portrait canvas.
  const reader=doc.createElement('section');
  reader.id='reader';reader.setAttribute('aria-label','Panduan permainan');
  frame.appendChild(reader);
  const rotate=doc.getElementById('rotate'),portrait=window.matchMedia?.('(orientation:portrait)');
  let previous='';
  function readPanel(scene,name){
    if(!touch||!portrait?.matches){previous='';reader.hidden=true;rotate.hidden=false;return}
    let title='',message='',actions=[];
    if(name==='StoryScene'&&scene.heading){
      title=scene.heading.text;message=scene.copy.text.replace(/\n/g,' ');
      actions=[[scene.next.text,()=>scene.turn(1)],[scene.prev.text,()=>scene.turn(-1)]];
    }else if(name==='EndingScene'&&scene.slides?.[scene.currentSlideIndex]){
      const page=scene.slides[scene.currentSlideIndex];
      title=page.chapter;message=page.text;
      actions=page.isStats?[[scene.gameMode==='campaign'?'Jejak Pulang':'Main lagi',()=>scene.restartGame()],['Menu utama',()=>scene.returnToTitle()]]:[['Lanjut',()=>scene.handleAdvance()]];
    }else if((name==='SkinStoreScene'&&scene.model)||(['WarungScene','KasirScene'].includes(name)&&scene.content)){
      ({title,message,actions}=scene.reader());
    }else if(name==='JelajahScene'&&!scene.closing){
      if(scene.modal){
        ({title,message,actions}=scene.reader());
        if(scene.modal==='puzzle')message+=[scene.readout?.text,scene.feedback?.text].join('\n');
        else if(scene.modal==='stock')message+='\nPilih item di layar untuk memakainya.';
        else if(scene.modal==='pause')message+='\nKemajuan tersimpan di penanda terakhir.';
      }else{
        title=scene.task;message=scene.toast?.text||'Ketuk jalan atau pilih Ikuti jejak.';
        actions=[['Ikuti jejak',()=>scene.follow()],['Kilat',()=>scene.fire()],['Jeda',()=>scene.pauseTrip()]];
      }
    }else if(name==='SealScene'&&scene.notebook&&!scene.closing){
      title=scene.heading.text;
      message=[scene.instruction.text,scene.directions.text,scene.readout.text,scene.info.text].join('\n');
      actions=scene.puzzle.won?[[scene.continueButton.title.text,()=>scene.close()]]:
        [...scene.choices.flatMap((o,i)=>scene.notebook.placed.includes(i)?[]:[[o.title.text,()=>scene.middlePress(i)]]),
          ['Lihat petunjuk',()=>scene.middleHint()],['Tutup',()=>scene.close()]];
    }else if(name==='RouteMap'&&scene.mobile&&!scene.closing){
      ({title,message,actions}=scene.mobile);
    }else if(name==='GameScene'&&scene.quest&&!scene.isLevelCompleted&&!scene.isPaused){
      const hud=scene.fieldHUD;
      title=hud.objective.text;
      message=scene.interaction.prompt.visible?scene.interaction.prompt.text:
        hud.tip.visible?hud.tip.text:scene.exploration.toast.visible?scene.exploration.toast.text:
        (hud.arrow.visible?(hud.arrow.scaleX<0?'Ikuti panah ke kiri.':'Ikuti panah ke kanan.'):'Dekati penanda emas.');
      actions=[['Buka misi',()=>hud.buttons.mission.emit('pointerdown')],['Peta',()=>hud.buttons.map.emit('pointerdown')]];
      if(hud.navigation?.where)message=hud.navigation.where+'  ·  '+message;
    }else if(name==='RadioScene'&&!scene.covered&&!scene.closing){
      if(scene.site==='journal'){
        title=scene.stepTitle;message=scene.stepInfo;
        actions=[[scene.roadName,()=>scene.roadGo()],['Ringkasan cerita',()=>scene.renderPage('recap')],['Tutup',()=>scene.close()]];
      }else if(scene.page){
        title=scene.page.name;message=scene.page.text+'\n'+scene.feedback.text;
        actions=scene.page.options.map((o,i)=>[o[1],()=>scene.pick(i)]);
      }
    }else if(name==='TitleScene'&&scene.page==='home'){
      title='Cari Naya dan bawa regu pulang';
      message='Mainkan dalam posisi mendatar untuk layar lebih luas. Saat bermain, ketuk MISI untuk melihat urutan langkah.';
      actions=[[scene.menuEntries[0].item.label,()=>{scene.setIndex(0);scene.activate()}]];
    }
    reader.hidden=!title;rotate.hidden=!!title;
    const id=[name,title,message,...actions.map(o=>o[0])].join('|');
    if(previous===id)return;
    previous=id;reader.replaceChildren();reader.scrollTop=0;
    if(!title)return;
    reader.dataset.scene=name;
    function add(tag,text){
      const el=doc.createElement(tag);el.textContent=text;reader.appendChild(el);return el;
    }
    add('strong',title);add('p',message);
    for(const [text,fn] of actions){
      const el=add('button',text);el.type='button';
      if((scene.site==='warung'&&/^(Ke radio|Lanjutkan perjalanan)/.test(text))||(['JelajahScene','RadioScene','StoryScene'].includes(name)&&text===actions[0][0]))el.classList.add?.('primary');
      el.addEventListener('click',()=>{if(scene.sys.isActive())fn()});
    }
  }
  function update(){
    const scene=game.scene.getScenes(true).at(-1),name=scene?.sys.settings.key||'';
    if(touch)readPanel(scene,name);
    if(sceneName===name)return;
    sceneName=name;
    button.hidden=!['GameScene','TitleScene','PauseMenuScene'].includes(name);
    position();
  }
  function key(event){
    if(event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.code!=='KeyF'||button.hidden)return;
    event.preventDefault();controller.toggle();
  }
  function toggle(){button.blur();controller.toggle();}
  const abort=new AbortController(),opts={signal:abort.signal};
  isolateControls(button,opts);
  button.addEventListener('click',toggle,opts);
  window.addEventListener('keydown',key,opts);
  window.addEventListener('resize',resize,opts);
  window.addEventListener('orientationchange',resize,opts);
  window.visualViewport?.addEventListener('resize',resize,opts);
  for(const type of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(type,controller.sync,opts);
  doc.addEventListener('visibilitychange',()=>{
    if(doc.hidden&&game.scene.isActive('JelajahScene'))game.scene.getScene('JelajahScene').blur();
    if(doc.hidden&&game.scene.isActive('TrialScene'))game.scene.getScene('TrialScene').pauseTrial();
    if(doc.hidden&&game.scene.isActive('GameScene'))game.scene.getScene('GameScene').openPauseMenu();
    if(!doc.hidden)resize();
  },opts);
  const observer=window.ResizeObserver?new ResizeObserver(resize):null;
  observer?.observe(frame);
  game.events.on('poststep',update);
  game.events.once('destroy',()=>{
    game.events.off('poststep',update);reader.remove();abort.abort();observer?.disconnect();
    cancelAnimationFrame(pending);clearTimeout(timer);
  });
  controller.sync();
}
