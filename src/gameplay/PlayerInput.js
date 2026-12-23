import {prefs} from "../ui/Preferences.js";
export class PlayerInput {
  constructor(scene){
    this.scene=scene;
    this.rebind();
    this.previous={};this.touch={};this.tapped=new Set();
  }
  rebind(){
    this.bindings=prefs.keys;
    this.keys=this.scene.input.keyboard.addKeys({left:'LEFT',right:'RIGHT',up:'UP',down:'DOWN',...this.bindings});
  }
  read(){
    if(this.bindings!==prefs.keys){this.clear();this.rebind();}
    const k=this.keys,t=this.touch,down=(...names)=>names.some(n=>k[n]?.isDown||t[n]||this.tapped.has(n));
    const s={left:down('left','a'),right:down('right','d'),up:down('up','w'),down:down('down','s'),sprint:down('shift'),dodge:down('dodge'),action:down('action'),jumpHeld:down('space','up','w')};
    for(const [key,source] of [['jumpPressed','jumpHeld'],['dodgePressed','dodge'],['actionPressed','action']]) s[key]=s[source]&&!this.previous[source];
    // A quick tap can start and end between two physics frames.
    this.tapped.clear();
    this.previous=s;return s;
  }
  clear(){this.touch={};this.previous={};this.tapped.clear();}
}
