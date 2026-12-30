'use strict';
// Harbor trials use the city's own river, bridges and reflection atlas.
// Steering orders move a spring-damped rudder, not the camera or the score.
Sky.regatta=(()=>{
 const {Mesh,shine,sin,cos,tau,rng}=Sky.mesh;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const yellow=0xffb92e,cream=0xfbf5e2,teal=0x087b8f,brass=0xc78335,
       navy=0x183654,red=0xdb442e,chartreuse=shine(0xc8fa49),ice=shine(0x94f1fc);
 const start=-22.97,end=22.43;
 const marks=[-19.48,-16.21,-11.12,-6.77,-2.21,2.66,8.49,14.22,19.85];
 const lane=y=>10+y*1.367;
 function fresh(seed,fast=false){
    const r=rng(seed^1978981),gates=[];let prev=0;
    for(let i=0;i<marks.length;i++){
       const lock=i===1||i===5;
       const dir=lock?0:prev>0?-1:prev<0?1:r()>.5?1:-1;
       gates.push({x:marks[i],dir,z:lane(dir),lock,state:0});prev=dir
    }
    return {id:2,seed,fast,gates,x:start,z:10,velocity:0,heading:0,helm:0,speed:0,time:0,index:0,
       success:0,streak:0,combo:0,points:0,finished:false,running:false,solved:false,flash:-5,click:-5}
 }
 function steer(p,d){
    if(![-1,0,1].includes(d)||p.finished)return false;
    p.helm=d;p.click=p.time;return true
 }
 function step(p,h){
    const pace=p.fast?2.91:1.91;
    p.time+=h;
    const speed=pace*(1+.228*clamp((p.x-start)/(end-start))+.038*Math.min(4,p.streak));
    p.speed+=(speed-p.speed)*(1-Math.exp(-h*3.1));
    const drift=sin(p.x*.837)*.441+sin(p.x*.41)*.328;
    // Stone arches pinch the fairway. The boom gate counts before the
    // fenders smoothly center the tender beneath the actual abutments.
    const lock=clamp(Math.min((Math.abs(p.x+14.81)-.65)/.63,(Math.abs(p.x-5.24)-.93)/1.18));
    const target=10+(lane(p.helm)-10)*(.156+.844*lock);
    p.velocity+=((target-p.z)*35-9.14*p.velocity+drift)*h;
    const limit=.531+lock*.999;
    p.z=clamp(p.z+p.velocity*h,10-limit,10+limit);
    p.heading+=(Math.atan2(p.velocity,p.speed+1.1)-p.heading)*(1-Math.exp(-h*5.35));
    p.x+=p.speed*h;
    const gate=p.gates[p.index];
    if(gate&&p.x>=gate.x){
       gate.state=Math.abs(p.z-gate.z)<(p.fast?.561:.685)?1:-1;
       p.flash=p.time;p.index++;
       if(gate.state===1){
          p.success++;p.streak++;p.points+=100+15*(p.streak-1);p.combo=Math.max(p.combo,p.streak)
       }else p.streak=0
    }
    if(p.x>end){p.finished=true;p.running=false;p.solved=p.success>=6}
 }
 function tick(p,seconds){
    if(!p.running||p.finished)return;
    let dt=clamp(seconds,0,.125);
    while(dt>0&&!p.finished){const h=Math.min(dt,1/90);step(p,h);dt-=h}
 }
 function camera(g,w,h){
    const p=g.overlay.game,t=g.still?0:p.time;
    const low=clamp(Math.min(Math.abs(p.x+13.55)-1.65,Math.abs(p.x-6.42)-1.79)*.68);
    const sway=g.still||!g.settings?.shake?0:.011*sin(4.96*t);
    const eye=[p.x-1.434,.119+.196*low+sway,10+(p.z-10)*.842];
    const light=g.overlay.light;
    const c=Sky.street.camera(w,h,eye,Math.PI*.5,-.145-.065*low,light,g.l.mobile?.827:.923);
    c.pilot=p;return c
 }
 function hull(m,t,p){
    // Loft the planked hull around seven transverse ribs, then cut a
    // teak cockpit and add the tiny pilot in a life jacket.
    const plank=[[-.52,.155,.127],[-.41,.183,.135],[-.21,.196,.14],[.089,.202,.153],[.29,.181,.177],[.438,.108,.191],[.591,.004,.211]];
    for(let i=0;i<plank.length-1;i++){
       const [z,w,h]=plank[i],[Z,W,H]=plank[i+1];
       for(let d of [-1,1]){
          const pts=(u,v,r)=>[[d*v*.42,-.071,u],[d*v*.97,.045,u],[d*v,r-.027,u],[d*v,r,u],[d*v*.91,r+.014,u]];
          const a=pts(z,w,h),b=pts(Z,W,H);
          for(let j=0;j<4;j++)m.poly([a[j],b[j],b[j+1],a[j+1]],[navy,red,cream,brass][j],[0,.01,0]);
          m.beam(a[3],b[3],.0086,cream,5);
          if(z>.04)m.poly([a[4],b[4],[0,H+.018,Z],[0,h+.018,z]],d<0?0xca8645:0xb77437,[0,0,0])
       }
    }
    m.box(0,.079,-.518,.31,.096,.019,red);
    m.box(0,.123,-.52,.313,.016,.023,cream);
    m.box(0,.066,-.191,.342,.029,.619,0xb07a46);
    m.box(0,.122,.014,.318,.047,.152,brass);
    for(let i=-2;i<=2;i++)m.box(i*.059,.085,-.214,.007,.008,.529,0x814c2a);
    m.box(0,.106,-.411,.338,.066,.151,navy);m.block(0,.158,-.422,.328,.074,.152,cream,.306,.152);
    for(let d of [-1,1]){
       m.box(.149*d,.128,-.221,.038,.033,.403,0xf7d6a2);
       m.beam([.159*d,.15,.196],[.119*d,.266,.126],.0084,cream);
       m.beam([.159*d,.174,.192],[.159*d,.212,.362],.0084,cream);
       m.cyl(d*.162,.236,.25,.016,.03,shine(d>0?0xe74242:0x4df8b6),6)
    }
    m.block(0,.205,.163,.321,.116,.044,0x4f959b,.232,.033,0,-.044);
    m.box(0,.267,.125,.251,.013,.026,cream);
    m.cyl(0,.146,-.553,.062,.121,navy,7);
    m.cyl(0,.207,-.553,.064,.027,cream,7);m.cyl(0,.227,-.553,.044,.016,red,7);
    m.beam([.137,.145,-.414],[.137,.421,-.432],.006,navy);
    for(let j=0;j<4;j++){
       const y=.40-j*.018,d=.019*sin(t*7.52+j*.63);
       m.poly([[.133,y,-.43],[.133+d,y+.015,-.575],[.133+d,y-.004,-.575],[.133,y-.019,-.43]],j===2?cream:red)
    }
    // Sundae pilots the boat. The cap and shoulders lean against the rudder.
    m.at(0,.123,-.206,Math.PI*.13*p.heading,1,()=>{
       m.ball(0,.055,0,.099,.096,.083,0xe55b29,10,5);
       m.box(0,.086,-.075,.164,.026,.021,cream);
       m.ball(0,.176,0,.121,.11,.11,0x3ecdb9,12,7);
       m.cyl(0,.251,0,.121,.031,navy,14);
       m.cyl(0,.282,0,.113,.045,cream,14,.107);
       m.cyl(0,.304,0,.115,.011,yellow,14);
       for(let k of [-1,1]){
          m.beam([.087*k,.087,.019],[.08*k,.071,.143],.027,0xee5432,7);
          m.ball(.077*k,.071,.144,.028,.028,.029,0x41ceb9,7,3);
          m.ball(.055*k,.167,.099,.013,.021,.017,navy,8,4)
       }
    },p.heading*.202)
 }
 function draw(m,p,t){
    t=p.time;
    const y=-.35+.011*sin(t*4.91);
    m.at(p.x,y,p.z,Math.PI*.5-p.heading*.549,.779,()=>hull(m,t,p),p.heading*.213,-.05-.031*cos(t*5.3));
    for(let d of [-1,1])for(let i=0;i<29;i++){
       const f=(i/29+t*.806)%1,a=f*1.78;
       const r=.017+.025*(1-f),z=p.z+d*(.121+f*.427+sin(i*4.23)*.021)-p.heading*f*.331;
       const x=p.x-.225-a+.016*sin(t+i),y=-.378+.026*sin(f*Math.PI*3+i)*sin(f*Math.PI);
       m.poly([[x,y,z+r],[x+.081,y+.009,z],[x+.04,y,z-r],[x-.016,y,z-r*.61]],shine(i%3===0?0xd7fff3:0x85cfe0))
    }
    for(const gate of p.gates){
       if(gate.x<p.x-1.55||gate.x>p.x+20)continue;
       const x=gate.x,z=gate.z,bright=gate.state<0?shine(0xff6135):gate.state>0?ice:chartreuse;
       for(const d of [-1,1]){
          const u=z+d*.712;
          const y=-.356+.023*sin(t*3.61+x+d);
          m.cyl(x,y,u,.112,.135,0xee5c2d,9,.091);
          m.cyl(x,y+.101,u,.075,.081,cream,8,.045);
          m.cyl(x,y+.192,u,.043,.139,red,8,.023);
          m.cyl(x,y+.369,u,.014,.431,navy,6);
          m.ball(x,y+.581,u,.041,.047,.041,bright,8,4);
          m.poly([[x,y+.56,u],[x,y+.39,u],[x+.029*sin(t*8+x),y+.471,u+d*.149]],bright)
       }
       if(!gate.state){
          const sy=.057+.046*sin(t*2.99+x);
          m.at(x,sy,z,-Math.PI/2,1,()=>{
             m.ring(0,0,0,.259,.023,.028,bright,28);
             m.ring(0,0,0,.211,.009,.018,shine(0xffee99),24);
             m.at(0,0,0,t*.88,1,()=>{
                m.block(0,0,0,.117,.139,.076,yellow,.162,.092);
                m.box(0,.006,0,.17,.031,.097,shine(0xffffd7));
                for(let i of [-1,1])m.cyl(i*.038,.079,0,.024,.028,brass,7)
             })
          })
       }
    }
 }
 return {fresh,steer,step,tick,camera,draw,marks,start,end}
})();
