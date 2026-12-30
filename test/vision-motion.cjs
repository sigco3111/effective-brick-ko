'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam;
const {setup}=require('./gallery.cjs');
const assert=require('node:assert/strict');
const {g}=setup(11,960,540);
G.key(g,'r');
const {c,img}=E.init(960,540),mem={};
const render=(tag,t)=>{
    G.frame(g,960,540,g.now+.096);
    const cam=A.camera(g,960,540),canvas=S.street.render(g.s,cam,t,mem);
    if(process.argv.includes('--render'))E.png(canvas,'vision-'+tag);
    return Buffer.from(canvas.data());
};
for(const [n,tag] of [[14,'mill'],[22,'wheel'],[30,'bridge']]){
  A.visit(g,n);
  const a=render(tag+'-sunset',1);
  const b=render(tag+'-later',2);
  const changed=(p,q)=>{
     let count=0;
     for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>12)count++;
     return count;
  };
  const num=changed(a,b);assert.ok(num>100);
  G.key(g,'t');assert.equal(g.trip.light,2);
  const dark=render(tag+'-blue',2);
  assert.ok(changed(b,dark)>70000);
  G.key(g,'t');G.key(g,'t');assert.equal(g.trip.light,1);
  console.log(tag,'motion',num,'pixels, change of light',changed(b,dark),'pixels');
}
