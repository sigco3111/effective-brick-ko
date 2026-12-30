'use strict';
const assert=require('node:assert/strict');
const E=require('../render/env.cjs'),{traffic:T,network:N}=E.Sky;
const c={strain:[16,12,17,18]},rate=50,total=rate*130;
let stops=0,amber=0,crossings=0,red=0,smallest=10,jumps=0,travel=0,start=performance.now();
for(let tick=0;tick<total;tick++){
    const t=tick/rate;
    for(const v of N.traffic(t,c)){
       const other=v.leader,dist=v.dist;
       const gap=(other.at-v.at+dist)%dist-other.half-v.half;
       smallest=Math.min(smallest,gap);
       if(v.brake&&v.vel<.03)stops++;
       assert(Number.isFinite(v.at)&&v.at>=0&&v.at<dist);
       if(v.last!=null){
          const d=(v.at-v.last+dist)%dist;
          if(d>1.4/rate)jumps++;
          travel+=d;
          const j=Math.floor(v.last/10),q=v.lights[j];
          const left=(j+1)*10-v.last-.953-v.half;
          if(q&&left>=.00002&&left-d<.00002){
             const k=T.lamp(q,t-(1-left/d)/rate,v.across);
             if(k===1)amber++;
             if(k===2&&v.vel>.1)red++;
             if(v.vel>.1)crossings++
          }
       }
       v.last=v.at
    }
}
console.log('Vehicle-seconds',N.traffic(total/rate,c).length*total/rate,{stops,amber,red,crossings,smallest,jumps,travel,ms:performance.now()-start});
assert.equal(jumps,0);assert.equal(red,0);assert(stops>200&&crossings>500);
assert(smallest>.076);
for(const t of [3.17,90.11,205.17,1300.32]){
   const before=N.traffic(t,c).map(v=>v.at);
   N.traffic(0,null);
   const after=N.traffic(t,c).map(v=>v.at);
   assert.deepEqual(before,after)
}
