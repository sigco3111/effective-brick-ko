'use strict';
// "Last Light", a cut-paper film projected into the actual
// cinema mesh. Low frame cadence, offset plates and a serrated horizon give
// the paper its own character as the player moves past the theatre.
Sky.picture=(()=>{
 const {sin,cos,tau,shine,tint,rng,rgb,Mesh}=Sky.mesh;
 const {clamp}=Sky.world;
 const timing={choice:8.65,end:21.2};
 const ease=u=>{const t=clamp(u);return t*t*(3-2*t)};
 const blend=(a,b,t)=>rgb((a>>16&255)*(1-t)+(b>>16&255)*t,(a>>8&255)*(1-t)+(b>>8&255)*t,(a&255)*(1-t)+(b&255)*t);
 const cream=0xfff3c6,marigold=0xffc348,rose=0xeb4147,brick=0xa12d43,navy=0x142436,ink=0x0c1d33,
    sea=0x337388,orange=0xea6e3a,peach=0xffae71,ivory=0xffedc3,blue=0x226588,ice=0x96f6ed;
 function paper(m){
    let z=0;
    const layer=n=>{z=n*.00077};
    // Edges are clipped on the projection plate so no fragment spills over
    // the wall even if the projector is seen from behind the third row.
    function cut(v,j,k,d){
       const a=[];let p=v.at(-1),u=(p[j]-k)*d;
       for(const b of v){
          const w=(b[j]-k)*d;
          if((w<0)!==(u<0)){
             const f=u/(u-w);
             a.push([p[0]+f*(b[0]-p[0]),p[1]+f*(b[1]-p[1])])
          }
          if(w>=0)a.push(b);
          p=b;u=w
       }
       return a
    }
    function poly(v,c){
       if(v.some(([x,y])=>x<0||x>1200||y<0||y>630)){
          for(const t of [[0,0,1],[0,1200,-1],[1,0,1],[1,630,-1]]){
             v=cut(v,...t);if(v.length<3)return
          }
       }
       const point=([x,y])=>m.point((x-600)*.002,(315-y)*.002,z);
       const a=point(v[0]),col=shine(c);let b=point(v[1]);
       for(let j=2;j<v.length;j++){
          const d=point(v[j]);m.raw(a,b,d,col);b=d
       }
    }
    const rect=(x,y,w,h,c)=>{
       if(w<=0||h<=0||x>1200||x+w<0||y>630||y+h<0)return;
       poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c)
    };
    const oval=(x,y,r,h,c,n=16)=>{
       if(x+r<0||x-r>1200||y+h<0||y-h>630||r<=0||h<=0)return;
       poly(Array.from({length:n},(_,i)=>[x+r*sin(i*tau/n),y+h*cos(i*tau/n)]),c)
    };
    const stroke=(x,y,u,v,w,c)=>{
       const k=.5*w/(Math.hypot(u-x,v-y)||1),a=(y-v)*k,b=(u-x)*k;
       poly([[x-a,y-b],[x+a,y+b],[u+a,v+b],[u-a,v-b]],c)
    };
    const star=(x,y,r,c)=>{
       poly([[x,y-1.61*r],[x+r*.39,y],[x,y+1.61*r],[x-r*.39,y]],c);
       poly([[x-r,y],[x,y-r*.34],[x+r,y],[x,y+r*.34]],c)
    };
    return {poly,layer,stroke,oval,rect,star}
 }
 function frame(cam,time){
    const full=cam.pier?.kind===31;
    const v=full?cam.pier.at:(time+13.05)%timing.end;
    const reel=full?cam.pier.reel:Math.floor((time+13.05)/timing.end)%2+1;
    const distance=cam.eye?Math.hypot(cam.eye[0]+31.6,cam.eye[2]-13.43):50;
    const fine=full||distance<8.9;
    const rate=fine?15:distance<18?7.5:3;
    return {fine,t:Math.floor(v*rate)/rate,reel}
 }
 function show(m,cam,time,at=frame(cam,time)){
    const {t,reel,fine}=at;
    const {poly,layer,stroke,oval,rect,star}=paper(m);
    const r=rng(777),night=ease(t/10.7),sw=ease((t-8.67)/4.76);
    const arrives=ease((t-13.12)/1.14);
    const lunar=reel===2?t>8.62:false;
    const light=lunar?ice:cream,warm=lunar?0x6fe6ee:0xffcf46;
    const laser=arrives>.5;
    const moonX=982-63*night,moonY=420-293*night;
    layer(0);
    const dusk=blend(0xf58c62,0x1a2546,night);
    for(let i=0;i<8;i++)rect(0,i*60,1200,60,blend(dusk,blend(peach,0x674268,night),i/7));
    rect(0,480,1200,150,blend(0x72939c,0x18314d,night));
    layer(1);oval(349,287+t*19,128,128,marigold,32);
    oval(moonX,moonY,89,89,blend(peach,cream,night),32);
    if(lunar&&laser)oval(moonX,moonY,108+12*sin(t*.917),108+12*sin(t*.917),0x69989c,36);
    layer(2);
    if(lunar&&laser)oval(moonX,moonY,82,82,ice,29);
    for(let j=0;j<(fine?50:14);j++){
       const a=r()*1200,b=r()*314;
       if(Math.hypot(a-moonX,b-moonY)>104&&r()<night)star(a,b,2+r()*3+1.7*sin(t*4+j),cream)
    }
    for(let i=0;i<6;i++){
       const a=(i*241+t*7)%1500-120,b=101+67*sin(i*11.3),col=blend(0xffc595,0x414365,night);
       oval(a,b,46,10,col,9);oval(a-41,b+1,29,8,col,8);oval(a+24,b-6,33,13,col,9);
       rect(a-94,b,184,7,col)
    }
    layer(3);
    const ridge=blend(0xb25659,0x273450,night);
    for(let j=0;j<8;j++){
       const x=j*187-73+sin(j*7)*46;
       poly([[x-264,473],[x,257+66*cos(4.53*j)],[x+262,473]],ridge)
    }
    layer(4);
    // Repeating islands shift slightly against the mountains.
    for(let i=0;i<27;i++){
       const w=33+r()*36,h=r()*131;
       rect(i*48-42-t*.69,460-h,w,16+h,blend(0x864457,0x222b44,night));
       if(i%5===0)rect(i*48-t*.69,410-h,7,80,navy)
    }
    const lx=259,ly=207;
    const panels=arrives>.73;
    layer(5);
    if(panels&&!lunar){
       const y=277+51*sin(t*1.92);
       poly([[lx,ly-10],[1200,y-153],[1200,y+124],[lx,ly+14]],0xeaa858);
       layer(6);poly([[lx,ly-6],[1200,y-106],[1200,y+89],[lx,ly+11]],0xffd984)
    }
    if(lunar&&panels){
       const tone=0x3c8598;
       for(let i=0;i<2;i++){
          const k=i?1:-1;
          stroke(moonX,moonY,721+148*k,207,5,tone);
          stroke(721+148*k,207,i?987:460,379,4,tone)
       }
    }
    layer(7);
    const base=blend(0x643143,navy,night);
    poly([[0,353],[177,364],[379,466],[451,487],[0,492]],base);
    for(let i=0;i<7;i++){
       const x=596+i*103,h=74+42*sin(i*57.69)+r()*80;
       rect(x,472-h,108,h,base);
       poly([[x-8,476-h],[x+53,418-h],[x+117,476-h]],base);
       if(i%3===0)rect(x+7,436-h,14,63,base);
       layer(8);
       for(let j=0;j<3;j++)for(let q=0;q<1+Math.floor(h/60);q++){
          const on=panels?t>14.56+i*.372+q*.2:r()<.104;
          rect(x+16+j*31,481-h+q*44,13,22,on?warm:0x44546b)
       }
       layer(7)
    }
    // The tide tower in three paper plates.
    layer(9);
    rect(147,406,220,48,navy);rect(119,449,294,23,navy);
    poly([[201,421],[225,236],[294,236],[317,421]],ivory);
    rect(216,177,86,61,ink);
    poly([[190,186],[258,125],[329,186]],rose);
    rect(254,98,6,47,navy);
    poly([[254,83],[254,133],[188,104]],rose);
    layer(10);
    rect(209,232,101,16,brick);
    rect(222,188,73,39,panels?light:0x484c5d);
    for(let i=0;i<3;i++){
       const x=222-i*6,y=259+i*54;
       poly([[x,y],[517-x,y],[520-x,y+28],[x-3,y+28]],rose)
    }
    layer(11);
    rect(246,362,28,65,navy);oval(260,364,14,13,navy,11);
    rect(243,180,5,54,navy);rect(271,180,5,54,navy);
    if(panels)star(lx,ly,41+sin(t*3)*6,light);
    rect(0,477,1200,153,blend(0x277187,0x112743,night));
    layer(12);
    for(let i=0;i<(fine?51:17);i++){
       const x=r()*1242-46+sin(i+t*1.42)*17,y=483+r()*144;
       rect(x,y,r()*52+12,2+r()*3,blend(0x75bbc0,0x365f7b,night))
    }
    for(let j=0;j<9;j++){
       const x=(panels?lunar?moonX:lx:349)+28*sin(22*j+t*2.15);
       const w=(108-j*9)*(.965+sin(t+j)*.27);
       rect(x-w/2,487+j*14,w,3+(j%2)*3,panels||night<.74?warm:0xff9071)
    }
    // The final ferry. At the fork the post bird has one star to spend.
    layer(13);
    const a=381+8*t+Math.max(0,t-14)*(lunar?27:-42),b=527+sin(t*2.41)*5.53;
    poly([[a-176,b-21],[a+111,b-21],[a+75,b+27],[a-139,b+24]],ink);
    rect(a-111,b-61,161,42,cream);
    rect(a-55,b-99,37,68,rose);
    layer(14);
    rect(a-124,b-71,182,14,ink);
    rect(a-55,b-97,37,10,navy);rect(a-12,b-89,69,25,ivory);
    rect(a-11,b-98,68,9,ink);
    for(let j=0;j<5;j++)rect(a-99+28*j,b-49,16,19,panels?marigold:sea);
    rect(a-166,b-12,257,9,rose);
    if(fine)for(let j=0;j<6;j++){
       const u=(j/6+t*.619)%1;
       oval(a-37+95*u,b-103-59*u,8+5*u,6+5*u,0xf5a773,9)
    }
    layer(15);
    for(let j=0;j<11;j++)rect(a-148+j*26,b+24+(j%2)*7,21,3,ice);
    const px=1103-471*ease(t/8.65)+(lunar?moonX-618:lx-633)*sw+Math.max(t-14,0)*114;
    const py=264-82*ease(t/8.35)+12*sin(t*3.16)+(lunar?-111:-51)*sw+Math.max(0,t-14)*19;
    if(t<17.7||px<1300){
       const wing=Math.sin(t*13.1),sgn=t>13.8?1:-1;
       poly([[px-21*sgn,py],[px-63*sgn,py-32],[px-47*sgn,py+12]],cream);
       oval(px,py,39,29,marigold,15);
       layer(16);
       const ex=px+22*sgn;
       oval(ex,py-7,19,14,ink,12);
       poly([[px+30*sgn,py+1],[px+53*sgn,py+6],[px+30*sgn,py+11]],rose);
       poly([[px-7*sgn,py],[px-54*sgn,py-18-31*wing],[px-27*sgn,py+23]],sea);
       layer(17);oval(ex+4*sgn,py-9,4.6,7.7,ice,7);
       if(t<13.91){
          const yy=py+58;
          stroke(px-14,py+22,px-26,yy,4,navy);stroke(px+14,py+22,px+26,yy,4,navy);
          rect(px-37,yy-8,74,39,rose);
          layer(18);rect(px-29,yy-15,19,8,orange);rect(px+10,yy-15,19,8,orange);
          star(px,yy+11,14,cream)
       }
    }
    if(panels&&fine){
       for(let i=0;i<6;i++)star(735+290*sin(i*45.45+t*.3),93+r()*261,3+7*Math.abs(sin(t*3+i)),light)
    }
 }
 return {timing,show,frame}
})();
