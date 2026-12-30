'use strict';
// Compose press art from the same handmade plates as the title screen.
// No image downloads or font files outside the source archive.
const E=require('./env.cjs'),S=E.Sky,Z=S.enamel,X=S.pixel,I=S.ink;
const ink='#181438',cream='#fff9d4',gold='#ffcd54';
const scales=[[3,-1],[9,1],[6,0]];
function chip(c,cx,cy,w,h){
  const x=cx-w/2,y=cy-h/2;
  X.fill(c,x,y+5,w,h,'#1d123179',h*.36);
  X.fill(c,x,y,w,h,ink,h*.36);
  X.fill(c,x+3,y+3,w-6,h-6,Z.grad(c,x,y,w,h,['#3d386e','#1e183b'],16),h*.26);
  for(let a of [-1,1])Z.glint(c,cx+(w*.5-h*.506)*a,cy,h*.071,gold);
  Z.letter(c,'Build a city. Walk its streets.',cx,cy,h*.584,cream,'bold','center',w-h*2.11,3,ink)
}
function fan(c,cx,cy,k,time,animate=false){
   const gap=265;
   c.save();c.translate(cx,cy);c.scale(k,k);
   for(let [j,[id,side]] of scales.entries()){
      const r=S.rules.cards[id],era=r.era,word=S.rules.eras[era],hero=side===0;
      // The landings line up with the three short taps of the opening score.
      const beat=.04+[0,2,1][j]*.102,t=animate?Math.sin(Math.PI*S.layout.clamp((time-beat)/.686))**2:0;
      const u=hero?1.058:1,W=326,H=388;
      c.save();c.translate(side*gap*(1+.027*t),side?27-19*t:-8-17*t);c.scale(u,u);c.rotate(side*.168*(1+.07*t));c.translate(-W/2,-H/2);
      // Keep all important type and both outside corner stars visible in the fan.
      S.print.foil(c,W,H,era);
      const hue=['#833736','#213d76','#502679'][era];
      X.fill(c,10,10,W-20,326,hue,10);
      X.fill(c,12,12,W-24,53,Z.grad(c,0,13,0,57,[['#fa7745','#b83a39','#792d40'],['#39aadd','#2563b6','#202c67'],['#b579d5','#7b44ad','#452265']][era],17),9);
      const x=hero?52:side<0?28:92;
      I.icon(c,word.toLowerCase(),x+12,37,34,cream);
      Z.letter(c,word.toUpperCase(),x+38,37,23.1,cream,'bold','left',W-x-65,3,ink,2);
      X.fill(c,12,61,W-24,264,ink,3);
      S.posters.draw(c,id,16,65,W-32,256);
      c.fillStyle=gold;c.fillRect(12,325,W-24,3);c.fillStyle=hue;c.fillRect(12,328,W-24,3);
      Z.letter(c,r.name,hero?W/2:side<0?25:W-24,352,hero?34:28.2,hue,'italic',hero?'center':side<0?'left':'right',hero?W-39:W-94,2,'#fffdeb');
      if(hero){Z.glint(c,23,350,2.9,'#ffba47');Z.glint(c,W-26,350,2.9,'#ffba47')}
      c.restore()
   }
   c.restore()
}
function stars(c,w,maxY){
   // The tall formats include a small stretch of open sky above the harbor.
   if(maxY<1)return;
   const a=Z.grad(c,0,0,w,maxY,['#0e1541','#191c58','#232860','#344883'],32);
   c.fillStyle=a;c.fillRect(0,0,w,maxY+2);
   const dice=X.rnd(129);
   for(let i=0;i<118;i++){
      const x=Math.floor(dice()*w/5)*5,y=Math.floor(dice()*maxY/5)*5;
      c.fillStyle=i%4?'#8ba9d7':'#edd29a';
      c.fillRect(x,y,3,3);if(i%17===0)Z.glint(c,x,y,3,'#ffe7b8')
   }
}
function actor(c,x,y,k,time){
  c.fillStyle='#1611388c';c.beginPath();c.ellipse(x+29*k,y+73*k,31*k,5*k,0,0,Math.PI*2);c.fill();
  S.coast.actors(c,time,x,y,k)
}
function twilight(c,w,y,h=115){
  const a=c.createLinearGradient(0,y-h,0,y+h);
  a.addColorStop(0,'#30286200');a.addColorStop(.5,'#292d65');a.addColorStop(1,'#292d6500');
  c.fillStyle=a;c.fillRect(0,y-h,w,h*2)
}
function wide(c,w,h,t=1.14,still=true){
   c.save();c.scale(w/1600,h/900);
   const clock=still?3.2:t+2.06;
   S.coast.draw(c,1600,900,clock,{empty:true});
   let wash=c.createLinearGradient(0,0,0,850);
   wash.addColorStop(0,'#090d3780');wash.addColorStop(.34,'#160e3000');wash.addColorStop(.68,'#14103300');wash.addColorStop(1,'#1513365f');
   c.fillStyle=wash;c.fillRect(0,0,1600,900);
   S.badge.logotype(c,39,44,809,still?0:4*S.brand.launch((t-.348)*.765));
   chip(c,443,321,666,62);
   actor(c,1058,465,5.01,clock);
   fan(c,454,598,.916,t,!still);
   c.restore()
}
function vertical(c,w,h,t=3.2){
   const W=1080,H=h*W/w,f=S.layout.clamp((H-1350)/570);
   c.save();c.scale(w/W,w/W);
   const k=3.93+f*1.72,y=367+f*51,x=W*.5-(278+f*19)*k;
   c.fillStyle=ink;c.fillRect(0,0,W,H);stars(c,W,y);
   const balloons=[[.155+.04*f,.366-.026*f,106+24*f],[.591,.391-.096*f,51],[.696,.498-.072*f,41]].map(
      ([u,v,size])=>[Math.round((u*W-x)/k),Math.round((v*H-y)/k),Math.round(size/k)]
   );
   S.coast.draw(c,W,H,t,{empty:true,view:[k,x,y],balloons});twilight(c,W,y,94);
   const dark=c.createLinearGradient(0,H-450,0,H);
   dark.addColorStop(0,'#13113800');dark.addColorStop(.87,'#131138ba');dark.addColorStop(1,'#131138f0');
   c.fillStyle=dark;c.fillRect(0,H-450,W,450);
   const lw=958,ly=52+f*48;
   S.badge.logotype(c,(W-lw)/2,ly,lw);
   chip(c,W/2,ly+lw*66/237+57,761,67);
   actor(c,220+30*f,H-773-236*f,5.74+1.48*f,t);
   fan(c,540,H-269-70*f,1.011+.095*f,t);
   c.restore()
}
module.exports={wide,vertical,fan,chip,actor};
