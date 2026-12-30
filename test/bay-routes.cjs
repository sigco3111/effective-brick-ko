'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,helm:H,finch:F,jobs:J}=S;
const assert=require('node:assert/strict');
const type=process.argv[2]||'all',rate=+process.argv[3]||30,quiet=process.argv.includes('--quiet');
const sim=process.argv.includes('--wide'),trace=process.argv.includes('--trace');
const show=(...a)=>{if(!quiet)console.log(...a)};
assert.ok(S.radio,'Radio must be available to deliver receipts.');
let runs=0,frames=0,problems=[],time=0;
const summary=J.jobs.map(()=>({min:Infinity,max:0}));
function test(id,stage,n){
  let g=G.make(),t=0;
  g.s=stage?R.showcase():R.fresh(13991,2);g.service.wins[id]=n;
  G.frame(g,1366,768,t);
  assert(J.start(g,id));
  let j=J.job(g),r=g.trip;let tries=0;
  const frame=()=>{g.now=t+=1/rate;A.tick(g,t);frames++};
  const state=()=>[id,stage,n,Math.round(j.time*10)*.1,J.action(g),H.current(g),j.done.toString(2),...[r.x,r.y,r.z].map(x=>x.toFixed(2)),J.next(g)?.name,J.distance(r,J.next(g)).toFixed(2),r.car?.guide?.n,r.craft?.guide?.name];
  while(J.job(g)&&j.time<190&&t<210){
    const p=J.next(g),a=J.action(g);
    if(trace&&frames%45===0)show(...state());
    if(!p&&j.remote<0)throw Error('NO TASK');
    if(p&&t>.15&&j.until<t){
       if(j.near&&[0,3,4,5].includes(id)&&!(r.car?.guide||r.craft?.guide)){
           show('stop',...state());
           if(id===5)J.photo(g);else J.press(g);
       }else if(!j.used&&id===3){J.send(g);show('delegated',j.remote)}
       else if(!r.car?.guide&&!r.craft?.guide&&!j.near){
          show('route',...state());
          if(!J.assist(g,p)||++tries>=16)break;
       }
    }
    frame()
  }
  for(let i=0;g.shift.arrival&&i<rate*3;i++)frame();
  show('finish',...state());
  if(J.job(g)||!g.shift.receipt){problems.push({state:state(),map:j.order});return}
  let c=summary[id];c.min=Math.min(c.min,j.time);c.max=Math.max(c.max,j.time);time+=j.time;
  assert.equal(g.service.bank,g.shift.receipt.pay);assert.equal(g.service.wins[id],n+1);
  assert.equal(g.service.paused,null);assert.equal(g.overlay.kind,'radio');
  runs++
}
for(let s of [0,1])for(let id=0;id<6;id++){
 if(type!=='all'&&type!==String(id))continue;
 for(let i=0;i<(sim&&[0,4,5].includes(id)?28:1);i++)test(id,s,i)
}
console.log({rate,frames,runs,time,summary,missed:problems.length,first:JSON.stringify(problems.slice(0,8))});
if(!runs||problems.length)process.exitCode=1;
