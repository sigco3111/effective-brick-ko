'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky,R=S.rules,G=S.game;
const view=process.argv.includes('--render'),w=1080,h=656;
const native=require('./lights-native.cjs')(w,h,{samples:0});
const {gpu}=native;
const save=(name,cam,s,cfg,t=36.351)=>{
   gpu.configure(cfg);
   const out=native.draw(s,cam,t);native.check();
   if(view)E.png(out,'season-'+name);
   const raw=out.getContext('2d').getImageData(0,0,w,h).data;
   let r=0,g=0,b=0;
   for(let j=0;j<raw.length;j+=56){r+=raw[j];g+=raw[j+1];b+=raw[j+2]}
   return [r,g,b].map(c=>+(c*56/raw.length).toFixed(2))
};
try{
  const s=R.showcase(),park=S.street.camera(w,h,[.136,.306,-9.106],.811,.073,0,.97);
  const lane=S.street.camera(w,h,[9.483,.187,.52],.177,.12,0,.837);
  const grid=S.scene.camera({x:-2,y:1,z:2,span:53,yaw:.554,pitch:.719},w,h);
  const abbey=S.street.camera(w,h,[-10.541,.181,.843],Math.PI+.491,.3,1,.97);
  const list=S.street.sceneParts(s,park),states=['summer','spring','autumn','winter'];
  let woods=0;
  for(const p of list.parts)for(const [lo,hi,k] of p.leaves||[]){
      assert(lo>=0&&lo<hi&&hi<=p.data.length&&lo%10===0&&hi%10===0);
      assert(k===1||k===2);woods+=(hi-lo)/10;
      for(let j=lo+9;j<hi;j+=10)assert(p.data[j]>=0)
  }
  assert(woods>1000);
  const colors=[];
  for(const [season,key] of states.entries()){
     const cfg={season};
     const a=save(key+'-park',park,s,cfg);
     const b=save(key+'-lane',lane,s,cfg);
     const c=save(key+'-grid',grid,s,cfg);
     console.log(key,a,b,c);
     colors.push(c.join('-'));
     if(season===3){save('snow',lane,s,{season,weather:2});save('cold',abbey,s,{season,weather:2})}
  }
  assert.equal(new Set(colors).size,4);
  const g=G.make();
  G.frame(g,390,844,1);S.options.open(g);S.options.click(g,'opt.tab.1');
  for(let j=0;j<3;j++)S.options.click(g,'opt.inc.7');
  assert.equal(g.settings.season,3);
  const sg=G.make(G.encode(g));assert.equal(sg.settings.season,3);
  S.options.click(g,'opt.inc.5');S.options.click(g,'opt.inc.5');
  for(const [width,height] of [[390,844],[1280,720],[320,540]]){
      const {img,c}=E.init(width,height);
      G.draw(c,g,width,height,2,()=>{});
      const a=g.hits.find(x=>x.id==='opt.inc.7');assert(a&&a.y+a.h<g.l.H);
      assert.equal(S.layout.find(g,a.x+a.w/2,a.y+a.h/2)?.id,a.id);
      if(view)E.png(img,'season-menu-'+width)
  }
  console.log(woods,'tree faces tagged. Display, colour separation, snow and preference round trip verified.');
}finally{native.dispose()}
