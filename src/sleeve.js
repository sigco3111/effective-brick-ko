'use strict';
// A 240-pixel record sleeve. Each sightline on the carriages meets the
// same vanishing point, just past the last lamp on the east bank.
Sky.sleeve=(()=>{
 const X=Sky.pixel;
 const ink='#101027',violet='#231539',plum='#4d2956',lilac='#a078b7',blue='#21376c',sea='#38559c',
    teal='#2789aa',ice='#74e3ed',foam='#dcfff6',coral='#ff6857',berry='#9e2145',wine='#681b45',
    red='#e82d41',honey='#ffae43',sun='#ffdf79',cream='#ffedc7',milk='#fffcde';
 const alpha={
   A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],
   E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],
   I:[31,4,4,4,4,4,31],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],
   O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],
   T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],Y:[17,17,10,4,4,4,4],
   8:[14,17,17,14,17,17,14],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
   '-':[0,0,0,31,0,0,0]
 };
 function type(g,txt,x,y,col,w=1,h=1,space=1){
    for(const ch of txt){
       alpha[ch]?.forEach((m,j)=>{for(let i=0;i<5;i++)if(m&(16>>i))g.box(x+w*i,y+h*j,w,h,col)});
       x+=ch===' '?3*w+space:5*w+space
    }
 }
 function paint(g){
    const {box:b,dot:d,line:l,poly:p,oval:o,rand:r}=g;
    const int=n=>Math.floor(r()*n);
    const spark=(x,y,s,c)=>{l(x-s,y,x+s,y,c);l(x,y-s-1,x,y+s+1,c);d(x,y,foam)};
    const q=['#0d1130','#101541','#151a51','#1e215c','#202767','#2a3076','#34378b','#47439a','#604fa3','#8a58a5','#b76aa3','#ed8298','#ffab83','#ffcf7a'];
    for(let i=0;i<q.length;i++){
       const top=i*10;
       b(0,top,240,10,q[i]);
       for(let s=0;s<38;s++)b(int(240),top-1-int(3),1+int(5),1,q[i])
    }
    for(let i=0;i<176;i++)d(int(240),int(94),[lilac,ice,cream,'#5662b8'][int(4)]);
    o(196,93,24,24,'#f39284');o(196,92,23,23,sun);o(196,88,21,18,cream);
    o(191,80,14,8,milk);b(165,94,64,1,sun);b(179,99,39,1,cream);
    for(const [x,y,w,col] of [[149,89,34,'#a86ab0'],[208,82,33,'#bc70b9'],[12,77,48,'#7b5cb4'],[160,102,44,'#ff9791'],[198,106,45,'#ffb07b'],[111,85,34,'#a174c5']]){
       b(x,y,w,1,col);b(x+w*.4,y-1,w*.48,1,col);b(x-7,y+3,w*.54,1,col)
    }
    for(const [x,y,k] of [[8,50,1],[65,12,1],[157,75,1],[229,65,1],[219,10,1],[136,91,1],[54,65,1],[106,72,2]])spark(x,y,k,cream);
    for(let i=0;i<2;i++){
       for(let x=0;x<=245;){
          const w=3+int(12),h=9+int(i?26:34),y=138-h;
          b(x,y,w,h,i?'#302655':'#664382');b(x+1,y-3,Math.max(2,w-3),6,i?'#34285a':'#6f4381');
          if(i||int(3))l(x+2,y,x+2,y-int(10),plum);
          b(x,y,1,h,i?'#664b95':'#b86aa2');
          for(let u=x+2;u<x+w-1;u+=3)for(let a=y+2;a<137;a+=4)if(int(3))b(u,a,1,2,[honey,'#cc669d',ice,'#9e75c0'][int(4)]);
          x+=w+int(3)
       }
    }
    // The station clock spire and the flashing harbor signal.
    for(const [x,y,k] of [[127,83,9],[151,96,6],[225,93,8],[5,91,7]]){
       b(x-k,y+6,2*k,51,blue);b(x-k+2,y,2*k-5,46,blue);b(x-k+2,y,2,38,sea);
       b(x-2,y-5,4,6,blue);l(x,y-4,x,y-14,violet);d(x,y-14,coral);
       for(let a=y+2;a<138;a+=4){b(x-k+3,a,2*k-7,1,a%3?ice:cream);b(x+1,a,2,2,blue)}
    }
    b(0,136,240,4,violet);b(0,140,240,66,sea);
    for(let j=0;j<355;j++){let x=int(240);b(x,140+int(32),int(10)+1,1,x>181&&x<210?[sun,coral,cream][int(3)]:[ice,teal,lilac,blue][int(4)])}
    for(let i=0;i<3;i++)l(0,55+i*12,233,142+i*2,blue);
    l(0,53,233,141,ice);l(51,94,70,79,ink,2);l(69,79,88,100,ink,2);b(62,78,16,2,ink);
    // Rails and steel girders.
    b(0,184,240,35,ink);
    p([[0,192],[239,161],[239,191],[60,227],[0,229]],ink);
    for(let x=78;x<240;){
       const u=Math.round(220-.212*x),w=Math.round((266-x)*.065);
       l(x,u,x+w+13,u+2,sea,2);l(x,u+2,x+w+13,u+4,plum);
       x+=w+3
    }
    l(51,211,239,165,lilac,2);l(66,218,239,166,sea,2);
    for(let i=0;i<4;i++){
       const x=7+i*16,z=198+i*4;
       l(x-17,z,x+68,z+1,blue,2);l(x-16,z,x+68,z+1,plum)
    }
    l(0,201,239,163,blue,2);l(0,202,239,164,ice);
    l(28,208,239,163,blue,2);l(28,208,239,163,ice);
    for(const [x,y,w] of [[22,193,6],[75,193,6],[112,187,5],[140,182,4],[166,177,3],[185,173,3]]){
       o(x,y,w,w+1,ink);o(x,y,w-1,w,blue);o(x+1,y-1,w-1,w,ink);
       b(x-w,y+2,2,2,sea)
    }
    // Train sides. Window radii, lamps and brass lines shrink with depth.
    const van=258,mid=161;
    const proj=(x,y)=>Math.round(mid+(y-mid)*(van-x)/(van-101));
    function part(x,u,y,v,col,edge){
       p([[x,proj(x,y)],[u,proj(u,y)],[u,proj(u,v)],[x,proj(x,v)]],col,edge)
    }
    for(const [x,u] of [[223,238],[194,222],[153,193],[97,152]]){
       part(x,u,95,189,ink,ink);
       part(x,u-1,98,182,berry);
       part(x,u-1,98,105,coral);part(x,u-1,105,161,plum);part(x,u-1,150,158,honey);
       part(x,u-1,159,166,red);part(x,u-1,176,179,violet);
       const gap=Math.max(1,Math.floor((u-x)/14));
       for(let j=0;j<3;j++){
          const a=x+gap+Math.floor(j*(u-x)/3),z=x+Math.floor((j+1)*(u-x)/3)-gap;
          part(a,z,110,144,ink);part(a+1,z-1,114,142,j===1?cream:sun);
          part(a+1,z-1,114,121,honey);
          const m=Math.floor((a+z)/2),v=proj(m,140);
          o(m,v-1,Math.ceil((z-a)*.32),Math.max(1,Math.round((z-a)*.35)),j===0?blue:plum);
          d(m,v-2,ice);if(z-a>7)d(m+3,v-2,cream);
          if(j===1)part(a-2,z+1,146,173,plum)
       }
    }
    // Enamel tram nose.
    p([[12,95],[19,89],[85,89],[100,96],[104,104],[104,177],[99,188],[89,194],[16,194],[5,186],[4,172],[6,103]],ink);
    p([[9,101],[15,94],[25,91],[86,91],[98,97],[101,105],[101,179],[96,186],[10,186],[7,176],[7,107]],berry);
    b(16,94,72,4,cream);b(11,98,84,4,honey);
    p([[10,104],[16,99],[89,99],[97,105],[97,179],[91,183],[13,183],[9,175]],coral);
    b(10,156,88,23,red);b(8,158,91,5,sun);b(10,158,84,2,milk);
    b(24,94,57,14,ink);b(27,96,51,10,plum);type(g,'CLUB 88',30,97,sun,1,1,2);
    b(13,108,81,46,ink);b(15,110,77,41,blue);b(17,112,73,35,teal);
    for(let x=21;x<=82;x+=13){b(x,114,8,26,ice);b(x,115,7,4,milk);b(x,135,7,3,sea)}
    b(16,133,75,17,blue);b(15,145,77,4,violet);
    b(11,183,84,3,wine);b(17,188,72,3,blue);
    for(const x of [21,85]){
       o(x,170,8,8,wine);o(x,169,7,7,ink);o(x,169,5,5,honey);o(x,168,4,4,milk);
       spark(x-2,167,3,milk);b(x-6,180,12,2,honey);b(x-6,180,5,1,cream)
    }
    b(37,166,32,12,ink);b(38,167,30,10,plum);type(g,'EB-02',39,168,milk);
    for(let x=37;x<68;x+=5)b(x,182,3,3,ink);
    for(const [x,y,h] of [[231,171,28],[200,183,46],[151,203,75]]){
       b(x,y-h,3,h,ink);l(x,y-h,x,y-3,lilac);b(x-2,y-8,7,10,ink);
       l(x-8,y-h,x+9,y-h,ink,2);l(x-5,y-h-5,x+5,y-h-5,ink);
       b(x-4,y-h-4,10,6,violet);b(x-3,y-h-4,7,6,sun);b(x-2,y-h-4,4,4,milk);
       d(x+1,y-h-7,ink);
    }
    l(111,221,240,175,violet,3);l(112,219,239,174,ice);
    for(let x=159;x<242;x+=13)l(x,199-(x-166)*.3,x+8,197-(x-166)*.3,sea,2);
    for(let i=0;i<6;i++)b(5+i*15,196-2*i,5,1,i%2?berry:coral);
    // Lettering is cut on a slant to follow the train. Bright edges,
    // two screen-print shadows, no browser font metrics in the cover.
    const one=[[0,8],[12,0],[25,0],[25,44],[7,44],[7,16],[0,19]];
    const two=[[0,8],[8,0],[31,0],[39,7],[39,21],[32,27],[15,33],[15,34],[39,34],[39,44],[0,44],[0,28],[8,23],[24,17],[24,11],[15,11],[15,16],[0,16]];
    for(const [dx,dy,col] of [[1,6,ink],[0,5,wine],[0,3,red],[0,1,honey],[0,0,cream]]){
       for(const [x,form] of [[44,one],[75,two],[134,one],[165,two]]){
          const v=form.map(([u,y])=>[x+u+dx+Math.round((44-y)*.21),y+16+dy]);
          p(v,col)
       }
       for(const y of [30,47])b(119+dx+Math.round((53-y)*.21),y+dy,10,10,col)
    }
    for(let y=0;y<45;y++)for(let x=43;x<220;x++){
       if(g.field[(16+y)*240+x]===g.index(cream))d(x,16+y,y<20?milk:y>34?sun:cream)
    }
    type(g,'THE',9,31,berry,2,2,2);type(g,'THE',9,29,milk,2,2,2);
    for(let i=0;i<3;i++)b(16-i*4,48+i*4,26+i*3,2,[sun,coral,red][i]);
    for(let i=0;i<3;i++)b(218-i*2,21+i*4,22+i*2,2,[coral,sun,cream][i]);
    spark(92,16,2,milk);spark(173,47,2,foam);
    // Catalogue strip, printed along the jacket's bottom seam.
    b(0,205,240,35,ink);b(0,207,240,30,sun);b(0,207,240,2,milk);b(0,235,240,2,honey);
    type(g,'ECHO LAMPLIGHT',10,216,ink,2,2,4);
    o(220,222,11,11,ink);o(220,222,7,7,plum);o(220,222,5,5,ink);o(220,222,3,3,coral);d(220,222,sun);
    l(213,220,217,215,cream);l(223,229,227,224,cream)
 }
 function sleeve(){
    const base=X.sprite('twelve-twelve',240,240,paint,1212);
    if(ready)return base;
    const c=base.getContext('2d');
    c.save();c.beginPath();c.rect(14,109,79,42);c.clip();
    Sky.puppets.draw(c,53,177,76,12,'wave',0);
    c.fillStyle='#bdffff40';
    for(const x of [13,17,71])for(let i=0;i<19;i++)c.fillRect(x+18-i,110+i*2,3,2);
    c.fillStyle=ink;c.fillRect(13,150,81,3);
    c.restore();ready=true;return base
 }
 let ready=false;
 // Side B is a fresh printing each time the score or the gifts change.
 // Keep one jacket, even if all four thousand melodies are played.
 let back=null,last='';
 function jacket(side){
    if(back&&last===side.key)return back;
    const g=X.grid(240,240,1212),{line:l,poly:p,box:b,dot:d,oval:o,rand:r}=g;
    const mint='#95f2cd',aqua='#35ceb5',green='#07777c',forest='#0d445d',
       dark='#142341',sunset='#ff885f',paper='#fff4d0',scarlet='#d6324b',day='#ffcd79';
    const ri=(n)=>Math.floor(r()*n);
    const sky=['#391448','#652054','#9f2a55','#db394f','#f65b54',sunset,'#ffb569','#ffdf84'];
    for(let n=0;n<8;n++){
       b(0,n*14,240,14,sky[n]);
       for(let i=0;i<22;i++)b(ri(240),n*14-ri(3),ri(7)+2,1,sky[n])
    }
    for(let i=0;i<9;i++){
       const x=ri(230),y=ri(32)+63;
       b(x,y,ri(24)+6,1,day);b(x+5,y-2,6+ri(8),3,day);b(x+19,y,ri(9),1,paper)
    }
    // A sunset cut like a seven-inch record. Thin broken highlights run
    // around the outer grooves and into the orange reflection below.
    const cx=181,cy=87;
    o(cx,cy,57,57,day);o(cx,cy,55,55,dark);o(cx,cy,52,52,ink);
    for(let j=0;j<10;j++)o(cx,cy,49-3*j,49-3*j,j%2?ink:'#2e2244');
    for(let a=3.93;a<5.36;a+=.005)for(let k=23;k<52;k+=2){
       if(Math.abs(a-4.136)>.128&&Math.abs(a-5.153)>.03)continue;
       d(cx+k*Math.cos(a),cy+k*Math.sin(a),k%3?'#613450':'#91344f')
    }
    o(cx,cy,18,18,coral);o(cx,cy,16,16,day);o(cx,cy,9,9,honey);
    o(cx,cy,3,3,dark);d(cx,cy,cream);
    b(0,112,240,99,green);
    for(let i=0;i<41;i++){
       const x=i*6-5,h=ri(17)+5;
       b(x,113-h,10,h+2,i%3?forest:green);
       if(i%6===4){b(x+2,108-h,5,6,forest);l(x+4,102-h,x+4,109-h,dark);d(x+4,101-h,paper)}
       for(let y=113-h;y<112;y+=3)if(ri(3))b(x+2,y+1,ri(2)+1,1,day)
    }
    for(let i=0;i<120;i++){
       const x=ri(240),y=114+ri(67);
       b(x,y,ri(23),1,ri(4)?aqua:mint)
    }
    // Six shore lights. Each gift turns on the lamp at its own address.
    for(let j=0;j<6;j++){
       const x=j*40+20,y=96-j%2*10-(j===4?17:0),lit=side.piers.includes(j);
       b(x-1,y,2,119-y,dark);o(x,119,7,1,forest);
       if(lit){
          o(x,y,6,6,sunset);o(x,y,4,4,day);o(x,y,3,3,milk);d(x-1,y-1,foam);
          for(let a=0;a<9;a++)b(x-6+ri(6),115+2*a,ri(5)+3,1,a%2?day:cream)
       }else{b(x-3,y-3,7,7,dark);b(x-2,y-2,4,4,forest);d(x-1,y-2,ice)}
    }
    const title=[[0,31,0,0,7,0,19,17,19,0,26,0,26,31,19,31,7,14,7,31],
       [6,0,20,0,26,6,26,25,20,31,6,31,0,25,0,6],
       [0,0,26,0,26,7,17,7,17,31,9,31,9,7,0,7],
       [0,0,25,0,25,7,8,7,8,12,22,12,22,18,8,18,8,24,25,24,25,31,0,31],
       [6,0,25,0,25,7,8,7,8,12,21,12,26,17,26,26,20,31,0,31,0,24,18,24,18,19,5,19,0,14,0,5]];
    for(let [dx,dy,col] of [[1,6,ink],[0,4,scarlet],[0,2,sunset],[0,0,paper]]){
       for(let j=0;j<5;j++){
          const shape=title[j];
          const xy=(x,y)=>[8+j*30+x+dx+Math.round((31-y)*.18),30+y+dy-j];
          const list=[];for(let i=0;i<shape.length;i+=2)list.push(xy(shape[i],shape[i+1]));
          p(list,col);
          if(j===1)p([[9,7],[17,7],[18,8],[18,23],[16,24],[9,24],[8,22],[8,8]].map(([x,y])=>xy(x,y)),dx===1?ink:berry)
       }
    }
    type(g,'MARGINAL',16,12,ink,2,2,3);type(g,'MARGINAL',16,10,mint,2,2,3);
    for(let i=0;i<3;i++)b(120-i,12+i*4,39-i*6,2,[paper,day,coral][i]);
    b(176,8,55,15,dark);type(g,'SIDE B',185,12,cream,1,1,2);
    // A stand of microphones between the two players.
    p([[111,174],[113,127],[124,127],[126,174]],ink);
    o(118,126,10,12,dark);b(111,119,15,12,mint);b(113,115,11,20,mint);
    for(let i=0;i<4;i++)b(113,119+i*3,11,1,green);
    b(117,117,2,18,foam);b(117,138,2,33,honey);
    for(const [x,y] of [[12,75],[86,85],[137,69],[212,50],[228,68]]){
       l(x,y-4,x,y+4,milk);l(x-3,y,x+3,y,milk);b(x-1,y-1,3,3,paper)
    }
    const print=g.bitmap(),c=print.getContext('2d');
    Sky.puppets.draw(c,60,212,114,14,'wave',1,0,false);
    Sky.puppets.draw(c,177,214,126,12,'sing',0,0,true);
    const tray=X.grid(240,240),L=tray.line,F=tray.box,Q=tray.poly;
    // Hand-cut keys. Brass thumbtacks spell the actual
    // four notes and the eight white keys follow the player's piano.
    F(0,167,240,73,ink);F(0,169,240,3,coral);
    for(let k=-3;k<11;k++){
       const x=40+20*k,y=173;
       const N=(u,v)=>[Math.round(120+(x+u-120)*(1+v*.008)),y+v];
       Q([N(1,0),N(19,0),N(19,28),N(1,28)],k>=0&&k<8?paper:'#f3bf8e',dark);
       if(k>=0&&k<8&&side.theme.includes(String(k+1))){
          Q([N(1,17),N(19,17),N(19,27),N(1,27)],mint,forest);
          const at=N(8,19),n='CDEFGABC'[k];type(tray,n,...at,ink)
       }
       if(![2,6].includes((k+7)%7))Q([N(14,0),N(26,0),N(26,13),N(14,13)],ink)
    }
    F(0,204,240,36,forest);F(0,206,240,34,aqua);F(0,207,240,30,mint);
    type(tray,'YOU',10,218,ink,2,2,2);type(tray,'ECHO',62,218,ink,2,2,2);
    L(47,224,57,224,scarlet,3);L(52,219,52,229,scarlet,3);
    F(120,213,111,18,dark);
    for(let i=0;i<4;i++){
       const x=124+i*25,k=side.theme[i];
       F(x,214,23,16,i%2?forest:green);
       type(tray,'CDEFGABC'[k-1],x+6,215,paper,2,2);
       if(k==='8')F(x+17,216,2,4,day)
    }
    F(226,220,3,4,sunset);c.drawImage(tray.bitmap(),0,0);
    back=print;last=side.key;return print
 }
 function printB(side){
    const cover=Sky.canvas(2400,2400);
    X.image(cover.getContext('2d'),jacket(side),0,0,2400,2400);
    return cover
 }
 return {sleeve,jacket,printB}
})();
