'use strict';
// Reproduce both releases with npm run trailer. A short close-to-final
// rehearsal is available with --draft; --proof makes a contact print.
// Native WGL by default on Windows. The portable path uses the CPU painter.
const E=require('./env.cjs'),S=E.Sky,cp=require('node:child_process');
const {fs,path,root}=E,{ffmpeg}=require('./film.cjs');
const {director,cut,beats,folder,proof}=require('./last-train.cjs');
const {mix}=require('./rail-mix.cjs');
const flags=process.argv.slice(2),has=name=>flags.includes('--'+name);
function opt(name,d){return flags.find(s=>s.startsWith('--'+name+'='))?.split('=')[1]||d}
const fps=30,seconds=21,frames=seconds*fps;
async function film(vertical,exe,wav){
   const board=has('proof')||!!opt('frames',''),draft=has('draft');
   const small=Number(opt('height',board||draft?432:1080));
   const w=vertical?small:Math.round(small*16/9),h=vertical?Math.round(small*16/9):small;
   const ratio=Number(opt('oversample',board||draft?1:4/3)),m=Math.round(w*ratio),n=Math.round(h*ratio);
   const override=Number(opt('shutter',board||draft?1:0));
   // Change the shutter angle for the whip pan and the train run. Average
   // short subframes to keep small text legible and the spokes in motion.
   function aperture(f){
      const i=cut(f);
      const samples=override||([3,8,2,4,5,6,6,4,8,7,2][i]);
      const shutter=Number(opt('exposure',[.431,(f>=85&&f<=102?.172:.247),.385,.39,.358,.368,.39,.41,.299,.322,.401][i]));
      return {samples,shutter}
   }
   const name=vertical?'portrait':'wide',prefix=opt('tag',name);
   const output=path.join(folder,prefix+(draft?'-draft':'')+'.mp4');
   const take=opt('frames','')?opt('frames','').split(',').map(Number):proof;
   const live=process.platform==='win32'&&!has('software')&&process.env.EFFECTIVE_BRICK_CPU!=='1';
   fs.mkdirSync(folder,{recursive:true});
   const {img,c}=E.init(w,h),stage=director(m,n),art=m===w?stage:director(w,h);
   const gpu=live?require('../test/lights-native.cjs')(m,n,{samples:0}):null;
   let child,done;
   const scale='scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p';
   if(!board){
      const args=['-nostdin','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-framerate','30','-i','pipe:0','-i',wav,'-map','0:v:0','-map','1:a:0',
        '-vf',scale,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
        '-c:v','libx264','-threads','4','-preset',draft?'veryfast':'slow','-profile:v','high','-crf',draft?'17':'15','-g','60',
        '-force_key_frames',beats.slice(1,-1).map(x=>(x/fps).toFixed(6)).join(','),
        '-c:a','aac','-ar','48000','-b:a','256k','-movflags','+faststart','-t','21',
        '-metadata','title=Effective Brick | The last train','-metadata','artist=Effective Brick',
        '-metadata','comment=The 12:12 performed by Echo Lamplight at Club 88, Meridian Bay.',output];
      child=cp.spawn(exe,args,{stdio:['pipe','ignore','inherit'],windowsHide:true});
      done=new Promise((ok,no)=>{child.on('error',no);child.on('exit',n=>n?no(Error('encoder '+n)):ok())});
      child.stdin.on('error',()=>{});
      done.catch(()=>{})
   }
   const mem={};
   function plate(f){
      const {s,cam,clock,cfg,motion}=stage.shot(f);
      if(gpu){
         cam.recording=true;gpu.gpu.configure(cfg);
         return gpu.draw(s,cam,clock,motion)
      }
      if(cam.street)return S.street.render(s,cam,clock,mem,false);
      const context=E.init(m,n);
      const aerial=S.scene.render({s,v:cam.blueprint,project:motion.grow<.238?motion.n:-99,w:m,h:n});
      S.scene.draw(context.c,s,aerial,m,n,clock,mem);
      return context.img
   }
   const started=Date.now();
   console.log(name,w,h,'from',m,n,'samples',override||'variable',live?'WGL':'software');
   try{
      for(let f=0;f<frames;f++){
         if(board&&!take.includes(f))continue;
         const {samples,shutter}=aperture(f);
         for(let p=0;p<samples;p++){
            // Integrate a short shutter per scene. Never interpolate across
            // edits or ink frames. Centre sample times on the delivery frame.
            const dt=samples===1?0:((p+.5)/samples-.5)*shutter;
            const t=Math.max(beats[cut(f)],f+dt);
            c.globalAlpha=1/(p+1);
            c.drawImage(plate(t),0,0,w,h)
         }
         c.globalAlpha=1;
         art.overlay(c,f);
         if(board)fs.writeFileSync(path.join(folder,prefix+String(f).padStart(3,'0')+'.png'),img.toBuffer('image/png'));
         else await new Promise((ok,no)=>child.stdin.write(Buffer.from(img.data()),err=>err?no(err):ok()));
         if(f%30===0||f===629)console.log(name,'frame',f,'elapsed',Math.round((Date.now()-started)*.001),'s');
         if(f%29===28)global.gc?.()
      }
      if(gpu)gpu.check();
      if(child){child.stdin.end();await done}
   }finally{
      gpu?.dispose();
      if(child&&child.exitCode===null)child.stdin.end()
   }
   if(!board&&!draft){
      const file=path.join(root,'dist','Effective-Brick-Trailer'+(vertical?'-Portrait':'')+'.mp4');
      fs.copyFileSync(output,file);console.log('Exported',file)
   }
}
async function main(){
   const board=has('proof')||!!opt('frames','');
   const exe=board?null:ffmpeg(),wav=board?null:mix(folder,exe);
   if(has('both')){await film(false,exe,wav);global.gc?.();await film(true,exe,wav)}
   else await film(has('vertical'),exe,wav)
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={film};
