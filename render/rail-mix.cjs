'use strict';
// Effective Brick  /  The last train.  21 seconds, stereo, 48 kHz.
// An edit of the actual Club 88 record. All sounds are from the cartridge.
// The only music cut is on the eighth-second downbeat. Bridge the join
// with the tail of the snare. Keep the stop before the final answer bare.
const cp=require('node:child_process');
const {Sky:S,fs,path,root}=require('./env.cjs');
const {ffmpeg}=require('./film.cjs');
const sr=48000,duration=21,length=duration*sr;
const bank=require('../assets/audio/bank.json');
const toFrame=t=>Math.round(t*sr),clamp=u=>Math.max(0,Math.min(1,u));
const ramp=t=>.5-.5*Math.cos(Math.PI*clamp(t));
const db=d=>10**(d/20);
function mix(folder,exe=ffmpeg(),onMaster){
   const audio=path.join(root,'assets','audio'),full=path.join(root,'dist','Effective-Brick-The-1212.wav');
   const master=fs.existsSync(full)&&process.env.EB_CARTRIDGE!=='1'?full:path.join(audio,'the-1212.mp3');
   const raw=new Float32Array(2*length),bus=new Float32Array(2*length);
   function ff(args,input){
      return cp.execFileSync(exe,['-v','error',...args],{input,maxBuffer:96*1024*1024,windowsHide:true})
   }
   function decode(src,at,n){
      const data=ff(['-ss',String(at),'-t',String(n),'-i',src,'-map','0:a:0','-ar',String(sr),'-ac','2','-f','f32le','pipe:1']);
      return new Float32Array(data.buffer,data.byteOffset,data.byteLength/4)
   }
   const first=decode(master,0,8.24),last=decode(master,111.5,13.57);
   for(let j=0;j<length;j++){
      const t=j/sr,p=ramp((t-7.85)/.107);
      const g=ramp(t/.002)*ramp((duration-t)/.837);
      for(let c=0;c<2;c++){
         const a=first[j*2+c]||0,b=last[(j-toFrame(7.5))*2+c]||0;
         raw[j*2+c]=g*(a*Math.sqrt(1-p)+b*Math.sqrt(p))
      }
   }
   const effects={};
   function place(track,when,slice,len,vol,pan=0,rate=1,attack=.016,release=.08,endPan=pan,endGain=vol){
      let buf=track,offset=slice;
      if(typeof track==='string'){
         if(!bank.loops[track]){
            const [x,y]=bank.slices[track];offset+=x;len=len||y/rate;
            track='foley'
         }
         if(!effects[track])effects[track]=decode(path.join(audio,track+'.mp3'),0,track==='foley'?bank.foleyLength:bank.loops[track]);
         buf=effects[track]
      }
      const start=toFrame(when),n=toFrame(len);
      let energy=0,peak=0;
      for(let j=0;j<n;j+=4){
         const k=Math.floor(offset*sr+j*rate)*2;
         if(k+1>=buf.length)break;
         energy+=buf[k]*buf[k]+buf[k+1]*buf[k+1];
         peak=Math.max(peak,Math.abs(buf[k]),Math.abs(buf[k+1]))
      }
      const factor=Math.min(.322/Math.max(peak,.001),db(vol)/Math.max(.0001,Math.sqrt(energy*2/n)));
      const tail=Math.min(.322/Math.max(peak,.001),db(endGain)/Math.max(.0001,Math.sqrt(energy*2/n)));
      for(let j=0;j<n;j++){
         const index=start+j;
         if(index<0||index>=length)continue;
         const f=offset*sr+j*rate,p=f|0,d=f-p;
         if((p+1)*2+1>=buf.length)break;
         const u=j/n;
         const gain=((1-u)*factor+u*tail)*ramp(j/(attack*sr))*ramp((n-j)/(release*sr));
         const pos=pan+(endPan-pan)*u;
         for(let c=0;c<2;c++){
            const k=p*2+c;
            const vol=gain*Math.sqrt(1+(c?pos:-pos));
            bus[index*2+c]+=vol*(buf[k]+d*(buf[k+2]-buf[k]))
         }
      }
   }
   // A tiny room around the stylus and paper sounds.
   function hit(t,n,key,d,amp,p=0){
      const v=S.timbre.tone(sr,n,d,key,43),b=toFrame(t);
      for(let j=0;j<v.length&&j+b<length;j++){
         const k=(j+b)*2,val=v[j]*amp;
         bus[k]+=val*(1-p);bus[k+1]+=val*(1+p)
      }
   }
   // 0–4 s. At the piano, then on the wrong side of the closed doors.
   place('market',-.07,1.81,2.09,-42,-.13,1.01,.035,.397);
   place('pencil',.161,.107,.725,-36,-.29,1.07,.018,.145);
   place('trainClose',.953,.287,1.438,-32,.42,1.113,.257,.076);
   place('train',1.676,2.467,2.665,-23,-.47,1.076,.367,.61,.46,-36);
   place('turn',2.038,.018,.449,-35,-.26,1.046);
   place('pencil',2.831,.307,.593,-37,.26,.92);
   // 4–8 s. Turn, throw, then three little masonry hits in rhythm.
   place('flip',3.698,0,.493,-28,-.46,.969,.024,.099,.29);
   place('scratch',4.737,0,.533,-33,-.156,1.064);
   place('fold',5.296,0,.436,-27,-.51,1.096,.014,.097,.69);
   hit(5.545,0,'swipe',.292,.158,.16);
   place('knock',5.789,.071,.36,-28,.21,.793,.008,.067);
   hit(5.919,31,'drum',.642,.367,-.098);
   place('stone',6.297,.034,.35,-31,.386,.75);
   hit(6.452,53,'brick',.303,.16,.11);
   place('knock',6.746,.103,.334,-33,-.27,1.09);
   hit(6.89,57,'brick',.308,.13,-.18);
   hit(7.491,0,'rush',.908,.084,-.071);
   // 8–14 s. Wind off the water, a hand bell and a pan along the tracks.
   place('quay',7.557,3.216,2.657,-36,-.37,.94,.367,.571);
   place('streets',7.898,.965,2.789,-33,.27,.91,.197,.356,-.61);
   hit(8.383,82,'bell',.855,.047,.26);
   hit(8.531,82,'bell',.82,.039,.22);
   place('train',9.59,7.461,3.035,-34,.57,1.073,.296,.479,-.28,-26);
   place('stone',12.349,.152,.267,-36,-.16,1.423);
   place('stone',12.85,.152,.267,-37,.19,1.281);
   place('pencil',13.047,.195,.601,-34,.073,1.16);
   // The network is running. Then leave almost two beats for the wave.
   place('trainOpen',13.163,.16,1.254,-30,-.24,.97,.036,.078);
   place('train',13.281,.877,4.643,-30,-.271,.926,.435,.671,.41,-41);
   place('trainClose',14.344,.024,1.77,-32,.298,1.072,.146,.117);
   place('sheet',16.302,.047,.426,-34,.17,1.04,.012,.132);
   place('pencil',16.87,.273,.466,-38,.18,.991);
   // The flying brick sails in on the record's own three closing hits.
   hit(17.725,0,'swipe',.252,.115,-.36);
   hit(18.051,43,'wood',.158,.086,-.11);
   hit(18.863,48,'brick',.194,.079,.056);
   place('quay',17.894,.531,3.117,-39,.132,.758,.63,.865);
   const record=onMaster?new Float32Array(raw.length):null;
   // Do not chop a phase at a scene boundary. The release reaches zero on the
   // last sample and the transient tails of the score survive until the logo.
   for(let j=0;j<length;j++){
      const t=j/sr,duck=1-.103*ramp((t-1.55)/.32)*ramp((4-t)/.494)
         -.083*ramp((t-5.15)/.334)*ramp((7.263-t)/.522);
      const tail=ramp((duration-t)/.29);
      for(const c of [0,1]){
         const k=j*2+c;if(record)record[k]=duck*raw[k];
         raw[k]=duck*raw[k]+bus[k]*tail
      }
   }
   const from=['-f','f32le','-ar','48000','-ac','2','-i','pipe:0'];
   const numbers=Buffer.from(raw.buffer),norm='loudnorm=I=-14.6:TP=-1.9:LRA=11';
   const scan=cp.spawnSync(exe,['-hide_banner',...from,'-af',norm+':print_format=json','-f','null','-'],{input:numbers,windowsHide:true});
   if(scan.status!==0)throw Error(String(scan.stderr));
   const text=String(scan.stderr),meter=JSON.parse(text.slice(text.lastIndexOf('{'),text.lastIndexOf('}')+1));
   const filter=norm+':linear=true:measured_I='+meter.input_i+':measured_TP='+meter.input_tp+':measured_LRA='+meter.input_lra+':measured_thresh='+meter.input_thresh+':offset='+meter.target_offset;
   fs.mkdirSync(folder,{recursive:true});
   const output=path.join(folder,'mix.wav');
   ff(['-y',...from,'-af',filter+',aresample=48000,atrim=end_sample=1008000','-c:a','pcm_s24le','-ar','48000',output],numbers);
   console.log(path.basename(master),'spot mix',meter.input_i,'LUFS before master',meter.input_tp,'dBTP. Stereo master in',output);
   if(onMaster)onMaster({output,raw,record,from,filter});
   return output
}
if(require.main===module)mix(path.join(root,'film-trailer'));
module.exports={mix,duration};
