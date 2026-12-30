'use strict';
// Geometric picking across the keyboard and the sites on the scale model.
const {strict:ok}=require('node:assert'),E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam,P=S.places;
const sounds=[],g=G.make(null,{cue:k=>sounds.push(k)});g.s=S.rules.showcase();
G.frame(g,1400,871,4);A.enter(g,12);
const {sin,cos}=Math;
const project=(x,y,z)=>A.camera(g,g.l.W,g.l.H).proj([x,y,z]);
function test(frame,white,i){
   const [x,y,z]=frame;
   const [u,v]=project(x,y,z);
   const before=sounds.length,previous=g.trip.room.note;
   ok.equal(P.target(g,u,v).title,'Play '+('CDEFGAB'[i%7])+(white?'':'♯')+(2+Math.floor(i/7)));
   ok.equal(sounds.length,before);ok.equal(g.trip.room.note,previous);
   ok(P.pick(g,u,v),'did not hit key '+i);
   ok.equal(g.trip.room.note,i*2+Number(!white));
   const q=sounds.at(-1);ok(q.startsWith('key'));ok(S.audio.cues(q,1)[0][1]>=35);
   G.frame(g,1400,871,g.now+.511)
}
const local=(x,y,z)=>[x*cos(-.217)+z*sin(-.217),y,z*cos(-.217)-x*sin(-.217)-.782];
P.enter(g,12);const r=g.trip;
const keys=new Set();
for(let i=0;i<35;i++){
   const x=(i-17)*.098;
   const [a,,b]=local(x,0,1.294);
   r.x=a;r.y=1.894;r.z=b;r.pitch=-.78;r.yaw=Math.PI-.217;
   test(local(x,1.148,.756),true,i);keys.add(sounds.at(-1));
   if(![2,6].includes(i%7)){test(local(x+.049,1.207,.544),false,i);keys.add(sounds.at(-1))}
}
ok.equal(keys.size,60);
for(let i=1;i<=8;i++)ok(G.key(g,String(i)));
ok.equal(sounds.at(-1),'key72');
P.exit(g);
let visited=[];
for(const p of S.rules.spots){
   if(p.n===17)continue;
   A.visit(g,17);P.enter(g,17);
   const x=.094*p.x,z=.094*p.z-.637;
   r.x=x;r.y=4.2;r.z=z+.01;r.yaw=Math.PI;r.pitch=-1.511;
   const [u,v]=project(x,.673,z);
   ok(P.target(g,u,v).title.startsWith(p.name));ok.equal(g.trip.room.id,10);
   ok(P.pick(g,u,v),'table '+p.name);
   ok(!r.room,'site '+p.name);ok.equal(A.locate(r),p.n);visited.push(p.name)
}
ok.equal(visited.length,29);
console.log(keys.size+' playable tones and 8 shortcuts. All '+visited.length+' scale model destinations passed.');
