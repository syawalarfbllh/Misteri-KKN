// Read back real Phaser landscape textures and compare them with Arcade bodies.
const assert=require('node:assert/strict');
module.exports=({s})=>{
 const floorRim=['','ffdd82','cef4ab','ffb578'][s.currentLevel];
 const platformRim=['','f7bb65','e1c382','ffb370'][s.currentLevel];
 const pixel=(x,y)=>{
    const tile=Math.floor(x/1000)*1000;
    const buffer=s.textures.get('kkn-landscape-GameScene-'+tile).getSourceImage();
    return Buffer.from(buffer.getContext('2d').getImageData(x-tile,y,1,1).data.slice(0,3)).toString('hex');
 };
 const blocks=s.platforms.getChildren(),geo=s.geometry;
 const all=[...geo.floors,...geo.ledges];
 for(const [i,box] of all.entries()){
   const body=blocks[i].body;
   assert.deepEqual([body.left,body.top,body.width,body.height],[box.left,box.top,box.w,box.h]);
   const rim=box.kind==='ground'?floorRim:platformRim;
   for(const x of [body.left,Math.floor(body.center.x),body.right-1]){
     assert.equal(pixel(x,body.top),rim,'surface '+[x,body.top,box.kind]);
   }
 }
 for(const pit of geo.pits){
   const x=Math.floor((pit.left+pit.right)/2);
   assert.ok(!blocks.some(b=>b.body.enable&&b.body.left<=x&&b.body.right>x&&b.body.top>=Math.min(pit.leftY,pit.rightY)));
   for(let j=pit.left;j<pit.right;j++){
     assert.notEqual(pixel(j,pit.leftY),floorRim);
     assert.notEqual(pixel(j,pit.rightY),floorRim);
   }
 }
 console.log('PASS surfaces',s.currentLevel,all.length,'solids and',geo.pits.length,'pits');
};
