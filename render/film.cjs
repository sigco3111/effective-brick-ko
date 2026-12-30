'use strict';
// Render a deterministic walkthrough without remote assets, screen capture or live input.
// Prefer the game's hardware renderer. The software path is available without a GPU.
const E=require('./env.cjs'),S=E.Sky,R=S.rules,I=S.ink,L=S.layout;
const {run,at,fps,duration,spans,captions,full,intro,closing}=require('./cut.cjs');
const {cover}=require('./cover.cjs'),K=require('./keyart.cjs'),Z=S.enamel,X=S.pixel,cp=require('node:child_process');
const {fs,path}=E,os=require('node:os');
if(process.env.EFFECTIVE_BRICK_BACKGROUND==='1')try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const folder=path.join(E.root,full?'film-walkthrough':'film-dots');
const ffmpeg=()=>process.env.FFMPEG||cp.execFileSync('python',['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8',windowsHide:true}).trim();
function planning(w,h,c,ss){
 let shot,mem={},lastKey;
 function cache(g){
   const key=S.scene.key(g.s)+'|'+JSON.stringify(g.glide?.b||g.v);
   if(key===lastKey)return;
   lastKey=key;
   const a=S.scene.camera(g.v,w,h),v=g.glide?.b||g.v,b=S.scene.camera(v,w,h);
   const scale=Math.min(Math.max(a.k,b.k),Math.min(a.k,b.k)*1.32)*ss;
   const x0=Math.min(-a.a/a.k,-b.a/b.k),y0=Math.min(-a.b/a.k,-b.b/b.k);
   const x1=Math.max((w-a.a)/a.k,(w-b.a)/b.k),y1=Math.max((h-a.b)/a.k,(h-b.b)/b.k);
   const W=Math.ceil((x1-x0)*scale)+4,H=Math.ceil((y1-y0)*scale)+4;
   const center=[v.x,v.y,v.z];
   const ax=(scale*(S.mesh.dot(a.x,center)-x0)+2)/W,ay=(scale*(S.mesh.dot(a.y,center)-y0)+2)/H;
   shot=null;mem={};global.gc?.();
   shot=S.scene.render({s:g.s,w:W,h:H,v:{...v,span:W/scale,ax,ay}});
   g.effects=shot.fx;
 }
 function ghost(g,level){
    const s=g.s,where=g.site,raw=S.world.district(s.deck[0],where,R.openCity(s)).data;
    const data=raw.slice(),grow=.083+.917*level;
    for(let j=0;j<data.length;j+=10){
       for(let n=j+1;n<j+9;n+=3)if(data[n]>.051)data[n]=.051+(data[n]-.051)*grow;
       const col=data[j+9]<0?~data[j+9]:data[j+9],r=col>>16&255,gr=col>>8&255,b=col&255;
       const y=.26*r+.62*gr+.12*b;
       const f=L.step((Math.sin(data[j+1]*12.23-g.now*2.42)-.85)/.13);
       data[j+9]=Math.min(255,r*.16+19+.562*y+f*13)<<16|Math.min(255,gr*.16+80+.62*y+f*33)<<8|Math.min(255,b*.16+77+.492*y+f*36)
    }
    return data
 }
 function draw(g,cam,motion){
   cache(g);
   const a=shot.camera,scale=cam.k/a.k;
   c.save();c.translate(cam.a-a.a*scale,cam.b-a.b*scale);c.scale(scale,scale);
   if(motion.preview>.018){
      const parts=S.scene.transient(g.s,shot.fx,g.now,a,g.site);
      parts.push(ghost(g,motion.preview),...S.dots.software(g.s,a,g.now,g.site));
      c.drawImage(shot.canvas,0,0);
      c.drawImage(S.raster.animate(shot,parts,mem),0,0)
   }else S.scene.draw(c,g.s,shot,a.w,a.h,g.now,mem);
   c.restore()
 }
 return draw
}
function sequence(img,c,proof=false){
 const w=img.width,h=img.height,factor=w/1920,height=Math.round(976*factor);
 const {draw,g}=run(w,height,c);
 const native=process.platform==='win32'&&process.env.EFFECTIVE_BRICK_CPU!=='1'?require('../test/lights-native.cjs')(w,height,{samples:0}):null;
 if(native)native.gpu.configure({...S.optics.initial,...S.optics.presets[2],sunbeams:1,adaptive:0});
 let theme,board=planning(w,height,c,proof?1:1.10),street={};
 function bg(g,cam,motion){
   c.save();c.beginPath();c.rect(0,0,w,height);c.clip();
   if(native){
      g.effects=S.scene.blocks(g.s).fx;
      c.drawImage(native.draw(g.s,cam,g.now,motion),0,0,w,height)
   }else if(g.trip){
      const superSample=proof?1:1.24;
      const lens=S.roam.camera(g,Math.round(w*superSample),Math.round(height*superSample));
      c.drawImage(S.street.render(g.s,lens,g.now,street),0,0,w,height)
   }else board(g,cam,motion);
   c.restore()
 }
 function strip(f,cue){
   const t=f/fps,x=1920;
   const [since,j,name,desc,...keys]=captions.findLast(a=>a[0]<=t+.000001);
   const z=L.step((t-since)*5.5);
   c.save();c.scale(factor,factor);
   if(cue&&f-cue.f<13){
      const a=L.clamp((f-cue.f)/(cue.anticipate?-12:13)),m=g.l.k/factor;
      const u=m*cue.x,v=m*cue.y;
      c.save();c.globalAlpha=cue.anticipate?.78*(1-a*a):1-a;
      I.disk(c,u,v,22+(cue.anticipate?15:22)*a,'#0b193958','#071933a0',7);
      I.disk(c,u,v,21+(cue.anticipate?15:22)*a,'#ffffff36',I.colors.lime,4.1);
      I.disk(c,u,v,7.4,'#fff','#081831ba',2.1);c.restore()
   }
   c.fillStyle=Z.grad(c,0,978,x,102,['#303c89','#222965','#1d1d55','#171740'],19);c.fillRect(0,976,x,104);
   c.fillStyle='#0a123f';c.fillRect(0,976,x,8);
   const progress=x*Math.min(1,t/closing);
   c.fillStyle='#ffae3a';c.fillRect(0,976,progress,6);
   c.fillStyle='#fff698';c.fillRect(0,976,progress,2);
   Z.button(c,32,1002,66,54,'yellow',3,2);
   I.text(c,String(j).padStart(2,'0'),65,1028,27,'#1b1a42','number','center',48);
   const divider=full?340:316;
   Z.letter(c,name,119,1029,full?26.3:29,I.colors.lime,'bold','left',divider-137,3,'#11133d',.15);
   I.line(c,[[divider,1007],[divider,1050]],'#788cc3',2);
   c.save();c.globalAlpha=.5+.5*z;
   let limit=1813;
   for(let i=keys.length-1;i>=0;i--){
      const key=keys[i],w=Math.max(56,32+key.length*16);
      if(key==='piano'){
         const room=g.trip?.room,active=room&&t-room.noteAt<.3?room.note/2-13:0;
         for(let j=8;j>=1;j--){
            const on=active===j;
            limit-=52;
            I.rect(c,limit,1006+(on?3:0),45,45,8,on?I.colors.lime:'#f5f9ff');
            I.text(c,String(j),limit+22.5,1028+(on?3:0),26,'#0c2037','bold','center')
         }
         continue
      }
      limit-=w+9;
      Z.button(c,limit,1005,w,47,'navy',3,2);
      I.text(c,key,limit+w/2,1028,25.5,'#f4faff','bold','center',w-12)
   }
   Z.letter(c,desc,divider+35+10*(1-z),1029,full?33.2:35.8,'#fffce5','bold','left',limit-divider-55,2.8,'#0f163b',-.21);
   c.restore();
   X.image(c,S.badge.icon(),1829,997,62,66);
   if(t>closing){
      const a=L.step((t-closing)/.893);
      c.globalAlpha=a;
      c.fillStyle=Z.grad(c,0,0,0,1080,['#141239','#232563','#324b83','#232364','#15113a'],42);c.fillRect(0,0,1920,1080);
      const random=X.rnd(38);
      for(let j=0;j<153;j++){
         const u=Math.floor(random()*478)*4,v=Math.floor(random()*268)*4;
         c.fillStyle=j%4?'#92cbfd8b':'#fffcccbb';c.fillRect(u,v,4,4);
         if(j%11===2)Z.glint(c,u,v,2.61+.78*Math.sin(j+t*4))
      }
      S.badge.logotype(c,391,321+(1-a)*26,1138,5*S.brand.launch((t-closing-.64)*.82));
      K.chip(c,960,737,919,83);
      if(full&&t>duration-1){
         c.globalAlpha=L.step(t-duration+1);c.fillStyle=S.brand.ink;c.fillRect(0,0,1920,1080)
      }
   }else if(t<intro+.25){
      c.fillStyle='rgba(5,18,36,'+(.42*(1-L.step((t-intro)/.25)))+')';c.fillRect(0,0,x,1080)
   }
   c.restore()
 }
 const frame=(f,active)=>{
   if(!active){draw(f);return}
   if(f<at(intro)){
      theme??=cover(w,h);
      theme.draw(c,f/fps,false);
      if(f>at(intro-.17)){
        c.fillStyle='rgba(5,18,36,'+(.42*L.step((f/fps-intro+.17)/.17))+')';c.fillRect(0,0,w,h)
      }
   }else{
      if(theme){theme=null;global.gc?.()}
      const cue=draw(f,bg);strip(f,cue)
   }
 }
 frame.release=()=>native?.dispose();
 return frame
}
async function main(){
 const tag=process.argv[2]||'proof',proof=tag==='proof',sections=Object.keys(spans);
 const seconds=process.argv.slice(3).map(Number);
 const frames=(seconds.length?seconds:[1.29,2.55,3.95,5,6.22,7.595,8.46,9.47,10.26,11.54,12.35,13.22,15.67,17.4,18.7,20.36,21.5,22.8,23.76,24.8,25.88,26.9,27.31,28,29,30.98,32.45,33.6,34.68,36.34,37.86,39.18,40.74,41.53,43.7,46.1,48.02,50,50.67,51.35,52.49,53.45,54.57,56.2,58.14,59.59,60.9,62.39,64.53,66.26,67.33,68.79,69.516,71]).map(at);
 if(!proof&&!sections.includes(tag))throw Error('Use "proof" or '+sections.join(', '));
 const [start,end]=proof?[0,Math.max(...frames)+1]:spans[tag].map(at);
 const w=proof?960:1920,h=proof?540:1080;
 fs.mkdirSync(folder,{recursive:true});
 const {img,c}=E.init(w,h),render=sequence(img,c,proof);
 let child,done;
 if(!proof){
    child=cp.spawn(ffmpeg(),['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','60','-movflags','+faststart',path.join(folder,tag+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    done=new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',code=>code?reject(new Error('Encoder returned '+code)):resolve())});
    child.stdin.on('error',e=>console.error(e))
 }
 let last=Date.now(),count=0;
 for(let f=0;f<end;f++){
   const active=f>=start&&(!proof||frames.includes(f));
   render(f,active);
   if(!active)continue;
   if(proof)E.png(img,'f'+f);
   else await new Promise((res,rej)=>child.stdin.write(Buffer.from(img.data()),err=>err?rej(err):res()));
   if(++count%24===0)global.gc?.();
   if(proof||count%60===0||f===end-1){
      const now=Date.now();console.log(tag,f,'t='+Number(f/fps).toFixed(2),Math.round(process.memoryUsage().rss/1e6)+' MB',((now-last)/1000).toFixed(2)+' s');last=now
   }
 }
 render.release();
 if(child){child.stdin.end();await done}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exit(1)});
module.exports={sequence,folder,ffmpeg};

