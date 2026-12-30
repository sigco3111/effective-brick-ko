'use strict';
// The painted scroll behind the opening screen. The water, harbor,
// train, lamp and actors are independently animated. All art sits on
// a 576 by 288 pixel grid independent of text and button resolution.
Sky.coast=(()=>{
 const X=Sky.pixel,W=576,H=288;
 const D='#151339',violet='#30275d',G='#3e3669',berry='#633966',brick='#b64346',
       wine='#8c394f',red='#ec5038',orange='#ff7842',fire='#ffad4b',maize='#ffce56',
       milk='#fff8c9',cream='#ffe798',apricot='#ffce8b',rose='#f99183',pink='#fb90af',
       umber='#a46064',walnut='#5a385a',peach='#ffac72',cyan='#97e8e4',teal='#31b4bc',
       copper='#b25342',gold='#ffdd72',sun='#ffffd1',steel='#456190',water='#336a9d',air='#a8c7eb',plum='#62305a';
 const col=(a,b,f)=>{
    const ca=parseInt(a.slice(1),16),cb=parseInt(b.slice(1),16);
    return '#'+[16,8,0].map(i=>Math.round(((ca>>i)&255)*(1-f)+((cb>>i)&255)*f).toString(16).padStart(2,'0')).join('')
 };
 function ramp(p,ratio){
    const u=Math.min(.999,Math.max(0,ratio))*(p.length-1);
    return col(p[Math.floor(u)],p[Math.floor(u)+1],u%1)
 }
 const horizon=163;
 function back(g){
    const {dot:d,box:b,line:l,poly:p,oval:o,rand:r}=g,{ri}=Sky.posters.tools(g,1);
    const colors=['#1a3377','#3965ab','#7384ce','#ae87cb','#e491ab','#ff9d8e','#ffbc8b','#ffda96','#ffecaa'];
    const solar=['#344b87','#516ca7','#9880bc','#d58aba','#ff9b94','#ffb779','#ffd971','#ffed8c','#fffdb8'];
    const cm=Array.from({length:56},(_,j)=>{
       const a=ramp(colors,j/55),b=ramp(solar,j/55);
       return Array.from({length:18},(_,v)=>col(a,b,v/17))
    });
    const bayer=[0,9,2,11,12,4,15,5,3,10,1,8,14,6,13,7];
    for(let y=0;y<=horizon;y++){
       const u=y/horizon*55;
       for(let x=0;x<W;x++){
          const n=bayer[(x&3)+(y&3)*4]/16;
          const j=Math.min(55,Math.floor(u+n*.896));
          const k=Math.floor(Math.max(0,1-Math.abs(x-308)/146)*16+n);
          d(x,y,cm[j][k])
       }
    }
    for(let j=0;j<141;j++){
       const x=ri(0,W),y=ri(0,74);
       d(x,y,j%2?air:cream);
       if(j%23===5){b(x-1,y,3,1,cream);b(x,y-1,1,3,milk)}
    }
    function pinkCloud(x,y,n,k){
       const line=y,parts=[],upper=['#574c96','#9466a2','#cd79a1','#eb8a96'][k],
          lower=['#8f69a0','#d779a7','#fc919c','#ffa07d'][k],
          sunward=['#cb7eab','#ff98a2','#ffb48c','#ffdc8a'][k];
       for(let i=0;i<n;i++){
          const a=ri(4,14),h=ri(3,8)+Math.ceil(9*Math.sin(Math.PI*i/n));
          parts.push([x,y,a,h]);x+=ri(6,13);y+=ri(-2,1)
       }
       for(let [u,v,a,h]of parts)o(u+2,v+1,a+1,Math.round(h*.67),sunward);
       for(let [u,v,a,h]of parts)o(u,v,a,Math.round(h*.67),lower);
       for(let [u,v,a,h]of parts)o(u-1,v-2,a-1,Math.max(1,Math.floor(h*.57)),upper);
       b(parts[0][0]-18,line,Math.max(4,x-parts[0][0]+16),3,lower);
       for(let i=0;i<n;i++)b(ri(parts[0][0]-26,x),ri(y-2,line+6),ri(5,20),1,i%3?lower:sunward)
    }
    for(let x of [-10,130,434])pinkCloud(x,25,14,0);
    pinkCloud(215,63,8,1);pinkCloud(410,57,14,1);pinkCloud(54,80,10,2);
    o(308,125,36,36,'#ffda76');o(308,125,32,32,'#ffef95');o(308,125,30,30,sun);
    for(let i=0;i<26;i++){
       const v=ri(95,146),x=ri(252,348);
       if(Math.abs(x-310)>20||v>123)b(x,v,ri(9,34),ri(1,2),i%2?gold:cream)
    }
    pinkCloud(175,103,8,3);pinkCloud(434,97,14,2);pinkCloud(356,98,4,3);
    pinkCloud(195,121,9,3);pinkCloud(14,112,17,2);
    for(const [x,y]of [[18,50],[83,29],[340,76],[245,84],[376,57],[388,75],[298,67],[274,100],[418,110],[482,26]]){
       b(x,y,12,1,rose);b(x+5,y-1,13,1,pink);b(x-3,y+1,10,1,peach);b(x+24,y-1,6,1,cream)
    }
    for(let j=0;j<3;j++){
       const q=['#e58790','#b26991','#85568b'][j],lit=['#ffb490','#e397a5','#bd78a1'][j];
       for(let x=0;x<W;x++){
          const t=x+j*11,y=Math.round(124+j*12+Math.sin(t/27)*8+Math.sin(t/14)*3+Math.sin(t/5)*2+ri(-1,1)+17*Math.exp(-Math.abs(x-308)*.027));
          b(x,y,1,165-y,q);if(x%3!==0)b(x,y,1,ri(1,3),lit)
       }
    }
    for(let x=0;x<W;){
       const y=ri(140,159),w=ri(3,11);
       b(x,y,w,163-y,'#86528a');b(x,y,2,163-y,'#cd7b97');b(x,y,w,1,rose);
       if(w>6)b(x+1,y-4,2,4,umber);
       if(w>9)b(x+2,y-7,1,7,brick);
       for(let j=0;j<3;j++)b(x+1,y+3+3*j,w-3,1,ri(0,2)?'#bd6796':peach);
       x+=w
    }
    for(let y=0;y<125;y++){
       const c=ramp(['#fb8687','#b6729c','#7167a9','#4669a1','#254f85','#253b78','#232657'],y/123);
       const a=y+horizon;b(0,a,W,1,c);
       for(let x=0;x<W;){
          x+=ri(2,19);
          const w=ri(2,12),d=Math.abs(x-308),light=d<20+Math.sin(y*.64)*16+y*.395;
          const t=light?(r()>.5?apricot:milk):r()>.66?'#e394af':r()>.5?'#9e79ba':'#635ea2';
          if(y<53||r()>.53)b(x,a,w,1,t)
       }
    }
    for(let i=0;i<42;i++){
       const v=ri(164,221),w=ri(4,21),x=ri(291,311);
       b(x,v,w,1,i%2?sun:gold)
    }
    function block(x,y,w,z,lit,mid,low){
       const h=z-y,u=Math.floor(w*.49);
       b(x,y,w,h,low);b(x+w-u,y,u,h,mid);
       b(x+w-1,y,2,h,lit);b(x,y,w+1,1,lit);
       b(x+Math.floor(u*.58),y-2,u,2,mid);b(x+u,y-3,3,3,lit);
       for(let v=y+4;v<z-1;v+=5)for(let j=x+2;j<x+w-2;j+=3)b(j,v,1,2,r()>.69?cream:mid);
       for(let j=x+w-u;j<x+w-2;j+=3)b(j,y+2,1,h-2,low)
    }
    for(let q of [0,1])for(let x=-12;x<(q?271:289);){
       const w=ri(5,16),h=ri(8,44)+Math.round(36*Math.exp(-Math.abs(211-x)*.075));
       const y=162-h+q*13;
       block(x,y,w,166,q?rose:peach,q?'#94608d':'#c37696',q?'#483f7a':'#82568e');
       x+=w+ri(-1,2)
    }
    block(224,83,11,126,peach,'#ac618c','#754789');block(221,91,18,138,peach,'#885183','#584482');
    block(218,107,24,153,peach,berry,G);
    b(228,68,2,15,peach);b(226,78,6,5,plum);b(228,64,2,4,milk);
    b(0,161,274,2,wine);
    for(let x=0;x<345;x+=29){
       b(x,149,5,33,violet);b(x+4,149,1,31,umber);b(x-2,149,9,5,berry);
       l(x+5,162,x+12,153,berry,2);l(x+29,162,x+22,153,berry,2);b(x-4,180,13,2,D)
    }
    b(0,146,356,6,G);b(0,146,356,1,apricot);b(0,148,356,1,berry);
    for(let x=4;x<316;x+=5)b(x,151,2,2,violet)
 }
 function point(g){
    const {dot:d,box:b,line:l,poly:p,oval:o}=g;
    const {ri,tree,shrub,pine,house,light}=Sky.posters.tools(g,2);
    const darks=[D,'#243563','#334e7c','#756092','#bb7697'];
    // The last cable car passes behind the headland.
    const rock=[G,'#514573','#73567e','#9c5c7d'];
    for(let y=0;y<31;y++){
       for(let x=316;x<576;x+=9){
          const a=ri(2,12),v=165+ri(0,18),k=ri(0,3);
          b(x,v,a,1,k===2?rose:rock[k])
       }
    }
    p([[306,171],[331,158],[343,132],[360,116],[384,117],[399,128],[421,124],[440,136],[463,129],[502,145],[541,120],[575,124],[575,182],[334,182]],violet);
    for(let i=0;i<60;i++){
       const x=ri(331,575),v=Math.round(140+11*Math.cos(x*.047)+ri(0,12));
       p([[x-14,v+17],[x-4,v-2],[x+12,v+1],[x+18,v+14]],rock[ri(0,3)])
    }
    p([[310,172],[325,154],[335,153],[350,127],[386,118],[425,165]],G);
    for(let x=316;x<576;x+=ri(6,13)){
       const y=x<378?Math.round(178-(x-316)*.69)+ri(0,11):ri(158,178);
       const a=ri(9,15);
       p([[x-a,y],[x-a*.42,y-a],[x+a*.4,y-a-3],[x+a,y],[x+a,y+6],[x-4,y+5]],rock[ri(0,2)]);
       p([[x-a,y],[x-a*.42,y-a],[x+a*.4,y-a-3],[x,y-a+4]],x<360?rose:umber)
    }
    for(let i=0;i<23;i++){
       const x=ri(385,575);pine(x,146,ri(24,61),G,'#926292')
    }
    // Red and ivory lighthouse, copper rail and Fresnel glass.
    const L=368;
    for(let j=0;j<69;j++){
       const span=Math.round(9+j*.0864),redBand=(j>=13&&j<27)||(j>=41&&j<54);
       const colors=redBand?[cream,orange,red,brick,wine]:[sun,milk,apricot,umber,berry];
       const a=L-span,y=56+j;
       b(a-1,y,span*2+3,1,violet);
       b(a,y,2*span+1,1,colors[4]);b(a,y,Math.round(span*1.69),1,colors[3]);
       b(a,y,Math.round(span*1.17),1,colors[2]);b(a,y,Math.round(span*.61),1,colors[1]);
       b(a,y,Math.round(span*.177),1,colors[0]);
       if(j%6===0)d(L+(j%4===0?4:0),y,colors[1])
    }
    for(const [x,v] of [[365,62],[371,74],[364,91],[363,105]]){
       b(x,v,4,7,wine);b(x,v,3,6,violet);b(x+1,v+1,1,4,maize);b(x-1,v+6,6,1,berry)
    }
    b(366,17,2,18,violet);b(367,18,1,13,apricot);o(367,20,2,2,cream);
    p([[368,24],[378,21],[384,24],[381,26],[385,29],[376,27],[368,30]],red,brick);l(369,25,376,23,milk);
    b(358,38,21,18,violet);b(360,39,17,13,fire);b(361,39,12,12,milk);
    b(363,39,6,12,sun);b(372,39,3,12,maize);b(360,39,2,12,gold);
    for(let a=0;a<4;a++)b(358+a*6,39,1,13,berry);
    b(354,37,28,3,violet);p([[354,37],[368,24],[382,37]],brick,plum);
    p([[355,37],[367,25],[368,37]],red);p([[355,37],[367,25],[361,37]],fire);b(353,37,30,1,peach);
    b(352,53,33,4,violet);b(350,53,37,1,apricot);b(355,57,27,2,berry);
    for(let x=352;x<386;x+=4)b(x,47,1,6,G);
    b(351,47,35,1,G);b(352,47,12,1,peach);b(354,56,18,1,brick);
    for(let x of [341,345,355,381,387,396]){
       pine(x,135,ri(18,28),violet,'#684979')
    }
    house(376,134,23,14,3,apricot,red);house(349,138,22,15,3,rose,brick);
    for(let x=338;x<380;x+=10)shrub(x,139,ri(5,9),darks);
    for(let x=392;x<576;x+=ri(16,23))house(x,159,ri(17,27),ri(16,40),3,ri(0,1)?apricot:rose,ri(0,1)?brick:violet);
    for(let x=364;x<576;x+=16)house(x,164,16,ri(9,19),3,ri(0,1)?rose:peach,red);
    for(let x=348;x<576;x+=16)shrub(x,166,ri(7,14),darks);
    // A stone pier, reflections and the distant ferry ramp.
    b(343,175,233,4,berry);b(343,175,233,1,peach);
    for(let x=342;x<W;x+=11){b(x,175,2,9,D);b(x,181,8,1,steel)}
    for(let x=385;x<W;x+=45)light(x,175,14,D);
    for(let x=344;x<574;x+=19){
       b(x,171,2,6,D);b(x-1,169,4,3,fire);b(x,169,2,2,cream);
       for(let j=0;j<9;j++)b(x+ri(-2,2),185+ri(0,14),ri(1,4),1,j%3?rose:fire)
    }
    // The ferry slip below the point.
    for(let i=0;i<8;i++)b(313+i*4,169-Math.floor(i*.5)*3,5,2,umber);
    for(const a of [324,339,351])b(a,161,1,14,plum);
    b(319,172,42,3,violet);b(319,172,42,1,apricot);
    b(326,163,13,8,peach);b(326,161,13,4,red);b(333,166,4,5,D);
    b(323,163,19,1,cream);d(333,162,maize)
 }
 function front(g){
    const {dot:d,box:b,line:l,poly:p,oval:o}=g;
    const {ri,shrub,tree,pine}=Sky.posters.tools(g,3);
    const night=[D,'#1d2454','#313576','#464c8c','#745785'];
    // Boardwalk vanishing section. Pool of warm light under the lamppost.
    p([[246,288],[364,228],[575,222],[575,287]],'#5d476b');
    for(let y=229;y<H;y++){
       let left=364-(y-228)*1.96;
       let a=(y-229)/59;
       b(left,y,W,1,ramp([berry,umber,G,violet],a));
       if(y%6===0||y===229)b(left,y,W,1,D);
       if(y%6===1)b(left,y,W,1,y>263?'#866785':rose);
       for(let j=0;j<6;j++)b(ri(left,W),y,ri(3,19),1,y%5?G:violet)
    }
    l(246,287,364,227,D,3);l(248,285,364,226,rose);
    for(let x=390;x<577;x+=54)l(x,229,x-22,288,violet);
    for(let x=354;x<W;x+=32){
       b(x,207,5,23,D);b(x,207,2,22,G);b(x-1,205,7,4,violet);
       b(x-1,205,6,1,rose);b(x+2,210,2,8,G)
    }
    b(354,211,230,3,D);b(356,211,230,1,umber);b(354,221,230,2,D);
    // Rope and heavy timber posts at the near end.
    const post=(x,y)=>{
       b(x-6,y,13,37,D);b(x-5,y,5,36,violet);b(x-5,y,2,36,'#71476d');
       o(x,y,7,3,D);o(x,y-1,6,2,umber);b(x-4,y-2,7,1,peach);
       for(let i=0;i<3;i++){
          l(x-7,y+5+i*3,x+6,y+7+i*3,berry,2);l(x-7,y+5+i*3,x+4,y+7+i*3,peach)
       }
    };
    const rope=(x,y,a,z)=>{
       let u=x,v=y;
       for(let j=1;j<=30;j++){
          const q=j/30,f=Math.round(x+(a-x)*q),h=Math.round(y+(z-y)*q+Math.sin(q*Math.PI)*15);
          l(u,v,f,h,D,3);l(u,v,f,h,umber);u=f;v=h
       }
    };
    rope(272,251,332,220);rope(192,270,272,251);post(333,210);post(271,240);
    rope(410,244,486,257);post(410,233);
    for(let j=0;j<7;j++)pine(489+j*15,227,ri(73,159),D,G);
    for(let j=0;j<7;j++)tree(491+j*14,241,ri(45,87),night);
    for(let x=416;x<W;x+=23)shrub(x,251,ri(13,26),night);
    for(let x=405;x<W;x+=14)shrub(x,278,ri(11,19),[D,'#131b46','#242762','#334484','#4e579c']);
    for(let x=0;x<271;x+=14)shrub(x,289+Math.floor(Math.sin(x*.085)*7),ri(14,27),night);
    // Tall cast-iron lantern.
    const a=449;
    b(a-4,141,8,104,D);b(a-3,141,1,104,umber);b(a-2,142,2,101,violet);
    for(const k of [148,153,224]){b(a-6,k,12,4,D);b(a-5,k,9,1,G)}
    b(a-7,228,14,16,violet);b(a-8,242,16,5,D);
    p([[434,115],[464,115],[459,140],[439,140]],D);
    p([[437,117],[461,117],[457,137],[441,137]],fire);
    p([[438,117],[457,117],[454,135],[442,135]],cream);
    b(443,121,7,12,sun);b(452,119,2,17,peach);
    l(443,117,445,136,berry);l(456,117,454,135,G,2);
    p([[432,115],[443,106],[449,101],[460,110],[467,115]],violet,D);
    l(434,114,448,101,rose);l(448,103,446,114,umber);
    b(432,114,35,3,D);b(433,114,25,1,peach);b(447,97,4,6,D);o(449,97,3,3,violet);
    b(437,138,23,4,D);b(437,138,17,1,rose);b(444,141,11,5,violet);
    // Foreground grasses growing between the paving slabs.
    for(let j=0;j<120;j++){
       const x=ri(389,555),y=ri(260,294)-Math.round((x-389)*.21),c=[D,'#2e356c','#484480'][j%3];
       l(x,y,x+ri(-8,8),y-ri(4,14),c,2);
       if(j%3===0){b(x,y,2,2,rose);d(x,y-1,apricot)}
    }
 }
 function scout(g,blink=false){
    const {oval:o,line:l,box:b,dot:d,poly:p}=g;
    // Coated boots, warm mittens and a little satchel of city plans.
    const cap='#ce383d';
    b(16,48,22,11,D);
    for(const x of [14,29]){
       b(x+1,56,10,10,D);b(x+1,56,8,7,steel);
       b(x+1,59,9,3,teal);b(x,61,9,2,cream);
       o(x+4,66,8,4,D);o(x+3,65,7,3,berry);b(x-2,65,10,2,G);
       b(x-2,64,4,1,rose);b(x-1,68,9,1,apricot)
    }
    o(28,48,16,13,berry);o(28,46,16,13,brick);
    o(25,46,14,12,red);o(19,47,7,8,orange);
    b(25,43,2,15,walnut);b(11,53,27,3,wine);b(13,53,25,1,fire);
    for(const y of [44,49,55]){d(26,y,cream);d(27,y,fire)}
    p([[33,38],[43,32],[49,34],[50,54],[45,59],[36,58]],walnut,D);
    b(42,37,9,16,brick);b(40,35,11,6,fire);b(42,36,8,4,maize);b(41,42,8,4,peach);
    b(43,40,3,7,berry);b(43,41,3,3,milk);
    l(31,38,36,54,umber,2);l(32,38,37,54,maize);
    o(11,45,6,8,wine);o(10,44,5,7,orange);o(8,45,4,4,maize);
    o(40,48,7,6,wine);o(39,47,6,6,red);o(36,49,5,5,gold);
    p([[9,45],[17,46],[21,43],[26,46],[31,44],[34,53],[25,55],[18,53],[12,54]],milk,G);
    l(17,46,19,53,peach);l(26,46,25,54,peach);l(15,50,23,46,teal);l(22,47,27,52,teal);
    l(27,48,29,50,cap);l(27,50,29,48,cap);b(13,49,2,2,steel);
    // Collar and head.
    o(27,38,18,6,D);o(26,37,18,6,water);o(24,37,16,4,teal);b(14,39,17,2,cyan);
    o(27,26,21,16,copper);o(26,25,20,16,fire);
    o(24,25,19,15,maize);o(19,26,14,11,gold);o(14,25,7,6,'#fff394');
    o(33,33,4,2,rose);o(11,32,3,2,peach);
    for(const x of [14,27]){
       if(!blink){o(x,28,2,3,D);b(x-1,25,3,7,D);b(x-1,25,2,2,milk);d(x+1,30,steel)}
       else{b(x-2,28,5,2,D);d(x-1,27,D)}
    }
    b(19,33,5,2,wine);b(20,35,3,1,orange);d(18,32,wine);d(24,32,wine);
    // Knit cap, ribbed brim and pom-pom.
    o(30,13,17,9,D);o(29,13,16,8,cap);o(27,14,12,8,red);
    for(let j=0;j<6;j++)l(18+3*j,8,11+6*j,19,j%2?brick:orange);
    b(11,17,33,5,brick);b(8,18,38,4,wine);b(7,17,37,4,red);
    b(9,16,33,1,orange);b(9,17,19,1,fire);b(31,17,6,5,maize);d(33,19,milk);
    b(39,20,7,4,brick);b(10,20,22,1,orange);
    o(39,6,6,5,berry);o(39,5,5,4,cream);o(37,4,3,3,milk);
    g.trim(D,true);g.trim(D)
 }
 function finch(g,pose){
    const {oval:o,line:l,box:b,dot:d,poly:p}=g;
    for(let j=0;j<2;j++){
       const x=j?27:8,y=pose?8:16;
       p([[x,15],[j?35:1,y-4],[j?33:3,y+4],[x,21]],gold,D);
       l(x,17,j?34:2,y+1,orange,2);l(x,19,j?33:3,y+2,teal)
    }
    b(18,2,1,6,D);o(18,2,2,2,red);d(17,1,milk);
    o(18,19,9,8,steel);o(18,18,8,7,cyan);b(14,20,12,7,brick);
    b(13,19,12,7,milk);l(13,19,19,23,wine);l(19,23,24,19,wine);d(19,22,red);
    o(18,12,11,8,orange);o(18,11,11,7,maize);o(17,10,9,5,cream);o(17,13,9,6,D);
    b(13,11,2,5,cyan);b(20,11,2,5,cyan);d(13,11,milk);d(20,11,milk);
    p([[15,17],[18,19],[20,17]],fire);g.trim(D)
 }
 function train(g){
    const {box:b,line:l,poly:p}=g;
    for(let x=1;x<136;x+=27){
       b(x,4,26,8,berry);b(x+1,3,25,8,'#ff7955');b(x+2,2,23,1,cream);
       b(x+1,4,25,5,steel);b(x+1,10,25,1,rose);b(x+3,12,4,2,D);b(x+21,12,4,2,D);
       for(let j=0;j<5;j++)b(x+j*5+1,5,4,3,j%2?apricot:milk);
       b(x+12,4,2,7,wine)
    }
    p([[133,3],[142,3],[149,9],[149,11],[133,11]],red);
    p([[137,4],[142,4],[146,8],[137,8]],violet);b(145,9,4,1,milk);b(138,12,8,1,D)
 }
 function balloon(g){
    const {box:b,line:l,oval:o,poly:p}=g;
    o(15,12,12,12,wine);o(14,12,11,12,red);
    p([[5,19],[25,19],[18,29],[12,29]],brick);p([[5,19],[14,19],[14,28]],orange);
    o(15,12,8,12,cream);o(15,12,4,12,red);o(14,10,3,10,orange);
    for(const x of [12,18])l(x,25,x,33,berry);
    b(11,31,9,4,violet);b(12,32,3,2,maize);b(10,30,10,1,peach);
    b(6,6,2,4,cream);b(13,4,2,2,gold)
 }
 const stills={back,point,front,train,balloon};
 const plate=name=>X.sprite('sky-'+name,...({train:[151,14],balloon:[30,37]}[name]||[W,H]),stills[name],30198);
 function actors(c,t,x,y,k=1,friend=false){
    const blink=(t+.813)%4.631;
    const a=X.sprite('dock-dot'+(blink<.159),58,75,g=>scout(g,blink<.159));
    const wing=Math.sin(t*15.39)>0;
    const f=X.sprite('dock-finch'+wing,38,30,g=>finch(g,wing));
    const v=Math.round(2.8*Math.sin(t*2.12)),bob=Math.round(1+Math.sin(t*2.3));
    X.image(c,f,x-28*k,y+(7+v-(friend?13:0))*k,33*k,26*k);
    X.image(c,a,x,y+bob*k,58*k,(75-bob)*k)
 }
 function draw(c,w,h,t,settings={}){
    const ratio=w/h,m=ratio<1.145;
    let k=Math.max(w/W,h/H),x=-(k*W-w)*.5,y=-(k*H-h)*.49;
    if(settings.view){[k,x,y]=settings.view}
    else if(m){
       if(settings.breakAt){
          const edge=settings.breakAt;
          k=Math.max(w/299,edge/175);x=w*.5-323*k;y=edge-175*k;
          c.fillStyle=Sky.enamel.grad(c,0,0,w,h,['#1f2265','#4769a0','#604080','#181840'],44);
          c.fillRect(0,0,w,h)
       }else{k=Math.max(w/246,h/H);x=w*.5-348*k;y=(h-H*k)*.13}
    }
    if(settings.framed){
       k=Math.max(w/320,h/154);x=w*.72-365*k;y=h*.5-k*89
    }
    c.save();c.translate(x,y);c.scale(k,k);
    const paint=(name,u=0,v=0)=>{
       const a=plate(name);X.image(c,a,u,v,a.width,a.height)
    };
    paint('back');
    const z=(t*11+294)%563-151;
    c.save();c.beginPath();c.rect(0,0,351,148);c.clip();
    paint('train',Math.floor(z),133);
    c.restore();
    // A ferry moving in the reverse direction.
    const vessel=X.sprite('windjammer',49,45,g=>Sky.posters.tools(g,0).boat(23,37,2,milk));
    X.image(c,vessel,Math.floor(507-((t*3.32+224)%645)),Math.round(158+1.42*Math.sin(t*1.69)),49,45);
    paint('point');
    for(let i=0;i<3;i++){
       const u=[253,393,329][i]+Math.floor(Math.sin(t*.08+i)*11.3),v=[59,35,72][i]+Math.round(Math.cos(t*.635+i*2)*3.1);
       const a=plate('balloon'),w=[30,17,10][i],pos=settings.balloons?.[i]||[u,v,w];
       if(pos[2]>0)X.image(c,a,pos[0],pos[1],pos[2],Math.round(pos[2]*1.23))
    }
    // Opposed light cones sweep around Wick Light.
    const wash=(x,y,r,c1,c2)=>{
       const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c1);a.addColorStop(1,c2);
       c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2)
    };
    const a=Math.sin(t*.776+.42);
    c.save();c.translate(368,44);c.scale(a,1);
    const b=c.createLinearGradient(0,0,177,0);b.addColorStop(0,'#fff49495');b.addColorStop(1,'#fffcdb00');
    c.fillStyle=b;c.beginPath();c.moveTo(0,-3);c.lineTo(183,-14);c.lineTo(183,18);c.lineTo(0,3);c.fill();c.restore();
    wash(368,44,19,'#fffbd9ce','#fff37b00');
    paint('front');
    wash(448,124,38,'#ffd7769d','#ffa74800');
    for(let j=0;j<43;j++){
       const u=(71*j+221)%544+12,v=j%2?7+(j*511%75):174+j*7%34;
       const f=Math.max(0,Math.sin(j*7.47+t*(j%2?.941:2.736))-.57);
       if(f>.04){c.globalAlpha=Math.min(1,f*2.3);Sky.enamel.glint(c,u,v,f>.348?1:.58);c.globalAlpha=1}
    }
    const base=!settings.breakAt||m?270.5:Math.min(270.5,(h-y)/k-7.5);
    const mag=Math.min(1,Math.max(.59,(base-139)/107));
    if(!settings.empty&&(!m||!settings.breakAt)){
       if(base<246){
          const plank=X.sprite('pier-sill',141,21,g=>{
             for(let j=0;j<4;j++){
                const u=6-2*j;
                g.box(u,j*5,126+j*5,6,D);g.box(u+1,j*5+1,125+j*5,3,berry);
                g.box(u+2,j*5+1,71,1,rose);g.box(12+j*12,j*5+2,9,1,G)
             }
          });
          X.image(c,plank,288,Math.floor(base-7),141,21)
       }
       actors(c,t,343,base-88.5*mag,1.18*mag,settings.waiting)
    }
    c.restore();
    if(m&&settings.breakAt){
       const mix=c.createLinearGradient(0,settings.breakAt,0,settings.breakAt+106*k);
       mix.addColorStop(0,'#2e245f00');mix.addColorStop(1,'#211d59');
       c.fillStyle=mix;c.fillRect(0,settings.breakAt,w,h-settings.breakAt)
    }
    return {k,x,y,base,mag}
 }
 return {draw,actors,plate,scout,finch,ramp}
})();
