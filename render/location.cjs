'use strict';
// Render the game's own ambiences offline. Motion, gear changes and panning
// come from the simulated listener at each film frame, with stereo interpolation
// between samples. All audio sources are part of the self-contained game.
const {execFileSync}=require('node:child_process');
const {path,root,Sky:S}=require('./env.cjs');
const bank=require('../assets/audio/bank.json');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function listener(){
 const frames=[],steps=[];let foot=null,walk=0,previous=-1;
 function sample(g){
    const state=S.fieldAudio.scene(g);
    if(['notes','letters'].includes(g.overlay?.kind))state.quiet=true;
    frames.push(state);
    const r=g.trip;
    if(!r||r.fly||r.car||r.craft||r.map||r.guide||r.ride||r.meet||r.wheel||g.overlay){
       foot=null;return
    }
    const inside=!!r.room;
    if(foot?.trip===r&&foot.room===r.room){
       const d=Math.hypot(r.x-foot.x,r.z-foot.z);
       if(d>.0005&&d<(inside?1.21:.72)){
          walk+=d;
          if(walk>(inside?.817:.435)&&g.now-previous>.204){
             const idx=(foot.serial*5+1)%9;
             const gain=(inside?.383:.343)*(g.now-previous<.297?1.135:1);
             foot.serial++;steps.push([g.now,'step'+idx,gain,(inside?.944:1.03)+.052*Math.sin(foot.serial*3.39),foot.serial%2?.14:-.14]);
             previous=g.now;walk=0
          }
       }
    }else{foot={trip:r,room:r.room,serial:0};walk=inside?.638:.318}
    foot.x=r.x;foot.z=r.z
 }
 return {frames,steps,sample}
}
function locationMix(ffmpeg,rate,fps,record,sounds,result,send){
 const {frames,steps}=record;
 function decode(label){
    const raw=execFileSync(ffmpeg,['-loglevel','error','-threads','1','-i',path.join(root,'assets/audio',label+'.mp3'),'-f','f32le','-ar',String(rate),'-ac','2','pipe:1'],{maxBuffer:24*1024*1024,windowsHide:true});
    return new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)
 }
 const count=rate/fps,total=result.length/2,fade=Math.floor(.12*rate);
 if(!Number.isInteger(count))throw Error('Audio frames need an integral sample count');
 const mix={quay:.396,streets:.456,market:.493,vault:.413,hearth:.552,train:.564,motor:.487,storm:.465};
 let layers=0;
 for(const key in mix){
    if(!frames.some(q=>q[key]>.005))continue;
    const raw=decode(key);layers++;
    const start=fade,limit=Math.min(Math.floor((bank.loops[key]+.12)*rate),raw.length/2-2),span=limit-start;
    const angle=key+'Pan',drive=key+'Rate';
    let v=0,w=0,pitch=1,t=start;
    const inertia=1-Math.exp(-1/(fps*(key==='motor'?.077:key==='train'?.103:.21)));
    for(let j=0;j<frames.length;j++){
       const q=frames[j],env=(q.quiet?.44:1)*(j<fps*2?.72:1);
       const scale=q[key]*mix[key]*env,pan=clamp(q[angle]||0,-.95,.95);
       const dv=(scale*Math.sqrt(1-pan)-v)*inertia/count,dw=(scale*Math.sqrt(1+pan)-w)*inertia/count;
       const dp=((q[drive]||1)-pitch)*.301/count;
       if(v+w+scale<.000001){t=start+(t-start+count)%span;v=w=0;continue}
       for(let i=j*count,e=i+count;i<e;i++){
          const ix=t|0,k=t-ix,a=ix*2;
          const l=raw[a]+(raw[a+2]-raw[a])*k,r=raw[a+1]+(raw[a+3]-raw[a+1])*k;
          result[i*2]+=v*l;result[i*2+1]+=w*r;
          v+=dv;w+=dw;pitch+=dp;t+=pitch;
          if(t>=limit)t-=span
       }
    }
 }
 const raw=decode('foley');
 function strike(time,name,level,speed=1,pan=0){
    const [offset,duration]=bank.slices[name];
    const from=Math.round(time*rate),n=Math.min(total-from,Math.floor(duration*rate/speed));
    const left=level*Math.sqrt(1-pan),right=level*Math.sqrt(1+pan),lift=name==='tower'?.224:.088;
    let t=offset*rate;
    for(let j=0;j<n;j++,t+=speed){
       const index=2*Math.floor(t),f=t-Math.floor(t),i=from+j;
       const env=Math.min(1,j/35,(n-j)/216);
       const l=(raw[index]+(raw[index+2]-raw[index])*f)*left*env;
       const r=(raw[index+1]+(raw[index+3]-raw[index+1])*f)*right*env;
       result[2*i]+=l;result[2*i+1]+=r;send[i]+=(l+r)*lift
    }
 }
 let serial=0;
 for(const item of steps)strike(...item);
 for(const {time:t,type:key} of sounds){
    const k=.967+.069*Math.sin(++serial*2.4);
    if(key==='tower')strike(t+.013,'tower',.474,.884,.095);
    if(key==='build'||key==='win'){
       strike(t+.124,'stone',.346,.968*k,-.204);strike(t+.252,'knock',.282,1.134*k,.214)
    }
    if(['pass','swap','pick','new','page'].includes(key)){
       const sheet=['sheet','fold','flip','turn'][serial%4];
       strike(t,sheet,key==='pick'?.185:.361,k,key==='pass'?-.221:.162)
    }
    if(key==='stamp')strike(t,'stone',.292,k);
    if(key==='pencil')strike(t,serial%2?'pencil':'scratch',.281,k);
    if(key==='gear')strike(t,'stone',.18,.793*k,.161);
    if(key==='door')strike(t+.081,'knock',.252,.688*k,-.14)
 }
 console.log('Location mix',layers,'regions,',steps.length,'footfalls,',sounds.filter(x=>x.type==='tower').length,'bell strikes')
}
module.exports={listener,locationMix};
