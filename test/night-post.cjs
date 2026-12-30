'use strict';
// Night Post is optional. The first trip starts from a new game. Fixtures
// below cover the other recipients, both film endings and every ferry leg.
const assert=require('node:assert/strict'),E=require('../render/env.cjs');
const {Sky:S}=E,{game:G,postbag:B,letters:T,roam:A,quay:U,helm:H,layout:L,vault:V,rules:R}=S;
const all=process.argv.includes('all');
const sizes=all?[[320,480],[375,667],[390,844],[412,915],[844,390],[568,320],[1024,768],[768,1024],[820,800],[1280,720],[1920,1080],[1440,900],[2440,1080]]:
  [[320,480],[390,844],[844,390],[1366,768]];
let g,w=1366,h=768,t=0,lastSave=null,loads=0,landings=0,taps=0,views=0,triangles=0;
const frame=(dt=1/30)=>G.frame(g,w,h,t+=dt);
function wait(n=.25){const until=t+n;while(t<until)frame()}
function until(when,n){
  const end=t+n;while(!when()&&t<end)frame();
  assert.ok(when(),'Timed out '+when)
}
const key=k=>assert.ok(G.key(g,k),'Key '+k+' on '+(g.overlay?.screen||g.page));
function fixture(order=Array.from({length:12},(_,k)=>k),film=1){
  const p=B.load();p.order=order;
  for(const k of order)p.marks[k]={at:17,city:0,prev:-1,film:k===11?film:1};
  return p
}
function restore(){
   const saved=JSON.parse(JSON.stringify(G.encode(g)));
   const copy=V.read(V.archive(g));assert.ok(copy);
   assert.deepEqual(copy.post,saved.letters);
   assert.deepEqual(copy.s.parcels,g.s.parcels);
   const pass=V.pass(g.s);assert.ok(V.readPass(pass));
   assert.equal(V.pass({...g.s,parcels:0}),pass);
   assert.equal(V.readPass(pass).parcels,undefined);
   g=G.make(saved);frame();
   assert.deepEqual(g.post,saved.letters);
   assert.equal(g.s.parcels,saved.letters.parcels);loads++
}
function state(){
   const a=G.encode(g);
   return {run:a.run,bank:a.service.bank,wins:a.wins,best:a.best,deck:g.s.deck.slice(),
      budget:g.s.budget,days:g.s.days,order:g.post.order,active:g.post.active,invite:g.post.invite}
}
function shelf(i,id,part=true){
   assert.equal(B.parcel(g.post,i),id);
   assert.equal(B.parcel(g.s,i),id);
   const msg=B.gifts[id][2][i];
   assert.ok(msg);assert.equal(B.thanks(g.post,i),msg);
   if(g.post.active<0&&g.post.invite<0){
      const reply=B.giftLabel(id)+'? '+msg;
      assert.equal(B.line(g.post,B.host(i)),reply);
      assert.equal(B.line(g.post,B.host(i),true),reply)
   }
   if(!part)return;
   const parts=[];U.parts(g.s,parts);
   const matches=parts.filter(q=>q.n===-50-i);assert.equal(matches.length,1);
   const q=matches[0];assert.equal(q.key,'parcel/'+i+'/'+id);
   assert.ok(q.data.every(Number.isFinite));assert.equal(q.data.length%10,0);
   assert.ok(q.data.length/10<1200,'Static mesh budget '+id);
   triangles+=q.data.length/10;
   const again=[];U.parts(g.s,again);assert.equal(again.find(v=>v.key===q.key),q)
}
// Echo's bus and Oat's bread boat need no card draw or prior run.
g=G.make(null,{save:v=>lastSave=v});frame();key('v');key('2');
for(const k of [1,3]){
   if(k===3){assert.ok(G.perform(g,'letters.letter.1'));key('2')}
   until(()=>T.driving(g)?.near,25);key('z');
   until(()=>g.overlay?.screen==='reply',4);
   assert.equal(g.overlay.k,k);
   if(k===1)assert.equal(T.click(g,'letters.post'),false)
}
assert.equal(g.service.bank,4);
const start=state(),before=S.scene.key(g.s);
key('h');assert.equal(g.overlay.pick,0);
assert.equal(T.click(g,'letters.to.1'),false);
assert.equal(T.click(g,'letters.to.5'),false);
key('Escape');assert.equal(g.overlay.k,3);
assert.equal(g.overlay.screen,'reply');key('h');key('Enter');
assert.equal(T.near(g),0);assert.equal(g.trip.receipt.i,0);
shelf(0,3);assert.deepEqual(state(),start);
assert.notEqual(S.scene.key(g.s),before);
assert.equal(B.parcel(lastSave.letters,0),3);
assert.ok(S.scene.blocks(g.s).parts.some(v=>v.key==='parcel/0/3'));
key('e');key('h');key('z');assert.equal(T.driving(g).ferry.parcel,1);
assert.equal(B.parcel(g.post,1),-1);assert.equal(B.parcel(G.encode(g).letters,1),-1);
key('z');assert.equal(T.driving(g).auto,false);key('z');assert.ok(T.driving(g).auto);
until(()=>T.driving(g)?.near,24);assert.equal(T.driving(g).action,'Deliver');
key('z');assert.equal(T.near(g),1);
shelf(1,1);assert.equal(B.parcel(lastSave.letters,1),1);assert.deepEqual(state(),start);
// Walking HUD is cached in the browser. A reaction must clear even while
// the player stands perfectly still, and must track a turn of the head.
{
   const presenter=S.performance.presenter({paint(){},hide(){}},{}),{c}=E.init(w,h);
   wait(.65);assert.equal(presenter(g,c),false);assert.equal(presenter(g,c),true);
   g.trip.yaw+=.17;frame();assert.equal(presenter(g,c),false);
   assert.equal(presenter(g,c),true);wait(T.receiptTime);
   assert.equal(presenter(g,c),false);assert.equal(presenter(g,c),true)
}
A.leave(g);wait();restore();G.start(g,3359,2);wait();
assert.equal(g.post.tours,1);shelf(0,3);shelf(1,1);restore();
key('v');key('1');key('h');key('Enter');shelf(1,1);
assert.equal(T.near(g),1);assert.equal(g.service.bank,4);
key('e');key('h');key('z');A.leave(g);wait();restore();shelf(0,3);
// Invalid input cannot manufacture a stamp, a recipient or an object.
for(const illegal of ['1',2.5,NaN,Infinity,-3,0,1<<24,13,14,15,1,16*3,1<<20]){
   const p=fixture([0,2]);
   assert.equal(B.load({...p,parcels:illegal}).parcels,undefined,'Rejected '+illegal)
}
assert.equal(B.load({...fixture([0,2]),parcels:0xf0013}).parcels,0x13);
// Check physical object, voice and save for every gift/recipient pair.
const stories=new Set();
for(let id=0;id<B.gifts.length;id++){
   const k=B.giftKey(id),from=B.owner(k),film=id===12?2:1;
   const m=new S.mesh.Mesh();U.miniature(m,id);
   assert.ok(m.data.length&&m.data.every(Number.isFinite));
   for(let i=0;i<6;i++){
      if(i===from)continue;
      g=G.make({letters:fixture(undefined,film)});frame();const earlier=state();
      assert.ok(T.show(g,from,'reply',k));key('h');key(''+(i+1));key('Enter');
      assert.equal(T.near(g),i);assert.ok(S.footpaths.canStand(g.s,g.trip.x,g.trip.z));
      shelf(i,id);stories.add(B.thanks(g.post,i));assert.deepEqual(state(),earlier);
      restore();shelf(i,id,false);
      if(id===11||id===12){
         g.post.marks[11].film=3-film;restore();
         shelf(i,id,false);assert.notEqual(B.giftId(g.post,11),id)
      }
   }
}
assert.equal(stories.size,65);
// Replacement is explicit. Selecting a pier, boarding, cancelling, or
// restoring the old landmark cannot remove a previously delivered gift.
g=G.make({letters:fixture()});frame();
assert.ok(T.show(g,0,'reply',0));key('h');key('2');key('Enter');shelf(1,0);
const first=S.scene.blocks(g.s);assert.ok(first.parts.some(v=>v.key==='parcel/1/0'));
assert.ok(T.show(g,0,'reply',1));key('h');key('2');key('z');wait(.46);
assert.equal(T.driving(g).ferry.parcel,1);A.leave(g);wait();restore();shelf(1,0);
assert.ok(T.show(g,0,'reply',1));key('h');key('2');key('Enter');shelf(1,1);
const second=S.scene.blocks(g.s);
assert.notEqual(first.key,second.key);assert.ok(!second.parts.some(v=>v.key==='parcel/1/0'));
assert.ok(T.show(g,1,'reply',3));key('Enter');
assert.equal(B.latest(g.post,1),3);shelf(1,1);restore();
g.post.active=4;g.post.unread=-1;
assert.ok(T.show(g,2,'reply',5));key('h');key('2');key('Enter');
assert.equal(g.post.active,4);shelf(1,5);
// The mail route may skip other open stops. It follows the real guide.
for(const hz of all?[22,60]:[30])for(let src=0;src<6;src++)for(let dst=0;dst<6;dst++){
   if(src===dst)continue;
   const id=2*src+dst%2;g=G.make({letters:fixture()});frame();
   assert.ok(T.show(g,src,'reply',id));key('h');key(''+(dst+1));key('z');
   assert.ok(T.driving(g).goal.endsWith(B.person(dst)));
   const end=g.now+27;
   while(!T.driving(g).near&&g.now<end){
      H.tick(g,g.now+=1/hz,1/hz,()=>0);
      assert.ok(H.water(g.s,g.trip.x,g.trip.z))
   }
   assert.ok(T.driving(g).near);assert.equal(B.parcel(g.post,dst),-1);
   key('z');assert.equal(T.near(g),dst);shelf(dst,id,false);landings++
}
// Follow real hit tests, including first delivery, a swap, back, arrow
// selection, returning from the shelf, and touch-only disembarkation.
for([w,h] of sizes){
  const {c}=E.init(w,h),n=w+'x'+h;
  g=G.make({letters:fixture([1,2]),settings:{follow:w%2===0?1:0}});
  g.touchDevice=w<900;g.still=h<=500;frame();
  const ink=c.fillText.bind(c),words=[];
  c.fillText=(label,...args)=>{words.push(label);return ink(label,...args)};
  function view(){
     words.length=0;views++;G.draw(c,g,w,h,t+=.04);
     const receipt=g.trip?.receipt;
     if(!g.overlay&&receipt&&T.near(g)===receipt.i&&t-receipt.at<5){
        const expected=B.thanks(g.post,receipt.i);
        assert.ok(words.join(' ').includes(expected),n+' lost acknowledgment '+expected)
     }
     for(const q of g.hits){
        if(q.disabled||q.aliasOf||['sheet','dismiss','hello'].includes(q.id))continue;
        assert.ok(q.x>=-.5&&q.y>=-.5&&q.x+q.w<=g.l.W+.5&&q.y+q.h<=g.l.H+.5,n+' outside '+q.id);
        const found=L.find(g,q.x+q.w/2,q.y+q.h/2);
        assert.equal(found?.id,q.id,n+' covered '+q.id)
     }
  }
  function tap(id){
     view();const q=g.hits.find(q=>q.id===id&&!q.disabled);
     assert.ok(q,n+' missing '+id);
     const x=q.x+q.w/2,y=q.y+q.h/2;
     if(g.trip&&!g.overlay){A.input(g,'down',39,x,y);A.input(g,'up',39,x,y)}
     else {G.down(g,x,y);G.up(g,x,y)}
     taps++
  }
  tap('letters');tap('letters.read.0');tap('letters.post');view();
  assert.equal(g.hits.filter(q=>q.id.startsWith('letters.to.')&&!q.disabled).length,1);
  tap('letters.reply');tap('letters.post');tap('letters.to.1');
  tap('letters.send');wait(.53);shelf(1,1,false);
  tap('storyDock');tap('letters.post');tap('letters.to.0');tap('letters.carry');
  wait(.33);tap('storyDrive');tap('storyDrive');
  until(()=>T.driving(g)?.near,22);tap('storyDrive');wait(.57);
  assert.equal(T.near(g),0);shelf(0,2,false);view();
  restore();shelf(1,1,false);shelf(0,2,false);
  g=G.make({letters:fixture()});frame();tap('letters');tap('letters.read.5');
  tap('letters.stamp.11');tap('letters.post');key('ArrowDown');assert.equal(g.overlay.pick,0);
  key('ArrowUp');assert.equal(g.overlay.pick,4);tap('letters.to.1');tap('letters.send');
  wait(.7);view();shelf(1,11,false);global.gc?.()
}
console.log('Night Post',stories.size,'distinct reactions,',loads,'restores,',landings,
  'ferry crossings,',views,'views,',taps,'pointer actions,',sizes.length,'screen sizes,',triangles,'finite triangles checked.');

