'use strict';
// Mechanical pencil, dry graphite and two washes. The surveyor works in local
// drawing coordinates. No bitmaps, type illustrations or traced assets.
Sky.pencil=(()=>{
 const graphite='#344049',blue='#336b86',red='#ad4e37',shade='#3b5567',paper='#f8f2de',warm='#ddc598';
 const {sin,cos,tau}=Sky.mesh;
 const known=new Map();
 // One-line drafting alphabet. The small changes of slant, stroke and baseline
 // are seeded; revisiting a page never makes the pencil marks swim.
 const lettering={
    A:'062046/1434',B:'060030414233034344453606',C:'4020100105163645',D:'06003041453606',E:'40000646/0333',
    F:'060040/0333',G:'40201001051636454323',H:'0006/4046/0343',I:'1030/2026/1636',J:'004045361605',
    K:'0006/400346',L:'000646',M:'0600234046',N:'06004640',O:'10203041453616050110',P:'06003041423303',
    Q:'10203041453616050110/2447',R:'06003041423303/2346',S:'413010010213334445361605',T:'0040/2026',
    U:'000516364540',V:'002640',W:'0016233640',X:'0046/0640',Y:'002340/2326',Z:'00400646',
    '0':'10203041453616050110/1531','1':'022026/1636','2':'0110304142240646','3':'001030412344361606',
    '4':'3036/300444','5':'400003134445361605','6':'4010010516364544330312','7':'004016','8':'13334130100112233445453616050413',
    '9':'4313020110304145361605','/':'0640','-':'0333','.':'1615',':':'1112/1516','+':'0343/2125','?':'01103041422324/2526'
 };
 // Improve curves without losing the broken strokes of the graphite.
 function pencil(c,seed){
    const random=Sky.mesh.rng(seed);
    const wiggle=()=>random()-.5;
    const jitter=(n=1)=>wiggle()*n;
    function stroke(pts,w=1,tint=graphite,a=.78,noise=.58){
       if(pts.length<2)return;
       c.save();c.strokeStyle=tint;
       c.lineCap='round';c.lineJoin='round';
       const count=w>=.79?3:2;
       for(let j=0;j<count;j++){
          const faint=j>0;c.globalAlpha=Math.min(1,a*(j===0?.78:.34));
          c.lineWidth=Math.max(.24,w*(j===0?.93:.58)*(.84+random()*.34));
          const width=noise*(j===0?.64:1.8);
          let [x,y]=pts[0];
          c.beginPath();c.moveTo(x+jitter(width),y+jitter(width));
          for(let i=1;i<pts.length;i++){
             const [u,v]=pts[i],n=Math.max(1,Math.floor(Math.hypot(u-x,v-y)/9.8));
             const ax=jitter(width*1.86),ay=jitter(width*1.86);
             for(let z=1;z<=n;z++){
                const f=z/n,k=sin(f*Math.PI);
                c.lineTo(x+(u-x)*f+ax*k+jitter(width*.57),y+(v-y)*f+ay*k+jitter(width*.57))
             }
             x=u;y=v
          }
          c.stroke()
       }
       c.restore()
    }
    const pen=(x,y,a,b,w=1,t=graphite,v=.76)=>stroke([[x,y],[a,b]],w,t,v);
    function curve(pts,w=1,tint=graphite,a=.8){
       const arr=[];
       for(let i=0;i<pts.length-1;i++){
          const p=pts[Math.max(0,i-1)],q=pts[i],r=pts[i+1],s=pts[Math.min(pts.length-1,i+2)];
          for(let k=0;k<7;k++){
             const t=k/7;
             arr.push([0,1].map(j=>q[j]+.5*t*((r[j]-p[j])+t*(2*p[j]-5*q[j]+4*r[j]-s[j]+t*(3*q[j]-p[j]-3*r[j]+s[j])))))
          }
       }
       arr.push(pts[pts.length-1]);stroke(arr,w,tint,a,.41)
    }
    function shape(p,color=paper,a=1){
       c.save();c.fillStyle=color;c.globalAlpha=a;
       c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.fill();c.restore()
    }
    function hatch(p,space=4,slant=.626,tint=graphite,alpha=.46,weight=.73){
       const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
       const x=Math.min(...xs),X=Math.max(...xs),y=Math.min(...ys),Y=Math.max(...ys);
       c.save();c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.closePath();c.clip();
       const shift=(Y-y)*slant;
       for(let i=x-Math.abs(shift)-5;i<X+Math.abs(shift)+5;i+=space*(.71+random()*.52)){
          const u=i+jitter(1.8);
          pen(u,y-1,u-shift+jitter(2),Y+1,weight*(.71+random()*.61),tint,alpha*(.51+random()*.8))
       }
       c.restore()
    }
    function face(p,amount=0,tint=graphite,w=1.1,slash=.58,bg=paper){
       shape(p,bg);
       if(amount){
          shape(p,tint,amount*.158);
          hatch(p,Math.max(1.46,5.7-amount*4),slash,tint,.36+amount*.28,.63+amount*.09);
          if(amount>.71)hatch(p,3.61,-1.21,tint,.48,.53)
       }
       stroke([...p,p[0]],w,tint,.84)
    }
    const circle=(x,y,r,h=r,n=42,t=0,en=tau)=>Array.from({length:n+1},(_,i)=>[x+r*cos(t+(en-t)*i/n),y+h*sin(t+(en-t)*i/n)]);
    const loop=(x,y,r,h=r,w=1,t=graphite,a=.78)=>stroke(circle(x,y,r,h,Math.max(14,Math.ceil(.71*r))),w,t,a);
    function note(s,x,y,h=12,angle=0,col=graphite,alpha=.86){
       c.save();c.translate(x,y);c.rotate(angle);
       let a=0;
       for(const ch of s.toUpperCase()){
          const glyph=lettering[ch];const widen=.95+random()*.14,tilt=.115+random()*.15,v=jitter(h*.11);
          if(glyph)for(const segment of glyph.split('/')){
             const p=[];
             for(let j=0;j<segment.length;j+=2){
                const y=+segment[j+1]/6;
                p.push([a+(+segment[j]/6*widen-y*tilt)*h,y*h+v])
             }
             stroke(p,h*.085+.31,col,alpha,.344)
          }
          a+=h*(ch===' '?.47:.907+jitter(.084))
       }
       c.restore()
    }
    function arrow(points,col=red){
       curve(points,.91,col,.9);
       const [x,y]=points.at(-1),[u,v]=points.at(-2),q=Math.atan2(v-y,u-x);
       for(let k of [-1,1])pen(x,y,x+cos(q+k*.39)*7.1,y+sin(q+k*.39)*7.1,1.02,col,.95)
    }
    function cloud(x,y,w){
       const p=[];for(let i=0;i<=17;i++){
         p.push([x+i*w/17,y+sin(Math.PI*i/17)*jitter(8)-Math.sin(Math.PI*i/17)*9*(1.1+.45*Math.cos(i))])
       }
       curve(p,.66,blue,.33);pen(x-6,y+2,x+w+17,y+1,.5,blue,.31)
    }
    function tree(x,y,h){
       const p=[];
       for(let j=0;j<39;j++){
          const a=j*tau/38,r=.875+random()*.31;
          p.push([x+h*.325*r*cos(a)*(1+sin(a)*.302),y-h*.641+h*.422*r*sin(a)])
       }
       face(p,.37,shade,.72,.56);hatch(p,3.41,-.45,shade,.49,.64);
       stroke([[x,y],[x-1,y-.39*h],[x+.032*h,y-.64*h]],1.23);
       for(let j=0;j<6;j++)pen(x,y-.3*h,x+jitter(h*.49),y-h*(.48+random()*.301),.69);
       pen(x-h*.2,y,x+h*.3,y+.73,.73)
    }
    function human(x,y,h,col=graphite){
       const j=(a,b)=>[x+a*h,y-b*h];
       shape(circle(x,y-h*.919,h*.084,h*.095,9),col,.83);
       const p=[j(-.09,.79),j(.07,.8),j(.1,.39),j(-.12,.39)];shape(p,col,.75);
       stroke([j(-.09,.79),j(-.153,.467)],1,col);stroke([j(.07,.8),j(.14,.508)],1,col);
       stroke([j(-.082,0),j(-.056,.461),j(.04,.403),j(.11,.012)],1.4,col);pen(x-4,y,x+4,y,.74,col,.65)
    }
    function guides(x,y,w,h){
       for(let q of [y,y+h])pen(x-9,q,x+w+18,q,.455,blue,.36);
       for(let q of [x,x+w])pen(q,y-15,q,y+h+8,.455,blue,.34)
    }
    return {c,stroke,pen,shape,face,curve,hatch,loop,circle,note,arrow,cloud,tree,human,guides,random,jitter}
 }
 function stock(c,w,h,seed,linen=false){
    const r=Sky.mesh.rng(seed),img=c.createImageData(w,h),v=img.data;
    for(let y=0,i=0;y<h;y++){
       const a=.17*sin(y*.148)+.3*r();
       for(let x=0;x<w;x++,i+=4){
          const g=(r()+r()+r()-1.5)*8+(a-.1)*4+1.127*sin(y*.024+x*.004);
          v[i]=linen?37+g:248+g;v[i+1]=linen?55+g:243+g;v[i+2]=linen?67+g:225+g;v[i+3]=255
       }
    }
    c.putImageData(img,0,0);
    for(let j=0;j<w*h/590;j++){
       const x=r()*w,y=r()*h;
       c.lineWidth=r()+.16;c.strokeStyle=r()<.52?'#8767401c':'#fffef43f';
       c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*8,y+(r()-.5)*11);c.stroke()
    }
 }
 function abbey(k){
    const {pen,curve,face,loop,shape,stroke,hatch,note,arrow,cloud,tree,human,guides,jitter,random}=k;
    const g=(x,y,z)=>[260+x*21+z*11-y*.54,397+x*.967-y*20.13-z*4.3];
    const wall=(p,t=.11,col=graphite,w=1.22,sl=.51)=>face(p.map(a=>g(...a)),t,col,w,sl);
    const ln=(u,v,w=.81,col=graphite,alpha=.82)=>stroke([g(...u),g(...v)],w,col,alpha);
    const tip=(x,y,z,r,h,f)=>[x+(f?r:0),y+h,z+(f?0:r)];
    function arch(x,y,z,width,height,front=true,deep=false){
       const p=(u,v)=>g(...tip(x,y,z,u*width,v*height,front));
       const pts=[];
       for(let i=0;i<=12;i++){
          const a=i/12;pts.push(p(-.5+.5*a*a,.62+.38*a))
       }
       for(let i=12;i>=0;i--){const a=i/12;pts.push(p(.5-.5*a*a,.62+.38*a))}
       const q=[p(-.5,0),...pts,p(.5,0)];
       shape(q,graphite,deep?.37:.17);hatch(q,deep?1.81:2.51,.18,graphite,.603,.84);stroke([...q,q[0]],.94);
       stroke([p(0,0),p(0,.92)],.79);
       for(let d of [-1,1]){
          stroke([p(.179*d,0),p(.179*d,.65),p(0,.788)],.55);
          stroke([p(d*.583,-.03),p(d*.58,.64),p(d*.42,.819),p(d*.31,.921),p(0,1.033)],.723)
       }
       stroke([p(-.62,-.014),p(.611,-.014)],1.1)
    }
    function roof(x,z,y,w,d,h,col){
       const a=[x-w/2,y,z],b=[x+w/2,y,z],c=[x+w/2,y,z+d],r=[x,y+h,z+d/2];
       wall([a,b,r],.41,col,.96,.28);
       wall([b,c,r],.83,col,.96,-.32);
       ln([x,y+h-.4,z+d/2],[x,y+h+.57,z+d/2],1.26);ln([x-.173,y+h+.39,z+d/2],[x+.173,y+h+.39,z+d/2],.72)
    }
    guides(128,95,428,305);
    for(const y of [64,156,215,316,377])pen(92,y,566,y+5.4,.56,blue,.4);
    for(let x of [183,256,339,449])pen(x,38,x,422,.57,blue,.47);
    cloud(29,206,99);cloud(452,159,122);cloud(473,183,131);
    // Faint lines to vanishing points and the distant treeline.
    for(let i=0;i<21;i++){
       const x=51+i*25;
       pen(x,387-x*.045,x+27,380-x*.044,.54,shade,.4);
       if(i>16||i<5)tree(x,380-x*.048,16+random()*38)
    }
    for(let i=0;i<57;i++){
       const q=random()*470;
       pen(77+q,399-q*.042+jitter(25),92+q+random()*73,398-q*.042+jitter(23),.5,graphite,.51)
    }
    // South aisle, roof, clerestory and buttresses seen past the west end.
    wall([[5.72,0,0],[5.72,0,16],[5.72,4.72,16],[5.72,4.72,0]],.43);
    wall([[3.69,4.6,0],[3.69,4.6,16],[3.69,8.41,16],[3.69,8.41,0]],.32);
    wall([[3.69,8.41,0],[3.69,8.41,16],[0,11.38,16],[0,11.38,0]],.81,blue);
    for(let j=0;j<22;j++)ln([3.67,8.51,j*.756],[0,11.36,j*.756],.47,blue,.73);
    wall([[5.91,4.51,0],[5.91,4.51,16],[3.61,5.55,16],[3.61,5.55,0]],.77,shade);
    for(let j=0;j<8;j++){
       const z=.9+j*2;
       arch(3.703,5.775,z,1.19,2.347,false,true);
       arch(5.75,.86,z,1.074,3.196,false,true);
       const d=z+.74;
       wall([[5.562,.01,d],[6.168,0,d],[6.168,4.58,d],[5.886,5.23,d],[5.56,4.53,d]],.143,graphite,.76);
       wall([[6.168,0,d],[6.168,0,d+.28],[6.168,4.55,d+.28],[6.168,4.58,d]],.68,graphite,.78);
       wall([[5.71,4.61,d],[5.92,5.62,d],[6.231,4.61,d]],.567,blue,.84);
       curve([[5.86,4.61,d],[5.54,5.49,d],[4.57,6.09,d],[3.68,6.267,d]].map(a=>g(...a)),1.55);
       ln([5.84,5.318,d],[3.68,6.93,d],1.172);
       ln([3.6,8.382,d],[3.68,6.432,d],1.2)
    }
    for(let h of [.42,4.48,8.32])ln([h>7?3.7:6.18,h,0],[h>7?3.7:6.18,h,16],1.42);
    // Crossing spire and flying transept.
    wall([[-1.111,10,8],[1.45,9.81,8],[1.45,12.41,8],[-1.111,12.41,8]],.217);
    wall([[1.45,9.86,8],[1.45,10,10.53],[1.45,12.41,10.53],[1.45,12.41,8]],.63);
    for(let i=0;i<3;i++)arch(-.68+i*.76,10.312,7.99,.44,1.744,true,true);
    roof(.17,7.817,12.41,2.99,2.9,3.951,shade);
    for(let z of [8,10.46])roof(1.36,z,12.28,.47,.41,.98,blue);
    // Forecourt steps and west elevation.
    for(let q=5;q>=0;q--){
       const v=-.265*q-.356;
       wall([[-4.1-q*.22,.079*(5-q),v],[4.1+q*.22,.079*(5-q),v],[4.1+q*.22,.095*(5-q),v+.355],[-4.1-q*.22,.095*(5-q),v+.355]],.135,graphite,.635)
    }
    wall([[-5.723,0,0],[5.723,0,0],[5.723,4.627,0],[3.692,5.61,0],[3.692,8.38,0],[0,11.38,0],[-3.691,8.38,0],[-3.691,5.562,0],[-5.723,4.627,0]],.045,graphite,1.62);
    ln([-3.59,8.12,.02],[0,11.08,.02],1.32);ln([0,11.08,.02],[3.59,8.12,.02],1.32);
    for(let i=0;i<11;i++){
       const f=(i-5)/5;
       arch(f*2.76,8.56,0,.292,.38+1.672*(1-Math.abs(f)),true,true)
    }
    for(let y of [4.081,4.283,8.255,8.452])ln([-4,y,-.16],[4,y,-.16],1.12);
    for(let s of [-1,1]){
       arch(2.02*s,.462,0,1.237,2.778,true,true);
       arch(2.186*s,4.7,0,.611,3.113,true,true)
    }
    arch(0,.405,-.12,2.33,3.535,true,true);
    arch(0,.417,-.155,1.891,3.072,true,true);
    for(let i=-6;i<=6;i++)ln([i*.141,.375,-.181],[i*.141,2.51,-.181],.86);
    for(let j=0;j<4;j++)ln([-.824,.76+j*.532,-.2],[.831,.76+j*.532,-.2],1.12);
    const [x,y]=g(0,6.237,-.18);
    // Rose tracery with individually drawn petal lobes and copper wash.
    shape(k.circle(x,y,36.1),blue,.125);
    for(let r of [3.2,6,12,30,32,35,37])loop(x,y,r,r*.984,r>29?1.36:.69,r===32?red:graphite);
    for(let i=0;i<12;i++){
       const a=tau*i/12,u=(t,r)=>[x+sin(a+t)*r,y-cos(a+t)*r];
       const p=[u(0,8.1),u(-.21,19),u(-.22,24),u(0,29.8),u(.227,24),u(.21,19),u(0,8.1)];
       shape(p,i%3?blue:red,.41);curve(p,.964,graphite);stroke([u(.26,7),u(.26,29)],1.12);
       loop(...u(0,23),2.847,3.391,.63);loop(...u(.261,33.57),1.87,1.768,.57)
    }
    for(let i=0;i<78;i++){
       const x=jitter(5.98),y=.6+random()*7.51;
       if(Math.abs(x)>2.7||Math.abs(y-4.3)<.42)ln([x,y,0],[x+.25+random()*.477,y,0],.465,graphite,.48)
    }
    for(let s of [-1,1]){
       const x=4.51*s,z=-.66,d=2.32;
       wall([[x-1.33,0,z],[x+1.33,0,z],[x+1.33,9.434,z],[x-1.33,9.434,z]],.084);
       wall([[x+1.33,0,z],[x+1.33,0,d],[x+1.33,9.434,d],[x+1.33,9.434,z]],.66);
       for(const h of [.6,3.2,5.7,8.012,9.279]){
          wall([[x-1.426,h-.12,z-.054],[x+1.443,h-.12,z-.054],[x+1.443,h,z-.054],[x-1.426,h,z-.054]],.53,graphite,.72);
          ln([x+1.408,h,z],[x+1.408,h,d],1.166)
       }
       for(let j=0;j<3;j++)for(let q of [-1,1]){
          arch(x+q*.412,.87+j*2.356,z-.061,.571,1.81,true,true);
          arch(x+1.39,.991+j*2.336,.718+q*.437,.452,1.72,false,true)
       }
       for(let j=-1;j<=1;j++)arch(x+j*.548,8.24,z,.36,.887,true,true);
       roof(x,z-.21,9.442,2.902,3.21,3.747,blue);
       for(let q of [-1,1]){
          ln([x+q*1.14,.02,z],[x+q*1.14,9.604,z],1.89);
          roof(x+q*1.14,z-.13,9.317,.413,.66,1.119,blue)
       }
    }
    tree(97,394,67);tree(545,349,70);tree(564,361,44);
    for(let q=0;q<7;q++)human(196+random()*163,409+random()*17,9+random()*9);
    for(let q=0;q<6;q++){
       const x=51+random()*78,y=121+random()*66;
       curve([[x-5,y-3],[x-2,y-2],[x,y+1],[x+3,y-2],[x+8,y-3]],.94,graphite)
    }
    note('TIDEGLASS',32,33,15,-.04,blue);
    note('West front',35,60,10.9,-.024,graphite);
    arrow([[146,76],[174,98],[172,127],[158,148]]);
    note('12 LIGHTS',33,236,10.6,-.055,red);
    arrow([[100,251],[135,260],[211,265]]);
    note('Crossing',470,33,11,.048,graphite);
    arrow([[465,48],[411,58],[356,74]],blue);
    note('BAY  04  /  B',412,406,10,-.06,blue);
    pen(410,424,529,415,.72,red);
 }
 function grid(k){
    const {pen,face,shape,stroke,loop,curve,note,arrow,cloud,tree,human,guides,random,jitter}=k;
    const point=(x,y,z)=>[287+(x-z*.669)*17,344-y*18+(x*.43+z*.618)*12.8];
    const segment=(u,v,w=.7,col=graphite,alpha=.75)=>stroke([point(...u),point(...v)],w,col,alpha);
    function volume(x,y,z,w,h,d,t=.17,col=graphite,win=0,breaks=0){
       const a=x-w/2,b=x+w/2,F=z+d/2,B=z-d/2,H=y+h,p=point;
       face([p(a,y,F),p(b,y,F),p(b,H,F),p(a,H,F)],t,col,.95,.45);
       face([p(b,y,F),p(b,y,B),p(b,H,B),p(b,H,F)],Math.min(1,.29+t),col,1.18,-.341);
       face([p(a,H,F),p(b,H,F),p(b,H,B),p(a,H,B)],.08,col,1);
       if(win){
          for(let i=0;i<win;i++){
             const y0=y+h*(i+.14)/win,y1=y+h*(i+.861)/win;
             for(let j=0;j<breaks;j++){
                const p0=a+w*(j+.127)/breaks,p1=a+w*(j+.883)/breaks;
                const q0=B+d*(j+.108)/breaks,q1=B+d*(j+.862)/breaks;
                const color=random()<.08?red:shade;
                const rect=[p(p0,y0,F),p(p1,y0,F),p(p1,y1,F),p(p0,y1,F)];
                shape(rect,color,.211+random()*.42);stroke(rect,.483,color,.61);
                const e=[p(b,y0,q0),p(b,y0,q1),p(b,y1,q1),p(b,y1,q0)];
                shape(e,blue,.212+random()*.38);stroke(e,.443,blue,.646)
             }
          }
          for(let i=0;i<=win;i++){
             const yy=y+h*i/win;
             stroke([p(a,yy,F),p(b,yy,F),p(b,yy,B)],.449,col,.72)
          }
       }
    }
    guides(154,52,285,341);
    cloud(31,169,116);cloud(423,102,143);
    for(let i=-11;i<=11;i++){
       segment([i,0,-10],[i,0,10],.544,blue,.36);
       segment([-11,0,i],[11,0,i],.52,blue,.39)
    }
    for(const d of [-1,1])for(const f of [5.4,5.49,6.29,6.38]){
      segment([-11,.01,f*d],[11,.01,f*d],.88,graphite,.59);
      segment([f*d,.01,-10],[f*d,.01,10],.8,graphite,.6)
    }
    for(let i=-7;i<7;i++){
       segment([i,.04,5.901],[i+.481,.04,5.901],1.12,red);
       segment([5.89,.04,i],[5.89,.04,i+.414],1.12,red)
    }
    for(let p=0;p<2;p++){
       const x=p?6.22:-5.83,z=p?-6.81:-4.89;
       volume(x,.03,z,3.41,4.12,2.61,.12,blue,7,6);
       volume(x,4.16,z,3.72,.18,2.82,.21,graphite);
       volume(x,4.36,z,2.79,1.38,1.82,.21,blue,3,6);
       volume(x,5.74,z,2.88,.19,1.96,.26);
       for(let j=0;j<5;j++)tree(...point(x+j*.72-2,0,z+2),15+random()*14)
    }
    for(let i=-4;i<5;i++){
       tree(...point(-4.84,0,i*1.09),14+random()*18);
       tree(...point(4.84,0,i*1.09),17+random()*9)
    }
    // The civic crown is drawn as stacked floors, including its pin-spire
    // and the two layers of the broadcast lantern.
    volume(0,0,0,8.11,.298,7.04,.413);
    volume(0,.3,0,7.18,1.75,5.95,.22,graphite,3,11);
    volume(0,2.05,0,7.52,.295,6.25,.1);
    volume(0,2.345,0,5.22,5.674,4.615,.12,blue,10,9);
    volume(0,8.02,0,5.42,.224,4.798,.05);
    volume(0,8.251,0,4.731,4.271,4.228,.21,blue,8,8);
    for(let q of [-1,1]){
       for(let dx of [2.11,1.21,.327]){
          segment([q*dx,2.37,2.34],[q*dx,7.956,2.34],1.834,graphite);
          segment([2.61,2.37,q*dx],[2.61,7.96,q*dx],1.559,graphite);
          segment([q*dx,8.344,2.12],[q*dx,12.423,2.12],1.146,graphite)
       }
    }
    volume(0,12.528,0,4.898,.153,4.43,.161,graphite);
    volume(0,12.681,0,3.77,1.412,3.19,.161,blue,3,6);
    volume(0,14.092,0,3.237,.314,2.728,.32);
    volume(0,14.421,0,2.186,1.251,1.693,.22,blue,2,4);
    volume(0,15.668,0,1.404,.214,1.183,.158);
    volume(0,15.88,0,.414,.819,.47,.45);
    segment([0,16,0],[0,18.109,0],1.76);
    const tip=point(0,18.212,0);shape(k.circle(...tip,2.5),red,.87);loop(...tip,3.5,3.5,.7,red);
    for(let i=-3;i<=3;i++)volume(i*.894,.344,3.096,.131,1.77,.198,.134);
    // Concourse, commuters and a tiled metro diagram in the margin.
    for(let i=0;i<12;i++)human(...point(jitter(7.76),.011,3.802+random()*1.271),6+random()*6);
    for(let j=0;j<4;j++)tree(...point(3.06-j*1.75,0,5.15),13+random()*19);
    note('CITY HALL',34,37,14,-.04,blue);
    note('STEEL FRAME',32,63,9.6,-.032);
    note('AERIAL',408,35,11,.021,red);arrow([[399,44],[378,42],[304,20]]);
    note('STATION',503,171,11,.033,red);arrow([[500,187],[412,232],[353,331]]);
    const x=58,y=232;
    guides(x,y,89,63);
    stroke([[x,y],[x+35,y],[x+58,y+22],[x+88,y+22]],2.62,red);
    stroke([[x+15,y+62],[x+15,y+38],[x+32,y+22],[x+58,y+22],[x+58,y+62]],2.26,blue);
    for(let [a,b] of [[0,0],[35,0],[15,62],[15,38],[32,22],[58,22],[58,62],[88,22]]){
       shape(k.circle(x+a,y+b,3.45),paper);loop(x+a,y+b,3.45,3.451,1.21,graphite)
    }
    note('LINE  03',51,311,8.4,-.034);
    note('CAPACITY   3 / 3',385,411,9.1,-.035,blue)
 }
 function quay(k){
    const {pen,curve,face,shape,stroke,loop,note,arrow,cloud,tree,human,guides,jitter,random}=k;
    const deep='#2b5669';
    guides(62,70,515,303);
    cloud(40,139,112);cloud(370,125,169);cloud(468,164,130);
    // Buildings are lightly indicated beyond the cable fans.
    for(let i=0;i<27;i++){
       const x=41+i*20+random()*5,y=229-random()*40-(i>17?random()*71:random()*26),w=13+random()*26;
       const p=[[x,279],[x+w,279],[x+w,y+9],[x+w*.67,y+1],[x+w*.433,y-4],[x,y+7]];
       shape(p,paper);stroke(p,.67,shade,.67);
       if(i%4===0)pen(x+w*.43,y+3,x+w*.45,y-20,.7,blue);
       for(let j=0;j<4;j++)pen(x+w*j/4,y+11,x+w*j/4,268,.5,blue,.58);
       for(let q=y+12;q<263;q+=6.79)pen(x+1.5,q,x+w-3,q,.68,shade,.49)
    }
    pen(28,283,610,277,1.32);
    for(let i=0;i<23;i++)tree(36+24*i,281+random()*5,8+random()*17);
    for(let j=0;j<204;j++){
       const x=30+random()*536,y=289+random()*110,w=5+random()*41;
       pen(x,y,x+w,y+jitter(3.2),.49+random()*.62,j%4?blue:shade,.26+random()*.48)
    }
    // Each of the bridge pylons is carried by its own pile cap.
    for(let q=0;q<2;q++){
       const x=q?434:180,z=q?14:0,base=331-z*1.2,top=54+z*2.43;
       face([[x-31,base],[x+26,base],[x+35,base-11],[x+32,base-32],[x-28,base-32]],.532);
       face([[x-29,base-24],[x+26,base-24],[x+26,base],[x-29,base]],.314);
       face([[x+26,base],[x+34,base-8],[x+34,base-32],[x+26,base-24]],.731);
       for(let s of [1,-1]){
          const pts=[[x+s*23,base-24],[x+s*11,base-24],[x+s*2,top],[x+s*8,top]];
          face(pts,s<0?.145:.637,shade,1.241,.56);
          pen(x+s*5.45,top-8,x+s*5.45,top+15,1.08,red);
          loop(x+s*5.45,top-8,2.47,2.463,.79,red);
       }
       for(let i of [0,1,2]){
          const u=top+31+71*i,v=6.7+4*i;
          face([[x-v,u],[x+v,u],[x+v,u+7],[x-v,u+7]],.538)
       }
       for(let j=0;j<10;j++)for(let side of [-1,1]){
          const u=x+side*((q&&side===1?11.9:12.9)*j+26);
          const y=266-(u-90)*.061-15;
          const h=top+13+(9-j)*8.4;
          pen(x+side*7,h,u,y,.86,j===3?red:shade,.89);
          pen(x+side*13,h+2,u+5,y+1,.48,shade,.68)
       }
       for(let j=0;j<18;j++)pen(x-24+jitter(33),base+2+j*1.79,x+20+jitter(27),base+2+j*1.78,.88,blue,.53)
    }
    face([[30,254],[600,220],[602,230],[31,269]],.374,graphite,1.32,-.851);
    for(let j=0;j<43;j++){
       const x=36+j*13.14,y=253.7-(x-33)*.059;
       pen(x,y,x-.16,y-6,.93);
       if(j%5===2){stroke([[x,y],[x-.31,y-21],[x+6,y-23]],1.21)}
       if(j%7===1)face([[x,y-3],[x+4,y-8],[x+18,y-9],[x+25,y-5],[x+25,y-1],[x,y+1]],.71,j%2?red:blue,.86)
    }
    pen(31,249,603,214,.89);
    // The low-profile harbor launch. A second, smaller profile appears above.
    function boat(x,y,s){
       const p=(u,v)=>[x+s*u,y+s*v];
       const fill=(q,t,col=graphite)=>face(q.map(([u,v])=>p(u,v)),t,col,1.13,.79);
       fill([[-57,-10],[-28,-11],[3,-18],[52,-18],[66,-21],[53,-3],[34,0],[-53,0]],.56,red);
       fill([[-45,-13],[-37,-33],[3,-35],[22,-15]],.074);
       fill([[-34,-28],[-31,-20],[-19,-20],[-19,-29]],.7,blue);
       fill([[-14,-30],[-13,-20],[8,-21],[0,-31]],.75,blue);
       fill([[-46,-34],[-43,-37],[5,-38],[8,-34]],.35);
       const l=(a,b,f,d,w=1,col=graphite)=>pen(...p(a,b),...p(f,d),w,col);
       l(-21,-49,-21,-34,1.39);l(-31,-47,-10,-47,1);
       l(-50,-5,56,-10,.97,blue);
       for(let j=0;j<3;j++)loop(...p(-24-j*9,-10),3.36*s,4.31*s,.88,graphite);
       for(let j=0;j<15;j++)l(jitter(76)-49,1+j*.89,20+jitter(67),3+j*.81,.83,blue)
    }
    boat(315,391,1.514);boat(526,319,.462);
    note('THE STRAIT',33,30,12,-.043,blue);
    note('Pylon  01',274,63,10.5,-.061);
    arrow([[265,73],[242,74],[198,80]],red);
    note('EASTBOUND',461,34,11.6,.048,red);
    arrow([[462,57],[537,61],[589,61]],red);
    note('PILOT',78,348,10.8,-.05,red);arrow([[122,364],[163,359],[241,382]],blue);
    note('MK  03',473,389,10.2,.015);
    for(let j=0;j<8;j++){
       const x=321+random()*80,y=93+random()*49;
       curve([[x-5,y-2],[x,y],[x+6,y-4]],.741,graphite)
    }
 }
 function keeper(k){
    const {pen,curve,face,shape,hatch,stroke,loop,note,arrow,circle,guides,jitter,random}=k;
    const ochre='#b87a34',dark='#293848';
    const oval=(x,y,w,h,ink=graphite,t=.14)=>{
       face(circle(x,y,w,h,Math.max(17,Math.floor(w*.86))),t,ink,1.02,.643)
    };
    guides(159,76,256,318);
    pen(283,32,284,409,.57,blue,.37);
    for(let i=0;i<51;i++)pen(150+jitter(97),393+jitter(16),331+jitter(83),394+jitter(15),.58,graphite,.39);
    for(let s of [-1,1]){
       const x=280+46*s;
       face([[x-17,327],[x+15,328],[x+13,377],[x-15,376]],.757);
       oval(x+s*6,378,32,15,dark,.6);oval(x+s*6,385,33,8,dark,.156);
       for(let j=0;j<3;j++)pen(x-14,364+j*4,x+16,358+j*4,.85,paper,.94)
    }
    oval(278,293,80,62,blue,.756);
    for(let s of [-1,1]){
       const x=278+s*89;
       const pts=s<0?[[x+28,261],[x+7,261],[x-12,288],[x-5,319],[x+25,313]]:[[x-42,257],[x+17,276],[x+54,214],[x+73,232],[x+31,304],[x-16,305]];
       face(pts,.41,blue);
       const tx=s<0?x+2:x+68,ty=s<0?316:218;
       oval(tx,ty,20,20,ochre,.267);
       for(let j=0;j<3;j++)oval(tx-14+12*j,ty-13,6,10,ochre,.17)
    }
    face([[208,242],[354,237],[325,277],[268,303],[226,271]],.474,red);
    face([[207,234],[356,232],[349,248],[307,264],[240,264],[214,253]],.363,red);
    pen(279,298,276,344,.88,graphite);
    for(let j=0;j<3;j++)oval(268,305+j*15,3,3,ochre,.24);
    oval(274,175,123,81,ochre,.18);
    for(let i=0;i<341;i++){
       let a=random()*tau,r=.772+random()*.274;
       let x=274+122*r*cos(a),y=175+81*r*sin(a);
       pen(x,y,x+cos(a)*(3+random()*5),y+sin(a)*(2+random()*4),.53+random()*.491,ochre,.74)
    }
    for(let s of [-1,1]){
       const x=275+s*45;
       loop(x,180,37,41,2.13,ochre);loop(x,180,34,37,1.23,graphite);loop(x,180,31,33,.75,graphite);
       oval(x,181,15,22,dark,.95);
       shape(circle(x,181,13,20),dark,.64);
       shape(circle(x-5,171,4,6),paper,.974);shape(circle(x+4,190,2,2.67),paper,.822);
       const pts=s===1?[[x+36,179],[389,173],[393,164]]:[[x-37,178],[165,174],[155,160]];
       stroke(pts,1.75);
       curve([[x-19,135],[x,130],[x+16,135]],1.87,dark)
    }
    curve([[266,209],[275,214],[283,209]],1.87,graphite);curve([[264,174],[275,169],[285,174]],2,ochre);
    // Leather hat with watch spring and miniature chronometer.
    oval(280,106,97,17,blue,.65);
    face([[216,106],[221,61],[238,44],[284,37],[324,45],[339,62],[345,104]],.762,blue);
    face([[217,94],[340,88],[344,106],[277,116],[214,109]],.77,red);
    for(let x of [301,344]){
       oval(x,88,21,24,ochre,.32);oval(x,88,17,19,blue,.78);
       pen(x-11,84,x+9,75,3.25,paper,.96);
       pen(x-10,91,x+9,83,1.21,paper,.9)
    }
    loop(278,329,9,10,1.6,red);curve([[284,326],[309,337],[338,307]],1.26,ochre);
    for(let j=0;j<11;j++)loop(285+j*4.88,325+sin(j*.316)*8-j*1.91,3,1.9,.692,ochre);
    const x=518,y=318;
    oval(x,y,46,47,ochre,.141);shape(circle(x,y,40),paper);loop(x,y,40,40,1.12,blue);
    for(let i=0;i<60;i++){
       const u=tau*i/60,f=i%5?36:30;
       pen(x+sin(u)*f,y+cos(u)*f,x+sin(u)*39,y+cos(u)*39,i%5?.584:1.16)
    }
    pen(x,y,x+1.11,y+24,1.92);pen(x,y,x-16,y-28.1,1.264);loop(x,y,3,3,1.18,red);
    note('TICK',47,46,19,-.079,blue);note('CLOCKMAKER',42,79,9.8,-.046);
    note('BRASS RIM',32,191,10.42,-.057,red);arrow([[42,213],[106,216],[191,183]],red);
    note('HAT  02',450,63,11,.056,graphite);arrow([[464,88],[438,99],[376,94]],blue);
    note('FIVE TO SIX',446,397,9.54,.022,red);
    note('No  080',53,337,10.3,-.031,blue)
 }
 function lantern(k){
    const {c,stroke,pen,shape,face,curve,hatch,loop,circle,note,arrow,jitter,random:r,human}=k;
    // A fold-out elevation of the fair reflected in the bay. Three distinct
    // graphite pressures, an iron-gall wash and red route annotations.
    const horizon=327;
    const air=c.createRadialGradient(401,213,10,343,239,344);
    air.addColorStop(0,'#a6afc22d');air.addColorStop(.71,'#b6b7bb26');air.addColorStop(1,'#d6d1b400');
    shape([[95,88],[212,57],[300,39],[420,46],[523,91],[611,202],[612,327],[46,327]],air);
    for(let i=0;i<87;i++){
       const y=136+r()*185,x=32+r()*435;
       pen(x,y,x+26+r()*107,y+jitter(2.4),.411,blue,.136)
    }
    for(let i=0;i<212;i++){
       const x=38+r()*564,y=horizon+r()*69;
       pen(x,y,Math.min(615,x+7+r()*58),y+jitter(1.48),.41+r()*.6,r()<.67?blue:graphite,.386+r()*.238)
    }
    // Fine fuse trails opening into different geometric rosettes.
    function burst(x,y,diam,col,n){
       for(let k=0;k<n;k++){
          const a=tau*k/n+jitter(.042),sz=diam*(.689+.319*r());
          const arm=(d,f=0)=>[x+cos(a)*sz*d,y+sin(a)*sz*d+f];
          const w=.62+.62*r();
          curve([arm(.08),arm(.414),arm(.729,jitter(1.7)),arm(.926,sz*.091)],w,col,.764);
          const u=arm(1,sz*.132);pen(u[0],u[1],u[0]+cos(a),u[1]+1.9,w+.78,col);
          if(k%2)stroke([arm(1.077,sz*.159),arm(1.11,sz*.177)],w*.93,col,.54)
       }
       for(let k=0;k<3;k++)curve([[x+jitter(2),y+diam*.52],[x+10+jitter(5),y+diam*1.32],[x+27+jitter(11),horizon-35]],.68,col,.42)
    }
    burst(308,126,83,blue,37);burst(407,169,44,red,24);burst(160,185,43,graphite,26);
    for(let i=0;i<189;i++){
       const x=30+r()*576,y=24+r()*211;
       if(y<89&&x<211)continue;
       const q=.48+1.02*r();pen(x-q,y,x+q,y,q*.76,shade,.593);
       if(i%4===0)pen(x,y-q*2,x,y+q*2,q*.834,blue,.78)
    }
    const tower=(x,y,w,color,d)=>{
       const h=horizon-y;
       face([[x,y],[x+w,y-1],[x+w,y+h],[x,y+h]],.163,color,.82,.453);
       face([[x+w,y-1],[x+w*1.22,y+3],[x+w*1.22,y+h],[x+w,y+h]],.563,color,.68,-.613);
       for(let j=y+6;j<horizon-3;j+=d){
          pen(x+1,j,x+w-1,j,.71,color,.6);
          for(let a=x+2;a<x+w-2;a+=4)if(r()>.42)pen(a,j+1.1,a,j+d*.59,1.61,color,.756)
       }
    };
    for(let x=48;x<572;){
       const w=7+r()*19;
       tower(x,263+r()*48,w,shade,5.3+r()*4);x+=w*.949
    }
    for(let i of [0,1]){
       const x=212+44*i,y=219-i*31;
       tower(x,y,31,blue,5.61);pen(x+19,y-19,x+19,y,1.11);
       for(let j=0;j<5;j++)stroke([[x+1,y+17*j],[x+16,y+17*j+7],[x+30,y+17*j+16]],1.13,graphite,.74)
    }
    face([[238,221],[257,220],[257,231],[238,231]],.114,graphite);
    pen(238,223,257,222,1.76,blue);
    // Meridian Bridge and the paired stays.
    for(let x of [52,161]){
       for(let i of [-1,1])for(let j=1;j<=6;j++)pen(x,239+j*5,x+7*i*j,315,1.16,graphite,.768);
       face([[x-3,322],[x-2,238],[x+1,238],[x+5,322]],.233,graphite);
    }
    face([[34,315],[199,314],[211,322],[33,323]],.646,graphite,1.27);
    pen(24,horizon,612,horizon-1,1.696,blue);
    for(let x of [63,151,231,270,391,481,525]){
       for(let j=0;j<18;j++){
          const y=horizon+j*3.01;
          pen(x+jitter(8)-7,y,x+jitter(6)+7,y+jitter(.86),1.064,j%4===1?red:blue,.746-j*.029)
       }
    }
    // Wheel with eighteen individual cabins and two inset rims.
    const X=487,Y=222;
    for(let d of [1,-1])face([[X,Y-5],[X+d*52,326],[X+d*40,326],[X-4*d,Y+3]],.492,graphite,1.37);
    const p=(a,q)=>[X+83*q*cos(a),Y+95*q*sin(a)];
    for(let j=0;j<18;j++){
       const a=j*tau/18;
       stroke([p(a-.093,.99),[X,Y],p(a+.083,.99)],.874,graphite,.728);
       stroke([p(a,1.04),p(a+tau/36,.901),p(a+tau/18,1.04)],1,blue,.835)
    }
    for(let d of [.879,.911,.992,1.024,1.043])loop(X,Y,83*d,95*d,1.286,blue,.87);
    for(let j=0;j<18;j++){
       const [x,y]=p(j*tau/18,1.029);
       face([[x-6.6,y-3],[x-3,y-6],[x+4,y-6],[x+6.6,y-3],[x+6,y+6],[x-6,y+6]],.172,graphite,.982);
       pen(x-6,y+3,x+6,y+3,3.184,j%2?red:blue);
       pen(x,y-5,x,y+2,.995)
    }
    face(circle(X,Y,12,13),.384,red,1.65);loop(X,Y,6,7,1.764,graphite);
    // Folded lantern bodies, with their paper twists indicated under the rim.
    function lamp(x,y,a,ang){
       c.save();c.translate(x,y);c.rotate(ang);c.scale(a,a);
       const top=[[-18,-18],[-13,-24],[13,-24],[18,-18],[15,10],[8,18],[-8,18],[-15,10]];
       face(top,.087,red,1.261,.51,'#f4dfac');
       face([[-18,-18],[-6,-19],[-6,11],[-8,18],[-15,10]],.623,red,1.013,.732,'#ebc28b');
       stroke([[-13,-23],[-5,-19],[14,-20],[18,-18]],1.278,red);
       stroke([[-6,11],[13,10],[7,18],[5,11],[6,-19]],.86,red);
       loop(0,18,8,2.49,1.63,graphite);
       pen(0,19,1,24,2.05,red);
       c.restore()
    }
    lamp(586,194,.47,.212);lamp(157,100,.53,-.139);lamp(461,91,.63,.257);lamp(93,213,1.093,.147);lamp(363,263,1.26,-.152);lamp(573,39,.539,.071);
    for(let i=0;i<3;i++){
       const x=28+i*8;
       pen(x,54,x+124+i*11,50,.614,red,.378)
    }
    note('LANTERN NIGHT',34,31,13.61,-.048,blue);
    note('B4 / C3 / C4 / C5',38,69,8.2,-.011,graphite);
    note('PAPER RIBS',39,134,9.7,-.081,red);arrow([[65,151],[63,169],[79,189]]);
    note('ECHO',376,45,11.93,.094,red);
    note('2 6 4 3',372,68,12,.087,graphite);
    note('C5',576,304,13,-.17,red);arrow([[591,284],[580,279],[557,271]],red);
    note('LOOK UP',414,412,13.14,-.026,blue);
    human(219,410,32);human(245,413,25,blue);
    pen(78,413,383,412,1.834,graphite);pen(97,417,402,416,.881,graphite)
 }
 function image(id){
    if(known.has(id))return known.get(id);
    const scale=2,w=640,h=458,canvas=Sky.canvas(w*scale,h*scale),c=canvas.getContext('2d');
    stock(c,w*scale,h*scale,4721+id*581);c.scale(scale,scale);
    const k=pencil(c,96499+id*391);
    const fn=[abbey,grid,quay,keeper,lantern][id]||abbey;fn(k);
    // Light surface fibres and the erased frame just outside the drawing.
    const r=k.random;
    c.save();
    for(let j=0;j<1700;j++){
       const x=r()*w,y=r()*h;
       c.strokeStyle=r()<.6?'#fffdf257':'#7d725614';c.lineWidth=.46+r()*.442;
       c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*5,y+r());c.stroke()
    }
    c.restore();known.set(id,canvas);
    if(known.size>5)known.delete(known.keys().next().value);
    return canvas
 }
 function take(id){
    const page=image(id);known.delete(id);return page
 }
 function put(id,canvas){
    if(known.has(id))canvas.close?.();else known.set(id,canvas)
 }
 return {image,stock,pencil,graphite,blue,red,shade,paper,put,take,has:id=>known.has(id)}
})();
