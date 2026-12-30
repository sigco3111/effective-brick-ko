'use strict';
// The ballroom at the end of the pier. All coordinates are on the same
// grid as the characters. The foreground rail sits in front of the actors.
Sky.boardwalk=(()=>{
 const X=Sky.pixel,{D,K,N,B,ice,sky,river,navy,snow,cream,gold,honey,copper,rust,clay,coral,plum,mauve,pink,jade,mint,teal,forest,leaf,lemon}=X.palette;
 const W=480,H=264,violet='#472f79',iris='#836fda',sea='#193e83',deep='#171844',blue='#3288d4',aqua='#6ff5fd',tide='#3169ad',
       cherry='#cd3158',rose='#ff6382',berry='#a53f63',wine='#692e53',butter='#fff189',blush='#ffb7aa',umber='#834052',pecan='#ac5651',
       maple='#d37450',peach='#ffae67',ink='#1b153a',dusk='#543561';
 function outside(g){
    const {box:b,line:l,dot:d,poly:p,oval:o,rand:r}=g;
    const ri=(a,z)=>a+Math.floor(r()*(z-a+1));
    const colors=['#141a50','#232a79','#34348e','#523ba4','#754eb3','#905cc5','#bd6ab2','#e983a2','#fa9790','#ffc083'];
    for(let i=0;i<10;i++){
       b(0,i*8,W,8,colors[i]);
       if(i>0)for(let x=1;x<W;x+=2)d(x,i*8-ri(1,2),colors[i])
    }
    for(let i=0;i<186;i++){
       const x=ri(0,W),y=ri(1,57);
       if(i%17===0){b(x-1,y,3,1,ice);b(x,y-1,1,3,ice);d(x,y,snow)}
       else d(x,y,i%3?'#d7a3eb':cream)
    }
    o(323,43,15,15,blush);o(323,43,14,14,butter);o(322,42,13,13,cream);
    o(319,46,2,2,blush);b(321,42,2,2,blush);b(326,34,4,2,blush);
    for(let j=0;j<26;j++){
       const x=ri(0,W-9),y=ri(40,67);
       for(let k=0;k<ri(2,6);k++)o(x+4*k,y,ri(4,8),ri(1,4),y<57?iris:berry);
       b(x-12,y+2,ri(13,45),1,y<57?mauve:blush);b(x-5,y+4,18,1,y<57?pink:peach)
    }
    for(let j=0;j<2;j++){
       for(let x=-4;x<480;){
          const u=ri(4,10),v=ri(1,16)+Math.round(13*Math.sin((x+50*j)*.046)),y=Math.min(78,77+j*4-v);
          const a=j?navy:violet;
          b(x,y,u,91-y,a);b(x+1,y-2,u-3,2,a);b(x+1,y-1,1,86-y,j?iris:berry);
          for(let i=x+2;i<x+u-1;i+=3)for(let z=y+2;z<87;z+=3){
             if(r()<.42)b(i,z,1,2,j?peach:blush)
          }
          if(r()<.21){b(x+2,y-8,1,7,a);d(x+2,y-9,rose)}
          x+=u+ri(-1,4)
       }
    }
    b(0,85,480,38,sea);b(0,86,480,1,peach);b(0,88,480,2,iris);
    for(let i=0;i<540;i++)b(ri(0,W),ri(89,115),ri(1,9),1,[tide,violet,iris,sky,teal][i%5]);
    for(let i=0;i<98;i++){
       let x=ri(305,337),v=ri(85,115);b(x,v,ri(1,13),1,ri(0,2)?peach:cream)
    }
    // Wick Light on the breakwater and the Ferris wheel by the station.
    p([[170,86],[173,54],[181,54],[185,86]],cream,deep);b(179,55,3,30,copper);
    b(173,61,9,6,cherry);b(172,75,12,6,clay);
    b(170,51,14,4,ink);b(171,44,12,7,deep);b(173,44,8,7,butter);b(177,44,1,7,rust);
    p([[168,44],[177,37],[186,44]],cherry,deep);b(176,34,1,5,deep);d(176,33,gold);
    b(166,84,26,3,deep);b(164,86,29,1,rose);
    const ring=(x,y,rad,col)=>{
       for(let q=0;q<160;q++){
          const a=q*.03927;d(x+rad*Math.sin(a),y+rad*Math.cos(a),col)
       }
    };
    for(const x of [40,409]){
       ring(x,58,23,violet);ring(x,58,21,pink);
       for(let k=0;k<14;k++){
          const a=k*Math.PI/7,u=x+22*Math.cos(a),v=58+22*Math.sin(a);
          l(x,58,u,v,navy);b(u-1,v-1,4,4,violet);b(u-1,v,3,2,k%2?gold:mint)
       }
       l(x,58,x-9,85,deep,2);l(x,58,x+10,85,deep,2);o(x,58,3,3,rose);d(x,58,cream)
    }
    for(let x=1;x<W;x+=16){
       b(x,100,3,19,deep);b(x,101,1,15,theme(x));b(x-1,99,5,2,plum);d(x,99,gold)
    }
    b(0,102,W,2,ink);b(0,102,W,1,coral);b(0,109,W,1,navy)
 }
 function theme(x){return x%3?berry:iris}
 function flooring(g){
    const {box:b,line:l,poly:p,dot:d,rand:r}=g;
    const ri=(a,z)=>a+Math.floor((z-a+1)*r());
    const boards=['#b55753','#aa4e52','#c15e55','#d07158','#bd5855','#c96955','#c76150'];
    b(0,115,W,152,ink);
    const y=[115,120,126,133,141,150,160,171,183,196,210,225,241,258,281];
    for(let i=0;i<y.length-1;i++){
       const v=y[i],height=y[i+1]-v-1;
       let u=-(i%3)*(29+i*3);
       while(u<W){
          const w=ri(69,98)+i*3;
          b(u,v,w-1,height,boards[ri(0,6)]);b(u+1,v,w-3,1,maple);b(u,y[i+1]-2,w-2,1,pecan);
          for(let j=0;j<height+1;j++){
             const xx=u+ri(1,w-16),yy=v+ri(1,height-2);
             b(xx,yy,ri(1,14),1,[pecan,umber,coral,maple][j%4])
          }
          for(let q of [u+3,u+w-4]){
             d(q,v+2,plum);d(q+1,v+2,peach);d(q,v+height-2,plum)
          }
          u+=w
       }
    }
    for(let i=0;i<1260;i++){
       const x=ri(0,479),y=ri(119,264);
       const a=Math.max(0,(Math.abs(x-240)-160)/68)+Math.max(0,(157-y)/43);
       if(r()<a)b(x,y,ri(2,14),1,ri(0,3)?umber:dusk)
    }
    // Dancing platform, inset in the planks. Back row is narrower.
    p([[185,142],[296,142],[340,220],[139,220]],wine,ink);
    p([[184,140],[296,140],[339,216],[140,216]],coral,plum);
    p([[185,141],[295,141],[337,214],[142,214]],deep,cream);
    b(142,216,196,2,ink);b(144,217,192,1,berry);
    for(let j=0;j<15;j++){b(147+13*j,217,6,2,j%2?cream:gold)}
 }
 function lights(c,t){
    const ramps=[['#1a2d65','#263877','#294885','#174483'],['#0a75ab','#1995ba','#35bdcf','#7df2f5'],
      ['#7f3769','#a24775','#df598b','#fd87a4'],['#4b348d','#6145a7','#7855ba','#b780ff'],['#cb6b47','#fda451','#ffcf76','#fff5a6']];
    const beat=Math.floor(t*2.035),flip=Math.floor(beat/4)%2;
    const y=[143,154,166,180,195,213];
    const pos=(i,j)=>Math.round(240+(i-4)*(13+(y[j]-143)*.146));
    for(let j=0;j<5;j++){
       for(let i=0;i<8;i++){
          const x=pos(i,j),end=pos(i+1,j)-1,z=pos(i,j+1),v=pos(i+1,j+1)-1;
          const d=Math.max(Math.abs(3.5-i),Math.abs(2-j))+.5;
          const n=flip?i+j+beat:beat+d;
          const p=ramps[(Math.round(n)%4===0?beat%4+1:(i+j)%2?0:3)];
          for(let k=0;k<3;k++){
             const a=Math.floor(y[j]+(y[j+1]-1-y[j])*k/3),b=Math.floor(y[j]+(y[j+1]-1-y[j])*(k+1)/3);
             const u=Math.round(x+(z-x)*k/2),w=Math.round(end+(v-end)*k/2);
             c.fillStyle=p[k===0?2:k===1?1:0];c.fillRect(u,a,w-u,b-a);
             if(k===0){c.fillStyle=p[3];c.fillRect(u+1,a,w-u-2,1)}
          }
       }
    }
 }
 function letters(g,name,x,y,pix,col,shade){
    const atlas={
       C:[15,24,16,16,16,24,15],L:[16,16,16,16,16,16,31],U:[17,17,17,17,17,17,14],
       B:[30,17,17,30,17,17,30],8:[14,17,17,14,17,17,14],A:[14,17,17,31,17,17,17],
       D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],R:[30,17,17,30,20,18,17],
       P:[30,17,17,30,16,16,16],Y:[17,17,10,4,4,4,4],S:[15,16,16,14,1,1,30],
       O:[14,17,17,17,17,17,14],F:[31,16,16,30,16,16,16],T:[31,4,4,4,4,4,4],H:[17,17,17,31,17,17,17],
       I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],K:[17,18,20,24,20,18,17],W:[17,17,17,21,21,21,10]
    };
    for(const [i,v] of [...name].entries()){
       const u=x+i*pix*6.5;
       atlas[v]?.forEach((n,j)=>{
          for(let f=0;f<5;f++)if(n&1<<4-f){
             g.box(u+f*pix,y+j*pix+pix,pix,pix,shade);g.box(u+f*pix,y+j*pix,pix,pix,col)
          }
       })
    }
 }
 function sign(g){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    for(const x of [202,274]){b(x,0,3,36,ink);b(x+1,0,1,36,berry)}
    for(const s of [-1,1]){
       const x=240+s*44;
       for(let i=0;i<3;i++){
          const y=27+i*6;
          p([[x,y],[x+s*(22-4*i),y],[x+s*(18-4*i),y+4],[x,y+4]],ink);
          l(x,y+1,x+s*(19-4*i),y+1,i%2?pink:aqua)
       }
    }
    b(196,21,88,31,ink);b(192,25,96,23,ink);
    b(197,22,86,28,cherry);b(194,26,92,19,cherry);
    b(198,24,84,24,rose);b(195,27,90,17,pink);
    b(199,25,82,22,deep);b(196,28,88,15,deep);
    b(201,24,58,1,cream);b(213,47,58,1,gold);
    letters(g,'CLUB',201,28,2,aqua,river);letters(g,'88',256,28,2,butter,cherry);
    for(const x of [198,281]){o(x,36,2,2,honey);d(x,36,cream)}
    b(211,51,57,5,ink);b(213,51,53,2,teal);b(221,51,28,1,cream)
 }
 function roof(g){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    b(0,0,W,8,deep);b(0,6,W,3,wine);b(0,8,W,1,coral);
    for(const x of [5,145,332,471]){
       b(x-2,0,13,129,ink);b(x,1,9,115,umber);b(x+1,5,3,107,pecan);
       b(x+2,6,1,103,maple);
       for(const v of [18,97,109]){
          b(x-3,v,15,7,deep);b(x-1,v+1,12,4,navy);b(x-2,v,12,1,coral);d(x+2,v+3,gold)
       }
       for(const s of [-1,1]){l(x+3,36,x+28*s,6,ink,6);l(x+4,36,x+29*s,7,umber,3)}
    }
    for(let j=0;j<6;j++){
       let u=80*j;
       for(let x=0;x<80;x++){
          const y=10+16*Math.sin(Math.PI*x/80);
          b(x+u,y,1,2,deep);
          if(x%10===4){
             const col=[coral,gold,aqua,pink][(x-4)/10%4];
             b(x+u,y,1,6,ink);o(x+u,y+5,2,3,wine);o(x+u,y+5,2,2,col);b(x+u-1,y+4,2,2,cream)
          }
       }
    }
    sign(g)
 }
 function roundPanel(g,x,y,w,h,fill,edge){
    g.box(x+2,y,w-4,h,edge);g.box(x,y+2,w,h-4,edge);g.box(x+2,y+2,w-4,h-4,fill)
 }
 function arcade(g){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    o(83,134,77,12,wine);b(22,61,117,71,ink);
    b(19,73,120,53,deep);b(22,76,116,38,violet);
    b(23,81,109,38,navy);b(26,53,106,10,ink);
    roundPanel(g,41,43,74,21,plum,ink);b(44,45,68,2,coral);b(48,46,39,1,cream);
    letters(g,'PLAY',53,50,1,cream,cherry);letters(g,'HERE',82,50,1,cream,cherry);
    for(const x of [46,108]){b(x,51,3,3,butter);d(x+1,52,snow)}
    b(18,60,122,7,ink);b(20,61,118,4,cherry);
    for(let x=20;x<139;x+=5)o(x,63,1,1,x%2?cream:gold);
    for(let i=0;i<4;i++){
       const x=21+i*29,y=69+i%2*4;
       const a=[cherry,sky,iris,honey][i],z=[plum,navy,violet,pecan][i];
       b(x,y,27,66,ink);b(x+1,y+1,25,62,z);b(x+2,y+2,22,60,a);
       b(x+2,y+7,23,28,ink);p([[x+3,y+8],[x+23,y+8],[x+21,y+29],[x+4,y+29]],navy);
       b(x+5,y+10,16,15,deep);b(x+4,y+12,18,11,sea);b(x+6,y+11,14,1,tide);
       if(i===0){o(x+13,y+17,5,5,berry);o(x+13,y+17,4,4,gold);o(x+13,y+17,3,3,plum);o(x+13,y+17,2,2,rose);d(x+13,y+17,butter)}
       if(i===1){for(let u=0;u<3;u++){b(x+7+5*u,y+13,3,3,mint);b(x+7+5*u,y+19,3,3,gold);b(x+8+5*u,y+13,1,8,teal)}}
       if(i===2){p([[x+11,y+12],[x+5,y+20],[x+19,y+20]],cream);b(x+11,y+12,1,9,plum);b(x+5,y+21,17,2,teal)}
       if(i===3){b(x+6,y+13,15,10,ink);b(x+8,y+15,10,6,pink);p([[x+11,y+15],[x+11,y+20],[x+15,y+18]],cream)}
       b(x+1,y-1,25,8,ink);b(x+2,y,23,5,a);b(x+5,y+1,15,3,cream);b(x+7,y+2,11,1,a);
       b(x+1,y+30,25,7,deep);b(x+1,y+30,25,4,ice);b(x+1,y+34,25,1,cream);
       b(x+7,y+27,2,6,plum);o(x+8,y+27,2,2,clay);d(x+7,y+26,snow);
       for(const u of [15,19])b(x+u,y+31,3,2,clay);
       b(x+4,y+38,19,19,z);b(x+6,y+41,7,8,ink);b(x+7,y+42,3,4,gold);d(x+8,y+44,cherry);
       p([[x+6,y+54],[x+21,y+43],[x+21,y+48],[x+11,y+54]],a);
       b(x+3,y+57,21,3,deep);b(x+2,y+61,23,1,cream)
    }
 }
 function jukebox(g){
    const {box:b,line:l,oval:o,dot:d}=g;
    o(240,132,63,11,wine);b(181,128,119,6,ink);b(185,126,113,4,iris);
    for(const x of [186,269]){
       roundPanel(g,x,86,25,46,navy,ink);b(x+3,86,18,1,coral);
       for(const [v,h] of [[97,6],[117,10]]){
          o(x+12,v,h,h,deep);o(x+12,v-1,h-1,h-1,mauve);o(x+12,v-1,h-2,h-2,violet);
          o(x+12,v-1,h-3,h-3,ink);o(x+12,v-1,h*.4,h*.4,berry);o(x+11,v-2,h*.23,h*.24,rose);
          d(x+9,v-4,snow)
       }
       b(x+4,129,17,1,aqua)
    }
    o(240,94,27,27,ink);b(213,94,55,40,ink);
    for(const [w,col] of [[25,maple],[24,gold],[23,cream],[22,cherry],[19,plum],[18,pink],[17,cream],[16,violet],[14,deep]]){
       o(240,94,w,w,col);b(240-w,94,w*2+1,37,col)
    }
    for(let j=0;j<16;j++){
       const a=(j+.5)*Math.PI/16;d(240+20*Math.cos(a),94-20*Math.sin(a),butter)
    }
    o(240,94,10,10,tide);o(240,94,9,9,sea);o(240,94,7,7,ink);o(240,94,3,3,cherry);d(240,94,cream);
    for(let j=0;j<2;j++){
       const x=j?254:214;
       b(x+3,95,8,32,violet);b(x+4,96,6,29,teal);b(x+5,96,4,27,aqua);b(x+6,97,1,24,cream);
       b(x+2,99,10,3,gold);b(x+2,121,10,3,honey)
    }
    roundPanel(g,225,99,31,32,rust,ink);b(228,101,25,7,cream);
    for(let i=0;i<6;i++){b(229+i*4,102,3,3,i%2?clay:sky);d(230+i*4,106,navy)}
    b(229,110,23,17,deep);b(229,109,23,2,peach);
    for(let x=230;x<251;x+=4)l(x,112,x,126,gold);
    b(226,115,29,3,clay);b(227,115,27,1,peach);
    b(211,127,58,9,ink);b(212,128,56,5,cherry);b(215,128,50,2,honey);
    b(219,129,42,1,cream)
 }
 function snack(g){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    o(355,139,60,12,wine);b(310,58,94,76,ink);b(312,60,90,73,pecan);b(315,66,84,47,plum);
    for(let j=0;j<2;j++){
       const y=85+14*j;b(315,y,84,4,deep);b(315,y,84,1,peach);
       for(let k=0;k<9;k++){
          const x=318+k*9,cl=[honey,mint,pink,sky,coral][(j*4+k)%5];
          b(x,y-8,5,8,wine);b(x+1,y-7,4,6,cl);b(x+2,y-10,2,4,cl);b(x+1,y-5,3,2,cream);b(x+1,y-10,4,1,ink)
       }
    }
    // Striped canopy with matching scallops.
    p([[298,72],[311,51],[401,51],[414,72]],ink,ink);
    b(310,49,93,4,ink);
    for(let i=0;i<11;i++){
       const a=312+8*i,x=301+10*i,cl=i%2?cream:cherry;
       p([[a,52],[a+8,52],[x+10,70],[x,70]],cl);
       l(a,53,a+7,53,i%2?snow:coral);l(x,68,x+9,68,i%2?peach:clay);
       b(x,70,10,3,i%2?peach:plum);o(x+5,73,5,4,ink);o(x+5,72,4,4,i%2?peach:cherry);b(x+3,71,4,2,cl)
    }
    roundPanel(g,328,49,57,18,plum,ink);b(331,50,50,1,coral);letters(g,'SHAKES',338.5,54,1,cream,cherry);
    for(const x of [333,378]){
       p([[x,53],[x+6,53],[x+5,61],[x+2,61]],cream);b(x+1,56,5,2,rose);l(x+4,55,x+7,50,aqua)
    }
    b(312,106,93,33,deep);b(314,107,88,29,clay);
    for(let x=315;x<401;x+=6){b(x,108,3,28,cherry);b(x,114,2,18,maple)}
    b(309,104,99,10,ink);b(310,105,97,6,peach);b(311,105,96,2,cream);
    b(314,133,88,5,wine);b(315,133,86,2,honey);b(314,118,88,2,aqua);b(314,119,88,1,navy);
    roundPanel(g,342,114,33,19,cream,plum);
    for(let q=0;q<3;q++)o(351+q*7,124,4,4,[rose,teal,gold][q]);
    b(346,125,24,2,cherry);
    for(const x of [320,387]){
       b(x,97,7,8,snow);b(x+1,97,4,7,rose);b(x,99,7,2,cream);l(x+4,97,x+8,90,aqua);
       o(x+2,96,3,2,pink);d(x+1,94,cherry)
    }
    for(let i=0;i<3;i++){
       const x=326+i*30;o(x,148,9,3,plum);o(x,146,8,2,deep);b(x-2,134,5,12,navy);b(x-1,133,2,14,ice);
       o(x,133,10,5,ink);o(x,132,9,4,rust);o(x,130,8,3,rose);b(x-5,129,7,1,blush)
    }
 }
 function wardrobe(g){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    o(445,141,30,6,wine);
    roundPanel(g,418,61,52,79,maple,ink);b(420,62,48,4,gold);b(423,62,40,2,cream);
    for(let x of [420,462]){
       b(x,65,6,72,pecan);b(x+1,65,1,72,honey)
    }
    b(425,67,37,68,deep);b(426,69,34,3,peach);b(427,71,31,2,honey);
    for(let x=430;x<459;x+=7){
       l(x+3,71,x+3,80,ice);o(x+3,81,4,2,ice);
       const a=[rose,teal,honey,sky,iris][(x-430)/7];
       p([[x,81],[x+6,81],[x+8,114],[x-2,114]],a,plum);b(x+2,82,2,27,cream)
    }
    b(424,116,37,18,pecan);b(425,118,35,13,umber);
    for(let i=0;i<3;i++){b(428+i*10,124,8,6,ink);b(429+i*10,123,6,4,[clay,mint,peach][i])}
    b(416,133,56,8,ink);b(418,134,52,4,maple);b(419,134,50,1,peach);
    o(444,59,15,15,ink);o(444,59,13,13,teal);o(444,59,11,11,deep);
    l(438,56,442,52,gold,2);l(442,52,447,53,gold,2);l(448,54,443,59,gold,2);
    l(443,58,436,64,gold,2);l(443,58,451,64,gold,2);b(436,64,17,2,butter)
 }
 function palm(g,x,y,s=1){
    const {box:b,line:l,oval:o,poly:p,dot:d}=g;
    const a=x+7*s,v=y-47;
    l(x-3,y-8,a-3,v,ink,6);l(x-2,y-8,a-2,v,pecan,4);l(x-2,y-8,a-2,v,peach);
    for(let n=0;n<7;n++)b(x+n*s-2,y-12-n*5,4,1,umber);
    for(let j=-2;j<4;j++){
       const i=j<=0?-1:1,k=j<=0?-j:j-1,w=(15+5*k)*i;
       const f=[[a,v],[a+w*.42,v-19+k*7],[a+w*.78,v-21+k*12],[a+w,v-12+k*16],[a+w*.82,v-10+k*11],[a+w*.59,v-8+k*9]];
       p(f,forest,deep);l(a,v,a+w*.42,v-16+k*7,jade,2);l(a+w*.42,v-16+k*7,a+w*.72,v-18+k*12,leaf);
       b(a+w*.34,v-9+k*7,3,5,teal)
    }
    p([[x-11,y-17],[x+11,y-17],[x+8,y],[x-8,y]],plum,ink);
    b(x-8,y-17,11,14,pecan);b(x-12,y-20,24,6,ink);b(x-11,y-19,22,3,clay);b(x-9,y-18,13,1,peach);
    b(x-8,y-8,17,2,honey)
 }
 function foreground(g){
    const {box:b,oval:o}=g;
    palm(g,18,203,1);palm(g,462,202,-1);
    for(const u of [-2,343]){
       b(u,248,139,16,deep);b(u,247,139,3,berry);
       for(let j=0;j<6;j++){
          const x=u+j*25+5;
          b(x,232,11,32,ink);b(x+2,233,7,31,wine);b(x+2,233,1,31,coral);
          b(x-2,229,15,7,ink);b(x,229,12,5,berry);b(x,229,12,1,peach);
          if(j===1||j===4){
             b(x-2,204,16,24,ink);b(x,206,12,19,coral);b(x+1,206,9,17,gold);b(x+2,207,7,14,cream);
             b(x-4,203,20,5,ink);b(x,199,12,4,deep);b(x+4,196,4,4,sky);
             b(x-1,219,13,2,ink);b(x+4,205,2,18,copper)
          }
       }
       b(u,236,139,7,ink);b(u,236,139,3,maple);b(u,236,139,1,peach)
    }
 }
 function base(){
    return X.sprite('club-base',W,H,g=>{
       outside(g);flooring(g);roof(g);arcade(g);jukebox(g);snack(g);wardrobe(g)
    },888902)
 }
 function stage(c,t){
    X.image(c,base(),0,0,W,H);lights(c,t);
    for(let j=0;j<51;j++){
       const x=(j*47+17)%480,y=3+j*27%48;
       if(y>18&&(x>180&&x<303||x>139&&x<155||x>329&&x<347))continue;
       c.fillStyle=(j+Math.floor(t*3))%9===0?snow:'#ffffff33';c.fillRect(x,y,1,1)
    }
    const beat=Math.floor(t*4.08);
    for(let i=0;i<12;i++){
       c.fillStyle=(i+beat)%3?gold:snow;
       c.fillRect(18+i*10,62,2,2)
    }
    for(let i=0;i<9;i++){
       const v=4+Math.round(3*Math.sin(t*6+i*2.1));
       c.fillStyle=i%2?mint:pink;c.fillRect(228+3*i,110-v,2,v)
    }
    for(let i=0;i<3;i++){
       const f=(t*.431+i/3)%1,x=202+Math.round(66*f),y=82-Math.round(18*Math.sin(f*3.142));
       c.fillStyle=f<.333?aqua:f<.67?cream:pink;c.fillRect(x,y,3,2);c.fillRect(x+2,y-5,1,6);c.fillRect(x+3,y-5,2,2)
    }
 }
 function rails(c){X.image(c,X.sprite('club-front',W,H,foreground),0,0,W,H)}
 return {W,H,stage,rails,base,letters}
})();
