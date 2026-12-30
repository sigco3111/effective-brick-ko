'use strict';
const assert=require('node:assert/strict');
require('../src/rules.js');require('../src/charter.js');
const C=Sky.charter,R=Sky.rules;
function valid(c,rounds=true){
  const a=C.audit(c);let works=0;
  assert.ok(c.cash>=0&&c.ideas>=0&&c.trust>=0&&c.trust<=100);
  assert.equal(new Set(c.hand).size,3);
  assert.ok(c.hand.every(id=>C.plans[id]));
  let missing=0;
  for(let n=0;n<30;n++){
    assert.equal(c.owner[n]===-1,c.slots[n]===-1);
    if(c.owner[n]!==-1)assert.ok(c.seen[n]);
    if(c.owner[n]===0&&c.slots[n]<10){works++;if(a.d[n]===99)missing++}
  }
  assert.equal(works,a.lots);if(!C.free(c))assert.equal(missing,0);
  for(const e of a.edges)assert.ok(e.used>0&&R.spots[e.a].neighbors.includes(e.b)&&a.d[e.b]<a.d[e.a]);
  assert.equal(a.jams,a.edges.reduce((x,e)=>x+Math.max(0,e.used-e.cap),0));
  const s=C.city(c);
  assert.deepEqual(s.slots,c.slots);assert.equal(!!C.free(c),R.openCity(s));
  if(!rounds)return;
  const copy=C.load(JSON.parse(JSON.stringify(C.save(c))));
  assert.ok(copy);assert.deepEqual(C.save(copy),C.save(c));
  for(const k of ['turn','ground','permit','zones','cash','ideas','trust','rivals','hand','slots','owner','retro','last','tax','seen','phase','tech','rewards','goal'])assert.deepEqual(copy[k],c[k],k);
  assert.deepEqual(C.audit(copy),a)
}
// A human-like planner. It only sees revealed sites and uses the same actions as the player.
function play(seed,path,hard,checks=false){
 const c=C.fresh(seed,hard),doit=(...args)=>C.act(c,...args);
 const preferred=[[2,6,0,4,5,9,7,8],[9,7,0,9,4,7,5,6],[5,5,0,3,4,9,7,2]][path];
 let guide=[];
 for(let t=0;t<19&&c.phase==='play';t++){
   const project=()=>{if(C.projects(c)[path].ready){assert.ok(doit('found',path));return true}return false};
   if(project())break;
   if(c.event>=0)doit('event',path===2?0:1);
   if(hard&&c.cash>=3){
      const w=C.employment(c);
      if(w.filled<C.employedGoal){
         const available=R.spots.map(p=>p.n).filter(n=>C.district(c,n)&&!c.zones[n]);
         const id=w.homes>w.jobs?2:1;
         const offers=available.map(n=>{
            const q=C.preview(c,'zone',n,id);
            const candidates=available.filter(j=>n!==j&&C.commuter(c,n,j));
            return {n,score:10*(q.a.workers.filled-w.filled)+candidates.length}
         }).sort((a,b)=>b.score-a.score);
         if(offers[0]?.score>0)doit('zone',offers[0].n,id);
      }
   }
   if(path===0)for(let i of [1,0]){
       const r=c.rivals[i],sh=C.shipping(c,i);
       if(hard&&sh.select>=0&&!sh.live)doit('export',i,sh.select);
       if(r.deals>=C.trades(c))doit('pact',i);else if(c.cash>=11)doit('deal',i)
   }
   if(path!==0&&c.turn<6&&c.cash>=11)doit('deal',1);
   if(c.scans>0){
      const scan=R.spots.filter(p=>C.canScan(c,p.n)&&C.frontier(c,p.n));
      if(scan.length)doit('scan',scan[0].n)
   }
   for(let i=0;i<3;i++)doit('study',3*path+i);
   if(project())break;
   let A=C.audit(c);
   if(c.turn>8&&c.trust<90&&A.cash>=5)doit('tax',3);
   else if(c.ideas<10&&c.cash>11&&A.cash>=3)doit('tax',2);
   else if(c.cash<8&&c.trust>45&&path!==2)doit('tax',1);
   else doit('tax',0);
   let n=C.suggestion(c);
   if(C.canScan(c,n))doit('scan',n);
   const options=R.spots.filter(p=>C.elig(c,p.n)).map(p=>p.n);
   let did=false,want=preferred[Math.min(7,A.lots)];
   if(path===2&&A.jams>0){
      const e=A.edges.find(e=>e.used>e.cap);
      did=doit('retro',e.a)||doit('retro',e.b)
   }
   if(path===1&&A.lots>=8&&A.grid<6)want=7;
   if(path===0&&hard){
     for(let j=0;j<2;j++){
       const sh=C.shipping(c,j);
       if(sh.live||sh.slot<0)continue;
       if(!c.seen[sh.slot])doit('scan',sh.slot);
       if(!C.check(c,'build',sh.slot,sh.id)){
          did=doit('build',sh.slot,sh.id);break
       }
     }
   }
   for(let id of [want,0,...c.hand]){
     if(did)break;
     const picks=options.filter(n=>!C.check(c,'build',n,id)).map(n=>{
       const q=C.preview(c,'build',n,id);
       return {n,q,score:q.grid*(A.grid<3?2:.32)+q.cash-q.jams*2+q.trust*(path===2?1.4:.5)+q.ideas*1.5-q.cost*.25}
     }).sort((a,b)=>b.score-a.score);
     if(picks.length){
       const {n,q}=picks[0];
       did=doit('build',n,id);
       assert.equal(c.cash,Math.max(0,q.balance));assert.equal(c.trust,q.confidence);
       guide.push([id,n,c.cash,c.ideas,c.trust,q.a.jams])
     }
   }
   if(!did)doit('grant');
   if(checks)valid(c)
 }
 if(checks)valid(c);
 return {c,guide}
}
if(require.main===module){
 const results=[];
 for(let hard of [false,true])for(let path of [0,1,2]){
   const times=[],loss=[];
   for(let seed=0;seed<65;seed++){
      const {c,guide}=play(seed===0?13991:seed*221+1,path,hard,seed<3);
      if(hard&&C.free(c))assert(C.employment(c).filled>=C.employedGoal);
      if(seed===0&&process.argv.includes('--details'))console.log({hard,path,guide,goal:c.goal,phase:c.phase,turn:c.turn,projects:C.projects(c)[path]});
      if(C.free(c)){
         times.push(c.turn);
         if(seed===0){
            for(let i=0;i<700;i++){const n=i%30;if(R.spots[n].core<0){assert.ok(C.act(c,'build',n,i%10));assert.ok(C.act(c,'retro',n))}}
            valid(c)
         }
      }else loss.push(c.reason.split(' ')[0]);
   }
   results.push({hard,path:C.goals[path].name,won:times.length,mean:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(2),loss:[...new Set(loss)].join(' ')});
 }
 console.table(results);
 for(let i=0;i<100;i++){
    const c=C.fresh(i,!!(i%2));
    for(let k=0;k<140;k++){
       C.act(c,'tax',k%4);
       if(k%10===3)C.act(c,'grant');
       if(k%15===9)C.act(c,'block',k%2);
       if(k%14===7)C.act(c,'swap',k%3)
    }
    valid(c);
    for(let j=0;j<16;j++)C.act(c,'grant');
    assert.ok(C.terminal(c));valid(c)
 }
 for(const data of [null,{}, {version:1,seed:0,history:[['retro',-1,0]]},{version:1,seed:1,history:[['build',16,5]]},{version:1,seed:1,history:[['build',18,NaN]]}]){
    assert.equal(C.load(data),null)
 }
 console.log('Determinism, expansion, access, network flow, forecasts, costs, malformed input and replay passed.')
}
module.exports={play,valid};
