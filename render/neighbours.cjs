'use strict';
// A cast photograph shot from a temporary stepped boardwalk in Meridian Bay.
// Use the in-game meshes, cameras, rigs, lighting and native rendering path.
const E=require('./env.cjs'),S=E.Sky,B=S.brand,I=S.ink,M=S.mesh,{fs,path}=E;
function scene(s,options={}){
 const yaw=options.yaw??-.78,ox=options.x??-9.39,oz=options.z??12.25,unit=.066;
 const base=M.matrix(ox,.213,oz,yaw,unit),to=(x,y,z)=>M.pos(base,x,y,z);
 const eye=to(0,3.418,10.64);
 const pier=new M.Mesh(),random=M.rng(232761);
 pier.at(ox,.213,oz,yaw,unit,m=>{
    const deck=(z,y,w,d)=>{
       m.box(0,y-.28,z,w,.466,d,0x124e66);
       m.box(0,y-.27,z+d*.5,w*.998,.029,.012,0x79e7dc);
       let tone=[0xf1c995,0xe6ba85,0xedd0a1,0xf4c997,0xf9d2a8];
       const levels=Math.round(d/.38);
       for(let j=0;j<levels;j++){
          const dz=z-d*.5+(j+.5)*d/levels;
          let x=-w/2;
          while(x<w/2-.018){
             const n=Math.min(w*.5-x,(x===-w*.5?.89:3.34)+random()*2.1);
             m.box(x+n*.5,y-.034,dz,n-.011,.068,d/levels-.009,tone[5*random()|0]);
             x+=n
          }
       }
    };
    deck(.44,0,22,8.56);deck(-2.36,1.551,15.52,2.22);
    m.box(0,.774,-2.36,15.36,1.48,2.11,0x19748b);
    m.box(0,.32,-1.302,15.36,.034,.04,0x62f3cb);
    for(let i=-7;i<=7;i++)m.box(i,.57,-1.279,.044,1.16,.056,0x327881);
    for(let s of [-1,1]){
       m.box(8.54*s,.255,-2.224,1.638,.47,2.53,0x146281);
       m.box(8.54*s,.487,-2.224,1.669,.096,2.58,0xeee5b7);
       for(let i=0;i<15;i++){
          const x=(7.99+1.107*random())*s,z=-3.1+1.84*random();
          const y=.568+.331*random();
          m.ball(x,y,z,.336,.336,.336,[0x14a874,0x74c547,0x3cc97c][i%3]);
          if(i%2)m.ball(x,y+.296,z,.135,.171,.135,[0xffdd65,0xee4975,0xff884c][i%3])
       }
    }
    for(let j=0;j<75;j++){
       const x=(random()-.5)*23,y=.452+random()*6.2,z=-4.3-random()*3.15;
       if(y<3.52&&Math.abs(x)<8)continue;
       const color=[0xffb83b,0x13e4ad,0xf74d6c,0xd7fa42,0x2eb0fa,0xfca44f][j%6];
       m.at(x,y,z,random()*3,1,()=>m.box(0,0,0,.079+random()*.028,.197,.012,M.shine(color)),random()*3,random()-.5)
    }
 });
 const part={n:-5,x:ox,z:oz,key:'cast-dock',data:pier.finish(),fx:[]};
 const group=[];
 // Five different hand poses and a slight turn towards the camera.
 function pose(id,x,y,z,j,scale,wave,time,turn){
    const [X,Y,Z]=to(x,y,z);
    const a=Math.atan2(eye[0]-X,eye[2]-Z);
    const look=Math.atan2(eye[1]-Y-unit*scale*1.4,Math.hypot(eye[0]-X,eye[2]-Z));
    group.push({x:X,y:Y,z:Z,id,level:3,scale:unit*scale,yaw:a-turn,turn,look:1,
       tilt:-look*.83+.03,wave,since:time,seed:j+1,host:true,walk:0,n:s.slots.indexOf(id)})
 }
 const top=[8,11,4,0,1,2,10],bottom=[7,12,5,6,3,9,13];
 top.forEach((id,j)=>pose(id,2.201*(j-3),1.551,-2.17+.04*(j-3)**2,j,1.005+.052*(j%2),
   [.99,.08,.87,.18,.91,.895,.098][j],[.172,.43,.48,.84,.416,.86,.76][j],.23*Math.sin(j*2.6)));
 bottom.forEach((id,j)=>pose(id,2.13*(j-3),0,[.15,.26,.7,2.19,.7,.26,.15][j],j+7,[1.018,1.062,.948,1.11,1.003,1.081,.955][j],
   [.99,.23,.79,.98,.14,.92,.5][j],[.75,.16,.295,.594,.24,.732,.681][j],[.34,.182,.25,.238,-.36,-.071,-.29][j]));
 return {part,group,camera:(w,h)=>S.street.camera(w,h,eye,Math.PI+yaw,options.pitch??-.051,3,options.focus??1.352)}
}
// Project the contact patch of each pair of shoes onto its own step.
function feet(c,cam,actors){
 for(const p of actors){
    const s=p.scale,co=Math.cos(p.yaw),si=Math.sin(p.yaw);
    const xy=(u,v)=>cam.proj([p.x+s*(co*u+si*v),p.y,p.z+s*(co*v-si*u)]);
    function patch(u,v,rx,rz,opacity){
       const q=xy(u,v),a=xy(u+rx,v),b=xy(u,v+rz);
       c.save();c.transform(a[0]-q[0],a[1]-q[1],b[0]-q[0],b[1]-q[1],q[0],q[1]);
       const g=c.createRadialGradient(0,0,0,0,0,1);
       g.addColorStop(0,'rgba(19,23,56,'+opacity+')');
       g.addColorStop(.49,'rgba(17,28,69,'+opacity*.56+')');
       g.addColorStop(1,'rgba(8,31,77,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    patch(.28,-.261,1.289,.831,.33);
    patch(0,.027,.836,.604,.415);
    for(const j of [-1,1])patch(j*.237,.054,.283,.411,.71)
 }
}
function render(w,h,options={}){
 const {img,c}=E.init(w,h),s=S.rules.showcase(),{part,group,camera}=scene(s,options),cam=camera(w,h);
 const v=S.dots.visible,parts=S.street.sceneParts;
 const t=options.t??4.81;
 const native=process.platform==='win32'&&process.env.EFFECTIVE_BRICK_CPU!=='1'?require('../test/lights-native.cjs')(w,h):null;
 try{
    S.dots.visible=()=>({near:group,far:[]});
    S.street.sceneParts=(city,lens)=>{const a=parts(city,lens);return {...a,parts:[part,...a.parts]}};
    if(native){
       // A separate foreground pass keeps the plush fibres in focus at
       // print size, with a shallow depth of field across the river.
       S.dots.visible=()=>({near:[],far:[]});
       const view=native.draw(s,cam,t);
       c.drawImage(view,0,0);
       const focus=E.init(w,h),p=focus.c;
       p.filter='blur('+(w/533).toFixed(2)+'px)';
       p.drawImage(view,-w*.003,-h*.005,w*1.006,h*1.01);
       p.filter='none';p.globalCompositeOperation='destination-in';
       p.fillStyle=I.grad(p,0,0,0,h,[[0,'#000'],[.514,'#000'],[.603,'#0000'],[1,'#0000']]);
       p.fillRect(0,0,w,h);c.drawImage(focus.img,0,0);
       feet(c,cam,group);
       cam.studio=group;
       c.drawImage(native.draw(null,cam,t),0,0)
    }
    else{
       const soft=S.dots.software;
       try{
          S.dots.software=(city,lens,time,omit,contacts)=>{
             if(contacts)contacts.push(...group);
             return group.map(o=>S.dotModel.raw(o,time,3))
          };
          c.drawImage(S.street.render(s,cam,t,{}),0,0)
       }finally{S.dots.software=soft}
    }
 }finally{S.street.sceneParts=parts;S.dots.visible=v;native?.dispose()}
 c.save();c.scale(w/1920,h/1080);
 c.fillStyle=I.grad(c,0,0,0,1080,[[0,'#071b3558'],[.36,'#00274400'],[.782,'#08214300'],[1,'#0315275e']]);c.fillRect(0,0,1920,1080);
 c.save();c.scale(1.475,.664);
 const g=c.createRadialGradient(88,55,25,88,55,565);g.addColorStop(0,'#05152df3');g.addColorStop(.54,'#071832c9');g.addColorStop(1,'#08192a00');c.fillStyle=g;c.fillRect(0,0,1920,1080);c.restore();
 B.logo(c,60,128,2.107,'stack');c.restore();
 return img
}
if(require.main===module){
 const big=process.argv.includes('--publish'),opts=JSON.parse(process.argv[2]?.startsWith('{')?process.argv[2]:'{}');
 const img=render(big?2880:1152,big?1620:648,opts);
 if(big){
   const dir=path.join(E.root,'dist');fs.mkdirSync(dir,{recursive:true});
   fs.writeFileSync(path.join(dir,'Effective-Brick-Neighbours.png'),img.toBuffer('image/png'))
 }else E.png(img,'eb-neighbours')
}
module.exports={render};

