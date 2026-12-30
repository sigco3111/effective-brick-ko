'use strict';
// Club 88 is an offline room on Prater Pier. The regulars are the same
// people you meet on the streets. Leaving restores your exact prior view.
Sky.club=(()=>{
 const G=Sky.game,L=Sky.layout,X=Sky.pixel,Z=Sky.enamel,P=Sky.puppets,D=Sky.dotModel.cast,C=Sky.cinema,A=Sky.boardwalk;
 const {text,para,icon,colors:ink}=Sky.ink,{button,hit,hover,clamp}=L;
 const floor=[35,445,149,232];
 const stations=[
    ['arcade','Arcade',81,158,18,42,122,97],
    ['dance','Jukebox',238,160,183,64,114,73],
    ['shake','Shakes',357,161,306,48,101,99],
    ['clothes','Outfits',442,162,417,42,56,100],
    ['finch','Finch',380,207,399,175,44,36]
 ];
 const moods=[['wave','Hello!','waveDot','Wave'],['dance','One more!','music','Dance'],['laugh','Ha ha!','smile','Laugh'],['heart','Love it!','heart','Heart']];
 const reply=[
    ['Oven’s off. I’m on the dance floor.','Two more shakes, then I’m dancing.','I put my best loaf on the guest list.'],
    ['Somebody has to keep the disco ball spinning.','You can fix a lot with one good hammer.','Even a broken heart? Ask me tomorrow.'],
    ['Do you like the cinnamon in the air?','It gets the whole pier dancing.','I put some on the popcorn as well.'],
    ['I’m guarding the last booth.','I’ve got a key for every door in the bay.','I just wish I knew which one was mine.'],
    ['The night train waits for the last dance.','I’ve got two tickets in my pocket.','One gets you home. One gets you lost.'],
    ['You made it! The palms asked about you.','I grew the one by the arcade.','It likes the noisy games.'],
    ['I paid a whole dollar for this song.','I gave ten cents to the pier fund as well.','I keep a very small ledger.'],
    ['I wired the floor to my sun.','I meant to make it glow on the beat.','It keeps picking a different drummer.'],
    ['See that light across the water?','Line up with it when you bring the Tern in.','That’s how I find my way home.'],
    ['I’ve worked it out. You’re here twice.','Once on the dance floor. Once in the mirror.','I’m still waiting for my other shake.'],
    ['I kept this spot free for a dance floor.','Every city needs a bit of spare space.','We nearly put a car park here.'],
    ['Both my watches say it’s dancing time.','The second one is always a beat ahead.','Makes me very good at the jukebox.'],
    ['Request a song at the jukebox!','I take requests in the key of sea.','The gulls take care of the high notes.'],
    ['I can see the whole pier from my wheel.','The dance floor looks like a tiny waffle.','I bet Oat is responsible.']
 ];
 const flavors=['Moonberry','Pink comet','Saffron','Mint chip'];
 const arcadeTitles=['Rose Light','Switchboard','Harbor Pilot','Film club'];
 const directions={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};
 const visitor=(id,x,y)=>({id,x,y,ox:x,oy:y,index:0,start:0,stop:0,face:'idle'});
 const safeLook=n=>Number.isInteger(n)&&n>=0&&n<P.hats.length?n:0;
 const setCue=(g,k='tap')=>G.cue(g,k);
 function open(g,silent=false){
    if(g.overlay||g.pending||g.trip?.commute||g.trip?.hedge||g.council?.watch&&!g.trip)return false;
    const shift=g.clubVisits||0;g.clubVisits=shift+1;
    const ids=[9,8,11,5,7,3,4,2,6,10,13,1];
    const recent=g.post&&(g.post.active>=0?g.post.active:g.s.opening?.k??g.post.order[0]);
    const resident=recent>=0?Sky.postbag.host(recent>>1):null;
    const spot=g.trip?.meet?.id??resident;
    if(Number.isInteger(spot)&&spot!==0&&spot!==12){ids.splice(ids.indexOf(spot),1);ids.unshift(spot)}
    const i=Number.isInteger(spot)&&spot!==0&&spot!==12?0:shift%3*4;
    const friends=[visitor(ids[i],68,190),visitor(ids[i+1],141,214),visitor(12,174,159),visitor(ids[i+2],290,180),visitor(0,341,199),visitor(ids[i+3],403,159)];
    const a={kind:'club',me:visitor(14,235,198),friends,station:'',page:'',then:g.now,camera:235,direction:new Set(),
       start:g.now,auto:g.now+4.7,chat:0,next:0,target:null,step:0,drink:-1,order:-1,version:0,running:false,label:'Club 88. Prater Pier. Tap to walk, talk with a resident or visit the arcade.'};
    const pal=a.friends.find(v=>v.id===resident)||a.friends[2];
    const memory=Sky.postbag?.line(g.post,pal.id,true);
    // Meet beside the friend who invited us. Both faces fit even when the
    // room is wider than the handheld view.
    if(memory&&g.l?.mobile){
       a.camera=a.me.x=pal.x+(pal.x<200?42:-32);
       a.me.y=pal.x>300?228:pal.y<180?211:154;
       a.me.flip=pal.x>a.me.x
    }
    say(a,pal,g.now,memory||'Hey, Scout!',memory?5.24:3.64,'wave');
    if(!silent)setCue(g,'page');return Sky.options.push(g,a)
 }
 function say(a,speaker,t,line,duration=3.4,mood='wave'){
    a.bubble={speaker,line,start:t,until:t+duration};
    a.label='Club 88. '+(speaker.id===14?'Scout':D[speaker.id].name)+' says '+line;
    act(speaker,t,mood,Math.min(2.55,duration));a.version++
 }
 function act(w,t,m,duration){w.start=t;w.stop=t+duration;w.face=m}
 function clear(g){g.hover=g.focus=g.held=g.press=null;g.wire.change?.(g)}
 function jukebox(g){
    const a=g.overlay;if(a?.kind!=='club'||a.page)return false;
    a.page='jukebox';a.target=null;a.direction.clear();a.me.moving=false;
    a.next=0;a.bubble=null;a.scrub=null;a.auto=g.now+9;
    a.running=false;a.version++;clear(g);return true
 }
 function panel(g,name){
    const a=g.overlay;
    a.page=name;a.label='Club 88. Prater Pier.';a.target=null;a.direction.clear();a.running=false;a.selection=name==='closet'?g.clubLook:0;
    a.version++;clear(g);setCue(g,'page');return true
 }
 function end(g){
    const a=g.overlay;
    if(a.page==='jukebox'){
       if(a.boxGuest){a.boxGuest.running=false;return Sky.options.push(g,a.boxGuest)}
       if(a.returnPiano)return Sky.options.close(g);
       a.scrub=null;a.page='';a.auto=g.now+8;
       const s=Sky.jukebox.read(g);
       if(Sky.turntable.active(s)){
          a.running=true;
          const echo=a.friends.find(w=>w.id===12);
          if(echo)say(a,echo,g.now,s.side?'You wrote that bit!':Sky.postbag.latest(g.post,0)===1?'This one’s for the bus driver!':'One more for the last train!',3,'dance')
       }
       clear(g);return true
    }
    if(a.page)return panel(g,'');
    setCue(g,'tap');return Sky.options.close(g)
 }
 // A temporary stack only for activities entered from the room. A real
 // ride or a city visit deliberately leaves the club.
 function another(g,id){
    const a=g.overlay;
    a.target=null;a.direction.clear();a.page='';a.running=false;Sky.options.push(g,null);
    let ok;
    if(id<3){
       ok=Sky.journal.play(g,id)
    }else{
       ok=Sky.radio.open(g,id===3?3:1);
       if(ok&&id===3)Sky.radio.quiz(g)
    }
    if(ok&&g.overlay){g.overlay.clubOrigin=a;return true}
    Sky.options.push(g,a);return false
 }
 function resume(g){
    const a=g.overlay?.clubOrigin;if(!a)return false;
    a.then=g.now;a.next=0;a.bubble=null;a.auto=g.now+5;a.version++;
    Sky.options.push(g,a);G.save(g);setCue(g,'page');return true
 }
 function nearby(a){
    let id='',d=48,label='Meet a Dot',icon='bubble';
    for(let i=0;i<a.friends.length;i++){
       const w=a.friends[i],r=Math.hypot(a.me.x-w.x,(a.me.y-w.y)*1.21);
       if(r<d){id='dot'+i;d=r;label=D[w.id].name;icon='bubble'}
    }
    for(const [kind,title,x,y] of stations){
       const r=Math.hypot(a.me.x-x,(a.me.y-y)*1.21);
       if(r<d){id=kind;d=r;label=title;icon=kind==='finch'?'radio':kind==='dance'?'music':kind}
    }
    if(!id)return ['step','Dance','music'];
    return [id,label,icon]
 }
 function walk(a,x,y,go=''){
    const [l,r,t,b]=floor;
    a.target={x:clamp(x,l,r),y:clamp(y,t,b),go};
    a.running=true;a.next=0;a.me.stop=0;a.direction.clear();a.version++;
    if(a.bubble?.speaker===a.me)a.bubble=null;
    return true
 }
 function go(g,name){
    const a=g.overlay;
    a.auto=g.now+7;a.order=-1;
    if(/^dot[0-5]$/.test(name)){
       const w=a.friends[Number(name.at(-1))],dir=w.x<72||w.x<381&&w.x<a.me.x?1:-1;
       return walk(a,w.x+dir*35,w.y+4,name)
    }
    if(name==='step')return express(g,1);
    if(name==='dance'&&a.me.x>170&&a.me.x<310&&a.me.y>142&&a.me.y<220)return arrive(g,name);
    const s=stations.find(u=>u[0]===name);
    if(s)return walk(a,s[2],s[3],name);
    return false
 }
 function arrive(g,name){
    const a=g.overlay,w=a.me,t=g.now;
    a.running=true;
    a.station=name;
    if(name.startsWith('dot')){
       const v=a.friends[Number(name.at(-1))];
       if(!v)return false;
       w.flip=v.x>w.x;v.flip=!w.flip;
       act(w,t,'wave',1.41);
       const i=v.index++%3;
       say(a,v,t,!i&&Sky.postbag?.line(g.post,v.id,true)||reply[v.id][i],4.7,i===2?'laugh':i?'idle':'wave');
       setCue(g,'tap');return true
    }
    if(name==='shake'){
       a.drink=(a.drink+1)%4;a.order=t;
       say(a,a.friends[4],t,flavors[a.drink]+' shake for Scout!',3.8,'wave');
       act(w,t,'heart',2);setCue(g,'bell');return true
    }
    if(name==='clothes')return panel(g,'closet');
    if(name==='arcade')return panel(g,'arcade');
    if(name==='finch')return another(g,4);
    if(name==='dance')return jukebox(g);
    return true
 }
 function express(g,i){
    const a=g.overlay,m=moods[i];if(!m)return false;
    a.target=null;a.direction.clear();a.auto=g.now+8;
    say(a,a.me,g.now,m[1],i===1?4:2.42,m[0]);
    act(a.me,g.now,m[0],i===1?5.25:2.3);
    a.next=g.now+.71;a.echo=i;a.running=true;
    setCue(g,i===1?'gear':i===3?'bell':'tap');return true
 }
 function replyTo(a,t){
    const i=a.echo;
    const near=a.friends.slice().sort((u,v)=>Math.hypot(u.x-a.me.x,u.y-a.me.y)-Math.hypot(v.x-a.me.x,v.y-a.me.y));
    const v=near[0];v.flip=a.me.x>v.x;
    const line=['Hi, Scout!','I know this one!','Ha!','Right back at you.'][i];
    say(a,v,t,line,2.96,moods[i][0]);
    if(i===1)for(const [j,w] of a.friends.entries())act(w,t+j*.08,'dance',4.01);
    else act(near[1],t+.2,i===3?'heart':'wave',1.83)
 }
 function tick(g,t){
    const a=g.overlay,dt=clamp(t-a.then,0,.084),w=a.me;
    a.then=t;
    if(a.page==='jukebox'){
       a.running=Sky.turntable.active(Sky.jukebox.read(g))&&!g.still;
       return
    }
    if(a.page)return;
    let x=0,y=0;
    for(const k of a.direction){const d=directions[k];if(d){x+=d[0];y+=d[1]}}
    const keys=!!(x||y);
    if(keys){a.target=null;a.next=0;w.stop=0}
    else if(a.target){x=a.target.x-w.x;y=a.target.y-w.y}
    const r=Math.hypot(x,y),speed=g.still&&!keys?1e5:141;
    const [left,right,top,bottom]=floor;
    const step=keys?dt*speed:Math.min(dt*speed*(r>105?1.44:1),r);
    if(r>.02){
       w.x=clamp(w.x+step*x/r,left,right);w.y=clamp(w.y+step*y/r,top,bottom);
       if(Math.abs(x)>.3)w.flip=x>0;
       a.step+=step*.074;a.auto=t+5.6;
       if(a.bubble?.speaker===w)a.bubble=null
    }
    w.moving=keys||!!a.target;
    if(a.target&&r<=step+.05){
       const name=a.target.go;
       w.x=a.target.x;w.y=a.target.y;w.moving=false;a.target=null;
       if(name){arrive(g,name);if(g.overlay!==a)return}
    }
    a.camera+=g.still?w.x-a.camera:(w.x-a.camera)*(1-Math.exp(-13*dt));
    if(a.next&&t>=a.next){replyTo(a,t);a.next=0}
    if(a.bubble&&a.bubble.until<t){a.bubble=null;a.version++}
    if(!g.still&&!a.bubble&&t>a.auto){
       const i=[2,0,4,3,1,5][a.chat++%6],v=a.friends[i];
       if(Math.abs(w.x-v.x)<112){
          const greeting=['Another round?','Watch this!','Nice shoes.','Last train at 8!','Meet me at the arcade.','Good evening.'][i];
          say(a,v,t,greeting,2.6,i%2?'wave':'dance')
       }
       a.auto=t+8.9
    }
    a.running=!!(w.moving||a.next||Math.abs(w.x-a.camera)>.2||a.bubble||a.friends.some(v=>v.stop>t)||w.stop>t)
 }
 function keyUp(g,key){
    const a=g.overlay;
    if(a?.kind==='club')a.direction.delete(key.toLowerCase())
 }
 function blur(g){if(g.overlay?.kind==='club')g.overlay.direction.clear()}
 function click(g,id){
    const a=g.overlay;
    if(id==='back'||id==='dismiss'||id==='room.close')return end(g);
    if(!id?.startsWith('room.'))return false;
    const [,op,val]=id.split('.'),i=Number(val);
    if(op==='letters'&&!a.page)return Sky.letters.show(g);
    if(op==='record'&&!a.page)return jukebox(g);
    if(a.page==='jukebox'&&op==='track')return val==='floor'?end(g):Sky.jukebox.action(g,val);
    if(op==='sound'){g.mute=!g.mute;g.wire.mute?.(g.mute);G.save(g);return true}
    if(a.page){
       if(op==='wear'&&Number.isInteger(i)&&i>=0&&i<P.hats.length){
          g.clubLook=i;G.save(g);panel(g,'');setCue(g,'pick');
          say(a,a.me,g.now,P.closet[i]+'!',2.3,'heart');a.running=true;return true
       }
       if(op==='game'&&Number.isInteger(i)&&i>=0&&i<4)return another(g,i);
       return false
    }
    if(op==='mood')return express(g,i);
    if(op==='see')return go(g,nearby(a)[0]);
    if(op==='floor')return walk(a,240,198);
    if(op==='west'||op==='east')return walk(a,a.me.x+(op==='west'?-1:1)*116,a.me.y);
    return go(g,op)
 }
 function key(g,key){
    const a=g.overlay,k=key.toLowerCase();
    if(k==='escape')return end(g);
    if(k==='m')return click(g,'room.sound');
    if(k==='v'&&!a.boxGuest&&!a.returnPiano&&Sky.letters?.native(g))return click(g,'room.letters');
    if(g.focus&&(k==='enter'||k===' '))return false;
    if(a.page==='jukebox')return Sky.jukebox.key(g,k);
    if(a.page){
       const closet=a.page==='closet',n=closet?8:4;
       let i=/^[1-8]$/.test(k)?+k-1:k==='enter'||k===' '?a.selection:-1;
       if(i>=0&&i<n)return click(g,closet?'room.wear.'+i:'room.game.'+i);
       if(directions[k]){
          const [x,y]=directions[k],cols=closet&&!g.l.mobile?4:2;
          a.selection=(a.selection+n+(x||y*cols))%n;g.hover=g.focus=null;setCue(g,'move');return true
       }
       return false
    }
    if(directions[k]){
       a.direction.add(k);a.target=null;a.running=true;g.focus=null;return true
    }
    if(/^[1-4]$/.test(k))return express(g,+k-1);
    const id={g:'close',e:'see',enter:'see',' ':'see',j:'record',f:'finch',c:'clothes',p:'arcade',b:'shake'}[k];
    return id?click(g,'room.'+id):false
 }
 function tap(g,x,y){
    const a=g.overlay,v=a.view;if(!v||a.page)return false;
    return walk(a,(x-v.x)/v.k,(y-v.y)/v.k)
 }
 function frame(l,a){
    const {W,H,mobile}=l;
    const top=mobile?64:0,bottom=mobile?184:114;
    const h=H-top-bottom;
    const k=mobile?Math.min(3.71,Math.max(W/A.W,h/255)):Math.min(h/244,W/A.W);
    const min=(W-A.W*k)/2;
    const x=k*A.W<=W?min:clamp(W*.5-a.camera*k,W-A.W*k,0);
    const y=top+Math.max(-9*k,(h-A.H*k)/2);
    return {x:Math.round(x),y:Math.round(y),top,k,bottom,h}
 }
 function speech(c,g,x,y,who,sentence,max=310){
    const m=g.l.mobile,size=m?17.6:20.5,step=size*1.14;
    const w=Math.min(max,Math.max(138,sentence.length*size*.532+33));
    const rows=w<sentence.length*size*.534+28?2:1,h=rows*step+43;
    const u=clamp(x-w/2,12,g.l.W-w-12),v=Math.max(g.l.mobile?72:16,y-h-21);
    const a=clamp(x,u+18,u+w-34);
    X.fill(c,u+3,v+5,w,h,'#160c4056',17);
    X.fill(c,u,v,w,h,'#1e173c',18);X.fill(c,u+3,v+3,w-6,h-6,'#f0ae70',15);
    X.fill(c,u+3,v+3,w-6,h-10,'#fffbe1',15);
    c.fillStyle='#1e173c';c.fillRect(a-3,v+h-3,24,8);c.fillRect(a+3,v+h+5,12,6);
    c.fillStyle='#f0ae70';c.fillRect(a,v+h-4,17,7);c.fillRect(a+5,v+h+3,7,5);
    c.fillStyle='#fffbe1';c.fillRect(a+1,v+h-9,15,7);c.fillRect(a+6,v+h-2,5,6);
    text(c,who,u+16,v+17,size*.784,'#ac3851','number','left',w-29,1.38);
    para(c,sentence,u+15,v+39,w-27,size,'#18143d','bold',step,rows)
 }
 function room(c,g,a,l,v){
    const {W,H,mobile}=l,t=g.still?2.18:g.now;
    const {x,y,k}=v,px=u=>x+k*u,py=w=>y+k*w;
    const minX=Math.max(0,x),maxX=Math.min(W,px(A.W)),minY=Math.max(v.top,py(0)),maxY=Math.min(H-v.bottom,py(A.H));
    if(maxX<W||minY>v.top||maxY<H-v.bottom){
       c.fillStyle=Z.grad(c,0,0,W,H,['#090f2e','#1d235b','#723e71','#241343'],39);c.fillRect(0,0,W,H);
       Z.window(c,minX-12,minY-12,maxX-minX+24,maxY-minY+24,'dusk',false,false)
    }
    c.save();c.beginPath();c.rect(0,v.top,W,H-v.bottom-v.top);c.clip();
    const disc=Sky.jukebox.read(g),nowPlaying=disc.state==='playing'&&!g.still;
    const clock=nowPlaying?disc.pos:t;
    c.save();c.translate(x,y);c.scale(k,k);A.stage(c,nowPlaying?clock*2/2.035:t);
    if(a.target){
       const m=a.target;
       c.fillStyle='#160e43';c.fillRect(m.x-5,m.y-2,10,4);
       c.fillStyle=ink.lime;c.fillRect(m.x-4,m.y-2,8,2);
       c.fillStyle='#fffbe6';c.fillRect(m.x-2,m.y-4,4,2)
    }
    c.restore();
    const select=(id,u,z,w,h,title)=>{
       const x1=Math.max(0,px(u)),x2=Math.min(W,px(u+w)),y1=Math.max(v.top,py(z)),y2=Math.min(H-v.bottom,py(z+h));
       if(x2-x1<24||y2-y1<29)return false;
       hit(g,'room.'+id,x1,y1,x2-x1,y2-y1,title);
       return hover(g,'room.'+id)
    };
    hit(g,'room.floor',minX,minY,maxX-minX,maxY-minY,'Walk onto the dance floor');
    let tip;
    for(const [kind,name,u,z,left,top,w,h] of stations){
       if(select(kind,left,top,w,h,kind==='shake'?'Order a milkshake':'Walk to '+name)){
          tip=[px(left+w*.5),py(top),name]
       }
    }
    const lift=g.still?0:Math.round(Math.sin(t*3.5)*2);
    const f=X.sprite('room-finch'+(Math.floor(t*8)%2),38,30,p=>Sky.coast.finch(p,Math.floor(t*8)%2));
    c.fillStyle='#3513336b';c.fillRect(px(411),py(213),k*20,k*3);
    X.image(c,f,px(401),py(178+lift),k*38,k*30);
    const people=[...a.friends,a.me].sort((u,w)=>u.y-w.y);
    const tags=[],faces=[];
    for(const w of people){
       const i=a.friends.indexOf(w),me=w===a.me;
       const on=w.start<=g.now&&g.now<w.stop;
       const dancing=nowPlaying&&!on&&!w.moving&&clock>=3.5&&clock<124.9&&
          (me||w.id===12||(Math.floor(clock/4)+w.id)%3!==0);
       let pose=w.moving?'walk':on?w.face:dancing?'dance':!g.still&&((t+w.id*.47)%4.27)<.153?'blink':'idle';
       const beat=g.still?0:Math.floor(w.moving?a.step:dancing?clock*4+(w.id%2)*2:Math.max(0,g.now-w.start)*6.18);
       const height=(11+w.y*.167)*k;
       const bounce=g.still?0:(pose==='dance'?Math.abs(Math.sin(dancing?clock*Math.PI*2:t*6.38))*3:pose==='idle'&&!me?Math.sin((t+w.id)*3.67)*.64:0);
       const u=Math.round(px(w.x)),z=Math.round(py(w.y-bounce));
       if(u<-height*.5||u>W+height*.5)continue;
       const hot=me||u<19||u>W-19?false:select('dot'+i,w.x-height/k*.376,w.y-height/k*.91,height/k*.752,height/k*.98,'Talk to '+C.full(w.id));
       const name=me?'Scout':D[w.id].name;
       faces.push({u,z:z-height*.56,k:height*.316});
       const active=hot||me;
       X.fill(c,u-height*.318,py(w.y-3),height*.636,k*5,active?'#121039d9':'#1f103c81',10);
       if(active){c.fillStyle=me?'#ffde71':'#94ffe1';c.fillRect(u-height*.227,py(w.y+.44),height*.454,k*1.05)}
       P.draw(c,u,z,Math.round(height),w.id,pose,beat,me?g.clubLook:0,w.flip??w.x<a.me.x);
       if(['heart','dance','laugh'].includes(pose)&&on){
          const id=pose==='dance'?'music':pose==='heart'?'heart':'smile';
          icon(c,id,u+height*.365,z-height*.943+Math.sin(t*4)*3,Math.min(32,k*10.3))
       }
       if(me&&a.drink>=0&&g.now-a.order<8&&a.order>=0)icon(c,'shake',u-height*.29,z-height*.32,39);
       if(!a.bubble||a.bubble.speaker!==w){
          tags.push([u,py(w.y+4),name,me,hot])
       }
    }
    c.save();c.translate(x,y);c.scale(k,k);A.rails(c);c.restore();
    for(const [u,z,name,me,hot] of tags){
       const w=27+name.length*(mobile?8.1:9.14),h=mobile?24:27;
       if(u-w/2<2||u+w/2>W-2||z+h>maxY)continue;
       if(faces.some(f=>Math.abs(f.u-u)<f.k+w*.48&&Math.abs(f.z-z-h/2)<f.k+h*.5))continue;
       X.fill(c,u-w/2,z,w,h,hot?'#fff5c3':me?'#fec452':'#18163ac9',9);
       text(c,name,u,z+h/2,mobile?15:17,me||hot?'#301639':'#fffce6','bold','center',w-11)
    }
    if(a.bubble&&!a.page){
       const {speaker:w,line}=a.bubble;
       const u=px(w.x),z=py(w.y-(11+w.y*.167));
       if(u>2&&u<W-2)speech(c,g,u,z,w.id===14?'SCOUT':D[w.id].name.toUpperCase(),line,mobile?Math.min(294,W*.67):334)
    }
    if(tip&&!a.page&&!mobile){
       const [u,z,label]=tip,w=label.length*13+26,top=Math.max(9,z-47);
       X.fill(c,u-w/2,top,w,34,'#191537',9);
       text(c,label,u,top+17,18,'#fff8bd','bold','center',w-11)
    }
    c.restore()
 }
 function controls(c,g,a,l,v){
    const {W,H,mobile}=l,t=H-v.bottom;
    const song=Sky.jukebox.read(g),playing=Sky.turntable.active(song);
    const radioName=playing?song.side?'Side B':'12:12':song.state==='paused'?'Resume':'Jukebox';
    const labelJ=playing?'Now playing '+(song.side?'Marginal Notes':'The 12:12')+'. Open jukebox (J)':'Open the Club 88 jukebox (J)';
    if(mobile){
       Z.band(c,0,0,W,64,'deep',0);
       L.small(c,g,'room.close','left',34,32,48,'Leave Club 88',true);
       button(c,g,'room.record',70,10,Math.min(173,W-281),44,radioName,playing?'lime':'navy','music',18,false,labelJ);
       if(Sky.letters?.native(g))button(c,g,'room.letters',W-201,10,136,44,'Letters','light','letter',17.5,false,'Read letters (V)');
       else text(c,'PRATER PIER',W-72,32,14.5,'#c4efff','number','right',Math.max(64,W-289),1.17);
       L.small(c,g,'room.sound',g.mute?'mute':'sound',W-33,32,44,'Sound',true)
    }else{
       button(c,g,'room.close',19,17,125,48,'Back','navy','left',20,false,'Leave Club 88');
       button(c,g,'room.record',156,17,playing?189:164,48,playing&&!song.side?'The 12:12':radioName,playing?'lime':'navy','music',19,false,labelJ);
       if(Sky.letters?.native(g))button(c,g,'room.letters',W-246,17,161,48,'Letters','light','letter',19,false,'Read letters (V)');
       L.small(c,g,'room.sound',g.mute?'mute':'sound',W-45,41,52,'Sound',true)
    }
    if(v.k*A.W>W+2&&mobile){
       if(v.x<-1) L.small(c,g,'room.west','left',28,v.top+v.h*.845,43,'Walk left',true);
       if(v.x+v.k*A.W>W+1)L.small(c,g,'room.east','right',W-28,v.top+v.h*.845,43,'Walk right',true)
    }
    Z.band(c,0,t,W,H-t,'deep',0);
    c.fillStyle='#141742';c.fillRect(0,t,W,4);c.fillStyle='#70d1e9';c.fillRect(0,t+4,W,2);
    const [id,label,ico]=nearby(a);
    const wide=Math.min(1495,W),start=mobile?13:(W-wide)/2+20;
    const top=t+(mobile?11:16);
    const span=mobile?W-2*start:wide-40;
    const my=mobile?71:80;
    Z.inset(c,start,top,my,my,'dusk',false,2.3);
    P.draw(c,start+my/2,top+my-2,my-3,14,'idle',0,g.clubLook);
    const message=mobile?'Tap to walk':'Click to walk or use WASD';
    const gap=mobile?7:9,action=mobile?155:166,x=start+my+(mobile?12:19),end=mobile?start+span:x+244+action;
    Z.letter(c,'Scout',x,top+(mobile?17:22),mobile?23:26,'#fff8ce');
    text(c,message,x,top+(mobile?47:52),mobile?16.5:17,'#c6e9ff','regular','left',end-action-x-16);
    button(c,g,'room.see',end-action,top+5,action,my-11,id.startsWith('dot')?'Hi, '+label:label,'lime',ico,mobile?18:19,false,'Interact with '+label+' (E)');
    const area=mobile?start:end+26,st=mobile?t+89:top,cell=(start+span-area-gap*6)/7;
    for(let i=0;i<7;i++){
       const name=i<4?moods[i][3]:['Arcade','Outfits','Finch'][i-4];
       const ico=i<4?moods[i][2]:['arcade','clothes','radio'][i-4];
       const id='room.'+(i<4?'mood.'+i:['arcade','clothes','finch'][i-4]);
       const h=mobile?77:my+1,z=area+i*(cell+gap),u=z+cell*.5;
       const active=hover(g,id)||g.held===id;
       Z.button(c,z,st,cell,h,active?'blue':i<4?'navy':'black',4,2,g.held===id);
       icon(c,ico,u,st+26,mobile?30:35);
       Z.letter(c,name,u,st+56,mobile?13.8:17.2,'#fff6da','bold','center',cell-6,1.87);
       hit(g,id,z,st,cell,h,name+' ('+(i<4?i+1:['P','C','F'][i-4])+')')
    }
 }
 function sheet(c,g,a,l){
    const {W,H,mobile}=l,closet=a.page==='closet',rows=closet&&mobile?4:2,cols=closet&&!mobile?4:2;
    const n=closet?8:4;
    const w=mobile?Math.min(535,W-30):closet?860:682,h=mobile?Math.min(H-38,closet?706:551):closet?565:547;
    const x=(W-w)/2,y=(H-h)/2;
    c.fillStyle='#111239bd';c.fillRect(0,0,W,H);
    g.hits=[];hit(g,'dismiss',0,0,W,H,'Go back to the floor');
    Z.window(c,x,y,w,h,'deep');hit(g,'sheet',x,y,w,h,'');
    const title=closet?'Outfits':'Pier arcade';
    icon(c,closet?'clothes':'arcade',x+45,y+45,40);
    Z.letter(c,title,x+79,y+43,mobile?29:35,'#fff7d3','italic','left',w-161);
    L.small(c,g,'room.close','close',x+w-43,y+44,46,'Back to the floor',true);
    Z.rule(c,x+23,y+78,w-46);
    const gap=mobile?8:13,pad=mobile?18:24,v=y+95,cw=(w-pad*2-gap*(cols-1))/cols,ch=(h-119-gap*(rows-1))/rows;
    const items=closet?P.closet:arcadeTitles;
    const keys=items.map((v,i)=>'room.'+(closet?'wear.':'game.')+i);
    const hot=keys.findIndex(v=>hover(g,v));
    for(let i=0;i<n;i++){
       const txt=items[i],name=keys[i],u=x+pad+(cw+gap)*(i%cols),z=v+(ch+gap)*Math.floor(i/cols);
       const on=hot<0?a.selection===i:hot===i,equipped=closet&&i===g.clubLook;
       const fg=Z.button(c,u,z,cw,ch,on?'yellow':'navy',4,2.5,g.held===name);
       Z.inset(c,u+8,z+8,cw-16,ch-53,on?'dusk':'well',false,2);
       const cx=u+cw/2;
       if(closet)P.draw(c,cx,z+ch-47,ch-57,14,on&&!g.still?'wave':'idle',Math.floor(g.now*3.5),i);
       else{
          const inside=ch-58;
          c.save();X.contour(c,u+10,z+10,cw-20,inside,12);c.clip();
          Sky.posters.draw(c,[3,7,8,4][i],u+10,z+10,cw-20,inside);c.restore();
          const v=['sun','network','boat','ticket'][i];
          Z.button(c,cx-25,z+ch-85,50,47,'navy',4,2);icon(c,v,cx,z+ch-63,32)
       }
       text(c,txt,cx,z+ch-25,mobile?17:20,fg,'bold','center',cw-18);
       Z.keycap(c,u+12,z+13,String(i+1),on,22);
       if(equipped)icon(c,'star',u+cw-27,z+25,25);
       const q=hit(g,name,u,z,cw,ch,(closet?'Wear ':'Play ')+txt+(equipped?' (wearing)':''));
       if(closet)q.pressed=equipped
    }
    a.label=closet?'Outfits. Wearing '+P.closet[g.clubLook]+'.':'Pier arcade. Choose a game.'
 }
 function draw(c,g,l){
    const a=g.overlay;g.hits=[];
    const v=a.view=frame(l,a);
    room(c,g,a,l,v);controls(c,g,a,l,v);
    if(a.page==='jukebox')Sky.jukebox.draw(c,g,a,l);
    else if(a.page)sheet(c,g,a,l)
 }
 return {open,jukebox,station:stations,draw,tick,click,key,keyUp,blur,tap,resume,nearby,safeLook}
})();
