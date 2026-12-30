'use strict';
// Meridian's 2D art runs on its own little grid. A cel is a palette and
// an index buffer. One ImageData upload when a sprite is first requested.
// Never read pixels from the 3D city or quantize the scene behind the HUD.
Sky.pixel=(()=>{
 const D='#12172f',K='#202b46',N='#364464',B='#536a87',ice='#a3c9d1',sky='#4ea5d1',river='#3266a4',navy='#2d4170',
   snow='#fffde5',cream='#ffeabb',gold='#ffca51',honey='#eda139',copper='#c46134',rust='#983b37',
   clay='#e55339',coral='#ff8960',plum='#70304d',mauve='#a55a90',pink='#ff92a4',
   jade='#278778',mint='#77e4ac',teal='#3eb6ac',forest='#186268',leaf='#8fcd52',lemon='#dbef75';
 const palette={D,K,N,B,ice,sky,river,navy,snow,cream,gold,honey,copper,rust,clay,coral,plum,mauve,pink,jade,mint,teal,forest,leaf,lemon};
 const cache=new Map();
 const rnd=seed=>{let q=seed>>>0;return ()=>{q=Math.imul(q,1664525)+1013904223>>>0;return q/4294967296}};
 function grid(w,h,seed=42){
    const rand=rnd(seed),field=new Uint16Array(w*h),keys=new Map([[null,0]]),colors=[0];
    const floor=Math.floor,round=Math.round;
    function index(col){
       if(typeof col==='number')return col;
       if(col==null)return 0;
       if(keys.has(col))return keys.get(col);
       const n=parseInt(col.slice(1),16);
       colors.push(((255<<24)|(n&255)<<16|(n&65280)|(n>>>16))>>>0);
       keys.set(col,colors.length-1);return colors.length-1
    }
    function dot(x,y,col){
       x=round(x);y=round(y);if(x<0||y<0||x>=w||y>=h)return;
       field[x+y*w]=index(col)
    }
    function box(x,y,a,b,col){
       x=round(x);y=round(y);
       const x0=Math.max(0,x),x1=Math.min(w,x+round(a)),y1=Math.min(h,y+round(b)),n=index(col);
       if(x1<=x0)return;
       for(let v=Math.max(0,y);v<y1;v++)field.fill(n,v*w+x0,v*w+x1)
    }
    function line(x,y,u,v,col,width=1){
       x=round(x);y=round(y);u=round(u);v=round(v);
       const dx=Math.abs(u-x),sx=x<u?1:-1,dy=-Math.abs(v-y),sy=y<v?1:-1,n=index(col);
       if(!Number.isFinite(dx+dy))return;
       let f=dx+dy;
       while(true){
          if(width===1)dot(x,y,n);else box(x,y,width,width,n);
          if(x===u&&y===v)break;
          const t=2*f;
          if(t>=dy){f+=dy;x+=sx}
          if(t<=dx){f+=dx;y+=sy}
       }
    }
    function oval(x,y,a,b,col){
       if(b===0){box(x-a,y,2*a+1,1,col);return}
       const n=index(col);
       for(let v=Math.max(-b,-y);v<=b&&y+v<h;v++){
          const k=round(a*Math.sqrt(Math.max(0,1-v*v/(b*b))));
          box(x-k,y+v,2*k+1,1,n)
       }
    }
    function poly(p,col,edge){
       const n=index(col);
       let y0=h,y1=0;
       for(const [,v] of p){y0=Math.min(v,y0);y1=Math.max(v,y1)}
       const a=[];
       for(let y=Math.max(0,Math.ceil(y0));y<Math.min(y1,h);y++){
          a.length=0;
          for(let j=p.length-1,i=0;i<p.length;j=i++){
             const [x,v]=p[i],[u,z]=p[j];
             if((y>=v)!==(y>=z))a.push(x+(y-v)*(u-x)/(z-v))
          }
          a.sort((a,b)=>a-b);
          for(let i=1;i<a.length;i+=2)box(round(a[i-1]),y,round(a[i])-round(a[i-1])+1,1,n)
       }
       for(let j=p.length-1,i=0;i<p.length;j=i++)line(...p[j],...p[i],edge||n)
    }
    function trim(col,diagonal=false){
       const original=field.slice(),n=index(col);
       for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const i=x+w*y;
          if(original[i])continue;
          if(x&&original[i-1]||x<w-1&&original[i+1]||y&&original[i-w]||y<h-1&&original[i+w]||
           diagonal&&(x&&(original[i-w-1]||original[i+w-1])||x<w-1&&(original[i-w+1]||original[i+w+1])))field[i]=n
       }
    }
    function stamp(src,x=0,y=0,table={}){
       const dict=Object.fromEntries(Object.entries(table).map(([k,col])=>[k,index(col)]));
       const rows=src.trim().split('/');
       rows.forEach((row,i)=>{for(let j=0;j<row.length;j++)if(dict[row[j]])dot(x+j,y+i,dict[row[j]])})
    }
    function bitmap(){
       const can=Sky.canvas(w,h),ctx=can.getContext('2d'),img=ctx.createImageData(w,h);
       const target=new Uint32Array(img.data.buffer,img.data.byteOffset,w*h);
       for(let i=0;i<field.length;i++)target[i]=colors[field[i]];
       ctx.putImageData(img,0,0);return can
    }
    return {w,h,field,rand,dot,line,box,oval,poly,trim,stamp,index,bitmap}
 }
 function sprite(key,w,h,paint,seed){
    if(!cache.has(key)){
       const g=grid(w,h,seed);
       paint(g);cache.set(key,g.bitmap())
    }
    return cache.get(key)
 }
 function image(c,s,x,y,w,h){
    const old=c.imageSmoothingEnabled;
    c.imageSmoothingEnabled=false;c.drawImage(s,x,y,w,h);c.imageSmoothingEnabled=old
 }
 // Pixel cut corners. Single path to allow Clip and stroked focus rings.
 function contour(c,x,y,w,h,r=6){
    let n=Math.min(r<5?1:r<14?2:3,Math.floor(h/6),Math.floor(w/6));
    const u=Math.min(3,Math.max(1,Math.floor(Math.min(w,h,r*3)/13)));
    if(n*u*2>Math.min(w,h))n=1;
    c.beginPath();
    if(n<1||!r){c.rect(x,y,w,h);return}
    const l=x+w,d=y+h,k=n*u;
    c.moveTo(x+k,y);c.lineTo(l-k,y);
    for(let j=1;j<=n;j++){c.lineTo(l-k+(j-1)*u,y+j*u);c.lineTo(l-k+j*u,y+j*u)}
    c.lineTo(l,d-k);
    for(let j=1;j<=n;j++){c.lineTo(l-j*u,d-k+(j-1)*u);c.lineTo(l-j*u,d-k+j*u)}
    c.lineTo(x+k,d);
    for(let j=1;j<=n;j++){c.lineTo(x+k-(j-1)*u,d-j*u);c.lineTo(x+k-j*u,d-j*u)}
    c.lineTo(x,y+k);
    for(let j=1;j<=n;j++){c.lineTo(x+j*u,y+k-(j-1)*u);c.lineTo(x+j*u,y+k-j*u)}
    c.closePath()
 }
 function fill(c,x,y,w,h,col,r=5){contour(c,x,y,w,h,r);c.fillStyle=col;c.fill()}
 const panels={
    navy:[D,'#223950','#5a7490','#101d35','#fff1cf'],
    black:[D,'#15233e','#354f6a','#0d172b','#fff4d2'],
    mint:[D,'#79dca2','#dcffb3','#1c8e75','#102939'],
    red:[D,'#d6503a','#ffaf74','#87323c','#fff6d9'],
    clay:[D,'#e86741','#ffbe7a','#a63f34','#fff8dc'],
    yellow:[D,'#ffc95b','#fff6ac','#c77338','#292439'],
    paper:[D,'#fff0cb','#fff9e0','#cf9975','#24223a'],
    blue:[D,'#3764a3','#77bddb','#253664','#fffada'],
    dark:[D,'#2b384e','#59748c','#15243c','#e2edf0'],
    off:[D,'#505969','#747c80','#293447','#d3d5d1']
 };
 function panel(...a){return Sky.enamel.button(...a)}
 function stud(c,x,y,gold=false){
    const base=gold?honey:N;
    c.fillStyle=D;c.fillRect(x-3,y-3,6,7);c.fillStyle=base;c.fillRect(x-2,y-2,4,5);
    c.fillStyle=gold?cream:ice;c.fillRect(x-2,y-2,3,2)
 }
 return {palette,panels,rnd,grid,sprite,image,contour,fill,panel,stud}
})();
