'use strict';
// Full playthrough of all twelve letters. This uses real cards, room
// switches, steering, puzzles and the projector, never injected completions.
const assert=require('node:assert/strict'),env=require('../render/env.cjs');
const {Sky:S}=env,{game:G,postbag:B,letters:T,roam:A,rules:R,vault:V,club:C}=S;
const mask=g=>B.signature(g.post);
const w=1366,h=768;
let g=G.make(),t=0,actions=0,boots=0;
const frame=(dt=.05)=>G.frame(g,w,h,t+=dt);
const wait=(dt=.2)=>{const end=t+dt;while(t<end)frame(1/24)};
function until(test,sec,label){
 const max=t+sec;while(!test()&&t<max)frame(1/24);
 assert.ok(test(),'Timed out on '+label+' in '+g.page)
}
function press(id){actions++;assert.ok(G.perform(g,id),'press '+id+' on '+g.page+' / '+g.overlay?.kind)}
function key(k){actions++;assert.ok(G.key(g,k),'key '+k+' on '+g.page+' / '+g.overlay?.kind)}
function saveAndReturn(){
  const data=JSON.parse(JSON.stringify(G.encode(g)));
  const mask0=mask(g),archive=V.archive(g),copy=V.read(archive);
  assert.ok(copy,'portable save');
  assert.deepEqual(copy.post,g.post);
  assert.equal(mask(copy),mask0);
  const tour=V.readPass(V.pass(g.s));
  assert.equal(tour?.quay||0,mask0);
  assert.deepEqual(tour.history,[]);
  assert.ok(!tour.post&&!tour.letters);
  if(mask0)assert.notEqual(V.pass(g.s),V.pass({...g.s,quay:0}));
  g=G.make(data);frame(.12);
  assert.equal(mask(g),mask0);
  assert.deepEqual(g.post,data.letters);
  assert.deepEqual(R.save(g.s),data.run);
  assert.equal(g.s.quay||0,mask(g));boots++
}
function story(k){
 const i=k>>1;
 assert.ok(T.show(g,i,'letter'));
 assert.equal(g.overlay.screen,'letter');
 if(k%2)key('2');else key('1');
 assert.equal(g.post.active,k)
}
function reply(k,fresh=true,tab=false){
 if(tab){assert.ok(g.overlay.hasMail);key('Enter')}
 else until(()=>g.overlay?.screen==='reply',3.6,'reply '+k);
 const p=g.post,i=k>>1;
 assert.equal(g.overlay.k,k);
 assert.equal(p.active,-1);assert.equal(p.unread,-1);
 assert.ok(p.marks[k]);assert.equal(p.order[0],k);assert.equal(B.latest(p,i),k);
 assert.equal(g.s.quay,mask(g));
 assert.ok(g.overlay.label.includes(B.reply(g.post,k)));
 if(!tab)assert.equal(g.overlay.fresh,fresh);
 assert.ok(B.line(p,B.host(i)));
 console.log('Arrived',k,B.person(i),B.choice(k).place,mask(g));
}
function build(){
 assert.ok(!R.quote(g.s,g.s.deck[0],g.site).blocked);
 press('build');wait(.36)
}
function go(){
 const before=t;
 const a=T.driving(g);
 assert.ok(a.auto&&a.d>2);
 key('z');assert.ok(!T.driving(g).auto);
 key('z');assert.ok(T.driving(g).auto);
 until(()=>T.driving(g).near,23,'drive '+a.k);
 assert.ok(t-before<22&&T.driving(g).d===0);key('z')
}
frame(.13);
const ask=q=>S.frequency.resolve(g,q);
assert.ok(ask('Read my letters').body.includes('Metro Hub'));
assert.ok(ask('Oat').body.includes('Echo'));
assert.ok(ask('air mail').body);
const old=G.encode(g);delete old.letters;
assert.deepEqual(G.make(old).post,g.post);
assert.ok(!T.begin(g,2)&&!T.begin(g,3)&&!T.begin(g,7)&&!T.begin(g,11));
G.page(g,'menu');key('v');assert.equal(g.overlay.i,0);
assert.equal(g.overlay.screen,'letter');key('1');
assert.equal(g.post.active,0);assert.equal(g.page,null);
saveAndReturn();
build();build();
assert.equal(g.s.deck[0],4);assert.ok(R.spots[g.site].water);
build();
assert.equal(T.existing(g,0),g.s.lastSite);
assert.ok(ask('What does Echo need?').body.includes(R.spots[g.s.lastSite].name));
saveAndReturn();key('v');key('1');assert.equal(g.trip.room.id,4);
key('e');assert.ok(g.trip.ride);
assert.equal(g.post.unread,0);
reply(0);const first=g.service.bank;assert.equal(first,2);
assert.ok(B.note(g.post,1).includes('train'));
press('letters.letter.1');assert.equal(g.overlay.i,1);key('Escape');key('r');wait(.2);
build();build();
assert.ok(R.openCity(g.s),'Still reaches utopia with five buildings');
assert.equal(g.s.history.length,5);saveAndReturn();
// Finish every building-based task even if the corresponding card was used.
for(let k=2;k<11;k+=2){
 story(k);
 if(!g.trip){
    assert.ok(R.openCity(g.s));assert.equal(g.s.deck[0],B.choice(k).venue);
    build();key('v');key('1')
 }
 assert.equal(g.trip.room.id,B.choice(k).venue);
 key('e');reply(k);saveAndReturn()
}
assert.equal(B.count(g.post),6);assert.equal(g.post.order.length,6);
assert.equal(g.service.bank,12);
T.show(g,0);press('letters.visit');assert.equal(T.near(g),0);
assert.ok(g.trip.celebration?.letters);
key('z');assert.ok(g.trip.craft.ferry);
go();assert.equal(T.near(g),1);
key('e');assert.equal(g.overlay.k,2);
press('letters.rewrite');key('b');assert.equal(g.overlay.screen,'list');
key('Escape');key('r');wait(.2);
const history=R.save(g.s),prev=B.note(g.post,1);
story(1);go();reply(1);
assert.notEqual(B.note(g.post,1),prev);assert.ok(B.note(g.post,1).includes('bus'));
assert.equal(g.post.marks[2].prev,0);
saveAndReturn();
press('club');assert.ok(g.overlay.bubble.line.includes('roof'));
key('v');assert.equal(g.overlay.screen,'list');key('1');assert.equal(g.overlay.k,1);
key('Escape');assert.equal(g.overlay.kind,'club');key('Escape');
story(3);go();reply(3);assert.equal(g.post.marks[3].prev,1);
saveAndReturn();
story(5);
for(let j=0;j<27&&!g.overlay.end;j++){
 const h=S.activities.hint(g.overlay.game);
 press('jn.select.'+h.index);press('jn.turn.'+h.dir)
}
reply(5,true,true);
saveAndReturn();
story(7);
for(let j=0;j<3;j++){
 key(' ');until(()=>g.trip.ride.index===j+1,5,'balloon '+j)
}
reply(7);saveAndReturn();
story(9);for(let j=0;j<3;j++)key('e');
reply(9);saveAndReturn();
for(const film of [1,2]){
 story(11);until(()=>g.trip.ride.ask,15,'film choice');key(String(film));
 until(()=>g.trip.ride.done,20,'credits');reply(11,film===1);
 assert.equal(g.post.marks[11].film,film);
 assert.ok(B.reply(g.post,11).includes(film===1?'ferry':'moon'));
 saveAndReturn()
}
assert.equal(g.post.order.length,12);
// The album displays exactly these outcomes. Set the print aside before
// starting a second city or changing which version of Echo's pier is live.
const souvenirs=G.make(G.encode(g));G.frame(souvenirs,w,h,1);
assert.ok(T.show(souvenirs));assert.ok(G.key(souvenirs,'p'));
assert.equal(souvenirs.overlay.screen,'cards');
const active=souvenirs.overlay.pick;
assert.ok(G.key(souvenirs,'ArrowDown'));assert.equal(souvenirs.overlay.pick,(active+4)%12);
assert.ok(G.key(souvenirs,'ArrowUp'));assert.equal(souvenirs.overlay.pick,active);
let exported,file;
souvenirs.wire.download=(pic,name)=>{exported=pic;file=name};
assert.ok(G.key(souvenirs,'k'));assert.equal(file,'Effective-Brick-Postcards-12.png');
assert.equal(exported.width,2400);assert.equal(exported.height,1800);
assert.deepEqual(souvenirs.post,g.post);
const plates=new Set();
for(let k=0;k<12;k++)plates.add(S.souvenirs.plate(k).toBuffer('image/png').toString('base64'));
plates.add(S.souvenirs.plate(11,2).toBuffer('image/png').toString('base64'));
assert.equal(plates.size,13);
for(const [mode,limit] of [['walk',4],['dance',4],['wave',2],['heart',2]]){
   const tiles=new Set();
   for(let i=0;i<10000;i++)tiles.add(S.puppets.cel(12,mode,i/59.96));
   assert.equal(tiles.size,limit)
}
if(process.argv.includes('--print')){
   const dest=env.path.join(env.root,'dist');
   env.fs.mkdirSync(dest,{recursive:true});
   env.fs.writeFileSync(env.path.join(dest,'Effective-Brick-Postcards.png'),exported.toBuffer('image/png'))
}
assert.ok(G.key(souvenirs,'Enter'));assert.equal(souvenirs.overlay.k,active);
assert.deepEqual(R.save(g.s),history);
assert.ok(g.service.bank>=24);
const awarded=g.service.bank;
story(1);go();reply(1,false);assert.equal(g.service.bank,awarded);
press('letters.stamp.0');press('letters.visit');assert.equal(B.latest(g.post,0),0);
assert.equal(S.quay.route(g.s,0),1);assert.equal(T.near(g),0);
key('r');wait(.2);saveAndReturn();
const saved=G.encode(g);G.start(g,3359,2);wait(.21);
assert.equal(mask(g),B.signature(saved.letters));
assert.equal(g.post.tours,1);
assert.ok(ask('Does Echo remember?').body.includes('New city'));
assert.ok(ask('night ferry').body.includes('6 piers'));
assert.ok(S.frequency.execute(g,ask('Does Oat remember?').choices[0]));
assert.equal(T.near(g),1);A.leave(g);wait(.25);
const tour=V.pass(g.s);
assert.equal(V.readPass(tour.slice(0,-1)+'3'),null);
assert.equal(V.readPass(tour.slice(0,-6)+'010000'),null);
assert.equal(V.readPass(tour.slice(0,-6)+'000000'),null);
assert.equal(V.readPass(tour.slice(0,-6)+'010101'),null);
assert.ok(V.visit(g,tour));assert.ok(g.s.quay&&g.trip.guest);
assert.equal(T.near(g),-1);assert.ok(!T.show(g));A.leave(g);wait(.25);
const fav=g.post.order.find(k=>T.canFavor(g,k));
assert.ok(fav>=0);
const budget=g.s.budget,days=g.s.days;
T.show(g,fav>>1,'reply',fav);key('f');
assert.equal(g.s.deck[0],B.choice(fav).card);
assert.equal(g.s.budget,budget);assert.equal(g.s.days,days);
assert.ok(!g.post.order.some(k=>T.canFavor(g,k)));saveAndReturn();
assert.equal(g.s.deck[0],B.choice(fav).card);assert.ok(!T.favor(g,fav^1));
assert.ok(!R.act(g.s,'favor',NaN));
const clean=mask(g);
S.chamber.open(g,false);assert.ok(!T.show(g));
assert.ok(!g.s.quay);S.chamber.exit(g);wait(.25);assert.equal(mask(g),clean);
S.visitors.start(g,1);assert.ok(g.trip.home&&!T.show(g)&&!g.s.quay);
A.leave(g);wait(.25);assert.equal(mask(g),clean);
G.start(g,3358,0);wait(.25);assert.ok(!g.post.order.some(k=>T.canFavor(g,k)));
assert.deepEqual(B.load({marks:[false,{at:'4'},{at:32}],order:[-3,1,1,2],active:77}),B.load());
assert.ok(!R.act(g.s,'favor',1));
console.log('12 stamps, 6 active piers, both film endings, five-build win.',actions,'actions,',boots,'save and recovery cycles.');
// Continue the actual rewards into a new city and the late set.
module.exports=G.encode(g);
