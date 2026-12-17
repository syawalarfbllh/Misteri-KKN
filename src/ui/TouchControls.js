import {isTouch,isolateControls} from "kkn:src/ui/MobileShell.js";

// Distinct fingers can own the same key. One release must not cancel the other.
export class Presses {
  constructor(input,paint){this.input=input;this.paint=paint;this.held=new Map();}
  set(id,key){
    const previous=this.held.get(id);
    if(previous===key)return;
    this.held.delete(id);
    if(previous&&![...this.held.values()].includes(previous)){
      this.input.touch[previous]=false;
      this.paint(previous,false);
    }
    if(!key)return;
    this.held.set(id,key);
    if(!this.input.touch[key]){
      this.input.touch[key]=true;
      if(['space','action','dodge','up'].includes(key))this.input.tapped?.add(key);
      this.paint(key,true);
    }
  }
  clear(){
    for(const id of [...this.held.keys()])this.set(id);
    this.input.clear();
  }
}
const rows=[
  [['up','▲ NAIK','Panjat atau naik dari tepi'],['action','AKSI','Gunakan atau periksa'],
   ['left','◀','Kiri'],['right','▶','Kanan']],
  [['down','▼ TUNDUK','Merunduk atau turun'],['shift','LARI','Lari'],
   ['dodge','HINDAR','Menghindar'],['space','LOMPAT','Lompat']]
];

export class TouchControls {
  constructor(scene,input){
    this.enabled=isTouch(scene);
    this.input=input;
    if(!this.enabled)return;
    const pad=this.pad=document.createElement('div'),buttons=new Map();
    pad.className='pad';
    pad.setAttribute('role','group');
    pad.setAttribute('aria-label','Kontrol permainan');
    for(const row of rows){
      const group=document.createElement('section');
      for(const [key,text,aria] of row){
        const b=document.createElement('button');
        b.type='button';b.tabIndex=-1;b.textContent=text;
        b.setAttribute('data-key',key);b.setAttribute('aria-pressed','false');
        b.setAttribute('aria-label',aria);group.appendChild(b);buttons.set(key,b);
      }
      pad.appendChild(group);
    }
    document.getElementById('screen').appendChild(pad);
    this.presses=new Presses(input,(key,on)=>buttons.get(key).setAttribute('aria-pressed',String(on)));
    const abort=new AbortController(),opts={signal:abort.signal};
    isolateControls(pad,opts);
    const keyOf=el=>pad.contains(el)?el?.getAttribute('data-key'):null;
    pad.addEventListener('pointerdown',ev=>{
      const key=keyOf(ev.target);
      if(!key||pad.hidden)return;
      ev.preventDefault();
      try{ev.target.setPointerCapture(ev.pointerId);}catch{}
      this.presses.set(ev.pointerId,key);
    },opts);
    pad.addEventListener('pointermove',ev=>{
      if(!this.presses.held.has(ev.pointerId))return;
      const key=keyOf(document.elementFromPoint(ev.clientX,ev.clientY));
      // Preserve a held direction across the narrow space between keys.
      if(key)this.presses.set(ev.pointerId,key);
    },opts);
    const release=ev=>this.presses.set(ev.pointerId);
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      window.addEventListener(name,release,{...opts,capture:true});
    }
    const clear=()=>this.clear();
    window.addEventListener('blur',clear,opts);
    window.addEventListener('pagehide',clear,opts);
    window.addEventListener('orientationchange',clear,opts);
    document.addEventListener('visibilitychange',clear,opts);
    scene.events.once('shutdown',()=>{
      abort.abort();this.clear();pad.remove();this.pad=null;
    });
  }
  clear(){if(this.presses)this.presses.clear();else this.input.clear();}
  visible(v){if(this.pad)this.pad.hidden=!v;if(!v)this.clear();}
}
