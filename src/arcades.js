'use strict';
// The four street lamps around each intersection share a load-bearing
// column in a zoned district. Lower roads, signals and doorways stay open.
// Base height 0.62 city units. Nothing new extends into a pedestrian lane.
Sky.arcades=(()=>{
 const {Mesh,tau,sin,cos,tint,shine}=Sky.mesh;
 const cream=0xffedc8,slate=0x233b59,gold=0xe0a344,night=0x16334d,blue=0x326d84;
 const steel=0x93acb9,red=0xd0482c,glass=0x2f677f,green=0x408152;
 const warm=shine(0xffda88),cool=shine(0x91f8ef),violet=shine(0xc699ff),H=tau/4;
 const trim=[slate,cream,0xb7e3d6,0xe3eef0],walls=[slate,0xa8472d,0x247777,0x404784];
 const names=['','the Lantern Lofts','the Ribbon Arcade','the Kite Studios'];
 function arch(m,x,z,r,spring,depth,col){
    for(let i=0;i<10;i++){
       const a=i*H/5,b=(i+1)*H/5;
       m.beam([x+r*cos(a),spring+sin(a)*.119,z],[x+r*cos(b),spring+sin(b)*.119,z],depth,col,6)
    }
 }
 function base(m,id){
    const pale=trim[id];
    for(let j=0;j<4;j++)m.at(0,0,0,j*H,1,()=>{
       m.cyl(.369,.248,.419,.026,.402,slate,8,.017);
       m.cyl(.369,.474,.419,.019,.283,pale,8,.026);
       for(let y of [.287,.355,.538])m.cyl(.369,y,.419,.028,.021,gold,8);
       m.beam([.369,.317,.419],[.212,.597,.34],.018,steel,5);
       m.beam([.369,.317,.419],[.31,.597,.242],.023,steel,5);
       m.beam([.369,.39,.419],[-.419,.39,.369],.014,pale,6);
       arch(m,-.025,.393,.39,.388,.019,slate);
       m.box(0,.553,.388,.815,.067,.034,slate);
       m.box(0,.556,.41,.749,.034,.013,pale);
       for(let i=-3;i<=3;i++)m.box(i*.106,.555,.419,.039,.014,.006,i===0?gold:night);
       m.cyl(-.024,.404,.396,.042,.087,gold,7,.023);
       m.ball(-.024,.347,.396,.03,.044,.03,id===1?warm:id===2?cool:violet,8,4)
    });
    m.block(0,.587,0,.877,.047,.877,slate,.813,.813);
    m.box(0,.611,0,.858,.018,.858,pale);
    m.box(0,.581,0,.883,.007,.883,id===1?warm:id===2?cool:violet)
 }
 function facade(m,id,filled){
    const pale=trim[id],brick=walls[id],count=id===3?2:3;
    const face=.237;
    m.box(0,.816,-.044,.791,.393,.536,brick);
    m.box(0,.826,-.044,.813,.029,.559,pale);
    for(const j of [-1,1]){
       for(let k=0;k<count;k++){
          const x=(k-(count-1)/2)*.735/count,y=.718;
          const color=k<filled?(id===3?violet:id===2?cool:warm):glass;
          const w=.61/count;
          for(let h=0;h<2;h++){
             const yy=y+h*.191,d=j>0?face:-.328;
             m.box(x,yy,d,w,.162,.036,slate);
             m.box(x,yy,d+.017*j,w-.022,.142,.013,h===0?color:glass);
             m.box(x,yy+.036,d+.025*j,w-.011,.009,.009,pale);
             if(j<0||h)m.box(x,yy,d+.026*j,.008,.148,.008,pale);
             m.box(x,yy-.078,d+.026*j,w+.014,.012,.022,pale)
          }
       }
       for(let i=-1;i<=1;i++){
          const z=i*.161-.047;
          for(let k=0;k<2;k++)m.box(j*.398,.724+k*.193,z,.017,.119,.104,(k+i)%2?glass:night);
          m.box(j*.407,.801,z,.015,.367,.011,pale)
       }
       m.box(j*.405,.679,.317,.012,.093,.213,slate);
       m.box(j*.399,.724,.315,.022,.014,.235,gold)
    }
    m.box(0,.626,.34,.79,.014,.131,pale);
    m.box(0,.661,.411,.812,.009,.012,gold);
    for(let j=-7;j<=7;j++)m.box(j*.055,.641,.409,.005,.044,.005,slate);
    m.box(0,1.008,-.045,.859,.044,.625,pale);
    m.box(0,1.036,-.045,.847,.024,.613,slate);
    if(id===1){
       // Three steep copper gables over terracotta apartments.
       for(let j=-1;j<=1;j++)m.at(j*.274,1.033,-.042,0,1,()=>{
          const gable=[[-.129,0,.285],[.129,0,.285],[0,.217,.285]];
          for(const sign of [-1,1]){
             m.poly(gable.map(p=>[p[0],p[1],p[2]*sign]),brick,[0,0,0]);
             m.poly([[sign*.154,0,-.323],[sign*.154,0,.323],[0,.23,.323],[0,.23,-.323]],j===0?0x317984:0xa84931,[0,0,0]);
             m.beam([0,.231,.319],[sign*.148,.005,.319],.011,pale,5);
             m.box(0,.07,.291*sign,.072,.088,.014,night);
             m.box(0,.07,.301*sign,.051,.066,.014,warm)
          }
          m.beam([0,.225,-.325],[0,.225,.325],.014,slate,6);
          m.box(-.086,.183,-.156,.047,.2,.056,brick);
          m.box(-.086,.286,-.156,.056,.018,.063,cream);
          m.box(0,-.336,-.39,.183,.048,.08,red);
          for(let i=-1;i<2;i++)m.ball(i*.057,-.308,-.392,.042,.043,.034,green,6,3)
       })
    }else if(id===2){
       // Cloth canopy, delivery windows, raised shop clock and roof garden.
       for(let j=-6;j<=6;j++){
          m.at(.062*j,.842,.311,0,1,()=>{
             m.box(0,0,0,.063,.017,.185,j%2?cream:red);
             m.box(0,-.017,.09,.061,.043,.016,j%2?cream:red)
          },0,.235)
       }
       m.block(0,1.113,-.087,.571,.156,.388,brick,.519,.326);
       m.box(0,1.194,-.087,.601,.025,.377,cream);
       m.at(0,1.15,.182,0,1,()=>{
          m.cyl(0,0,0,.146,.161,gold,18,.147);
          m.cyl(0,.086,0,.123,.022,ivoryTone,18)
       },0,H);
       m.beam([0,1.15,.284],[-.074,1.176,.284],.009,slate,4);
       m.beam([0,1.15,.284],[.038,1.239,.284],.009,slate,4);
       for(let j of [-1,1])for(let i=-1;i<=1;i++){
          m.ball(.341*j,1.102,-.05+i*.149,.065,.115,.075,green,7,4)
       }
    }else{
       // Saw-tooth clerestories and an articulated observation dish.
       for(let j=-1;j<=1;j++){
          m.block(.229*j,1.108,-.129,.205,.132,.383,blue,.04,.371,-.079,.003);
          m.beam([.227*j-.078,1.174,-.324],[.227*j-.078,1.174,.078],.009,cool,5)
       }
       m.cyl(.103,1.136,.146,.09,.193,slate,8,.047);
       m.at(.103,1.257,.146,.519,1,()=>{
          m.cyl(0,0,0,.034,.061,cream,12,.158);
          m.cyl(0,.032,0,.147,.01,0x726798,12,.151);
          m.beam([0,0,0],[0,.135,0],.007,trim[id],5);
          m.ball(0,.127,0,.018,.018,.018,violet,6,3)
       },0,.73)
    }
 }
 const ivoryTone=shine(0xffebb7);
 function build(m,id,filled){
    base(m,id);facade(m,id,filled)
 }
 // One worker keeps the same name and coat at home, at work and
 // throughout the commute. The local seed still identifies a balcony.
 function person(c,n,i){
    const seed=8200+n*3+i;
    let home=seed;
    if(c.zones[n]>1){
       let cursor=i;
       for(const e of c.commutes||[]){
          if(e.b!==n)continue;
          if(cursor>=e.count){cursor-=e.count;continue}
          let previous=0;
          for(const r of c.commutes){if(r===e)break;if(r.a===e.a)previous+=r.count}
          home=8200+e.a*3+previous+cursor;break
       }
    }
    const name=['Tavi','Rook','Brick','Fia','Hazel','Pace','Lake','Reed','Aster','Mei','Noel'][home%11];
    const coat=[0xed4936,0xffbe49,0x267496,0x68cb80,0x347fc5,0x784586][home%6];
    return {id:(home-8200)%14,name,seed,home,coat,scale:.058,walk:0}
 }
 function residents(c,p,t,add,omit=-1){
    const id=c.zones?.[p.n];if(!id)return;
    const size=id===3?2:3;
    const used=id===1?3:c.filled[p.n];
    for(let i=0;i<used;i++){
       const dot=person(c,p.n,i);if(dot.home===omit)continue;
       const x=(i-(size-1)*.5)*.735/size;
       add(p.x+x,.634,p.z+.343,.13*sin(1.94*t+dot.seed),dot,0,0,p.n)
    }
 }
 function greeting(c,o){
    if(!c||o.seed<8200||o.seed>=8290)return '';
    const n=o.n,mode=c.zones?.[n];if(!mode)return '';
    let slot=o.seed-(8200+3*n);
    for(const e of c.commutes||[]){
       if(n!==e.a&&n!==e.b)continue;
       if(slot>=e.count){slot-=e.count;continue}
       const at=Sky.rules.spots[n===e.a?e.b:e.a].name;
       if(e.line>=0)return 'I take '+(e.line?'Coral':'Jade')+' to '+at+'.';
       if(n===e.b)return 'I cycle here from '+at+'.';
       if(e.via>=0)return 'I cross '+Sky.rules.spots[e.via].name+' to reach '+at+'.';
       return 'My job is next door at '+at+'.'
    }
    return mode===1?'Is anyone nearby hiring?':'We have room for more.'
 }
 return {build,residents,greeting,names,person}
})();
