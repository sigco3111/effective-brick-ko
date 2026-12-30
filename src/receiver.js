'use strict';
// Meridian's passenger desk. Full-size scenes, little tickets and fleet
// thumbnails all draw from the meshes that are actually used on the street.
Sky.receiver=(()=>{
 const I=Sky.ink,L=Sky.layout,J=Sky.jobs,F=Sky.finch,H=Sky.helm,C=Sky.cinema,R=Sky.rules;
 const {rect,grad,line,raise,flat,disk,icon,para,text,colors:P,halo,poly}=I;
 const {hit,button,small,hover,clamp}=L;
 const Z=Sky.enamel,X=Sky.pixel,T=Sky.paintbox;
 const mint='#85f5d3',dim='#b6cbe1',chalk='#f1f8ff',rim='#accfe032',navy='#0c2037',ink='#091933',gold='#ffda76';
 const tabs=[['Rides','car'],['Finch','radio'],['Jobs','ticket'],['Works','bolt']];
 const hues=[['#2c554e','#163039','#8bfacc'],['#205772','#0e2b42','#79e5ff'],['#544355','#13243a','#ffb49b'],
    ['#315959','#102942','#79edda'],['#5a4b35','#1e2731','#ffd264'],['#244970','#11283f','#a1deff']];
 const metric=(c,s,x,y,w=202,sz=16,col=dim,align='left')=>text(c,s,x,y,sz,col,'number',align,w,1.03);
 const head=(c,s,x,y,w=290,sz=31,col=chalk)=>text(c,s,x,y,sz,col,'italic','left',w,-.631);
 const accent=(c,x,y,r,col)=>{disk(c,x,y,r,col+'18');disk(c,x,y,r*.48,col)};
 const image=(c,p,x,y,w,h)=>{
    const k=Math.min(w/p.width,h/p.height),a=p.width*k,b=p.height*k;c.drawImage(p,x+(w-a)/2,y+(h-b)/2,a,b)
 };
 const models=i=>Sky.boatyard.preview(H.fleet[i].kind,H.fleet[i].color);
 function wave(c,x,y,w,h,t,col=mint){
    const n=Math.floor(w/4.88),gap=w/n;
    let seed=4;
    for(let i=0;i<n;i++){
       const k=i/n;seed=(seed*16807)%2147483647;
       const height=h*(.141+.859*Math.abs(Math.sin(k*12+t)*Math.cos(k*18-t*.727))*(.378+.622*seed/2147483647));
       rect(c,x+i*gap,y-height/2,2.78,height,2,col)
    }
 }
 function pad(g,l){
    const {W,H}=l,m=l.mobile,w=m?Math.min(714,W-21):1128,h=m?Math.min(864,H-22):728;
    const left=(W-w)*.5,top=(H-h)*.5,margin=m?15:30;
    const a=left+margin,b=top+(m?140:166),right=left+w-margin,bottom=top+h-(m?18:25);
    return {left,top,w,h,right,bottom,x:a,y:b,wide:right-a,tall:bottom-b,m,compact:m&&h<744}
 }
 function frame(c,g,l,q){
    const {W,H}=l,a=g.overlay;
    const {left,top,w,h,x,y,right,wide,m}=q;
    c.fillStyle='#03112096';c.fillRect(0,0,W,H);
    Sky.enamel.window(c,left,top,w,h,'deep');
    const cy=top+(m?39:50);
    Z.button(c,x,cy-(m?21:24),m?42:49,m?42:48,'yellow',3,2.2);
    icon(c,'radio',x+(m?21:24.5),cy-1,m?28:32,ink,2.1);
    Z.letter(c,'Rides & radio',x+(m?52:64),cy+(m?0:1),m?28:42,'#fff9d5','italic','left',m?wide-218:306);
    if(!m){
       wave(c,x+350,cy,90,30,g.still?.3:g.now*1.7);
       metric(c,'88.9    /    MERIDIAN BAY',x+460,cy,230,15,mint)
    }
    const rw=m?94:151,rx=right-rw-(m?55:68);
    Z.button(c,rx,cy-21,rw,42,hover(g,'air.wallet')?'blue':'black',3,2.2,g.held==='air.wallet');
    icon(c,'ticket',rx+23,cy,24,gold);
    text(c,g.service.bank+(m?'':g.service.bank===1?' ticket':' tickets'),rx+rw/2+12,cy,m?21:19.2,gold,'number','center',rw-48);
    hit(g,'air.wallet',rx,cy-21,rw,42,g.service.bank+' tickets. Open the workshop');
    small(c,g,'air.close','close',right-(m?21:24),cy,m?42:48,'Close radio (Esc)',true);
    const v=y-(m?62:69),bh=m?46:50;
    const tw=wide/4;
    Sky.enamel.inset(c,x,v,wide,bh,'base');
    for(let i=0;i<4;i++){
       const [title,key]=tabs[i],on=a.tab===i,id='air.tab.'+i;
       const b=x+i*tw,hot=hover(g,id),r=m?19:23;
       if(on||hot)Sky.enamel.button(c,b+1,v+1,tw-2,bh-2,on?'yellow':'blue',2);
       const color=on?ink:hot?'white':'#cddeee';
       icon(c,key,b+(m?19:tw/2-42),v+bh*.5,r,on?'#0e4762':color);
       text(c,title,b+tw*.5+(m?11:12),v+bh*.5,m?17.3:21,color,'bold','center',tw-(m?34:74));
       if(i===2&&!on&&(J.job(g)||g.service.paused))accent(c,b+tw-(m?9:20),v+10,6,P.lime);
       hit(g,id,b,v,tw,bh,title).pressed=on
    }
 }
 function vehicle(c,g,x,y,w,h,i,m){
    const p=H.fleet[i],col=hues[i][2],min=m&&h<202;
    T.landscape(c,x,y,w,h,i);
    const hx=x+(m?14:25),mY=y+(m?19:27);
    const titleH=m?60:92;
    c.save();X.contour(c,x+2.8,y+3,w-5.6,h-7,13);c.clip();
    c.fillStyle=Z.grad(c,x,y,0,titleH,['#141439','#1a2252ee','#161a45cb','#16123f18']);c.fillRect(x+2,y+2,w-4,titleH);
    c.restore();
    Z.letter(c,p.label.toUpperCase()+'    /    0'+(i+1),hx,mY,m?13.9:16.3,col,'bold','left',w*.53,1.8,ink,1.15);
    Z.letter(c,p.name,hx,mY+(m?24:36),m?27:40,'#fffbd9','italic','left',w*.714,3.15,'#17153a');
    const pct=Math.min(1,(p.boost*(i<3&&g.service.perks&1?1.118:1))/9.04);
    const step=m?8.6:11.2,start=x+w-step*9-(m?11:22);
    text(c,'SPEED',start-11,mY,m?12.8:15.4,'#fffbdc','number','right',w*.21,.84);
    for(let j=0;j<9;j++){
       const active=j<Math.round(pct*9);
       c.fillStyle=active?j<4?'#7bffe1':j<7?'#ffe575':'#ff9368':'#4c5696';
       c.fillRect(start+step*j,mY-step*.73,step-2,step*1.46)
    }
    const base=min?48:m?54:85,dh=h-base-(m?5:11),offset=i===5?.021:.046;
    const bob=g.still?0:Math.sin(g.now*2.85)*(i===1?2.03:i===2?4.41:0);
    const picture=models(i),scale=Math.min(w*(1-2*offset)/picture.width,dh/picture.height);
    const low=y+h-(i===2?dh*.486+picture.height*scale*.41:m?24:28);
    const ty=Math.min(low-240*scale+bob,y+h-251*scale-2);
    c.save();c.translate(x+w*.5-230*scale,ty);c.scale(scale,scale);
    if(i!==2){
       const wide=[120,156,0,173,184,122][i],front=i===1;
       const shadow=(x,y,w,h,theta,col)=>{
          c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,theta,0,Math.PI*2);c.fill()
       };
       shadow(231,front?198:211,wide,front?19:i===0||i===5?21:36,.28,'#0b123242');
       shadow(231,front?201:215,wide*.93,front?12:i===0||i===5?14:29,.29,'#17133582');
       if(!front){
          shadow(i===4?118:153,188,27,6,.07,'#0b1232b2');
          shadow(i===3?263:293,237,34,7,.16,'#0b1232b2')
       }else{
          for(let k=0;k<10;k++){c.fillStyle=k%2?'#ffdebb':'#a1f1f3';c.fillRect(122+k*23,183+7*k+(k%2)*4,18,2)}
       }
    }
    raise(c,.34,3,7);c.drawImage(picture,0,0);flat(c);c.restore()
 }
 function rides(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m,compact}=q,a=g.overlay;
    const selected=a.ride,p=H.fleet[selected];
    const bh=m?52:60;
    const miniH=m?clamp((h-294)*.442,82,111):139,cols=m?3:2,rows=m?2:3,gap=m?7:11;
    const heroH=m?h-miniH*2-bh-(compact?84:95):376;
    const heroW=m?w:w*.545;
    vehicle(c,g,x,y,heroW,heroH,selected,m);
    const baseY=y+heroH+(m?19:28),baseX=x+(m?5:2);
    para(c,p.blurb,baseX,baseY,heroW-(m?9:28),m?17.2:21.2,chalk,'regular',m?21:27,2);
    const tx=m?x:x+heroW+26,ty=m?bottom-bh-miniH*2-gap-14:y,tw=right-tx;
    const span=(tw-(cols-1)*gap)/cols;
    for(let i=0;i<6;i++){
       const left=tx+(i%cols)*(span+gap),top=ty+Math.floor(i/cols)*(miniH+gap);
       const id='air.ride.'+i,p=H.fleet[i],here=selected===i,hot=hover(g,id);
       T.price(c,g,id,left,top,span,miniH,here,hot);
       if(!m)Z.keycap(c,left+10,top+10,String(i+1),here,20);
       image(c,models(i),left+8,top+(m?7:10),span-16,miniH-(m?34:49));
       if(here)icon(c,'star',left+span-(m?17:23),top+(m?18:23),m?17:22,P.lime);
       text(c,p.label,left+span*.5,top+miniH-(m?15.7:22),m?16.4:19.2,here?P.dark:chalk,'bold','center',span-14);
       hit(g,id,left,top,span,miniH,p.name+' · '+p.label).pressed=here
    }
    const by=bottom-bh;
    if(!m){
       text(c,'1–6   Pick a ride      Enter   Take it      ← / →   Switch tabs',x+1,by+bh/2,17.5,dim,'bold','left',heroW-23);
       line(c,[[x,by-15],[right,by-15]],rim,1.18)
    }
    const left=m?x:tx,foot=m?122:145;
    button(c,g,'air.walk',left,by,foot,bh,'On foot','navy','walk',m?16.2:18);
    button(c,g,'air.go',left+foot+11,by,right-left-foot-11,bh,'Take '+p.name,'lime',p.icon,m?18:21);
    a.label='Rides and radio. '+p.name+', '+p.label+'. '+p.blurb
 }
 function dots(c,x,y,val,step,scale=1){
    for(let k=0;k<3;k++){
       const full=val&(1<<k),u=x+k*step;
       disk(c,u,y,scale*9.4,full?gold:'#61798b59',full?'#fff2cd66':'#c8dcf751',1.28);
       if(full)icon(c,'check',u,y,scale*13,ink,2.13)
    }
 }
 const seconds=n=>(n*.1).toFixed(1)+' s';
 function coupon(c,g,q){
    const {x,y,w,h,m}=q;
    const a=g.overlay,s=g.service,i=a.job,p=J.jobs[i],owner=C.full(p.host),idx=H.fleet.findIndex(u=>u.kind===p.mode);
    const small=m&&h<222;
    const inset=m?15:25;
    rect(c,x,y,w,h,17,grad(c,x,y,x+w,y+h,['#fff4d0','#ffdda3']),'#ffeeae',1);
    const left=x+inset;
    const col='#703b16',titleY=y+(m?43:101);
    if(!m){
       metric(c,'MERIDIAN    /    CITY POST',left,y+32,w*.58,15,col);
       metric(c,'0'+(i+1)+'    —    06',x+w-inset,y+32,w*.55,16,col,'right');
       line(c,[[left,y+57],[x+w-inset,y+57]],'#78461141',1.27)
    }
    if(m)metric(c,p.tag+'   /   '+J.clock(p.time),left,y+20,w*.68,13.3,col);
    head(c,p.name,left,titleY,m?w*.751:w-inset*2,m?24.5:37,ink);
    if(m)image(c,models(idx),x+w-w*.243,y+9,w*.233,54);
    if(!m){
       metric(c,p.tag+'    /    '+owner.toUpperCase(),left,titleY+36,w-inset*2,16.22,col);
       Sky.puppets.draw(c,left+65,titleY+181,124,p.host,'wave',1);
       image(c,models(idx),left+124,titleY+56,w-inset*2-135,126)
    }
    const split=y+h-(m?50:75);
    para(c,p.line,left,m?titleY+34:split-77,w-2*inset,m?17.5:21,ink,'bold',m?21:26,m?3:3);
    if(m&&!small){
       const size=Math.min(83,Math.max(48,split-titleY-116));
       Sky.puppets.draw(c,x+w-size*.71,split-5,size,p.host,'wave',1);
       text(c,'For '+owner,left,split-22,17,col,'bold','left',w-inset*2-size-6)
    }
    c.save();c.setLineDash([5,6]);line(c,[[x+3,split],[x+w-3,split]],'#85543175',1.52);c.restore();
    for(let k of [0,1])disk(c,x+w*k,split,8.3,'#0c1e33');
    const yy=split+(m?25:38),best=s.best[i];
    icon(c,'ticket',left+10,yy,m?22:28,ink);
    text(c,p.pay+' + up to 3',left+29,yy,m?17.6:20.6,ink,'number','left',m?123:142);
    text(c,best?'Best '+seconds(best):'Bonus < '+J.clock(p.time),x+w-inset,yy,m?16.7:19,col,'bold','right',w*.5)
 }
 function jobs(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m,compact}=q,a=g.overlay,s=g.service;
    const i=a.job,active=J.job(g),p=J.jobs[i],same=active?.id===i,
       paused=!active&&s.paused?.id===i,confirm=a.confirm===i;
    const bh=m?50:58,by=bottom-bh,bx=m?x:x+w*.47+22,lw=m?w:w*.47;
    const pad=m?6:10,top=y;
    const hh=m?clamp((h-256)*.14,41,53):(h-5*pad-bh-19)/6;
    for(let j=0;j<6;j++){
       const z=J.jobs[j],yy=top+j*(hh+pad),on=i===j,id='air.job.'+j,hot=hover(g,id);
       const rc=m?17:23,cc=m?16:19,near=x+rc+(m?9:16);
       const saved=active?.id===j||s.paused?.id===j;
       Z.inset(c,x,yy,lw,hh,on?'well':hot?'reef':'base',on,on?2.67:1.8);
       const mid=yy+hh*.5;
       icon(c,z.icon,near,mid,m?23:28,on?P.lime:hues[H.fleet.findIndex(v=>v.kind===z.mode)][2]);
       text(c,z.name,near+rc+8,mid,cc,on?P.lime:chalk,'bold','left',lw-(m?162:211));
       if(saved)text(c,active?.id===j?'Active':'Saved',x+lw-(m?36:48),mid,m?15.8:17.3,metricTint(on),'bold','right',93);
       else dots(c,x+lw-(m?78:108),mid,s.medals[j],m?19:26,m?.767:1);
       icon(c,'angle',x+lw-(m?16:24),mid,m?16:19,on?P.lime:dim);
       hit(g,id,x,yy,lw,hh,z.name+', '+z.pay+' tickets').pressed=on
    }
    const ty=m?top+6*(hh+pad)+4:top;
    coupon(c,g,{x:bx,y:ty,w:right-bx,h:by-ty-(m?11:19),m});
    if(!m){
       const cap=by+bh/2;
       text(c,'No time limit. A good run earns bonus tickets.',x,cap,18.1,dim,'bold','left',lw)
    }
    if(confirm){
       button(c,g,'air.undo',bx,by,m?105:147,bh,'Cancel','navy','',m?17:20);
       button(c,g,'air.start',bx+(m?114:158),by,right-bx-(m?114:158),bh,'Replace saved job','red','loop',m?18:20)
    }else{
       const k=right-bx,op=same?'Pause':paused?'Restart':'Bonuses',u=m?131:157;
       button(c,g,same?'air.pause':paused?'air.restart':'air.medals',bx,by,u,bh,op,'navy',same?'pause':paused?'loop':'trophy',m?17.6:19);
       button(c,g,'air.start',bx+u+10,by,k-u-10,bh,same?'Back to route':paused?'Resume job':'Start job','lime',same?'pin':'right',m?18.9:21)
    }
    a.label=p.name+'. '+p.line+' Pays '+p.pay+' tickets. Complete at your own pace.'+(confirm?' Replace saved job?':'')
 }
 const metricTint=active=>active?mint:gold;
 const bonuses=['Stop gently at all three stops','Keep clear of bridge piers','Pass through every gate cleanly',
    'Let Finch complete one delivery','Keep your fare below 1,336 m','Solve all three clues without hints'];
 function ticket(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m}=q,a=g.overlay,r=a.receipt&&g.shift.receipt;
    const p=J.jobs[a.job],won=r?r.medals:g.service.medals[a.job],value=r?'+'+r.pay:'+'+p.pay;
    const hh=h-(m?67:82),left=x+(m?21:36),rightX=right-(m?21:36);
    rect(c,x,y,w,hh,21,grad(c,x,y,right,bottom,['#fff9e3','#ffe1a3']));
    const i=H.fleet.findIndex(v=>v.kind===p.mode);
    metric(c,r?r.better?'PERSONAL BEST':'TRIP COMPLETE':'BONUS TICKETS',left,y+36,w*.57,m?14:17,'#8b4d2a');
    head(c,p.name,left,y+(m?76:92),m?w*.75:w*.54,m?31:47,ink);
    text(c,value,rightX,y+(m?60:81),m?48:74,ink,'number','right',m?85:212,-1.68);
    const a1=m?y+120:y+147;
    text(c,r?seconds(r.time)+'     /     '+r.distance+' m':'Finish to earn '+p.pay+' tickets. No time limit.',left,a1, m?18.3:22,'#6b4320','bold','left',m?w-40:w*.65);
    const cut=a1+(m?32:43);
    c.save();c.setLineDash([7,5]);line(c,[[x+4,cut],[right-4,cut]],'#915a3259',1.3);c.restore();
    for(let n of [x,right])disk(c,n,cut,11,'#0d2236');
    const tips=['Finish within '+J.clock(p.time),'Steer without auto route or jumps',bonuses[a.job]];
    const space=(y+hh-cut-(m?58:42))/3;
    for(let i=0;i<3;i++){
       const v=cut+space*(i+.5)+(m?0:14),checked=!!(won&(1<<i));
       disk(c,left+19,v,18.25,checked?'#1c725a':'#f4daa1',checked?null:'#b0804b',1.4);
       if(checked)icon(c,'check',left+19,v,24,'#f3ffe8');
       else text(c,'+1',left+19,v,16.66,'#77532a','number','center');
       text(c,tips[i],left+51,v,m?17.8:21.4,ink,'bold','left',m?w-93:w*.47)
    }
    if(!m)image(c,models(i),x+w*.58,cut+17,w*.37,y+hh-cut-40);
    else text(c,r?'Tickets in hand   /   '+g.service.bank:'Each bonus adds one ticket.',left,y+hh-25,17.7,'#694314','bold','left',w-42);
    const by=bottom-(m?52:60),size=m?w*.401:w*.34;
    button(c,g,'air.list',x,by,size,bottom-by,'All jobs','navy','left',m?18:21);
    const canGo=r?'air.close':J.job(g)?.id===a.job?'air.close':'air.accept';
    button(c,g,canGo,x+size+11,by,w-size-11,bottom-by,r?'Keep exploring':J.job(g)?.id===a.job?'Keep going':g.service.paused?.id===a.job?'Resume job':'Take job','lime',r?'walk':'right',m?18.5:22);
    a.label=p.name+'. '+(r?'You earned '+r.pay+' tickets. ':'Earn '+p.pay+' tickets, plus one for each bonus. ')+tips.join('. ')
 }
 function works(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m}=q,s=g.service,a=g.overlay;
    const guide=m?45:59,tw=m?w:(w-18)*.5,btn=m?51:58;
    const row=(h-guide-btn-(m?24:30))/(m?4:2),pad=m?8:16;
    head(c,'Workshop',x,y+(m?14:17),m?150:300,m?26:32);
    text(c,s.trips+' jobs   /   '+s.earned+' tickets earned',right,y+(m?15:17),m?16.3:18.4,mint,'number','right',w-(m?150:301));
    for(let i=0;i<4;i++){
       const p=J.works[i],rx=m?x:x+i%2*(tw+18),ry=y+guide+(m?i:Math.floor(i/2))*row,ok=J.canBuy(g,i);
       const bh=row-pad,hx=rx+(m?45:79),hy=ry+(m?24:40);
       Z.inset(c,rx,ry,tw,bh,a.bought===i?'well':'base',a.bought===i);
       if(!m)Z.button(c,rx+19,hy-23,46,46,'navy',3,2.1);
       icon(c,p.icon,rx+(m?23:42),hy,m?23:28,i===3?gold:mint);
       text(c,p.name,hx,hy,m?19:24,chalk,'bold','left',tw-(m?182:213));
       const wx=m?115:146,wy=m?42:47;
       const cost=ok||'Get for '+p.cost;
       const px=rx+tw-wx-(m?7:19),py=ry+(m?6:16);
       button(c,g,'air.buy.'+i,px,py,wx,wy,cost,ok?'navy':'lime',ok?'':'ticket',m?16.3:18,!!ok,(ok?ok+'. ':'')+p.name+' · '+p.cost+' tickets. '+p.line);
       para(c,p.line,rx+(m?14:23),ry+(m?61:94),tw-(m?25:47),m?16.4:20,dim,'regular',m?18.23:26,2);
       if(!m)metric(c,i===3?'ONE CARD RUN':'ALL RIDES',rx+23,ry+bh-23,233,14.6,gold)
    }
    const by=bottom-btn;
    button(c,g,'air.quiz',x,by,m?w*.455:302,btn,'Film quiz','navy','camera',m?17.6:20.4);
    const p=x+(m?w*.455:302)+11;
    button(c,g,'air.jobs',p,by,right-p,btn,'Find work','lime','ticket',m?18:21);
    a.label='Workshop. '+s.bank+' tickets available. '+s.earned+' earned.'
 }
 function quiz(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m}=q,a=g.overlay;
    const i=a.quiz,p=C.films[i],picked=a.pick>=0,win=a.pick===p[3],all=g.service.reels===63;
    const up=m?132:167,wh=m?49:58,by=bottom-wh;
    rect(c,x,y,w,up,14,'#1f423f',rim,1.3);
    for(let j=14;j<w-12;j+=23)for(let k of [y+7,y+up-15])rect(c,x+j,k,11,8,2,'#0a1c2f');
    metric(c,'FILM CLUB    /    0'+(i+1)+' OF 06',x+21,y+(m?41:53),w*.636,m?14.7:18,mint);
    head(c,p[0],x+21,y+(m?84:105),w-43,m?30:43);
    const score=Sky.journal.count(g.service.reels);
    text(c,score+' / 6',right-21,y+(m?41:53),m?16:21,gold,'number','right',90);
    const off=y+up+29;
    para(c,p[1],x+2,off+(m?0:8),w-4,m?20.4:24,chalk,'bold',m?24:29,m?2:1);
    const dy=m?off+50:off+54;
    const bh=m?clamp((by-dy-95)/3,42,54):64;
    for(let j=0;j<3;j++){
       const bx=m?x:x+w*j/3,ty=m?dy+j*(bh+8):dy,cw=m?w:w/3-(j===2?0:11);
       const selected=picked&&j===a.pick;
       button(c,g,'air.answer.'+j,bx,ty,cw,bh,(j+1)+'     '+p[2][j],selected?win?'lime':'red':'navy',selected?win?'check':'close':'',m?17.3:20,false,p[2][j])
    }
    const row=dy+(m?(bh+8)*3:bh)+20;
    const reply=win?(a.reward?'+1 ticket. ':'')+p[4]:picked?'Missed it. Try another answer.':'One ticket for every new reel. Keep trying until you get it.';
    para(c,reply,x+4,row,w-8,m?16.7:21,win?mint:picked?'#ffad89':dim,'bold',m?20:24,2);
    const mid=m?w*.471:w*.42;
    button(c,g,'air.list',x,by,mid,wh,'Back','navy','left',m?17.4:20.2);
    button(c,g,'air.next',x+mid+11,by,w-mid-11,wh,win&&all?'All six found':win?'Next reel':'Skip reel','lime','right',m?17.8:21);
    a.label=p[0]+'. '+p[1]+' '+reply
 }
 function chat(c,g,q){
    const {x,y,wide:w,tall:h,bottom,right,m,compact}=q,a=g.overlay,s=g.service,engine=F.memory(g);
    const blue=!!(s.perks&2),bird=Sky.signal.portrait(blue);
    const last=engine.chat.at(-1-a.back)||a.greeting;
    const lw=m?w:330,lx=m?x:x+lw+26,width=right-lx,top=m?y+(compact?98:131):y;
    const bh=m?50:59,bY=bottom-bh;
    const color=blue?mint:gold;
    const hero=m?top-y-10:h;
    T.landscape(c,x,y,lw,hero,6);
    c.save();X.contour(c,x+2,y+3,lw-4,hero-6,14);c.clip();
    const mist=c.createLinearGradient(x,m?y:y+hero*.36,m?x+.86*lw:x,m?y:y+hero*.64);
    mist.addColorStop(0,'#1e32741c');mist.addColorStop(.56,'#1d286bde');mist.addColorStop(1,'#17183cfb');
    c.fillStyle=mist;c.fillRect(x,y,lw,hero);
    const px=x+(m?hero*.599:lw*.5),py=y+(m?hero*.5:171);
    const side=m?hero*1.17:lw-34,bob=g.still?0:Math.sin(g.now*2.16)*2.51;
    raise(c,.361,7,9);image(c,bird,px-side*.5,py-side*.412+ bob,side,side*.84);flat(c);
    c.restore();
    const nameX=m?x+side+11:x+23,headY=m?y+hero*.34:y+346;
    head(c,'Finch Nine',nameX,headY,m?lw-176:lw-49,m?25:35);
    const mode=F.describe(g),below=headY+(m?29:40);
    accent(c,nameX+6,below,7,mint);
    text(c,mode,nameX+19,below,m?16.7:19.2,mint,'bold','left',lw-(m?side+50:69));
    if(!m){
       wave(c,x+22,y+436,lw-40,31,g.still?.4:g.now*2.19,color);
       para(c,'Local courier. Your radio messages stay in this session.',x+23,bottom-55,lw-47,17.4,dim,'regular',21.5,2)
    }
    const bar=top+(m?17:24),dimLabel=engine.chat.length>0;
    metric(c,dimLabel?'YOU    /    '+(engine.chat.length-a.back)+' OF '+engine.chat.length:'CITY POST    /    LIVE',lx+2,bar,width-111,m?14:16,dim);
    if(engine.chat.length>1){
       const wh=m?36:42;
       small(c,g,'air.prev','left',right-1.5*wh-7,bar,wh,'Previous message',true);
       small(c,g,'air.newer','right',right-.5*wh,bar,wh,'Next message',true)
    }
    const question=last.question||'On the line with Finch';
    const mid=bar+(m?39:54);
    text(c,question,lx+2,mid,m?21.2:26.4,chalk,'italic','left',width-7,-.35);
    const band=mid+(m?28:37),floor=bY-(m?65:82),ht=floor-band-12;
    // A reply from the city post office, with an airmail edge.
    Z.button(c,lx,band,width,ht,'paper',4,2.2);
    const step=m?20:26;
    for(let j=0;j<Math.floor((width-31)/step);j++){
       const u=lx+14+j*step,z=band+5;
       poly(c,[[u,z+6],[u+5,z],[u+step*.72,z],[u+step*.72-5,z+6]],j%2?'#357abb':'#ec6546')
    }
    const tagY=band+(m?31:39);
    metric(c,'FINCH    /    88.9',lx+(m?14:23),tagY,width-152,m?14.3:16.6,'#1a5a78');
    wave(c,right-(m?87:136),tagY,m?73:114,m?15:22,g.still?1:g.now*2.45,'#18657e');
    const baseline=band+(m?59:82),size=m?20.16:24.5,spaceY=m?24.86:31;
    const room=band+ht-baseline-17;
    const lines=para(c,last.body,lx+(m?14:23),baseline,width-(m?28:46),size,'#1a254a','regular',spaceY,m?Math.max(3,Math.floor(room/spaceY)+1):5);
    const openY=baseline+(lines-1)*spaceY+size*.95,free=band+ht-12-openY;
    if(free>42){
       const sh=Math.min(free,109),end=band+ht-8;
       const img=X.sprite('air-postmark',237,44,h=>{
          const {box:b,line:l,oval:o}=h;
          const sea='#47669b',tint='#7898ab',dawn='#efa35d',cream='#fff2c9',navy='#313f76';
          for(let i=0;i<14;i++){
             const u=22+i*14,v=13+7*Math.sin(i*1.67);
             b(u,32-v,9,v,'#b7b4b5');b(u+3,27-v,1,5,'#b7b4b5');b(u+2,30-v,4,v,'#b7b4b5');
             for(let j=2;j<v;j+=4)b(u+1,32-v+j,5,1,cream)
          }
          b(3,31,227,2,tint);b(9,35,179,1,sea);b(76,39,147,1,tint);
          for(let i=0;i<19;i++){const u=i*11+5;b(u,33,7,1,cream);b(u+1,37+i%3,7,1,i%3?tint:cream)}
          for(const x of [45,99]){
             l(x-16,30,x,12,sea);l(x,12,x+18,30,sea);b(x,10,2,22,navy);
             b(x-19,27,37,2,sea);b(x,9,7,3,dawn)
          }
          o(187,17,12,12,dawn);b(181,24,18,7,tint);b(196,8,8,24,cream);b(200,8,5,24,sea);
          b(196,23,9,5,dawn);b(196,14,9,4,dawn);b(193,9,15,2,navy);b(195,4,11,5,dawn);b(198,4,5,5,cream);b(194,2,13,2,navy);b(198,0,5,2,sea)
       });
       c.save();c.globalAlpha=.81;
       const sw=Math.min(sh*237/44,width-32);
       X.image(c,img,lx+(width-sw)*.5,end-sh,sw,sh);
       c.restore()
    }
    const n=last.choices.length,space=m?6:10;
    const tw=(width-space*(n-1))/n;
    last.choices.forEach((v,i)=>{
       const left=lx+i*(tw+space);
       button(c,g,'air.reply.'+i,left,floor,tw,m?49:56,v.title,'navy','',m?16.5:19,false,v.question||v.title)
    });
    const bw=m?64:112;
    const ww=width-bw-(m?7:10);
    a.input={x:lx,y:bY,w:ww,h:bh};
    if(!g.wire.question){
       Z.inset(c,lx,bY,ww,bh,'base');
       text(c,a.draft||'Ask about a place, job or plan…',lx+15,bY+bh*.5,m?17.1:20,dim,'regular','left',ww-25)
    }
    button(c,g,'air.send',right-bw,bY,bw,bh,m?'':'Send','lime','right',19.4,false,'Send question to Finch');
    a.label='Finch Nine, '+mode+'. '+last.body
 }
 function draw(c,g,l){
    const q=pad(g,l),a=g.overlay;
    a.input=null;
    frame(c,g,l,q);
    if(a.quiz>=0)quiz(c,g,q);
    else if(a.tab===0)rides(c,g,q);
    else if(a.tab===1)chat(c,g,q);
    else if(a.tab===2)(a.receipt||a.medals?ticket:jobs)(c,g,q);
    else works(c,g,q)
 }
 return {pad,draw,tabs,bonuses}
})();
