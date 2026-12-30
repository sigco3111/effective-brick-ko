'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,assert=require('node:assert/strict');
let gestures=0,checks=0;
for(const [w,h] of [[1280,800],[390,844],[280,658],[844,390],[1920,1080],[375,667],[960,510]]){
   const {img,c}=E.init(w,h),g=G.make();
   let t=15;
   const draw=(dt=.41,name)=>{
      G.draw(c,g,w,h,t+=dt,()=>{c.fillStyle='#304355';c.fillRect(0,0,w,h)});
      if(name&&process.argv.includes('--render')&&[1280,390].includes(w))E.png(img,'paper-'+w+'-'+name)
   };
   draw();S.journal.open(g,0);draw();
   function swipe(distance,dy=0,dt=.34,cancel=false,name,point=.481){
      const b=g.hits.find(b=>b.id===(g.overlay.detail==='zoom'?'jn.back':'jn.zoom'));
      const x=b.x+b.w*point,y=b.y+b.h*.437;
      G.down(g,x,y);assert.ok(g.press);const xx=x+distance*b.w;
      G.move(g,xx,y+dy*b.h);draw(dt,name);
      G.up(g,xx,y+dy*b.h,cancel);gestures++;draw(.45);assert.equal(!!g.overlay.leaf,false)
   }
   function state(i,style='book'){
      assert.equal(g.overlay.detail,style);
      assert.equal(g.overlay.page,i);assert.equal(g.notebook.last,i);checks++
   }
   swipe(-.33,0,.32,false,'swipe');state(1);
   swipe(.42,0,.47,false,'back');state(0);
   swipe(.41,.1,.28,true);state(0);
   swipe(-.063);state(0);
   swipe(-.101,0,.162);state(1);
   swipe(.31,.91);state(1);
   G.key(g,'ArrowRight');draw(.105,'auto');state(2);draw(.083,'middle');draw(.05,'end');draw();
   swipe(0);state(2,'zoom');
   swipe(.31,0,.36,false,'zoom');state(1,'zoom');
   G.key(g,'ArrowRight');draw();state(2,'zoom');
   G.key(g,'Escape');draw();state(2);
   g.still=true;swipe(-.36);state(3);assert.ok(!g.overlay.leaf);
   swipe(.41,0,.37,false,'still');state(2);assert.ok(!g.overlay.leaf);
   G.key(g,'1');draw();state(0);
   g.still=false;swipe(.46);state(4);
   swipe(-.45);state(0);assert.equal(g.notebook.secrets,0);
   global.gc?.()
}
console.log('Field Notes page turns passed',gestures,'swipes and taps',checks,'bookmarks including zoom, cancellation, reverse and reduced motion');
