'use strict';
// Glance at a neighbour from the board or during a walk. No encounter or
// photograph advances a day, redraws a card or modifies the save format.
Sky.meet=(()=>{
 const R=Sky.rules,D=Sky.dots,L=Sky.layout,A=Sky.roam;
 const {cast}=Sky.dotModel,{icon,rect,text,grad,flat,raise,disk,line,para,colors:P}=Sky.ink;
 const lines=[
    ['You caught the first loaf. Mind the steam!','The mill’s stopped. Give the wheel a turn.','We ran a trial. The ducks preferred cash.'],
    ['Can you hold this? Actually, it’s still hot.','Come in and light the forge with me.','We made the wheel’s last bolt here.'],
    ['Go on, guess the spice on my sleeve.','Saffron! It glows under our lanterns.','The lanterns make every silk look twice as rich.'],
    ['The keys? I keep them under my crown.','There’s a log on the hearth for you.','The throne on the left squeaks. Try the right.'],
    ['Doors closing! Oh, it’s you. I’ll wait.','Come through the station for a window seat.','The best view is just past the bridge.'],
    ['A new bud! Come see before it opens.','The glasshouse flowers open on cue.','I give the shy ones a little more time.'],
    ['I’ve got the coffee. You ring the bell.','I pledged 10% of my coffee. Want a sip?','I take mine with two dots of milk.'],
    ['Warm enough? I brought a spare sun.','The core’s ready. Want to light it?','The second sun has diminishing returns.'],
    ['I can see my house from the flight deck.','Come inside. I’ll clear you for takeoff.','Try a low pass over the wheel.'],
    ['That speck in orbit is my lunch.','Speed up the rings. I might get it back.','The control universe got there first.'],
    ['I left a little room on the map for you.','Tap a block on my model and we’ll go there.','Would that brick have been laid anyway?'],
    ['I set my watch by the boats.','Wind the tide clock and watch the sky.','The boats are always a minute late.'],
    ['Do you know the tune the bridge hums?','Try the piano. I’ll take the low notes.','I wrote the last chord on the night train.'],
    ['You can see every age of the city from up there.','I saved you a seat on the wheel.','I wave at the boats on every turn.']
 ];
 function address(g){
    const s=g.s,n=g.trip?A.locate(g.trip):-1;
    if(s.slots[n]>=0)return n;
    if(s.lastSite>=0&&s.slots[s.lastSite]>=0)return s.lastSite;
    return 17
 }
 function list(s,n){
    // Repeat buildings share an occupation. Start with the actual address
    // clicked, then visit each different kind of district once.
    const result=[],seen=new Set();
    for(const p of [n,...s.slots.map((v,i)=>i).sort((a,b)=>s.slots[a]-s.slots[b])]){
       if(s.slots[p]<0||seen.has(s.slots[p])||s.opening?.n===p&&s.slots[p]===Sky.opening.owners[s.opening.k>>1])continue;
       result.push(p);seen.add(s.slots[p])
    }
    return result
 }
 function stage(g,i){
    const r=g.trip,m=r.meet,sites=m.sites;
    A.clear(g);m.i=(i+sites.length)%sites.length;
    m.guest=sites[m.i]===-1&&!!g.s.opening;
    m.n=m.guest?g.s.opening.n:sites[m.i];
    const o=m.guest?Sky.opening.guest(g.s.opening):D.home(g.s,m.n);
    m.id=o.id;m.said=0;m.at=g.now;
    if(m.guest){
       const mark=g.post.marks[g.s.opening.k]?.shop;
       if(mark&&!mark.seen){mark.seen=true;Sky.game.save(g)}
    }
    r.hello={key:o.seed,at:g.now-.106};
    g.toast=null;Sky.game.cue(g,'dot'+m.id);g.wire.change?.(g)
 }
 function open(g,n=address(g),invite=false){
    const board=!g.trip;
    if(board)A.enter(g,n);
    const r=g.trip;
    if(r.guide||r.map)return false;
    const sites=list(g.s,n);
    if(g.s.opening){
       if(invite||n===g.s.opening.n)sites.unshift(-1);else sites.push(-1)
    }
    r.meet={board,sites};stage(g,0);return true
 }
 function greet(g,o){
    const r=g.trip;
    if(r.hello?.key===o.seed&&g.now-r.hello.at<.185)return true;
    const side=Math.sign(Math.sin(Math.atan2(r.x-o.x,r.z-o.z)-o.yaw));
    r.hello={key:o.seed,at:g.now,side};
    if(r.meet?.guest){
       const k=g.s.opening.k;
       r.hello.act=true;r.hello.film=g.post.marks[k]?.film;
       Sky.game.cue(g,Sky.opening.sounds[k])
    }else Sky.game.cue(g,'dot'+o.id);
    if(r.meet){
       r.meet.said=r.meet.said%3+1;
       g.wire.change?.(g)
    }else{
       const words=['Hi there!','Love this view.','Catch you at the wheel!','See you by the water.','Nice to see you!','Going my way?','Save me a seat!','Hey, neighbour!'];
       const phrase=o.host?(Sky.postbag?.line(g.post,o.id)||lines[o.id][r.room?2:0]):Sky.arcades.greeting(g.s.charter,o)||words[o.seed%words.length];
       Sky.game.note(g,o.name+'   ·   '+phrase,'waveDot')
    }
    return true
 }
 function target(g,cam,dir){
    const r=g.trip;
    if(r.fly&&r.y>3)return false;
    const a=D.pick(g.s,cam,g.still&&!r.room?0:g.now,dir);
    if(a?.n===-121&&g.s.opening)return {title:'Meet '+a.name,run:()=>open(g,g.s.opening.n,true)};
    return a&&{title:'Wave to '+a.name,run:()=>greet(g,a)}
 }
 function action(g,key){
    const r=g.trip,m=r.meet;
    if(key==='nextDot'||key==='prevDot'){stage(g,m.i+(key==='nextDot'?1:-1));return true}
    if(key==='hello'||key==='waveDot')return greet(g,m.guest?Sky.opening.guest(g.s.opening):D.home(g.s,m.n));
    if(key==='closeMeet'||key==='back'||key==='meetDots'){
       A.clear(g);r.meet=null;r.hello=null;g.toast=null;
       if(m.board)A.leave(g);
       else{r.then=g.now;g.wire.change?.(g)}
       return true
    }
    if(key==='walkDot'||key==='insideDot'){
       const n=m.n;r.meet=null;
       if(r.room&&r.room.n===n&&key==='insideDot'){A.clear(g);return true}
       A.visit(g,n);
       const a=m.guest?Sky.opening.view(g.s.opening):D.shot(g.s,n);
       r.x=a.x;r.z=a.z;r.y=Sky.footpaths.ground(g.s,r.x,r.z)+.122;
       r.pitch=-.197;r.yaw=a.yaw;r.zoom=1;r.first=g.now;r.hint=false;
       r.hello={key:m.guest?Sky.opening.seed+g.s.opening.k:n+1,at:g.now};
       if(key==='insideDot')Sky.places.enter(g,n);
       g.wire.change?.(g);return true
    }
    if(key==='daylight'){r.light=r.light===0?1:r.light===1?2:R.openCity(g.s)&&r.light===2?3:0;return true}
    if(key==='club')return Sky.club.open(g);
    if(key==='storyMeet')return m.guest?Sky.letters.show(g,Sky.postbag.forHost(m.id),'reply',g.s.opening.k):Sky.letters.show(g,Sky.postbag.forHost(m.id));
    if(key==='studio')return Sky.lens.open(g);
    if(key==='postcard'){g.wire.portrait?.(g);return true}
    if(key==='closeWalk'){A.leave(g);return true}
    return false
 }
 function key(g,k){
    if(g.focus&&['enter',' '].includes(k))return false;
    const name={v:'storyMeet',c:'club',arrowleft:'prevDot',a:'prevDot',arrowright:'nextDot',d:'nextDot',enter:'insideDot',e:'hello',' ':'hello',g:'closeMeet',escape:'closeMeet',w:'walkDot',t:'daylight',k:'postcard',r:'closeWalk'}[k];
    return name?action(g,name):false
 }
 function input(g,type,pointer,x,y,cancel){
    const r=g.trip,hit=L.find(g,x,y);
    if(type==='down'){
       g.focus=null;g.held=hit?.id;r.touch.set(pointer,{x,y,id:hit?.id||'hello'})
    }else if(type==='move')g.hover=hit?.id||null;
    else{
       const p=r.touch.get(pointer);r.touch.delete(pointer);g.held=null;
       if(!p||cancel)return;
       if(Math.abs(x-p.x)>49&&Math.abs(x-p.x)>Math.abs(y-p.y)*1.27)action(g,x<p.x?'nextDot':'prevDot');
       else if(Math.hypot(x-p.x,y-p.y)<26&&p.id===(hit?.id||'hello'))action(g,p.id)
    }
 }
 function greeting(g,m){
    if(m.guest)return Sky.postbag.counter(g.post,g.s.opening.k,m.said);
    return !m.said&&Sky.postbag?.line(g.post,m.id)||lines[m.id][m.said]||Sky.cinema.hosts[m.id][1]
 }
 function description(g){
    const m=g.trip.meet,a=cast[m.id];
    return Sky.cinema.full(a.id)+', '+a.job+' in '+A.mapName(g.s,m.n)+'. '+(greeting(g,m))+' Left and right for neighbours. E to '+(m.guest?Sky.opening.verbs[g.s.opening.k].toLowerCase():'wave')+', W to walk, Enter to visit, Escape to return.'
 }
 function camera(g,w,h){
    const r=g.trip,m=r.meet;
    if(m.guest){
       const a=Sky.opening.view(g.s.opening),handheld=w<h;
       return Sky.street.camera(w,h,[a.x,a.y,a.z],a.yaw,a.pitch-(handheld?.047:.014),r.light,handheld?.723:.904,null,r.park,null,{...r.hello,meet:-121,still:g.still})
    }
    const a=D.shot(g.s,m.n);
    const scale=w<h*.696?1.097:1;
    const pitch=a.pitch-(w<h?.105:.051);
    return Sky.street.camera(w,h,[a.x,a.y,a.z],a.yaw,pitch,r.light,scale,null,r.park,null,{...r.hello,meet:m.n,still:g.still})
 }
 function badge(c,g,x,y,id,w=174,mobile=false){
    const hot=L.hover(g,'meetDots'),down=g.held==='meetDots',d=mobile?45:53;
    const Z=Sky.enamel,center=x+d*.5,short=mobile&&w<133;
    c.save();c.translate(0,down?1:hot?-2:0);
    Z.button(c,x+4,y-d*.46,w-4,d*.92,hot?'blue':'navy',3,2,down);
    Z.button(c,x,y-d*.515,d,d*1.03,'yellow',3,2);
    Sky.puppets.head(c,center,y-2,d*.98,id,hot);
    Z.letter(c,short?'Dots':'Meet Dots',x+d+(short?5:9),y-1.5,mobile?16.5:18.9,'#fffadc','bold','left',w-d-(short?13:mobile?22:48),2);
    if(!mobile)Z.keycap(c,x+w-34,y-13,'G',false,23);
    c.restore();
    L.hit(g,'meetDots',x,y-d*.55,w,d*1.1,'Meet the Dots · '+cast[id].name+' and neighbours (G)')
 }
 const badgeWidth=l=>l.W-2*l.pad<533?91:143;
 function board(c,g,l,left,y,big,room=260){
    const {mobile,top,W}=l,n=address(g),id=g.s.opening?.n===n?Sky.opening.owners[g.s.opening.k>>1]:g.s.slots[n];
    if(big){
       if(mobile)badge(c,g,16,101,id,155,true);
       else badge(c,g,left+5*51+28,y,id,198);
       return
    }
    if(mobile){
       const bw=badgeWidth(l);
       badge(c,g,W-l.pad-202-bw,31.5,id,bw,true);
       return
    }
    const title=g.s.lastSite>=0?'Meet '+cast[id].name:'Meet the Dots';
    const w=Math.min(402,room),x=left+(room-w)/2;
    const hot=L.hover(g,'meetDots'),held=g.held==='meetDots';
    const ty=y+(held?2:0);
    const Z=Sky.enamel,X=Sky.pixel;
    if(hot)Z.button(c,x,y-32,w,64,'blue',4,2,held);
    else X.fill(c,x,y-32,w,64,'#141841eb',16);
    Sky.puppets.head(c,x+37,ty-4,66,id,hot);
    Z.letter(c,title,x+80,ty-13,22.8,'#fffad5','italic','left',w-130,2);
    const info=R.uses(g.s)+4+' districts   /   '+D.population(g.s)+' Dots';
    text(c,info,x+81,ty+12.4,16.6,'#b3eaff','bold','left',w-124);
    Z.keycap(c,x+w-39,ty-14,'G',hot,25);
    L.hit(g,'meetDots',x,y-32,w,64,'Meet '+cast[id].name+' and other Dots (G). '+info)
 }
 function draw(c,g,l){
    const r=g.trip,m=r.meet,a=cast[m.id],s=g.s;
    const {W,H,mobile}=l,pad=mobile?14:28;
    c.save();
    c.fillStyle=grad(c,0,0,0,H,[[0,'#04162a51'],[.23,'#08243a00'],[.706,'#07132700'],[1,'#05142a78']]);
    c.fillRect(0,0,W,H);
    // Everything in the centre is tappable, including the character.
    L.hit(g,'hello',W*.253,H*.146,W*.494,H*.628,'Wave to '+a.name);
    const bx=pad,by=pad,bw=mobile?Math.min(259,W-192):307;
    Sky.enamel.button(c,bx,by,bw,69,'black',4,2.4);
    icon(c,'pin',bx+28,by+34,28,P.lime);
    text(c,m.guest?'OPENING DAY    /    '+R.spots[m.n].name:'MEET THE DOTS    '+(m.i+1)+' / '+m.sites.length,bx+52,by+19,13.52,P.mint,'number','left',bw-66,.84);
    text(c,A.mapName(s,m.n),bx+51,by+44,mobile?21:24,'#fff','italic','left',bw-65,-.6);
    const gap=mobile?50:58,y=pad+34.5;
    let xx=W-pad;
    if(mobile){L.small(c,g,'closeMeet','close',xx-23,y,45,'Return',true);xx-=gap}
    else{L.button(c,g,'closeMeet',xx-137,y-25,137,50,'Back','navy','left',19);xx-=148}
    L.small(c,g,'daylight',r.light===2?'moon':'sun',xx-23,y,mobile?44:48,'Change light',true);
    L.small(c,g,'studio','camera',xx-23-gap,y,mobile?44:48,'Photograph '+a.name+' (U)',true);
    if(mobile)L.button(c,g,'club',pad,pad+77,133,43,'Club 88','navy','club',17.5,false,'Visit Club 88 (C)');
    else L.button(c,g,'club',bx+bw+11,by+8,167,53,'Club 88','navy','club',20,false,'Visit Club 88 (C)');
    const author=Sky.postbag?.forHost(m.id);
    if(author>=0&&Sky.letters.native(g)&&Sky.postbag.unlocked(g.post,author)){
       const s=Sky.postbag.person(author)+'’s letter';
       L.button(c,g,'storyMeet',mobile?pad+142:bx+bw+189,mobile?pad+77:by+8,mobile?167:205,mobile?43:53,s,'light','letter',mobile?17.5:19,false,'Read '+s+' (V)')
    }
    const size=mobile?46:58;
    for(const i of [-1,1]){
       const cx=i<0?pad+size/2:W-pad-size/2,cy=H*(m.guest&&H>W*1.28?.275:.454);
       const id=i<0?'prevDot':'nextDot',hot=L.hover(g,id)||g.held===id;
       Sky.enamel.button(c,cx-size/2,cy-size/2,size,size,hot?'yellow':'blue',4,2.4,g.held===id);
       icon(c,i<0?'left':'right',cx,cy,size*.52,hot?P.dark:'white');
       L.hit(g,id,cx-size/2,cy-size/2,size,size,i<0?'Previous Dot':'Next Dot')
    }
    const wide=!mobile,b=wide?Math.min(W-62,1114):Math.min(W-26,692),x=(W-b)*.5;
    const h=wide?108:186,v=H-h-(wide?25:18);
    Sky.enamel.window(c,x,v,b,h,'deep');
    const nameX=x+(wide?27:22),nameY=v+(wide?34:32);
    const title=Sky.cinema.full(m.id),spaceName=wide?292:Math.max(164,Math.min(251,b-236));
    Sky.enamel.letter(c,title,nameX,nameY,wide?31:24,'#fff8cd','italic','left',spaceName);
    const wid=Math.min(spaceName,c.measureText(title).width);
    line(c,[[nameX+wid+14,nameY-10],[nameX+wid+14,nameY+11]],'#d3e7ff58',1.2);
    text(c,a.job.toUpperCase(),nameX+wid+30,nameY+2,wide?15.5:14,'#c5fff8','number','left',wide?b-wid-557:b-wid-69,.92);
    const sentence=greeting(g,m);
    if(wide)text(c,sentence,nameX,v+76,21.7,'#f7fbff','regular','left',b-532,-.14);
    else para(c,sentence,nameX,v+73,b-43,20.6,'#fff','regular',24,2);
    const start=wide?x+b-470:x+13,ty=wide?v+24:v+h-71;
    const total=wide?449:b-26,space=wide?11:8,cell=(total-2*space)/3;
    const verb=m.guest?Sky.opening.verbs[s.opening.k]:'Wave';
    const buttons=[['waveDot',verb,'navy',m.guest?Sky.postbag.choice(s.opening.k).icon:'waveDot'],['walkDot',wide?'Walk here':'Walk','navy','walk'],['insideDot',s.slots[m.n]===13?'Ride wheel':'Go inside','lime',s.slots[m.n]===13?'wheel':'door']];
    for(let j=0;j<buttons.length;j++){
       const [key,label,theme,ic]=buttons[j];
       L.button(c,g,key,start+j*(cell+space),ty,cell,58,label,theme,ic,wide?19:17.7,false,j===0?(m.guest?verb+' with '+a.name+' (E)':'Wave hello to '+a.name):j===1?'Walk with the Dots':'Visit '+Sky.places.name(s.slots[m.n]))
    }
    c.restore()
 }
 return {address,list,open,action,key,input,camera,description,greet,target,badgeWidth,board,draw}
})();
