'use strict';
// Coachwork for nearby vehicles. Parts are in road units, on the same
// datums as the fleet mesh. No accessories are sent to the skyline LOD.
Sky.coach=(()=>{
 const {tint,shine,sin,cos}=Sky.mesh;
 const rim=0xdce9e9,shadow=0x203244,tire=0x152431,glass=0x385974;
 const ice=shine(0x9dfffc),amber=shine(0xffce6b);
 const models=[
    {name:'Sprint',alias:'Lone Pine',tag:'Fastback',gas:5.9,brake:9.6,corner:1.17,boost:4.56},
    {name:'Coupe',alias:'Turin Gold',tag:'Sport tourer',gas:5.3,brake:9.2,corner:1.43,boost:4.35},
    {name:'Estate',alias:'Walley Wagon',tag:'Cross-country',gas:4.9,brake:10.3,corner:1.27,boost:4.16},
    {name:'Comet',alias:'Neon Grid',tag:'Electric GT',gas:6.4,brake:8.9,corner:1.13,boost:4.72}
 ];
 function trim(m,x,y,z,type,belt,h,w,d,paint,kit){
    const estate=type==='Estate',ev=type==='Comet',fast=type==='Sprint',sport=fast||ev;
    const race=kit?.trim===1,taxi=kit?.trim===2,metal=ev?ice:rim;
    const band=(paint>>16&255)*.28+(paint>>8&255)*.59+(paint&255)*.13>152?0x162739:0xfff6e2;
    const a=estate?.099:.086,b=estate?.076:sport?.039:.049;
    const zr=estate?-.02:-.011,tail=zr-.01-b,nose=zr-.01+b;
    const box=(u,v,j,dx,dy,dz,c)=>m.box(x+u,y+v,z+j,dx,dy,dz,c);
    const pane=(q,col)=>m.poly(q.map(([u,v,j])=>[x+u,y+v,z+j]),col,[x,y+.028,z]);
    const top=(u,v,j,du,dj,c)=>pane([[u-du/2,v,j-dj/2],[u+du/2,v,j-dj/2],[u+du/2,v,j+dj/2],[u-du/2,v,j+dj/2]],c);
    const face=(u,v,j,du,dv,c)=>pane([[u-du/2,v-dv/2,j],[u+du/2,v-dv/2,j],[u+du/2,v+dv/2,j],[u-du/2,v+dv/2,j]],c);
    const side=(u,v,j,dj,dv,c)=>pane([[u,v-dv/2,j-dj/2],[u,v-dv/2,j+dj/2],[u,v+dv/2,j+dj/2],[u,v+dv/2,j-dj/2]],c);
    // Two slashes of light on the raked glass and a dark pair of
    // wiper blades where the windscreen meets the bonnet.
    const windshield=(u,t)=>[u,belt+t*(h-belt-.002)+.00041,zr+a+(nose-zr-a)*t+.00061];
    const reflect=(u,du,v,dt,c)=>pane([windshield(u,v),windshield(u+du,v),windshield(u+du+.016,v+dt),windshield(u+.016,v+dt)],c);
    reflect(-.037,.006,.04,.794,0x3c6b86);reflect(-.027,.002,.04,.794,0x5d8699);
    for(const s of [-1,1]){
       const j=s<0?-.04:.001;
       pane([windshield(j,.04),windshield(j+.036,.084),windshield(j+.036,.117),windshield(j,.069)],shadow);
       // A second strip of sky catches the top of the windscreen.
       const u=s*.041,ww=s*.046;
       pane([[0,h-.002,nose+.0009],[u,h-.002,nose+.0009],[ww,h-.008,nose+.0009+(.006/(h-belt-.002))*(zr+a-nose)],[0,h-.008,nose+.0009+(.006/(h-belt-.002))*(zr+a-nose)]],glass);
       pane([[s*.0456,h-.002,tail+.006],[s*.0456,h-.002,nose-.006],[s*.047,h-.007,nose-.004],[s*.047,h-.007,tail+.002]],0x426987);
       const sky=(v,j)=>[s*(w*(.96-.169*v)+.00062),belt+(h-belt-.002)*v,j];
       pane([sky(.072,zr+.018),sky(.072,zr+.029),sky(.79,zr+.014),sky(.79,zr+.0035)],0x264b66);
       side(s*(w+.00094),belt-.0035,0,.19,.0017,ev?metal:0x7b919c);
       // Flared arches sit behind the tyre faces. Taper the sill into them.
       for(const end of [-1,1]){
          const j=end*d*.611;
          const arc=(r,i)=>[s*(w+.0017),.022+cos(i*.3927)*r,j+sin(i*.3927)*r];
          for(let i=-4;i<4;i++)pane([arc(.022,i),arc(.026,i),arc(.026,i+1),arc(.022,i+1)],i<0?shadow:tint(paint,.7));
       }
       side(s*(w+.0011),.024,.001,.103,.0056,ev?ice:race?band:shadow);
       face(s*.042,.016,-d-.001,.013,.0045,metal);
       if(!ev)face(s*.042,.016,-d-.0012,.009,.0028,0x151f29);
       face(s*.042,.023,d+.0007,.012,.007,shadow);
       face(s*.042,.023,d+.00092,.007,.002,metal);
       if(ev||race){
          const j=zr+.009;
          pane([[s*.0582,.027,j-.037],[s*.0582,.027,j+.028],[s*.0582,.036,j+.038],[s*.0582,.036,j-.025]],ev?0x184355:band);
          if(ev)side(s*.0584,.031,j,.043,.002,ice)
       }
       if(race){
          const u=s*.0106;
          top(u,belt+.0016,(zr+a+d-.007)/2,.015,d-.007-zr-a,band);
          top(u,h+.00149,zr-.01,.015,b*2-.005,band);
          pane([[u-.0075,belt+.0016,d-.007],[u+.0075,belt+.0016,d-.007],[u+.0075,belt-.006,d+.0006],[u-.0075,belt-.006,d+.0006]],band);
          face(u,belt-.012,d+.0013,.015,.012,band);
          if(!estate)top(u,belt+.0017,(-d+.006+zr-a)*.5,.015,d-.006+zr-a,band);
          for(let j=0;j<3;j++)side(s*.0585,belt-.016,-.025+.006*j,.003,.007,band)
       }
       if(fast||ev){
          face(s*.033,belt-.023,d+.0008,.022,.0019,0x637383);
          if(!race)side(s*.0582,belt-.017,-.032,.02,.003,0x1c3244)
       }
       if(taxi){
          side(s*.0582,belt-.017,0,.103,.012,0xffdd76);
          for(let j=0;j<16;j++)side(s*.0585,belt-.02+(j%2)*.006,-.045+j*.006,.006,.006,0x203042)
       }
    }
    if(ev){
       for(const s of [-1,1]){
          box(.05*s,belt+.002,-.102,.005,.011,.045,tint(paint,.692));
          top(.05*s,belt+.008,-.102,.003,.038,metal)
       }
       face(0,belt-.016,-d-.001,.062,.0025,ice);
       for(let i=1;i<=3;i++){
          const j=tail-(tail-zr+a)*i/4-.0008;
          face(0,h-.002-(h-belt-.002)*i/4,j,.077,.0023,0x55788f)
       }
    }
    if(estate){
       // Vented luggage rack. Curved cross bars share the roof rails.
       for(const j of [-.077,.02])box(0,h+.005,j,.082,.003,.005,shadow);
       box(0,h-.001,-.112,.096,.004,.018,paint);
       if(!taxi){
          m.block(x,y+h+.013,z-.027,.072,.012,.124,shadow,.064,.119);
          m.block(x,y+h+.023,z-.029,.064,.009,.118,race?band:tint(paint,.92),.056,.103,0,-.004);
          top(0,h+.0277,-.033,.047,.095,tint(paint,1.06))
       }
    }
    if(fast||race||ev){
       // The GT air brake lifts on deceleration. The struts telescope
       // with it, independently of body pitch and steering.
       const lift=(race?.018:ev?.009:.006)+(ev||race?.011*(kit?.lift||0):0);
       const j=estate?-.124:-.114,v=estate?h+.01:belt+lift;
       if(!estate||race){
          for(const s of [-1,1]){
             box(s*.035,(v+(estate?h:belt))*.5,j,.004,v-(estate?h:belt),.007,shadow);
             if(race)box(s*.056,v,j,.003,.01,.023,band)
          }
          box(0,v,j,race?.111:.097,.0045,race?.021:.016,ev?shadow:race?band:paint);
          face(0,v-.0001,j-(race?.0107:.0082),.061,.002,ev?ice:shine(0xf54838))
       }
    }
    if(taxi){
       box(0,h+.005,zr-.009,.053,.006,.026,shadow);
       m.block(x,y+h+.014,z+zr-.009,.049,.013,.02,amber,.041,.018);
       for(const s of [-1,1]){
          face(0,h+.014,zr-.009+s*.0103,.034,.008,shadow);
          for(let i=0;i<5;i++)face((i-2)*.0059,h+.014,zr-.009+s*.0108,i===1?.002:.004,.004,amber)
       }
    }
    if(kit?.chase){
       const j=-d-.0024,v=belt-.011;
       for(const s of [-1,1]){
          if(kit.brake)face(s*.034,v,j,.026,.01,shine(0xff321c));
          if(kit.reverse)face(s*.027,v-.007,j,.009,.004,shine(0xfafff3));
          if(s===kit.signal)face(s*.047,v+.001,j-.0005,.009,.011,shine(0xffae23))
       }
       if(kit.brake)face(0,v+.003,j,.042,.004,shine(0xff431d))
    }
 }
 function bus(m,x,y,z,w,d,h){
    const yellow=shine(0xffcc69);
    for(const s of [-1,1]){
       const plane=(j,v,dz,dy,c,u=.0014)=>{
          const X=x+s*(w+u),B=y+v-dy/2,T=B+dy,A=z+j-dz/2,D=A+dz;
          m.poly([[X,B,A],[X,T,A],[X,T,D],[X,B,D]],c,[x,y+.06,z])
       };
       for(const j of [-.015,.188]){
          plane(j,.061,.052,.073,0x365362);plane(j,.088,.002,.126,rim,.0016);
          for(const k of [-1,1])plane(j+k*.013,.098,.017,.068,0x24394c,.0019)
       }
       for(let j=0;j<6;j++)plane(-.244+.007*j,.041,.003,.021,shadow);
       plane(-.098,.129,.082,.022,tire);
       for(let j=0;j<8;j++)plane(-.119+j*.006,.129,.0035,.01,yellow,.0017);
       m.box(x+s*(w+.007),y+.115,z+d+.001,.018,.019,.012,shadow)
    }
    for(let j=0;j<6;j++)m.box(x,y+h+.018,z-.151+.017*j,.08,.002,.009,0x74848c)
 }
 return {models,trim,bus}
})();
