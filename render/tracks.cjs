'use strict';
// Print from the two actual buses with the master gain applied to both.
// The AAC in the movie is never used as a source. All WAVs start at frame 0.
const cp=require('node:child_process'),assert=require('node:assert/strict');
const {fs,path,root}=require('./env.cjs');
const {ffmpeg}=require('./film.cjs'),{mix}=require('./rail-mix.cjs');
const {beats}=require('./last-train.cjs');
const samples=21*48000,frames=samples/1600;
function print(dir=path.join(root,'dist')){
   const exe=ffmpeg();
   const file=tag=>path.join(dir,'Effective-Brick-Trailer-'+tag+'.wav');
   function run(args,values){
      const input=Buffer.from(values.buffer,values.byteOffset,values.byteLength);
      return cp.execFileSync(exe,['-nostdin','-v','error',...args],{input,maxBuffer:90*1024*1024,windowsHide:true})
   }
   fs.mkdirSync(dir,{recursive:true});
   const scratch=dir===path.join(root,'dist')?path.join(root,'film-trailer'):dir;
   mix(scratch,exe,({output,raw,record,from,filter})=>{
      const wav=fs.readFileSync(output);
      assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt16LE(22),2);
      assert.equal(wav.readUInt32LE(24),48000);assert.equal(wav.readUInt16LE(34),24);
      const data=wav.indexOf('data')+8;
      assert.equal(wav.length-data,samples*6);
      function up(array,fx){
         const data=run([...from,'-af',fx+',aresample=192000:osf=dbl','-ar','192000','-c:a','pcm_f64le','-f','f64le','pipe:1'],array);
         assert.equal(data.length,samples*8*2*4);
         return new Float64Array(data.buffer,data.byteOffset,data.length/8)
      }
      // Use the stereo-linked dynamics at the actual limiter rate. At the
      // silence between shots carry the previous gain across a zero sample.
      const sum=up(raw,'anull'),master=up(raw,filter),music=up(record,'anull');
      let mult=1,peakError=0,sqError=0;
      for(let i=0;i<sum.length;i+=2){
         const l=sum[i],r=sum[i+1],p=l*l+r*r;
         if(p>1e-18)mult=(l*master[i]+r*master[i+1])/p;
         for(let j=i;j<i+2;j++){
            const error=master[j]-sum[j]*mult;
            peakError=Math.max(peakError,Math.abs(error));
            sqError+=error**2;
            music[j]*=mult;
            sum[j]=master[j]-music[j]
         }
      }
      console.log('Linked gain error',peakError,10*Math.log10(sqError/master.length),'dBFS');
      assert(peakError<.0001);
      function down(values){
         const bytes=run(['-f','f64le','-ar','192000','-ac','2','-i','pipe:0','-af','aresample=48000,atrim=end_sample='+samples,'-ar','48000','-ac','2','-c:a','pcm_s24le','-f','s24le','pipe:1'],values);
         assert.equal(bytes.length,samples*6);
         return bytes
      }
      const score=down(music),fx=down(sum);
      let limit=0,peakA=0,peakB=0;
      for(let i=0;i<score.length;i+=3){
         const combined=wav.readIntLE(data+i,3),song=score.readIntLE(i,3),bed=fx.readIntLE(i,3);
         peakA=Math.max(peakA,Math.abs(song));peakB=Math.max(peakB,Math.abs(bed));
         const residual=combined-song-bed;
         limit=Math.max(limit,Math.abs(residual));
         fx.writeIntLE(bed+residual,i,3);
         assert.equal(song+fx.readIntLE(i,3),combined)
      }
      console.log('24-bit rounding correction',limit,'peaks',peakA/8388608,peakB/8388608);
      assert(limit<=4);assert(peakA<8388607&&peakB<8388607);
      fs.writeFileSync(file('Mix'),wav);
      for(const [tag,buf] of [['Music',score],['Effects',fx]]){
         fs.writeFileSync(file(tag),Buffer.concat([wav.subarray(0,data),buf]))
      }
      console.log('Reconstructed',samples,'stereo samples with zero difference.')
   });
   list(dir)
}
function list(dir){
   // Two conform lists refer to their finished MP4, with outpoints exclusive.
   const names=['At the piano','Midnight','Swipe Metro Hub','E4 - Metro Hub','E3 - Quantum Labs','D2 - Helio District','Across the bridge','Skyrail','Exchange Avenue','A seat for Echo','Effective Brick'];
   const num=(x,w=2)=>String(x).padStart(w,'0');
   const tc=f=>'00:00:'+num(Math.floor(f/30))+':'+num(f%30);
   assert.equal(names.length,beats.length-1);assert.equal(beats[0],0);assert.equal(beats.at(-1),frames);
   for(const tall of [false,true]){
      const source='Effective-Brick-Trailer'+(tall?'-Portrait':'');
      const rows=['TITLE: THE LAST TRAIN '+(tall?'TALL':'WIDE'),'FCM: NON-DROP FRAME',''];
      for(const [i,title] of names.entries()){
         const s=tc(beats[i]),e=tc(beats[i+1]);
         rows.push(num(i+1,3)+'  AX       V     C        '+s+' '+e+' '+s+' '+e,'* FROM CLIP NAME: '+source+'.mp4','* COMMENT: '+title,'')
      }
      fs.writeFileSync(path.join(dir,source+'.edl'),rows.join('\r\n'),'ascii')
   }
}
if(require.main===module)print();
module.exports={print,list};
