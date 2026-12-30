'use strict';
// The downloadable game carries its own recordings. The hosted game loads
// only the sounds in earshot. Local score and button cues work independently.
Sky.fieldAudio=(()=>{
 const recordings=/* SOUND BANK */null;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 const notes=['quay','streets','vault','storm','train','market','hearth','motor'];
 // The order of the exhaust pulses and the blade-pass frequency are
 // independent of the lower recording. Bake one seamless mono cycle per
 // engine on demand. Avoid running an oscillator graph on the render thread.
 function cylinder(kind,rate=22050){
    const air=kind==='plane',water=kind==='boat',moped=kind==='scooter',show=kind==='projector';
    const size=rate*2,pcm=new Float32Array(size),TAU=Math.PI*2;
    let seed=819553,slow=0,fast=0,mean=0;
    // Equal-power overlap drops the noisy seam without pitch shifting.
    const seam=Math.round(.043*rate);
    const hz=air?39:water?31:moped?51:show?24:23;
    for(let i=0;i<size+seam;i++){
       const t=TAU*i/rate,p=t*hz+.039*Math.sin(t*3.5)+.018*Math.cos(t*9),
          beat=Math.cos(p),cycle=(beat+1)*.5;
       seed=(Math.imul(seed,1664525)+1013904223)>>>0;
       const white=seed/2147483648-1;
       slow+=(white-slow)*.021;fast+=(white-fast)*(show?.84:water?.47:.223);
       const noise=fast-slow,blade=cycle*cycle*cycle;
       let a;
       if(air){
          const rotor=1+.44*Math.cos(t*1.5)+.28*Math.sin(t*3);
          a=(.117*beat+.15*Math.sin(2*p+.23)+.05*Math.sin(5*p-.12)+.17*slow)*rotor+
             (.089+.47*blade)*noise+.11*(white-fast)*blade
       }else if(water){
          const throbs=.87+.13*Math.cos(t*2.5);
          a=(.105*beat+.185*Math.sin(2*p)+.093*Math.sin(3*p-.41)+.04*Math.sin(8*p))*throbs+
             (.158+.355*blade)*noise+.459*slow+(.013+.061*blade)*(white-fast)
       }else if(moped){
          a=.097*Math.sin(p)+.145*Math.sin(2*p+.46)+.055*Math.sin(5*p)+
             (.19*Math.sin(8*p)+.039*Math.sin(12*p)+.393*noise)*blade+.189*slow
       }else if(show){
          a=noise*(.045+.526*blade*blade*blade)+.058*Math.sin(p*4)+.021*Math.sin(p*21)
       }else{
          a=.217*Math.sin(2*p+.33)+.123*Math.sin(3*p)+.083*Math.cos(p*4)+
             .079*Math.sin(p*8)+.056*Math.sin(p*11)+.231*noise*(.28+blade)
       }
       if(i<size)pcm[i]=a;
       else{
          const j=i-size,q=j/seam,d=q*q*(3-2*q);
          pcm[j]=a*(1-d)+pcm[j]*d
       }
    }
    for(let i=0;i<size;i++)mean+=pcm[i];
    mean/=size;
    for(let i=0;i<size;i++)pcm[i]-=mean;
    return pcm
 }
 function power(g,out){
    const r=g.trip,a=r.craft||r.car,hood=r.map||r.guide?.386:1;
    if(r.ride?.pier){
       out.market=0;
       out.quay=r.ride.stop===31?.186:.298;
       if(r.ride.stop===31&&!r.ride.paused&&!r.ride.done&&!r.ride.ask){
          out.voice='projector';out.thrum=.088;out.rev=1;out.pan=.29
       }
       return out
    }
    if(!a||(!r.craft&&!r.car?.bus))return out;
    const air=a.kind==='plane',water=a.kind==='boat',bus=a.bus;
    const v=clamp(Math.abs(a.speed)/(air?9.04:water?5.73:3.36));
    const effort=clamp(Math.max(Math.abs(a.throttle||0),air?Math.max(0,(a.vy||0)*.19):0));
    const turn=Math.sin(r.yaw-(a.heading??r.yaw)),lean=clamp(a.steer||0,-1,1);
    const engine=hood*(a.inside?.78:1);
    out.voice=a.kind||'bus';
    out.pan=turn*.32+lean*v*.139;
    out.motorPan=-.49*out.pan;
    if(air){
       out.rev=.918+.426*v+.111*effort;
       out.thrum=(.118+.043*v+.019*effort)*engine;
       out.motor=(.115+v*.09)*engine;out.motorRate=out.rev*.862;
       const high=clamp(1-(r.y-.5)*.133,.057,1);
       out.streets*=high;out.quay*=high;out.train*=high;out.market*=high;
       out.storm+=v*.099
    }else if(water){
       out.rev=.791+.845*v+.104*effort;
       out.thrum=(.072+.054*v+.024*effort)*engine;
       out.motor=(.127+v*.247)*engine;out.motorRate=out.rev*.87;
       out.quayRate=.879+v*.42;out.quayPan=-.41*lean;
       out.quay=(.426+v*.372)*hood;out.streets*=.372;out.market*=.375
    }else if(bus){
       out.rev=out.motorRate*.979;out.thrum=(.064+v*.071)*engine;
       out.motorRate*=.84;out.motor*=.766
    }else{
       out.rev=.789+v*.98+effort*.098;
       out.thrum=(.049+.063*v+.022*effort)*engine;
       out.motor=(.089+.187*v)*engine;out.motorRate=1.013+v*.632
    }
    return out
 }
 function scene(g){
    const r=g?.trip,s=g?.s,weather=g?.settings?.weather;
    const out={quay:0,streets:0,vault:0,storm:0,train:0,market:0,quayPan:0,trainPan:0,marketPan:0,indoors:0,hearth:0,motor:0,motorRate:1,trainRate:1};
    const rain=weather===2?(g?.settings?.season===3?.275:1):0;
    if(g?.overlay?.kind==='pilot'){out.motor=g.overlay.running?.205:0;out.motorRate=1.225;out.quay=.593;out.storm=rain*.347;out.streets=.083;return out}
    if(!r){
       out.streets=.056;out.quay=.125;out.storm=rain*.34;return out
    }
    const dist=(x,z)=>Math.hypot(r.x-x,r.z-z);
    const pan=(x,z)=>clamp((-(x-r.x)*Math.cos(r.yaw)+(z-r.z)*Math.sin(r.yaw))/Math.max(.4,dist(x,z)),-1,1);
    if(r.room){
       const id=r.room.id;
       const high=id===11||id===3||id===10;
       out.vault=high?.495:.206;out.indoors=high?1:.48;
       out.market=id===2?.438:id===4?.137:0;
       if(id===4){
          const {x,b}=Sky.halls.schedule(g.now,{...r.room,still:g.still});
          const moving=clamp((b-8.64)*.91)*clamp((14.98-b)*1.32);
          out.train=.082+.408*moving;
          out.trainPan=pan(x,-5.08)*.68;
          out.trainRate=.756+moving*.362;
          out.platform=b
       }
       if((id===1||id===3)&&r.room.active){
          const distFire=dist(0,id===3?-5.028:-2.844);
          out.hearth=(id===1?.507:.429)*clamp(5.13/(distFire+.6),.31,1);
          out.hearthPan=pan(0,id===3?-5.028:-2.844)*.713
       }
       out.storm=rain*.075;
       out.quay=id===11?.032:0;
       return out
    }
    const shore=clamp(1-(Math.abs(r.z-10)-3.8)/9);
    const scale=(r.fly?clamp(1-(r.y-1)*.059,.18,1):r.car?.64:r.ride?.46:1)*(r.map||r.guide?.64:1);
    out.quay=(.071+.437*shore)*scale;out.quayPan=pan(r.x,10)*.44;
    out.streets=(.275-.193*shore)*scale;
    out.storm=rain*(r.car?.36:.551);
    if(r.car){
       const v=clamp(Math.abs(r.car.speed)/4.72);
       // Two upshifts. The transition between gears still responds to the throttle.
       const shift=x=>{const a=clamp(x*12);return a*a*(3-2*a)};
       out.motorRate=.684+1.574*v-.43*shift(v-.315)-.464*shift(v-.68);
       out.motor=(.205+.282*v)*(r.map||r.guide?.428:1)
    }
    if(!r.craft&&!r.car&&r.scout?.board>.04&&!g.settings.bike){
       const speed=clamp(Math.hypot(r.vx,r.vz)*.313);
       out.motor=.112*r.scout.board*scale*(.57+.633*speed);
       out.motorRate=1.385+.472*speed;
       out.motorPan=.181*Math.sin(r.yaw-r.scout.facing)
    }
    if(r.commute&&!r.commute.rail||!r.craft&&r.scout&&g.settings.bike){
       const speed=clamp((r.commute?Math.abs(r.commute.v||0):Math.hypot(r.vx,r.vz))/1.537);
       out.motor=.047*scale*speed;out.motorRate=1.27+.512*speed
    }
    let nearest=13;
    for(const p of Sky.rules.spots)if([2,5,11,13].includes(s.slots[p.n])){
       const d=dist(p.x,p.z)*(s.slots[p.n]===2?.72:1);
       if(d<nearest){nearest=d;out.marketPan=pan(p.x,p.z)*.37}
    }
    out.market=.379*clamp(1-(nearest-1)/8)*scale;
    if(r.ride?.air){
       const p=r.ride.pose;
       const power=r.ride.paused?.043:p.engine;
       const side=Math.sin(r.yaw-p.view);
       // A low motor pulse and air through the housings follow actual thrust.
       out.motor=.267*power;out.motorRate=.73+.486*power+.267*p.travel;
       out.train=.127*power;out.trainRate=.579+.188*power;
       out.motorPan=-.316*side;out.trainPan=.437*side;
       out.market*=.216;out.streets*=.373;out.quay*=.437
    }
    else if(r.commute?.rail){out.train=r.commute.paused||r.commute.done||r.commute.waiting?.042:.243;out.streets*=.418}
    else if(r.ride?.pier)return power(g,out);
    else if(r.ride?.tower){out.quay=.107;out.market*=.31;out.streets*=.58}
    else if(r.ride)out.train=r.ride.paused||r.ride.done||r.ride.waiting?.072:r.ride.line!=null?.245:.51;
    else if(Sky.rules.openCity(s)||s.levels[4]){
       const ut=Sky.rules.openCity(s),v=Sky.network.railSpeed(ut);
       const at=g.still?0:g.now;
       for(let i=0;i<(ut?4:1);i++){
          const p=Sky.network.railAt(ut,10+at*v+(ut?i*30-1:-2.1));
          const strength=clamp((10.4-dist(p.x,p.z))/9);
          const val=.45*strength*strength*scale;
          if(val>out.train){out.train=val;out.trainPan=pan(p.x,p.z)*.74}
       }
    }
    return power(g,out)
 }
 function create(ctx,bus,effects){
    if(!recordings||!ctx.decodeAudioData)return null;
    const clips={},beds={},pend=new Map(),times={},retry={};
    const arena=ctx.createGain(),steps=ctx.createGain(),send=ctx.createGain(),reverb=ctx.createGain();
    arena.connect(bus);steps.connect(bus);reverb.connect(bus);
    steps.connect(send);effects.connect(send);
    reverb.gain.value=0;
    // Sparse early and late reflections use different left and right delays.
    if(ctx.createDelay&&ctx.createBiquadFilter){
       for(const [lag,v,side] of [[.039,.248,-.68],[.063,.261,.72],[.116,.208,-.19],[.175,.174,.41]]){
          const delay=ctx.createDelay(.6),low=ctx.createBiquadFilter(),g=ctx.createGain(),feed=ctx.createGain();
          delay.delayTime.value=lag;low.type='lowpass';low.frequency.value=3540;
          g.gain.value=v;feed.gain.value=.467;
          send.connect(delay);delay.connect(low);low.connect(g);low.connect(feed);feed.connect(delay);
          if(ctx.createStereoPanner){
             const p=ctx.createStereoPanner();p.pan.value=side;g.connect(p);p.connect(reverb)
          }else g.connect(reverb)
       }
    }
    let platform=null,previousPhase=0,bellAt=-10;
    let prefs=null,when=-1,lastRoom=null,feet=0,lastStep=-1,tracker=null,cycle=0;
    async function decode(name){
       if(clips[name])return clips[name];
       if(pend.has(name))return pend.get(name);
       if(retry[name]?.at>ctx.currentTime)return null;
       const promise=(async()=>{
          try{
             let bytes;
             if(recordings.urls){
                const url=recordings.urls[name],timer=globalThis.AbortSignal?.timeout?.(18000);
                const file=await fetch(url,{mode:'same-origin',signal:timer});
                if(!file.ok)throw Error('Missing recording');
                bytes=await file.arrayBuffer()
             }else{
                const text=atob(recordings.data[name]),raw=new Uint8Array(text.length);
                for(let i=0;i<text.length;i++)raw[i]=text.charCodeAt(i);
                bytes=raw.buffer
             }
             const buffer=await ctx.decodeAudioData(bytes);
             delete retry[name];clips[name]=buffer;times[name]=ctx.currentTime;
             return buffer
          }catch{
             const delay=Math.min(60,(retry[name]?.delay||2)*2);
             retry[name]={at:ctx.currentTime+delay,delay};return null
          }
       })();
       pend.set(name,promise);
       promise.then(()=>pend.delete(name));
       return promise
    }
    function bed(name,vol,pan,now,rate=1,clip=name,offset=0){
       let loop=beds[name];
       if(vol<.004){
          if(!loop)return;
          if(loop.v!==0){
             loop.gain.gain.setTargetAtTime(0,now,clip!==name?.089:.365);loop.v=0;loop.offAt=now
          }else if(now-loop.offAt>2.2){
             loop.src.stop();loop.src.disconnect();loop.gain.disconnect();loop.panner?.disconnect();delete beds[name]
          }
          return
       }
       times[clip]=now;
       if(!loop){
          const rev=name.startsWith('rpm_');
          if(rev&&!clips[clip]&&ctx.createBuffer){
             const samples=cylinder(clip.slice(4));
             const sound=ctx.createBuffer(1,samples.length,22050);
             sound.copyToChannel(samples,0);clips[clip]=sound
          }
          if(rev&&!clips[clip])return;
          const buffer=clips[clip];
          if(!buffer){if(!pend.has(clip)&&!(retry[clip]?.at>now))decode(clip);return}
          const src=ctx.createBufferSource(),gain=ctx.createGain();
          src.buffer=buffer;src.loop=true;src.loopStart=rev?0:.12;
          src.loopEnd=rev?buffer.duration:Math.min(buffer.duration-.036,.12+recordings.loops[clip]);
          src.connect(gain);gain.gain.value=0;
          const panner=ctx.createStereoPanner?.();
          const line=name==='motor'||rev?effects:arena;
          if(panner){gain.connect(panner);panner.connect(line)}
          else gain.connect(line);
          src.start(now,src.loopStart+((now*.97+offset)%Math.max(.5,src.loopEnd-.15)));
          loop=beds[name]={src,gain,panner,v:-1,pan:-2,offAt:0,rate:1}
       }
       if(Math.abs(loop.rate-rate)>.004){
          loop.src.playbackRate.setTargetAtTime(rate,now,.084);loop.rate=rate
       }
       if(Math.abs(loop.v-vol)>.004){
          loop.gain.gain.setTargetAtTime(vol,now,name!==clip?.063:name==='train'?.118:.36);loop.v=vol
       }
       if(loop.panner&&Math.abs(loop.pan-pan)>.026){
          loop.panner.pan.setTargetAtTime(pan,now,name!==clip?.061:.126);loop.pan=pan
       }
    }
    const tails=[];
    function slice(name,gain,lag=0,rate=1,pan=0,output=effects,bell=-1){
       const b=clips.foley,span=recordings.slices[name];
       if(!b||!span||gain<=.001)return false;
       const src=ctx.createBufferSource(),vol=ctx.createGain();
       src.buffer=b;src.playbackRate.value=rate;vol.gain.value=gain;src.connect(vol);
       if(pan&&ctx.createStereoPanner){
          const side=ctx.createStereoPanner();side.pan.value=pan;vol.connect(side);side.connect(output)
       }else vol.connect(output);
       const now=ctx.currentTime+lag;
       if(bell>=0){
          // A second strike damps that bell's previous tail. A glissando
          // never leaves a whole stack of eight-second samples playing.
          const old=tails[bell];
          if(old){
             old.vol.gain.setTargetAtTime(0,ctx.currentTime,.056);
             try{old.src.stop(ctx.currentTime+.247)}catch{}
          }
          const handle=tails[bell]={src,vol};
          src.onended=()=>{if(tails[bell]===handle)tails[bell]=null}
       }
       src.start(now,span[0],span[1]);src.stop(now+span[1]/rate+.012);
       return true
    }
    function cue(kind){
       if(/^sky[0-9]+$/.test(kind)){
          const i=+kind.slice(3),spec=Sky.lanterns.stars[i];
          if(!clips.foley||!spec)return false;
          const pan=clamp(spec[1]*.119,-.65,.65);
          const p=.799+.207*Math.cos(i*1.61);
          slice('peony',.298*spec[5],0,p,pan);
          if(i%3!==1)slice('starfall',.088*spec[5],.149,.897+.277*Math.sin(i*2.3),pan*.81);
          return true
       }
       if(/^chime[0-4]$/.test(kind)){
          const i=Number(kind.slice(5)),tune=Sky.belfry.keys[i],pan=(i-2)*.26;
          const rate=(233.082/265.5)*Math.pow(2,tune/12);
          if(!clips.foley){decode('foley');return false}
          slice('tower',.233,0,rate,pan,effects,2*i);
          slice('tower',.023,.237,rate*.9985,-pan*.874,effects,2*i+1);
          return true
       }
       if(kind==='tower'){
          const now=ctx.currentTime;
          if(now-bellAt<.413)return true;
          bellAt=now;
          const ring=()=>slice('tower',.471,.013,.884,.101);
          if(clips.foley)return ring();
          decode('foley').then(b=>{if(b&&ctx.currentTime-now<.425)ring()});return true
       }
       if(!clips.foley){decode('foley');return false}
       cycle++;
       const k=.962+.069*Math.sin(cycle*2.4);
       if(kind==='build'||kind==='win'){
          slice('stone',.46,.124,.968*k,-.224);slice('knock',.32,.252,1.134*k,.214);return true
       }
       if(['pass','swap','pick','new','page'].includes(kind)){
          return slice(['sheet','fold','flip','turn'][cycle%4],.354,0,k,kind==='pass'?-.221:.18)
       }
       if(kind==='pencil'||kind==='stamp')return slice(kind==='stamp'?'stone':cycle%2?'pencil':'scratch',.34,0,k);
       if(kind==='door')return slice('knock',.27,.081,.688*k,-.14);
       if(kind==='shutter'){slice('knock',.184,0,1.61,-.18);slice('flip',.212,.077,1.744,.16);return true}
       if(kind==='board'){
          slice('trainOpen',.132,.022,1.264*k,-.204);slice('trainClose',.127,1.032,1.297*k,-.245);return true
       }
       if(kind==='ack'){slice('knock',.071,.002,1.81*k,.142);return true}
       if(kind==='reel'){slice('turn',.113,.078,1.477*k,.173);return true}
       if(kind==='gear')return slice('stone',.17,0,.791*k,.17);
       return false
    }
    function configure(s){
       prefs=s;
       if((s.fx||s.steps)&&s.master!==0)decode('foley');
       arena.gain.setTargetAtTime(s.ambience/7,ctx.currentTime,.046);
       steps.gain.setTargetAtTime(s.steps/5,ctx.currentTime,.046)
    }
    function foot(g,t){
       const r=g?.trip;
       if(!r||r.fly||r.car||r.craft||r.map||r.guide||r.wheel||r.ride||r.meet||r.commute||r.scout&&g.settings?.bike||r.scout?.board>.103||g.overlay||g.still&&r.hello){
          tracker=null;feet=0;return
       }
       const inside=!!r.room,scout=!inside&&!!r.scout;
       if(tracker&&tracker.place===r.room&&tracker.trip===r){
          const d=Math.hypot(r.x-tracker.x,r.z-tracker.z);
          if(d>.0005&&d<(inside?1.21:.72)){
             feet+=d;
             if(feet>(inside?.817:scout?.0339:.435)&&t-lastStep>.204){
                const running=t-lastStep<.297;
                feet=0;lastStep=t;
                const i=(tracker.serial*5+1)%9;tracker.serial++;
                const v=(inside?.383:.343)*(running?1.135:1);
                slice('step'+i,v,0,(inside?.944:1.03)+.052*Math.sin(tracker.serial*3.39),tracker.serial%2?.119:-.119,steps)
             }
          }
       }else{tracker={trip:r,place:r.room,serial:0};feet=inside?.638:scout?.019:.318}
       tracker.x=r.x;tracker.z=r.z
    }
    function tick(g){
       const t=ctx.currentTime;
       if(!prefs||prefs.master===0)return;
       if(!clips.foley&&retry.foley?.at<=t&&(prefs.fx||prefs.steps)&&!pend.has('foley'))decode('foley');
       if(prefs.steps)foot(g,t);
       if(t-when<.085)return;
       when=t;
       const gains=scene(g),quiet=g?.overlay?.kind==='notes'?.54:1;
       if(lastRoom!==gains.indoors){
          lastRoom=gains.indoors;reverb.gain.setTargetAtTime(lastRoom,t,.188)
       }
       if(gains.platform!=null&&g.trip.room===platform&&prefs.fx){
          // Trigger the latches only once as each moving door passes its mark.
          // Ignore a discontinuity when returning from a suspended tab.
          const b=gains.platform;
          if(b-previousPhase<.6){
             if(previousPhase<7.793&&b>=7.793)slice('trainClose',.22,0,1.287,gains.trainPan);
             if(previousPhase<14.94&&b>=14.94)slice('trainOpen',.193,0,.977,gains.trainPan)
          }
       }
       previousPhase=gains.platform??0;platform=gains.platform==null?null:g.trip.room;
       const r=g?.trip;
       const hear=prefs.ambience&&r&&!r.room&&!r.fly&&(!r.craft||r.craft.kind==='scooter')&&!r.wheel&&!r.ride&&!r.map&&!r.guide&&!g.still&&!g.overlay;
       const drivers=hear?Sky.network.passers(g.s,r,g.now):[];
       for(let i=0;i<2;i++){
          const voice=drivers[i];
          bed('streetCar'+i,voice?(r.car?.079:.166)*voice.weight:0,voice?.pan||0,t,voice?.rate||1,'motor',i*4.43+1.391)
       }
       for(const type of ['plane','boat','scooter','bus','projector']){
          const name='rpm_'+type;
          if(!beds[name]&&gains.voice!==type)continue;
          bed(name,prefs.fx&&gains.voice===type?gains.thrum*quiet:0,gains.pan||0,t,gains.rev||1)
       }
       for(const name of notes){
          const active=name==='motor'?prefs.fx:prefs.ambience;
          bed(name,active?gains[name]*quiet:0,gains[name+'Pan']||0,t,gains[name+'Rate']||1);
          if(clips[name]&&!beds[name]&&t-times[name]>49){
             delete clips[name];pend.delete(name)
          }
       }
    }
    return {tick,configure,cue}
 }
 return {create,scene,cylinder}
})();
