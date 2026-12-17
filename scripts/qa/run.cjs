// Sequential scenarios keep peak native Canvas memory bounded.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const cwd=path.resolve(__dirname,'../..');
let count=0;
function check(name,level=1,touch=false,deliver=false,branch=''){
  console.log('###',name,level,touch?'touch':'desktop',deliver?'all deliveries':'',branch);
  const env={...process.env,LVL:String(level),TOUCH:touch?'1':'',DONATE:deliver?'1':'',INVESTIGATE:branch==='together'?'1':'',ALT:branch==='together'?'':branch};
  const test=spawnSync(process.execPath,['scripts/qa/phaser.cjs','scripts/qa/'+name+'.cjs'],{cwd,env,stdio:'inherit'});
  if(test.status!==0)throw test.error||Error('Failed '+name+' L'+level+' '+(test.signal||test.status));
  count++;
}
check('touch',1,true);
check('navigasi');check('navigasi',1,true);
check('sentuh');check('sentuh',1,true);
check('senja');check('senja',1,true);
for(const name of ['survival','surfaces','state','route','upper','maps','room']){
  for(const id of [1,2,3])check(name,id);
}
for(const name of ['scenes','haunt','loop','pack'])check(name);
check('pack',1,true);
check('trials');check('trials',1,true);
check('campaign');
check('campaign',2,true);
check('campaign',1,false,true);
check('campaign',2,true,true);
check('story');check('jejak');check('jejak',1,true);
check('investigation');
check('investigation',1,true);
check('campaign',1,false,false,'empty');
check('campaign',2,true,false,'alone');
check('campaign',1,false,false,'rope');
check('campaign',1,false,true,'together');
check('campaign',2,true,true,'together');
console.log('PASS',count,'scenarios');
