'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),{Sky:S}=E;
const {game:G,rules:R,charter:C,roam:A,vault:V,layout:L}=S;
const {play}=require('./charter.cjs');
let valid=0,taps=0,trials=0;
function inspect(board){
   const v=V.pass(board);
   assert(v.length<160);
   const b=V.readPass(v);
   assert(b,v);
   for(const p of ['stage','slots','levels','seed'])assert.deepEqual(b[p],board[p]);
   if(b.charter)for(const p of ['owner','retro','facility','zones','lines','piers','allies','tax','goal','filled','commutes','strain','shortage']){
      assert.deepEqual(b.charter[p],board.charter[p],p)
   }
   assert.equal(V.pass(b),v);
   assert.equal(S.dots.population(b),S.dots.population(board));
   assert.equal(V.readPass(v+'$'),null);assert.equal(V.readPass(v.slice(0,29)),null);
   valid++
}
const show=R.showcase();
for(let i=0;i<48;i++){
   const c=play(13991+i*51,i%3,!!(i%2)).c;
   if(C.free(c)){
      for(let j=0;j<11;j++){
         const n=(j*7+3*i)%30;
         C.act(c,'build',n,j%10);C.act(c,'zone',n,1+j%3);C.act(c,'retro',n,(i+j)%3)
      }
      C.act(c,'line',0,C.encodeLine([17,16,21]));C.act(c,'line',1,C.encodeLine([17,12]))
   }
   inspect(C.city(c));
   const s=i%3===1?show:R.fresh(i*97974987,i%3);
   inspect(s);
   const g=G.make({run:R.save(s),charter:C.save(c),charterOn:true,notebook:{visits:16383,photos:35,secrets:5,lantern:2}});
   const raw=V.archive(g);assert(!raw.includes('settings')&&!raw.includes('mute'));
   assert.equal(V.archive(V.read(raw)),raw);
   const a=JSON.parse(raw);a.state.charter.history=[[33]];
   assert.equal(V.read(JSON.stringify(a)),null);
   a.state.charter=null;a.state.charterOn=false;a.state.run.history=[['build',16]];
   assert.equal(V.read(JSON.stringify(a)),null);
   for(const t of [null,{},-1,raw.slice(1),raw.slice(0,-1),raw.replace('Effective Brick','wire'),raw+'x']){
      assert.equal(V.read(t),null);trials++
   }
}
for(const s of [null,'','#visit/1-0----','%2f','?',false,'a'.repeat(9500),'#visit/1-3-asn-000000000000000000000000000000','#visit/1-5-2b-04520082a593d610cb7000e0000000'])assert.equal(V.readPass(s),null);
const picked=play(13991,0,false).c;
C.act(picked,'line',0,C.encodeLine([17,12]));
const city=G.make({run:R.save(show),charterOn:true,charter:C.save(picked),notebook:{visits:367,photos:19,lantern:2},wins:7});
assert(city.s.charter&&city.s.stage===3);
const json=V.archive(city);
async function main(){
 for(const [w,h] of [[1280,720],[390,844],[322,496],[920,728],[792,956],[1568,490],[434,689]]){
   let stored,previous,payload,url,t=1,accept=true;
   const g=G.make({mute:true,still:false},{save:v=>{stored=v},saved:()=>true,backup:v=>v===undefined?previous:(previous=v,true),
      copy:v=>{url=v;return accept},file:(name,data,mime)=>{payload={name,data,mime}},pick:(_,call)=>call(json)});
   const {img,c}=E.init(w,h);
   const native=process.argv.includes('--render')&&[1280,390].includes(w)?require('./lights-native.cjs')(w,h,{samples:0}):null;
   function draw(id){
      G.draw(c,g,w,h,t+=.41,id&&native?(_,cam,motion)=>{c.drawImage(native.draw(g.s,cam,t,motion),0,0,w,h);native.check()}:()=>{});
      if(id&&native)E.png(img,'vault-'+w+'-'+id);
      for(const v of g.hits)if(!['sheet','stick','dismiss'].includes(v.id)){
        assert(v.x>=-.03&&v.y>=-.03&&v.x+v.w<g.l.W+.03&&v.y+v.h<g.l.H+.03,[v.id,w,h])
      }
   }
   const tap=id=>{
      draw();
      const a=g.hits.find(h=>h.id===id&&!h.disabled);
      assert(a,[id,w,h,g.page,g.council?.page,g.overlay?.kind,g.hits.map(v=>v.id)]);
      const x=a.x+a.w/2,y=a.y+a.h/2;assert.equal(L.find(g,x,y)?.id,id);
      G.down(g,x,y);G.up(g,x,y);taps++
   };
   try{
      draw();tap('build');draw();draw();const before=V.archive(g);
      tap('menu');draw('menu');tap('vault');draw('open');
      tap('vault.save');assert.equal(payload.data,before);assert.equal(payload.mime,'application/json');
      tap('vault.copy');await Promise.resolve();assert.deepEqual(V.readPass(url.slice(url.indexOf('#'))).slots,g.s.slots);
      accept=false;tap('vault.copy');await Promise.resolve();tap('vault.link');assert.equal(payload.data,url);assert.equal(payload.mime,'text/plain');
      assert(!V.preview(g,'bad'));assert.equal(V.archive(g),before);assert(!g.overlay.next);
      tap('vault.load');draw('load');tap('vault.back');assert.equal(V.archive(g),before);
      tap('vault.load');tap('vault.apply');draw();assert.equal(g.mute,true);assert.equal(previous,before);
      assert.equal(V.archive(G.make(stored)),json);assert.equal(V.archive(g),json);
      const original=g.s,live=V.archive(g);
      assert(V.visit(g,V.pass(show)));draw('guest');assert(g.trip.guest&&g.trip.fly&&g.trip.home===original);assert.equal(A.survey(g),-1);
      assert.equal(live,V.archive(g));assert(G.key(g,'y'));draw();assert.equal(live,V.archive(g));
      tap('cc.menu');draw('council');tap('cc.vault');draw('undo');
      tap('vault.undo');tap('vault.apply');draw();assert.equal(V.archive(g),before);
      assert.equal(previous,json);assert(!g.homeBoard&&!g.overlay&&!g.trip);
      assert(G.key(g,'u'));draw();assert(G.key(g,'Escape'));draw();
      assert(V.visit(g,V.pass(city.s)));draw('utopia');assert.equal(before,V.archive(g));assert(g.s.charter&&g.trip.guest);
      assert(G.key(g,'r'));draw();assert.equal(before,V.archive(g));
   }finally{native?.dispose();global.gc?.()}
 }
 console.log({valid,taps,trials,success:'Bidirectional transfer, restore, undo, read-only tours and invalid inputs checked at 7 viewport sizes'})
}
main().catch(e=>{console.error(e);process.exitCode=1});
