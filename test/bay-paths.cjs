'use strict';
const E=require('../render/env.cjs'),S=E.Sky,{game:G,rules:R,roam:A,helm:H}=S;
const hard=process.argv.includes('--wide');
let samples=0,t=1;
const city=R.showcase(),g=G.make();
g.s=city;G.frame(g,1280,720,t); A.enter(g,18);
const r=g.trip;
for(let k of ['plane','boat']){
 let max=0,pass=0,fail=0;const dts=hard?[1/22,1/60]:[1/30];
 for(let dt of dts)for(let n=0;n<31;n++)for(let origin=0;origin<31;origin+=hard?1:7){
    H.take(g,k,origin);
    if(k==='boat'){
       const x=origin*2.09-31,z=10+Math.cos(n+origin)*2.9;
       r.x=x;r.z=H.water(city,x,z)?z:10;
    }
    r.craft.heading=r.yaw=Math.cos(n*origin+1.11)*3;
    const a=r.craft;H.route(g,n);
    let time=0,goal=a.guide;
    for(let j=0;j<34/dt&&a.guide;j++){
       t+=dt;samples++;g.now=t;time+=dt;A.tick(g,t);
       if(!Number.isFinite(r.x+r.y+r.z+a.heading))throw Error('camera');
       if(k==='boat'&&!H.water(city,r.x,r.z))throw Error('grounded '+[r.x,r.z,origin,n]);
       if(k==='plane'&&r.y+.01<H.floor(r.x,r.z))throw Error('tower')
    }
    if(a.guide){if(fail<8)console.log('not there',origin,n,'at',r.x.toFixed(2),r.z.toFixed(2),'heading',a.heading.toFixed(2),'speed',a.speed.toFixed(2),'need',goal.x.toFixed(2),goal.z.toFixed(2));fail++}
    else{max=Math.max(time,max);pass++}
 }
 console.log(k,{pass,fail,max,samples});if(fail||!pass)process.exitCode=1
}
