'use strict';
Sky.ink=(()=>{
 const fonts={regular:"'BrickLocal','Galmuri9'",bold:"'BrickExpress','Galmuri9'",italic:"'BrickTerminal','Galmuri9'",number:"'BrickExpress','Galmuri9'"};
 const colors={navy:'#202742',dark:'#161b33',paper:'#fff1ce',milk:'#fffae5',mist:'#bed4d5',blue:'#4079c2',lime:'#ffcb59',mint:'#8ae4b8',coral:'#ff8863'};
 function grad(c,x,y,a,b,cols){
   const g=c.createLinearGradient(x,y,a,b);
   for(let i=0;i<cols.length;i++){let k=cols[i];if(typeof k==='string')g.addColorStop(i/(cols.length-1),k);else g.addColorStop(k[0],k[1])}return g
 }
 function halo(c,x,y,r,col,fade='#ffffff00'){
   if(r<=0)return;
   const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,fade);
   c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function raise(c,k=.35,d=6,r=13){c.shadowColor='rgba(0,12,29,'+k+')';c.shadowOffsetY=Math.min(6,d*.84);c.shadowBlur=k>.6?1.83:0}
 function flat(c){c.shadowBlur=0;c.shadowColor='transparent';c.shadowOffsetY=0}
 function finish(c,fill,stroke,width=1){
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function rect(c,x,y,w,h,r,fill,stroke,b){
   if(r>=4&&w>14&&h>11)Sky.pixel.contour(c,x,y,w,h,r);
   else{c.beginPath();c.rect(x,y,w,h)}
   finish(c,fill,stroke,b)
 }
 function path(c,vertices,close=false){
   c.beginPath();c.moveTo(vertices[0][0],vertices[0][1]);
   for(let i=1;i<vertices.length;i++)c.lineTo(vertices[i][0],vertices[i][1]);
   if(close)c.closePath()
 }
 function poly(c,pts,fill,stroke,b){path(c,pts,true);finish(c,fill,stroke,b)}
 function line(c,pts,stroke,b){path(c,pts);finish(c,null,stroke,b)}
 function disk(c,x,y,r,fill,stroke,b){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,6.28319);finish(c,fill,stroke,b)}
 function text(c,str,x,y,sz,fill,face='bold',align='left',max=10000,tracking=0){
   if(!str&&str!==0||max<=0)return;
   if(face==='italic'||face==='bold'||face==='number')tracking=Math.max(tracking,-sz*.012);
   if(face==='regular'&&sz<17)face='bold';
   c.font=sz+'px '+(fonts[face]||face)+', sans-serif';
   c.textAlign=align;c.textBaseline='middle';
   if(tracking)c.letterSpacing=tracking+'px';
   c.fillStyle=fill;c.fillText(String(str),x,y,max);
   if(tracking)c.letterSpacing='0px'
 }
 function para(c,str,x,y,max,sz,fill,face='regular',step=sz*1.27,limit=3,align='left'){
    c.font=sz+'px '+fonts[face]+', sans-serif';
    const a=[];let l='';
    for(let s of str.split(' ')){
       const t=l?l+' '+s:s;
       if(l&&c.measureText(t).width>max){a.push(l);l=s}else l=t
    }
    a.push(l);
    if(a.length>limit&&sz>10)return para(c,str,x,y,max,sz-.5,fill,face,step-.54,limit,align);
    a.forEach((r,i)=>text(c,r,x,y+i*step,sz,fill,face,align,max));return a.length
 }
 function icon(c,id,x,y,size,color=colors.milk,weight=1.91){
   if(Sky.sprites?.icon(c,id,x,y,size,color))return;
   c.save();c.translate(x,y);c.scale(size/24,size/24);c.lineJoin=c.lineCap='round';
   const l=(v,w=weight)=>line(c,v,color,w),p=v=>poly(c,v,color),o=(x,y,r,w=weight)=>disk(c,x,y,r,null,color,w),
      d=(x,y,r)=>disk(c,x,y,r,color),box=(x,y,w,h,r=1)=>rect(c,x,y,w,h,r,null,color,weight);
   switch(id){
    case 'boat':l([[-10,1],[10,1],[6,7],[-6,7],[-10,1]]);l([[-6,1],[-4,-5],[4,-5],[7,1]]);l([[0,-5],[0,-10],[5,-8]]);l([[-9,10],[-4,9],[0,10],[5,9],[9,10]]);break;
    case 'radio':box(-10,-5,20,14,3.2);l([[-6,-5],[7,-10]]);o(-3,2,3.8,1.65);l([[4,0],[7,0]]);d(5,4,.96);break;
    case 'chat':l([[-9,-8],[9,-8],[9,5],[0,5],[-6,10],[-6,5],[-9,5],[-9,-8]]);for(let i=-1;i<=1;i++)d(i*4,-1,1.1);break;
    case 'bus':box(-8,-9,16,16,3);box(-5,-6,10,6,1.1);d(4,4,1.3);d(-4,4,1.3);l([[-5,7],[-5,10]]);l([[5,7],[5,10]]);break;
    case 'ticket':l([[-10,-7],[10,-7],[10,-3],[8,-2],[7,0],[8,2],[10,3],[10,7],[-10,7],[-10,3],[-8,2],[-7,0],[-8,-2],[-10,-3],[-10,-7]]);l([[3,-5],[3,-3]]);l([[3,-.5],[3,.5]]);l([[3,3],[3,5]]);break;
    case 'tree':l([[0,5],[0,10]]);l([[-2,6],[-7,6],[-4,1],[-7,1],[-3,-4],[-5,-4],[0,-10],[5,-4],[3,-4],[7,1],[4,1],[7,6],[-2,6]]);break;
    case 'book':l([[-9,-7],[-4,-8],[0,-6],[4,-8],[9,-7],[9,7],[4,6],[0,8],[-4,6],[-9,7],[-9,-7]]);l([[0,-6],[0,7]]);break;
    case 'heart':c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-3,5,-11,0,-9,-6);c.bezierCurveTo(-7,-10,-2,-9,0,-6);c.bezierCurveTo(2,-9,7,-10,9,-6);c.bezierCurveTo(11,0,3,5,0,9);finish(c,null,color,2);break;
    case 'settings':for(let i=-1;i<=1;i++){let u=i===0?4:-4;l([[-9,i*7],[u-2.2,i*7]]);o(u,i*7,2.2);l([[u+2.2,i*7],[9,i*7]])}break;
    case 'flag':l([[-7,10],[-7,-9],[2,-9],[3,-7],[9,-7],[9,2],[2,2],[1,0],[-7,0]]);break;
    case 'survey':o(-1.5,-1.5,7.1);l([[4,4],[9.5,9.5]],2.7);l([[-4.8,-1.5],[1.8,-1.5]]);l([[-1.5,-4.8],[-1.5,1.8]]);break;
    case 'idea':c.beginPath();c.arc(0,-3.2,6.6,2.05,7.38);finish(c,null,color,weight);l([[-3,3],[-2.5,5],[2.5,5],[3,3]]);l([[-1.7,8.7],[1.7,8.7]]);l([[0,4],[0,-1],[-2,-3],[0,-1],[2,-3]]);break;
    case 'quill':l([[-9,9],[4,-4]]);l([[-6,6],[-5,0],[1,-7],[7,-9],[9,-8],[8,-2],[4,2],[-1,2],[1,3],[-3,5],[-6,6]]);break;
    case 'waveDot':
     l([[-6.6,1.6],[-7.4,-4.5],[-6.2,-5.6],[-4.96,-5.3],[-3.16,-.35],[-5.32,-8.1],[-4.36,-9.48],[-2.97,-9],[-.22,-1.37],[-1.38,-9.3],[-.34,-10.28],[1.09,-9.7],[2.46,-2.15],[2.34,-7.17],[3.62,-7.94],[4.76,-7],[5.97,1.3],[8.53,-1.08],[10,-.3],[10,.91],[6.14,7.17],[3.11,9.21],[-1.14,9.48],[-4.39,7.18],[-6.6,1.6]],1.67);
     l([[-10.6,2],[-9.67,6.15],[-7.81,8.33]],1.55);l([[7,-9.2],[9,-7],[9.7,-4.9]],1.55);break;
    case 'money':case 'wallet':
     box(-10,-6,20,14,2.33);l([[-8,-6],[-8,-7], [5,-10],[6,-6]]);
     rect(c,1,-2,9.4,6,1.4,color);break;
    case 'time':case 'clock':o(0,0,9.18);l([[0,-5],[0,.11],[3.6,2.31]]);break;
    case 'calendar':
     box(-9,-7,18,16.5,2.7);l([[-9,-2],[9,-2]]);
     for(let x of [-4.7,4.7])l([[x,-9.5],[x,-5.5]]);
     for(let x of [-4.86,0,4.86])for(let y of [1.62,5.57])d(x,y,1);break;
    case 'rise':case 'progress':
     l([[-9,6],[-2,-1],[2,3],[10,-6]],2.7);l([[3,-6],[10,-6],[10,1]],2.68);break;
    case 'level':case 'evolve':
     for(let y of [-4.3,3.3])p([[-9,y+1],[-.15,y-4.83],[9,y+1],[9,y+5.636],[0,y-.161],[-9,y+5.636]]);break;
    case 'medieval':
     l([[-9,8],[-9,-8],[-6,-8],[-6,-4],[-2,-4],[-2,-9],[2,-9],[2,-4],[6,-4],[6,-8],[9,-8],[9,8],[3,8],[3,3],[0,1],[-3,3],[-3,8],[-9,8]]);break;
    case 'present':case 'city':
     l([[-10,9],[-10,-3],[-4,-3],[-4,-9],[3,-9],[3,-1],[9,-1],[9,9],[-10,9]]);
     l([[-4,-3],[-4,8]]);l([[3,-1],[3,9]]);for(let y of [-5,-1,3])d(-.44,y,1);break;
    case 'future':
      c.rotate(-.61);c.beginPath();c.ellipse(0,0,11.2,4.5,0,0,6.28319);finish(c,null,color,weight);
      c.beginPath();c.ellipse(0,0,4.5,11.2,0,0,6.28319);finish(c,null,color,weight);d(0,0,1.7);break;
    case 'left':case 'right':if(id==='left')c.scale(-1,1);l([[-9,0],[9,0]],2.47);l([[2,-7],[9,0],[2,7]],2.47);break;
    case 'angle':l([[-3,-7],[4,0],[-3,7]],2.6);break;
    case 'plus':case 'minus':case 'close':
      if(id==='close')c.rotate(Math.PI/4);l([[-7,0],[7,0]],2.31);if(id!=='minus')l([[0,-7],[0,7]],2.31);break;
    case 'menu':for(let i=-1;i<=1;i++)l([[-8,6*i],[8,6*i]],2.38);break;
    case 'help':
      o(0,0,9.2);
      c.beginPath();c.moveTo(-3,-3);c.bezierCurveTo(-3.1,-7.3,3.2,-6.4,3.2,-3.2);c.bezierCurveTo(3.2,-1,0,-.83,0,1.71);finish(c,null,color,2.03);d(0,5.079,1.22);break;
    case 'lock':box(-7,-1,14,10.5,2);c.beginPath();c.arc(0,-3,5,Math.PI,2*Math.PI);finish(c,null,color,2.23);l([[-5,-3],[-5,-1]]);l([[5,-3],[5,-1]]);break;
    case 'flip':case 'swap':
      l([[-9,-4],[8,-4],[3,-9]],2.36);l([[9,4],[-8,4],[-3,9]],2.36);break;
    case 'bell':
      c.beginPath();c.moveTo(-9,6);c.bezierCurveTo(-3.5,.6,-9,-7.56,0,-7.56);c.bezierCurveTo(9,-7.56,3.5,.6,9,6);c.closePath();
      finish(c,null,color,2);l([[0,-9.72],[0,-7.46]]);l([[-1.5,9],[1.5,9]]);break;
    case 'sound':case 'mute':
      p([[-10,-3],[-6,-3],[0,-9],[0,9],[-6,3],[-10,3]]);
      if(id==='mute'){l([[4,-4],[10,4]]);l([[10,-4],[4,4]])}
      else for(let i of [5,10]){c.beginPath();c.arc(0,0,i,-.766,.766);finish(c,null,color,2)}break;
    case 'map':
      l([[-10,-7],[-3,-10],[3,-7],[10,-10],[10,7],[3,10],[-3,7],[-10,10],[-10,-7]]);l([[-3,-10],[-3,7]]);l([[3,-7],[3,10]]);break;
    case 'rail':
       rect(c,-7.6,-9.2,15.2,15.3,3.6,null,color,1.93);
       l([[-7,-1.7],[7,-1.7]]);l([[0,-9],[0,-2]]);o(-4.2,2.1,.86);o(4.2,2.1,.86);
       l([[-4,6],[-7.6,10]]);l([[4,6],[7.6,10]]);break;
    case 'pause':l([[-4,-7],[-4,7]],3.7);l([[4,-7],[4,7]],3.7);break;
    case 'bike':o(-6.7,4.6,3.5);o(6.7,4.6,3.5);l([[-7,4.5],[-3,-2.5],[3.5,-2.5],[0,4.5],[-7,4.5]]);l([[-4.5,-5.5],[0,4.5]]);l([[6.7,4.5],[2.5,-6.6],[6,-6.6]]);l([[-6.6,-5.5],[-2.2,-5.5]]);break;
    case 'car':
     l([[-9,1],[-6,-6],[-4,-7],[4,-7],[6,-6],[9,1]]);
     box(-10,-1,20,7.5,2);d(-6.5,2.65,1.21);d(6.5,2.65,1.21);
     l([[-7.5,6.5],[-7.5,8.5]],3.22);l([[7.5,6.5],[7.5,8.5]],3.22);break;
    case 'door':
     l([[-9,9],[9,9]]);l([[-6.5,8.5],[-6.5,-9.5],[6.5,-9.5],[6.5,8.5]]);
     p([[-6,-9], [1,-5],[1,9],[-6,9]]);d(3.96,1,1);break;
    case 'wheel':
     o(0,-2,8);o(0,-2,1.5);l([[-5,10],[0,-2],[5,10]]);
     for(let i=0;i<6;i++)d(8*Math.sin(i*Math.PI/3),-2+8*Math.cos(i*Math.PI/3),1.95);break;
    case 'bolt':p([[2.5,-10],[-8,1],[-1,1],[-3,10],[8,-2],[1,-2]]);break;
    case 'walk':
      d(2,-8.62,2.32);l([[-7.01,-.077],[-5.72,-3.54],[.48,-5],[-.82,1.561],[4.29,5.076],[5.36,10.12]],2.465);
      l([[.58,-4.58],[4.37,-.913],[7.55,-.47]],2.19);l([[-.861,1.37],[-3.282,6.06],[-7.391,9.516]],2.337);break;
    case 'fly':
      l([[-10,1.577],[9.227,-9.205],[2.034,10.094],[-1.17,3.44],[-10,1.577]],2.17);l([[-1.17,3.44],[8.8,-8.87]],1.811);break;
    case 'sun':
      o(0,0,5.12);for(let i=0;i<8;i++){l([[0,-8.022],[0,-10.66]]);c.rotate(.785398)}break;
    case 'locate':
      d(0,0,2.5);o(0,0,7.077);for(let i=0;i<4;i++){l([[0,-10.38],[0,-7]]);c.rotate(Math.PI/2)}break;
    case 'fullscreen':
      for(let i=0;i<4;i++){l([[3.7,-9],[9,-9],[9,-3.7]],2.24);c.rotate(Math.PI/2)}break;
    case 'camera':l([[-8,-5],[-5,-5],[-3,-8],[3,-8],[5,-5],[10,-5],[10,8],[-10,8],[-10,-5],[-8,-5]]);o(0,1,4.28);break;
    case 'turnL':case 'turnR':case 'loop':
      if(id==='turnL')c.scale(-1,1);c.beginPath();c.arc(0,0,8.36,.513,5.716);finish(c,null,color,2.2);l([[8.836,-9],[8.836,-3],[2.835,-3]],2.25);break;
    case 'pin':c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-16,-5,-4,-10,0,-10);c.bezierCurveTo(4,-10,16,-5,0,10);finish(c,null,color,1.9);o(0,-2.8,2.5);break;
    case 'card':case 'deck':
      c.rotate(.154);box(-4.5,-9,12.8,17.2,2.08);l([[-8.137,-6.9],[-10,7.8],[-2.91,9.325]]);
      l([[-1.46,3],[5.4,3]],1.537);break;
    case 'cube':
      l([[0,-10],[9,-5],[9,5],[0,10],[-9,5],[-9,-5],[0,-10]]);l([[-9,-5],[0,0],[9,-5]]);l([[0,0],[0,10]]);break;
    case 'stack':
      l([[-10,-4.5],[0,-10],[10,-4.5],[0,.471],[-10,-4.5]]);l([[-10,.328],[0,5.357],[10,.328]]);l([[-10,5.08],[0,10],[10,5.08]]);break;
    case 'network':
      for(let i=0;i<3;i++){o(0,-7.575,2.47);l([[0,-5],[0,0]]);c.rotate(2.0944)}
      d(0,0,1.9);break;
    case 'moon':c.beginPath();c.arc(.21,0,9.31,.39,4.36);c.bezierCurveTo(-7,3,6,6.1,8.89,3.5);finish(c,null,color,2);break;
    case 'link':c.rotate(-.75);for(let i=0;i<2;i++){c.beginPath();c.moveTo(-.759,-4.2);c.lineTo(-6,-4.2);c.arc(-6,0,4.2,-1.571,-4.712,true);c.lineTo(-.76,4.2);finish(c,null,color,1.91);c.rotate(Math.PI)}l([[-4,0],[4,0]]);break;
    case 'check':l([[-8,0],[-2,6],[9,-6]],2.8);break;
    case 'infinite':c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-13,18,-13,-18,0,0);c.bezierCurveTo(13,18,13,-18,0,0);finish(c,null,color,2.3);break;
    case 'trophy':l([[-6,-9],[6,-9],[6,-4],[5,1],[2,4],[0,4.52],[-2,4],[-5,1],[-6,-4],[-6,-9]]);for(let i of [-1,1])l([[i*6,-7],[i*10,-7],[i*10,-3],[i*5,1]]);l([[0,4.5],[0,8.4]]);l([[-4,9],[4,9]]);break;
    case 'water':for(let y of [-5,0,5]){c.beginPath();c.moveTo(-10,y);c.bezierCurveTo(0,y-6,-1,y+5,10,y);finish(c,null,color,2)}break;
    case 'hand':l([[-3,6],[-9,-1],[-6,-3],[-3,0],[-3,-8],[0,-9],[1,-2],[8,0],[7,7],[4,10],[-1,10],[-3,6]]);break;
    case 'info':o(0,0,9.3);d(0,-4.5,1.27);l([[0,-.37],[0,4.8]],2.26);break;
    case 'music':l([[-4,6],[-4,-7],[8,-9],[8,4]]);l([[-4,-4],[8,-6]]);o(-7,6,3);o(5,4,3);break;
    case 'spark':p([[0,-11],[2.7,-2.7],[10,0],[2.7,2.7],[0,11],[-2.7,2.7],[-10,0],[-2.7,-2.7]]);break;
   }
   c.restore()
 }
 const {mark}=Sky.brand,logo=Sky.badge.mast;
 function dots(c,x,y,w,h,size=15,color='#ffffff40'){
    for(let a=x;a<x+w;a+=size)for(let b=y;b<y+h;b+=size)disk(c,a,b,.975,color)
 }
 return {fonts,colors,grad,halo,raise,flat,rect,poly,path,line,disk,text,para,icon,mark,logo,dots}
})();
