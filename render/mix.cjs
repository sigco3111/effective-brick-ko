'use strict';
// Render the music and the inputs to a fresh stereo master. The picture
// is copied from the original game footage, with no video transcode.
const {run,fps,at,duration,spans,submit,full}=require('./cut.cjs');
const {ffmpeg,folder}=require('./film.cjs');
const E=require('./env.cjs'),{fs,path,Sky:S}=E;
const {execFileSync}=require('node:child_process');
const rate=48000,n=rate*duration;
const track=path.join(folder,'audio.f32');
function score(musicOnly=false){
 const {listener,locationMix}=require('./location.cjs'),record=listener();
 const {draw,notes,g,sounds}=run(1920,976,null,{fast:true}),road=[];
 if(!musicOnly)for(let f=0;f<at(duration);f++){draw(f);record.sample(g);road.push(g.trip?.car?Math.min(1,Math.abs(g.trip.car.speed)/4.72):-1)}
 const result=new Float32Array(2*n),send=new Float32Array(n),events=[];
 const cache=new Map();let memory=0;
 const music=(...note)=>events.push(note);
 require('./underscore.cjs')(music,full);
 const bedCount=events.length;
 for(const event of notes){
    const [t,pitch,d,v,amp,pan,wet,seed]=event;
    const level=v==='felt'?.94:v==='wood'||v==='rim'?.57:v==='drum'||v==='swipe'?.542:v==='bell'?.545:.693;
    events.push([t,pitch,d,v,amp*level,pan,wet,seed])
 }
 for(const [t,m,d,v,amp,pan=0,wet=.24,seed=0] of events.sort((a,b)=>a[0]-b[0])){
    if(t>=duration)continue;
    const key=[m,Math.round(d*rate),v,seed].join('/');
    let a=cache.get(key);
    if(!a){
       a=S.audio.tone(rate,m,d,v,seed);
       memory+=a.length;
       cache.set(key,a);
       while(memory>10000000){
          const prev=cache.keys().next().value;
          memory-=cache.get(prev).length;cache.delete(prev)
       }
    }
    const start=Math.max(0,Math.round(t*rate)),left=amp*Math.sqrt(1-pan),right=amp*Math.sqrt(1+pan);
    const end=Math.min(n-start,a.length);
    for(let i=0;i<end;i++){
       const y=a[i],h=start+i;
       result[2*h]+=left*y;result[2*h+1]+=right*y;send[h]+=amp*wet*y
    }
 }
 // Follow accelerator speed. The real car sits lower than the beat and the
 // road noise broadens into stereo as the vehicle moves.
 let stepA=0,stepB=0,speed=0,gas=0,noise=9313,u=0,v=0;
 for(let i=0;i<n;i++){
    const velocity=road[Math.floor(i*fps/rate)]??-1;
    if(velocity<0&&gas<.00002)continue;
    speed+=(Math.max(0,velocity)-speed)/(.131*rate);
    gas+=((velocity<0?0:.0028+.009*speed)-gas)/(.053*rate);
    stepA+=Math.PI*2*(47+53*speed)/rate;stepB+=Math.PI*2*(96.31+106*speed)/rate;
    const signal=(.63662*Math.asin(Math.sin(stepA))+Math.sin(stepB))*gas*.72;
    noise=Math.imul(1664525,noise)+1013904223|0;
    u+=.089*(noise/2147483648-u);v+=.197*(u-v);
    result[i*2]+=signal+u*speed*.036;result[i*2+1]+=signal+v*speed*.039
 }
 if(!musicOnly)locationMix(ffmpeg(),rate,fps,record,sounds,result,send);
 // Eight loss-filtered delay lines exchange energy through an orthogonal
 // scattering matrix. Bass stays near the centre while the bows spread out.
 const delays=[1847,2153,2393,2689,3049,3413,3797,4219];
 const tables=delays.map(k=>new Float32Array(k)),pos=new Int32Array(8);
 const a=new Float64Array(8),damp=new Float64Array(8);
 const feedback=delays.map(d=>Math.exp(-6.9078*d/(rate*2.47))*.35355339);
 const polarity=[1,1,-1,1,-1,-1,1,-1];
 let inputLP=0;
 for(let i=0;i<n;i++){
    inputLP+=.019*(send[i]-inputLP);
    const input=.378*(send[i]-.84*inputLP);
    for(let k=0;k<8;k++){
       const y=tables[k][pos[k]];
       damp[k]+=.479*(y-damp[k]);a[k]=damp[k]
    }
    const mid=.163*(a[1]+a[3]-a[5]+a[6]);
    result[2*i]+=mid+.311*(a[0]-a[2]+a[4]+a[7]);
    result[2*i+1]+=mid+.311*(a[1]-a[3]+a[5]-a[6]);
    for(let h=1;h<8;h*=2){
       for(let k=0;k<8;k+=2*h)for(let j=k;j<k+h;j++){
          const lo=a[j],hi=a[j+h];a[j]=lo+hi;a[j+h]=lo-hi
       }
    }
    for(let k=0;k<8;k++){
       tables[k][pos[k]]=input*polarity[k]+a[k]*feedback[k];
       if(++pos[k]===delays[k])pos[k]=0
    }
 }
 // Gentle linked compression after the room. Smooth the side information at
 // the bottom of the spectrum so the score folds down on a phone speaker.
 let dcL=0,dcR=0,sideLP=0,detect=0,power=0,peak=0,reduction=1;
 const stop=full?35.45:41.78;
 for(let i=0;i<n;i++){
    const t=i/rate,duet=t-(full&&t>90?150.36:stop);
    const cut=!musicOnly&&duet>-.98&&duet<.028?1-.846*Math.sin(Math.PI*(duet+.98)/1.008)**2:1;
    const fade=Math.min(1,t/.025,(duration-t)/(full?1.51:.828))*cut;
    let l=result[2*i],r=result[2*i+1];
    dcL+=.00277*(l-dcL);dcR+=.00277*(r-dcR);
    l-=dcL;r-=dcR;sideLP+=.015*((l-r)*.5-sideLP);l-=sideLP;r+=sideLP;
    const level=Math.max(Math.abs(l),Math.abs(r));
    detect+=(level-detect)*(level>detect?.0035:.00018);
    const goal=detect>.262?(.262/detect)**.47:1;
    reduction+=(goal-reduction)*(goal<reduction?.0026:.000157);
    l=Math.tanh(l*1.39*reduction)*fade;r=Math.tanh(r*1.39*reduction)*fade;
    result[i*2]=l;result[i*2+1]=r;
    peak=Math.max(peak,Math.abs(l),Math.abs(r));power+=l*l+r*r
 }
 if(!Number.isFinite(peak)||peak<.01)throw Error('Invalid score');
 const gain=.836/peak;
 for(let i=0;i<result.length;i++)result[i]*=gain;
 const rms=(20*Math.log10(gain*Math.sqrt(power/result.length))).toFixed(2);
 console.log('Right of Way / '+duration+'s / '+bedCount+' musical events / '+notes.length+' game cues / stereo '+rate+' Hz / '+rms+' dBFS');
 if(musicOnly){
    const dir=path.join(E.root,'dist');
    fs.mkdirSync(dir,{recursive:true});
    const name=path.join(dir,'Effective-Brick-Right-of-Way');
    execFileSync(ffmpeg(),['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','-',
       '-metadata','title=Right of Way','-metadata','album=Effective Brick','-c:a','libmp3lame','-b:a','224k',name+'.mp3',
       '-t','30','-af','afade=t=out:st=28.3:d=1.7','-metadata','title=Right of Way (Preview)',
       '-metadata','album=Effective Brick','-c:a','libmp3lame','-b:a','160k',name+'-Preview.mp3'],
       {input:Buffer.from(result.buffer),stdio:['pipe','ignore','inherit'],windowsHide:true});
    console.log('Wrote standalone soundtrack and 30-second preview');return
 }
 fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(track,Buffer.from(result.buffer))
}
function mux(target,seconds=duration){
 const entry=full&&seconds===submit;
 const manifest=path.join(folder,'shots-'+seconds+'.txt');
 const clips=Object.keys(spans).filter(k=>spans[k][1]<=seconds);
 if(spans[clips.at(-1)][1]!==seconds)throw Error('Cut must fall on a complete shot');
 for(const name of clips)if(!fs.existsSync(path.join(folder,name+'.mp4')))throw Error('Missing scene '+name);
 fs.writeFileSync(manifest,clips.map(k=>"file '"+k+".mp4'").join('\n')+'\n');
 const name=entry?'Astra-Worlds':full?'Walkthrough':'Quick-Tour';
 const output=path.resolve(target||path.join(E.root,'dist','Effective-Brick-'+name+'.mp4'));
 fs.mkdirSync(path.dirname(output),{recursive:true});
 const chapters=full&&!entry?require('./chapters.cjs').create(folder):null;
 execFileSync(ffmpeg(),['-v','error','-y','-f','concat','-safe','0','-i',manifest,
    '-f','f32le','-ar',String(rate),'-ac','2','-i',track,
    ...chapters?['-f','ffmetadata','-i',chapters,'-map_chapters','2']:[],
    '-map','0:v:0','-map','1:a:0','-c:v','copy',
    ...entry?['-af','afade=t=out:st=176.75:d=1.25']:[],
    '-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=Effective Brick | Build a city. Walk its streets.',
    '-t',String(seconds),output],{stdio:'inherit',windowsHide:true});
 console.log('Wrote '+output)
}
if(require.main===module){
 const kind=process.argv[2]||'mix';
 if(kind!=='mux')score(kind==='music');
 if(!['score','music'].includes(kind)){
    mux(process.argv[3]);
    if(full&&!process.argv[3])mux(null,submit)
 }
}
module.exports={score,mux};

