'use strict';
// A cartridge-era enamel frame. Four hand-mixed ramps do the work of
// separate light, shade and pressed sprites. The glints sit on pixel edges.
Sky.enamel=(()=>{
 const X=Sky.pixel,{fill,contour,stud}=X;
 const ramps={
    tide:['#57c3e2','#227cc3','#1c56ac','#203989','#282665','#19194c'],
    deep:['#258ad1','#235cb3','#213f91','#1e2871','#1d1c53','#171743'],
    reef:['#4aaedf','#2b75b7','#25549c','#223a83','#282d67','#271e53'],
    well:['#132051','#181c58','#282665','#2c3972','#264684','#2f5087'],
    lagoon:['#a5ffe1','#44e7c2','#1fbea9','#1e9ba2','#18698c','#224c7d'],
    sun:['#fffac4','#ffe884','#ffd24d','#ffb232','#ff933c','#e7683e'],
    terra:['#ffce91','#ff9961','#f86c4c','#e24b41','#b43548','#822d48'],
    dusk:['#f9a786','#de6f89','#a04d86','#59357c','#403470','#24285e'],
    gray:['#718cba','#4d689a','#3b507e','#38426c','#32365c','#282c4f'],
    paper:['#fffde8','#fff7d6','#fff1c5','#ffe9b6','#ffdda4','#edb787'],
    base:['#202e61','#192654','#19214b','#191d45','#191d45','#191d45']
 };
 function grad(c,x,y,w,h,key,steps=false,angle=0){
    const values=Array.isArray(key)?key:ramps[key]||ramps.tide;
    const a=c.createLinearGradient(x,y,x+w*angle,y+h);
    const n=values.length;
    if(!steps){for(let j=0;j<n;j++)a.addColorStop(j/(n-1),values[j]);return a}
    let colors=values.map(z=>[1,3,5].map(i=>parseInt(z.substring(i,i+2),16)));
    const limit=typeof steps==='number'?steps:32;
    for(let i=0;i<limit;i++){
       const f=i/(limit-1)*(n-1),p=Math.min(n-2,Math.floor(f));
       const rgb=colors[p].map((v,j)=>Math.round(v+(colors[p+1][j]-v)*(f-p)));
       const name='rgb('+rgb.join(',')+')';
       a.addColorStop(i/limit,name);a.addColorStop((i+1)/limit,name)
    }
    return a
 }
 function glint(c,x,y,s=2,col='#fff6bd'){
    c.fillStyle=col;
    c.fillRect(x-2*s,y,5*s,s);c.fillRect(x,y-2*s,s,5*s);
    c.fillStyle='#ffffff';c.fillRect(x,y,s,s)
 }
 function window(c,x,y,w,h,style='deep',raised=true,edges=true){
    // Steel outer bevel, warm inner lip. Stepped bands fade from the
    // sunlit top edge into a near-black royal violet at the bottom.
    const size=Math.min(1.15,Math.max(.68,w/568)),u=size;
    c.save();c.lineJoin='miter';
    if(raised)fill(c,x+5*u,y+9*u,w,h,'#11153295',20);
    fill(c,x,y,w,h,'#0e1436',24);
    fill(c,x+3*u,y+3*u,w-6*u,h-6*u,grad(c,x,y,w,h,['#fff8ce','#b4edff','#689edb','#6879bc','#785da0'],false),22);
    fill(c,x+6*u,y+6*u,w-12*u,h-12*u,'#152154',19);
    const color=grad(c,x,y,w,h,style,42,.085);
    fill(c,x+8*u,y+8*u,w-16*u,h-16*u,color,17);
    c.fillStyle='#bbeaff53';c.fillRect(x+15*u,y+8*u,w-30*u,2*u);
    if(edges){
       c.fillStyle='#98c3ed38';c.fillRect(x+10*u,y+15*u,2*u,h-31*u);
       c.fillStyle='#100c4052';c.fillRect(x+w-13*u,y+15*u,3*u,h-31*u);
       for(let i=0;i<2;i++)for(let j=0;j<2;j++){
          const a=i?x+w-14*u:x+14*u,b=j?y+h-14*u:y+14*u;
          c.fillStyle='#141a4e';c.fillRect(a-4*u,b-4*u,8*u,8*u);
          c.fillStyle=j?'#bf8b65':'#ffcb67';c.fillRect(a-3*u,b-3*u,6*u,6*u);
          c.fillStyle='#fff5cb';c.fillRect(a-3*u,b-3*u,4*u,2*u);
          c.fillStyle='#864965';c.fillRect(a,b+u,3*u,2*u)
       }
       for(let k=0;k<3;k++){
          c.fillStyle='#94bbdeb7';
          const z=x+w-69*u+13*k*u;
          c.fillRect(z,y+h-6*u,6*u,2*u)
       }
    }
    c.restore()
 }
 function inset(c,x,y,w,h,key='well',active=false,edge=2){
    fill(c,x,y,w,h,active?'#ffea94':'#71b7ef99',14);
    fill(c,x,y,w,h-edge,active?'#ffae37':'#101642',14);
    fill(c,x+edge,y+edge,w-2*edge,h-2*edge-1,grad(c,x,y,w,h,key,false),10)
 }
 function rule(c,x,y,w){
    c.fillStyle='#0a154f91';c.fillRect(x,y,w,2);
    c.fillStyle='#9adbf369';c.fillRect(x,y+2,w,1.5)
 }
 function band(c,x,y,w,h,key='tide',size=11){
    fill(c,x,y,w,h,grad(c,x,y,w,h,key,false),size)
 }
 function letter(c,str,x,y,s,col='#fff9da',face='italic',align='left',w=900,depth=2.6,shadow='#111640',tracking=0){
    Sky.ink.text(c,str,x,y+depth,s,shadow,face,align,w,tracking);
    Sky.ink.text(c,str,x,y,s,col,face,align,w,tracking)
 }
 function keycap(c,x,y,str,on=false,big=23){
    const w=Math.max(big,Math.round(str.length*big*.392+9));
    fill(c,x,y,w,big+2,'#0e1539',4);
    fill(c,x+1.5,y+1.5,w-3,big-1,on?'#fff3bc':'#afdcfc',4);
    fill(c,x+2.5,y+2.5,w-5,big-3,on?'#ffc457':'#193579',3);
    Sky.ink.text(c,str,x+w*.5,y+big*.5,big*.579,on?'#151836':'#ffffe8','bold','center',w-6);
    return w
 }
 const skins={
    navy:['#16163a','#e1f5ff','#3569b1','#8fd7f4','#192461',['#3b83c4','#3567b7','#3157a6','#2d4793','#273d88']],
    blue:['#0c1a49','#fff6cd','#348bc4','#a7f3fb','#1d297b',['#48bfdf','#3289dc','#2870cd','#285bc1','#294aa3']],
    mint:['#0d2143','#092d4f','#8ee4c5','#ecffcf','#196989',['#c4ffe5','#9bf7d0','#7aecc3','#54d7bb','#4ac2bf']],
    yellow:['#281530','#311936','#ffcf52','#fffdc4','#b24137','sun'],
    paper:['#241832','#20214a','#fffae1','#fffde4','#be7962','paper'],
    red:['#261531','#ffffd9','#f96041','#ffd591','#842341','terra'],
    clay:['#261531','#ffffd9','#f96041','#ffd591','#842341','terra'],
    off:['#1b1d3d','#ccd4df','#4b567b','#869abd','#25254b','gray'],
    dark:['#101432','#fffbd8','#375383','#9ec3e6','#1a1b44','gray'],
    black:['#101432','#fffbd8','#233777','#78a0cd','#121437','base']
 };
 function button(c,x,y,w,h,skin='navy',depth=3,edge=2,pressed=false){
    const [outline,fg,base,highlight,shadow,ramp]=skins[skin]||skins.navy;
    const hot=skin==='yellow'||skin==='mint'||skin==='paper',p=edge;
    if(pressed){y+=depth;h-=depth;depth=0}
    const cut=h<35?8:17;
    fill(c,x,y,w,h,outline,cut);
    fill(c,x+p,y+p,w-2*p,h-2*p,shadow,cut-2);
    const t=grad(c,x,y+p,w,h-depth-2*p,ramp,false);
    fill(c,x+p,y+p,w-2*p,h-2*p-depth,t,cut-2);
    c.fillStyle=highlight;c.fillRect(x+p*3.12,y+p,w-p*6.24,p);
    c.fillRect(x+p,y+p*2.77,p*.9,h-depth-p*5.7);
    c.fillStyle=shadow;c.fillRect(x+w-p*1.91,y+p*2.31,p*.91,h-p*4.91-depth);
    if(h>27){
       c.fillStyle=hot?'#fffbea41':'#c2faff22';
       c.fillRect(x+2.68*p,y+2*p,w-5.36*p,Math.max(2,(h-depth-4*p)*.164));
       c.fillStyle='#ffffff7f';
       c.fillRect(x+3.1*p,y+2*p,3.82*p,p);
       c.fillStyle='#1413432b';c.fillRect(x+3*p,y+h-depth-p*1.9,w-6*p,p)
    }
    return fg
 }
 return {ramps,skins,grad,window,inset,rule,band,letter,keycap,button,glint}
})();
