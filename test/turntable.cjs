'use strict';
// Exercise the record through the real club, using a controllable media
// clock. This test has no speaker output and does not require a browser.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {Sky:S}=E,{game:G,club:C,layout:L,turntable:T}=S;
let ctx,track,created=0,checks=0;
const node=(extra={})=>({connect(dest){this.dest=dest;return dest},disconnect(){this.dest=null},...extra});
const param=()=>({value:1,setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v}});
class Context{
  constructor(){ctx=this;this.currentTime=0;this.destination={};this.gains=[];this.state='running'}
  createGain(){let g=node({gain:param()});this.gains.push(g);return g}
  createDynamicsCompressor(){return node({threshold:param(),ratio:param()})}
  createMediaElementSource(a){this.player=a;return this.stream=node({})}
  createAnalyser(){return node({frequencyBinCount:512,getByteFrequencyData(buf){buf.fill(110)}})}
  createBuffer(){return {copyToChannel(){}}}
  createBufferSource(){return node({start(){}})}
  createStereoPanner(){return node({pan:param()})}
}
globalThis.window={AudioContext:Context};
globalThis.Audio=class Media{
  constructor(){track=this;created++;this.paused=true;this.currentTime=0;this.readyState=0;this.events={}}
  addEventListener(k,f){this.events[k]=f}
  emit(k){this.events[k]?.()}
  play(){this.paused=false;this.ended=false;if(!this.readyState){this.readyState=4;this.emit('loadedmetadata')}this.emit('playing');return Promise.resolve()}
  pause(){this.paused=true;this.emit('pause')}
  load(){}
  removeAttribute(k){this[k]=''}
};
const z=S.audio.instrument(),cmd=z.record;
assert.equal(cmd().state,'idle');assert.equal(ctx,undefined);
const game=G.make(null,{record:cmd,mute:b=>z.mute(b)}),t=game;
const tick=()=>z.tick(true,null,0,false,t);
G.frame(t,1100,730,.5);C.open(t,true);C.jukebox(t);
assert.equal(ctx,undefined);assert.equal(created,0);
const key=k=>assert.ok(G.key(t,k),k);
key(' ');tick();
assert.equal(cmd().state,'playing');assert.equal(created,1);
assert.equal(track.src,'the-1212.mp3');assert.equal(track.preload,'none');assert.equal(cmd('levels')[2],110);
const [master,score,fx,disc]=ctx.gains;
assert.equal(score.gain.value,0);assert.ok(disc.gain.value>0);
track.currentTime=15.25;key('ArrowRight');assert.equal(track.currentTime,25.25);
key('ArrowLeft');assert.equal(track.currentTime,15.25);
key('r');assert.ok(track.loop);key('r');assert.ok(!track.loop);
key('m');assert.equal(master.gain.value,0);key('m');assert.ok(master.gain.value>0);
key('p');tick();assert.equal(cmd().state,'paused');assert.equal(score.gain.value,0);assert.equal(disc.gain.value,0);
cmd('hidden',true);cmd('hidden',false);assert.ok(track.paused);
key(' ');assert.ok(!track.paused);key('Escape');tick();
const clubGain=disc.gain.value;
assert.equal(t.overlay.page,'');assert.equal(cmd().pos,15.25);
key('Escape');tick();assert.equal(t.overlay,null);assert.equal(score.gain.value,0);
assert.ok(disc.gain.value>0&&disc.gain.value<clubGain);
cmd('hidden',true);assert.ok(track.paused);cmd('hidden',false);assert.ok(!track.paused);
assert.equal(cmd().pos,15.25);assert.equal(created,1);
ctx.currentTime=1;z.cue('key65');tick();assert.ok(disc.gain.value<.1);
ctx.currentTime=5;tick();assert.ok(disc.gain.value>.5);
z.configure({music:0});tick();assert.equal(disc.gain.value,0);assert.ok(fx.gain.value>0);
z.configure({music:5});tick();assert.ok(disc.gain.value>0);
track.currentTime=132;track.ended=true;track.paused=true;track.emit('ended');tick();
assert.equal(cmd().state,'ended');assert.equal(disc.gain.value,0);assert.ok(score.gain.value>0);
cmd('play');tick();assert.equal(track.currentTime,0);assert.equal(created,1);
track.currentTime=33;cmd('stop');tick();assert.equal(cmd().pos,0);assert.ok(track.paused);assert.ok(score.gain.value>0);
cmd('play');assert.equal(track.currentTime,0);
const broken=track;track.emit('error');tick();assert.equal(cmd().state,'error');assert.ok(score.gain.value>0);
cmd('play');assert.notEqual(track,broken);broken.emit('error');assert.equal(cmd().state,'playing');
cmd('stop');tick();
const sizes=[[320,480],[390,844],[568,320],[844,390],[768,1024],[900,900],[1366,768],[1920,1080]];
for(let [w,h] of sizes){
 const g=G.make(null,{record:cmd,mute:b=>z.mute(b)}),{c,img}=E.init(w,h);
 let now=.32;
 const draw=()=>G.draw(c,g,w,h,now+=.32);
 function check(){
    draw();
    for(const q of g.hits){
       if(q.id==='dismiss'||q.id==='sheet'||q.disabled)continue;
       assert.ok(q.x>=0&&q.y>=0&&q.x+q.w<=g.l.W+.01&&q.y+q.h<=g.l.H+.01,q.id+' bounds');
       assert.equal(L.find(g,q.x+q.w/2,q.y+q.h/2).id,q.id,q.id+' target');checks++
    }
 }
 const tap=(k,part=.5)=>{
    draw();let q=g.hits.find(z=>z.id===k);assert.ok(q&&!q.disabled,k);
    let x=q.x+part*q.w,y=q.y+q.h/2;
    G.down(g,x,y);G.up(g,x,y)
 };
 G.frame(g,w,h,now);C.open(g,true);tap('room.record');check();
 assert.equal(g.overlay.page,'jukebox');
 const history=JSON.stringify(G.encode(g).run);
 tap('room.track.toggle');assert.ok(!track.paused);check();
 tap('room.track.repeat');assert.ok(cmd().repeat);check();
 tap('room.track.seek');assert.ok(Math.abs(cmd().pos-66)<.5);
 const rail=g.overlay.rail,box=g.hits.find(p=>p.id==='room.track.seek'),cy=box.y+box.h/2;
 G.down(g,rail.x+5,cy);G.move(g,rail.x+rail.w*.81,cy);G.up(g,rail.x+rail.w*.81,cy,true);
 assert.equal(g.overlay.scrub,null);assert.ok(Math.abs(cmd().pos-66)<.5);
 G.down(g,rail.x+5,cy);G.move(g,rail.x+rail.w*.83,cy);G.up(g,rail.x+rail.w*.83,cy);
 assert.ok(Math.abs(cmd().pos-109.56)<.05);
 tap('room.track.repeat');assert.ok(!cmd().repeat);tap('room.track.floor');assert.equal(g.overlay.page,'');
 assert.equal(cmd().state,'playing');assert.ok(G.key(g,'j'));tap('room.track.toggle');check();assert.ok(track.paused);
 tap('room.track.stop');check();assert.equal(cmd().state,'idle');assert.equal(JSON.stringify(G.encode(g).run),history);
 assert.equal(S.sleeve.sleeve().width,240);assert.equal(S.sleeve.sleeve(),S.sleeve.sleeve())
}
console.log('Jukebox. '+checks+' targets at '+sizes.length+' sizes. Transport, crossfade, seek, mute, visibility, resume, error recovery and city handoff passed.');

async function flipSide(){
   const {postbag:B,pressing:P}=S;
   let exportFile,cover;
   const q=G.make(null,{record:cmd,mute:b=>z.mute(b),file:(...a)=>exportFile=a,download:(pic,file)=>cover={pic,file}});
   const press=k=>assert(G.key(q,k),'missing '+k+' on '+q.page+' '+q.overlay?.page);
   const step=(dt=.32)=>G.frame(q,1280,720,q.now+dt);
   const wait=async()=>{
      if(q.cutting)await q.cutting.work;
      await new Promise(resolve=>setImmediate(resolve));step()
   };
   step();G.page(q,'menu');press('g');press('j');step();
   const first=G.encode(q).run;
   press('b');step();assert(q.trip.duet?.fromJukebox);
   for(const k of '5316'){press(k);step(.16)}
   press('s');step(2.66);assert.equal(q.tune,'5316');
   press('b');assert(q.overlay?.cutting);assert.equal(q.trip,null);assert.equal(q.overlay.page,'jukebox');
   await wait();const side=cmd().side;
   assert.equal(side.theme,'5316');assert.equal(side.piers.length,0);
   assert.equal(side.duration,21);assert.equal(cmd().state,'playing');
   assert.ok(track.src.startsWith('blob:'));assert.equal(side.wave.length,3704444);
   const head=new DataView(side.wave.buffer);
   assert.equal(head.getUint32(24,true),44100);assert.equal(head.getUint16(22,true),2);
   assert.equal(head.getUint16(34,true),16);
   track.currentTime=4.8;press('ArrowRight');assert.equal(cmd().pos,7.8);
   track.currentTime=20.7;press('ArrowRight');assert.equal(cmd().pos,20.85);
   track.currentTime=21;track.ended=true;track.paused=true;track.emit('ended');step();assert.equal(cmd().state,'ended');assert.equal(cmd().pos,21);
   press(' ');assert.equal(cmd().pos,0);assert.equal(cmd().state,'playing');
   press('k');assert.equal(exportFile[2],'audio/wav');assert.equal(exportFile[1],side.wave);
   press('c');await wait();assert.equal(cover.pic.width,2400);assert.equal(cover.pic.height,2400);
   assert.equal(cover.file,exportFile[0].replace('.wav','.png'));
   let checks=0;
   function layout(size,flip=false){
      const [w,h]=size,{c}=E.init(w,h);
      G.draw(c,q,w,h,q.now+.24);
      const hits=q.hits.filter(s=>!['dismiss','sheet'].includes(s.id));
      for(const a of hits){
         assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<q.l.W+.01&&a.y+a.h<q.l.H+.01,a.id+' cropped on '+w);
         const x=a.x+a.w*.5,y=a.y+a.h*.5;
         assert.equal(L.find(q,x,y)?.id,a.id,'unreachable '+a.id);
         for(const f of hits)if(a!==f){
            const dw=Math.min(f.x+f.w,a.x+a.w)-Math.max(f.x,a.x),dh=Math.min(f.y+f.h,a.y+a.h)-Math.max(f.y,a.y);
            assert(!(dw>1&&dh>1),w+' '+f.id+' vs '+a.id)
         }
         checks++
      }
      assert.equal(hits.some(a=>a.id==='room.track.cover'),!flip);
      const b=hits.find(x=>x.id==='room.track.seek');
      G.down(q,b.x+b.w*.5,b.y+b.h*.5);G.up(q,b.x+b.w*.5,b.y+b.h*.5);
      assert.ok(Math.abs(cmd().pos-(flip?66:10.5))<.01);
   }
   for(const pair of sizes)layout(pair);
   press('b');assert(!cmd().side&&cmd().state==='playing');assert.equal(track.src,'the-1212.mp3');
   for(const pair of sizes)layout(pair,true);
   press('b');assert.equal(cmd().side,side);press('s');press('Escape');press('Escape');step();
   assert.deepEqual(G.encode(q).run,first);assert.equal(q.page,'menu');
   press('x');step();press('z');step();press('b');step();assert(q.overlay.returnPiano&&q.trip.duet);
   press('Escape');assert(!q.overlay);assert.equal(q.trip.duet.phrase,'5316');
   press('Escape');press('r');step();
   assert.deepEqual(G.encode(q).run,first);
   assert.equal(S.vault.read(S.vault.archive(q)).tune,'5316');
   assert(!JSON.stringify(G.encode(q)).includes('wave'));
   const p=B.load();
   p.order=Array.from({length:12},(_,i)=>i);for(const k of p.order)p.marks[k]={at:10,city:0,prev:-1,film:2};
   const ids=[2,0,7,5,12,8];q.post=p;
   for(let k=0;k<6;k++){
      assert(B.give(p,ids[k],k));const plan=P.plan(q);
      assert.equal(plan.parts.length,k+1);
      assert(P.chart(plan).length>P.chart(side).length)
   }
   S.letters.attach(q);press('g');press('j');step();press('b');assert(q.cutting);await wait();
   assert.deepEqual(cmd().side.parts,ids);assert(!Buffer.from(cmd().side.wave).equals(Buffer.from(side.wave)));
   assert.equal(cmd().side.piers.length,6);press('s');press('b');
   assert(!cmd().side);
   const plans=new Set();
   for(let n=0;n<4096;n++){
      q.tune=n.toString(8).padStart(4,'0').split('').map(i=>Number(i)+1).join('');
      const a=P.plan(q);plans.add(a.key);
      if(n%127===0)for(const [t,m,d,v,gain,pan] of P.chart(a)){
         assert(t>=0&&t<P.duration&&d>0&&m>19&&m<=100&&gain>0&&gain<.35&&Math.abs(pan)<=1,v+' out of bounds')
      }
   }
   assert.equal(plans.size,4096);
   press('b');const job=q.cutting;press('Escape');press('Escape');await job.work;await wait();
   assert(!cmd().side);assert.equal(cmd().state,'idle');
   console.log('Side B. Two visits, six pier parts, 4096 unique scores, '+checks+' targets. Saved stereo WAV, cover, side change, cancellation and same city verified.')
}
flipSide().catch(e=>{console.error(e);process.exitCode=1});
