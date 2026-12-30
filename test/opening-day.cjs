'use strict';
// The stories themselves are completed through controls in residents.cjs.
// Here we start with an earned stamp, move to two fresh cities and verify
// the hand, address and on-street encounter for every kind of opening.
const E=require('../render/env.cjs'),ok=require('node:assert/strict');
const {Sky:S}=E,{rules:R,game:G,postbag:B,letters:T,opening:O,footpaths:F,dots:D,vault:V,roam:A,frequency:Q}=S;
let g,t=0,w=1308,h=734,branches=0,points=0,clicks=0,traces=0,vertices=0,ending;
const time=(sec=.27)=>{const until=t+sec;while(t<until)G.frame(g,w,h,t+=1/30)};
const key=k=>{ok.ok(G.key(g,k),'key '+k+' on '+g.page);time()};
const act=k=>{ok.ok(G.perform(g,k),'action '+k+' on '+g.page);time()};
const start=(seed=R.SEED)=>{G.start(g,seed,2);time()};
const ask=q=>Q.resolve(g,q);
function load(){
  const d=G.encode(g);g=G.make(JSON.parse(JSON.stringify(d)));time();
  ok.deepEqual(g.post,d.letters);ok.deepEqual(G.encode(g).run,d.run);
  const transferred=V.read(V.archive(g));ok.ok(transferred);
  ok.deepEqual(transferred.post,g.post);ok.deepEqual(transferred.s.opening,g.s.opening)
}
function resident(k){
  const a=B.load();
  function add(id){
     a.order.unshift(id);
     a.marks[id]={at:17,city:0,prev:id%4>=2?id-2:-1,film:1}
  }
  if((k>>1)%2)add(k-2);
  add(k);g=G.make({letters:a});time();start()
}
function invite(k){
   const card=B.choice(k).card;
   if(k===11&&g.post.tours>1)g.post.marks[k].film=2;
   const current=g.s.deck[0]===card,hand=g.s.deck.slice();
   ok.ok(T.canFavor(g,k),'invite '+k);
   ok.ok(T.show(g,k>>1,'reply',k));
   key('f');ok.equal(g.post.invite,k);ok.equal(g.s.deck[0],card);
   if(current)ok.deepEqual(g.s.deck,hand);
   ok.ok(!g.s.opening);
   ok.match(ask('Who did I invite?').body,/Build one/);
   ok.ok(!T.canFavor(g,k));load()
}
function install(k,prev=-1){
   const n=R.options(g.s,B.choice(k).card).find(v=>v.n!==prev&&!v.blocked)?.n;
   ok.ok(n>=0);G.chooseSite(g,n);time();
   const control=R.clone(g.s);ok.ok(R.act(control,'build',n));
   act('build');time(.72);
   ok.equal(g.s.lastSite,n);
   ok.deepEqual(R.save(g.s),R.save(control),'No extra draws or paid effects');
   ok.deepEqual(g.s.opening,{n,k});
   ok.equal(g.post.marks[k].shop.prev,prev);ok.equal(T.waiting(g),k);
   ok.equal(V.pass(control),V.pass(g.s),'No meeting included in tour code');
   ok.ok(!V.readPass(V.pass(g.s)).opening);
   load();
   const current=g.s.opening;ok.equal(current.n,n);
   ok.ok(S.scene.blocks(g.s).parts.includes(O.display(current)));
   ok.ok(!S.scene.key(control).includes('stall'));
   const guide=ask('Who remembers me?');
   ok.ok(guide.body.includes(B.person(k>>1)));ok.ok(guide.body.includes(R.spots[n].name));
   ok.equal(guide.choices[0].act,'opening');
   ok.equal(ask('Where is '+B.person(k>>1)+'?').choices[0].act,'opening');
   if(prev<0){key('v');ok.equal(g.overlay.k,k);ok.equal(g.overlay.screen,'reply');key('f')}
   else{ok.ok(Q.execute(g,guide.choices[0]));time()}
   const r=g.trip;
   ok.ok(r.meet?.guest);ok.equal(r.meet.id,B.host(k>>1));ok.equal(T.waiting(g),-1);
   const speech=S.meet.description(g);
   ok.ok(speech.includes('E to '+O.verbs[k].toLowerCase()));
   ok.ok(speech.includes(B.counter(g.post,k)));if(prev>=0)ok.ok(speech.includes(R.spots[prev].name));
   const cam=A.camera(g,w,h),o=O.guest(current),at=O.view(current);
   ok.ok(F.canStand(g.s,at.x,at.z));ok.ok(F.canStand(g.s,o.x,o.z));
   const dir=[o.x-cam.eye[0],o.y+o.scale*1.44-cam.eye[1],o.z-cam.eye[2]];
   const len=Math.hypot(...dir),target=D.pick(g.s,cam,g.now,dir.map(q=>q/len));
   ok.equal(target?.seed,o.seed,'Unobstructed portrait '+k+' at '+R.spots[n].name);clicks++;
   for(let i=1;i<=3;i++){
      key('e');ok.ok(S.meet.description(g).includes(B.counter(g.post,k,i)));
      const view=A.camera(g,w,h),effects=[],idle=[];
      O.animate(current,effects,view,t+.51);
      O.animate(current,idle,view,t+3);
      O.animate(current,idle,{social:{...view.social,still:true}},t);
      ok.equal(idle.length,0);ok.equal(effects.length,1);
      ok.ok(effects[0].length>0&&effects[0].length%10===0&&effects[0].every(Number.isFinite));
      if(k===11&&i===1){
         ok.equal(view.social.film,prev<0?1:2);
         if(prev<0)ending=effects[0].length;else ok.notEqual(effects[0].length,ending)
      }
      vertices+=effects[0].length/10
   }
   key('ArrowRight');ok.ok(!r.meet.guest);
   if(B.choice(k).card!==B.host(k>>1))ok.equal(r.meet.id,B.choice(k).card);
   else ok.notEqual(r.meet.id,B.host(k>>1));
   key('ArrowLeft');ok.ok(r.meet.guest);
   key('v');ok.equal(g.overlay.k,k);key('Escape');
   key('w');ok.ok(!r.meet);ok.ok(F.canStand(g.s,r.x,r.z));ok.equal(A.locate(r),n);
   const spot=O.spot(current),walk=A.camera(g,g.l.W,g.l.H);
   for(const p of [[spot.x,.164,spot.z],[o.x,o.y+o.scale*1.44,o.z]]){
      const [x,y]=walk.proj(p);
      let selection=S.places.target(g,x,y);
      // A pedestrian can briefly cross between a walking visitor and the
      // cart. Respect that occlusion and wait for them to pass.
      for(let f=0;f<24&&selection?.title.startsWith('Wave to ');f++){
         time(.32);selection=S.places.target(g,x,y)
      }
      ok.equal(selection?.title,'Meet '+B.person(k>>1),'Pick '+k+' at '+[x,y]+' got '+selection?.title);
      if(p[0]===spot.x){ok.ok(selection.run());time();ok.ok(g.trip.meet.guest);key('Escape')}
      traces++
   }
   key('r');load();ok.equal(T.waiting(g),-1);ok.equal(g.s.opening.n,n);
   ok.ok(!T.canFavor(g,k));ok.ok(!T.openShop(g,k^1));
   ok.ok(V.visit(g,V.pass(g.s)));time();ok.ok(!g.s.opening&&!T.openShop(g,k));A.leave(g);time();
   ok.equal(g.s.opening.k,k);branches++;
   return n
}
for(let k=0;k<12;k++){
  resident(k);invite(k);const n=install(k);
  start(93281);load();
  ok.equal(g.post.invite,-1);ok.ok(!g.s.opening);
  ok.ok(ask('What happened last time?').body.includes(R.spots[n].name));
  invite(k);install(k,n);
  // A fabricated sender or address must never inject geometry on load.
  const broken=G.encode(g);
  broken.letters.marks[k].shop.n=17;
  const rebuilt=G.make(broken);ok.ok(!rebuilt.s.opening);
  const bad=G.encode(g);bad.letters.invite=402;
  ok.ok(!G.make(bad).s.opening);
  const n2=g.s.opening.n;
  for(let i=0;i<12&&!R.openCity(g.s);i++){
     const q=R.quote(g.s);act(q.blocked?'pass':'build')
  }
  ok.ok(R.openCity(g.s));
  if(g.page==='victory'){time(.42);act('continue')}
  const next=(B.choice(k).card+4)%10;
  act('pickCard'+next);G.chooseSite(g,n2,true);time();act('build');
  ok.equal(g.s.slots[n2],next);ok.ok(!g.s.opening);load();ok.ok(!g.s.opening);
  if(k%3===2)global.gc?.()
}
const letterless=G.make();
ok.ok(!letterless.s.opening&&Q.resolve(letterless,'Who remembers me?').body.includes('Echo'));
ok.ok(Q.resolve(letterless,'Do you remember me?').body.includes('Scout'));
// The confirmation includes the same information for keyboard and screen reader users.
for(const [player,keep] of [[letterless,/best score and win count/],[g,/letters, piers and records/]]){
   const replay={...player,hits:[],nextMode:player.s.mode,nextSeed:player.s.seed,page:'confirm'};
   S.panels.render(E.init(390,844).c,replay,{mobile:true,W:390,H:844});
   ok.match(replay.hits.find(q=>q.id==='confirm').label,keep)
}
if(process.argv.includes('all')){
  for(const id of R.cards.keys())for(const p of R.spots)if(p.core<0){
     const a=R.fresh(R.SEED,2);
     a.slots[p.n]=id;
     let site={n:p.n,k:id};
     const v=O.view(site),o=O.guest(site),cart=O.spot(site);
     for(const stage of [0,3]){
        a.stage=stage;
        for(let i=-2;i<=2;i++)for(let j=-4;j<=4;j++){
           const x=cart.x+.037*i,z=cart.z+.036*j;
           ok.ok(F.canStand(a,x,z));ok.ok(Math.abs(F.ground(a,x,z)-.043)<.024);points++
        }
        a.opening=site;
        ok.ok(!F.canStand(a,cart.x,cart.z));ok.ok(F.canStand(a,o.x,o.z));ok.ok(F.canStand(a,v.x,v.z));
        for(let j=-4;j<=4;j++)ok.ok(F.canStand(a,p.x-.317,cart.z+j*.049));
        delete a.opening
     }
     if(p.n%9===0)global.gc?.()
  }
}
console.log('Opening Day',branches,'real builds,',clicks,'unobstructed portraits,',traces,'walking interactions,',vertices,'finite triangles,',points,'curb samples.')
