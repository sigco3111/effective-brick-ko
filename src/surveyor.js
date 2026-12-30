'use strict';
// A folding map. Each copperplate vignette is drawn in local coordinates.
// Both the travel desk and the printable edition use the actual layout.
Sky.surveyor=(()=>{
 const P=Sky.pencil,R=Sky.rules,{cos,sin,tau}=Sky.mesh;
 const dk='#223744',burnt='#ae4934',teal='#146762',bay='#236980',ochre='#e4a543',warm='#f6dfb4',cream='#fff9e4',green='#96b978';
 const gardens=['The Orangery','The Lyre','New Acre','Rain Garden','Sky Terrace','Solstice Court','Hedge Maze'];
 const identify=(s,n)=>s.slots[n]>=0?s.slots[n]:R.openCity(s)?14+gardens.indexOf(Sky.utopia.gardens(n)[0]):21;
 const title=(s,n)=>Sky.roam.mapName(s,n);
 const tint=id=>id===21?'#9aa886':id>13?'#7ba582':id>9?'#d3a253':id<4?'#cc8053':id<7?'#6ba1be':'#a984aa';
 const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 function etch(k,id,variant=0){
    const {c,stroke,face,shape,loop,curve,pen,tree,hatch,random,circle}=k;
    const mark=(p,fill=cream,a=.2,dye=dk,wt=1.34)=>face(p,a,dye,wt,.55,fill);
    const pl=(x,y,r,b,v=1.13,q=dk,a=.9)=>pen(x,y,r,b,v,q,a);
    const roof=(x,y,w,h=15,col=burnt)=>{
       mark([[x-w,y],[x-w*.32,y-h],[x+w*.32,y-h],[x+w,y]],col,.4);
       pl(x-w-2,y,x+w+2,y,2)
    };
    function house(x,y,w,h,z=5,tone=cream,r=2,floors=2,top=true){
       const a=x-w*.5,b=x+w*.5,v=y-h;
       if(z)mark([[b,v],[b+z,v-z*.5],[b+z,y-z*.5],[b,y]],'#a5adaa',.78);
       mark(box(a,v,w,h),tone,.04);
       if(z)mark([[a,v],[a+z,v-z*.5],[b+z,v-z*.5],[b,v]],'#eddaa5',.24);
       for(let f=1;f<=floors;f++){
           const t=v+(f-.5)*h/floors;
           for(let i=0;i<r;i++){
              const xx=a+w*(i+.5)/r,rh=Math.min(6,h*.61/floors),rw=Math.min(w*.52/r,6);
              shape(box(xx-rw*.5,t-rh*.5,rw,rh),dk,.82);
              pl(xx-rw*.55,t+rh*.55,xx+rw*.58,t+rh*.55,.83);
              pl(xx,t-rh*.46,xx,t+rh*.35,.7,cream)
           }
       }
       if(top)roof(x+z*.37,v,w*.61,Math.min(18,w*.52))
    }
    function spire(x,y,w,h,shade=bay){
       mark([[x-w/2,y],[x,y-h],[x+w/2,y]],shade,.3);
       pl(x,y-h,x+w*.11,y,1.09,cream);
       pl(x,y-h-5,x,y-h+2)
    }
    const grove=(x,y,r)=>{
       for(let [dx,m] of [[0,.7],[.53,1],[-.47,.95]]){
          pl(x+dx*r,y,x+dx*r,y-r*m*.7,1.94);
          const a=circle(x+dx*r,y-r*m*.6,r*.243,r*.4*m,11);
          mark(a,green,.56,teal,1)
       }
    };
    const tall=(x,y,col=burnt)=>{pl(x,y,x,y-15,1.4);mark([[x,y-15],[x+11,y-12],[x,y-9]],col,.03,dk,.91)};
    const base=(d=66)=>{
       const p=[[-d-7,86],[-d*.64,76],[d-13,76],[d+10,84],[d-3,88],[-d*.58,89]];
       shape(p,teal,.13);hatch(p,3.7,.59,teal,.39,.96);
       pl(-d-3,87,d+8,87,1.39);pl(-d,90,d*.48,90,.68)
    };
    const arch=(x,y,w,h,col=dk)=>{
       const p=circle(x,y-h+w*.5,w*.5,w*.5,16,Math.PI,tau);
       mark([[x-w*.5,y],...p,[x+w*.5,y]],col,.1)
    };
    const fountain=(x,y,w,z)=>{
       mark(circle(x,y,w,w*.147,35),'#91c3c5',.26,bay);
       mark([[x-4,y],[x-6,y-z],[x+6,y-z],[x+4,y]],cream,.24);
       mark(circle(x,y-z,w*.62,w*.108,27),'#91c3c5',.1,bay);
       for(let a of [-1,1])for(let n of [1,.67])
          curve([[x,y-z],[x+a*w*.14,y-z-15*n],[x+a*w*.47*n,y-z-12*n],[x+a*w*.56*n,y-z+1]],1.48,bay);
       pl(x,y-z-3,x,y-z-21,1.69,bay)
    };
    const vault=(x,y,u,v,col)=>{
       mark(circle(x,y,u,v,19,Math.PI,tau),col,.18);
       for(let j=-2;j<=2;j++)curve([[x+j*u*.36,y],[x+j*u*.29,y-v*.61],[x,y-v]],.95);
       pl(x-u-2,y,x+u+2,y,2)
    };
    if(id===21){
       const h=variant%4;
       for(let j=0;j<4;j++)curve([[-76,80-j*6],[-36,70-j*4],[8,73-j*7],[49,65-j*5],[78,71-j*7]],1.31,teal,.32);
       for(let i=0;i<4;i++)tree(-59+i*35+random()*17,72+random()*6,19+random()*29);
       if(h===1||h===3){pl(-8,72,-8,41,1.4,burnt);pl(-15,52,0,52,1.6,burnt)}
       for(let j=0;j<4;j++){
          const x=random()*129-67,y=42+random()*34;
          pl(x-3,y-3,x,y,.9,teal,.59);pl(x,y,x+3,y-4,.83,teal,.61)
       }
       return
    }
    base();
    if(id===0){
       grove(53,83,26);house(-39,85,33,21,9,warm,3,1);
       mark([[-16,86],[-7,33],[18,33],[28,86]],cream,.26);
       mark([[15,33],[18,33],[28,86],[13,86]],'#d5af7d',.59);roof(5,36,19,16);
       arch(4,85,9,15);pl(4,60,4,68,4);
       c.save();c.translate(4,38);c.rotate(-.495);
       for(let i=0;i<4;i++){
           pl(0,0,38,0,2.38);mark([[10,0],[14,-7],[37,-7],[37,0]],warm,.26);
           for(let j=15;j<37;j+=5)pl(j,-7,j,0,.86);
           c.rotate(Math.PI/2)
       }c.restore();mark(circle(4,38,4),burnt,.19)
    }else if(id===1){
       for(let j=0;j<2;j++){
          const x=-42+j*27,y=20+j*12;
          mark([[x-7,67],[x-4,y],[x+5,y],[x+8,67]],'#c87152',.5);
          mark(box(x-6,y,13,4),burnt);k.cloud(x,y-6,22)
       }
       for(let j=-2;j<=1;j++){
          const x=j*29;
          house(x+15,85,29,28,6,'#edc09d',2,1,false);
          mark([[x-2,57],[x+28,39],[x+30,57]],bay,.4);pl(x+26,44,x+26,55,2.03,cream)
       }
       for(let j of [-41,44])arch(j,86,14,18)
    }else if(id===2){
       vault(3,45,20,24,ochre);tall(3,21);
       for(let x of [-47,-22,3,28,53]){
          const h=42+Math.abs(x)*.24;
          mark(box(x-12,h,24,85-h),warm,.22);arch(x,85,12,16);
          for(let j=0;j<5;j++)mark([[x,h-19],[x-16+6.4*j,h+3],[x-9.6+6.4*j,h+3]],j%2?cream:burnt,.02,dk,.77);
          pl(x-17,h+5,x+16,h+5,1.67)
       }
    }else if(id===3){
       house(0,81,47,43,7,cream,3,3,false);roof(1,38,25,15,bay);tall(0,23);
       for(let x of [-46,46]){
          house(x,83,26,38,6,warm,2,2,false);spire(x+1,46,33,28);pl(x-15,46,x+16,46,2.5)
       }
       mark(box(-37,63,74,23),warm,.28);
       for(let i=-35;i<=31;i+=11)mark(box(i,57,7,6),warm,.2);
       arch(0,86,16,21);for(let i of [-28,-19,19,28])pl(i,70,i,79,1.84)
    }else if(id===4){
       house(-39,82,33,43,6,warm,2,3,false);roof(-39,39,21,16,bay);
       mark(circle(-39,45,8),cream,.02);pl(-39,39,-39,45);pl(-39,45,-35,48);
       vault(16,65,39,34,'#abcdd4');house(16,80,75,16,4,cream,6,1,false);
       for(let x=-64;x<=58;x+=23)pl(x,76,x+11,91,1);
       mark(box(-19,61,82,21),'#e1e6d9',.03);pl(-19,79,63,79,4,burnt);
       for(let i=0;i<8;i++)mark(box(-14+i*9.6,65,6,8),bay,0,dk,.8);
       for(let x of [-10,4,42,54])loop(x,83,3.2,3.2,2.51)
    }else if(id===5||id===12){
       for(let x of [-53,53])grove(x,84,38);
       if(id===5){
          for(let y of [83,68,53]){
             const w=8+y*.4;mark(box(-w,y-10,w*2,12),cream,.27);
             mark([[-w,y-10],[w,y-10],[w+6,y-15],[-w+5,y-15]],green,.17);
             for(let j=-w+4;j<w-4;j+=11)pl(j,y-5,j,y,4.5,teal);
          }
          grove(-3,38,23)
       }else{
          for(let j=-1;j<=1;j++){
             const x=j*27;
             house(x,86,27,38-5*j,5,['#c76b53',warm,'#97bcb6'][j+1],3,2,false);
             roof(x,47+5*j,18,14,bay);arch(x,86,11,14)
          }
          pl(12,28,12,10,2.2);pl(12,10,29,6,4.1);pl(29,6,29,23,2);
          for(let x of [8,25])mark(circle(x,x===8?28:23,5,3.5),dk)
       }
    }else if(id===6){
       for(let [x,h,w] of [[35,59,24],[-41,42,27],[3,71,31]]){
          house(x,85,w,h,9,'#95b9c2',0,0,false);
          for(let j=6;j<h;j+=7)pl(x-w/2+2,85-h+j,x+w/2-2,85-h+j,2,bay);
          for(let j=-1;j<=1;j++)pl(x+w*.21*j,85-h,x+w*.21*j,85,1.16,cream);
          pl(x,84-h,x,75-h,1.35)
       }
       for(let x of [-19,23])mark(box(x-11,51,22,9),ochre,.14);
       grove(-55,84,27);grove(59,84,31)
    }else if(id===7||id===9){
       const d=id===7;
       house(0,86,69,15,10,cream,7,1,false);
       mark([[-12,70],[-6,41],[6,41],[12,70]],'#93b4c6',.44);
       if(d){
          for(let j=0;j<16;j++){
             const a=j*tau/16;
             pl(29*cos(a),35+29*sin(a),36*cos(a),35+36*sin(a),1.58,burnt)
          }
          mark(circle(0,35,22),ochre,.21,burnt);
          loop(0,35,27,27,1.48,burnt,.8);
          for(let u of [-1,1]){
             const x=u*46;
             c.save();c.translate(x,63);c.rotate(-u*.51);mark(box(-17,-10,34,20),bay,.2);
             for(let j=-12;j<=12;j+=6)pl(j,-10,j,10,.92,cream);pl(-17,0,17,0,1,cream);
             c.restore()
          }
       }else{
          for(let a of [0,1.047,2.094]){
             c.save();c.translate(0,36);c.rotate(a);
             loop(0,0,39,12,2.18,bay,.93);mark(circle(39,0,4.5),burnt);
             c.restore()
          }
          mark(circle(0,36,8),ochre,.08);grove(-54,82,23);grove(52,82,26)
       }
    }else if(id===8){
       house(-27,82,14,51,3,cream,1,4,false);
       mark([[-39,36],[-44,19],[-9,19],[-15,36]],'#8cb8c5',.16);pl(-47,19,-6,19,3);
       for(let x=-38;x<-11;x+=8)pl(x,20,x,35,1.28);
       pl(-29,18,-29,6,2);pl(-33,10,-22,10);
       vault(23,71,36,22,teal);house(23,85,75,14,3,warm,7,1,false);
       c.save();c.translate(34,22);c.rotate(-.23);
       mark([[-23,4],[-18,2],[-6,0],[-15,-13],[-9,-13],[5,-1],[21,1],[25,5],[6,6],[-12,19],[-18,19],[-5,6],[-23,7],[-28,11],[-31,10],[-27,4],[-30,-2],[-28,-3]],cream);
       pl(-17,3,15,3,1.33,burnt);c.restore()
    }else if(id===10){
       vault(2,39,19,22,'#85b1a8');tall(1,17);
       for(let i of [-40,40])house(i,84,29,29,8,warm,3,2,false);
       house(0,80,59,32,9,'#b38a60',0,0,false);
       for(let j=-3;j<=3;j++)mark(box(8*j-2.4,49,4.8,31),cream,.14,dk,.88);
       mark([[-36,50],[0,29],[36,50]],cream,.22);loop(0,42,4,4,1.68,burnt);
       for(let j=0;j<3;j++)mark(box(-34-j*3,78+3*j,68+j*6,3),warm,.17,dk,.77);
       grove(-56,83,18);grove(51,84,23)
    }else if(id===11){
       const stone='#ead6b4';
       mark([[-34,85],[-34,44],[18,32],[48,56],[48,86]],stone,.34);
       mark([[-32,52],[10,27],[54,30],[40,59]],bay,.51);
       for(let j of [12,24,36]){arch(j,82,7,23);pl(j+6,53,j+12,82,2.67,burnt)}
       for(let x of [-47,-1]){
          house(x,86,17,50,6,stone,0,0,false);
          spire(x+1,37,21,x< -20?29:23);tall(x,36);
          for(let j of [-3,3])arch(x+j,56,3.5,12)
       }
       mark([[-40,86],[-40,44],[-25,30],[-9,44],[-9,86]],stone);
       mark(circle(-25,53,9),'#678ea4',.05);
       for(let i=0;i<8;i++)pl(-25,53,-25+8*cos(i*tau/8),53+8*sin(i*tau/8),.76,cream);
       loop(-25,53,3,3,1,ochre);arch(-25,86,14,20);grove(58,85,24)
    }else if(id===13){
       for(let y of [86,90,94]){
          const p=[];for(let j=0;j<63;j++)p.push([-68+j*2.21,y+sin(j*1.13)*1.42]);
          stroke(p,1.22,bay,.65)
       }
       for(let z of [0,1]){
          const t=z?35:29;
          loop(-6,42,t,t,z?2.07:1.15,bay,1)
       }
       for(let i=0;i<14;i++){
          const a=i*tau/14,dx=-6+cos(a)*35,dy=42+sin(a)*35;
          pl(-6,42,dx,dy,1.07);
          mark(box(dx-3.6,dy-2.3,7.2,6),i%2?ochre:burnt,.03,dk,.97)
       }
       for(let x of [-26,16])pl(-6,42,x,85,3.63,teal);
       mark(circle(-6,42,5),ochre,.22);
       pl(50,83,50,48,1.27);mark([[34,75],[48,53],[48,75]],cream);mark([[52,59],[64,75],[52,75]],burnt);
       mark([[33,78],[66,78],[59,85],[40,85]],dk)
    }else{
       for(let x of [-54,59])grove(x,83,24+random()*17);
       if(id===14){
          vault(0,63,46,41,'#a8cbba');house(0,86,90,23,4,cream,9,1,false);
          for(let j=-4;j<=4;j++)pl(j*10,63,j*10,85,.8,teal);arch(0,86,12,22);
          mark(circle(0,20,4),ochre)
       }else if(id===15){
          for(let j=0;j<4;j++)stroke(circle(0,47,49-5*j,38-4*j,29,.11,Math.PI-.11),3,teal,.74);
          for(let j=0;j<7;j++)pl(-23+j*7.65,30+3*sin(j*.6),-23+j*7.65,61,1.16,burnt);
          curve([[-24,20],[-33,32],[-29,51],[0,63],[29,51],[33,32],[24,20]],4.3,dk);
          pl(-30,30,30,30,2.43);pl(0,61,0,78,2.15)
       }else if(id===16){
          for(let j=0;j<4;j++){
             const x=-42+j*22;
             mark([[x-9,84],[x+2,49],[x+18,49],[x+9,84]],j%2?'#82aa60':'#d2a14c',.38,teal);
             for(let y=0;y<4;y++)pl(x+3*y-9,84-9*y,x+9+3*y,84-9*y,.88,dk,.61)
          }
          grove(-21,44,22);house(14,45,24,13,4,cream,2,1)
       }else if(id===17){
          mark(circle(0,77,49,11),'#92c3cc',.33,bay);
          for(let x of [-23,20])grove(x,67,38);
          for(let j=0;j<4;j++)curve([[-28+j,41],[-6,34+j*6],[18,42+j*4],[34,49]],1.69,teal);
          for(let x of [-36,-7,28,12])mark(circle(x,75+sin(x)*4.54,6.6,3),green,.11,teal,.92)
       }else if(id===18){
          for(let [x,y] of [[26,48],[1,63],[-27,77]]){
             mark(box(x-16,y,31,85-y),warm,.23);
             mark(box(x-20,y-3,40,8),cream);mark(circle(x,y-2,21,5),green,.31,teal,.89);
             grove(x,y-4,18)
          }
       }else if(id===19){
          fountain(0,78,37,21);
          mark(circle(0,30,7.9),ochre,.08,burnt);
          for(let j=0;j<12;j++){const a=j*tau/12;pl(cos(a)*10,30+sin(a)*10,cos(a)*16,30+sin(a)*16,1.24,burnt)}
       }else{
          for(const a of [
             [[4,30],[41,30],[46,83],[14,83],[14,71],[27,71]],
             [[-4,30],[-39,30],[-46,83],[-8,83],[-8,65],[-30,65],[-30,43],[0,43],[0,56],[16,56],[16,44],[30,44],[31,59]],
             [[-20,52],[-10,52]],[[-28,74],[-21,74]]
          ]){stroke(a,8,teal,1);stroke(a.map(([x,y])=>[x,y-3]),5,green,1)}
          tall(0,29)
       }
    }
 }
 const W=1100,H=980;
 function bounds(n){
    if(n===31)return {x:12,y:566,w:214,h:109};
    if(n===30)return {x:235,y:566,w:612,h:109};
    if(n===32)return {x:856,y:566,w:232,h:109};
    return {x:15+n%5*214,y:16+Math.floor(n/5)*138+(n>=20?108:0),w:202,h:126}
 }
 function channel(c,k){
    const {random,stroke,pen,face,note,curve}=k;
    const edge=566;
    c.save();c.beginPath();c.rect(0,edge,W,109);c.clip();
    Sky.ink.rect(c,0,edge,W,110,0,'#86b9be');
    for(let i=0;i<178;i++){
       const x=random()*W,y=random()*105+edge;
       const len=random()*38+13;
       stroke([[x,y],[x+len*.23,y-1.8],[x+len*.54,y+.6],[x+len,y-1.8]],1.55,i%3===0?bay:cream,i%3===0?.29:.4)
    }
    for(let y of [edge+1,edge+106])pen(0,y,W,y,3.35,teal);
    for(let x of [12,222,650,1081]){
        const b=x===650;
        face(box(x-10,edge-5,20,119),.22,dk,1.88,.43,cream);
        if(b){
           for(let d of [-1,1]){
              const t=x+13*d;
              for(let p of [578,654]){
                 pen(t-5*d,p,t+2*d,p+10,3.74);
                 for(let j=3;j<28;j+=5)pen(t+1*d,p,t-7*d,p+(p<590?j:-j),.88,dk,.72)
              }
           }
        }else for(let j=0;j<8;j++)pen(x-5,edge+j*14,x+4,edge+j*14,1.22,bay)
    }
    const boat=(x,y,s)=>{
       c.save();c.translate(x,y);c.scale(s,s);
       face([[-26,-1],[29,-1],[19,10],[-14,10]],.31,dk,1.92,.4,burnt);
       pen(0,-43,0,-2,1.9);face([[-23,-7],[-3,-37],[-3,-7]],.11,dk,1.28,.4,cream);
       face([[5,-7],[6,-31],[21,-7]],.18,dk,1.28,.4,warm);
       pen(1,-41,13,-37,3.38,burnt);pen(-32,13,31,13,1,dk,.58);
       c.restore()
    };
    boat(524,643,.87);boat(598,623,.57);
    // Little waterfront engravings double as destination buttons. The
    // cinema's marquee and lighthouse occupy opposite ends of the strait.
    face(box(39,585,60,52),.31,dk,2.24,.38,cream);
    face(box(45,592,48,29),.25,dk,1.79,.3,bay);
    face([[62,596],[62,617],[81,606]],.12,dk,1,.2,cream);
    face(box(36,581,66,7),.17,dk,1.46,.3,burnt);
    for(let i=0;i<5;i++)pen(44+i*12,626,44+i*12,637,4.2,burnt);
    pen(27,641,114,641,3.62,dk);pen(34,646,107,646,1.44,bay);
    note('PARADISE',113,594,17,-.031,dk,.99);note('PIER',122,621,23,-.017,dk,.94);
    note('WICK',868,592,24,.015,dk,.99);note('LIGHT',871,620,21,-.02,dk,.94);
    face([[974,649],[984,590],[1006,590],[1017,649]],.27,dk,2.11,.46,cream);
    for(let i=0;i<2;i++)face([[983-i*4,598+i*23],[1009+i*4,598+i*23],[1011+i*4,609+i*23],[980-i*4,609+i*23]],.26,dk,1.08,.26,burnt);
    face([[975,581],[995,573],[1015,581]],.29,dk,1.72,.41,burnt);
    face(box(981,581,28,13),.14,dk,1.98,.24,warm);
    for(let i=0;i<3;i++)pen(1017,586,1052,576+i*11,2.27,cream,.95);
    pen(962,650,1031,650,3.77,dk);pen(952,655,1046,655,1.252,bay);
    for(let j=0;j<4;j++){
       const x=703+j*18,y=630-18*sin(j*1.9);
       curve([[x-8,y],[x,y+4],[x+10,y-3]],1.75,dk,.72)
    }
    note('MERIDIAN',281,604,32,-.02,dk,.98);
    note('STRAIT',695,593,23,-.014,dk,.94);
    c.restore()
 }
 // The engravings are independent of the city. A single small atlas is
 // drawn once by the art worker when the player first unfolds the map.
 const tileW=368,tileH=204;
 let blocks=null;
 function engrave(){
    const paper=Sky.canvas(tileW*5,tileH*5),c=paper.getContext('2d');
    for(let j=0;j<25;j++){
       const u=(j%5)*tileW,v=Math.floor(j/5)*tileH,id=Math.min(21,j);
       c.save();c.beginPath();c.rect(u,v,tileW,tileH);c.clip();
       c.translate(u+tileW/2,v+8);c.scale(2,2);
       const variant=id===21?j-21:0;
       etch(P.pencil(c,839+id*171+variant),id,variant);
       c.restore()
    }
    return paper
 }
 function put(canvas){if(blocks)canvas?.close?.();else blocks=canvas}
 let fibres=null;
 function paperTexture(c,w,h){
    if(!fibres){
       fibres=Sky.canvas(462,391);P.stock(fibres.getContext('2d'),462,391,79239)
    }
    for(let x=0;x<w;x+=462)for(let y=0;y<h;y+=391)c.drawImage(fibres,x,y)
 }
 function sheet(c,s){
    const k=P.pencil(c,60743),{pen,shape,stroke,loop}=k;
    c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
    c.fillStyle='#c6b3932f';c.fillRect(0,0,W,H);
    for(let p of R.spots){
       const n=p.n,id=identify(s,n),{x,y,w,h}=bounds(n);
       const patch=box(x,y,w,h);
       shape(patch,cream,.83);
       shape(patch,tint(id),id===21?.093:.126);
       stroke([...patch,patch[0]],1.14,'#8d7b60',.66);
       const j=id===21?21+n%4:id;
       blocks??=engrave();
       c.drawImage(blocks,(j%5)*tileW,Math.floor(j/5)*tileH,tileW,tileH,x+(w-tileW/2)/2,y-1,tileW/2,tileH/2);
       const q=title(s,n);
       Sky.ink.text(c,q,x+w/2,y+109,id===21?17.4:19.8,id===21?'#617560':dk,id===21?'regular':'bold','center',w-15,-.35);
       const label=id===21?'#526e61':id<4?'#8c3c24':id<7?'#1d5c85':id<10?'#6b3b78':id<14?'#82521b':'#166058';
       Sky.ink.text(c,p.name,x+8,y+15,18.5,label,'number');
       pen(x+7,y+27,x+31,y+27,1.56,label,.85);
       if(s.charter?.owner[n]>0){
          const col=s.charter.owner[n]===1?'#b05823':'#7d42a9';
          k.face([[x+w-26,y+6],[x+w-8,y+6],[x+w-8,y+32],[x+w-17,y+26],[x+w-26,y+32]],0,dk,1,.5,col)
       }
    }
    channel(c,k);
    // Lines use the streets above the actual stops. An inset hides a
    // crossing from the centre of a building while keeping stops legible.
    if(s.charter)for(const [i,row] of s.charter.lines.entries()){
       if(row.length<2)continue;
       const col=i===0?'#007864':'#c14e3a';
       const pts=row.map(n=>{const a=bounds(n);return [a.x+a.w-(i?20:8),a.y-6+i*5]});
       const path=[pts[0]];
       for(let j=1;j<pts.length;j++){
          const p=pts[j-1],q=pts[j],mid=p[0]+(i?27:13);
          if(p[1]!==q[1])path.push([mid,p[1]],[mid,q[1]]);
          path.push(q)
       }
       stroke(path,8.13,cream,.96);stroke(path,4.88,col,.98);
       for(let [x,y] of pts){Sky.ink.disk(c,x,y,7.9,col);Sky.ink.disk(c,x,y,3.63,cream)}
    }
    for(let x of [331,766]){
       c.fillStyle=Sky.ink.grad(c,x-17,0,x+17,0,['#62442800','#8156321b','#fffdea63','#fff5ca00']);
       c.fillRect(x-17,0,34,H);pen(x,0,x,H,.74,'#725e42',.29)
    }
    Sky.ink.rect(c,2,2,W-4,H-4,0,null,dk,3);
    c.restore()
 }
 let cached=null;
 function board(s){
    const key=Sky.scene.key(s);
    if(cached?.key===key)return cached.paper;
    const paper=Sky.canvas(W,H),c=paper.getContext('2d');
    paperTexture(c,W,H);sheet(c,s);
    cached={key,paper};return paper
 }
 function medallion(c,k,x,y){
    c.save();c.translate(x,y);c.rotate(-.119);
    k.loop(0,0,66,66,2.96,burnt,1);k.loop(0,0,60,60,1.38,burnt,.8);
    for(let j=0;j<32;j++){
       const t=tau*j/32,m=j%8?42:49;
       k.pen(39*cos(t),39*sin(t),m*cos(t),m*sin(t),1.8,burnt,.96)
    }
    for(let u=0;u<8;u++){
       const len=u%2?25:43;
       k.face([[0,-len],[7,-6],[0,0],[-7,-6]],.21,burnt,1,.5,cream);
       k.shape([[0,-len],[0,0],[-7,-6]],burnt);
       c.rotate(tau/8)
    }
    for(let j=0;j<4;j++){
       Sky.ink.text(c,'NESW'[j],0,-53,12.8,burnt,'number','center');
       c.rotate(tau/4)
    }
    c.restore()
 }
 function print(s){
    const paper=Sky.canvas(2400,3000),c=paper.getContext('2d');
    paperTexture(c,2400,3000);
    c.scale(2,2);
    c.lineJoin=c.lineCap='round';
    const k=P.pencil(c,88291),{pen,note}=k;
    const mode=s.charter?'Meridian Charter':R.modes[s.mode]?.title||'City tour';
    const count=s.slots.filter(q=>q>=0).length,open=R.openCity(s);
    const label=(open?'Post-singularity utopia':mode).toUpperCase();
    const small=(msg,x,y,align='left',col=dk,sz=16,m=1100)=>Sky.ink.text(c,msg,x,y,sz,col,'number',align,m,1.33);
    Sky.ink.rect(c,22,22,1156,1456,0,null,dk,2.42);
    Sky.ink.rect(c,28,28,1144,1444,0,null,dk,.89);
    small('EFFECTIVE BRICK    /    MUNICIPAL SURVEY',54,63,'left',teal,18);
    small('PLATE   '+String(s.seed).padStart(5,'0'),1148,63,'right',burnt,17);
    pen(54,85,1146,85,2.3,dk);
    Sky.ink.text(c,'Meridian Bay',49,152,103,dk,'italic','left',721,-4.03);
    medallion(c,k,1057,157);
    small(label,953,125,'right',burnt,16,304);
    Sky.ink.text(c,count+' districts',952,156,30,dk,'bold','right',286,-.37);
    Sky.ink.text(c,Sky.dots.population(s)+' Dots',952,187,22.6,teal,'bold','right',286);
    c.save();c.translate(50,227);sheet(c,s);c.restore();
    const keys=[['Medieval',1],['Present',4],['Future',8],['Old city',11],[open?'Gardens':'Greenbelt',open?16:21]];
    for(const [j,[name,id]] of keys.entries()){
       const x=57+j*222;
       Sky.ink.rect(c,x,1232,27,18,1,tint(id));
       k.hatch(box(x,1232,27,18),4,.6,dk,.82,.9);
       small(name.toUpperCase(),x+37,1242,'left',dk,15.66)
    }
    pen(52,1274,1147,1274,1.83);
    const stops=[['B4','Tideglass Abbey','Turn the clock three times.'],['C4','The Map Room','Try a different future.'],['C5','Bayfront Wheel','Take the last cabin at dusk.']];
    stops.forEach(([id,label,action],j)=>{
       const x=55+j*373;
       Sky.ink.text(c,label,x+78,1320,26.5,dk,'bold','left',259,-.95);
       Sky.ink.text(c,action,x+78,1355,19.9,dk,'regular','left',265,-.17);
       k.loop(x+31,1337,30,30,2.14,burnt,.88);
       note(id,x+15,1327,20,-.065,burnt,.95)
    });
    pen(53,1393,1146,1393,2);
    const lines=s.charter?.lines;
    if(lines?.some(a=>a.length)){
       for(let i=0;i<2;i++){
          const row=lines[i],col=i?burnt:teal;
          const route=row.length?row.map(n=>R.spots[n].name).join('  /  '):'OFF DUTY';
          small((i?'CORAL':'JADE')+'     '+route,56+554*i,1430,'left',col,17.3,522)
       }
    }else{
       note('A FIELD COPY FOR THE CURIOUS',60,1421,16,-.002,teal,.96);
       small('MERIDIAN BAY    /    VISITOR EDITION',1145,1430,'right',dk,16)
    }
    return paper
 }
 // The field guide is drawn from this fixed city. Keep the player's own
 // board attached as the return address, just as the four day passes do.
 function openPlate(g,hash){
    if(g.trip||typeof hash!=='string')return false;
    const match=/^#map(?:\/([A-E][1-6]|bridge|cinema|wick))?$/i.exec(hash);
    if(!match)return false;
    const pin=match[1]?.toUpperCase();
    const n=!pin||pin==='BRIDGE'?30:pin==='CINEMA'?31:pin==='WICK'?32:R.spots.findIndex(p=>p.name===pin);
    if(n<0)return false;
    const home=g.s;g.s=R.showcase();
    Sky.roam.enter(g,n);g.trip.home=home;
    if(!pin){Sky.roam.toggle(g,'travel');g.trip.inkMap=true}
    return true
 }
 function panel(c,g,x,y,w,h){
    const {s,trip:r}=g,rx=w/W,ry=h/H;
    const px=v=>x+v*rx,py=v=>y+v*ry;
    if(!blocks&&g.wire.inking?.()){
       Sky.ink.rect(c,x,y,w,h,9*rx,cream);
       Sky.ink.text(c,'Drawing Meridian Bay…',x+w/2,y+h/2,39*rx,dk,'italic','center',w-22);
       return
    }
    c.drawImage(board(s),x,y,w,h);
    for(let n=0;n<=32;n++){
       const q=bounds(n),key='goLot'+n,active=r.selected===n;
       if(active||Sky.layout.hover(g,key)){
          Sky.ink.rect(c,px(q.x-3),py(q.y-3),rx*(q.w+6),ry*(q.h+6),rx*8,
             active?'#ffcd291d':'#fffaff4d',active?'#a7381b':'#184782',rx*(active?7:4))
       }
       if(n===Sky.roam.locate(r)){
          const a=px(n===30?650:q.x+q.w-20),b=py(n===30?620:q.y+22);
          Sky.ink.disk(c,a,b,18*rx,'#fffce8');Sky.walkHud.pin(c,a,b,13*rx,r.yaw)
       }
       Sky.layout.hit(g,key,px(q.x-4),py(q.y-3),rx*(q.w+8),ry*(q.h+6),
          (n>=30?'':R.spots[n].name+' · ')+title(s,n)+(active?' · Selected':''))
    }
 }
 async function save(g){
    if(g.saving||!g.trip?.map)return;
    g.saving=true;
    try{
       const city=g.s;
       if(!blocks&&g.wire.plates)await g.wire.plates();
       const canvas=print(city);
       await g.wire.download(canvas,'Effective-Brick-Map-'+city.seed+'.png');
       Sky.game.note(g,'Illustrated map ready','check')
    }catch{Sky.game.note(g,'Could not save the map on this device.')}
    g.saving=false;g.wire.change?.(g)
 }
 return {panel,print,bounds,identify,board,save,put,engrave,openPlate,ready:()=>!!blocks}
})();
