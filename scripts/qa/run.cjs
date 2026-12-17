// Keep scenarios sequential to limit the peak memory used by the native canvas.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const cwd=path.resolve(__dirname,'../..');
let count=0;
for(const scenario of ['touch','surfaces','state','route','upper','maps','room','scenes','haunt','loop','campaign']){
 for(const level of ['scenes','touch','haunt','loop'].includes(scenario)?[1]:scenario==='campaign'?[1,2]:[1,2,3]){
  console.log('###',scenario,level);
  const test=spawnSync(process.execPath,['scripts/qa/phaser.cjs','scripts/qa/'+scenario+'.cjs'],
    {cwd,env:{...process.env,LVL:String(level),TOUCH:(scenario==='touch'||scenario==='campaign'&&level===2)?'1':''},stdio:'inherit'});
  if(test.status!==0)throw test.error||Error('Failed '+scenario+' L'+level+' '+(test.signal||test.status));
  count++;
 }
}
console.log('PASS',count,'scenarios');
