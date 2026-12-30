'use strict';
// Glance at a neighbour from the board or during a walk. No encounter or
// photograph advances a day, redraws a card or modifies the save format.
Sky.meet=(()=>{
 const R=Sky.rules,D=Sky.dots,L=Sky.layout,A=Sky.roam;
 const {cast}=Sky.dotModel,{icon,rect,text,grad,flat,raise,disk,line,para,colors:P}=Sky.ink;
 const lines=[
    ['첫 빵을 잡았네. 김 조심해!','방앗간이 멈췄어. 물레방아를 한 번 돌려 줘.','시험을 해 봤어. 오리들은 현금을 더 좋아하더라.'],
    ['이거 좀 들어 줄래? 아, 아직 뜨거워.','들어와서 나랑 같이 화로에 불을 붙여.','관람차의 마지막 볼트를 여기서 만들었어.'],
    ['자, 내 소매에 묻은 향신료가 뭔지 맞혀 봐.','사프란! 우리 등불 아래서 빛나.','등불이 걸리면 비단이 두 배는 고급스러워 보여.'],
    ['열쇠? 내 왕관 아래에 두지.','벽난로에 네 몫 장작을 놓아 뒀어.','왼쪽 왕좌는 삐걱거려. 오른쪽을 써 봐.'],
    ['문 닫습니다! 아, 너구나. 기다릴게.','역을 지나 창가 자리로 와.','제일 좋은 풍경은 다리만 지나면 있어.'],
    ['새 봉오리야! 피기 전에 보러 와.','온실 꽃은 신호에 맞춰 펴.','부끄러운 꽃들에겐 시간을 조금 더 줘.'],
    ['커피는 내가 준비했어. 종은 네가 울려.','내 커피의 10%를 기부했어. 한 모금 마실래?','나는 우유를 두 방울 넣어.'],
    ['따뜻해? 여분의 태양을 가져왔어.','핵이 준비됐어. 점화해 볼래?','두 번째 태양은 효율이 점점 줄어.'],
    ['비행 갑판에서 우리 집이 보여.','들어와. 이륙 허가를 내 줄게.','관람차 위로 낮게 한 번 날아 봐.'],
    ['궤도 위 저 점이 내 점심이야.','고리를 빠르게 돌려 봐. 되찾을 수 있을지 몰라.','통제 우주가 먼저 도착했어.'],
    ['지도에 네 자리를 조금 남겨 뒀어.','모형의 블록을 누르면 같이 거기로 가.','그 벽돌은 어차피 쌓였을까?'],
    ['나는 배에 맞춰 시계를 맞춰.','조수 시계를 감고 하늘을 봐.','배는 늘 1분 늦어.'],
    ['다리가 흥얼거리는 곡 알아?','피아노를 쳐 봐. 낮은 음은 내가 맡을게.','마지막 화음은 밤 열차에서 썼어.'],
    ['저 위에선 도시의 모든 시대가 보여.','관람차에 네 자리를 남겨 뒀어.','한 바퀴 돌 때마다 배에 손을 흔들어.']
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
       const words=['안녕!','이 풍경 정말 좋아.','관람차에서 보자!','물가에서 봐.','반가워!','같은 방향이야?','자리 하나 남겨 줘!','어이, 이웃!'];
       const phrase=o.host?(Sky.postbag?.line(g.post,o.id)||lines[o.id][r.room?2:0]):Sky.arcades.greeting(g.s.charter,o)||words[o.seed%words.length];
       Sky.game.note(g,o.name+'   ·   '+phrase,'waveDot')
    }
    return true
 }
 function target(g,cam,dir){
    const r=g.trip;
    if(r.fly&&r.y>3)return false;
    const a=D.pick(g.s,cam,g.still&&!r.room?0:g.now,dir);
    if(a?.n===-121&&g.s.opening)return {title:'만나기 '+a.name,run:()=>open(g,g.s.opening.n,true)};
    return a&&{title:'손 흔들 대상 '+a.name,run:()=>greet(g,a)}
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
    return Sky.cinema.full(a.id)+', '+a.job+' in '+A.mapName(g.s,m.n)+'. '+(greeting(g,m))+' 좌우로 이웃을 봐요. E는 '+(m.guest?Sky.opening.verbs[g.s.opening.k].toLowerCase():'wave')+', W는 걷기, Enter는 방문, Escape는 돌아가기예요.'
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
    Z.letter(c,short?'점들':'점 만나기',x+d+(short?5:9),y-1.5,mobile?16.5:18.9,'#fffadc','bold','left',w-d-(short?13:mobile?22:48),2);
    if(!mobile)Z.keycap(c,x+w-34,y-13,'G',false,23);
    c.restore();
    L.hit(g,'meetDots',x,y-d*.55,w,d*1.1,'점들을 만나 보세요 · '+cast[id].name+' 그리고 이웃 (G)')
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
    const title=g.s.lastSite>=0?'만나기 '+cast[id].name:'점들을 만나 보세요';
    const w=Math.min(402,room),x=left+(room-w)/2;
    const hot=L.hover(g,'meetDots'),held=g.held==='meetDots';
    const ty=y+(held?2:0);
    const Z=Sky.enamel,X=Sky.pixel;
    if(hot)Z.button(c,x,y-32,w,64,'blue',4,2,held);
    else X.fill(c,x,y-32,w,64,'#141841eb',16);
    Sky.puppets.head(c,x+37,ty-4,66,id,hot);
    Z.letter(c,title,x+80,ty-13,22.8,'#fffad5','italic','left',w-130,2);
    const info=R.uses(g.s)+4+'개 구역   /   '+D.population(g.s)+' 점';
    text(c,info,x+81,ty+12.4,16.6,'#b3eaff','bold','left',w-124);
    Z.keycap(c,x+w-39,ty-14,'G',hot,25);
    L.hit(g,'meetDots',x,y-32,w,64,'만나기 '+cast[id].name+' 그리고 다른 점들 (G). '+info)
 }
 function draw(c,g,l){
    const r=g.trip,m=r.meet,a=cast[m.id],s=g.s;
    const {W,H,mobile}=l,pad=mobile?14:28;
    c.save();
    c.fillStyle=grad(c,0,0,0,H,[[0,'#04162a51'],[.23,'#08243a00'],[.706,'#07132700'],[1,'#05142a78']]);
    c.fillRect(0,0,W,H);
    // Everything in the centre is tappable, including the character.
    L.hit(g,'hello',W*.253,H*.146,W*.494,H*.628,'손 흔들 대상 '+a.name);
    const bx=pad,by=pad,bw=mobile?Math.min(259,W-192):307;
    Sky.enamel.button(c,bx,by,bw,69,'black',4,2.4);
    icon(c,'pin',bx+28,by+34,28,P.lime);
    text(c,m.guest?'개장일    /    '+R.spots[m.n].name:'점들을 만나 보세요    '+(m.i+1)+' / '+m.sites.length,bx+52,by+19,13.52,P.mint,'number','left',bw-66,.84);
    text(c,A.mapName(s,m.n),bx+51,by+44,mobile?21:24,'#fff','italic','left',bw-65,-.6);
    const gap=mobile?50:58,y=pad+34.5;
    let xx=W-pad;
    if(mobile){L.small(c,g,'closeMeet','close',xx-23,y,45,'돌아가기',true);xx-=gap}
    else{L.button(c,g,'closeMeet',xx-137,y-25,137,50,'뒤로','navy','left',19);xx-=148}
    L.small(c,g,'daylight',r.light===2?'moon':'sun',xx-23,y,mobile?44:48,'조명 바꾸기',true);
    L.small(c,g,'studio','camera',xx-23-gap,y,mobile?44:48,'사진 '+a.name+' (U)',true);
    if(mobile)L.button(c,g,'club',pad,pad+77,133,43,'클럽 88','navy','club',17.5,false,'클럽 88 방문 (C)');
    else L.button(c,g,'club',bx+bw+11,by+8,167,53,'클럽 88','navy','club',20,false,'클럽 88 방문 (C)');
    const author=Sky.postbag?.forHost(m.id);
    if(author>=0&&Sky.letters.native(g)&&Sky.postbag.unlocked(g.post,author)){
       const s=Sky.postbag.person(author)+'의 편지';
       L.button(c,g,'storyMeet',mobile?pad+142:bx+bw+189,mobile?pad+77:by+8,mobile?167:205,mobile?43:53,s,'light','letter',mobile?17.5:19,false,'읽기 '+s+' (V)')
    }
    const size=mobile?46:58;
    for(const i of [-1,1]){
       const cx=i<0?pad+size/2:W-pad-size/2,cy=H*(m.guest&&H>W*1.28?.275:.454);
       const id=i<0?'prevDot':'nextDot',hot=L.hover(g,id)||g.held===id;
       Sky.enamel.button(c,cx-size/2,cy-size/2,size,size,hot?'yellow':'blue',4,2.4,g.held===id);
       icon(c,i<0?'left':'right',cx,cy,size*.52,hot?P.dark:'white');
       L.hit(g,id,cx-size/2,cy-size/2,size,size,i<0?'이전 점':'다음 점')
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
    const verb=m.guest?Sky.opening.verbs[s.opening.k]:'손 흔들기';
    const buttons=[['waveDot',verb,'navy',m.guest?Sky.postbag.choice(s.opening.k).icon:'waveDot'],['walkDot',wide?'여기로 걸어가기':'걷기','navy','walk'],['insideDot',s.slots[m.n]===13?'관람차 타기':'안으로 들어가기','lime',s.slots[m.n]===13?'wheel':'door']];
    for(let j=0;j<buttons.length;j++){
       const [key,label,theme,ic]=buttons[j];
       L.button(c,g,key,start+j*(cell+space),ty,cell,58,label,theme,ic,wide?19:17.7,false,j===0?(m.guest?verb+' with '+a.name+' (E)':'손 흔들 인사: '+a.name):j===1?'점들과 함께 걷기':'방문 '+Sky.places.name(s.slots[m.n]))
    }
    c.restore()
 }
 return {address,list,open,action,key,input,camera,description,greet,target,badgeWidth,board,draw}
})();
