'use strict';
// Small stage costumes for the club and the UI. Color and costume keys
// follow the real residents so the same person is easy to find in town.
Sky.puppets=(()=>{
 const X=Sky.pixel,cast=Sky.dotModel.cast;
 const {D,K,N,B,ice,sky,river,navy,snow,cream,gold,honey,copper,rust,clay,coral,plum,mauve,pink,jade,mint,teal,forest,leaf,lemon}=X.palette;
 const hats=[14,8,5,3,0,12,10,7];
 const closet=['Bay watch','Cloud nine','Green thumb','Royal flush','Hot buns','High fidelity','Blueprint','Solar flare'];
 const colors=[
   [0xffbf38,0xef4834,0x1f7891,0x773943],[0xffbf38,0xe9f6ee,0xee4945,0x5e4543],
   [0xffbf38,0x49be80,0xfd7050,0x295368],[0xffbf38,0xa33877,0xffcf48,0x562753],
   [0xffbf38,0x4d98c6,0xf34e3d,0x973425],[0xffbf38,0x733ec7,0xff904f,0x543566],
   [0xffbf38,0x3fa7bd,0xff664c,0x344884],[0xffbf38,0x138586,0xffdb3e,0x344168]
 ];
 const color=(n,lit=0)=>{
    let a='#';
    for(const i of [16,8,0]){
       const c=(n>>i)&255,to=lit>0?255:i===16?22:i===8?14:53;
       a+=Math.round(c+(to-c)*Math.abs(lit)).toString(16).padStart(2,'0')
    }
    return a
 };
 function puppet(g,id,mode='idle',beat=0,outfit=0){
    const {oval:o,box:b,dot:d,line:l,poly:p}=g;
    const a=cast[id];
    const hat=id===14?hats[outfit]:id;
    const [fur,jacket,detail,shoe]=id===14?colors[outfit]:[a.plush,a.coat,a.trim,a.shoe];
    const main=color(fur),shade=color(fur,-.32),tint=color(fur,.29),shine=color(fur,.53),
       cloth=color(jacket),hem=color(jacket,-.45),light=color(jacket,.3),trim=color(detail);
    const walking=mode==='walk',joy=mode==='laugh',sing=mode==='sing',wave=mode==='wave',dance=mode==='dance',blink=mode==='blink',love=mode==='heart';
    const lift=(walking||dance)?(beat&1?1:0):joy?2-beat:0;
    const bear=(dance||walking)?beat===1?1:beat===3?-1:0:0;
    const up=beat%2===0,xx=23+bear,y=22-lift;
    for(let i of [-1,1]){
       const x=23+i*(5+lift),v=49-(i*bear>0?4:0);
       b(x-3,v-9,7,9,D);b(x-2,v-9,5,7,N);b(x-2,v-5,5,2,cream);
       o(x,v,5,3,D);o(x,v-1,4,2,color(shoe));b(x-3,v-2,3,1,color(shoe,.66));
       b(x-3,v+1,7,1,copper)
    }
    // A generous belly and pocket, and a tiny pair of useful hands.
    if(hat===14){
       b(29,30-lift,10,14,D);b(30,31-lift,8,11,copper);b(31,31-lift,7,4,honey);b(33,33-lift,2,4,cream)
    }
    o(xx,y+14,12,10,D);o(xx,y+14,11,9,hem);o(xx-1,y+13,10,9,cloth);
    o(xx-5,y+15,5,6,light);b(xx-9,y+19,16,1,hem);
    b(xx-2,y+10,2,12,hem);
    for(const v of [14,17,20])d(xx-2,y+v,cream);
    if([0,1,5].includes(hat)){
       const cl=hat===0?snow:hat===1?copper:forest;
       b(xx-7,y+13,11,9,cl);b(xx-8,y+19,14,4,cl);b(xx-5,y+16,7,1,hat===0?ice:trim);
       b(xx-5,y+17,1,2,hat===0?ice:trim)
    }else if([10,6,4].includes(hat)){
       p([[xx-9,y+9],[xx-2,y+18],[xx+6,y+9]],cream);b(xx-3,y+11,3,8,hat===6?navy:clay);d(xx-3,y+19,plum)
    }else if(hat===3){
       b(xx+5,y+9,4,12,cream);for(let j=0;j<3;j++)b(xx+6,y+11+j*4,2,1,plum)
    }else if(hat===9||hat===7){
       b(xx+2,y+14,5,4,navy);b(xx+3,y+15,3,1,mint);d(xx+3,y+16,gold)
    }else if(hat===14){
       l(xx+5,y+10,xx+10,y+19,rust,2);b(xx-7,y+15,3,2,snow)
    }
    for(let i of [-1,1]){
       const high=i===1&&wave||love||joy||dance&&i*(up?1:-1)>0;
       const x=high?xx+i*(18+(up?0:2)):xx+11*i;
       const v=high?y+(up?3:7):y+17+bear*i;
       l(xx+8*i,y+11,x-2,v-2,D,6);l(xx+8*i,y+11,x-1,v-1,cloth,4);
       o(x,v,4,4,D);o(x,v,3,3,main);o(x-1,v-1,2,2,tint);d(x-1,v-2,shine);
       if(high)b(x+i*2-1,v-3,2,2,shine)
    }
    if(hat===14||[2,8,11,13].includes(hat)){
       p([[xx-10,y+9],[xx+11,y+9],[xx,y+16]],trim,D);
       b(xx-5,y+12,9,1,id===14?mint:cream)
    }
    o(xx,y,16,12,D);o(xx,y,15,11,shade);o(xx-1,y-1,14,11,main);
    o(xx-4,y-1,11,9,tint);o(xx-8,y-3,6,5,shine);
    for(const i of [-1,1]){
       const e=xx-2+i*5,f=y+1;
       if(joy||dance||love||sing&&up){
          l(e-2,f+1,e,f-1,D);l(e,f-1,e+2,f+1,D);b(e-1,f,3,1,D)
       }else if(blink||(wave&&i>0&&up))b(e-2,f,5,2,D);
       else{
          o(e,f,2,3,D);b(e-1,f-3,3,7,D);d(e-1,f-2,snow);d(e+1,f+2,N)
       }
       const z=id===2||id===3||id===12?pink:coral;
       o(e+i*4,f+4,3,1,z);b(e+i*4-1,f+3,3,1,color(fur,.45))
    }
    if(sing||joy||wave||dance){
       b(xx-5,y+5,7,1,plum);b(xx-4,y+6,5,2,plum);b(xx-3,y+7,3,1,coral);d(xx-4,y+5,snow);d(xx-3,y+5,snow)
    }else{
       b(xx-4,y+6,5,1,plum);d(xx-5,y+5,D);d(xx+1,y+5,D)
    }
    function badge(x,v){
       o(x,v,2,2,rust);o(x,v,2,1,gold);b(x,v-2,1,4,cream);d(x,v,snow)
    }
    function visor(x,v,cl,edge){
       o(x,v-5,11,5,D);o(x,v-5,10,4,cl);b(x-10,v-4,21,4,edge);b(x-11,v-1,21,2,gold);
       b(x-13,v+1,22,2,D);b(x-10,v+2,14,2,navy);badge(x-1,v-4)
    }
    const t=y-7;
    switch(hat){
       case 0:
          b(xx-8,t-6,16,7,D);b(xx-7,t-7,14,7,cream);
          for(const i of [-1,0,1]){
             o(xx+i*6,t-8+Math.abs(i)*2,5,5,D);o(xx+i*6,t-8+Math.abs(i)*2,4,4,snow)
          }
          b(xx-7,t-7,14,5,snow);b(xx-7,t-1,14,2,trim);break;
       case 1:case 11:{
          if(hat===11){
             b(xx-8,t-11,17,11,D);b(xx-7,t-10,15,9,rust);b(xx-6,t-9,2,7,copper);b(xx-11,t-1,23,3,D);
             b(xx-10,t-1,21,1,copper)
          }else{
             o(xx,t-2,12,5,D);o(xx,t-3,11,4,navy);b(xx-8,t-4,15,1,B)
          }
          b(xx-10,t-3,21,2,copper);
          for(const i of [-1,1]){
             const x=xx+i*4;o(x,t-3,4,4,D);o(x,t-3,3,3,honey);o(x,t-3,2,2,river);b(x-1,t-4,2,1,snow)
          }
          break
       }
       case 2:
          p([[xx-7,t],[xx-5,t-10],[xx+5,t-10],[xx+8,t]],'#af215e',plum);
          b(xx-7,t,15,2,gold);badge(xx-1,t-4);l(xx,t-10,xx+9,t-8,gold);b(xx+9,t-8,2,7,gold);o(xx+10,t-1,2,3,honey);
          break;
       case 3:
          p([[xx-9,t+1],[xx-11,t-8],[xx-5,t-4],[xx,t-11],[xx+5,t-4],[xx+10,t-8],[xx+8,t+1]],gold,rust);
          for(const u of [-10,0,10])o(xx+u,t-(u?8:11),2,2,gold);
          b(xx-9,t,19,2,copper);b(xx-8,t,17,1,cream);o(xx,t-3,2,2,teal);d(xx-1,t-4,snow);
          break;
       case 4:case 8:visor(xx,t,hat===4?navy:snow,hat===4?B:clay);break;
       case 5:
          b(xx,t-10,2,7,forest);
          o(xx-4,t-10,5,3,jade);o(xx-5,t-11,4,2,leaf);l(xx-6,t-11,xx,t-8,forest);
          o(xx+5,t-11,5,3,leaf);o(xx+6,t-11,4,2,lemon);l(xx+7,t-11,xx,t-8,forest);break;
       case 6:
          o(xx-6,t-3,5,3,D);o(xx+1,t-4,5,3,D);b(xx-9,t-4,7,2,navy);b(xx-5,t-5,6,1,ice);l(xx-7,t-5,xx-9,t-3,snow);l(xx,t-5,xx-2,t-3,mint);
          l(xx-8,t-3,xx-11,t,navy,2);break;
       case 7:
          o(xx,t-2,10,6,rust);o(xx,t-2,9,6,gold);b(xx-2,t-9,4,9,honey);
          b(xx-13,t-1,26,4,copper);b(xx-13,t-1,26,2,gold);b(xx-8,t-4,2,3,cream);
          o(xx,t-3,2,2,navy);d(xx,t-3,cream);break;
       case 10:
          o(xx-4,t-3,9,4,D);o(xx-4,t-4,8,3,navy);l(xx-10,t-5,xx-4,t-6,river);b(xx-4,t-8,2,2,gold);badge(xx,t-3);break;
       case 12:
          for(let i=0;i<=47;i++){
             const a=i*Math.PI/47;b(xx+16*Math.cos(a)-1,y-14*Math.sin(a)-2,3,2,D)
          }
          for(const i of [-1,1]){
             o(xx+i*16,y+1,4,6,D);o(xx+i*16,y+1,3,5,navy);
             b(xx+i*17-1,y-2,3,7,clay);b(xx+i*17-1,y,2,3,gold)
          }
          break;
       case 13:
          o(xx+2,t-3,9,5,rust);o(xx+2,t-3,8,5,gold);o(xx+2,t-8,2,1,clay);badge(xx-3,t-3);b(xx-14,t,23,3,plum);b(xx-14,t,23,2,clay);break;
       case 14:
          o(xx+2,t-2,12,7,plum);o(xx+2,t-2,11,6,clay);
          for(let j=0;j<4;j++)l(xx-4+j*3,t-7,xx-9+j*5,t-2,j%2?coral:rust);
          b(xx-13,t-2,27,5,plum);b(xx-13,t-2,27,4,clay);b(xx-10,t-2,19,2,coral);
          b(xx+5,t-2,5,4,honey);d(xx+7,t,cream);
          o(xx+8,t-9,4,4,plum);o(xx+8,t-9,3,3,cream);o(xx+7,t-10,2,2,snow);break
    }
    if(hat===9||hat===11){
       const c=hat===11?copper:navy;
       for(const k of [-1,1]){
          const x=xx-2+5*k;
          for(let j=0;j<40;j++){
             const a=j*.157;d(x+4*Math.cos(a),y+1+4*Math.sin(a),c)
          }
          b(x-3,y-1,2,1,cream);l(x+4*k,y-1,xx+14*k,y-3,c)
       }
       b(xx-3,y,3,1,c)
    }
    g.trim(D,true)
 }
 function cel(id,mode='idle',beat=0,outfit=0){
    if(id!==14)outfit=0;
    // Wall clocks can have fractional seconds. Only cache the actual cels.
    const phase=mode==='dance'||mode==='walk'?(beat&3):mode==='idle'||mode==='blink'?0:(beat&1);
    const key=['player',id,mode,phase,outfit].join('/');
    return X.sprite(key,47,55,g=>puppet(g,id,mode,phase,outfit))
 }
 function draw(c,x,y,h,id,mode='idle',beat=0,outfit=0,flip=false){
    const a=cel(id,mode,beat,outfit),w=Math.round(h*47/55);
    c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
    X.image(c,a,-Math.round(w*.5),-h,w,h);c.restore()
 }
 function head(c,x,y,w,id,smile=false,outfit=0){
    const a=cel(id,smile?'wave':'idle',0,outfit),k=w/41;
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(a,3,0,41,38,x-20.5*k,y-19*k,w,38*k);
    c.restore()
 }
 return {cel,head,draw,hats,closet}
})();
