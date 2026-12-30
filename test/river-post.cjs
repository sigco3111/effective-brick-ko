'use strict';
// Exercise every ordered source and destination the night line can ever
// serve, including boats on opposite banks with only 0.32 units of lateral offset.
const assert=require('node:assert/strict');
const {Sky:S}=require('../render/env.cjs'),{game:G,postbag:B,letters:T,roam:A,helm:H,quay:U}=S;
const rates=process.argv.includes('all')?[15,22,30,60,119]:[22,60];
let runs=0,slow=0,longest='';
const failed=[];
for(const rate of rates){
 const dt=1/rate;
 for(let mask=1;mask<64;mask++){
    const p=B.load(),others=[];
    for(let i=0;i<6;i++)if((mask>>i)&1){
       if(!B.unlocked(p,i))break;
       const k=i*2+(i%2);p.order.push(k);p.marks[k]={at:17};others.push(i)
    }
    if(others.length<2||others.reduce((s,i)=>s+(1<<i),0)!==mask)continue;
    const g=G.make({letters:p});
    G.frame(g,880,500,1);
    const legs=[],seen=new Set();
    let n=others[0];
    do{
       seen.add(n);const dest=T.nextPier(g,n);legs.push(n+'-'+dest);n=dest;
       assert.ok(others.includes(n))
    }while(!seen.has(n));
    assert.equal(n,others[0]);assert.equal(seen.size,others.length);
    if(rate===rates[0])assert.ok(T.visit(g,n));
 }
 for(let src=0;src<6;src++)for(let dst=0;dst<6;dst++){
    if(src===dst)continue;
    const g=G.make();
    for(let i=5;i>=0;i--){
       const k=i*2+((src+i)%2);
       g.post.order.push(k);g.post.marks[k]={at:U.piers[i].n}
    }
    T.attach(g);G.frame(g,850,480,1);
    assert.ok(T.visit(g,src));
    assert.equal(T.near(g),src);
    assert.ok(T.sail(g));
    const r=g.trip,a=r.craft,f=a.ferry;
    // Use the normal guide with the other berth for exhaustive coverage.
    // Some pairs are skipped by the scheduled route when all piers open.
    const q=U.piers[dst];
    f.to=dst;f.target={x:q.x,z:10-1.173*q.d,i:dst,name:B.person(dst)};
    assert.ok(H.aim(g,f.target));
    assert.ok(S.roam.camera(g,850,480).mates.some(v=>v.id===B.host(src)));
    let time=0;
    const limit=26;
    while(time<limit&&!T.driving(g).near){
       H.tick(g,g.now+=dt,dt,()=>0);
       assert.ok(H.water(g.s,r.x,r.z),'running aground '+src+' to '+dst);
       time+=dt
    }
    if(!T.driving(g).near){failed.push([src,dst,rate,[r.x,r.z,a.heading].map(n=>n.toFixed(3))]);continue}
    if(time>slow){slow=time;longest=src+' > '+dst+' at '+rate}
    assert.ok(G.key(g,'z'));
    assert.equal(T.near(g),dst);
    assert.ok(r.celebration?.letters);
    assert.ok(S.footpaths.canStand(g.s,r.x,r.z));
    assert.ok(g.s.history.length===0);
    runs++
 }
}
console.log('Landings',runs,'longest',slow.toFixed(2),longest);
assert.deepEqual(failed,[]);
