'use strict';
// All of the lights live in world space. The same clock drives the view
// from the wheel, a photograph, the party on the water and the distant sound.
Sky.lanterns=(()=>{
 const {Mesh,rng,shine,sin,cos,tau,tint}=Sky.mesh;
 const clip=k=>Math.max(0,Math.min(1,k));
 const gold=0xffbd4c,tangerine=0xff7448,ivory=0xffeda7,rose=0xff6b98,sky=0x71defd,mint=0x5dffcd;
 const stars=[
   [1.92,-.86,4.05,7.69,gold,1.08],
   [3.49,2.55,4.34,9.33,sky,.788],
   [5.12,-2.71,4.39,8.01,rose,.932],
   [6.54,1.02,5.18,7.77,ivory,1.194],
   [9.38,-2.41,4.21,10.51,mint,.749],
   [9.67,2.51,4.61,9.91,rose,.824],
   [11.26,-.11,5.07,7.44,tangerine,1.291],
   [14.6,1.48,3.51,9.26,sky,1.023],
   [16.47,-1.81,3.66,7.48,gold,1.19],
   [19.83,-2.42,4.21,9.75,ivory,.961],
   [20.26,2.32,3.89,10.01,mint,.712],
   [21.07,.172,5.481,8.24,rose,1.228],
   [24.16,-.762,4.096,8.08,sky,1.042],
   [26.11,-3.38,4.43,8.72,tangerine,.798],
   [26.47,2.76,4.693,8.42,gold,1.091],
   [27.01,-.447,5.78,7.06,mint,1.123],
   [29.45,-.009,4.19,7.21,ivory,1.463]
 ];
 const duration=37.6;
 function streak(m,p,q,width,side,c){
    const x=side[0]*width,y=side[1]*width,z=side[2]*width;
    const a=[p[0]+x,p[1]+y,p[2]+z],b=[p[0]-x,p[1]-y,p[2]-z];
    m.raw(a,b,q,c)
 }
 function star(m,p,r,cam,c){
    const [x,y,z]=p,[a,b,d]=cam.x,[u,v,w]=cam.y;
    const top=[x+u*r,y+v*r,z+w*r],bottom=[x-u*r,y-v*r,z-w*r];
    m.raw(top,bottom,[x+a*r,y+b*r,z+d*r],c);
    m.raw(bottom,top,[x-a*r,y-b*r,z-d*r],c)
 }
 function reflection(m,x,z,t,c,width,fade){
    // Broken streaks only on the water between the two quays.
    for(let j=0;j<16;j++){
       const a=x+.137*cos(j*32+t*2),y=z+j*.103+.012*sin(t*1.72+j);
       if(y>14.53)break;
       const k=width*(.341+.179*cos(j+t*1.9)+.173*sin(9*j-t*2.3));
       m.raw([a-k,-.388,y],[a+k,-.388,y+.008],[a+.1,-.388,y+.028],shine(tint(c,fade*(1-j*.045))))
    }
 }
 function shell(m,cam,time,idx,small){
    const [beat,x,h,z,col,size]=stars[idx],t=time-beat,y=h+1.095;
    if(t<-1.26||t>2.22||!cam.test(x,.5*y,z,y*.5+1.48))return;
    const r=rng(82261+idx*413);
    if(t<0){
       // A rising tail decelerates as it reaches the crown of the arc.
       const path=j=>{
          const q=clip(1+j/1.26);
          return [x+(q-1)*.536*(idx%2?1:-1),-.223+(y+.223)*q*(1.641-.641*q),z+.259*(1-q)]
       };
       const p=path(t);
       streak(m,p,path(t-.17),.017,cam.x,shine(gold));star(m,p,.032,cam,shine(ivory));
       for(let j=1;j<19;j++){
          const v=path(t-.022*j);
          v[0]+=(r()-.5)*j*.004;v[1]-=j*.004;
          star(m,v,.0135*(1-j/24),cam,shine(j%4?gold:ivory))
       }
       if(!small)reflection(m,x,z,t,gold,.286,.6);
       return
    }
    const n=small?48:96;
    const opening=a=>size*2.21*(1-Math.exp(-a*1.97));
    const a=opening(t);
    for(let j=0;j<n;j++){
       const ang=j*2.39996323+idx*.721;
       const f=1-(j+.5)*(2/n),k=Math.sqrt(1-f*f);
       const ring=idx%4===1&&j%3===2;
       const longitude=ring?cos(ang):k*cos(ang),latitude=ring?sin(ang):f,depth=ring?.201*cos(ang):sin(ang)*k;
       const q=ring?.806:.612+.42*r(),fall=.239+.131*r();
       const life=1.414+.795*r();if(t>=life)continue;
       const visible=clip((life-t)*2.3);
       const scale=.0227*(.837+.49*r())*visible;
       const hue=ring?ivory:j%5?col:idx%2?gold:ivory;
       const v=(j0,radius)=>[x+longitude*q*radius+.116*j0,y+latitude*q*radius-fall*j0*j0,z+depth*q*radius];
       const head=v(t,a);
       const tip=t<.217||j%4===3?0xfff0c3:hue;
       star(m,head,scale*1.62,cam,shine(tip));
       const s0=Math.max(0,t-.217-.408*r()),tail=v(s0,opening(s0));
       const axis=Math.abs(head[0]-tail[0])>Math.abs(head[1]-tail[1])?cam.y:cam.x;
       streak(m,head,tail,scale*.967,axis,shine(tint(hue,.911)));
       if(!small&&j%2===0&&t>.42){
          const d=Math.max(0,t-.53);
          const s=v(d,opening(d));s[1]-=.022;
          star(m,s,scale*(.879+.231*sin(j+9*t)),cam,shine(ivory))
       }
    }
    if(!small&&t<1.84)reflection(m,x,z,t,col,1.154,.888-.317*t)
 }
 function paper(m,x,y,z,t,i,k,near){
    const color=[0xff9b38,0xff7055,0xffce5c,0xff7849,0xffb649][i%5];
    const w=.068*k,h=.118*k,d=.068*k;
    if(!near){
       m.block(x,y,z,w,h,d,shine(color),w*.81,d*.81);
       return
    }
    m.at(x,y,z,.513*t+i,1,()=>{
       m.block(0,h*.35,0,w,h*.27,d,shine(tint(color,.816)),w*.72,d*.72);
       m.block(0,0,0,w,h*.45,d,shine(color));
       m.block(0,-h*.35,0,w*.63,h*.26,d*.63,shine(ivory),w,d);
       m.box(0,-h*.51,0,w*.72,h*.084,d*.72,0x903b27);
       m.box(0,-h*.598,0,w*.33,h*.098,d*.33,shine(0xffcb7c))
    },.124*cos(1.423*t+i),.088*sin(t*1.13+i))
 }
 function live(cam){
    const m=new Mesh(),{time,small,still}=cam.festival;
    const r=rng(55611);
    const t=still?9.97:time;
    for(let i=0;i<(small?54:92);i++){
       const x0=-10.3+r()*14.5,z=6.58+7.19*r(),s=.754+r()*.86;
       const released=i*27/92+r()*2.8-4.095;
       const age=t-released,speed=.413+.104*r();if(age<0)continue;
       const y=-.224+age*speed+.132*sin(age+i);
       const x=x0+Math.min(2.554,age*.077)+.34*sin(age*.57+i*57);
       const k=s*clip((duration-t)*.452)*clip(age*2);
       if(k<.03||Math.abs(x+15)<1||Math.abs(x-5)<.89||!cam.test(x,y,z,.228))continue;
       paper(m,x,y,z,age,i,k,Math.hypot(x-cam.eye[0],y-cam.eye[1],z-cam.eye[2])<7.29&&!small);
       if(y<2.5&&!small)reflection(m,x,z,t+i,gold,.184,.546)
    }
    for(let i=0;i<stars.length;i++)shell(m,cam,t,i,small);
    return m.finish()
 }
 // The brightest shell in the air lights the haze, roofs and ripples.
 // The falloff is slow and local to the flare. No full-screen flash.
 function glow(cam){
    const clock=cam.festival?.still?9.97:cam.festival?.time;
    if(clock==null)return null;
    let strength=0,out=null;
    for(const [t,x,y,z,c,k] of stars){
       const age=clock-t;
       if(age<0||age>2.4)continue;
       const v=k*clip(age/.133)*clip((2.42-age)/1.65)*Math.exp(-age*.63);
       if(v<=strength)continue;
       strength=v;
       const rr=1-Math.exp(-age*2.1),size=k*rr;
       out={center:[x,y+1.095-.311*age*age,z,v],color:[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,.052+size*.183]}
    }
    return out
 }
 return {duration,stars,live,glow}
})();
