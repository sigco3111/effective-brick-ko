'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,layout:L,roam:A,charter:C,rules:R,surveyor:P}=S;
const assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs'),{play}=require('./charter.cjs');
const record=process.argv.includes('--render');
let taps=0,picks=0,downloads=0;
const show=R.showcase();
const library=[...new Set(R.spots.map(p=>P.identify(show,p.n)))];
assert.equal(library.length,21);
for(const p of R.spots)if(p.core===-1)assert.equal(P.identify(R.fresh(),p.n),21);
const blank=G.make().s;
const charter=play(R.SEED,0,true,true).c;
assert(C.free(charter));
for(let n=0;n<30;n++)if(R.spots[n].core<0&&(n%3===1||n===21))assert(C.act(charter,'build',n,n%10));
assert(C.act(charter,'line',0,C.encodeLine([17,16,21,22])));
assert(C.act(charter,'line',1,C.encodeLine([22,17,12])));
const board=C.city(charter);
for(const state of [null,{charterOn:true,charter:C.save(charter)}]){
   for(const n of [...show.slots.keys(),30,31,32]){
      const g=G.make(state);G.frame(g,1280,720,0);
      const home=g.s,record=G.encode(g);
      const label=n===30?'bridge':n===31?'cinema':n===32?'wick':R.spots[n].name;
      assert(P.openPlate(g,'#map/'+label));
      assert.equal(g.trip.at,n);assert.equal(g.trip.home,home);assert(!g.trip.map);
      assert.equal(A.locate(g.trip),n,label);
      assert.deepEqual(G.encode(g),record);
      assert(!P.openPlate(g,'#map'));assert(G.key(g,'y'));
      assert(!g.trip);assert.deepEqual(g.s,home);assert.deepEqual(G.encode(g),record)
   }
   const g=G.make(state);G.frame(g,390,844,0);
   for(const hash of ['#map/','#map/F1','#map/A7','#map/C0','#map/a3/test','#map/../','#maps','#Map/b10',null]){
      assert(!P.openPlate(g,hash));assert(!g.trip)
   }
   assert(P.openPlate(g,'#map'));assert(g.trip.map&&g.trip.inkMap)
}
const html=fs.readFileSync('dist/Effective-Brick.html','utf8');
const [engine,jobs]=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
let strokes;
const frame={OffscreenCanvas:function(w,h){const c=E.createCanvas(w,h);c.transferToImageBitmap=()=>c;return c},
   self:{postMessage:result=>{assert(!result.error,result.error);strokes=result.image}}};
vm.runInNewContext(engine+'\n'+jobs,frame);
frame.self.onmessage({data:{id:1,q:{type:'plates'}}});
assert(strokes.width>1700&&strokes.height>1000);
P.put(strokes);assert(P.ready());
const original=P.board(show);assert(P.board(show)===original);
const originalInk=original.toBuffer('image/png');
assert.notDeepEqual(originalInk,P.board(blank).toBuffer('image/png'));
assert.deepEqual(P.board(show).toBuffer('image/png'),originalInk);
assert(P.board(board).width);
if(record)E.png(P.print(board),'map-charter');
async function suite(){
 for(const [w,h] of [[1280,720],[390,844],[960,490],[427,681],[1990,800],[556,663],[324,480],[810,1080]]){
   const {img,c}=E.init(w,h),capture=record&&(w===1280||w===390);
   let t=1;const g=G.make(null,{ask:()=>{},download:(canvas,name)=>{
       downloads++;assert.equal(canvas.width,2400);assert.equal(canvas.height,3000);
       assert(name.endsWith('.png'));if(capture)E.png(canvas,'map-souvenir')
   }});
   g.s=show;G.frame(g,w,h,t);const old=G.encode(g).run;A.enter(g,30);
   function draw(tag){
      G.draw(c,g,w,h,t+=.185,()=>{});
      if(tag&&capture)E.png(img,'map-'+w+'-'+tag);
      if(g.trip?.map){
         assert.equal(g.hits.filter(v=>v.id.startsWith('goLot')).length,33);
         for(let v of g.hits){
            assert(v.x>=-.1&&v.y>=-.1&&v.x+v.w<=g.l.W+.12&&v.y+v.h<=g.l.H+.12,[v.id,w,h]);
            assert.equal(L.find(g,v.x+.5*v.w,v.y+.5*v.h)?.id,v.id);picks++
         }
      }
   }
   const key=k=>{assert(G.key(g,k),k);draw()};
   const tap=id=>{
      const v=g.hits.find(v=>v.id===id&&!v.disabled);assert(v,id);
      const x=v.x+v.w/2,y=v.y+v.h/2;
      G.down(g,x,y);G.up(g,x,y);taps++;draw()
   };
   draw();key('v');draw('cards');tap('inkMap');draw('ink');
   assert(g.trip.inkMap);
   for(let j=0;j<33;j++){tap('goLot'+j);assert.equal(g.trip.selected,j)}
   tap('goLot28');draw('maze');
   if(w===1280){key('k');await Promise.resolve();assert(!g.saving)}
   tap('goLot16');tap('jump');assert.equal(g.trip.at,16);assert(!g.trip.map);
   key('v');assert(g.trip.inkMap);key('i');assert(!g.trip.inkMap);key('Escape');
   assert.deepEqual(G.encode(g).run,old);
   global.gc?.()
 }
 assert.equal(downloads,1);
 console.log('25 engraved symbols and 33 destinations,',taps,'taps and',picks,'control checks over 8 screen sizes. 2400 × 3000 map download verified.')
}
suite().catch(e=>{process.exitCode=1;console.error(e)});
