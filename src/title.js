'use strict';
// The harbor doubles as the storefront and pause screen. The same menu
// handles a fresh arrival, a saved city and a paused flight of cards.
Sky.title=(()=>{
 const X=Sky.pixel,Z=Sky.enamel,L=Sky.layout,R=Sky.rules,I=Sky.ink;
 const {icon,text}=I,{button,small,hit}=L;
 const milky='#fff9d8',warm='#ffe18c',dark='#1d1643';
 function options(g){
    const s=g.s,history=s.history.length||g.stats.wins;
    if(g.front==='new')return [
       ['mode2','Discovery','walk','Fast build'],
       ['mode0',R.modes[0].title,'city','Timed'],
       ['mode1',R.modes[1].title,'trophy','Hard'],
       ['replay','Replay this deck','card',''],
       ['homeTitle','Back','left','Esc']
    ];
    return [
       ['ok',history?'Continue city':'Build a city','helmet','Enter'],
       ['passes','Free roam','walk','T'],
       ...(Sky.letters?[['letters',g.post.unread>=0?'New reply':Sky.letters.waiting(g)>=0?'Opening day':Sky.postbag.pending(g.post)>=0?'New letter':'Letters','letter','V']]:[]),
       ...(Sky.club?[['club','Club 88','club','G']]:[]),
       ['radio','Rides & radio','radio','L'],
       ['charter',g.charter?'Resume charter':'Meridian Charter','flag','J'],
       ['cityTitle',history?'New game':'Game modes','card','']
    ]
 }
 function handle(g,id){
    if(id==='cityTitle'||id==='homeTitle'){
       g.front=id==='cityTitle'?'new':'';g.frontPick=0;
       g.hover=g.focus=g.held=null;g.wire.change?.(g);Sky.game.cue(g,'page');return true
    }
    if(g.front!=='new'&&id==='depart'){
       if(g.pending||g.trip||!Sky.game.perform(g,'tour'))return false;
       g.trip.cameFrom='menu';return Sky.carriage.lastTrain(g)
    }
    if(g.front!=='new'&&id==='pierGuest'){
       const i=visitor(g);
       if(i<0||!Sky.letters.visit(g,i))return false;
       g.trip.cameFrom='menu';return true
    }
    if(id==='okTitle'){Sky.game.perform(g,'ok');return true}
    if(id==='titleHow'){g.helpReturn='menu';Sky.game.page(g,'help');g.helpTab=0;return true}
    return false
 }
 function key(g,k){
    const items=options(g),n=items.length;
    let i=items.findIndex(a=>a[0]===(g.focus||g.hover));
    if(i<0)i=g.frontPick||0;
    if(k==='arrowup'||k==='arrowdown'||k==='w'||k==='s'){
       i=(n+i+(k==='arrowup'||k==='w'?-1:1))%n;
       g.frontPick=i;g.hover=null;g.focus=items[i][0];Sky.game.cue(g,'move');return true
    }
    if((k==='arrowleft'||k==='arrowright'||k==='a'||k==='d')&&g.front!=='new'){
       const next=k==='arrowright'||k==='d',inPins=i>=2&&i<n-1;
       i=inPins?2+((i-2+(next?1:n-4))%(n-3)):next?2:n-2;
       g.frontPick=i;g.hover=null;g.focus=items[i][0];Sky.game.cue(g,'move');return true
    }
    if((k==='escape'||k==='backspace')&&g.front==='new')return handle(g,'homeTitle');
    if(k==='enter'||k===' ')return Sky.game.perform(g,g.focus||items[i]?.[0]||'ok');
    if(k==='g'&&Sky.club)return Sky.game.perform(g,'club');
    if(k==='x'&&g.front!=='new')return handle(g,'depart');
    if(k==='p'&&g.front!=='new')return handle(g,'pierGuest');
    if(k==='n')return handle(g,'cityTitle');
    return null
 }
 function pointer(c,x,y,scale){
    const a=X.sprite('ship-selection',16,18,g=>{
       g.poly([[1,1],[14,9],[1,16]],'#f3733b',dark);
       g.poly([[2,2],[12,9],[2,14]],'#ffd447');g.line(2,3,9,8,'#fff8b5');
       g.line(4,5,4,10,'#fff7cc');g.trim(dark)
    });
    X.image(c,a,x-8*scale,y-9*scale,16*scale,18*scale)
 }
 // Two miniature scenes sit along the lower edge of their respective
 // tickets. They share a vanishing line and a four-frame lighting pass.
 function platform(city,f){
    return X.sprite('dest-'+city+'-'+f,92,44,p=>{
       const {dot,box,line,oval,poly}=p,ink='#18163e',deep='#2b2760',rice='#fffae0',
          yellow='#ffcd42',orange='#ef7337',blue='#397cca',sky='#89edff',red='#da3940';
       const cl=city?'#fff4ac':'#cdf2ff';
       for(const [x,y]of [[27,17],[82,10],[52,8]]){
          box(x-6,y,14,2,cl);box(x-2,y-1,7,2,cl);box(x,y-2,3,2,rice);box(x-9,y+1,4,1,cl)
       }
       if(city){
         // Sunlit tower blocks and a working truss crane.
         for(const [x,y,w]of [[14,33,8],[21,29,7],[30,27,10],[74,24,13],[80,20,5],[86,34,5]]){
            box(x,y,w,40,'#f78a3f');box(x+1,y+1,w-4,36,'#ffae44');
            for(let j=y+3;j<41;j+=3)box(x+1,j,w-2,1,'#ffdd6b')
         }
         const tower=(x,y,w,roof=false)=>{
           box(x-1,y-1,w+2,46,ink);box(x,y,w,45,'#335699');box(x,y,w*.63,45,blue);
           box(x,y,w,2,rice);box(x,y,1,40,'#ffd469');
           for(let j=y+3;j<44;j+=4){
              for(let a=2;a<w;a+=3)box(x+a,j,2,2,(j*3+a+x)%11<3?yellow:a<w*.63?sky:'#778bc9')
           }
           if(roof){
              box(x-1,y-2,w+2,2,deep);box(x-1,y-3,w+2,1,rice);
              box(x+1,y-7,w-2,5,deep);box(x+2,y-7,w-5,4,sky);
              box(x+5,y-12,1,7,deep);dot(x+5,y-12,f<2?rice:red)
           }
         };
         tower(29,33,10);tower(37,22,12,true);tower(47,29,9);
         tower(54,35,14);tower(78,32,10);
         box(59,23,19,11,'#3c304b');box(60,24,18,9,orange);box(60,24,12,9,'#ffb849');
         box(58,22,21,2,deep);box(59,22,18,1,rice);
         for(let k=0;k<3;k++){
             box(60+k*6,26,4,6,deep);box(61+k*6,27,3,4,'#63add5')
         }
         for(let k=0;k<2;k++){
            box(70+k*5,7,2,35,'#862f36');line(70+k*5,7,70+k*5,41,orange)
         }
         for(let k=0;k<7;k++){
            line(71,8+k*5,75,13+k*5,'#842943');line(71,8+k*5,75,8+k*5,'#fdd957')
         }
         line(48,9,73,1,deep);line(73,1,84,9,deep);box(72,2,2,8,orange);
         box(44,8,43,5,'#69223d');box(44,8,43,1,rice);box(44,11,43,1,orange);
         for(let k=0;k<10;k++)line(45+k*4,9,47+k*4,11,yellow);
         box(81,12,6,6,ink);box(81,12,5,5,red);box(81,12,5,2,orange);
         box(68,8,7,8,deep);box(69,9,5,5,'#ffae3e');box(69,10,3,3,sky);dot(69,10,rice);
         const by=f===0?19:f===2?21:20;
         line(54,12,54,by,ink);line(51,by,54,by-3,ink);line(57,by,54,by-3,ink);
         box(49,by,11,6,deep);box(50,by+1,9,4,red);box(50,by+1,8,2,orange);
         box(52,by+2,2,1,deep);box(55,by+2,2,1,deep);dot(54,by+3,rice);
         for(const [x,y]of [[12,43],[21,41],[26,42],[54,43],[77,41],[82,42],[89,39]]){
            oval(x,y,6,7,'#19576a');oval(x-1,y-2,5,5,'#459c71');oval(x-2,y-4,3,3,'#b5d858')
         }
         box(20,43,72,1,deep);
       }else{
         // The bay road, with cypress shadows and a two-tone cab.
         oval(67,20,12,12,'#fff7cb');oval(67,21,10,10,'#ffdb80');box(54,23,30,2,sky);
         poly([[12,35],[32,21],[48,29],[53,24],[75,33],[91,18],[93,44],[8,44]],'#4bc2df');
         poly([[27,22],[32,21],[35,24],[33,24],[32,23],[27,25]],rice);
         poly([[9,39],[32,30],[70,37],[92,23],[92,44],[9,44]],'#269392');
         for(const [x,y,k]of [[38,16,13],[23,26,10],[79,17,12],[84,4,17],[90,10,17]]){
            box(x,y,1,40,deep);
            for(let i=0;i<3;i++){
               const u=y+k*.4*i,v=k*(.38+.05*i);
               poly([[x,u],[x-v,u+k*.82],[x+v,u+k*.82]],deep);
               poly([[x,u],[x-v,u+k*.71],[x-1,u+k*.56]],'#3ebb9a');
               line(x,u,x-v+.5,u+k*.63,'#a7e782')
            }
         }
         poly([[0,44],[46,35],[91,35],[91,44]],'#232154');
         line(4,43,48,35,'#77cbfb');line(16+f*4,43,28+f*4,41,'#ffd966');line(61+f*4,41,74+f*4,41,yellow);
         const z=f%2;
         box(49,16+z,12,4,ink);box(50,16+z,10,3,yellow);box(52,17+z,6,1,ink);
         poly([[32,29],[42,26],[46,19],[65,19],[73,26],[76,27],[77,37],[29,37],[29,33]],ink);
         poly([[31,30],[42,27],[47,20],[64,20],[72,27],[75,28],[75,36],[30,36]],'#b72a42');
         poly([[30,33],[32,29],[44,26],[47,20],[63,20],[69,27],[58,35],[30,35]],'#ff553a');
         poly([[43,27],[48,21],[56,21],[53,27]],sky,deep);
         poly([[56,27],[58,21],[64,21],[70,27]],'#4a95cb',deep);
         line(48,23,52,21,rice);line(58,22,65,22,sky);
         box(34,29,17,1,'#ffa35f');box(46,20,17,1,rice);box(31,32,6,3,yellow);box(31,32,4,2,rice);
         box(50,31,6,3,yellow);box(51,31,4,2,rice);box(37,32,12,2,deep);box(38,35,9,2,'#fdce96');
         box(74,30,2,4,red);box(58,30,12,3,'#ffeb9b');
         for(let i=0;i<6;i++)box(58+i*2,30+i%2,2,2,deep);
         for(const x of [39,57,71]){
           oval(x,37,4,4,ink);oval(x,37,2,2,'#97c5e7');dot(x,37,deep)
         }
         box(28,35,26,2,deep);box(29,35,24,1,'#9ecbd8');
         box(47,24,1,2,ink);box(49,24,1,2,ink);
         for(const [x,y]of [[86,36],[11,36],[80,41]])box(x+f*2,y,4,1,'#9cf7fa')
       }
    })
 }
 // Collectible pins in the launcher's bottom rail.
 function pin(id){
    return X.sprite('lapel-'+id,34,30,p=>{
       const {dot,box,line,oval,poly}=p,ink='#19183d',blue='#21417c',milk='#fff9df',gold='#ffce40',lemon='#ffff9e',terra='#cc3343',tide='#44a2df';
       if(id==='letters'){
          poly([[3,12],[16,3],[30,12],[30,25],[3,25]],'#cb714d',ink);
          box(7,4,19,16,ink);box(8,5,17,15,milk);
          for(let i=0;i<3;i++)box(10,8+i*3,12-2*i,1,'#987798');
          poly([[4,12],[17,19],[29,12],[29,25],[4,25]],'#f4c678','#9b444c');
          poly([[4,24],[16,16],[29,24]],'#fff2b0','#c77a5a');box(5,24,24,1,'#ffdd96');
          line(4,12,14,17,milk);line(19,17,29,12,milk);
          oval(16,18,4,4,'#742748');oval(16,17,4,4,terra);oval(15,16,3,2,'#ff5c38');
          box(14,15,3,1,lemon);box(16,17,1,2,'#8e2140');
       }else if(id==='club'){
          box(16,2,2,5,lemon);box(13,4,8,3,'#c77db8');
          oval(17,16,11,10,ink);oval(17,16,10,10,'#392c7f');
          const col=['#7553e8','#c14bd1','#ff90e6','#588aff','#4ee6fa','#c7fcff','#fffde2'];
          for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
             if(i*i+j*j>5)continue;
             const x=17+Math.round(3.66*i),y=16+Math.round(3.66*j);
             const k=6-Math.floor(Math.hypot(i+1,j+1)*1.53);
             box(x-1,y-1,3,3,col[k]);dot(x-1,y-1,col[Math.min(k+2,6)])
          }
          line(6,6,6,14,lemon);line(3,10,9,10,milk);box(5,9,3,3,milk);
          line(28,17,28,23,'#ff9eed');line(26,20,30,20,milk);
       }else if(id==='radio'){
          line(20,14,29,3,milk);box(28,3,2,2,terra);box(7,5,15,7,ink);
          box(8,6,13,5,'#abebff');box(10,8,9,4,null);
          box(5,10,24,15,ink);box(4,11,25,13,'#dd5a3b');box(4,11,23,12,gold);box(5,11,21,1,milk);
          oval(11,18,5,5,ink);oval(11,18,4,4,blue);oval(11,18,2,2,tide);
          box(18,13,8,4,ink);box(19,14,6,2,'#8ff5db');box(22,14,1,2,terra);
          for(let i=0;i<2;i++){
             oval(20+i*5,20,2,2,'#90334b');oval(20+i*5,19,1,1,milk)
          }
       }else{
          poly([[3,24],[13,19],[28,22],[30,25],[5,26]],'#2856a7',ink);
          poly([[3,23],[12,18],[24,19],[30,23],[19,25]],'#49cc8a');
          line(5,23,13,20,lemon);
          box(10,5,2,16,'#a95248');box(10,6,1,14,milk);oval(11,5,2,2,gold);dot(10,4,milk);
          poly([[12,6],[20,4],[29,6],[25,11],[29,15],[21,13],[12,16]],terra,ink);
          poly([[12,6],[19,4],[22,6],[21,13],[12,15]],'#ff693d');
          line(12,6,20,4,'#ffd37e');box(16,8,3,3,gold);box(17,7,1,5,milk);box(15,9,5,1,lemon)
       }
       p.trim(ink);p.trim('#9be2ff')
    })
 }
 function destinations(c,g,l,items,x,y,w,h,t,pick){
    const m=l.mobile,s=g.s,has=s.history.length||g.stats.wins,mode=R.modes[s.mode].title;
    const gap=Math.round(h*.033),big=h*.283,ride=h*.233,rail=h-big-ride-2*gap;
    const ar=R.openCity(s);
    const head=ar?'Keep building':has?'Continue city':'Build a city';
    const sub=has?ar?R.uses(s)+4+' districts   /   Free build':mode+'   /   '+s.progress+' of 100':
       s.mode===2?'Swipe cards to reach utopia.':mode+'   /   '+s.days+' days left';
    function ticket(first,top,hh){
       const [id,lab,ic,key]=items[first?0:1],active=pick===(first?0:1),held=g.held===id;
       const title=first?head:'Free roam',body=first?sub:'Walk, drive or fly.';
       const v=first?'yellow':'blue',hover=g.hover===id||g.focus===id;
       const u=first?hh*.33:hh*.36,margin=m?23:32,tx=x+margin+(hover?4:0);
       const hi=hh-9+(held?5:0),base=top+(held?6:0);
       // Keep the art at an integer source aspect even on a short screen.
       const iw=Math.min(w*.463,hi*92/44),left=x+w-iw-5;
       const max=left-tx+iw*.093;
       X.fill(c,x+4,top+6,w,hh,'#1113358f',20);
       if(active)X.fill(c,x-3,top-3,w+6,hh+6,first?'#fffbe3':'#97ffff',19);
       Z.button(c,x,top,w,hh,v,7,3.65,held);
       c.save();X.contour(c,x+5,base+5,w-10,hh-16,12);c.clip();
       const frame=g.still?0:Math.floor(t*(first?2.35:active?7.7:3.5))%4;
       X.image(c,platform(first,frame),left,base+hh-10-iw*44/92,iw,iw*44/92);
       c.restore();
       Z.letter(c,title,tx,base+hi*.371,u,first?dark:milky,'italic','left',max,3.1,first?'#fff4ad':'#161e57');
       const bodyFont=m?Math.min(20,hh*.199):Math.min(22,hh*.195);
       const ty=base+hi*.716;
       if(first)text(c,body,tx+2,ty,bodyFont,'#55223a','bold','left',max-3);
       else Z.letter(c,body,tx+2,ty,bodyFont,'#d4fcff','bold','left',max-3,2.3,'#162660');
       if(active){
          pointer(c,x+1+(g.still?0:Math.round(Math.cos(t*4)*2)),top+hh*.487,m?1.76:2.1);
          if(!m&&hover)Z.keycap(c,x+w-(first?79:43),top+10,key,first,26)
       }
       hit(g,id,x,top,w,hh,title+'. '+body+' ('+key+')')
    }
    ticket(true,y,big);ticket(false,y+big+gap,ride);
    const top=y+h-rail;
    Z.window(c,x,top,w,rail,'deep',true,false);
    const rx=x+9,rw=w-18,bottom=m?Math.min(64,rail*.371):Math.min(73,rail*.379);
    const cH=rail-bottom-12,n=items.length-3,cell=rw/n;
    for(let i=0;i<n;i++){
       const [id,label,ic,key]=items[i+2];
       const at=rx+i*cell,mid=at+cell*.5,hot=pick===i+2;
       const pressed=g.held===id,ty=top+9+(pressed?3:0);
       if(i)X.fill(c,at-1,ty+12,2,cH-22,'#99cbff4d',1);
       if(hot)Z.button(c,at+3,top+9,cell-6,cH,'blue',4,2.4,pressed);
       const w0=Math.min(cell*.77,cH*.696),dy=hot&&!g.still?2.3*Math.sin(t*5)-2:0;
       X.image(c,pin(id),mid-w0*.5,ty+cH*.334-w0*15/34+dy,w0,w0*30/34);
       const note=id==='letters'&&label!=='Letters';
       if(note){
         I.disk(c,mid+w0*.312,ty+cH*.171,11,'#f34231',milky,2.1);
         text(c,'!',mid+w0*.312,ty+cH*.168,17.5,milky,'number','center')
       }
       if(hot&&!m)Z.keycap(c,at+cell-31,ty+6,key,true,21);
       const name=id==='charter'?(g.charter?'Resume':'Charter'):id==='radio'?'Radio':label;
       Z.letter(c,name,mid,ty+cH*.796,m?21:23,hot?warm:milky,'bold','center',cell-10,2.7,dark);
       hit(g,id,at,top+8,cell,cH,label+' ('+key+')')
    }
    const bx=x+17,bw=(w-46)*.5,bt=top+rail-bottom+2;
    const ht=bottom-16;
    button(c,g,'cityTitle',bx,bt,bw,ht,has?'New game':'Game modes','navy','deck',m?18.8:21,false,'Game modes (N)');
    button(c,g,'vault',bx+bw+12,bt,bw,ht,'Save & share','navy','link',m?18.8:21,false,'Save and share (U)')
 }
 function modes(c,g,l,items,x,y,w,h,t,pick){
    const m=l.mobile,edge=20,top=y+59,hh=(h-136)/4;
    Z.window(c,x,y,w,h,'deep');
    Z.letter(c,'New game',x+edge+12,y+33,m?23:27,milky);
    text(c,'MERIDIAN BAY',x+w-edge-12,y+33,15.1,'#bce8ff','number','right',w*.43,1.47);
    const blurb=['No deadline. Reach 100 progress.','Three phases. Beat the clock.','Higher targets and fewer days.','Start over with the same cards.'];
    for(let i=0;i<4;i++){
       const [id,name,ic,tag]=items[i],active=pick===i,held=g.held===id,ty=top+i*hh;
       const mx=x+edge+64,tw=w-2*edge-82;
       if(active){
          Z.button(c,x+edge,ty,w-2*edge,hh-4,'yellow',5,2.3,held);
          pointer(c,x+edge,ty+hh*.46,1.68)
       }else if(i>0&&pick!==i-1)Z.rule(c,x+edge+6,ty-3,w-2*edge-12);
       icon(c,ic,x+edge+33,ty+hh*.46,Math.min(38,hh*.507),active?dark:milky);
       Z.letter(c,name,mx,ty+hh*.289,Math.min(29,hh*.372),active?dark:milky,'italic','left',tw,2.43,active?'#fff2a8':'#141238');
       text(c,blurb[i],mx,ty+hh*.676,Math.min(19.5,hh*.26),active?'#51243e':'#d6f2ff','bold','left',tw);
       hit(g,id,x+edge,ty,w-2*edge,hh-4,name+'. '+blurb[i])
    }
    button(c,g,'homeTitle',x+edge,y+h-69,w-2*edge,50,'Back','navy','left',20)
 }
 function dock(c,x,y,k){
    const planks=X.sprite('home-pier',112,33,p=>{
       const {box,line,poly,oval}=p,edge='#19173c';
       poly([[0,16],[87,16],[110,32],[0,32]],edge);
       for(let i=0;i<5;i++){
          const j=17+i*3;
          box(0,j,87+i*4.25,2,i%2?'#593858':'#77415c');
          box(0,j,62-i*3,1,i<2?'#db7161':'#ab5a54');
          box(6+i*11,j,12,1,'#ffa657');box(63+i*2,j,3,2,edge)
       }
       for(let j=0;j<2;j++){
          const n=j?82:22;
          box(n,4,8,17,edge);box(n+1,5,5,14,'#743555');
          box(n+1,5,2,12,'#c15b55');oval(n+4,4,4,2,'#ffb867');
          oval(n+4,4,2,1,'#9d525d');
          box(n-1,8,10,3,edge);box(n,8,7,2,'#db785a');
          box(n,8,5,1,'#ffde8e')
       }
       for(let a=-28;a<=0;a+=28){
          line(a+8,10,a+17,14,edge,2);line(a+16,14,a+25,9,edge,2);
          line(a+8,10,a+17,13,'#fba570');line(a+17,13,a+25,9,'#fba570')
       }
       oval(55,24,25,3,edge)
    });
    X.image(c,planks,x-40*k,y-23*k,k*112,k*33)
 }
 // The departure board hangs from the lamp on the pier. No overlay:
 // pressing it steps into a train, then brings you back to this same dock.
 function sign(lit,hot){
    return X.sprite('platform-clock/'+Number(lit)+'/'+Number(hot),69,25,p=>{
       const {box:b,line:v,dot:d}=p;
       const ink='#131331',case1=hot?'#fff1a3':'#fb9c50',case2=hot?'#f9883a':'#ba4953',trim='#442451',
         gold=hot?'#fffbc2':'#ffd059',lamp='#fffcde',steel='#7fa4cf',mid='#253664';
       for(const x of [4,60]){
          b(x,0,5,6,ink);b(x+1,1,3,4,trim);b(x+1,1,1,3,case1);
          d(x+3,1,steel)
       }
       b(2,4,65,21,ink);b(0,6,69,17,ink);
       b(2,5,65,18,case2);b(1,7,67,14,case2);b(2,5,65,2,case1);b(3,5,36,1,lamp);
       b(2,7,65,14,trim);b(3,7,63,14,ink);b(4,8,61,5,hot?'#4a3561':'#292349');
       b(3,21,63,1,case1);b(1,8,1,11,case1);
       // A little electric multiple unit, two lamps and a rail fork.
       b(6,9,11,8,steel);b(7,8,9,9,lamp);b(6,10,11,6,gold);
       b(7,10,9,4,mid);b(9,11,2,2,steel);b(12,11,3,2,'#9edeff');
       b(8,9,7,1,case2);b(8,15,2,1,lamp);b(13,15,2,1,lamp);b(8,16,7,1,case1);
       v(9,17,7,19,lamp);v(14,17,16,19,lamp);b(8,18,8,1,steel);
       b(20,9,1,10,'#56406a');
       // Six by nine condensed LED numerals with staggered top bars.
       for(const x of [23,41]){
          b(x+2,9,2,10,gold);b(x+1,10,1,2,gold);b(x,11,1,1,gold);b(x,18,5,1,gold);
          b(x+7,9,5,2,gold);b(x+6,10,2,2,gold);b(x+11,10,2,4,gold);
          b(x+7,13,5,2,gold);b(x+6,14,2,5,gold);b(x+7,17,6,2,gold);
          b(x+2,9,2,1,lamp);b(x+7,9,5,1,lamp)
       }
       for(const y of [11,15])b(37,y,2,2,lit?lamp:'#af604e');
       b(56,13,7,2,lit?gold:case1);v(60,10,63,13,gold,2);v(63,14,60,17,gold,2);
       b(4,23,61,1,trim);b(4,21,14,1,'#ffe08d')
    })
 }
 function visitor(g){
    if(!g.post?.order?.length||!Sky.letters.enabled(g))return -1;
    const B=Sky.postbag,piers=[...new Set(g.post.order.map(B.owner))];
    const parcel=piers.filter(i=>B.parcel(g.post,i)>=0);
    // Each new city gives a different recipient a turn at the dock.
    return parcel.length?parcel[g.post.tours%parcel.length]:piers[0]
 }
 function ticketTip(c,g,l,x,y,name,width){
    const u=Math.floor(Math.max(width/2+8,Math.min(l.W-width/2-8,x)));
    y=Math.max(29,Math.round(y));
    X.fill(c,u-width*.5-3,y-22,width+6,46,'#170f35',10);
    X.fill(c,u-width*.5,y-19,width,39,'#fff4c9',8);
    Z.letter(c,name,u,y,21,dark,'bold','center',width-16,1.6,'#fffce6')
 }
 function arrivals(c,g,l,t,view,i,berth){
    const m=l.mobile,{k,x,y}=view;
    const greet=i>=0,signHot=L.hover(g,'depart'),palHot=L.hover(g,'pierGuest');
    let u,v,w,ax,ay,z;
    if(m){
       if(!berth)return;
       const {dx,base,scale,top,edge}=berth;
       ax=dx+74*scale;ay=base;z=scale*63;
       const gap=edge-(greet?ax+z*.46:dx+scale*60);
       w=Math.min(170,gap-7,(base-57-top)*69/25);
       u=edge-w*.5-6;
       v=Math.floor(Math.max(top,Math.min(base-57-w*25/69,top+(base-top-95)*.48)));
       if(w<102)w=0
    }else{
       w=k*69;u=Math.min(x+449*k,l.W-w/2-7);v=y+k*149;
       ax=x+325*k;ay=y+k*(view.base+1);z=55*k*view.mag
    }
    if(w>0){
       const r=w/69,left=Math.round(u-w*.5);
       c.save();c.translate(left,Math.round(v));c.scale(r,r);
       const lamp=(m?34.5:(x+449*k-left)/r),dy=m?0:-6;
       if(m){
          // An enamel sign on its own timber post, behind the ticket rail.
          const end=Math.ceil((berth.base-v+12)/r);
          c.fillStyle='#151534';c.fillRect(31,17,7,end-17);
          c.fillStyle='#46315d';c.fillRect(32,18,4,end-18);
          c.fillStyle='#ec8468';c.fillRect(32,19,1,end-19);
          c.fillStyle='#171538';c.fillRect(4,0,61,4);c.fillStyle='#98575a';c.fillRect(5,0,59,1)
       }else{
          c.fillStyle='#171538';c.fillRect(Math.min(5,lamp),dy,Math.max(64,lamp)-Math.min(5,lamp)+1,4);
          c.fillRect(5,dy,3,-dy+2);c.fillRect(61,dy,3,-dy+2);c.fillStyle='#73436b';c.fillRect(5,dy,58,1);
          c.fillStyle='#ea8252';c.fillRect(5,dy,24,1)
       }
       X.image(c,sign(g.still||t%1.53<.91,signHot),0,g.held==='depart'?1:0,69,25);c.restore();
       hit(g,'depart',left-2,v-1,w+4,Math.max(42,r*25+3),'Ride the 12:12 with Echo (X)')
    }
    if(greet&&z>35){
       const B=Sky.postbag,a=B.host(i),phase=(t+1.03+i*.41)%7,be=Math.floor(t*3.76)%2;
       const pose=palHot||phase<2.63?'wave':phase<2.76||phase>6.34&&phase<6.5?'blink':'idle';
       const height=Math.round(z),down=g.held==='pierGuest',dy=down?3:0;
       const gift=B.parcel(g.post,i)>=0;
       c.save();c.translate(Math.round(ax),Math.round(ay-z*.063));c.scale(z*.32,z*.059);
       I.disk(c,0,0,1,'#171337c8');c.restore();
       Sky.puppets.draw(c,ax,ay,height-dy,a,pose,be,0,m);
       const label='Visit '+B.person(i)+'’s pier'+(gift?' and play '+B.giftLabel(B.parcel(g.post,i)):'')+' (P)';
       hit(g,'pierGuest',ax-z*.4,ay-z,z*.8,z,label);
       if(palHot&&!signHot)ticketTip(c,g,l,ax,ay-z-13,B.person(i)+'’s pier   ›',167)
    }
    if(w>0&&signHot)ticketTip(c,g,l,u,v-19,'Ride with Echo   ›',194)
 }
 function screen(c,g,l){
    const m=l.mobile,{W,H}=l,stage=g.front==='new',t=g.still?1.6:g.now;
    const s=g.s,items=options(g);
    const w=m?Math.min(W-34,510):Math.min(533,W*.37);
    const h=m?Math.min(477,Math.max(386,H*.513)):Math.min(526,H*.556);
    const start=m?(W-w)*.5:Math.max(40,(W-Math.min(W,1840))*.5+Math.min(W*.068,120));
    const y=m?Math.min(H-h-22,H*.57):(H-h)*.752;
    const logoWidth=m?Math.min(W-25,510,(y-52)*1.865):Math.min(w*1.165,642);
    const logoX=start+(w-logoWidth)*.5,logoY=m?Math.max(14,Math.min(50,(y-logoWidth*.28)*.114)):y-logoWidth*.278-79;
    g.hits=[];
    const view=Sky.coast.draw(c,W,H,t,{breakAt:y,waiting:!stage&&!!g.post?.order?.length}),guest=stage?-1:visitor(g);
    let berth=null;
    const shadow=c.createLinearGradient(0,m?H:0,m?0:W*.62,m?H*.38:0);
    shadow.addColorStop(0,'#120f3b77');shadow.addColorStop(1,'#11134400');
    c.fillStyle=shadow;c.fillRect(0,0,W,H);
    Sky.badge.logotype(c,logoX,logoY,logoWidth,g.still?0:Math.round(Math.sin(t*2.27)*1.64));
    const subtitle=logoY+logoWidth*66/237+(m?20:25),center=start+w*.5;
    const length=m?203:246;
    X.fill(c,center-length*.5,subtitle-15,length,31,'#181843e6',14);
    Z.letter(c,'MERIDIAN BAY',center,subtitle,m?17.5:19.8,warm,'bold','center',length-38,2.1,dark,2.45);
    for(const i of [-1,1])Z.glint(c,center+i*(length*.5-13),subtitle-1,1.68);
    let hover=items.findIndex(a=>a[0]===(g.hover||g.focus));
    const pick=hover<0?Math.min(items.length-1,g.frontPick||0):hover;
    if(m){
       const room=y-subtitle-26;
       if(room>74){
          const s=Math.min(2.4,room/77,(W-225)/(guest<0?94:136));
          const dx=Math.round(start+29*s);
          berth={dx,base:y-12,scale:s,top:subtitle+22,edge:start+w};
          if(guest>=0)dock(c,dx+27*s,y-12,s);
          dock(c,dx,y-12,s);
          Sky.coast.actors(c,t,dx,Math.round(y-s*74-12),s)
       }
    }
    if(!stage)arrivals(c,g,l,t,view,guest,berth);
    if(stage)modes(c,g,l,items,start,y,w,h,t,pick);
    else destinations(c,g,l,items,start,y,w,h,t,pick);
    const size=m?46:52,gap=m?51:60;
    const bx=m?start+w-size/2-3:W-50,by=m?y-41:48;
    const icons=[['audio',g.mute?'mute':'sound',g.mute?'Unmute':'Mute'],['settings','settings','Settings (F2)'],['titleHow','help','How to play']];
    if(!m)icons.push(['motion',g.still?'pause':'fly',g.still?'Enable motion':'Reduce motion']);
    if(s.history.length)icons.unshift(['okTitle','close','Return to city']);
    for(let i=0;i<icons.length;i++){
       const [id,ic,label]=icons[i];
       small(c,g,id,ic,bx-i*gap,by,size,label,true)
    }
    if(!m&&s.history.length){
       const stats='DECK '+s.seed+'   /   '+g.stats.wins+(g.stats.wins===1?' WIN':' WINS');
       Z.letter(c,stats,center,y+h+28,16.5,'#fff9d6','number','center',w-14,2.57,dark,1.36)
    }
 }
 return {screen,handle,key,options}
})();
