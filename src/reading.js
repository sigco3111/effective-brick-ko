'use strict';
// The field book is rendered entirely below the interaction layer. Plates can
// be enlarged and read independently of the city camera, on touch or desktop.
Sky.reading=(()=>{
 const I=Sky.ink,L=Sky.layout,J=Sky.journal,A=Sky.activities,B=Sky.regatta;
 const {text,para,icon,line,disk,rect,grad,poly,raise,flat,halo,colors:P}=I;
 const ink='#192f3c',slate='#465968',teal='#116061',red='#a2442f',navy='#0a1f34',pale='#d5e9f5',bright='#85f8dc',gold='#ffdb86';
 let texture;
 const str=n=>String(n).padStart(2,'0');
 function panel(c,g,l,w,h,body,stock=false){
    const a=g.overlay;
    const s=Math.min((l.W-(l.mobile?15:73))/w,(l.H-(l.mobile?21:50))/h,l.mobile?1.46:1.28);
    const x=(l.W-w*s)/2,y=(l.H-h*s)/2;
    c.save();c.fillStyle=stock?'#0c1b28ae':'#061424b5';c.fillRect(0,0,l.W,l.H);
    g.hits=[];L.hit(g,'dismiss',0,0,l.W,l.H,'Return');
    c.translate(x,y);c.scale(s,s);L.hit(g,'sheet',0,0,w,h,a.label||'Field notes',true);
    if(stock){
       if(!texture){
          texture=Sky.canvas(613,864);Sky.pencil.stock(texture.getContext('2d'),613,864,3331)
       }
       raise(c,.52,19,38);rect(c,-5,-4,w+10,h+13,17,'#183947','#5b6d72',2);flat(c);
       for(let j=3;j>=0;j--)rect(c,-j*.61,j*1.47,w+j*1.12,h+1,13,'#e4d7bc','#a5967c',1.03);
       c.save();c.beginPath();c.roundRect(0,0,w,h,12);c.clip();
       c.drawImage(texture,0,0,w,h);c.restore()
    }else{
       Sky.enamel.window(c,0,0,w,h)
    }
    body(w,h);
    for(let i=1;i<g.hits.length;i++){
       const q=g.hits[i];q.x=x+s*q.x;q.y=y+s*q.y;q.w*=s;q.h*=s
    }
    c.restore()
 }
 function label(c,g,id,x,y,w,h,s,mode='',ic='',size=17.91,aria=s,disabled=false){
    const key='jn.'+id,hot=L.hover(g,key)&&!disabled;
    const tint=disabled?'#8b969b':mode==='ink'?'#fff9e8':mode==='red'?red:mode==='green'?teal:ink;
    const bg=mode==='ink'?hot?'#2c5362':ink:mode==='red'?hot?'#f2d8b9':'#f3e5cd':mode==='green'?'#deead7':hot?'#e0dcca':'#f8f3e0aa';
    const border=disabled?'#b1b3ac':mode==='red'?red:mode==='green'?teal:'#99a49e';
    rect(c,x,y,w,h,Math.min(11,h*.21),bg,mode==='ink'?null:border,1.29);
    if(ic)icon(c,ic,x+(s?22:w/2),y+h/2,Math.min(23,h*.521),tint);
    if(s)text(c,s,x+w/2+(ic?11:0),y+h/2,size,tint,'bold','center',w-(ic?49:16));
    L.hit(g,key,x,y,w,h,aria,disabled)
 }
 function stamp(c,x,y,r,color,first,second,ang=-.167){
    c.save();c.translate(x,y);c.rotate(ang);
    disk(c,0,0,r,'#f5edd8a6',color,2);disk(c,0,0,r-4,null,color,1.32);
    for(let j of [-1,1]){
       const v=j*r*.33;
       line(c,[[-r*.71,v],[r*.71,v]],color,.95);
       icon(c,'spark',0,j*r*.582,r*.294,color)
    }
    text(c,first,0,-r*.134,r*.253,color,'number','center',r*1.66,.98);
    text(c,second,0,r*.139,r*.21,color,'number','center',r*1.56,.67);
    c.restore()
 }
 function sticky(c,g,w,h,m){
    const y=h-71;
    line(c,[[26,y-17],[w-26,y-17]],'#81909184',1.23);
    label(c,g,'page.'+((g.overlay.page+J.plates.length-1)%J.plates.length),24,y,50,45,'','','left',18,'Previous drawing');
    label(c,g,'page.'+((g.overlay.page+1)%J.plates.length),w-74,y,50,45,'','','right',18,'Next drawing');
    const span=m?Math.min((w-169)/J.plates.length,69):77;
    for(let i=0;i<J.plates.length;i++){
       const x=w/2+(i-J.plates.length*.5)*span,idx=g.overlay.page===i;
       if(idx)rect(c,x+4,y,span-8,44,11,ink);
       else if(L.hover(g,'jn.page.'+i))rect(c,x+4,y,span-8,44,11,'#e2dbc4');
       text(c,str(i+1),x+span/2,y+22,18.3,idx?'#fff9e4':slate,'number','center');
       L.hit(g,'jn.page.'+i,x+5,y,span-10,44,'Drawing '+(i+1)+' · '+J.plates[i].place)
    }
    if(!m){
       text(c,'SURVEYOR’S COPY',99,y+22,13.71,slate,'number','left',205,1.38);
       text(c,'MERIDIAN BAY',w-98,y+22,13.71,slate,'number','right',207,1.38)
    }
 }
 // Reflect just the folded portion across an oblique crease. The pale
 // reverse carries the same graphite through the stock. One clipping
 // plane and three image draws stay independent of device pixel ratio.
 function plate(c,g,x,y,w,h){
    const a=g.overlay,f=a.leaf;
    if(!f||g.still){c.drawImage(Sky.pencil.image(a.page),x,y,w,h);return 1}
    const u=f.held?0:Math.min(1,Math.max(0,(g.now-f.at)/f.span));
    const t=f.start+(f.end-f.start)*(f.start?1-(1-u)**2:u*u*(3-2*u));
    const tilt=.119+.128*Math.sin(Math.PI*t),cs=Math.cos(tilt),sn=Math.sin(tilt);
    const nx=f.dir*cs,ny=sn,edge=(w*cs+h*sn)*(.5-t),d=w+h;
    const cut=(facing=1)=>{
       const cx=w/2+nx*edge,cy=h/2+ny*edge;
       c.beginPath();
       for(const [s,q] of [[-1,0],[1,0],[1,-2],[-1,-2]])c.lineTo(cx+d*(q*nx*facing-s*ny),cy+d*(q*ny*facing+s*nx));
       c.closePath();c.clip()
    };
    const wash=(a,b,colors)=>{
       const pen=grad(c,w/2+nx*a,h/2+ny*a,w/2+nx*b,h/2+ny*b,colors);
       c.fillStyle=pen;c.fillRect(0,0,w,h)
    };
    const old=Sky.pencil.image(f.from),next=Sky.pencil.image(f.to);
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    c.drawImage(next,0,0,w,h);
    const drop=4+22*Math.sin(Math.PI*t);
    wash(edge,edge+drop,['#31210666','#3926081c','#46270000']);
    c.save();cut();c.drawImage(old,0,0,w,h);
    const cx=w/2+nx*edge,cy=h/2+ny*edge;
    c.save();
    c.translate(cx,cy);c.transform(1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,0,0);c.translate(-cx,-cy);
    raise(c,.38,5,13);c.fillStyle='#f8f0d7';c.fillRect(0,0,w,h);flat(c);
    c.globalAlpha=.119;c.drawImage(old,0,0,w,h);c.restore();
    wash(edge-drop*2,edge,['#e4ce9e00','#ead6a22a','#fff7dfc5','#89785359']);
    c.restore();c.restore();
    return f.end?Math.min(1,Math.max(0,(t-.65)*3)):1-t
 }
 function paper(c,g,l){
    const a=g.overlay,m=l.mobile,v=a.page,b=g.notebook,d=J.plates[v],rec=b.best[v]||0;
    const stamps=J.count(b.visits),found=b.wins.filter(Boolean).length;
    panel(c,g,l,m?502:1116,m?856:686,(w,h)=>{
       const artW=m?w-52:565,artH=artW*458/640;
       const x=m?26:29,y=m?93:124;
       if(!m){
          const cx=620;
          c.fillStyle=grad(c,cx-29,0,cx+26,0,['#f1e3c600','#e4d9bf4a','#776b4d39','#a3947117','#f1e3c600']);
          c.fillRect(cx-29,1,55,h-3);
          for(let i=0;i<13;i++){
             const y=57+i*47;
             line(c,[[cx-1,y],[cx-1,y+17]],'#7e766056',1.75);
             line(c,[[cx,y],[cx,y+17]],'#e6cc9da3',1.11)
          }
       }
       text(c,'Field notes',28,m?44:51,m?32:40,ink,'italic','left',m?203:257,-1.11);
       if(!m)text(c,'CITY ARCHIVE     /     VOL. 01',272,55,14.8,slate,'number','left',291,1.42);
       label(c,g,'passport',w-(m?238:272),m?23:30,m?155:181,43,'Stamps   '+stamps+'/14','red','book',m?16:18);
       label(c,g,'close',w-67,m?23:30,43,43,'','','close',18,'Close field notes');
       line(c,[[27,m?82:94],[w-27,m?82:94]],'#6c827b71',1.22);
       raise(c,.245,3,9);rect(c,x-2,y-2,artW+4,artH+4,3,'#faf5e4');flat(c);
       const opacity=plate(c,g,x,y,artW,artH);rect(c,x,y,artW,artH,2,null,'#9c947963',.93);
       const hot=L.hover(g,'jn.zoom');c.save();c.globalAlpha=opacity;
       rect(c,x+artW-42,y+artH-42,34,34,8,hot?ink:'#e1dbc7ae');
       icon(c,'fullscreen',x+artW-25,y+artH-25,18.5,hot?'#fff':ink);
       c.restore();L.hit(g,'jn.zoom',x,y,artW,artH,'Enlarge drawing or swipe to change pages');
       if(v===3)L.hit(g,'jn.watch',x+artW*.723,y+artH*.565,artW*.178,artH*.26,'Inspect the pocket watch',false,'round');
       if(!m){
          text(c,'PLATE   '+str(v+1),x,558,13.2,slate,'number','left',146,1.89);
          text(c,'Graphite & wash on paper',x+artW,558,16.8,slate,'regular','right',317)
       }
       const sx=m?28:654,sy=m?446:145,span=w-sx-(m?28:34);
       text(c,d.tag.toUpperCase(),sx,sy,14.71,red,'number','left',span-40,1.52);
       text(c,d.place,sx,sy+(m?35:47),m?34:40,ink,'italic','left',span,-1.13);
       para(c,d.line,sx,sy+(m?76:109),span,m?18.72:21,slate,'regular',m?22.65:27.5,3);
       const j=m?594:355;
       const reward=g.homeBoard&&!g.trip?.home&&g.charter.phase==='play'&&!g.charter.rewards.includes(v)&&v<3?d.reward:'';
       const night=v===4,step=b.lantern||0,stage=night?Sky.night.tasks[step]:null;
       const won=v<3?b.wins[v]>0:night?step===4:stamps===14;
       rect(c,sx,j,span,m?90:113,12,'#ded8ba73','#8d938557',1.18);
       icon(c,d.icon,sx+24,j+23,m?22:25,teal);
       text(c,night?stage[0]:d.title,sx+45,j+23,m?19.5:21.3,ink,'bold','left',span-153);
       const badge=night?step+' / 4 stops':reward||(v===3?found+' / 3 seals':won?'Best   '+rec:'Unplayed');
       text(c,badge,sx+span-15,j+24,16,won?teal:red,'number','right',122);
       para(c,night?stage[1]:d.task,sx+14,j+(m?52:59),span-28,m?16.81:18.25,slate,'regular',m?20.2:22.8,2);
       const by=m?699:488,bw=span*.426;
       if(night){
          const paused=Sky.night.active(g);
          label(c,g,won?'resetNight':paused?'pauseNight':'zoom',sx,by,bw,52,won?'New route':paused?'Pause route':'See clue','',won?'loop':paused?'book':'fullscreen',17.6);
          label(c,g,'startNight',sx+bw+10,by,span-bw-10,52,won?'Ride again':step||paused?'Continue':'Start route','ink',won?'wheel':'right',19.2);
          if(won&&opacity>.8)stamp(c,x+artW*.142,y+artH*.794,39,red,'FILED','05',-.151)
       }else{
       label(c,g,'visit.'+d.n,sx,by,bw,52,v===2?'Ride wheel':'Visit','',v===2?'wheel':'walk',18.3);
       label(c,g,v===3?'passport':'play',sx+bw+10,by,span-bw-10,52,v===3?'Open passport':won?'Play again':'Play','ink',v===3?'book':'right',19.2);
       }
       if(!m)text(c,reward?'First win in this charter earns '+reward+'.':'Visits and games cost no city time.',sx+span/2,569,16.7,teal,'bold','center',span);
       if(won&&v<3&&opacity>.8)stamp(c,x+artW*.085,y+artH*.852,37,red,'FILED',str(v+1),-.151);
       sticky(c,g,w,h,m)
    },true)
 }
 function enlarge(c,g,l){
    const m=l.mobile,W=l.W,H=l.H,id=g.overlay.page;
    c.fillStyle='#081526f2';c.fillRect(0,0,W,H);
    const s=Math.min((W-20)/640,(H-110)/458),w=640*s,h=458*s,x=(W-w)/2,y=(H-h)/2;
    plate(c,g,x,y,w,h);
    L.hit(g,'jn.back',0,0,W,H,'Return to field notes');
    if(id===3)L.hit(g,'jn.watch',x+w*.723,y+h*.565,w*.178,h*.26,'Inspect the pocket watch',false,'round');
    L.button(c,g,'jn.book',W/2-95,H-57,190,44,'Return to notes','navy','left',17.6)
 }
 function passport(c,g,l){
    const a=g.overlay,b=g.notebook,m=l.mobile;
    if(a.detail==='secret'){
       const i=a.secret,found=b.secrets&(1<<i),card=J.secrets[i];
       return panel(c,g,l,479,455,(w,h)=>{
          text(c,'MARGIN NOTE    /    '+str(i+1),29,37,15.3,red,'number','left',w-50,1.7);
          if(found)stamp(c,w-73,85,43,teal,'FILED','1 / 10',.11);
          text(c,found?card[0]:'A loose thread',28,94,30,ink,'italic','left',w-132,-.75);
          line(c,[[28,137],[w-28,137]],'#798e8052',1.12);
          for(let i=0;i<6;i++)line(c,[[29,186+i*30],[w-29,186+i*30]],'#69a3ae44',1.08);
          para(c,found?card[1]:card[2],31,173,w-65,21.3,slate,'regular',30,6);
          label(c,g,'back',26,377,w-52,52,'Back to stamps','ink','left',19)
       },true)
    }
    panel(c,g,l,548,810,(w,h)=>{
       const total=J.count(b.visits);
       text(c,'City passport',26,41,31,ink,'italic','left',286,-.91);
       label(c,g,'back',w-137,20,109,42,'Notes','','left',17);
       text(c,total+' / 14 DISTRICTS   ·   '+J.count(b.secrets)+' / 3 HIDDEN NOTES',28,87,14.9,red,'number','left',w-56,1.15);
       text(c,'Enter a building or board the wheel to earn a stamp.',28,119,17.9,slate,'regular','left',w-54);
       const ids=[11,10,12,13,0,1,2,3,4,5,6,7,8,9];
       ids.forEach((id,j)=>{
          const x=24+(j%2)*(w-38)*.5,y=146+59*Math.floor(j/2),ww=(w-58)*.5,n=g.s.slots.indexOf(id);
          const on=b.visits&(1<<id),ready=n!==-1;
          const tx=Sky.panels.nameOf(id);
          rect(c,x,y,ww,51,10,on?'#dce4ce':ready?'#ecdfc1':'#f2ebd6',on?'#598576a1':'#a39d855e',1.15);
          if(on){
             disk(c,x+24,y+25,14,null,teal,1.42);icon(c,'check',x+24,y+25,19,teal)
          }else icon(c,ready?'door':'lock',x+24,y+25,19,ready?red:slate);
          text(c,tx,x+45,y+17,17.1,ink,'bold','left',ww-55);
          text(c,ready?'Visit   /   '+Sky.rules.spots[n].name:on?'Visited':'Build to visit',x+45,y+36,14.25,on?teal:slate,'bold','left',ww-56);
          L.hit(g,'jn.visit.'+n,x,y,ww,51,ready?'Visit '+tx:tx+' is not in this city',!ready)
       });
       text(c,'HIDDEN NOTES',28,581,14.93,red,'number','left',225,1.22);
       for(let i=0;i<3;i++){
          const found=b.secrets&(1<<i);
          label(c,g,'secret.'+i,26,604+i*48,w-52,40,found?J.secrets[i][0]:'Clue   /   '+str(i+1),found?'green':'',found?'quill':'survey',16.9)
       }
       if(Sky.lens)label(c,g,'camera',26,749,w-52,43,'Photo walk    /    '+Sky.lens.tally(g)+' of 6 prints','ink','camera',17.5);
       else text(c,'Your stamps follow you to every city.',w/2,771,16.5,slate,'regular','center',w-42)
    },true)
 }
 function rose(c,g,p,x,y,r){
    const tau=Math.PI*2,t=g.now;
    const radii=[1,.734,.478,.231],X=Sky.activities;
    const tone=[['#f6c266','#a2411d','#d96735'],['#86ddff','#09316f','#3070bc'],['#fd95ad','#af2449','#b93473']];
    c.save();c.translate(x,y);c.scale(r/200,r/200);
    halo(c,0,0,237,'#ffeeb48a','#a78c6300');disk(c,0,0,205,'#071929','#c9a670',2.6);
    disk(c,0,0,199,null,'#fee093',1.3);
    // Three moving rings carry a single gold star each. A lead channel sits
    // between adjacent panes rather than drawing a texture over the surface.
    for(let i=0;i<3;i++){
       const high=radii[i]*194,low=radii[i+1]*194;
       const a=i===p.selected,aligned=p.rings[i]%12===0;
       let angle=p.rings[i];
       if(!g.still&&p.spin&&(i===p.spin.index||i===p.spin.index+1))
          angle-=p.spin.dir*(1-L.ease((t-p.spin.at)/.237));
       c.save();c.rotate(angle*tau/12);
       const [pale,deep,mid]=tone[i];
       for(let j=0;j<12;j++){
          c.save();c.rotate(-Math.PI/2+j*tau/12);
          const pt=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
          const b=(high+low)/2,tint=j%2?mid:deep;
          const fill=grad(c,low,0,high,0,[tint,pale,mid]);
          poly(c,[pt(low+2,-.24),pt(b,-.248),pt(high-2,-.239),pt(high-1,0),pt(high-2,.239),pt(b,.248),pt(low+2,.24),pt(low+1,0)],fill,'#091828',3);
          for(let s of [-1,1])poly(c,[pt(b,.032*s),pt(b,.205*s),pt(high-4,s*.213),pt(high-8,0)],s===1?tint:pale,'#233042',1.62);
          if(j===0){
             disk(c,b,0,(high-low)*.479,'#7b3f11','#ffeaa7',1.8);
             halo(c,b,0,30,'#ffde6e94','#ebd69300');
             poly(c,Array.from({length:10},(_,q)=>pt(q%2?8.8:20,q*tau/10).map((v,k)=>k?v:v+b)),'#fff39a','#602900',1.1)
          }else{
             const size=i===0?11:i===1?9:7;
             disk(c,b,0,size,deep,'#283242',2);
             disk(c,b,0,size*.43,pale);
             line(c,[[low+5,0],[b-size,0]],'#343949',2)
          }
          c.restore()
       }
       c.restore();
       disk(c,0,0,high+1.3,null,a?P.lime:aligned?'#fff09e':'#b89669',a?3.66:1.78);
       disk(c,0,0,low+1,null,a?P.lime:'#88704b',a?2.79:1.17)
    }
    disk(c,0,0,39,grad(c,-18,-24,24,29,['#ffed9b','#e98845']),'#fce8ae',3.22);
    icon(c,'sun',0,0,48,'#64301f');
    poly(c,[[-11,-218],[11,-218],[0,-198]],P.lime,'#0b2b34',2);
    c.restore();
    for(let i=0;i<3;i++){
       const v=r*radii[i];
       L.hit(g,'jn.select.'+i,x-v,y-v,v*2,v*2,'Select ring '+(i+1),false,'round')
    }
 }
 function grid(c,g,p,x,y,r){
    const n=p.size,s=r*2/n,w=s*.94;
    const t=g.still?0:g.now;
    for(let i=0;i<p.wires.length;i++){
       const u=x-r+(i%n+.5)*s,v=y-r+(Math.floor(i/n)+.5)*s;
       const on=p.power.has(i),hot=L.hover(g,'jn.tile.'+i),source=p.source===i,sel=i===p.selected;
       const wire=on?bright:'#7c94b0',mask=p.wires[i];
       const edge=sel?P.lime:hot?'#fff':on?'#458f96':'#475d71';
       rect(c,u-w*.5,v-w*.5,w,w,s*.142,source?'#61672d':on?'#164458':'#193048',edge,sel?2.56:1.26);
       c.save();c.translate(u,v);
       if(!g.still&&p.spin?.index===i)c.rotate(-p.spin.dir*(1-L.ease((t-p.spin.at)/.208))*Math.PI/2);
       for(let k=0;k<4;k++){
          if(mask&(1<<k)){
             line(c,[[0,0],[0,-s*.476]],'#0c2334',s*.198);
             line(c,[[0,0],[0,-s*.476]],wire,s*.105);
             if(on){
               const at=(t*1.22+p.distance[i]*.312)%1;
               disk(c,0,-at*s*.414,s*.034,'#fff8bd')
             }
          }
          c.rotate(Math.PI/2)
       }
       disk(c,0,0,s*(source?.24:.137),'#0a2234',source?P.lime:wire,s*.047);
       if(source)icon(c,'bolt',0,0,s*.336,P.lime);
       else if(on)disk(c,0,0,s*.064,wire);
       c.restore();
       if(p.tip?.index===i)icon(c,p.tip.dir<0?'turnL':'turnR',u+w*.267,v-w*.288,w*.278,P.lime);
       L.hit(g,'jn.tile.'+i,u-s/2,v-s/2,s,s,(source?'Power station':on?'Lit':'Unpowered')+' · row '+(Math.floor(i/n)+1)+', column '+(i%n+1),source||mask===15)
    }
 }
 function solution(c,g,l){
    const a=g.overlay,p=a.game,d=J.plates[p.id],success=p.solved;
    const win=p.id===0?'Light restored':p.id===1?'Grid online':'Safe passage';
    const desc=p.id===2?p.success+' / 9 gates   ·   '+p.points+' points':p.moves+' turns   ·   Par '+p.par;
    panel(c,g,l,490,505,(w,h)=>{
       stamp(c,w/2,86,53,success?teal:red,success?'FILED':'TRIAL',str(p.id+1));
       text(c,success?win:'Try the course again',w/2,182,34.9,ink,'italic','center',w-53,-.97);
       text(c,desc,w/2,229,20.31,teal,'number','center',w-57);
       const copy=success?(a.hasMail?a.prize:a.prize?'Your charter earned '+a.prize+'.':a.newBest?'A new personal record.':'Your stamp is in the field book.'):'Pass between the two flags at six of the nine gates. Steer early to line up the next one.';
       para(c,copy,w/2,282,w-77,18.38,slate,'regular',22.7,3,'center');
       if(a.hasMail)label(c,g,'reply',27,355,w-54,53,'Read Clover’s reply','ink','letter',19.2);
       else label(c,g,'book',27,355,w-54,53,'Field notes','ink','book',19.2);
       label(c,g,'play',27,419,(w-66)/2,49,p.id===2?'New course':'New puzzle','','loop',17.6);
       label(c,g,'close',39+(w-66)/2,419,(w-66)/2,49,'Back to city','green','city',17.6)
    },true)
 }
 function puzzle(c,g,l){
    const p=g.overlay.game,d=J.plates[p.id],glass=p.id===0;
    const state=glass?p.rings.filter(v=>v%12===0).length+' / 3 aligned':p.power.size+' / '+p.wires.length+' lit';
    panel(c,g,l,544,826,(w,h)=>{
       const title=glass?'TIDEGLASS ABBEY':'THE MAP ROOM';
       text(c,title,25,24,14,bright,'number','left',326,1.46);
       text(c,d.title,24,61,35.68,'#fff','italic','left',312,-.95);
       L.small(c,g,'jn.back','close',w-42,42,45,'Back to notes',true);
       text(c,state,w-82,61,19.4,P.lime,'number','right',147);
       const description=glass?'Line up all three stars at the top. Turning a ring moves the one just inside it, too.':'Tap cables to rotate them clockwise. Connect every block to the fixed power station.';
       para(c,description,26,104,w-54,18,pale,'regular',21.2,2);
       const x=w/2,y=363,r=197;
       if(glass)rose(c,g,p,x,y,r);else grid(c,g,p,x,y,r+7);
       text(c,p.moves+' turns   /   Par '+p.par,27,598,17.6,pale,'number','left',211);
       const tip=p.tip,ring=['Outer','Middle','Inner'];
       const help=tip?(glass?ring[tip.index]:'Marked tile')+'  ·  '+(tip.dir>0?'Right':'Left')+' × '+tip.count:glass?'Select a ring to turn it':'Tap a tile or use arrow keys';
       text(c,help,w-27,598,17.6,tip?P.lime:bright,'bold','right',w-256);
       if(glass){
          ring.forEach((s,i)=>{
             const span=(w-37)/3;
             L.button(c,g,'jn.select.'+i,23+i*span,621,span-9,44,s,i===p.selected?'light':'navy',p.rings[i]%12?'':'check',17.6)
          })
       }else{
          const i=p.selected;
          rect(c,23,623,w-46,40,10,'#193750');
          const label=i===p.source?'Power station  /  Fixed':p.wires[i]===15?'Junction  /  Fixed':'Selected block   ·   '+(Math.floor(i/p.size)+1)+' / '+(i%p.size+1);
          text(c,label,w/2,643,17.4,bright,'bold','center',w-79)
       }
       const off=!glass&&(p.selected===p.source||p.wires[p.selected]===15);
       for(let i=0;i<2;i++){
          const step=(w-35)/2;
          L.button(c,g,'jn.turn.'+(i?1:-1),23+step*i,676,step-11,56,i?'Turn right':'Turn left','lime',i?'turnR':'turnL',20.33,off)
       }
       for(let i=0;i<3;i++){
          const span=(w-37)/3;
          L.button(c,g,'jn.'+['undo','reset','hint'][i],23+i*span,749,span-9,48,['Undo','Reset','Hint'][i],'navy',['turnL','loop','idea'][i],18,i<2&&!p.history.length)
       }
    })
 }
 function pilot(c,g,l){
    const a=g.overlay,p=a.game,W=l.W,H=l.H,m=l.mobile;
    const pad=m?14:32,top=m?15:27,bw=m?288:380;
    if(!a.running){
       if(p.finished)return solution(c,g,l);
       const w=Math.min(500,W-28),h=237,x=(W-w)/2,y=H-h-(m?29:35);
       c.fillStyle=grad(c,0,H*.36,0,H,['#09122400','#0b20367d']);c.fillRect(0,H*.36,W,H*.64);
       Sky.enamel.window(c,x,y,w,h);
       text(c,p.fast?'FAST CURRENT':'MERIDIAN STRAIT',x+21,y+25,13.6,P.lime,'number','left',w-123,1.48);
       text(c,a.paused?'Pilot paused':'Harbor Pilot',x+21,y+64,33,'#fff','italic','left',w-68,-.84);
       const body=m?'Pick left, center or right to steer. Pass six of nine gates. Your lane stays selected until you change it.':'Use ←, ↑ and → to choose a lane. Pass six of nine gates. Your boat stays in the chosen lane.';
       para(c,body,x+22,y+103,w-45,17.7,'#d5e7f4','regular',20.3,3);
       L.button(c,g,'jn.book',x+20,y+h-70,(w-51)*.41,51,'Field notes','navy','book',17.7);
       L.button(c,g,'jn.start',x+31+(w-51)*.41,y+h-70,(w-51)*.59,51,a.paused?'Resume':'Launch','lime','right',20.5);
       return
    }
    const diff=p.time-p.flash,recent=diff<.51&&p.index>0;
    const passed=recent&&p.gates[p.index-1].state===1;
    const next=p.gates[p.index];
    const label=(next?['Left','Center','Right'][next.dir+1]:'Finish');
    Sky.enamel.button(c,pad,top,bw,76,'navy',3,2);
    text(c,'HARBOR PILOT',pad+19,top+19,13.9,bright,'number','left',144,1.47);
    text(c,p.points+' pts',pad+bw-19,top+19,16.63,'#fff','number','right',119);
    text(c,p.success+' / 9 gates',pad+18,top+48,23.5,'#fff','number','left',134);
    text(c,p.streak+' streak',pad+bw-19,top+49,17.68,P.lime,'number','right',117);
    rect(c,pad+18,top+65,bw-36,4,2,'#44596e');rect(c,pad+18,top+65,(bw-36)*L.clamp((p.x-B.start)/(B.end-B.start)),4,2,bright);
    L.button(c,g,'jn.pause',W-pad-(m?101:145),top, m?101:145,51,'Pause','navy','',18);
    const cx=W/2,guide=recent?passed?'Through!':'Missed':next?'Next  /  '+label:'Finish';
    const gy=m?top+116:top+42;
    rect(c,cx-91,gy-24,182,48,15,recent?passed?P.lime:'#ffb486':'#0c2035ef','#ffffff67',1.31);
    text(c,guide,cx,gy,20.6,recent?navy:'#fff','bold','center',157);
    const step=m?Math.min(156,(W-20)/3):186,base=H-(m?99:86);
    for(let j=0;j<3;j++){
       const x=cx+(j-1.5)*step+5;
       const right=p.helm===j-1,ic=j===1?'locate':j?'right':'left';
       L.button(c,g,'jn.lane.'+(j-1),x,base,step-10,60,['Left','Center','Right'][j],right?'lime':'navy',ic,m?18.5:21.3)
    }
 }
 function draw(c,g,l){
    const a=g.overlay;
    if(a.kind==='pilot')return pilot(c,g,l);
    if(a.end)return solution(c,g,l);
    switch(a.detail){
       case 'play':return puzzle(c,g,l);
       case 'zoom':return enlarge(c,g,l);
       case 'passport':case 'secret':return passport(c,g,l);
       default:return paper(c,g,l)
    }
 }
 return {draw}
})();
