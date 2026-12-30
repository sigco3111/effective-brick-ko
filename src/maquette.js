'use strict';
// A working scale model of the current save. Small fittings below the
// cutter's resolution disappear, but each silhouette comes from that
// actual parcel. Nothing here builds actors, clocks or a second game.
Sky.maquette=(()=>{
 const {sin,cos,tau,tint,shine}=Sky.mesh,R=Sky.rules;
 const unit=.094,base=.675,center=-.637,half=tau/4;
 const ivory=0xffedd2,steel=0x314866,pine=0x479c6b,brass=0xeeb25b,blue=0x338fb5,ebony=0x183348;
 const electric=shine(0x69effa),warm=shine(0xffe6a9);
 const stain=new Map();
 function enamel(col){
    if(col<0)return -col-1;
    if(stain.has(col))return stain.get(col);
    const r=col>>16,g=(col>>8)&255,b=col&255;
    const v=((r*.753+56)<<16)|((g*.771+45)<<8)|(b*.808+32);
    stain.set(col,v);
    return v
 }
 function cut(m,data,fine=false){
    // Keep the triangle winding and baked diffuse colors. On the static
    // city remove trim below ~1 mm, lamp posts and coplanar shingles.
    const yScale=.087;
    for(let i=0;i<data.length;i+=10){
       const x=data[i],y=data[i+1],z=data[i+2];
       if(!fine){
          const a=data[i+3]-x,b=data[i+4]-y,c=data[i+5]-z;
          const u=data[i+6]-x,v=data[i+7]-y,w=data[i+8]-z;
          const area=(b*w-v*c)**2+(c*u-w*a)**2+(a*v-u*b)**2;
          if(area<.00041||Math.max(y,data[i+4],data[i+7])<.074&&area<.011)continue
       }
       for(let j=i;j<i+9;j+=3)m.data.push(unit*data[j],base+yScale*data[j+1],center+unit*data[j+2]);
       m.data.push(enamel(data[i+9]))
    }
 }
 function label(m,sign,word,x,z,d,c){
    m.at(x,.68,z,0,1,()=>sign(m,word,0,0,0,d,c),0,-half)
 }
 function model(m,s,sign){
    const z=center;
    m.box(0,.566,z,5.713,.061,6.945,ebony);
    m.box(0,.605,z,5.691,.02,6.921,brass);
    m.box(0,.623,z,5.639,.027,6.894,steel);
    m.box(0,.65,z,5.6,.04,6.862,ebony);
    for(const i of [-1,1]){
       m.box(2.746*i,.667,z,.018,.017,6.744,brass);
       m.box(0,.667,z+3.36*i,5.51,.017,.024,brass);
       for(let j=-2;j<=2;j++)label(m,sign,String.fromCharCode(67+j),.94*j,z+3.295*i,.021,ivory);
       for(const j of [-3,-2,-1,0,2,3]){
          label(m,sign,String(j<1?j+4:j+3),2.594*i,z+j*.94,.036,ivory);
          for(let k=-4;k<=4;k++)m.box(i*2.43,.674,z+j*.94+k*.094,k===0?.118:.036,.007,.005,brass)
       }
       for(const j of [-1,1])m.cyl(2.617*i,.674,z+j*3.209,.049,.011,brass,10)
    }
    m.box(0,.659,z+10*unit,5.242,.029,.89,blue);
    // Inlaid two-tone lines and tiny broken dashes beneath the buildings.
    for(const j of [-3,-2,-1,0,2,3]){
       for(let i=-2;i<=3;i++){
          const x=(i-.5)*.94,d=z+j*.94;
          m.box(x,.665,d,.091,.02,.949,0x4b5966);
          for(let k=-5;k<=5;k++)m.box(x,.6755,d+.08*k,.002,.001,.036,ivory)
       }
    }
    for(let j=-4;j<=3;j++){
       const d=z+(j+.5)*.94;
       m.box(0,.665,d,4.745,.02,.088,0x4b5966);
       for(let i=-29;i<=29;i++)m.box(i*.08,.6755,d,.033,.001,.002,ivory)
    }
    for(const p of R.spots){
       const x=p.x*unit,d=z+p.z*unit;
       m.box(x,.66,d,.875,.029,.875,s.slots[p.n]<0?pine:0xc3bda7);
       const lot=Sky.world.district(s.slots[p.n],p.n,R.openCity(s));
       cut(m,lot.data);
       if(s.charter?.owner[p.n]>0){
          const col=s.charter.owner[p.n]===1?0xfb8932:0xb26bca;
          m.cyl(x+.384,.781,d+.368,.007,.211,brass,5);
          m.box(x+.427,.867,d+.37,.091,.055,.01,col)
       }
    }
    if(s.charter?.zones?.some(Boolean))cut(m,Sky.emblems.works(s).data);
    for(const [x,h] of Sky.world.bridgeHeights){
       const d=z+.94,xx=x*unit;
       for(let i=0;i<10;i++){
          const a=Sky.world.deckY(x,5+i)*.087,b=Sky.world.deckY(x,6+i)*.087;
          const r=Math.atan((a-b)/unit);
          m.at(xx,base+(a+b)*.5,d+(i-4.5)*unit,0,1,()=>{
             m.box(0,-.004,0,.103,.011,.097,x===-15?0xbe7549:ivory);
             m.box(0,.003,0,.072,.005,.097,steel)
          },0,r)
       }
       for(const j of [-1,1]){
          const at=d+j*.18;
          m.box(xx,base+.023,at,.104,.051,.024,0xa29686);
          if(x!==5)continue;
          for(const side of [-1,1]){
             const a=xx+.051*side;
             m.beam([a,.692,at],[xx,.981,at],.012,ivory,5);
             for(let k=1;k<=4;k++)m.beam([a,.724,at+j*k*.061],[xx,.982-k*.025,at],.0023,brass,4)
          }
       }
    }
    // A compass rose is set flush into the west rail of the frame.
    const ox=-2.566,oz=z+.94;
    m.cyl(ox,.676,oz,.143,.009,brass,20);
    m.cyl(ox,.682,oz,.129,.006,steel,20);
    for(let i=0;i<8;i++)m.at(ox,.689,oz,tau*i/8,1,()=>{
       m.poly([[-.026,0,0],[0,.006,0],[0,0,i%2?-.075:-.122]],i===0?0xd03625:ivory);
       m.poly([[0,.006,0],[.026,0,0],[0,0,i%2?-.075:-.122]],i===0?0xe36436:brass)
    });
    label(m,sign,'N',ox,oz-.208,.014,ivory);
    const count=s.slots.filter(v=>v>=0).length;
    m.box(0,.346,z+3.413,3.128,.247,.029,brass);
    m.box(0,.346,z+3.432,3.059,.193,.014,steel);
    sign(m,count+' DISTRICTS  /  '+Sky.dots.population(s)+' DOTS',0,.346,z+3.442,.021,ivory)
 }
 // A projection of the future hangs just above the hand-built model.
 // The rail line is drawn over the avenues, with one illuminated shuttle
 // on each side. Keep the entire painted ground plan selectable beneath.
 function future(m,s,t,u){
    const v=1-(1-u)**2;
    const sea=0x317a92,milk=0xbfe8e1;
    if(!R.openCity(s))for(const p of R.spots)if(s.slots[p.n]<0){
       const x=p.x*unit,z=center+p.z*unit;
       const h=.097+.27*((p.n*37)%13)/13;
       m.at(x,base,z,p.n*.348,1,()=>{
          for(let j=0;j<3;j++){
             const a=j*tau/3,k=j===0?1.37:j===1?.722:.506;
             const q=h*k*v,dx=cos(a)*.184,dz=sin(a)*.184;
             m.block(dx,q*.5,dz,.116,q,.116,sea,.093,.076);
             m.box(dx,q,dz,.098,.008,.084,j?milk:electric);
             m.box(dx,q*.745,dz,.109,.008,.087,milk);
             if(j===0)m.cyl(dx,q+.023*v,dz,.026,.056*v,brass,6,0)
          }
          m.cyl(-.033,.021*v,0,.117,.043*v,0x58a381,10)
       })
    }
    const altitude=base+v*.437;
    for(let i=0;i<4;i++)m.at(0,altitude,center,i*half,1,()=>{
       const stride=1.41;
       m.box(0,0,stride,stride*2,.018,.043,steel);
       m.box(0,.011,stride,stride*2,.005,.016,electric);
       for(let j of [-1,0,1])m.cyl(j*.94,-.211*v,stride,.013,.42*v,milk,5);
       m.box(stride,.03,stride,.173,.076,.164,ivory);
       m.box(stride,.067,stride,.181,.008,.174,brass);
       const distance=t*.19+i*.677;
       for(let j=0;j<3;j++){
          const x=((distance+j*.107)%(2*stride))-stride;
          m.box(x,.048,stride,.099,.052,.049,i%2?0xfc6e37:0xd5e8e1);
          m.box(x,.052,stride,.083,.021,.054,shine(0xffdf8d))
       }
    });
    const y=1.484+v*.476+.031*sin(t*1.93);
    m.at(0,y,center+.26,t*.492,.66+.34*v,()=>{
       // Three mechanical rings, an orrery and a stepped copper gondola.
       m.cyl(0,-.263,0,.098,.108,brass,10,.235);
       m.cyl(0,-.204,0,.252,.036,milk,16,.254);
       m.cyl(0,-.177,0,.215,.034,pine,16,.197);
       m.ball(0,.098,0,.107,.107,.107,warm,12,6);
       for(let i=0;i<3;i++){
          const a=(i+1)*.97+t*.407;
          m.at(0,.089,0,i*1.247,1,()=>{
             m.ring(0,0,0,.276,.019,.016,i===0?electric:brass,24);
             m.ball(.273*cos(a),.273*sin(a),0,.031,.031,.03,i===0?ivory:electric,7,3)
          },0,.594+.473*i)
       }
       for(const j of [-1,1]){
          m.cyl(j*.147,-.286,0,.034,.094,steel,9,.066);
          m.cyl(j*.147,-.338,0,.028,.022,electric,7)
       }
    })
 }
 function live(m,s,r,t,u){
    const clock=r.still?0:t;
    for(const n of Sky.scene.blocks(s).fx){
       if(n.type==='wheel')cut(m,Sky.districts.wheel(n,clock),true);
       if(n.type==='rotor')cut(m,Sky.models.sails(n,clock),true)
    }
    for(let i=0;i<5;i++){
       const sign=i%2?1:-1;
       const x=sign*(((clock*(.073+.007*i)+i*1.157)%4.552)-2.276);
       const z=center+unit*(10+.923*sign);
       m.block(x,.686,z,.151,.021,.038,tint(steel,1.13),.176,.05);
       m.box(x-.042*sign,.706,z,.061,.028,.034,ivory);
       m.box(x+.032*sign,.701,z,.069,.019,.034,i%2?0xf37f34:0xd45238)
    }
    for(const x of Sky.world.bridgeHeights.keys())for(const j of [-1,1]){
       const p=10+j*((clock*.247+x*.591+j*2+80)%10-5);
       m.box(unit*x+.013*j,base+.014+.087*Sky.world.deckY(x,p),center+unit*p,.017,.014,.034,j===1?warm:electric)
    }
    if(u<.015)return;
    future(m,s,clock,u);
    // Distance markers ascend over the player's true skyline. The compass
    // remains aligned to the grid when the user moves around the table.
    for(const j of [0,1,2,3]){
       const x=(j&1?1:-1)*2.496,z=center+(j&2?1:-1)*3.291;
       m.beam([x,.68,z],[x,1.299,z],.008,electric,4);
       for(const k of [-.092,.092])m.beam([x+k,.866,z],[x,.959,z],.006,warm,4)
    }
 }
 return {model,live}
})();
