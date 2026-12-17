module.exports=async({game,s,p,step,shot})=>{
 for(const scene of ['InstructionsScene','LevelSelectScene','LevelEditorScene','StoryScene','EndingScene']){
   game.scene.getScenes(true).forEach(x=>game.scene.stop(x.sys.settings.key));
   game.scene.start(scene,{mode:'briefing',level:1});
   step(5);shot(scene);
   console.log('OK',scene);
 }
}
