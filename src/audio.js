'use strict';
// Short physical sounds are immediate. The longer backing track is rendered
// ahead of the playhead so music cannot stall painting a street or a card.
Sky.audio=(()=>{
 const {tone}=Sky.timbre;
 function cues(kind,t=0){
   const notes=[];
   function hit(offset,m,v,amp,d,pan=0,space=.168,seed=0){
      notes.push([t+offset,m,d,v,amp,pan,space,seed])
   }
   if(kind==='build'||kind==='win'||kind==='won'){
      hit(0,0,'swipe',.126,.177,-.33);
      hit(.132,43,'brick',.193,.187,-.17);
      hit(.193,29,'drum',.318,.494,0,.089);
      hit(.204,52,'brick',.135,.223,.19);
      hit(.328,47,'brick',.073,.141,.39);
      if(kind!=='build'){
         hit(.16,0,'rush',.079,1.54,.23,.46);
         hit(.278,38,'low',.134,2.14,0,.17)
      }
   }else if(kind==='pass'||kind==='swap'){
      const sign=kind==='pass'?-1:1;
      hit(0,0,'swipe',.127,.246,-sign*.36);
      hit(.084,0,'dust',.118,.158,sign*.33);
      hit(.142,41,'wood',.098,.228,sign*.22)
   }else if(kind==='shutter'){
      hit(0,58,'rim',.087,.057,-.11);hit(.061,0,'swipe',.066,.128,.24);hit(.132,42,'wood',.082,.124,.174)
   }else if(kind==='tap'){
      hit(0,56,'rim',.092,.102);
      hit(.009,0,'dust',.067,.062)
   }else if(kind.startsWith('dot')){
      const id=Number(kind.slice(3)),m=[51,46,50,53,48,55,50,45,52,46,48,57,53,50][id]??50;
      hit(0,0,'dust',.119,.092,-.16,.116,id);
      hit(.035,m,'thumb',.111,.304,.163,.28,id);
      hit(.098,m-7,'wood',.062,.173,-.22,.18,id)
   }else if(kind==='door'){
      hit(0,47,'brick',.087,.142,-.16);
      hit(.082,38,'wood',.129,.25,.1,.25);
      hit(.076,0,'swipe',.066,.332,.23,.33)
   }else if(kind==='launch'){
      hit(0,0,'rush',.114,1.435,-.357,.47);
      hit(.145,0,'wind',.115,1.649,.356,.51);
      hit(.094,29,'floor',.19,1.662)
   }else if(kind==='flame'){
      hit(0,0,'rush',.144,.743,-.1,.26);
      for(let i=0;i<7;i++)hit(.21+i*.084+.016*Math.sin(i*3.1),0,'snap',.076-i*.006,.053,i%2?-.35:.32,.12,i)
   }else if(kind==='ack'){
      hit(0,0,'dust',.046,.093,.172);
      hit(.031,74,'thumb',.075,.123,.073);
      hit(.094,79,'rim',.054,.14,-.073,.133)
   }else if(kind==='gate'){
      hit(0,0,'wind',.071,.57,-.319,.133);
      hit(.088,65,'thumb',.113,.347,.194,.31);
      hit(.145,0,'swipe',.037,.224,.517)
   }else if(kind==='reel'){
      hit(0,0,'rush',.067,.493,.344);
      hit(.054,42,'wood',.112,.223,.135);
      for(let i=0;i<4;i++)hit(.163+.056*i,0,'snap',.062-i*.013,.059,.265-.114*i,.11,931+i)
   }else if(kind==='board'){
      hit(0,38,'wood',.184,.136,.16);
      hit(.064,0,'swipe',.136,.488,-.279);
      hit(.256,64,'wire',.141,.72,-.263,.21)
   }else if(kind==='gear'){
      [41,50,40,48].forEach((m,i)=>hit(.097*i,m,'brick',.086,.192))
   }else if(kind.startsWith('box')){
      Sky.musicbox.score(kind,hit)
   }else if(kind.startsWith('key')){
      hit(0,Number(kind.slice(3)),'felt',.174,2.99,.034,.68)
   }else if(/^piano(?:Answer|Duet)[1-8]{4}$/.test(kind)){
      const delay=kind.startsWith('pianoAnswer')?.327:0;
      Sky.duet.score(kind.slice(-4),(at,...p)=>hit(at+delay,...p))
   }else if(kind==='pianoTrain'){
      // Answer the train bell's two notes, with the left hand a little late.
      for(const [at,m,a] of [[.229,72,.121],[.267,48,.079],[.4,76,.112],[.746,74,.091],[.955,67,.12],[.994,55,.063],[1.023,64,.066]]){
         hit(at,m,'felt',a,2.36,m>65?.19:-.21,.47)
      }
   }else if(kind.startsWith('piano')){
      const j=Number(kind.slice(-1));
      const chord=[[38,45,53,60,64],[36,43,52,55,62,67],[34,41,50,57,62]][j];
      chord.forEach((m,i)=>hit([0,.014,.048,.071,.115,.134][i],m,'felt',.115-i*.005,3.27,.099*i-.25,.55));
      hit(.635,[65,64,65][j],'felt',.109,2.664,.31,.64)
   }else if(kind==='new'||kind==='pick'){
      hit(0,0,'swipe',.092,.193);
      hit(.099,42,'wood',.134,.257,-.14,.21)
   }else if(/^chime[0-4]$/.test(kind)){
      const i=Number(kind.slice(5));
      hit(.021,58+Sky.belfry.keys[i],'bell',.133,2.54,(i-2)*.27,.52)
   }else if(kind==='bell'||kind==='tower'){
      hit(0,51,'brick',.163,.116,-.12);
      hit(.012,65,'bell',.124,2.958,.139,.59);
      hit(.016,53,'bell',.094,1.865,.014,.49)
   }else if(kind==='disabled'||kind==='lost'){
      hit(0,38,'wood',.139,.22);
      hit(.11,35,'wood',.116,.32);
      if(kind==='lost')hit(.055,33,'low',.122,1.284)
   }
   return notes
 }
 function bed(T,events,rate){
   const l=new Float32Array(rate*18),r=new Float32Array(l.length);
   const cache=new Map();
   for(const [start,pitch,len,voice,amp,pan,space,seed] of events){
      const key=[voice,pitch,len,seed%2].join('/');
      let a=cache.get(key);
      if(!a){a=T.tone(rate,pitch,len,voice,seed%2);cache.set(key,a)}
      const left=amp*Math.sqrt(1-pan),right=amp*Math.sqrt(1+pan);
      for(let i=0,h=Math.max(0,Math.round(start*rate));i<a.length&&h<l.length;i++,h++){
         l[h]+=a[i]*left;r[h]+=a[i]*right
      }
   }
   for(const [sec,weight] of [[.063,.157],[.089,.102],[.156,.067],[.281,.047]]){
      const d=Math.round(rate*sec);let a=0,b=0;
      for(let i=d;i<l.length;i++){
         a+=.43*(l[i-d]-a);b+=.43*(r[i-d]-b);
         l[i]+=weight*b;r[i]+=weight*a
      }
   }
   return [l,r]
 }
 function instrument(){
   let ctx,bus,backing,effects,field,muted=false,prefs={music:5,fx:7,master:7,steps:5,ambience:7},motor=null,worker=null,pending=false,queued=null;
   let index=0,next=0,inside=null,lastPiano=-9;
   const cache=new Map(),rate=22050;
   function prepare(){
      // The local worker prepares the original score independently of the field recordings.
      let url;
      try{
         const src='const T=('+Sky.makeTimbre.toString()+')(),mix='+bed.toString()+
           ';onmessage=e=>{const a=mix(T,e.data.events,e.data.rate);postMessage(a,a.map(x=>x.buffer))}';
         url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
         worker=new Worker(url);
         worker.onmessage=e=>{pending=false;queued=e.data};
         worker.onerror=()=>{worker?.terminate();worker=null;pending=false}
      }catch{worker=null}finally{if(url)URL.revokeObjectURL(url)}
   }
   function begin(){
      if(!ctx){
         try{
            ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=muted?0:.705*(prefs.master/7);
            const limit=ctx.createDynamicsCompressor();limit.threshold.value=-10;limit.ratio.value=3.5;
            bus.connect(limit);limit.connect(ctx.destination);
            backing=ctx.createGain();backing.gain.value=0;backing.connect(bus);
            effects=ctx.createGain();effects.gain.value=prefs.fx/7;effects.connect(bus);
            try{field=Sky.fieldAudio?.create(ctx,bus,effects);field?.configure(prefs)}catch{field=null}
            prepare()
         }catch{return false}
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      return true
   }
   function play([time,m,d,v,a,pan,space,seed],output=effects){
      const key=[m,d,v,seed].join('/');
      let b=cache.get(key);
      if(!b){
         const data=tone(rate,m,d,v,seed);b=ctx.createBuffer(1,data.length,rate);b.copyToChannel(data,0);
         if(cache.size>=104)cache.delete(cache.keys().next().value);
         cache.set(key,b)
      }
      const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;gain.gain.value=a;src.connect(gain);
      if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;gain.connect(p);p.connect(output)}
      else gain.connect(output);
      src.start(Math.max(ctx.currentTime,time));return src
   }
   let orchestra;
   function releaseBox(){
      if(!orchestra)return;
      const t=ctx.currentTime;
      orchestra.gain.gain.setTargetAtTime(0,t,.009);
      for(const src of orchestra.pins)try{src.stop(t+.048)}catch{}
      orchestra=null
   }
   function cue(kind){
      if(kind.startsWith('box'))releaseBox();
      if(kind==='boxOff')return;
      if(muted||!prefs.master||!begin()||!prefs.fx)return;
      if(kind.startsWith('key')||kind.startsWith('piano')||kind.startsWith('chime'))lastPiano=ctx.currentTime;
      if(kind.startsWith('box')){
         lastPiano=ctx.currentTime;
         const gain=ctx.createGain();gain.connect(effects);
         const pins=cues(kind,ctx.currentTime+.018).map(event=>play(event,gain));
         orchestra={pins,gain};
         return
      }
      const sample=field?.cue(kind);
      if(sample&&(kind==='tower'||kind.startsWith('chime')))return;
      for(const event of cues(kind,ctx.currentTime+.011)){
         if(sample)event[4]*=kind==='build'?.56:.41;
         play(event)
      }
   }
   function playBed(stage){
      const now=ctx.currentTime;
      if(queued){
         const b=ctx.createBuffer(2,queued[0].length,rate);
         b.copyToChannel(queued[0],0);b.copyToChannel(queued[1],1);queued=null;
         const src=ctx.createBufferSource();src.buffer=b;src.connect(backing);
         const t=Math.max(now+.035,next);src.start(t);next=t+16;index++
      }
      if(!pending&&worker&&now>=next-4.5){
         pending=true;worker.postMessage({events:Sky.music.loop(0,index,stage),rate})
      }else if(!worker&&!pending&&now>=next-.2){
         // Restricted browsers can disable workers. Keep the live mix light.
         const t=Math.max(now+.075,next);
         for(let i=0;i<4;i++){
            const m=[38,34,41,36][i];play([t+i*4,m,4.5,'bed',.088,-.2,.11,0],backing);
            play([t+i*4+.043,m+12,4.28,'reed',.063,.2,.11,0],backing)
         }
         next=t+16
      }
   }
   function driving(speed){
      if(speed==null){
         if(motor){
            const now=ctx.currentTime;motor.amp.gain.setTargetAtTime(0,now,.042);
            motor.parts.forEach(src=>src.stop(now+.225));motor=null
         }
         return
      }
      if(!motor){
         const amp=ctx.createGain();amp.gain.value=0;amp.connect(effects);
         const parts=[0,1].map(j=>{
            const src=ctx.createOscillator();src.type=j?'sine':'triangle';
            src.connect(amp);src.start();return src
         });
         motor={amp,parts,last:-1}
      }
      if(Math.abs(speed-motor.last)<.003)return;
      const now=ctx.currentTime;motor.last=speed;
      motor.amp.gain.setTargetAtTime((.007+.024*speed)*(field?.38:1),now,.093);
      motor.parts[0].frequency.setTargetAtTime(47+53*speed,now,.131);
      motor.parts[1].frequency.setTargetAtTime(96.31+106*speed,now,.144)
   }
   // A jukebox request owns only the score bus. Game cues, footsteps and
   // room acoustics keep their existing controls while a record is playing.
   let deck=null,failed=null;
   function record(op='read',value){
      const T=Sky.turntable;
      if(op==='read')return deck?.read()||failed||T.idle;
      if(op==='levels')return deck?.levels()||null;
      if(!deck&&op==='hidden')return T.idle;
      if(!begin())return failed={...T.idle,state:'error'};
      deck??=T.create(ctx,bus,()=>{inside=null});
      const data=deck.command(op,value);
      if(op==='play'&&T.active(data)){
         backing.gain.setTargetAtTime(0,ctx.currentTime,.02);
         deck.volume(.8*prefs.music/5);inside=null
      }
      return data
   }
   function tick(active,speed=null,stage=0,room=false,g=null){
      if(ctx)driving(active?speed:null);
      if(!ctx||!active||ctx.state!=='running')return;
      field?.tick(g);
      const mode=ctx.currentTime-lastPiano<3.4?2:room?1:g?.overlay?3:0;
      const vinyl=deck?.read(),club=g?.overlay?.kind==='club';
      const playing=vinyl&&Sky.turntable.active(vinyl);
      const selected=playing||vinyl?.state==='paused'&&club&&g.overlay.page==='jukebox';
      if(deck)deck.volume(playing?(mode===2?.061:club?.86:mode===1?.33:.61)*prefs.music/5:0);
      const mix=selected?4:mode;
      if(inside!==mix){
         inside=mix;
         backing.gain.setTargetAtTime([.796,.298,.05,.511,0][mix]*prefs.music/5,ctx.currentTime,selected?.026:mode===2?.054:.36)
      }
      // Warm the procedural score under the last chord so it can return
      // without doing any synthesis during the song's main sections.
      if(prefs.music&&(!selected||playing&&vinyl.pos>(vinyl.side?.duration||Sky.turntable.duration)-4&&!vinyl.repeat))playBed(stage)
   }
   function configure(s){
      prefs={...prefs,...s};inside=null;
      if(!ctx)return;
      effects.gain.setTargetAtTime(prefs.fx/7,ctx.currentTime,.036);
      field?.configure(prefs);mute(muted)
   }
   function mute(m){
      muted=!!m;if(!ctx)return;
      if(m)releaseBox();
      bus.gain.setTargetAtTime(m?0:.705*prefs.master/7,ctx.currentTime,.03)
   }
   return {cue,tick,mute,configure,record}
 }
 return {tone,cues,score:Sky.music.loop,instrument};
})();
