'use strict';
// Render directly with the same code as the offline view exporter.
const E=require('../render/env.cjs'),S=E.Sky,R=S.rules,G=S.game;
function setup(steps=0,w=1440,h=900,wire={}){
  const g=G.make({run:R.save(R.fresh())},{staticCamera:true,...wire});
  let t=2; G.frame(g,w,h,t);
  const order=['build','build','pass','build','swap','build','perkPick8','swap','build','pass','build','build','perkPick0','swap','build','build','build','build'];
  let moves=[];
  for(const [j,id] of order.slice(0,steps).entries()){
     const s=g.s,rec=R.quote(s,s.deck[0],g.site);
     moves.push([id,rec.c.name,R.spots[rec.n].name,s.progress,s.days,s.budget]);
     if(!G.perform(g,id))throw Error(JSON.stringify(moves));
     G.frame(g,w,h,t+=3.343)
  }
  return {g,t,moves}
}
function view(tag,steps,w=1280,h=720,page=null,v=null,p=1.11){
 const {img,c}=E.init(w,h),{g,t}=setup(steps,w,h);
 if(page){if(g.s.win&&page!=='victory'){G.perform(g,'continue');G.frame(g,w,h,t+1)}if(page!=='victory'&&page!=='raw')G.perform(g,page)}
 if(v){g.v={...g.v,...v};g.glide=null}
 const draw=(g,cam,motion)=>{
   const sc=S.scene.render({s:g.s,v:g.v,w:Math.round(w*p),h:Math.round(h*p)});
   S.scene.draw(c,g.s,sc,w,h,g.now);g.effects=sc.fx;
 };
 if(page==='raw')draw(g);else G.draw(c,g,w,h,t+3,draw);
 E.png(img,tag);
 const parts=S.scene.blocks(g.s).parts;
 console.log(tag,parts.map(p=>p.data.length/10).reduce((a,b)=>a+b),g.s.progress,Math.round(process.memoryUsage().rss/1e6)+'MB');
 global.gc?.()
}
const samples={
  start:[0,1280,720], mid:[9,1280,720], night:[15,1280,720],
  win:[18,1280,720,'victory'],wide:[18,1280,820,'raw',{x:.1,y:2,z:1,yaw:.551,pitch:.602,span:67,ax:.5,ay:.5}],
  parks:[18,1280,820,'raw',{x:-11,y:2,z:17,yaw:.564,pitch:.648,span:39,ax:.5,ay:.5}],
  city:[18,1280,820,'raw',{x:-.3,y:2,z:-5,yaw:.401,pitch:.437,span:43,ax:.5,ay:.5}],
  map:[18,1280,720,'sites'], map2:[18,360,654,'sites'], map3:[5,390,844,'sites'],
  edge:[0,1200,800,'raw',{x:-27,y:.73,z:-4,yaw:.535,pitch:.708,span:48,ax:.5,ay:.5}],
  view:[0,1280,800,'raw',{x:0,y:.73,z:0,yaw:.01,pitch:1.17,span:122,ax:.5,ay:.5}],
  landscape:[0,820,393],mini:[0,355,665],poster:[18,1280,720,'raw',{x:2,y:2.2,z:1,yaw:.737,pitch:.59,span:40,ax:.5,ay:.5}]
};
if(require.main===module){
 const which=process.argv.slice(2);
 console.table(setup(18).moves);
 for(const tag of which) view(tag,...samples[tag])
}
module.exports={setup,view};

