'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),S=E.Sky;
const {musicbox:D,game:G,roam:A,letters:T,postbag:B,quay:U,layout:L}=S;
const many=process.argv.includes('all');
const sizes=many?[[320,480],[375,667],[390,844],[412,915],[844,390],[568,320],[1024,768],[768,1024],[820,800],[1280,720],[1920,1080],[1440,900],[2440,1080]]:
  [[320,480],[390,844],[844,390],[1366,768]];
const feel=[],gifts=[[0,1],[2,0],[5,4],[12,3],[7,5],[8,2]];
function newBag(list,film=2){
   const p=B.load();
   for(let n=0;n<12;n++){p.order.push(n);p.marks[n]={at:17,prev:-1,city:0,film:n===11?film:1}}
   for(let [id,i] of list)assert(B.give(p,id,i));
   return p
}
let g,w=1280,h=720,t=0,projections=0,rounds=0,taps=0,cells=0;
const tick=(dt=.035)=>G.frame(g,w,h,t+=dt);
const key=k=>assert(G.key(g,k),'key '+k+' unavailable');
const start=(p,tune='',follow=0)=>{
   g=G.make({letters:p,settings:{follow},tune},{cue:s=>feel.push(s)});
   tick(.2)
};
start(newBag([]));assert(!D.open(g));assert.equal(D.available(g),-1);
assert(T.visit(g,0));tick(.7);assert.equal(D.available(g),-1);assert(!D.open(g));
// Every deliverable souvenir has an inspectable front and rear. Exercise
// both occupied film slots, even when the second film replaced the first.
for(let id=0;id<13;id++){
   for(let k of [0,1,2,3]){
      const v=D.cell(id,k*Math.PI*.5),{canvas}=v;
      const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      let count=0;
      for(let j=3;j<rgba.length;j+=4)if(rgba[j]){
         const x=(j>>>2)%canvas.width,y=Math.floor((j>>>2)/canvas.width);
         assert(x>0&&x<canvas.width-1&&y>0&&y<canvas.height-1,'cropped '+id+' at '+k);count++
      }
      assert(count>750,'empty shelf '+id);cells++
   }
   for(let i=0;i<6;i++){
      if(i===B.owner(B.giftKey(id)))continue;
      start(newBag([[id,i]],id===11?1:2));
      assert(T.visit(g,i));tick(.71);
      const before=G.encode(g);
      assert.equal(D.available(g),i);
      const p=U.piers[i],cam=A.camera(g,g.l.W,g.l.H),[x,y,z]=cam.proj([p.x-.407*p.d,.391,p.z+.477*p.d]);
      assert(z>.08&&x>0&&x<g.l.W&&y>0&&y<g.l.H);
      const hit=S.places.target(g,x,y);
      assert(hit?.title.includes(B.gifts[id][0]));assert(hit.run());
      projections++;
      assert.equal(g.overlay?.kind,'musicbox');assert.equal(g.overlay.pier,i);
      assert.equal(g.overlay.theme,'1212');assert(G.encode(g).letters);
      assert.equal(feel.at(-1),'box'+id.toString(16)+'.1212.0');
      assert.equal(D.click(g,'box.all'),false);
      key('Escape');assert(!g.overlay);
      assert.deepEqual(G.encode(g),before);
      key('1');assert.equal(g.overlay.kind,'musicbox');key('Escape');rounds++
   }
}
// The entire arrangement comes from four degrees and the current instruments.
// Validate timing, pitch range, gain, the distinct tone voices and safe parsing.
const voices=new Set(),arrangements=['0','063b19','8b0274','5','c','33','2413a9','78'];
let songs=0,events=0;
for(const a of '12345678')for(const b of '12345678')for(const c of '12345678')for(const d of '12345678'){
   const chord=arrangements[songs%arrangements.length];
   const z=S.audio.cues('box'+chord+'.'+a+b+c+d+'.0');
   assert(z.length>=7&&z.length<=25);
   for(let [t,m,len,v,amp,p,sp] of z){
      assert(t>=0&&t<1.8&&m>=48&&m<=84&&len>.025&&len<=1.6&&amp>0&&amp<.2&&Math.abs(p)<.65&&sp<.4);
      voices.add(v);events++
   }
   songs++
}
assert(voices.size>=6);
for(let k of ['box.1212.0','box0.0000.0','box021849c.1212.1','boxx.1212.1','boxOff','box101.1234.5','box0.1234.0x'])
   assert.equal(S.audio.cues(k).length,0);
for([w,h] of sizes){
   const {c}=E.init(w,h);start(newBag(gifts),'',1);
   g.touchDevice=w<900;g.still=h<555;
   assert(T.visit(g,1));tick(.64);
   const city=G.encode(g);
   const view=()=>{
      G.draw(c,g,w,h,t+=.04);
      for(const q of g.hits){
         if(q.disabled||q.aliasOf||['dismiss','hello','box.stage'].includes(q.id))continue;
         assert(q.x>=-.5&&q.y>=-.5&&q.x+q.w<=g.l.W+.5&&q.y+q.h<=g.l.H+.5,w+' cropped '+q.id);
         assert.equal(L.find(g,q.x+q.w/2,q.y+q.h/2)?.id,q.id,w+' covered '+q.id)
      }
   };
   function tap(id,turn=0){
      view();let q=g.hits.find(v=>v.id===id&&!v.disabled);assert(q,id+' '+w);
      const x=q.x+q.w/2,y=q.y+q.h/2;
      if(!g.overlay){
         A.input(g,'down',5,x,y);A.input(g,'up',5,x,y)
      }else{
         G.down(g,x,y);if(turn)G.move(g,x+turn,y);G.up(g,x+turn,y)
      }
      taps++
   }
   tap('storyBox');const m=g.overlay;assert.equal(m.kind,'musicbox');
   tap('box.next');assert.equal(m.pier,2);
   tap('box.prev');assert.equal(m.pier,1);
   key('ArrowLeft');assert.equal(m.pier,0);
   tap('box.all');assert(m.all);assert(/^box[0-9abc]{6}\.1212\.0$/.test(feel.at(-1)));
   tick(2.6);tap('box.stage',72);
   assert.notEqual(m.yaw,0);const yaw=m.yaw;tap('box.stage');assert(!m.all);
   if(g.still){tick(.682);assert.equal(D.state(g,m).spin,yaw-.421)}
   for(let j=1;j<=4;j++){tap('box.note'+j);assert.equal(m.tap,j)}
   tap('box.sound');assert(g.mute);const n=feel.length;key(' ');assert.equal(feel.length,n);
   key('m');assert(!g.mute);assert(feel.at(-1).startsWith('box'));
   tap('box.teach');assert.equal(g.trip.duet?.pier,0);
   for(const k of '5316'){tick(.2);key(k)}
   assert.equal(g.tune,'');key('s');assert.equal(g.tune,'5316');
   tick(2.81);key('Escape');assert.equal(g.overlay.kind,'musicbox');
   assert.equal(g.overlay.pier,0);assert.equal(g.overlay.theme,'5316');assert.equal(feel.at(-1),'box2.5316.0');
   tap('box.wind');tap('box.close');assert(!g.overlay);assert.equal(T.near(g),1);
   const saved=G.encode(g);assert.deepEqual(saved.letters,city.letters);assert.deepEqual(saved.run,city.run);
   assert.equal(saved.tune,'5316');assert.equal(saved.mute,city.mute);
   g=G.make(saved);tick();assert(T.visit(g,1));tick(.6);
   key('1');assert.equal(g.overlay.theme,'5316');assert.equal(g.overlay.list.length,6);
   key('z');tick(.6);assert(g.trip.duet);key('Escape');tick();key('Escape');
   assert(!g.overlay&&!g.trip.duet);global.gc?.()
}
console.log('Pier Orchestra',songs,'scores,',events,'notes and accents,',cells,'model views,',projections,'rays,',rounds,'round trips,',taps,'taps on',sizes.length,'screens.');
