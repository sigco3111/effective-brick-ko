'use strict';
// Hand-lettering that belongs to Echo, with uneven baselines, ink pools
// and a little wobble in the upstrokes. Coordinates are nib widths at 24.
const {Path2D}=require('@napi-rs/canvas');
const E=require('./env.cjs'),S=E.Sky;
const letter={
 ' ':[8,''],
 M:[24,'M0 22 Q1 15 2 3 C3 -1 4 1 5 5 L10 17 Q12 15 15 8 Q19 0 20 1 Q21 2 21 21'],
 L:[16,'M4 0 C2 7 1 16 1 21 Q4 22 14 20'],
 T:[18,'M0 2 Q9 0 17 1 M9 2 Q7 14 8 21'],
 E:[16,'M4 2 Q1 11 2 21 Q6 21 15 20 M3 11 Q8 10 13 10 M1 2 Q9 0 15 1'],
 O:[20,'M10 1 C4 0 0 8 1 15 C2 26 16 23 17 10 C18 1 12 0 8 2'],
 P:[17,'M3 2 Q2 11 2 22 M1 3 C13 -3 17 3 15 8 Q13 13 3 13'],
 S:[17,'M15 3 C10 -2 1 1 2 6 C3 10 15 10 14 16 C13 21 5 24 0 19'],
 I:[10,'M2 1 L8 1 M5 2 Q4 9 4 20 M0 21 L8 21'],
 A:[19,'M0 21 C4 11 8 0 10 0 Q12 0 16 21 M3 14 Q11 12 16 13'],
 B:[18,'M3 2 Q2 9 1 21 M1 2 C19 -3 18 9 6 10 C22 9 16 23 2 21'],
 a:[14,'M10 10 C5 5 0 13 1 19 Q2 26 10 13 M11 8 Q9 21 13 21'],
 b:[14,'M3 0 Q1 14 1 20 M2 16 C10 3 15 10 11 17 Q7 24 2 20'],
 c:[12,'M10 11 C7 4 0 11 1 17 Q2 25 11 19'],
 d:[14,'M10 10 C4 5 -1 14 1 20 Q3 25 10 14 M12 -1 Q8 15 11 21'],
 e:[13,'M1 16 C8 15 13 11 9 9 C5 6 0 12 1 17 Q2 25 12 19'],
 f:[10,'M2 28 L3 9 Q4 -2 10 1 M0 11 Q7 10 9 10'],
 g:[14,'M11 11 C4 4 -1 14 1 19 Q4 24 11 13 M11 9 C11 26 8 33 0 27'],
 h:[14,'M3 0 Q1 13 1 21 M1 19 C6 6 12 5 11 14 Q10 19 13 21'],
 i:[6,'M2 9 Q1 17 3 21 M2 3 L2.3 2'],
 j:[7,'M4 9 Q4 32 -2 27 M4 3 L4.5 2'],
 k:[13,'M3 0 Q1 15 1 21 M2 16 L11 8 M6 13 Q8 18 12 21'],
 l:[7,'M3 0 Q-1 21 5 21'],
 m:[21,'M1 9 Q2 13 1 21 C3 14 10 2 10 13 L10 20 C11 14 19 2 18 14 Q17 21 20 21'],
 n:[14,'M1 9 Q2 13 1 21 C5 10 12 3 11 14 Q10 21 13 20'],
 o:[14,'M8 9 C3 7 -1 14 2 19 C5 24 12 20 11 13 Q11 8 7 9'],
 p:[14,'M1 9 Q2 14 1 28 M2 14 C10 3 15 11 10 18 Q6 23 1 20'],
 r:[10,'M1 10 L1 21 C1 14 4 8 9 9'],
 s:[12,'M10 10 C6 5 0 11 3 13 C6 15 12 15 9 19 Q6 23 1 20'],
 t:[11,'M5 3 C3 15 2 25 10 20 M0 10 Q5 9 10 9'],
 u:[14,'M2 9 C-1 26 4 25 11 12 M11 9 Q10 20 13 21'],
 v:[13,'M1 10 Q3 20 5 21 Q7 21 12 8'],
 w:[19,'M1 9 C1 19 3 27 8 13 Q10 7 10 14 Q13 30 18 9'],
 x:[13,'M1 10 L11 21 M11 9 Q4 15 1 21'],
 y:[14,'M1 9 Q2 17 7 21 M12 9 Q7 27 1 28 Q-1 29 -2 27'],
 '0':[15,'M9 2 C3 1 0 12 2 18 C5 26 13 20 13 8 Q13 0 8 2'],
 '1':[12,'M1 6 Q5 4 7 1 Q5 15 6 21 M1 21 L10 21'],
 '2':[16,'M1 6 C3 -1 14 -1 13 6 C12 11 4 16 1 21 Q4 22 15 20'],
 '3':[15,'M1 3 Q16 -3 12 5 Q10 8 6 10 Q18 10 11 19 Q7 23 1 20'],
 '.':[6,'M2 21 L2.6 20'],
 '’':[6,'M3 2 L1 6'],
 ':':[7,'M3 7 L3.2 6 M2 17 L2.4 16'],
 '!':[8,'M4 1 L2 14 M2 21 L2.2 20'],
 '?':[14,'M1 5 C2 -2 16 -1 12 7 C10 11 5 10 6 15 M6 21 L6.3 20'],
 ',':[6,'M3 20 L1 24']
};
const paths=new Map(),blue='#122345',scarlet='#ba3229',grit=new Map();
const random=S.mesh.rng;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=v=>1-(1-clamp(v))**3;
function write(c,text,x,y,size,ink=blue,seed=17,spacing=1.43){
   const rng=random(seed),s=size/24;
   let u=0;
   if(c){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round'}
   for(const ch of text){
      let q=letter[ch];
      if(!q)throw Error('Missing lettering for '+ch);
      if(c){
         if(q[1]){
            if(!paths.has(ch))paths.set(ch,new Path2D(q[1]));
            c.save();c.translate(u+.41,(rng()-.5)*1.43+.43*Math.sin(u*.138));
            c.transform(.983+rng()*.049,(rng()-.5)*.081,-.169+(rng()-.5)*.071,.967+.052*rng(),2.3,0);
            c.strokeStyle=ink;c.lineWidth=(['.',':','!','i'].includes(ch)?3.43:2.56)+rng()*.38;
            c.stroke(paths.get(ch));c.globalAlpha*=.247;c.lineWidth*=.73;c.translate(.63,.477);c.stroke(paths.get(ch));
            c.restore()
         }
      }
      u+=q[0]+spacing
   }
   if(c)c.restore();
   return (u-spacing+1)*s
}
function paper(w,h=58){
   if(grit.has(w+'-'+h))return grit.get(w+'-'+h);
   const {img,c}=E.init(w*4,h*4);
   c.scale(4,4);
   const r=random(97);
   c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=w;j+=3)c.lineTo(j,.2+r()*.75);
   c.lineTo(w,1);
   for(let j=3;j<h;j+=2)c.lineTo(w-.33-r()*1.16,j);
   for(let j=w;j>0;j-=4)c.lineTo(j,h-r()*.87);
   for(let j=h-1;j>1;j-=3)c.lineTo(.4+r()*.95,j);
   c.closePath();c.clip();
   const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#fffbe1');bg.addColorStop(.68,'#fff5d3');bg.addColorStop(1,'#ffefc7');
   c.fillStyle=bg;c.fillRect(0,0,w,h);
   c.save();c.beginPath();c.rect(2,0,8,h);c.clip();
   for(let i=-2;i<6;i++){
      c.strokeStyle=i%2?'#176baf':'#cd4532';c.lineWidth=6;
      c.beginPath();c.moveTo(0,i*14+4);c.lineTo(14,i*14-6);c.stroke()
   }
   c.restore();
   c.fillStyle='#e59377';c.fillRect(15,0,.6,h);
   for(let j=0;j<9*w;j++){
      c.fillStyle=j%2?'#b1602b17':'#fffefdb9';c.fillRect(r()*w,r()*h,r()*.663,.16+r()*.39)
   }
   grit.set(w+'-'+h,img);return img
}
function underline(c,x,y,w,rev,col=scarlet){
   if(rev<=0)return;
   const r=random(67);c.save();c.lineCap='round';
   c.strokeStyle=col;
   for(let i=0;i<8;i++){
      c.globalAlpha=i?.193:.886;c.lineWidth=i?.373:1.997;
      const start=x-.9+r()*4,end=w+r()*4-2;
      const v=y-2+4*r();
      c.beginPath();c.moveTo(start,v);
      for(let j=1;j<=Math.ceil(rev*29);j++){
         const q=j/29;
         c.lineTo(start+q*end,v-1.34*sin(q*Math.PI)+.499*r())
      }
      c.stroke()
   }
   c.restore()
}
const {sin,cos}=Math;
function slip(c,w,h,time,line){
   const vertical=h>w;
   const labels=['My set ends at 12:10.','Last train leaves at 12:00.','One more song?'];
   const txt=labels[line],phrase=txt.split('12:')[0],font=25;
   const size=Math.ceil(write(null,txt,0,0,font))+48,height=52;
   const x0=write(null,phrase,0,0,font)+23;
   const len=[2,2,1.7][line];
   const z=Math.floor(time*15+.0001)/15;
   if(z<=0||time>len)return;
   const into=ease(z/.187),out=1-ease((len-z)/.127);
   const sc=Math.min((vertical?.84:.525)*w/size,(vertical?.059:.123)*h/height);
   const a=vertical?w*.5:w*.066+sc*size*.5;
   const x=line===2&&!vertical?w*.737:a;
   const y=h*(vertical?.747:.816)+height*sc*(.991*(1-into)+.71*out);
   c.save();c.translate(x,y);c.rotate((line===1?.024:-.033)+(1-into)*.084-out*.067);
   c.globalAlpha=clamp(into)*(1-out);c.scale(sc,sc);c.translate(-size/2,-height/2);
   c.save();c.shadowColor='#080e25b5';c.shadowOffsetY=2.1*sc;c.shadowBlur=sc*4.25;
   c.drawImage(paper(size,height),0,0,size,height);c.restore();
   write(c,txt,25,12,font,blue,23+line);
   if(line<2)underline(c,x0+1,40,size-x0-25,ease((z-.736)/.489));
   else underline(c,size-98,45,66,ease((z-.59)/.42));
   c.restore()
}
function circle(c,x,y,r,t,seed=227){
   if(t<=0)return;
   const p=random(seed),a=clamp(Math.floor(t*15)/6),alpha=c.globalAlpha;
   c.save();c.translate(x,y);c.scale(r,r);
   c.lineCap='round';c.lineJoin='round';c.strokeStyle='#ffe643';
   for(let i=0;i<8;i++){
      c.globalAlpha=alpha*(i?.234:.96);
      c.lineWidth=i?.006:.036;
      const z=.971+p()*.062;
      c.beginPath();
      for(let j=0;j<a*108;j++){
         const q=j/100,u=4.09+Math.PI*2*q;
         const k=z+.03*sin(4*u+.565)+.013*p()-.04*q;
         c.lineTo(cos(u)*k,sin(u)*k*.979)
      }
      c.stroke()
   }
   c.restore()
}
module.exports={write,slip,circle,underline,letter,paper};
