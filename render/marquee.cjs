'use strict';
// Publicity still. Re-light the actual set with enough room for the title.
// The opposite aspect ratios are blocked separately.
const E=require('./env.cjs'),S=E.Sky,P=require('./postmark.cjs');
const {fs,path,root}=E,{director,folder}=require('./last-train.cjs');
function print(c,w,h,choice){
   const box=w<h;
   const layout=box?{cabin:[.075,.088,.85],rail:[.062,.156,.876],keys:[.049,.124,.9]}:
               {cabin:[.513,.385,.433],rail:[.376,.064,.465],keys:[.038,.137,.419]};
   const [u,v,z]=layout[choice],x=u*w,y=v*h,b=z*w;
   const st=.012*w;
   const wash=c.createLinearGradient(box?0:choice==='keys'?w:0,0,box?0:choice==='keys'?0:w,box?h:0);
   if(choice!=='rail'){
      wash.addColorStop(0,box?'#0c123dbd':'#11163500');
      wash.addColorStop(box?.223:.463,box?'#170e357d':'#0b132d09');
      wash.addColorStop(box?.425:1,box?'#1b113400':'#0b0f37a5');
      c.fillStyle=wash;c.fillRect(0,0,w,h)
   }
   c.save();c.shadowColor='#000721be';c.shadowOffsetY=st*.67;c.shadowBlur=st*.978;
   S.badge.logotype(c,x,y,b);
   c.restore();
   const label='The last train',font=29,sw=Math.ceil(P.write(null,label,0,0,font))+53;
   const scale=(box?.599:.67)*b/sw;
   c.save();
   c.translate(x+b*(box?.541:.596),y+66*b/237+.126*b);
   c.rotate(-.067);c.scale(scale,scale);c.translate(-sw/2,-31);
   c.save();c.shadowColor='#090a219c';c.shadowBlur=5.2*scale;c.shadowOffsetY=3.3*scale;
   c.drawImage(P.paper(sw,61),0,0,sw,61);c.restore();
   P.write(c,label,28,12,font);P.underline(c,sw-91,47,63,1);
   c.restore()
}
function shoot(portrait,proof=false){
   const f=portrait?1:0,w=portrait?1080:1920,h=portrait?1920:1080;
   const k=proof?.667:1.5,m=Math.round(w*k),n=Math.round(h*k);
   const gpu=process.platform==='win32'&&process.env.EFFECTIVE_BRICK_CPU!=='1'?require('../test/lights-native.cjs')(m,n,{samples:0}):null;
   const stage=director(m,n);
   fs.mkdirSync(folder,{recursive:true});
   try{
      for(const type of proof?['cabin','rail','keys']:['cabin']){
         const lens=type==='cabin'&&portrait?{eye:[.002,.173,-.169],yaw:.134,pitch:.096,scale:1.87,focus:.306}:null;
         const {s,cam,clock,cfg,motion}=stage.shot(type==='keys'?54:type==='rail'?314:496,lens);
         if(type==='rail'){
            const pitch=cam.pitch+(portrait?.089:.16);
            const view=S.street.camera(m,n,cam.eye,cam.yaw,pitch,cam.light,cam.scale*.966);
            Object.assign(cam,view,{rail:cam.rail})
         }
         let art;
         if(gpu){gpu.gpu.configure(cfg);art=gpu.draw(s,cam,clock,motion);gpu.check()}
         else art=S.street.render(s,cam,clock,{},false);
         const {img,c}=E.init(w,h);
         c.drawImage(art,0,0,w,h);
         if(proof)fs.writeFileSync(path.join(folder,'plate-'+type+f+'.jpg'),img.toBuffer('image/jpeg',97));
         print(c,w,h,type);
         const name='Effective-Brick-Trailer-'+(portrait?'Portrait-':'')+'Poster.png';
         fs.writeFileSync(proof?path.join(folder,'proof-'+type+f+'.jpg'):path.join(root,'dist',name),
            proof?img.toBuffer('image/jpeg',97):img.toBuffer('image/png'));
         global.gc?.()
      }
   }finally{gpu?.dispose()}
}
if(require.main===module){
   const proof=process.argv.includes('--proof');
   shoot(false,proof);global.gc?.();shoot(true,proof)
}
module.exports={shoot,print};
