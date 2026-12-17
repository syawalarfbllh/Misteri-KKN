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
  function update(){
    const name=game.scene.getScenes(true).at(-1)?.sys.settings.key||'';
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
    if(doc.hidden&&game.scene.isActive('TrialScene'))game.scene.getScene('TrialScene').pauseTrial();
    if(doc.hidden&&game.scene.isActive('GameScene'))game.scene.getScene('GameScene').openPauseMenu();
    if(!doc.hidden)resize();
  },opts);
  const observer=window.ResizeObserver?new ResizeObserver(resize):null;
  observer?.observe(frame);
  game.events.on('poststep',update);
  game.events.once('destroy',()=>{
    game.events.off('poststep',update);abort.abort();observer?.disconnect();
    cancelAnimationFrame(pending);clearTimeout(timer);
  });
  controller.sync();
}
