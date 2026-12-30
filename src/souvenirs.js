'use strict';
// Souvenir views are composed for three crops. Leave the left of the bay
// for the sender, the upper right for the stamp. The strip between rows
// 34 and 90 survives even the widescreen prints used on the smallest phone.
Sky.souvenirs=(()=>{
 const X=Sky.pixel,P=Sky.posters,B=Sky.postbag;
 const dark='#191539',black='#101732',indigo='#353576',plum='#5f3c79',navy='#19436d',denim='#3467ae',
    teal='#127888',lake='#2996ba',mist='#74c7de',ice='#b0fcf6',paper='#fffade',sun='#fff8a2',gold='#ffcb59',
    honey='#ea9132',copper='#b85433',brick='#b33a52',red='#ee4640',cherry='#ff8275',cream='#ffd999',
    green='#25696a',jade='#2d9a72',lime='#8ed44f',violet='#8754d7',rose='#f877ba',berry='#ac4764',
    pearl='#ede6ff',sea='#2f4a91',blue='#407fdd';
 const {cos,sin,PI}=Math;
 function dusk(t,lilac=false){
    const {d,b,o,r,ri,skyline,shine}=t;
    const q=lilac?['#221846','#38307e','#5157ad','#966abc','#ec8e9b','#ffc698']:
       ['#0d1539','#202459','#294285','#36569b','#8a80be','#e38daf'];
    b(0,0,192,124,q[0]);
    for(let j=1;j<6;j++){
       const y=[0,17,31,45,56,67][j];b(0,y,192,124,q[j]);
       for(let i=0;i<192;i+=2){d(i,y-1,q[j]);if(r()<.32)d(i+1,y-2,q[j])}
    }
    for(let j=0;j<120;j++)d(ri(0,191),ri(0,55),j%3?mist:pearl);
    for(let j=0;j<8;j++)shine(ri(5,182),ri(10,51),ice,j%2+1);
    o(84,40,12,12,q[4]);o(84,40,10,10,sun);o(83,39,9,9,paper);
    skyline(3,83,20);
    for(let x=-1;x<192;){
       const h=ri(5,22),w=ri(3,12);b(x,87-h,w,h,indigo);b(x+1,86-h,w-3,2,plum);
       for(let i=0;i<h;i+=3)if(r()<.68)b(x+1,88-h+i,ri(1,Math.max(1,w-2)),1,r()<.42?gold:mist);
       x+=w-1+(w<4?1:0)
    }
    b(0,87,192,37,navy);
    for(let j=0;j<340;j++)b(ri(-1,191),ri(87,124),ri(1,12),1,[denim,indigo,plum,sea][j&3]);
    for(let j=0;j<54;j++)b(85+ri(-18,12),ri(87,118),ri(1,10),1,j%4?rose:sun)
 }
 function bus(t){
    const {o,l,b,p,d,light,shine,pennants}=t;
    dusk(t);
    b(0,92,192,34,plum);b(0,90,192,2,cherry);b(0,93,192,3,black);
    for(let j=0;j<10;j++)b(4+21*j,107,11,1,cream);
    light(17,94,52);light(182,95,50);pennants(19,42,182,45);
    b(75,95,95,3,dark);b(93,98,71,2,dark);b(122,100,38,1,brick);
    p([[62,59],[123,48],[158,49],[163,53],[163,91],[124,92],[63,84]],dark,dark);
    p([[66,59],[124,50],[153,51],[137,55],[66,65]],cherry);
    p([[65,61],[125,54],[126,91],[65,83]],brick);
    p([[65,71],[126,67],[126,83],[65,79]],red);
    for(let j=0;j<6;j++){
       const x=67+9*j,y=62-j;
       b(x,y,8,11+j,indigo);b(x+1,y+1,6,9+j,cream);b(x+1,y+1,2,9+j,honey);
       if(j%3){o(x+4,y+8,2,2,navy);b(x+3,y+9,3,j+1,navy)}
    }
    b(123,52,38,39,red);b(124,52,36,2,cream);
    b(125,55,34,20,dark);b(126,63,32,10,denim);b(129,64,13,9,mist);
    b(146,64,11,9,sea);l(127,70,133,64,ice,2);l(134,71,140,65,ice);
    o(152,69,3,3,dark);d(153,69,gold);b(127,75,31,1,paper);
    for(const x of [137,143]){b(x,56,4,6,gold);b(x+1,57,2,1,dark);b(x+1,59,2,2,dark)}
    b(129,79,26,9,brick);for(let i=0;i<3;i++)b(135,80+2*i,14,1,dark);
    b(121,88,43,3,cream);b(123,91,38,2,brick);
    for(const x of [126,156]){o(x+1,83,4,4,dark);o(x+1,83,3,3,gold);shine(x+1,83,paper,4)}
    for(const [x,y] of [[78,84],[112,89],[153,91]]){
       o(x,y,5,7,black);o(x-1,y,3,4,indigo);o(x-1,y,2,2,cream);d(x-1,y,plum)
    }
    b(175,59,2,39,black);o(176,57,6,6,red);b(172,56,8,2,paper);
    for(let j=0;j<18;j++)b(118+t.ri(-17,48),t.ri(102,117),t.ri(2,9),1,j%3?honey:cherry)
 }
 function rolls(t){
    const {b,p,l,o,d,sky,water,skyline,gull,flock,shine}=t;
    sky(1,73,94,43,7);skyline(1,75,19);water(75,1,94);flock(45,43,plum);
    b(89,57,3,31,plum);l(90,48,90,65,plum);
    p([[91,48],[104,51],[91,54]],red);l(92,51,99,51,paper);
    p([[78,80],[163,81],[178,75],[173,87],[155,97],[89,96]],navy,dark);
    p([[81,82],[164,82],[175,78],[170,87],[91,90]],teal);
    b(96,91,65,3,brick);b(96,91,64,1,red);
    for(let i=0;i<7;i++){o(97+i*10,86,2,2,black);d(97+i*10,85,sun)}
    b(101,56,54,25,plum);
    b(104,57,45,18,brick);b(109,59,41,12,copper);
    for(let j=0;j<2;j++)for(let i=0;i<4;i++){
       const x=106+i*12,y=69+j*8;
       o(x,y,6,4,copper);o(x,y-1,5,3,honey);
       for(let k=0;k<3;k++)l(x-4+k*3,y-1,x-3+k*3,y-3,sun)
    }
    b(96,79,67,2,paper);
    for(let j=0;j<10;j++){
       const x=98+6*j,c=j%2?red:paper;
       p([[x+6,48],[x+11,48],[x+5,58],[x,58]],c);b(x,57,6,3,j%2?brick:cream);o(x+2,60,2,2,c)
    }
    b(103,47,62,2,plum);b(103,46,63,1,gold);
    b(125,43,19,3,copper);o(134,41,11,5,copper);o(134,40,10,5,honey);
    for(let i=0;i<4;i++)l(126+i*4,40,128+i*4,37,sun,2);
    b(158,58,2,21,plum);b(160,65,8,14,berry);b(159,64,10,2,cream);
    for(let a=0;a<3;a++){o(162+a*5,60-a*4,2+a,2+a,cream);d(163+a*5,59-a*4,paper)}
    for(const x of [86,159]){
       o(x,87,6,6,plum);o(x,86,5,5,paper);o(x,86,3,3,navy);
       for(let j=0;j<4;j++)o(x+4*cos(j*PI/2),86+4*sin(j*PI/2),1,1,red)
    }
    for(let j=0;j<41;j++)b(t.ri(71,181),t.ri(97,105),t.ri(1,8),1,j%2?pearl:mist);
    gull(168,46,navy,1.5);shine(174,80,paper,3)
 }
 function flowers(t,glass){
    const {b,l,p,o,shrub,sky,water,skyline,shine,ri}=t;
    if(!glass)dusk(t,true);
    else{sky(2,76,80,37,4);skyline(2,75,17);water(75,2,80)}
    const foliage=glass?[navy,green,jade,lime,sun]:[dark,indigo,green,teal,lake];
    for(let x=0;x<212;x+=15)shrub(x,100,ri(12,22),foliage);
    if(glass){
       b(93,51,65,49,indigo);b(96,47,58,47,navy);
       o(125,61,33,33,indigo);o(125,61,31,31,cream);o(125,61,29,29,navy);
       for(let i=0;i<16;i++){
          const a=i*PI/8,f=s=>[125+sin(a)*s,61+cos(a)*s];
          const [x,y]=f(25);o(x,y,3,3,[ice,rose,gold,blue][i%4]);
          if(i%2)continue;
          const [cx,cy]=f(15),u=5*cos(a),v=-5*sin(a);
          p([f(5),[cx+u,cy+v],f(22),[cx-u,cy-v]],i%4?rose:mist,dark);
          l(cx,cy,...f(19),paper);o(cx,cy,2,2,i%4?gold:ice)
       }
       o(125,61,8,8,dark);o(125,61,7,7,red);
       for(let i=0;i<5;i++)o(125+4*sin(i*1.26),61+4*cos(i*1.26),2,2,rose);
       shine(125,61,sun,4);shine(112,40,paper,5);
       for(const x of [89,161]){
          b(x-3,53,8,43,navy);b(x-1,53,4,42,cream);b(x,56,2,34,honey);
          p([[x-6,54],[x,34],[x+5,54]],teal,navy);l(x-4,52,x-1,40,ice)
       }
    }else{
       for(let i=0;i<28;i++){const x=ri(91,190),y=ri(52,96);shine(x,y,ice,ri(1,2))}
    }
    for(let j=0;j<6;j++){
       const x=85+j*18,y=glass?ri(86,98):[76,60,72,53,68,82][j];
       const w=glass?4:j===3?12:ri(7,9);
       l(x,y,x-3,119,green,2);
       for(let a=0;a<3;a++){
          const s=a%2?-1:1;const u=y+w+a*7;
          p([[x-1,u+6],[x+14*s,u-6],[x+11*s,u+3]],a%2?jade:teal,green);
          l(x,u+5,x+12*s,u-4,lime)
       }
       o(x,y,w+1,w+1,indigo);
       for(let i=0;i<6;i++){
          const a=i*PI/3+.16*j,xx=x+sin(a)*w*.695,yy=y+cos(a)*w*.695;
          o(xx,yy,w*.46,w*.46,glass?rose:ice);o(xx-1,yy-1,w*.32,w*.3,paper)
       }
       o(x,y,w*.46,w*.46,glass?brick:lake);o(x,y,w*.32,w*.32,gold);shine(x,y,sun,2)
    }
    for(let x=0;x<205;x+=13)shrub(x,117,ri(10,19),foliage)
 }
 function wick(t){
    const {b,p,o,l,d,sky,ridge,water,boat,shine,shrub,flock}=t;
    sky(4,75,82,43,9);ridge(4,84,21,17);water(80,4,89);boat(83,85,1);flock(149,49);
    p([[78,103],[98,79],[137,71],[158,80],[189,110]],green,navy);
    for(let j=0;j<56;j++){
       const x=t.ri(91,166),y=81+.012*(x-130)**2+t.ri(0,12);
       o(x,y,t.ri(4,10),t.ri(2,6),[navy,green,jade,teal][j%4])
    }
    p([[111,84],[117,45],[133,45],[140,84]],paper,navy);
    p([[127,45],[133,45],[140,84],[132,84]],mist);
    for(let j=0;j<3;j++){
       const y=49+13*j,a=8+2*j;
       p([[125-a,y],[125+a,y],[126+a,y+6],[124-a,y+6]],red);
       p([[128+j*2,y],[125+a,y],[126+a,y+6],[129+j*2,y+6]],brick)
    }
    b(108,84,35,5,navy);b(109,84,34,2,cream);b(122,74,6,10,navy);o(125,74,3,3,navy);
    for(const y of [57,66]){b(121,y,3,5,navy);d(122,y,ice)}
    b(114,30,22,15,navy);b(116,31,18,10,gold);
    b(119,31,2,11,navy);b(130,31,2,11,navy);
    b(109,43,33,4,indigo);b(109,43,33,1,cherry);b(110,39,31,1,navy);
    for(let i=0;i<9;i++)b(110+i*4,39,1,5,navy);
    p([[111,30],[125,20],[139,30]],red,navy);b(124,16,2,6,navy);o(125,16,2,2,gold);
    p([[125,36],[186,43],[186,49]],sun);shine(125,35,paper,6);
    for(const [x,y,z] of [[66,34,5],[98,51,4],[151,66,3]]){
       o(x,y,z,z+1,brick);o(x-1,y-1,z-1,z,red);b(x-2,y-2,2,z,cream);
       l(x-2,y+z,x,y+z+4,navy);l(x+2,y+z,x,y+z+4,navy);b(x-1,y+z+4,3,2,copper)
    }
    for(let j=0;j<6;j++)shrub(101+9*j,93,t.ri(7,11));
    for(let i=0;i<23;i++)b(t.ri(97,159),t.ri(99,115),t.ri(2,11),1,i%2?red:paper);
    boat(169,101,.83,gold)
 }
 function belfry(t,tide){
    const {sky,b,l,p,o,shine,ridge,arch,masonry,water,flock,windows,ri}=t;
    sky(tide?2:3,75,84,44,4);ridge(tide?2:3,87,26);water(90,tide?2:3);
    flock(57,26);t.house(71,93,27,15,0);t.house(145,94,39,18,0);
    masonry(92,35,64,62,tide?cream:cherry,tide?honey:berry);
    b(94,34,7,64,plum);b(148,34,6,64,plum);
    b(98,35,51,5,berry);t.roof(89,33,70,23,navy,teal,indigo);
    b(122,6,3,10,navy);b(124,6,11,5,tide?red:gold);b(86,34,77,2,gold);
    for(const x of [87,154]){
       b(x,38,7,65,plum);b(x+1,38,3,62,cream);b(x,42,7,2,honey);
       p([[x-2,37],[x+3,23],[x+9,37]],indigo,navy)
    }
    if(tide){
       for(const [n,c] of [[28,indigo],[26,gold],[24,navy],[22,mist],[21,ice],[19,paper]])o(124,63,n,n,c);
       for(let j=0;j<60;j++){
          const a=PI*j/30,x=sin(a),y=-cos(a);
          if(j%5===0)l(124+x*16,63+y*16,124+x*19,63+y*19,navy,2);
          else t.d(124+x*19,63+y*19,teal)
       }
       for(let j=0;j<18;j++)b(115+j,70+Math.round(sin(j*.69)),1,3,teal);
       o(124,72,2,2,gold);
       l(124,63,115,55,navy,2);l(124,63,138,56,navy,2);l(124,63,130,48,red);o(124,63,2,2,copper);
       shine(106,47,paper,4)
    }else{
       arch(124,91,23,51,dark,gold);
       arch(124,89,20,46,indigo,plum);
       b(108,49,33,4,copper);b(108,49,33,1,cream);b(122,43,5,14,plum);b(124,47,1,12,honey);
       o(124,80,5,5,copper);o(122,80,3,3,gold);
       o(124,64,11,12,honey);
       p([[113,63],[135,63],[138,73],[142,77],[106,77],[110,73]],gold);
       p([[129,55],[134,60],[138,73],[142,77],[130,77]],copper);
       b(105,76,39,4,honey);b(105,76,39,1,sun);b(110,72,28,2,copper);
       b(116,61,4,9,sun);l(118,60,121,57,sun,2);shine(118,62,paper,4);
       for(const s of [-1,1]){
          l(124+16*s,59,124+19*s,55,sun,2);l(124+15*s,63,124+19*s,62,sun)
       }
    }
    b(87,91,76,3,navy);b(89,91,73,1,gold);windows(95,95,9,1,4,8,7,9,plum,gold);
    for(let i=0;i<45;i++)b(ri(85,168),ri(103,123),ri(1,11),1,i%4?navy:cream);
    t.pennants(1,39,86,35);t.pennants(159,38,208,54)
 }
 function cinema(t,moon){
    const {o,b,p,l,d,ri,shine,light}=t;
    dusk(t,true);
    b(73,91,123,31,dark);
    for(const x of [81,173]){b(x,27,5,82,plum);light(x,72,36);b(x+1,48,2,39,cream)}
    for(let i=0;i<6;i++){
       b(84-i,31+i,89+2*i,61-2*i,[dark,rose,brick,honey,gold,black][i])
    }
    b(89,37,79,49,black);
    b(89,38,79,24,indigo);b(89,58,79,10,sea);
    for(let i=0;i<65;i++)d(ri(90,165),ri(40,62),i%2?ice:mist);
    for(let i=0;i<15;i++){
       o(87+i*6,33,1,1,sun);o(87+i*6,89,1,1,sun);
       if(i<8)for(let x of [85,171])o(x,40+i*6,1,1,sun)
    }
    b(89,67,79,19,navy);
    for(let j=0;j<75;j++)b(ri(90,161),ri(69,84),ri(2,6),1,j%3?denim:mist);
    if(moon){
       for(const [r,c] of [[15,violet],[13,gold],[12,sun],[11,paper]])o(130,54,r,r,c);
       o(126,48,3,3,sun);o(137,58,2,2,sun);o(129,57,2,2,sun);
       for(let j=0;j<8;j++)b(ri(120,127),69+2*j,ri(5,14),1,j%2?sun:gold);
       t.boat(105,78,.64);t.shine(152,51,pearl,3)
    }else{
       p([[102,67],[151,67],[155,64],[148,76],[109,76]],red,dark);
       b(108,57,37,11,cream);b(109,53,24,6,paper);b(103,65,43,3,paper);
       b(117,46,6,9,red);b(116,45,8,2,black);
       t.windows(110,59,7,1,3,5,5,5,navy,lake);
       for(let i=0;i<5;i++)b(110+i*8,70,3,2,sun);
       for(let i=0;i<18;i++)b(ri(97,145),ri(77,83),ri(1,9),1,i%2?cherry:ice)
    }
    for(let j=0;j<2;j++)for(let i=0;i<11;i++){
       const x=76+i*11+j*6,y=100+j*11;
       o(x,y-4,4,4,navy);o(x,y-3,4,4,black);
       o(x,y+3,6,5,red);b(x-6,y+3,12,7,brick);b(x-5,y+5,10,5,berry)
    }
    for(const x of [36,176])shine(x,31,gold,3)
 }
 const art=[null,bus,null,rolls,t=>flowers(t,false),t=>flowers(t,true),null,wick,t=>belfry(t,false),t=>belfry(t,true),null,cinema];
 function plate(k,film=1){
    if(!art[k])return P.plate(B.stories[k>>1].art);
    const moon=k===11&&film===2;
    return X.sprite('pier photo '+k+(moon?'B':''),192,124,s=>art[k](P.tools(s,k),moon),7349+107*k)
 }
 function photo(c,p,k,x,y,w,h){
    const img=plate(k,p.marks[k]?.film),z=Math.max(w/192,h/124);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    X.image(c,img,x+w/2-96*z,y+h/2-62*z,192*z,124*z);c.restore()
 }
 // The printed collection is safe to share. The PNG contains no
 // seed, save file, nickname, route code, browser ID or clock reading.
 const number=k=>String(k+1).padStart(2,'0');
 function caption(p,k){
    const who=B.person(k>>1),m=p.marks[k],v=B.choice(k);
    if(!m)return B.unlocked(p,k>>1)?v.title:who+'  /  Sealed';
    return v.place
 }
 function position(p,k){
    const a=p.marks[k].shop,grid=n=>Sky.rules.spots[n].name;
    const pier=grid(Sky.quay.piers[k>>1].n);
    return B.person(k>>1).toUpperCase()+'   /   PIER '+pier+(a?'   /   SHOP '+grid(a.n):'')
 }
 function picture(c,p,k,x,y,w,h,stamp){
    photo(c,p,k,x,y,w,h);
    // Portraits are posed at the edge of the print, away from the subject.
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    const size=Math.round(Math.min(h*1.154,w*.607));
    const cx=x+w*(h<w*.396?.213:.275);
    Sky.puppets.draw(c,cx,y+h+.124*size,size,B.host(k>>1),k%2?'heart':'wave',1,0,true);
    c.restore();
    const d=stamp;
    Sky.mailbox.stamp(c,x+w-.421*d,y+.428*d,d,k>>1,k,.119)
 }
 function print(p){
    const canvas=Sky.canvas(2400,1800),c=canvas.getContext('2d');
    const {text}=Sky.ink,pen='#212453',seaInk='#205477',orange='#b84438',stock='#fffbea';
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const W=2400,H=1800,stampCount=p.order.length,field='#f7e6bb';
    box(0,0,W,H,field);
    // Two-color airmail border and a faint overprint below each photograph.
    for(let turn=0;turn<4;turn++){
       const a=[W,H,W,H][turn];
       c.save();c.translate(turn===1||turn===2?W:0,turn>=2?H:0);c.rotate(turn*PI/2);
       for(let i=0;i<Math.floor((a-42)/42);i++)for(let j=0;j<5;j++)box(i*42+20-3*j,6+j*4,24,4,i%2?'#387db2':'#e4543e');
       box(27,33,a-54,3,pen);
       c.restore()
    }
    text(c,'Postcards from Meridian Bay',77,142,97,pen,'italic','left',1480,-.85);
    text(c,'SOUVENIR  SERIES   /   CITY  '+number(p.tours),81,77,26,orange,'number','left',851,5);
    text(c,'STAMPS',1788,84,26,seaInk,'number','center',276,5);
    text(c,number(stampCount-1)+' / 12',1788,145,56,pen,'bold','center',265);
    Sky.badge.logotype(c,1935,70,382);
    box(76,213,2247,4,pen);box(76,222,2247,2,pen);
    for(let k=0;k<12;k++){
       const i=k>>1,earned=!!p.marks[k],x=76+(k%4)*570,y=258+Math.floor(k/4)*466,w=537,h=425;
       const textColor=earned?pen:'#886a60';
       box(x+7,y+8,w,h,'#c6a97c');box(x-2,y-2,w+4,h+4,earned?pen:'#b99c6e');
       box(x,y,w,h,earned?stock:'#f0dbaf');
       if(earned){
          box(x+14,y+14,w-28,278,pen);picture(c,p,k,x+17,y+17,w-34,272,94);
          text(c,position(p,k),x+20,y+329,25,orange,'number','left',w-104,1.37)
       }else{
          c.save();c.setLineDash([13,11]);c.lineWidth=4;c.strokeStyle='#c4a57c';c.strokeRect(x+18,y+18,w-36,270);c.restore();
          c.save();c.globalAlpha=.18;Sky.puppets.head(c,x+w*.5,y+138,182,B.host(i),false);c.restore();
          text(c,'UNPOSTED',x+w/2,y+250,25,textColor,'number','center',338,5);
          text(c,B.person(i).toUpperCase(),x+20,y+329,25,textColor,'number','left',w-104,1.2)
       }
       text(c,number(k),x+w-21,y+327,30,textColor,'number','right',82,1.1);
       text(c,earned?caption(p,k):B.choice(k).title,x+19,y+381,44,textColor,'italic','left',w-39)
    }
    box(76,1655,2247,3,pen);
    text(c,stampCount===12?'All twelve, signed and stamped.':'Room for '+(12-stampCount)+' more.',77,1707,36,pen,'bold','left',845);
    for(let i=0;i<12;i++){
       const x=1072+i*24;box(x,1692,17,26,p.marks[i]?i%2?orange:seaInk:'#c6a97c')
    }
    text(c,'CLUB   88    /    MERIDIAN   BAY   POST',2320,1707,28,seaInk,'number','right',826,3);
    return canvas
 }
 async function save(g,a){
    if(a.busy||!g.post.order.length)return;
    const n=g.post.order.length;
    a.busy=true;
    try{
       const open=g.wire.previewSheet||g.wire.download;
       if(!open)throw Error('PNG download unavailable');
       await open(print(g.post),'Effective-Brick-Postcards-'+number(n-1)+'.png');
       a.tip='PNG ready';Sky.game.cue(g,'shutter')
    }catch{
       a.tip='Could not save';Sky.game.cue(g,'disabled')
    }finally{
       a.busy=false;g.wire.change?.(g)
    }
 }
 function wall(c,g,m,w,h){
    const {text,icon}=Sky.ink,{button,hit}=Sky.layout,z=Sky.enamel;
    const a=g.overlay,p=g.post,cols=m?2:4,gap=m?9:12,pad=m?14:20,base=m?71:82;
    const footer=h-(m?68:74),d=(w-pad*2-(cols-1)*gap)/cols,b=(footer-base)/(12/cols)-gap;
    const pointed=g.hover?.startsWith('letters.card.')||g.focus?.startsWith('letters.card.');
    for(let k=0;k<12;k++){
       const i=k>>1,id='letters.card.'+k,ok=B.unlocked(p,i),earned=!!p.marks[k],hot=ok&&(id===g.focus||id===g.hover||!pointed&&a.pick===k);
       const press=ok&&g.held===id,x=pad+k%cols*(d+gap),y=base+Math.floor(k/cols)*(b+gap)+(press?2:hot?-2:0);
       const col=earned||hot?dark:ok?'#d7edff':'#91abd8';
       z.button(c,x,y,d,b,hot?'yellow':earned?'paper':ok?'navy':'black',3,1.92,press);
       const hh=b-(m?31:36);
       if(earned)picture(c,p,k,x+6,y+6,d-12,hh,m?29:38);
       else{
          c.save();c.globalAlpha=ok?.76:.4;
          Sky.puppets.head(c,x+d*.5,y+hh*.51+6,m?52:78,B.host(i),false);c.restore();
          icon(c,ok?B.choice(k).icon:'lock',x+d-26,y+22,23,col);
          text(c,number(k),x+14,y+20,15,col,'number','left',40)
       }
       text(c,caption(p,k),x+d/2,y+b-(m?15:17),m?15.8:17.5,col,'bold','center',d-15);
       hit(g,id,x,y,d,b,(earned?'Read '+B.person(i)+'’s reply, '+B.choice(k).place:ok?'Try '+B.choice(k).title:'Help '+B.person(i-1)+' first'),!ok)
    }
    const col=footer+24,saveW=m?172:222,n=p.order.length;
    text(c,a.tip||(n===12?'Complete set!':n+' / 12 stamped'),pad+7,col,m?19.2:22.5,'#fff0aa','bold','left',m?203:239);
    if(!m)text(c,n===12?'Pick a card to read the reply.':'Choose a route or a reply.',w/2,col,18.6,'#cae2ff','regular','center',322);
    button(c,g,'letters.save',w-pad-saveW,footer,saveW,52,a.busy?'Working…':'View PNG','lime','camera',m?18:20,a.busy||!n,'Preview and save your collection as a picture (K)')
 }
 return {plate,photo,print,picture,save,wall}
})();
