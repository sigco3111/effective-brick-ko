'use strict';
// One media element for the whole city. Stream the same MP3 that ships on
// the offline cartridge. Creating a 132-second stereo AudioBuffer here would
// permanently cost low-memory devices almost 49 MiB of decoded samples.
Sky.turntable=(()=>{
 const duration=132,source=/* CLUB SINGLE */'the-1212.mp3';
 const idle=Object.freeze({state:'idle',pos:0,repeat:false});
 const active=s=>s.state==='playing'||s.state==='loading';
 function create(ctx,bus,changed){
    const song={...idle},gain=ctx.createGain();
    gain.gain.value=0;gain.connect(bus);
    let current=null,eq=null,bins=null,hidden=false,interrupted=false;
    let action=0,pending=null,lastGain=0;
    const length=()=>song.side?.duration||duration;
    function mark(state){
       if(song.state===state)return;
       song.state=state;changed?.()
    }
    function volume(v){
       if(v===lastGain)return;
       gain.gain.setTargetAtTime(v,ctx.currentTime,v<lastGain?.021:.041);lastGain=v
    }
    function read(){
       if(current&&active(song)&&pending==null){
          const n=current.track.currentTime;
          if(Number.isFinite(n))song.pos=Math.min(length(),Math.max(0,n))
       }
       return song
    }
    function drop(){
       const old=current;
       if(!old)return;
       current=null;
       old.track.pause();old.input.disconnect();
       old.track.removeAttribute('src');old.track.load();
       if(old.url)URL.revokeObjectURL(old.url)
    }
    function problem(){
       action++;pending=null;interrupted=false;
       volume(0);mark('error');drop()
    }
    function connect(){
       const track=new Audio();track.preload='none';track.loop=song.repeat;
       const input=ctx.createMediaElementSource(track);
       current={track,input};input.connect(gain);
       // A side tap for the LED meter. It does not feed the speakers.
       if(ctx.createAnalyser){
          eq??=ctx.createAnalyser();eq.fftSize=1024;eq.smoothingTimeConstant=.67;
          eq.minDecibels=-80;eq.maxDecibels=-20;
          bins??=new Uint8Array(eq.frequencyBinCount);input.connect(eq)
       }
       const listen=(ev,fn)=>track.addEventListener(ev,()=>{if(current?.track===track)fn()});
       listen('loadedmetadata',()=>{if(pending!=null){track.currentTime=pending;pending=null}});
       listen('playing',()=>{if(active(song)&&!hidden)mark('playing')});
       listen('waiting',()=>{if(active(song)&&!hidden)mark('loading')});
       listen('ended',()=>{
          if(!active(song)||track.loop)return;
          action++;song.pos=length();pending=null;volume(0);mark('ended')
       });
       listen('error',problem);
       listen('pause',()=>{
          if(!hidden&&track.paused&&!track.ended&&song.state==='playing'){
             read();action++;mark('paused')
          }
       });
       if(song.side){
          current.url=URL.createObjectURL(new Blob([song.side.wave],{type:'audio/wav'}));
          track.src=current.url
       }else track.src=source
    }
    function play(){
       if(hidden)return;
       if(song.state==='ended'||song.pos>=length())song.pos=0;
       const id=++action;
       try{
          if(!current)connect();
          const t=current.track;
          if(!t.readyState)pending=song.pos;
          else if(Math.abs(t.currentTime-song.pos)>.045)t.currentTime=song.pos;
          mark('loading');
          const started=t.play();
          started?.then(()=>{
             if(id===action&&!hidden&&active(song)&&!t.paused)mark('playing')
          },()=>{if(id===action)problem()})
       }catch{problem()}
    }
    function command(op,value){
       if(op==='read'||!op)return read();
       if(op==='flip'){
          if(value&&(!value.wave||value.wave.length!==44+Sky.pressing.rate*Sky.pressing.duration*4||value.duration!==Sky.pressing.duration))return read();
          action++;interrupted=false;pending=null;volume(0);drop();
          song.side=value||null;song.pos=0;song.state='idle';changed?.()
       }else if(op==='play'){
          if(!active(song))play()
       }else if(op==='pause'||op==='stop'){
          read();action++;interrupted=false;volume(0);pending=null;
          if(op==='stop'){song.pos=0;mark('idle')}
          else if(active(song))mark('paused');
          current?.track.pause()
       }else if(op==='seek'&&Number.isFinite(value)){
          song.pos=Math.max(0,Math.min(length()-.15,value));
          if(!active(song))mark('paused');
          if(current?.track.readyState){
             try{current.track.currentTime=song.pos;pending=null}catch{problem()}
          }else pending=song.pos
       }else if(op==='repeat'){
          song.repeat=!song.repeat;
          if(current)current.track.loop=song.repeat
       }else if(op==='hidden'&&!!value!==hidden){
          hidden=!!value;
          if(hidden&&active(song)){
             read();interrupted=true;action++;volume(0);current.track.pause()
          }else if(!hidden&&interrupted){
             interrupted=false;play()
          }
       }
       return read()
    }
    function levels(){
       if(!eq||song.state!=='playing'||hidden)return null;
       eq.getByteFrequencyData(bins);
       return bins
    }
    return {command,read,levels,volume}
 }
 return {create,active,duration,idle}
})();
