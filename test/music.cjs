'use strict';
// Render the exact inline worker that the HTML sends to the browser.
// The Web Audio stand-in below records buffers and gain changes without speakers.
const check=require('node:assert/strict'),vm=require('node:vm');
const S=require('../render/env.cjs').Sky,rate=22050,voices=new Set();
let count=0;
function validate(notes,end){
   for(const [time,midi,length,name,level,pan,room,seed] of notes){
      check([time,midi,length,level,pan,room,seed].every(Number.isFinite),name);
      check(time>=0&&time<end&&length>0&&level>0&&level<=1&&Math.abs(pan)<=1&&room>=0&&room<=1,name);
      voices.add(name);count++
   }
}
for(const full of [false,true]){
   const notes=[];
   require('../render/underscore.cjs')((...args)=>notes.push(args),full);
   validate(notes,full?180:72);
   check(!notes.some(e=>['felt','bell'].includes(e[3])));
   if(full){
      // The 180 s cut leaves the abbey clock solo for its three strikes.
      const strikes=require('../render/walkthrough.cjs').captions.find(([,chapter,tag])=>chapter===8&&tag==='TIDEGLASS')[0];
      check(!notes.some(n=>n[0]>strikes+1.5&&n[0]<strikes+5.7&&n[3]!=='wind'))
   }
}
for(let stage=0;stage<3;stage++)for(let n=0;n<16;n++){
   const music=S.music.loop(0,n,stage);
   validate(music,16);
   check(music.every(([at,,len])=>at+len<=18));
   check(!music.some(e=>e[3]==='felt'||e[3]==='bell'))
}
for(const kind of ['build','win','won','new','pass','swap','tap','disabled','lost','gear','dot13','key60','bell','flame','door','launch','piano1']){
   const events=S.audio.cues(kind);
   check(events.length>0);validate(events,4);
   if(!/key|piano|bell/.test(kind))check(!events.some(e=>['felt','bell'].includes(e[3])))
}
let ctx,urlCount=0,threads=0;
function node(data={}){
   return {...data,connect(to){this.to=to;return to}}
}
const gain=()=>({value:1,setTargetAtTime(v){this.value=v}});
class Context{
   constructor(){ctx=this;this.destination={};this.gains=[];this.state='running';this.currentTime=0;this.started=[];this.osc=[]}
   createGain(){const g=node({gain:gain()});this.gains.push(g);return g}
   createDynamicsCompressor(){return node({threshold:gain(),ratio:gain()})}
   createStereoPanner(){return node({pan:gain()})}
   createBuffer(n,len,hz){
      check.equal(hz,rate);return {n,len,data:[],copyToChannel(a,i){check.equal(a.length,len);this.data[i]=a}}
   }
   createBufferSource(){
      const self=this;
      return node({start(t){check(t>=self.currentTime);self.started.push({t,src:this})}})
   }
   createOscillator(){
      const part=node({frequency:gain(),start(){this.on=true},stop(){this.on=false}});
      this.osc.push(part);return part
   }
}
const scripts=new Map();
globalThis.window={AudioContext:Context};
globalThis.Blob=class Blob{constructor(parts){this.js=parts.join('')}};
globalThis.URL={createObjectURL(b){const name='audio-'+(++urlCount);scripts.set(name,b.js);return name},revokeObjectURL(u){scripts.delete(u)}};
globalThis.Worker=class AudioWorker{
   constructor(u){
      threads++;
      this.host={postMessage:(data,transfers)=>{check.equal(transfers.length,2);this.onmessage({data})},Math,Map,Float32Array,Number};
      vm.runInNewContext(scripts.get(u),this.host)
   }
   postMessage(data){this.host.onmessage({data})}
};
const player=S.audio.instrument();
player.tick(true);check.equal(ctx,undefined);
player.cue('build');check.equal(threads,1);check.equal(scripts.size,0);
player.tick(true);ctx.currentTime=.38;player.tick(true);
let beds=()=>ctx.started.filter(b=>b.src.buffer.n===2);
check.equal(beds().length,1);
ctx.currentTime=12.2;player.tick(true,.76,1);ctx.currentTime=12.65;player.tick(true,.8,1);
check.equal(threads,1);check.equal(beds().length,2);
check(Math.abs(beds()[1].t-beds()[0].t-16)<.0001);
for(const {src} of beds()){
   check.equal(src.to,ctx.gains[1]);check.equal(src.buffer.len,18*rate);
   const [l,r]=src.buffer.data;
   let sum=0,diff=0,peak=0;
   for(let i=0;i<l.length;i++){
      sum+=l[i]**2+r[i]**2;diff+=Math.abs(l[i]-r[i]);
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
   }
   check(peak<1&&sum>200&&diff>30);
   check(Math.abs(l.at(-1))+Math.abs(r.at(-1))<.001)
}
const [master,backing]=ctx.gains,street=backing.gain.value;
check(ctx.osc.length===2&&ctx.osc.every(o=>o.on));player.tick(true,null,1,true);
check(ctx.osc.every(o=>!o.on));const room=backing.gain.value;check(room>0&&room<street);
player.cue('key65');player.tick(true,null,1,true);check(backing.gain.value<room);
ctx.currentTime+=3.8;player.tick(true);check.equal(backing.gain.value,street);
player.mute(true);check.equal(master.gain.value,0);player.mute(false);check(master.gain.value>0);
// A browser without workers must still honour every volume change.
delete globalThis.Worker;
const fallback=S.audio.instrument();
fallback.cue('tap');const size=ctx.started.length;fallback.tick(true,null,2,true);
check.equal(ctx.started.length,size+8);
for(const {src} of ctx.started.slice(size))check.equal(src.to.to.to,ctx.gains[1]);
check.equal(ctx.gains[1].gain.value,room);
fallback.mute(true);check.equal(ctx.gains[0].gain.value,0);
console.log('Right of Way OK.',count,'events,',voices.size,'instruments. Two continuous stereo sections, interior and piano ducking, motor, mute and fallback verified.');

