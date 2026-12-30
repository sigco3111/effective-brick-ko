'use strict';
const E=require('../render/env.cjs'),S=E.Sky,G=S.game,A=S.roam;
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const path=require('node:path'),os=require('node:os');
const hosted=process.argv.includes('--hosted'),sent=[];
let dir;
if(hosted){
   dir=fs.mkdtempSync(path.join(os.tmpdir(),'effective-brick-sounds-'));
   process.on('exit',()=>fs.rmSync(dir,{recursive:true,force:true}));
   require('node:child_process').execFileSync(process.execPath,['render/site.cjs',dir],{windowsHide:true})
}
const html=fs.readFileSync(hosted?path.join(dir,'index.html'):'dist/Effective-Brick.html','utf8');
assert.ok(!html.includes('/* SOUND BANK */null'));
const section=html.slice(html.indexOf('// soundscape\n'),html.indexOf('// audio\n'));
assert.ok(hosted?section.length<40000:section.length>1e6);
let offline=false;
async function fetch(url,options){
   assert.equal(options.mode,'same-origin');
   assert.match(url,/^sounds\/[a-z]+\.mp3$/);
   sent.push(url);
   if(offline)return {ok:false};
   const bytes=fs.readFileSync(path.join(dir,url));
   return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}
}
vm.runInNewContext(section,{Sky:S,atob:globalThis.atob,fetch});
assert.equal(sent.length,0);
const meta=JSON.parse(fs.readFileSync('assets/audio/bank.json'));
const params=()=>({value:0,setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v}});
let playing=0,stopped=0,shots=0,decoded=0;
const node=()=>({connect(){},disconnect(){},frequency:params(),pan:params(),gain:params(),delayTime:params(),playbackRate:params(),
 start(t,offset,len){assert.ok(t>=0&&offset>=0&&(!len||len>0));if(this.loop){
   playing++;assert.ok(this.loopStart<this.loopEnd);
 }else{assert.ok(len+offset<=meta.foleyLength);shots++}},stop(){if(this.loop)stopped++}});
let synthesized=0;
const ctx={currentTime:0,createBuffer(ch,n,hz){
   assert.equal(ch,1);assert.equal(hz,22050);assert.equal(n,44100);synthesized++;
   return {duration:n/hz,copyToChannel(a,track){
      assert.equal(a.length,n);assert.equal(track,0);
      let sum=0,power=0,peak=0;
      for(let x of a){assert(Number.isFinite(x));sum+=x;power+=x*x;peak=Math.max(peak,Math.abs(x))}
      assert(Math.abs(sum/n)<.00001);assert(peak<=1.1);assert(Math.sqrt(power/n)>.051)
   }}
},createGain:node,createStereoPanner:node,createDelay:node,createBiquadFilter:node,createBufferSource:node,
 async decodeAudioData(buf){
    assert.ok(buf.byteLength>90000);
    const ref=Object.keys(meta.loops).concat('foley').find(k=>fs.statSync('assets/audio/'+k+'.mp3').size===buf.byteLength);
    assert.ok(ref);assert.deepEqual(Buffer.from(buf),fs.readFileSync('assets/audio/'+ref+'.mp3'));
    decoded++;return {duration:(meta.loops[ref]||meta.foleyLength)+.24}
 }};
async function run(){
 const mix=S.fieldAudio.create(ctx,node(),node()),g=G.make();G.frame(g,1180,790,0);
 assert.equal(sent.length,0);
 mix.configure(g.settings);
 const spin=async(secs)=>{
   for(let i=0;i<secs*30;i++){
     ctx.currentTime+=1/30;g.now=ctx.currentTime;mix.tick(g);await Promise.resolve()
   }
 };
 await spin(2);assert.equal(decoded,3);assert.equal(playing,2);
 A.enter(g,16);S.places.enter(g,16);
 assert.ok(S.fieldAudio.scene(g).indoors===1);
 await spin(2.9);
 for(let i=0;i<11;i++){g.trip.z-=.394;await spin(.25)}
 assert.ok(shots>=3);
 for(let k of ['pencil','pass','swap','build','stamp','door','gear','new'])assert.ok(mix.cue(k));
 S.places.exit(g);A.visit(g,22);g.settings.weather=2;await spin(4);
 g.trip.ride={};await spin(3);assert.ok(S.fieldAudio.scene(g).train>.4);assert.equal(decoded,8); // includes the vehicles near Bayfront.
 g.trip.ride=null;g.s=S.rules.showcase();
 A.visit(g,g.s.slots.indexOf(4));S.places.enter(g,g.s.slots.indexOf(4));
 let count=shots;await spin(16.1);assert.equal(shots-count,2);
 S.places.exit(g);A.visit(g,16);S.places.enter(g,16);mix.cue('tower');mix.cue('tower');assert.equal(shots-count,3);
 for(let k=0;k<35;k++)assert(mix.cue('chime'+k%5));assert.equal(shots-count,73);
 g.notebook.secrets|=2;assert(S.chimes.climb(g));assert(!S.fieldAudio.scene(g).train);S.chimes.returnBelow(g);
 S.places.exit(g);A.visit(g,g.s.slots.indexOf(3));S.places.enter(g,g.s.slots.indexOf(3));S.places.activate(g);
 assert.ok(S.fieldAudio.scene(g).hearth>.15);await spin(4);
 S.places.exit(g);A.toggle(g,'drive');await spin(2);
 for(let k=0;k<60;k++){
    g.trip.car.speed+=.079;await spin(.12);
    const m=S.fieldAudio.scene(g);assert.ok(m.motor>.13&&m.motorRate>.6&&m.motorRate<1.7)
 }
 A.toggle(g,'drive');A.visit(g,30);
 Object.assign(g.trip,{x:5.446,z:10,y:S.footpaths.ground(g.s,5.446,10)+.122,yaw:Math.PI});
 let nearest=2.41,left=false,right=false,passing=0;
 for(let j=0;j<470;j++){
    const voices=S.network.passers(g.s,g.trip,g.now);
    for(const v of voices)if(v){
       assert(v.rate>.34&&v.rate<1.654&&Math.abs(v.pan)<=1);
       nearest=Math.min(nearest,v.d);
       if(v.closing>.47)left=true;
       if(v.closing<-.47)right=true;
       passing++
    }
    await spin(.067)
 }
 assert(passing>25&&left&&right&&nearest<.65,'engine pass-bys');
 console.log({passing,nearest});
 assert.equal(decoded,9);
 for(let kind of ['ack','reel','board'])assert(mix.cue(kind));
 const levels=[];
 for(let kind of ['boat','plane','bus','scooter','boat']){
    assert(S.helm.take(g,kind));
    const ride=g.trip.craft||g.trip.car;
    let idle=S.fieldAudio.scene(g);
    assert.equal(idle.voice,kind);assert(idle.motor>0);
    await spin(.63);const before=shots;
    ride.speed=3.27;ride.steer=-.72;ride.throttle=.85;
    const fast=S.fieldAudio.scene(g);
    assert(fast.rev>idle.rev&&fast.thrum>idle.thrum);
    assert(Math.abs(fast.pan)<1&&fast.rev<2.15);
    levels.push(fast.rev.toFixed(3));await spin(1.5);
    assert.equal(shots,before,'No footsteps in a vehicle')
 }
 assert.equal(new Set(levels).size,4);
 assert.equal(synthesized,4);
 S.helm.take(g,'walk');g.trip.ride={pier:true,stop:31};
 await spin(.6);
 assert.equal(synthesized,5);
 assert.equal(S.fieldAudio.scene(g).train,0);g.trip.ride.ask=true;
 assert.equal(S.fieldAudio.scene(g).voice,undefined);
 g.trip.ride=null;
 mix.configure({...g.settings,ambience:0,steps:0,fx:0});await spin(55);
 assert.equal(stopped,playing);
 if(hosted){
    const paths=Object.keys(meta.loops).concat('foley').map(k=>'sounds/'+k+'.mp3');
    assert.deepEqual([...new Set(sent)].sort(),paths.sort());
    assert.equal(sent.length,paths.length);
    for(const p of paths)assert(!html.includes(fs.readFileSync(path.join(dir,p)).toString('base64')));
    // Emulate a temporary outage. A failed fetch is backed off, not retried
    // on every frame or cached as a permanent silence.
    const n=sent.length;
    offline=true;
    const room=S.fieldAudio.create(ctx,node(),node());
    room.configure({...g.settings,fx:0,steps:0,ambience:0});
    assert.equal(sent.length,n);
    room.configure({...g.settings,fx:7,steps:0,ambience:0});
    for(let j=0;j<60;j++){ctx.currentTime+=1/30;room.tick(g);await Promise.resolve()}
    assert.equal(sent.length,n+1);assert.equal(decoded,9);
    offline=false;
    for(let j=0;j<134;j++){ctx.currentTime+=1/30;room.tick(g);await Promise.resolve()}
    assert.equal(sent.length,n+2);assert.equal(decoded,10);
    console.log('All hosted clips requested on demand and recovered after a simulated outage.')
 }else assert.equal(sent.length,0);
 console.log({shots,decoded,playing,stopped});console.log('Bank integrity, lazy load, room sends, footsteps, release and zone crossfades passed.')
}
run().catch(e=>{console.error(e);process.exitCode=1});
