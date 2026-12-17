// Engine-agnostic movement rules. Arcade supplies collision state and velocity.
export const MOVEMENT = Object.freeze({
  walk:210, sprint:325, crouch:105, acceleration:1800, braking:2300,
  airAcceleration:1100, jump:455, coyote:100, buffer:125, dodgeSpeed:440,
  dodgeDuration:190, dodgeCooldown:650, dodgeCost:24, sprintDrain:23, recovery:19,
  climb:145, hitLock:180
});
const approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
export class MovementController {
  constructor(){this.reset();}
  reset(){this.stamina=100;this.coyote=0;this.buffer=0;this.dodge=0;this.cooldown=0;
    this.hurt=0;this.facing=1;this.exhausted=false;this.state='idle';this.jumpConsumed=false;}
  interrupt(){this.dodge=0;this.buffer=0;this.coyote=0;this.hurt=MOVEMENT.hitLock;this.jumpConsumed=true;}
  step(input, env, delta){
    const m=MOVEMENT, ms=Math.max(0,Math.min(50,delta||0)), dt=ms/1000;
    this.cooldown=Math.max(0,this.cooldown-ms);this.hurt=Math.max(0,this.hurt-ms);
    this.buffer=input.jumpPressed?m.buffer:Math.max(0,this.buffer-ms);
    if(env.grounded && env.vy>=0){this.coyote=m.coyote;this.jumpConsumed=false;}
    else this.coyote=Math.max(0,this.coyote-ms);
    let vx=env.vx,vy=env.vy,jumped=false;
    const dir=Number(!!input.right)-Number(!!input.left);
    if(this.hurt>0){this.state='hurt';return {vx,vy,jumped,state:this.state};}
    if(env.locked){this.dodge=0;this.buffer=0;this.coyote=0;this.jumpConsumed=true;
      this.stamina=Math.min(100,this.stamina+m.recovery*dt); if(this.stamina>=25)this.exhausted=false;
      this.state=env.locked;return {vx:0,vy:0,jumped,state:this.state};}
    if(dir&&!this.dodge)this.facing=dir;
    const crouch=env.crouched;
    if(input.dodgePressed && env.grounded && !crouch && !this.dodge && !this.cooldown && this.stamina>=m.dodgeCost){
      this.dodge=m.dodgeDuration;this.cooldown=m.dodgeCooldown;this.stamina-=m.dodgeCost;this.buffer=0;
    }
    if(this.dodge>0){
      this.dodge=Math.max(0,this.dodge-ms);
      this.state='dodge';return {vx:this.facing*m.dodgeSpeed,vy,jumped,state:this.state};
    }
    const sprint=!!(input.sprint&&dir&&!crouch&&!this.exhausted&&this.stamina>0&&env.grounded);
    if(sprint){this.stamina=Math.max(0,this.stamina-m.sprintDrain*dt);if(this.stamina===0)this.exhausted=true;}
    else {this.stamina=Math.min(100,this.stamina+m.recovery*dt);if(this.stamina>=25)this.exhausted=false;}
    const speed=crouch?m.crouch:sprint?m.sprint:m.walk;
    vx=approach(vx,dir*speed,(dir?(env.grounded?m.acceleration:m.airAcceleration):m.braking)*dt);
    if(this.buffer>0&&this.coyote>0&&!this.jumpConsumed&&!crouch){
      vy=-m.jump;this.buffer=0;this.coyote=0;this.jumpConsumed=true;jumped=true;
    }else if(!input.jumpHeld&&vy<-135&&this.jumpConsumed) vy=-135;
    this.state=jumped||!env.grounded?(vy<0?'jump':'fall'):crouch?'crouch':sprint?'sprint':Math.abs(vx)>8?'walk':'idle';
    return {vx,vy,jumped,state:this.state};
  }
}
