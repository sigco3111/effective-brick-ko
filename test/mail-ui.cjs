'use strict';
const E=require('../render/env.cjs'),assert=require('node:assert/strict');
const {Sky:S}=E,{game:G,layout:L,roam:A,postbag:B,letters:T}=S;
const sizes=process.argv.includes('all')?[[320,480],[375,667],[390,844],[412,915],[844,390],[568,320],[1024,768],[768,1024],[820,800],[1280,720],[1920,1080],[1440,900],[2440,1080]]:[[320,480],[390,844],[1366,768]];
let views=0,inputs=0;
for(const [w,h] of sizes){
 const {c}=E.init(w,h);
 let g=G.make(),t=1;g.touchDevice=w<=850;g.still=h<=500;
 let last='';const tick=()=>G.frame(g,w,h,t+=1/20);
 function wait(n){const end=t+n;while(t<end)tick()}
 function view(label=''){
    views++;G.draw(c,g,w,h,t+=.04);
    last=w+'x'+h+' '+g.page+' '+(g.overlay?.kind||'')+' '+label;
    for(const q of g.hits){
       if(['sheet','dismiss','room.floor','hello'].includes(q.id)||q.disabled||q.aliasOf)continue;
       assert.ok(q.x>=-.5&&q.y>=-.5&&q.x+q.w<=g.l.W+.5&&q.y+q.h<=g.l.H+.5,last+' outside '+q.id);
       const f=L.find(g,q.x+q.w/2,q.y+q.h/2);assert.equal(f?.id,q.id,last+' covered '+q.id)
    }
 }
 function tap(id){
   view(id);const q=g.hits.find(a=>a.id===id&&!a.disabled);
   assert.ok(q,last+' missing '+id);
   const x=q.x+q.w*.5,y=q.y+q.h*.5;
   if(g.trip&&!g.overlay){
     A.input(g,'down',81,x,y);A.input(g,'up',81,x,y)
   }else{G.down(g,x,y);G.up(g,x,y)}
   inputs++
 }
 tick();G.page(g,'menu');
 tap('letters');tap('letters.list');tap('letters.read.4');tap('letters.go.9');
 assert.equal(g.trip.room.id,11);
 for(let k=0;k<3;k++)tap('interact');
 wait(2.5);assert.equal(g.overlay.k,9);
 tap('letters.letter.5');assert.ok(g.overlay.label.includes('tide clock'));
 tap('letters.list');tap('letters.cards');assert.equal(g.overlay.pick,9);
 tap('letters.card.1');assert.equal(g.overlay.screen,'letter');assert.equal(g.overlay.pick,1);
 tap('letters.list');tap('letters.cards');tap('letters.card.9');assert.equal(g.overlay.k,9);
 tap('letters.favor');
 assert.equal(g.s.deck[0],9);wait(.37);
 tap('build');wait(1.16);assert.equal(T.waiting(g),9);
 tap('letters');assert.equal(g.overlay.k,9);tap('letters.favor');
 assert.ok(g.trip.meet.guest);wait(.43);tap('waveDot');
 assert.equal(g.trip.meet.said,1);tap('closeMeet');
 assert.equal(T.waiting(g),-1);assert.ok(!g.trip);wait(.25);
 tap('letters');tap('letters.read.0');tap('letters.go.0');
 assert.equal(g.post.active,0);tap('letters');tap('letters.cancel');assert.equal(g.post.active,-1);
 tap('letters.close');
 G.page(g,'menu');tap('club');wait(.36);
 tap('room.letters');assert.equal(g.overlay.kind,'letters');
 tap('letters.close');assert.equal(g.overlay.kind,'club');tap('room.close');
 G.page(g,null);S.meet.open(g,12);wait(.22);assert.equal(g.trip.meet.id,12);
 tap('storyMeet');assert.equal(g.overlay.i,0);tap('letters.go.1');
 assert.equal(g.trip.errand,1);tap('storyDrive');assert.ok(!T.driving(g).auto);
 tap('storyDrive');assert.ok(T.driving(g).auto);
 const max=t+28;while(t<max&&!T.driving(g).near)tick();
 assert.ok(T.driving(g).near);tap('storyDrive');wait(2.3);assert.equal(g.overlay.k,1);
 tap('letters.visit');assert.equal(T.near(g),0);
 tap('storyFerry');assert.equal(g.trip.craft.ferry.to,4);
 view('on ferry');wait(15);assert.ok(T.driving(g).near);
 tap('storyDrive');assert.equal(T.near(g),4);
 tap('storyDock');assert.equal(g.overlay.k,9);
 tap('letters.close');tap('closeWalk');wait(.32);
 // Both stamp orders must remain accessible after the second decision.
 const p=g.post;for(let k=11;k>=0;k--)if(!p.marks[k]){p.marks[k]={at:17,prev:-1};p.order.push(k)}
 T.attach(g);tap('letters');
 for(let i=0;i<6;i++){
    tap('letters.read.'+i);let k=g.overlay.k;assert.equal(B.owner(k),i);
    tap('letters.stamp.'+(k^1));assert.equal(g.overlay.k,k^1);
    tap('letters.rewrite');assert.equal(g.overlay.screen,'letter');
    tap('letters.list')
 }
 tap('letters.cards');view('all postcards');
 for(let k of [3,4,11,0]){
    tap('letters.card.'+k);assert.equal(g.overlay.k,k);
    assert.ok(G.key(g,'p'));assert.equal(g.overlay.pick,k)
 }
 assert.ok(G.key(g,'Escape'));assert.equal(g.overlay.screen,'list');
 tap('letters.close');global.gc?.()
}
console.log('Letters and waterfront',views,'views,',inputs,'pointer actions,',sizes.length,'screen sizes.');
