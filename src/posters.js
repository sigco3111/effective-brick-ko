'use strict';
// Travel paintings for the city cards, drawn by hand on a 192 x 124 grid.
// A tiny paint kit keeps the scenery consistent across the three eras.
// The hills, windows, glints and birds are seeded separately per plate.
Sky.posters=(()=>{
 const X=Sky.pixel,W=192,H=124;
 const dark='#1b213a',deep='#1c3552',ink='#264363',navy='#244572',sea='#39669a',
    lake='#579ec5',mist='#89c5d7',glass='#c9f3e5',blue='#2687b8',white='#fff9dc',gold='#ffcb59',
    sunlight='#fff6a6',peach='#ffa561',copper='#bd633b',papaya='#f57d47',plum='#603650',clay='#d54836',
    coral='#ff865f',cream='#ffe09c',stone='#f3c488',tea='#c18761',sand='#da9a59',
    teal='#257b89',mint='#8adde0',green='#235f63',grass='#2c8868',jade='#40af70',lime='#71bc56',
    leaf='#a6d856',lemon='#e0ef79',river='#2d64a4',ice='#b4dbeb',rose='#ef6875',ruby='#b73552',indigo='#57366d',orchid='#9968c4';
 const palettes=[
    ['#407bc6','#539ed6','#74c6e3','#a2deeb','#fdedbb','#fff8d9','#bbe2e4','#7ab4c2','#55969d'],
    ['#e1645f','#fa806a','#ff9b66','#ffc377','#ffe794','#fff6ae','#ffc184','#c97470','#9e5873'],
    ['#284ead','#3079cb','#40a5d5','#83d6e3','#c0efdc','#fffdeb','#a9dfec','#7eacd0','#5b86b2'],
    ['#513c9e','#7b60cd','#a787da','#d398cc','#ffb998','#ffeaba','#e58dba','#a678ab','#735e9c'],
    ['#254481','#335ba3','#508ac5','#6bc7d8','#baffef','#fefec8','#a0e3e2','#77a6ce','#477eb1']
 ];
 function tools(g,id){
    const {dot:d,box:b,line:l,poly:p,oval:o,rand:r}=g;
    const ri=(x,y)=>x+Math.floor((y-x+1)*r());
    function shine(x,y,col=white,w=2){b(x-w,y,w*2+1,1,col);b(x,y-w,1,w*2+1,col);d(x,y,white)}
    function cloud(x,y,s=1,col=white,shade='#b8e2ed'){
       const count=ri(4,7);
       const list=Array.from({length:count},(_,i)=>{
          const k=Math.round((2+8*Math.sin((i+.16)/count*Math.PI))*(.52+r()*.67)*s);
          return [x+i*4*s,y,k]
       });
       for(const [a,v,k]of list)o(a,v,k+2,Math.max(1,Math.round(k*.63)),shade);
       b(x-5*s,y,4*count*s+10*s,1,shade);
       for(const [a,v,k]of list){
          const h=Math.max(1,Math.round(k*.64));
          o(a-1,v-2,k,h,col);
          if(k>=5)b(a-2,y,5,1,shade)
       }
       b(x-4*s,y+1,Math.round((count*4+5)*s),2,shade);b(x-9*s,y-1,8*s,1,col);
       b(x+count*4*s+3,y,6*s,1,col);b(x-13*s,y+3,6*s,1,shade)
    }
    function sky(k,h=77,sx=135,sy=44,clouds=9){
       const q=palettes[k];
       b(0,0,W,H,q[4]);
       const levels=[0,.187,.419,.626,.86,1];
       for(let i=0;i<4;i++){
          const a=Math.floor(h*levels[i]),z=Math.floor(h*levels[i+1]);
          b(0,a,W,z-a,q[i]);
          for(let x=0;x<W;x++){
             const u=ri(0,15);
             if(x%2===0)d(x,z-2,q[i+1]);
             if(u<4)d(x,z-3,q[i+1]);if(u<2)d(x,z-5,q[i+1]);
             if(x%2===0&&u<13)d(x,z-1,q[i+1])
          }
       }
       if(k>2){
          for(let i=0;i<76;i++){
             const x=ri(0,191),y=ri(0,h*.48);
             if(i%13===2)shine(x,y,q[6],1);else d(x,y,q[6])
          }
       }
       if(sx>0){
          const a=k===1?16:11;
          o(sx,sy,a+2,a+2,q[4]);o(sx,sy,a,a,q[5]);o(sx-1,sy-1,a-1,a-1,white)
       }
       for(let j=0;j<clouds;j++){
          const x=ri(-10,170),y=ri(17,Math.round(h*.782));
          if(Math.abs(x-sx)<22&&Math.abs(y-sy)<15)continue;
          cloud(x,y,(.58+r()*.76)*Math.max(.44,y/36),q[5],q[6])
       }
       for(let i=0;i<24;i++){
          const x=ri(0,188),y=ri(h-23,h-6);
          b(x,y,ri(5,21),1,i%2?q[5]:q[6])
       }
    }
    function ridge(k,base,amp,period=15,col=null){
       const q=palettes[k],m=col||q[7],c=ri(2,14);
       for(let x=0;x<W;x++){
          const y=Math.round(base-amp*(.54+.24*Math.sin(x/period+c)+.17*Math.sin(x*.303+c)+r()*.13));
          b(x,y,1,H-y,m);if(r()<.44)b(x,y,1,ri(1,3),q[6])
       }
    }
    function skyline(k,y,amp=28){
       const q=palettes[k];
       for(let x=-5;x<W;){
          const n=ri(3,10),h=ri(3,amp),col=r()<.5?q[7]:q[8];
          b(x,y-h,n,h,col);b(x-1,y-h,2,h,q[6]);b(x-1,y-h,n,1,q[6]);
          if(n>5){b(x+1,y-h-2,n-4,2,col);b(x+1,y-h-5,1,4,col)}
          if(r()<.5)for(let i=y-h+2;i<y;i+=3)b(x+1,i,n-3,1,q[7]);
          x+=n+ri(-1,1)
       }
    }
    function gull(x,y,col=ink,s=1){
       l(x-3*s,y-s,x-1*s,y-s,col);
       l(x-s,y-s,x,y,col);l(x,y,x+2*s,y-s*2,col);b(x+s*2,y-s*2,2,1,col)
    }
    function flock(x,y,col=ink){
       gull(x,y,col);gull(x+10,y-5,col);gull(x+16,y+2,col)
    }
    function water(y=92,k=0,sx=135){
       const q=palettes[k],dusk=k===1||k===3;
       b(0,y,W,H-y,dusk?'#8c6794':'#297db0');
       b(0,y,W,7,dusk?'#df8d96':lake);b(0,y+1,W,2,q[6]);
       for(let i=0;i<272;i++){
          const x=ri(0,W),v=ri(y,H),w=ri(1,11);
          b(x,v,w,1,r()<.56?dusk?q[7]:lake:dusk?q[8]:sea)
       }
       for(let i=0;i<64;i++){
          const v=ri(y,H),f=.56+(v-y)/22;
          b(sx+ri(-10,7)*f,v,ri(1,11),1,r()<.5?q[5]:q[4])
       }
       for(let i=0;i<35;i++)b(ri(0,185),ri(y,H),ri(1,6),1,q[6])
    }
    function boat(x,y,k=1,cloth=white){
       l(x,y-16*k,x,y,deep);p([[x-2,y-14*k],[x-2,y-2],[x-9*k,y-2]],cloth);
       p([[x+1,y-12*k],[x+6*k,y-3],[x+1,y-3]],cloth===white?stone:cream);
       b(x-9*k,y,17*k,2,deep);b(x-7*k,y+2,11*k,1,plum);b(x,y-16*k,4,1,clay);
       b(x-9*k,y+4,13*k,1,mist)
    }
    function shrub(x,y,radius=8,c=[deep,green,grass,lime,leaf],sun=1){
       const n=Math.ceil(radius);
       const circles=Array.from({length:Math.max(5,n*1.33)},()=>[ri(-n,n),ri(-n*.61,n*.23),ri(Math.max(1,n*.24),Math.max(2,n*.61))]);
       for(let [a,h,w] of circles)o(x+a,y+h,w+1,w,c[0]);
       for(let [a,h,w] of circles){
          const tone=h< -n*.3?3:h<0?2:1;
          o(x+a,y+h-1,w,w,c[tone]);o(x+a-sun,y+h-1-w*.37,w*.71,w*.5,c[tone+1]);
          if(r()<.56)b(x+a-1,y+h-w,ri(1,3),1,c[4])
       }
       for(let i=0;i<n*4;i++){
          const tx=x+ri(-n,n),ty=y+ri(-n*.78,n*.12);
          b(tx,ty,ri(1,3),1,r()<.56?c[4]:c[2])
       }
    }
    function tree(x,y,h=28,c){
       const k=Math.max(1,Math.floor(h*.085));
       b(x,y-h,k+2,h,dark);b(x+1,y-h,k,h,tea);b(x+1,y-h,1,h,stone);
       l(x+1,y-h*.37,x-h*.26,y-h*.76,plum,2);l(x+2,y-h*.45,x+h*.31,y-h*.73,dark,2);
       shrub(x,y-h*.84,h*.293,c)
    }
    function pine(x,y,h=26,sh=deep,g=green){
       b(x,y-h,2,h,sh);
       for(let a=0;a<3;a++){
          const w=Math.round(h*(.14+.04*a)),v=y-h*.48+a*h*.189,t=y-h+a*h*.186;
          p([[x,t],[x+w,v],[x,v-1],[x-w,v]],sh);p([[x,t],[x-1,v-4],[x-w,v]],g);
          if(w>3)b(x-w+1,v-1,2,1,leaf)
       }
    }
    function masonry(x,y,w,h,main=stone,side=tea){
       b(x,y,w,h,main);
       for(let i=0;i<h*w/26;i++)b(x+ri(0,w-4),y+ri(1,h-2),ri(1,3),1,r()>.82?cream:side)
    }
    function windows(x,y,n,m,w=3,h=5,dx=5,dy=8,shade=deep,reflect=mist){
       for(let j=0;j<m;j++)for(let i=0;i<n;i++){
          const xx=x+i*dx,yy=y+j*dy,lit=r()<.146;
          b(xx,yy,w,h,shade);
          if(h>1)b(xx,yy+1,Math.max(w-1,1),Math.max(h-2,1),lit?gold:reflect);
          if(lit)d(xx,yy+1,white)
       }
    }
    function arch(x,y,w,h,col=ink,frame=cream){
       const v=y-h+w-1;
       o(x,v,w,w,frame);b(x-w,v,2*w+1,y-v+1,frame);
       o(x,v,w-1,w-1,col);b(x-w+1,v,w*2-1,y-v+1,col)
    }
    function roof(x,y,w,h,col=clay,light=papaya,shade=plum){
       p([[x-2,y],[x+w*.49,y-h],[x+w+2,y]],col,dark);
       l(x-2,y-1,x+w*.49,y-h-1,light);b(x-2,y,w+5,2,shade);
       for(let j=1;j<=Math.floor(h*.9);j+=3){
          const a=Math.floor((w/2+1)*j/h);
          b(x+a,y-j,w-a*2+1,1,j%2?light:shade)
       }
    }
    function house(x,y,w,h,k,wall=stone,roofCol=clay){
       const v=y-h,f=Math.ceil(w*.268);
       b(x,v,w,h,deep);masonry(x+1,v+1,w-f,h-1,wall);b(x+w-f,v,f-1,h,tea);
       b(x,v+1,w,2,plum);b(x+1,v+h*.54,w-1,1,copper);
       const count=Math.floor((w-f)/5);
       if(count>0)windows(x+2,v+4,count,Math.max(1,Math.floor((h-3)/7)),2,4,5,7,plum,k===3?gold:lake);
       b(x+w-5,v-6,3,7,plum);
       roof(x-1,v,w+1,k===3?7:Math.max(5,w*.42),roofCol,roofCol===clay?coral:lake);
       if(h>11)b(x+2,y-7,4,7,plum)
    }
    function rail(y,col=dark){
       for(let x=3;x<W;x+=16){b(x,y,2,H-y,col);b(x-1,y,4,3,col);d(x-1,y,ice)}
       b(0,y+2,W,2,col);b(0,y+2,W,1,sea);b(0,y+7,W,1,col)
    }
    function light(x,y,h,col=dark){
       b(x,y-h,2,h,col);b(x-1,y-5,4,5,col);b(x-2,y-h-7,6,8,col);
       b(x-1,y-h-6,4,4,gold);b(x-1,y-h-6,2,3,sunlight);b(x-3,y-h-7,8,2,col);b(x,y-h-10,2,3,col)
    }
    function pennants(x,y,xx,yy){
       const per=(xx-x)/10;
       let u=x,v=y;
       for(let n=1;n<=10;n++){
          const a=x+per*n,z=y+(yy-y)*n/10+8*Math.sin(n*Math.PI/10);
          l(u,v,a,z,deep);
          p([[u+1,v+1],[a-1,z+1],[u+per/2,(v+z)*.5+6]],[gold,clay,teal,cream][n%4]);
          u=a;v=z
       }
    }
    return {id,d,b,l,p,o,r,ri,shine,cloud,sky,ridge,skyline,gull,flock,water,boat,shrub,tree,pine,masonry,windows,arch,roof,house,rail,light,pennants}
 }
 function finance(t){
    const {b,l,p,o,d,sky,skyline,flock,windows,tree,shrub,ri,light,shine}=t;
    sky(2,86,155,42,15);
    skyline(2,98,41);
    flock(27,35,deep);flock(135,25,white);
    b(0,100,192,24,deep);
    function skyblock(x,base,w,h,k){
       const y=base-h,c=Math.round(w*.56),u=x+c;
       const a=[sea,'#7e595b','#34579b'][k],glass=[blue,copper,river][k],
         facet=[mint,cream,'#89b2dc'][k],edge=[navy,plum,ink][k];
       b(x,y,w,h,edge);b(x+1,y+1,c-1,h-1,glass);b(u,y,w-c-1,h,a);
       b(x+1,y+1,c-1,2,facet);b(x,y,1,h,white);
       b(u,y,1,h,mist);b(u+1,y,w-c-1,2,edge);
       for(let i=0;i<Math.floor(h/5)-1;i++){
          const v=y+4+i*5;
          b(x+1,v,c-1,4,ri(0,8)?lake:blue);
          b(x+1,v,c-1,1,facet);b(u+1,v,w-c-1,3,edge);
          if(ri(0,4)===2)b(u+ri(1,w-c-2),v,1,2,gold)
       }
       for(let j=x+3;j<u;j+=4)b(j,y+2,1,h-2,a);
       for(let j=u+3;j<x+w-1;j+=4)b(j,y+2,1,h-2,a);
       b(x-1,y,w+2,1,edge);b(x,y,c,1,white);b(x+3,y-3,5,3,a);b(x+3,y-4,5,1,facet);
       l(x+5,y-10,x+5,y-5,edge);d(x+5,y-11,clay)
    }
    skyblock(2,108,18,46,0);skyblock(31,108,23,62,2);skyblock(55,107,15,41,1);
    skyblock(155,111,20,54,1);skyblock(126,110,26,48,0);
    skyblock(105,108,28,69,2);
    skyblock(133,108,14,28,0);
    // Cut-stone, gold finials and blue glass on the Exchange.
    const tower=(x,y,w,h)=>{
       const a=x+w,c=x+Math.floor(w*.64);
       b(x,y,w,h,dark);b(x+1,y,w-2,h,plum);b(x+1,y,c-x,h,stone);
       b(c,y,a-c-1,h,'#804e50');
       for(let k=x+2;k<c-1;k+=4){
          b(k,y+4,3,h-4,deep);b(k,y+5,2,h-6,skyTone(k));
          b(k-1,y+4,1,h-4,cream);
          for(let v=y+6;v<y+h-2;v+=5){
             b(k,v,3,1,ink);
             if(ri(0,4)===1)b(k,v+1,1,2,white)
          }
       }
       for(let k=c+2;k<a-2;k+=4){
          b(k,y+4,2,h-4,deep);b(k-1,y+4,1,h-4,tea);
          for(let v=y+6;v<y+h-2;v+=7)if(!ri(0,2))d(k,v,gold)
       }
       b(c,y,2,h,copper);b(c,y,1,h,gold);
       b(x-1,y,w+2,3,deep);b(x-1,y,w+1,1,cream);
       b(x,y+1,c-x,1,white);b(x,y+3,c-x,1,honey);b(c,y+2,a-c,1,copper);
       b(x,y,1,h,cream);b(x+1,y+3,1,h-3,white)
    };
    const skyTone=k=>k<81?lake:k<88?blue:sea;
    const honey='#fca34d';
    b(89,5,2,17,ink);b(89,7,1,10,cream);
    b(87,12,6,5,honey);b(88,10,4,4,white);
    p([[78,26],[90,12],[102,26]],teal,ink);
    l(80,24,89,14,mint,2);l(90,16,90,25,cream);l(92,17,99,25,deep,2);
    tower(77,24,25,61);
    for(const x of [77,84,95,100])b(x,22,2,4,cream);
    tower(71,38,38,53);
    tower(65,56,49,50);
    for(const x of [64,72,103,111]){
       b(x,52,3,8,copper);b(x,52,1,7,cream);b(x+1,48,1,5,gold);d(x+1,47,white)
    }
    tower(59,77,62,31);tower(123,87,21,21);
    // The clock is tiny enough to be read from the red line.
    o(88,66,11,11,dark);o(88,66,10,10,copper);o(88,65,10,10,gold);o(88,65,9,9,ink);
    o(88,65,7,7,white);
    for(let j=0;j<12;j++)d(88+6*Math.cos(j*Math.PI/6),65+6*Math.sin(j*Math.PI/6),copper);
    l(88,65,85,61,deep,2);l(89,65,93,63,deep);d(88,65,clay);
    shine(81,57,white);shine(78,24,sunlight);
    b(54,90,74,18,ink);b(54,89,73,3,sand);b(54,90,69,1,white);
    for(let i=0;i<11;i++){
       const x=57+i*6;b(x,92,3,15,tea);b(x,92,2,15,cream);b(x-1,92,5,1,white);
       if(i%3===0)b(x-1,94,4,9,clay)
    }
    function market(x,w){
       b(x,86,w,25,plum);b(x,84,w,2,cream);windows(x+2,89,Math.floor(w/5),2,3,4,5,6,deep,gold);
       for(let i=x;i<x+w;i+=4)b(i,99,4,5,(i-x)%8===0?coral:cream)
    }
    market(25,25);market(144,33);
    tree(21,108,33);tree(49,110,22);tree(134,109,21);tree(165,109,42);tree(186,111,56);
    b(0,108,192,3,tea);b(0,108,192,1,cream);b(0,111,192,13,ink);b(0,113,192,1,lake);
    for(let x=0;x<192;x+=19)b(x,117,10,1,cream);
    const cab=(x,y,col)=>{
       b(x,y,18,4,dark);b(x,y-1,18,3,col);b(x+4,y-4,9,4,col);
       b(x+5,y-3,3,2,river);b(x+9,y-3,3,2,deep);b(x+12,y-4,2,1,white);b(x,y,3,2,sunlight);
       b(x+2,y+2,3,3,dark);b(x+12,y+2,3,3,dark);d(x+3,y+3,ice);d(x+13,y+3,ice)
    };
    cab(117,110,gold);cab(59,117,clay);
    light(35,122,34);light(151,121,27);
    shrub(9,123,20);shrub(176,124,18);shrub(187,111,8);shrub(31,124,8)
 }
 function mill(t){
    const {b,l,p,d,o,cloud,r,ri,sky,ridge,flock,water,tree,pine,shrub,house,arch,masonry,shine}=t;
    sky(0,76,143,32,10);flock(123,19,ink);flock(18,39,teal);
    ridge(0,79,28);ridge(0,90,27,23,teal);
    b(0,79,192,27,lime);b(0,80,192,3,leaf);
    for(let i=0;i<24;i++){
       const u=ri(-2,192);pine(u,83,ri(6,17),green,grass)
    }
    for(let i=0;i<4;i++)house(128+i*14,85,ri(11,14),ri(6,15),0,cream);
    water(92,0,133);
    for(let i=0;i<3;i++){
       const x=90+i*28;b(x,87,29,9,deep);b(x+2,87,28,7,tea);
       for(let z=-10;z<=10;z++){
          const h=Math.round(5*Math.sqrt(1-z*z*.01));
          b(x+14+z,96-h,1,h,lake);b(x+14+z,94-h,1,2,plum)
       }
       b(x,88,29,1,cream)
    }
    for(let i=92;i<173;i+=5)b(i,85,1,4,plum);
    b(96,85,75,1,plum);
    b(0,90,120,7,green);b(0,89,118,5,lime);b(0,89,118,1,lemon);
    tree(20,92,40);tree(40,92,31);pine(27,92,51);
    house(29,92,23,22,0,cream);house(46,92,21,15,0,stone);
    // Eight tapered staves under a red shingle cap.
    p([[61,92],[68,40],[94,40],[102,92]],tea,deep);
    p([[62,91],[69,40],[84,40],[88,91]],cream);
    p([[62,90],[69,42],[73,42],[67,90]],white);
    for(let i=0;i<74;i++)b(ri(68,93),ri(48,91),ri(1,3),1,r()<.5?sand:stone);
    for(let i=0;i<2;i++){
       const v=53+i*14;b(64-i*2,v,33+i*4,2,copper);b(64-i*2,v-1,23,1,white);
       for(const x of [72,80,89]){
          b(x,v+3,4,7,plum);b(x,v+4,2,5,x===80?gold:lake);b(x-1,v+10,6,1,copper);d(x,v+3,white)
       }
    }
    arch(77,91,5,13,plum,copper);b(74,82,2,10,tea);d(79,87,gold);
    b(57,69,47,4,dark);b(56,69,48,2,tea);b(57,69,32,1,cream);
    for(let x=58;x<=103;x+=5){
       b(x,63,1,7,deep);b(x+1,63,1,6,sand);l(x,73,x+Math.sign(80-x)*4,78,plum)
    }
    b(57,63,47,1,plum);b(57,62,29,1,stone);
    p([[61,44],[66,33],[74,26],[81,24],[90,28],[96,34],[99,44]],clay,plum);
    p([[80,25],[87,30],[91,44],[98,44],[95,35],[89,29]],'#ad4140');
    for(let i=0;i<4;i++){const y=32+3*i;b(69-i*2,y,13+i*2,1,coral);b(85,y+1,7+i*2,1,plum)}
    b(61,44,39,3,plum);b(62,44,28,1,papaya);
    // Sails with visible battens, stretched at a slight angle.
    function pos(a,x,y){return [Math.round(79+Math.cos(a)*x-Math.sin(a)*y),Math.round(42+Math.sin(a)*x+Math.cos(a)*y)]}
    for(let j=0;j<4;j++){
       let a=.658+j*Math.PI/2;
       const f=(x,y)=>pos(a,x,y);
       p([f(12,-2),f(40,-2),f(39,7),f(12,4)],cream,plum);
       p([f(14,0),f(39,0),f(38,5),f(14,3)],white);
       for(let x=14;x<40;x+=4)l(...f(x,0),...f(x,x>23?6:4),sand);
       l(...f(1,0),...f(41,0),deep,2);l(...f(5,0),...f(41,0),stone)
    }
    o(79,42,5,5,plum);o(79,41,4,4,papaya);o(78,41,2,2,cream);d(78,41,dark);
    house(96,95,25,17,0,stone);
    tree(115,96,21);tree(175,95,36);tree(187,95,54);
    for(let i=0;i<5;i++)shrub(7+ri(0,57),96,ri(7,12));
    p([[0,92],[19,95],[59,99],[80,107],[95,123],[0,123]],grass);
    p([[0,97],[31,99],[67,108],[79,123],[0,123]],gold);
    for(let i=0;i<205;i++){
       const x=ri(-1,77),y=ri(101,126)+Math.round(x*.19);
       if(y>122)continue;
       l(x,y,x+1,y-4,r()<.33?tea:r()<.41?sunlight:sand);d(x+2,y-4,cream)
    }
    for(let i=0;i<5;i++){
       const x=13+i*17,y=99+i*3;
       b(x,y,4,14,plum);b(x+1,y,2,14,tea);b(x,y,3,1,white);if(i<4)l(x,y+6,x+17,y+9,copper,2)
    }
    for(const x of [191,173,166,149,182,10,0])shrub(x,ri(109,123),ri(8,17));
    for(let i=0;i<50;i++){const x=ri(148,191),y=ri(110,123);b(x,y,2,1,r()<.4?gold:white);d(x+1,y+1,coral)}
    shine(126,103,white);shine(96,117,sunlight,1)
 }
 function forge(t){
    const {b,l,p,o,d,sky,ridge,skyline,flock,windows,masonry,ri,arch,light,house,shrub,r,shine}=t;
    sky(3,82,141,34,6);skyline(3,88,29);flock(42,33,indigo);
    const shade='#572d52',bricks='#a04444',coal='#382642';
    function fume(x,y,seed){
       for(let k=0;k<2;k++)for(let i=0;i<13;i++){
          const a=x+i*3,v=y-i*1.38+2*Math.sin((i+seed)*.8);
          const s=ri(1,3)+i*.43;
          o(a,v-k*2,s,s*.84,k?'#dda0b5':'#a470ab');
          if(k&&i%3===0)b(a-1,v-3,3,1,'#ffe5bf')
       }
    }
    function stack(x,y,w){
       fume(x+1,y-2,x);
       p([[x-w-3,90],[x-w,y],[x+w,y],[x+w+3,90]],shade,coal);
       b(x-w+1,y+1,w+1,86-y,bricks);b(x-w,y+1,2,86-y,papaya);
       for(let i=y+4;i<85;i+=4){b(x-ri(1,w),i,3,1,copper);b(x+1,i+2,ri(2,w),1,bricks)}
       for(let i=y;i<85;i+=14){
          b(x-w-2,i,w*2+5,3,deep);b(x-w-1,i,w+3,1,sand);b(x+w,i,1,2,copper)
       }
       b(x-w-2,y-1,2*w+5,2,coal);b(x-w,y-2,2*w+1,1,coral)
    }
    stack(25,43,4);stack(113,27,5);stack(94,16,6);stack(78,29,4);
    house(135,91,27,24,3,tea);stack(169,52,3);
    function hall(x,y,w,h){
       b(x,y,w,h,coal);masonry(x+1,y+1,w-2,h-1,bricks,shade);
       const v=y-w*.44,a=x+w*.5;
       p([[x-4,y],[a,v],[x+w+4,y]],shade,dark);
       for(let i=0;i<4;i++)b(x+4+6*i,y-i*4,w-i*10-4,1,bricks);
       l(x-3,y,a,v,papaya,2);l(a,v,x+w+2,y,coal,3);
       b(x-2,y,w+5,3,dark);b(x-1,y+1,w,1,coral);
       for(let i=x+5;i<x+w-4;i+=7){b(i,y+6,5,h-10,coal);b(i+1,y+7,3,h-14,clay);b(i+1,y+10,3,h-18,peach);b(i-1,y+11,7,1,shade)}
       for(const u of [x,x+w-4]){b(u,y+3,4,h-3,coal);b(u+1,y+3,1,h-4,copper)}
       b(x-1,y+h-4,w+2,4,shade)
    }
    hall(-12,71,44,29);hall(27,59,39,38);hall(111,68,50,32);hall(158,77,41,23);
    b(0,96,192,28,coal);b(0,99,192,4,shade);
    for(let i=0;i<90;i++)b(ri(0,190),ri(102,123),ri(1,9),1,r()<.5?plum:bricks);
    // A round furnace door and an enormous gear above it.
    hall(53,63,66,42);
    for(let i=0;i<14;i++){
       const a=i*Math.PI/7;
       l(86+12*Math.cos(a),49+12*Math.sin(a),86+15*Math.cos(a),49+15*Math.sin(a),coal,4);
       d(86+15*Math.cos(a),49+15*Math.sin(a),gold)
    }
    o(87,50,14,14,coal);o(87,49,13,13,copper);o(87,49,12,12,sand);o(87,50,10,10,shade);o(87,50,8,8,dark);
    for(let i=0;i<6;i++){
       const a=i*Math.PI/3;l(86,49,86+9*Math.cos(a),49+9*Math.sin(a),copper,3)
    }
    o(87,50,4,4,gold);o(87,50,2,2,plum);shine(78,39);
    arch(87,104,22,39,coal,copper);arch(87,104,19,35,bricks,dark);
    arch(87,104,15,31,clay,papaya);arch(87,104,12,27,papaya,coral);
    for(let i=0;i<20;i++){
       const x=ri(76,97);p([[x-2,102],[x+ri(-3,3),ri(81,99)],[x+4,102]],i<14?gold:white)
    }
    for(let x=77;x<=98;x+=5){b(x,78,2,8,dark);d(x,86,sand)}
    b(74,102,25,2,cream);
    for(let i=0;i<73;i++){
       const x=ri(-14,12),y=ri(0,20);b(83+x+y*.61,104+y,ri(2,8),1,r()<.7?copper:coral);if(i%3)d(88+x,101+y,gold)
    }
    // Anvil, tongs and the wet cobbles at the shift change.
    p([[24,98],[60,98],[60,103],[52,104],[48,108],[49,115],[55,117],[55,122],[27,122],[27,117],[36,114],[37,108],[28,105],[22,101]],dark);
    b(23,98,37,2,papaya);b(36,116,14,1,tea);b(42,96,9,2,gold);
    l(29,86,45,97,dark,3);l(35,91,42,96,papaya);
    for(let i=0;i<23;i++){const x=ri(24,60),y=ri(76,95);d(x,y,i%2?peach:gold)}
    light(132,104,27,coal);light(16,108,32,coal);
    for(let j=0;j<4;j++){
       const x=131+16*j,y=j%2?108:114;
       b(x-7,y-10,15,20,coal);b(x-6,y-9,12,17,bricks);
       for(let u=x-6;u<x+5;u+=4)b(u,y-9,1,17,copper);
       for(let v=y-8;v<y+10;v+=7)b(x-7,v,15,2,dark);b(x-6,y-10,12,1,sand)
    }
    shrub(187,122,16,[dark,deep,plum,copper,coral]);shrub(3,120,16,[dark,plum,bricks,papaya,sand])
 }
 function bazaar(t){
    const {b,p,l,d,o,sky,ri,flock,arch,masonry,light,house,shrub,tree,skyline,pennants,shine}=t;
    sky(1,74,63,32,11);skyline(1,81,31);flock(125,22,plum);
    for(let x=-3;x<192;x+=17)house(x,88,17,ri(16,28),0,ri(0,1)?cream:sand);
    const shadow='#803252',grape='#583075';
    function cupola(x,y,r,col,mid,lit){
       b(x-r+1,y-2,2*r-1,88-y+2,plum);
       b(x-r+2,y,Math.round(r*1.29),88-y,sand);b(x-r+2,y,r*.76,88-y,cream);
       for(let u=x-r+4;u<x+r-1;u+=6){arch(u,y+14,2,10,plum,tea);b(u-1,y+8,1,4,lake)}
       b(x-r-1,y+17,r*2+3,2,copper);b(x-r-2,y+16,2*r+4,1,cream);
       o(x,y-r*.62,r+1,r,plum);o(x,y-r*.62,r,r-1,col);o(x-2,y-r*.69,r*.8,r*.93,mid);
       o(x-r*.33,y-r*.793,r*.433,r*.723,lit);p([[x-r,y-r],[x,y-1.84*r],[x+r,y-r]],mid);
       l(x-r+1,y-r,x,y-1.84*r,lit,2);l(x,y-1.84*r,x+r,y-r,col,2);
       for(let n=-2;n<3;n++){
          let u=x+n*r*.38;l(u,y-2,u,y-r*.69,col);l(u,y-r*.69,x,y-1.66*r,col)
       }
       b(x-r-2,y-2,r*2+5,6,plum);
       b(x-r-2,y-2,r*2+5,2,stone);b(x-r-1,y+1,r*2+3,1,papaya);
       const a=y-1.84*r;
       b(x,a-7,1,8,shadow);o(x,a-4,2,2,gold);d(x-1,a-5,white)
    }
    cupola(48,56,10,ruby,coral,cream);cupola(130,53,11,indigo,orchid,rose);
    cupola(93,54,20,green,teal,mint);shine(81,31,white);shine(93,13,sunlight,1);
    b(58,60,71,30,copper);masonry(59,61,61,30,stone,sand);
    b(55,58,77,5,plum);b(55,57,77,2,cream);b(55,60,77,1,papaya);
    for(let x=57;x<132;x+=8){b(x,53,5,5,clay);b(x,53,3,5,cream);d(x+2,52,gold)}
    for(let x=64;x<127;x+=10)arch(x,84,4,18,shadow,sand);
    arch(94,89,13,27,plum,tea);arch(94,89,10,24,grape,cream);
    o(94,69,2,2,gold);b(94,64,1,5,cream);
    tree(27,83,36);tree(167,81,44);tree(184,81,63);
    pennants(-5,24,83,53);pennants(102,47,198,19);
    b(0,88,192,36,tea);p([[83,87],[99,86],[140,123],[22,123]],sand);
    for(let i=0;i<116;i++)b(ri(44,148),ri(89,123),ri(1,6),1,[cream,copper,stone][i%3]);
    const fruit=[clay,papaya,leaf,ruby,gold,orchid,lemon,grass];
    function market(x,y,w,a,shade,r=0){
       b(x,y,w,26,plum);b(x-2,y+23,w+4,3,shadow);
       for(let i=0;i<4;i++){
          let u=x+2+Math.floor(i*w/4);
          b(u,y+9,6,6,shade);o(u+1,y+9,2,2,i%2?gold:coral);b(u+1,y+3,1,5,cream)
       }
       for(const u of [x+1,x+w-3]){b(u,y,3,24,copper);b(u,y,1,24,cream)}
       b(x,y+15,w,8,copper);
       for(let u=x;u<x+w;u+=4)b(u,y+15,2,8,sand);
       b(x-1,y+15,w+2,3,shadow);b(x-1,y+15,w+2,1,cream);
       for(let j=0;j<4;j++){
          const u=x+w*.23*j+4;
          for(let k=0;k<6;k++){const z=ri(0,w/6),v=ri(11,14);o(u+z,y+v,1,1,fruit[(j+r)%8]);d(u+z,y+v-1,cream)}
       }
       let n=7;
       for(let j=0;j<n;j++){
          let u=x-4+(w+8)*j/n,f=x+2+(w-4)*j/n,v=u+(w+8)/n;
          const col=j%2?cream:a;
          p([[u,y],[f,y-15],[f+(w-4)/n,y-15],[v,y]],col);
          b(u,y,v-u,4,j%2?sand:shade);o((u+v)*.5,y+3,(v-u)*.5,2,j%2?sand:shade);
          b(u,y-1,v-u,1,j%2?white:coral)
       }
       b(x,y-16,w+1,2,plum);b(x,y-16,w+1,1,cream)
    }
    market(117,77,35,teal,green,3);market(38,78,37,ruby,plum,4);
    market(144,91,51,clay,shadow,0);market(-8,88,55,grape,ruby,1);
    light(80,98,19,plum);light(114,101,23,plum);
    function jar(x,y,w,cl,shade){
       o(x,y,w+1,w+2,plum);o(x,y,w,w+1,shade);o(x-2,y-1,w-2,w,cl);
       b(x-w*.77,y-w-3,w*1.6,4,plum);b(x-w*.77+1,y-w-2,w*1.6-3,2,cl);
       b(x-w,y-1,w*2,2,gold);b(x-w+1,y+3,w*2-2,1,cream);b(x-w+2,y-5,2,3,white)
    }
    jar(136,115,10,teal,navy);jar(149,117,7,clay,shadow);jar(42,115,8,coral,copper);
    jar(25,119,11,teal,navy);jar(6,118,8,gold,clay);
    shrub(184,122,16);shrub(169,126,12)
 }
 function citadel(t){
    const {b,p,l,o,d,sky,flock,ri,cloud,ridge,water,boat,house,arch,shrub,pine,windows,masonry,shine}=t;
    sky(2,82,49,37,7);flock(17,21,navy);flock(141,27,ink);
    for(const [x,y,w] of [[5,43,48],[28,33,42],[46,49,29],[71,40,43],[139,54,34],[160,41,36],[188,28,43]]){
       p([[x-w,85],[x,y],[x+w,85]],lake);
       p([[x,y],[x+w,85],[x+3,72],[x-2,y+11]],sea);
       p([[x-w*.34,y+(85-y)*.34],[x,y],[x+w*.38,y+(85-y)*.38],[x+4,y+8],[x,y+14],[x-3,y+7]],white)
    }
    ridge(2,89,22,19,teal);water(92,2,42);
    boat(37,105,.94);boat(165,101,.74);
    p([[42,102],[59,85],[72,55],[133,61],[158,101]],deep);
    for(let i=0;i<39;i++){
       let x=ri(53,150),y=ri(69,91)+Math.abs(99-x)*.13;
       b(x,y,ri(3,8),ri(6,15),[teal,green,ink,sea][i%4])
    }
    const side='#755a76',warmstone='#cf9c8d';
    function battlements(x,y,w,col=cream){
       b(x-1,y-1,w+2,5,plum);b(x-1,y-1,w+2,3,sand);b(x-1,y-1,w+2,1,col);
       for(let i=x-1;i<x+w;i+=5){b(i,y-4,3,4,side);b(i,y-4,2,3,col);b(i,y-4,3,1,white)}
    }
    function turret(x,y,w,h,flag=false){
       b(x-w,y,2*w+1,h,deep);
       masonry(x-w+1,y,w+2,h-1,stone,warmstone);b(x-w+1,y,2,h-1,cream);
       b(x+2,y,w-2,h-1,side);
       for(let v=y+5;v<y+h-4;v+=11){
          b(x-w+2,v,w*1.62,1,tea);b(x-2,v+1,3,6,plum);b(x-2,v+2,1,4,lake);
          b(x+w-3,v+2,1,5,deep);b(x-w,v+8,w*2+1,1,copper);b(x-w,v+8,w,1,cream)
       }
       const a=y-2*w-1;
       if(flag){b(x,a-11,1,13,ink);p([[x+1,a-10],[x+8,a-9],[x+13,a-11],[x+19,a-9],[x+14,a-6],[x+19,a-4],[x+9,a-2],[x+1,a-4]],clay,ruby);
          l(x+1,a-10,x+8,a-9,peach);b(x+3,a-8,3,3,gold);d(x,a-12,white)}
       p([[x-w-2,y],[x,a],[x+w+2,y]],navy,deep);
       p([[x-w-2,y],[x,a],[x-1,y]],blue);l(x-w-2,y,x,a,ice);
       for(let v=0;v<w;v+=2)b(x-w+v,y-v*2,w-v,1,lake);
       b(x-1,a-2,3,3,gold);b(x-w-1,y,2*w+3,3,plum);b(x-w-1,y,2*w+2,1,cream)
    }
    turret(111,40,7,28);turret(83,43,6,28);turret(96,34,9,42,true);
    masonry(73,52,58,27);b(109,52,21,28,side);
    battlements(73,52,57);windows(77,57,9,2,3,6,5,9,deep,sea);
    turret(127,53,8,31,true);turret(70,55,7,29);
    masonry(58,71,86,16,stone);b(112,71,32,17,side);b(57,85,89,4,plum);
    battlements(59,71,84);
    for(let x=62;x<143;x+=6)b(x,78,2,5,deep);
    turret(51,70,6,20);turret(144,72,6,22);
    for(const x of [84,111])turret(x,65,6,25);
    masonry(90,68,16,21,cream);battlements(90,68,16);
    arch(98,88,6,15,plum,tea);b(95,77,5,1,clay);
    p([[95,88],[102,88],[120,107],[76,107]],tea);
    p([[96,88],[99,88],[107,106],[80,106]],cream);
    for(let i=0;i<5;i++)b(94-i*3,90+i*3,9+i*5,1,plum);
    for(const x of [36,58,67,73,120,133,147,155])pine(x,ri(93,105),ri(9,24));
    for(const x of [53,129,143,32,17])house(x,101,14,ri(8,15),0);
    for(const x of [6,62,51,119,130,143,10])shrub(x,103,ri(5,11));
    for(let j=0;j<4;j++){
       const x=38+j*30;b(x,108,31,17,plum);b(x,107,31,13,warmstone);
       arch(x+15,126,12,18,river,cream);b(x+2,108,3,15,side);b(x,107,31,2,stone)
    }
    b(44,105,102,2,plum);b(45,104,98,1,cream);shine(45,98);shine(88,35,white,1);
    for(const x of [9,178,187,20,1,164,154])pine(x,123,ri(28,57),dark,green);
    shrub(19,123,20);shrub(176,122,23);shrub(151,124,12)
 }
 function central(t){
    const {b,l,p,d,o,ri,sky,skyline,flock,tree,arch,shrub,light,windows,shine}=t;
    sky(4,77,124,31,10);skyline(4,87,46);flock(77,21,white);
    // Elevated station. The trusses wrap right around the glass dome.
    b(-1,42,45,47,navy);b(1,42,28,47,sand);b(0,42,20,47,cream);
    windows(3,43,4,4,4,5,6,8);
    for(let i=0;i<3;i++){
       const x=15+i*47,y=73-i*3;
       o(x,y,36,34,ink);o(x,y,34,32,glass);o(x,y,32,30,teal);o(x,y,31,28,lake);
       o(x,y+2,28,26,navy);o(x,y+3,23,23,deep);
       for(let j=0;j<13;j++){
          const a=j*.25;
          l(x+32*Math.cos(a),y-30*Math.sin(a),x+22*Math.cos(a),y+2-22*Math.sin(a),deep);
          l(x+32*Math.cos(a)-1,y-30*Math.sin(a),x+22*Math.cos(a)-1,y+2-22*Math.sin(a),mist)
       }
       b(x-32,y-1,65,31,deep);b(x-31,y-1,62,4,sand);
       b(x-32,y-2,65,1,white);b(x-17,y+3,4,14,tea)
    }
    for(const x of [40,83,137]){
       b(x,39,7,45,deep);b(x+1,40,4,44,stone);b(x+1,40,1,44,white);b(x-1,37,9,5,tea);b(x,38,6,2,cream)
    }
    const cx=83,cy=45;
    o(cx,cy,13,13,deep);o(cx,cy-1,12,12,sand);o(cx,cy-1,10,10,navy);o(cx,cy-1,8,8,white);
    for(let i=0;i<12;i++)d(cx+7*Math.cos(i*Math.PI/6),cy-1+7*Math.sin(i*Math.PI/6),ink);
    l(cx,cy-1,cx-4,cy+1,ink,2);l(cx,cy-1,cx+2,cy-7,clay);b(cx,cy-18,1,5,ink);
    tree(184,97,46);tree(165,90,24);
    b(0,83,192,41,deep);
    for(let i=0;i<10;i++){
       let x=i*i*3-15;
       p([[x,80],[x-58,123],[x-67,123],[x-5,80]],ink)
    }
    for(let i=0;i<5;i++){
       const a=86+i*i*1.53;
       l(-1,a,192,a+i*3,navy,2);l(-1,a-1,192,a+i*3-1,lake)
    }
    p([[89,99],[167,102],[192,107],[192,123],[145,123]],'#151e38');
    // Wraparound windows and a tapered red nose, looking up the track.
    p([[-2,62],[70,54],[113,53],[132,56],[150,70],[158,85],[157,98],[146,102],[99,100],[-2,88]],cream,dark);
    p([[-2,63],[76,55],[113,54],[130,57],[140,65],[77,59]],sand);
    p([[-2,64],[77,57],[108,56],[103,59],[-2,68]],white);
    p([[-2,72],[86,67],[124,72],[151,81],[157,89],[157,96],[140,98],[86,94],[-2,84]],clay);
    p([[-2,82],[75,89],[110,91],[142,94],[156,92],[157,100],[111,100],[-2,88]],ruby);
    p([[-2,86],[101,97],[149,99],[139,102],[84,99],[-2,89]],dark);
    b(123,98,28,2,ink);
    for(let j=0;j<9;j++){
       const x=j*11-8,v=67-Math.round(j*.75),h=7+j*.67;
       if(j%3===0){
          p([[x,v-3],[x+8,v-3],[x+8,86+j],[x,85+j]],ink);b(x+1,v-2,6,22,stone);b(x+2,v,4,h-1,deep);
          b(x+1,v+h+2,6,4,clay)
       }else{
          b(x,v,9,h,deep);b(x+1,v+1,7,h-3,river);l(x+5,v+1,x+1,v+h-4,lake,2);b(x+1,v+h-3,6,1,cream)
       }
    }
    p([[92,61],[99,59],[126,59],[140,67],[149,78],[111,76],[93,73]],deep,dark);
    p([[96,62],[103,60],[125,60],[137,67],[144,75],[110,73],[96,71]],river);
    p([[98,63],[104,61],[119,61],[104,72],[97,70]],lake);
    l(115,71,126,62,mist,2);l(109,72,122,61,navy,2);
    l(99,62,125,60,white);l(124,59,117,75,deep,2);l(139,68,145,76,ink);
    p([[97,77],[145,80],[152,82],[119,82]],papaya);
    p([[116,87],[145,88],[156,85],[155,89],[145,91],[121,90]],plum);
    b(119,86,10,3,sunlight);b(121,86,6,2,white);b(148,85,6,3,white);
    b(96,94,42,1,'#ff9e68');shine(121,87,white);shine(146,85,white,1);
    p([[-1,94],[106,111],[159,123],[-1,123]],sea,deep);l(0,95,152,122,cream,2);
    for(let i=0;i<13;i++)l(i*12,99+i*2,i*12+6,100+i*2,gold,2);
    for(let i=0;i<6;i++)l(-6+i*21,101+i*4,-10+i*20,123,ink);
    light(174,119,75);b(167,57,15,26,dark);b(169,59,11,22,deep);
    for(let i=0;i<2;i++){o(174,64+i*11,4,4,ink);o(174,64+i*11,3,3,i?mint:ruby);d(173,63+i*11,white)}
    l(0,29,182,6,ink);l(0,39,192,12,ink);l(139,4,139,39,ink);
    for(let i=1;i<6;i++)b(i*26,26-i*3,1,10,ink);
    shrub(191,119,19);shrub(168,124,10);shrub(8,123,14)
 }
 function terrace(t){
    const {b,p,l,o,d,sky,ri,skyline,water,flock,shrub,tree,light,shine}=t;
    sky(0,78,40,29,14);flock(122,22,deep);skyline(0,86,41);water(94,0,87);
    const pink=[deep,plum,ruby,rose,'#ffb8a5'];
    function balcony(x,y,w,count){
       b(x,y,w,count*13,deep);
       for(let i=0;i<count;i++){
          const v=y+i*13;
          b(x+2,v,w-4,12,i%3===1?ink:sea);
          for(let u=x+2;u<x+w-3;u+=7){
             b(u,v,6,10,teal);b(u,v+1,5,7,ri(0,6)?lake:peach);l(u+4,v+1,u,v+6,mist);
             b(u+5,v-1,2,13,ri(0,3)?sand:stone);b(u,v+1,4,2,blue)
          }
          b(x-3,v-1,w+6,4,green);b(x-3,v-1,w+6,2,cream);b(x-2,v-2,w+4,1,white);
          b(x+2,v+7,w-4,1,ice);
          for(let j=0;j<w/14;j++){
             const a=ri(x,x+w);shrub(a,v-2,ri(2,4),ri(0,5)?undefined:pink)
          }
       }
    }
    balcony(46,39,42,4);balcony(97,33,36,5);balcony(141,52,26,3);
    balcony(122,52,24,4);balcony(20,60,35,3);
    for(let i=0;i<8;i++)tree(ri(100,133),34,ri(7,16));
    tree(55,39,23);tree(72,40,17,pink);tree(150,53,19);
    // The glass garden is a stack of bowed ribs around a waterfall.
    const x=90,y=80;
    o(x,y,36,35,deep);o(x,y-1,35,33,mint);o(x,y,34,33,lake);
    for(let i=0;i<25;i++){const u=ri(60,118);tree(u,84,ri(5,23),ri(0,5)?undefined:pink)}
    for(let k=1;k<6;k++){
       const w=k*6.9;
       for(let z=0;z<50;z++){
          const a=z*Math.PI/50;l(x+w*Math.cos(a),y-34*Math.sin(a),x+w*Math.cos(a+.064),y-34*Math.sin(a+.064),k===5?white:glass)
       }
    }
    for(const [v,w]of [[50,17],[60,28],[72,34],[79,36]]){
       b(x-w,v,w*2,2,teal);b(x-w,v,w*2,1,white)
    }
    b(45,80,89,17,teal);b(52,83,74,14,green);
    for(let j=0;j<14;j++)shrub(45+7*j,82,ri(4,8));
    for(let i=0;i<3;i++){
       const v=80+9*i,w=8+9*i;
       b(x-w-4,v,2*w+8,4,deep);b(x-w-4,v,2*w+8,2,cream);b(x-w,v,w*2,9,mint);
       for(let a=0;a<w;a++){
          const u=x-w+a*2;b(u,v,1,ri(5,10),ri(0,1)?white:lake);o(u,v+8,ri(1,3),ri(1,2),glass)
       }
    }
    for(const u of [0,32,151,177]){
       o(u,95,31,9,deep);o(u,93,30,7,jade);tree(u,96,ri(17,39),u===151?pink:undefined);shrub(u+6,98,12)
    }
    for(let j=0;j<87;j++){const a=ri(0,189);b(a,ri(108,123),ri(1,5),1,a%4?lake:glass)}
    for(let j=0;j<9;j++){
       const a=ri(18,146),v=ri(109,122);o(a,v,5,2,green);o(a,v-1,4,1,lime);b(a+2,v-1,2,1,lake);
       if(j%3===0){o(a,v-3,2,1,rose);b(a,v-4,1,2,white)}
    }
    for(const x of [14,187])tree(x,110,61,pink);
    for(const x of [32,164])light(x,114,27);
    for(const x of [0,17,34,145,158,181,190])shrub(x,ri(117,125),ri(8,20),ri(0,2)?undefined:pink);
    shine(107,50);shine(73,99,white,1);shine(59,113,mint,1)
 }
 function helio(t){
    const {b,l,p,o,d,sky,skyline,ridge,ri,shine,shrub,windows}=t;
    sky(1,79,-1,16,5);ridge(1,82,27);skyline(1,88,22);
    const purple='#603997',cold='#3675bf',aqua='#64ffea',hazard='#fff64a';
    // Heliostat and the artificial sun.
    const x=94,y=39;
    for(let i=0;i<26;i++){
       const a=i*Math.PI/13-.14,r=ri(19,29),w=ri(37,87);
       l(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*w,y+Math.sin(a)*w,i%2?cream:peach,ri(1,2))
    }
    for(const [r,col] of [[30,peach],[28,gold],[26,'#ffeb70'],[23,hazard],[21,sunlight],[19,white]])o(x,y,r,r,col);
    for(const m of [-1,1]){
       const a=x+m*33;
       p([[a-m*12,91],[a-m*3,61],[a,19],[a+m*6,30],[a+m*7,65],[a+m*16,92]],navy,deep);
       p([[a,21],[a+m*3,38],[a+m*3,66],[a-m*5,79],[a-m*1,50]],cream);
       b(a+m*6,30,1,30,copper);
       l(a,25,a-m*1,55,gold,2);
       l(a+m*3,54,a+m*9,83,lake,2);b(a+m*5,39,1,4,aqua);d(a,18,white)
    }
    for(let i=0;i<80;i++){
       const a=i*Math.PI/80,xx=x+Math.cos(a)*37,yy=y+Math.sin(a)*36;
       b(xx-2,yy-2,5,7,deep);b(xx-2,yy-3,4,4,stone);b(xx-2,yy-3,3,2,white);
       if(i%3===0)b(xx-1,yy+1,2,2,teal)
    }
    for(let i=0;i<6;i++){
       const a=i*.93;shine(x+Math.cos(a)*26,y+Math.sin(a)*26,sunlight,ri(1,3))
    }
    b(0,85,192,39,indigo);
    for(let i=0;i<4;i++){
       const v=72+6*i,w=26+i*8;
       b(x-w,v,w*2,9,deep);b(x-w,v,w*2,2,cream);b(x-w+4,v+2,w*2-8,1,coral);
       windows(x-w+4,v+3,Math.floor(w*.51)-1,1,3,4,4,5,navy,aqua)
    }
    function mirror(x,y,w,h){
       const k=Math.round(w*.23);
       b(x+w*.44,y+h,5,h,deep);b(x+w*.44,y+h,1,h,coral);
       p([[x+k,y],[x+w+k,y],[x+w,y+h],[x,y+h]],deep,plum);
       p([[x+k,y+1],[x+w+k-2,y+1],[x+w-1,y+h-1],[x+2,y+h-1]],purple);
       p([[x+k,y+1],[x+w*.67,y+1],[x+w*.37,y+h-2],[x+2,y+h-2]],cold);
       l(x+k+5,y+2,x+5,y+h-2,lake,2);
       for(let v=0;v<h;v+=5){let u=x+k-k*v/h;l(u,y+v,u+w,y+v,v?navy:cream)}
       for(let u=x;u<=x+w;u+=6)l(u+k,y,u,y+h,mist);
       l(x,y+h,x+w,y+h,deep);l(x+w+k,y,x+w,y+h,peach)
    }
    for(let j=0;j<3;j++){
       for(let i=0;i<7;i++){
          let u=i*30-j*10-5;
          if((u>41&&u<129)&&j===0)continue;
          mirror(u,77+j*14,27+j,10+j*4)
       }
    }
    mirror(-11,99,49,21);mirror(41,100,49,21);mirror(94,100,49,21);mirror(146,100,49,21);
    shine(103,101);shine(165,81,cream);shine(20,89,white);
    shrub(1,121,16,[dark,indigo,plum,clay,peach]);shrub(180,123,17,[dark,indigo,plum,clay,peach])
 }
 function aero(t){
    const {b,p,d,o,l,sky,skyline,water,cloud,flock,ri,r,boat,shine,light,shrub}=t;
    sky(2,83,68,49,10);skyline(2,83,22);water(84,2,70);
    flock(110,16,deep);boat(152,95,.56);boat(32,89,.8);
    // A tower with a glazed observation deck.
    const cx=156,cy=51;
    p([[cx-5,85],[cx-6,52],[cx+6,52],[cx+5,85]],navy,deep);
    b(152,51,4,33,ice);b(152,51,1,30,white);
    b(155,17,1,28,deep);b(154,21,3,8,sand);b(154,19,3,3,clay);d(155,17,white);
    b(147,32,18,10,deep);b(147,32,11,8,ice);b(147,32,11,3,clay);
    p([[142,40],[170,40],[164,54],[149,54]],blue,deep);
    b(141,40,31,2,white);b(145,50,23,4,cream);b(147,54,19,2,ink);
    for(let i=0;i<5;i++){b(146+4*i,42,2,7,navy);d(146+i*4,44,white)}
    b(144,38,24,2,deep);b(144,38,17,1,cream);
    // Three cantilevered concourses on the far bank.
    for(let i=0;i<3;i++){
       const x=67+i*42,y=78+i*2;
       b(x,y,50,6,navy);b(x+8,y-5,39,6,teal);b(x+10,y-4,36,3,river);
       for(let u=x+9;u<x+49;u+=4)b(u,y-6,1,8,mist);
       p([[x,y-4],[x+49,y-14],[x+43,y-7]],ice,ink);l(x+4,y-5,x+48,y-14,white);
       b(x+2,y+4,50,2,deep);b(x+9,y+6,6,5,navy);b(x+39,y+5,5,6,navy)
    }
    for(let i=0;i<4;i++)l(0,74+i*2,69,46+i*2,i%2?mint:white);
    // Crimson Tern in a bank, with wings braced over the pontoons.
    const edge='#542845';
    p([[60,48],[42,18],[48,15],[87,39]],clay,edge);
    l(43,19,52,16,cream,2);l(53,21,68,41,coral,3);
    p([[35,58],[20,42],[26,39],[47,52],[61,55]],clay,edge);
    l(28,46,41,55,cream,2);
    p([[27,60],[68,45],[77,34],[91,29],[100,31],[118,25],[125,26],[130,32],[129,39],[114,49],[61,61],[37,64]],clay,edge);
    p([[33,61],[74,52],[98,42],[128,34],[128,39],[111,48],[68,59],[37,64]],cream);
    p([[78,35],[89,31],[98,31],[102,37],[69,46]],navy,deep);
    l(80,36,91,32,mint,2);l(86,32,91,39,cream);l(95,31,98,37,white);
    l(100,31,118,26,papaya,2);l(120,26,126,39,plum,2);l(116,27,121,39,peach);
    for(let i=0;i<7;i++)b(101+i*2,36-i*.74,1,3,deep);
    l(45,60,72,52,ruby,2);b(50,55,5,3,white);d(52,56,clay);
    l(70,56,83,69,deep,2);l(103,50,101,63,deep,2);
    p([[57,77],[111,57],[120,56],[116,61],[65,79]],cream,ink);
    l(63,76,115,57,clay,2);
    p([[75,48],[97,43],[69,87],[54,90]],clay,edge);
    p([[79,50],[92,45],[82,59],[72,62]],papaya);
    l(60,80,73,77,white,3);l(74,49,54,89,cream);
    p([[25,60],[43,57],[29,70],[20,72]],clay,edge);
    l(121,14,138,52,deep,2);l(121,14,123,17,peach,2);l(136,49,138,52,gold,2);
    for(let j=0;j<66;j++){
       const a=j*.118;if(j%6<3)d(130+6*Math.cos(a)+8*Math.sin(a),33+20*Math.sin(a),glass)
    }
    o(130,33,3,3,plum);o(131,32,3,2,cream);shine(104,30);
    b(0,104,192,20,deep);b(0,102,192,2,stone);b(0,106,192,18,sea);
    for(let x=-11;x<192;x+=27)b(x,114,17,3,white);
    b(173,61,2,59,deep);b(174,62,1,58,cream);
    for(let j=0;j<6;j++){
       const u=169-5*j,v=60+j*1.6;
       p([[u,v],[u+5,v-2],[u+5,v+7-j*.74],[u,v+8-j*.74]],j%2?white:clay)
    }
    b(171,60,6,2,deep);b(171,119,6,3,deep);
    for(let x=8;x<192;x+=26){b(x,99,5,5,deep);b(x+1,98,3,3,gold);d(x+1,98,white)}
    shrub(2,125,16);shrub(191,123,14)
 }
 function quantum(t){
    const {b,l,p,o,d,ri,r,shine,skyline,pine,windows,shrub}=t;
    const stars=['#17194a','#212160','#2b287a','#443899','#5a49b3','#785bc3','#a679d2','#d08bc1','#ffa385'];
    for(let i=0;i<stars.length;i++){
       b(0,i*10,192,10,stars[i]);
       if(!i)continue;
       for(let j=0;j<116;j++)d(ri(0,192),i*10-ri(0,2),stars[i])
    }
    for(let i=0;i<124;i++){
       let x=ri(1,191),y=ri(0,68);
       if(i%16===0)shine(x,y,ice,ri(1,2));else d(x,y,i%3?ice:orchid)
    }
    l(20,32,53,14,lake);l(19,32,33,24,mint);shine(19,32,white,1);
    o(150,28,11,11,cream);o(155,24,11,11,stars[2]);
    skyline(3,97,27);
    const cyan='#5bffff',light='#e5ffff',electric='#36c5f5',tint='#f4a5ff';
    b(0,91,192,33,deep);b(0,92,192,2,orchid);
    function lab(x,y,w,h){
       b(x,y,w,h,dark);b(x+1,y,w-2,h-2,navy);
       for(let v=y;v<y+h-2;v+=5){
          b(x+2,v,w-4,3,deep);b(x+2,v,w-4,1,orchid);
          for(let u=x+3;u<x+w-4;u+=5){b(u,v+1,2,1,r()<.6?mint:lake)}
       }
       b(x+1,y+1,2,h-1,teal);b(x,y,1,h,mint);
       b(x-2,y,w+4,3,ink);b(x-2,y,w+4,1,light);b(x+1,y+2,w*.62,1,blue);
       for(const u of [x+3,x+w-6]){
          b(u,y-6,3,6,ink);b(u+1,y-18,1,14,indigo);b(u+1,y-16,1,6,ice);d(u+1,y-19,rose)
       }
    }
    lab(-6,76,29,24);lab(29,65,19,29);lab(151,61,18,40);lab(160,81,34,25);
    for(let k=0;k<2;k++){
       const x=k?130:60;
       o(x,86,21,19,navy);o(x,86,20,18,lake);
       for(let n=0;n<4;n++){let w=10+n*3;
          for(let i=0;i<47;i++){let a=i*Math.PI/46;d(x+w*Math.cos(a),86-18*Math.sin(a),n===3?white:mint)}
       }
       b(x-17,76,34,1,indigo);b(x-19,82,38,1,indigo);lab(x-22,85,44,27)
    }
    for(let k=0;k<4;k++){
       const u=29+5*k,v=76+7*k;
       b(94-u,v,u*2,9,dark);b(95-u,v,u*2-2,7,navy);
       windows(96-u,v+2,Math.floor(u*.4),1,3,5,5,5,ink,k%2?orchid:electric);
       b(93-u,v,u*2+2,1,light);b(92-u,v+1,u*2+4,1,blue);
       b(91-u,v+6,u*2+6,1,indigo)
    }
    // In this bay a particle accelerator glows above the roof.
    for(let i=-13;i<=13;i++){const z=Math.abs(i);b(94+i,55+z,1,22-z,z<3?light:z<6?cyan:z<9?electric:river)}
    o(94,77,28,5,indigo);o(94,76,26,4,blue);o(94,75,23,3,cyan);o(94,74,17,2,light);
    function orbit(k,front){
       const a=(k-1)*1.07,rx=39,ry=11;
       for(let j=0;j<156;j++){
          const m=(j/155+(front?0:1))*Math.PI;
          const u=rx*Math.cos(m),v=ry*Math.sin(m),x=94+u*Math.cos(a)-v*Math.sin(a),y=40+u*Math.sin(a)+v*Math.cos(a);
          b(x,y,3,3,front?blue:indigo);b(x,y,2,2,front?[cyan,tint,gold][k]:orchid);d(x,y,white);
          if(j===[48,113,60][k]&&front){o(x,y,5,5,navy);o(x,y,4,4,[cyan,tint,gold][k]);o(x-1,y-1,2,2,white)}
       }
    }
    for(let j=0;j<3;j++)orbit(j,false);
    for(const [w,col] of [[17,river],[15,blue],[14,electric],[11,cyan],[8,light],[5,white]])o(94,40,w,w,col);
    for(let j=0;j<3;j++)orbit(j,true);
    shine(94,40,white,6);shine(56,38,white);shine(125,23,white,1);
    b(68,99,53,12,deep);b(66,99,57,1,mint);
    for(let i=0;i<7;i++)b(69+8*i,100,5,9,i%2?river:teal);
    for(let j=0;j<8;j++){const w=19+j*5;b(94-w,110+j*2,w*2,1,j%2?lake:ice)}
    b(90,100,8,10,light);b(93,100,1,10,teal);
    for(let x=0;x<192;x+=8)if(x<58||x>141)pine(x,115,ri(10,37),dark,navy);
    for(const u of [0,26,48,134,162,185])shrub(u,122,ri(11,21),[dark,navy,teal,river,orchid]);
    for(let j=0;j<68;j++)d(ri(2,191),ri(77,123),j%2?mint:gold)
 }
 const artists=[mill,forge,bazaar,citadel,central,terrace,finance,helio,aero,quantum];
 function plate(id){
    const paint=artists[id];if(!paint)return null;
    return X.sprite('district'+id,W,H,p=>paint(tools(p,id)),4093+id*113)
 }
 function draw(c,id,x,y,w,h){
    const pic=plate(id);if(!pic)return false;
    const k=Math.max(w/W,h/H);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    X.image(c,pic,x+(w-W*k)/2,y+(h-H*k)/2,W*k,H*k);c.restore();return true
 }
 return {plate,draw,artists,tools}
})();
