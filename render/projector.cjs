'use strict';
// A streaming copy, in addition to the high-bitrate masters. Preserve the
// exact 630 frames, chapter cuts and the 48 kHz audio clock from the edit.
const {root,path,fs}=require('./env.cjs'),{ffmpeg}=require('./film.cjs');
const {execFileSync}=require('node:child_process');
const {beats,folder}=require('./last-train.cjs');
const out=path.join(root,'dist','site');
function encode(vertical=false,rate=3580){
   const name=vertical?'trailer-portrait':'trailer';
   const src=path.join(root,'dist','Effective-Brick-Trailer'+(vertical?'-Portrait':'')+'.mp4');
   const file=path.join(out,name+'.mp4');
   if(!fs.existsSync(src))throw Error('Render both trailer masters before preparing the screening.');
   fs.mkdirSync(folder,{recursive:true});fs.mkdirSync(out,{recursive:true});
   const quality=['-c:v','libx264','-preset','slow','-profile:v','high','-level','4.1',
      '-b:v',rate+'k','-maxrate','7500k','-bufsize','10000k','-threads','3',
      '-g','60','-force_key_frames',beats.slice(1,-1).map(t=>(t/30).toFixed(6)).join(','),
      '-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'];
   const run=(pass,args)=>{
      console.log(name,'pass',pass,new Date().toISOString());
      execFileSync(ffmpeg(),['-hide_banner','-nostdin','-v','error','-y','-threads','2','-i',src,...quality,
         '-passlogfile',path.join(folder,name),'-pass',String(pass),...args],{windowsHide:true,stdio:'inherit'})
   };
   run(1,['-an','-f','null','-']);
   run(2,['-map','0:v','-map','0:a','-c:a','copy','-movflags','+faststart','-t','21',file]);
   console.log('Ready',name,fs.statSync(file).size,'bytes')
}
if(require.main===module){
   if(!process.argv.includes('--portrait'))encode(false);
   if(!process.argv.includes('--wide'))encode(true)
}
module.exports={encode};
