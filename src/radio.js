'use strict';
// The radio pauses traffic controls. Jobs advance in play time only, never
// while reading a briefing, typing a question or framing a photograph.
Sky.radio=(()=>{
 const I=Sky.ink,L=Sky.layout,J=Sky.jobs,H=Sky.helm,F=Sky.finch,Q=Sky.frequency,C=Sky.cinema,G=Sky.game;
 const {text,para,icon,rect,line,poly,disk,raise,flat,colors:P}=I,{button,hit,hover,clamp}=L;
 const clear=g=>{g.hover=g.focus=g.held=null;g.wire.change?.(g)};
 function open(g,tab=0,receipt=false){
    if(g.pending||g.overlay||g.trip?.commute||g.trip?.hedge||g.council?.watch&&!g.trip)return false;
    if(g.trip){g.trip.map=g.trip.guide=false}
    const active=J.job(g)||g.service.paused,m=F.memory(g);
    const j=receipt?m.receipt?.id:active?.id;
    const a={kind:'radio',tab,ride:Math.max(0,H.fleet.findIndex(v=>H.current(g)===v.kind)),
       job:j??0,receipt,medals:false,confirm:-1,bought:-1,input:null,back:0,
       greeting:Q.recommendations(g),quiz:-1,pick:-1,from:tab,label:'Rides and radio'};
    G.cue(g,'page');return Sky.options.push(g,a)
 }
 function tab(g,i){
    const a=g.overlay;
    if(!a||a.kind!=='radio'||i<0||i>3)return false;
    a.tab=i;a.medals=a.receipt=false;a.confirm=a.quiz=a.bought=-1;
    a.input=null;a.back=0;
    if(i===1){a.greeting=Q.recommendations(g);a.back=0}
    clear(g);G.cue(g,'tap');return true
 }
 function accept(g,i,resume=false,force=false){
    const a=g.overlay,active=J.job(g),saved=g.service.paused;
    if(active?.id===i&&!force)return Sky.options.close(g);
    if(resume&&saved?.id===i)return J.start(g,i,true);
    if(a.confirm===i||!saved&&!active)return J.start(g,i);
    tab(g,2);a.job=a.confirm=i;return true
 }
 function quiz(g){
    const a=g.overlay;
    a.from=a.tab;a.pick=-1;a.reward=false;a.receipt=a.medals=false;a.confirm=-1;
    a.quiz=Math.max(0,C.films.findIndex((_,i)=>!(g.service.reels&1<<i)));
    G.cue(g,'page');clear(g);return true
 }
 function answer(g,i){
    const a=g.overlay,p=C.films[a.quiz];
    if(a.pick===p[3]||!p[2][i])return false;
    a.pick=i;
    if(i===p[3]){
       if(!(g.service.reels&1<<a.quiz)){
          g.service.reels|=1<<a.quiz;J.token(g,1);a.reward=true;G.save(g)
       }
       G.cue(g,'stamp')
    }else G.cue(g,'disabled');
    clear(g);return true
 }
 function submit(g,query){
    const a=g.overlay;
    if(a?.kind!=='radio'||a.tab!==1||a.quiz>=0)return false;
    if(query==null)query=g.wire.question?.()||'';
    query=query.trim().slice(0,114);
    if(!query){g.wire.listen?.();return true}
    Q.answer(g,query);a.back=0;
    clear(g);return true
 }
 function click(g,id){
    const a=g.overlay;
    if(!id||a?.kind!=='radio')return false;
    if(id==='back'||id==='dismiss'||id==='air.close')return a.clubOrigin?Sky.club.resume(g):Sky.options.close(g);
    const [,op,k]=id.split('.'),i=+k;
    if(op==='wallet')return tab(g,3);
    if(op==='tab')return tab(g,i);
    if(op==='list')return a.quiz>=0&&a.clubOrigin?Sky.club.resume(g):tab(g,a.quiz>=0?a.from:2);
    if(op==='quiz')return quiz(g);
    if(op==='next'){
       if(a.pick===C.films[a.quiz][3]&&g.service.reels===63)return tab(g,a.from);
       let n=(a.quiz+1)%6;
       for(let j=0;j<6&&g.service.reels!==63&&g.service.reels&1<<n;j++)n=(n+1)%6;
       if(n===a.quiz)n=(n+1)%6;
       a.quiz=n;a.pick=-1;a.reward=false;G.cue(g,'page');clear(g);return true
    }
    if(op==='answer'&&a.quiz>=0)return answer(g,i);
    if(op==='undo'){a.confirm=-1;clear(g);return true}
    if(op==='medals'){a.medals=true;a.receipt=false;G.cue(g,'page');clear(g);return true}
    if(op==='ride'||op==='job'){
       if(!Number.isInteger(i)||i<0||i>5)return false;
       a[op]=i;a.confirm=-1;a.medals=a.receipt=false;
       G.cue(g,'tap');clear(g);return true
    }
    if(op==='jobs')return tab(g,2);
    if(op==='go'||op==='walk'){
       const kind=op==='walk'?'walk':H.fleet[a.ride].kind;
       Sky.options.close(g);
       if(H.current(g)===kind&&g.trip&&!g.trip.room&&!g.trip.meet&&!g.trip.ride&&!g.trip.wheel&&!g.trip.fly&&!g.trip.vista)return true;
       return H.take(g,kind)
    }
    if(op==='start'||op==='accept'||op==='restart'){
       const id=a.job;
       if(a.confirm===id)return J.start(g,id);
       return accept(g,id,op!=='restart'&&g.service.paused?.id===id,op==='restart')
    }
    if(op==='pause'){
       J.pause(g);Sky.options.close(g);G.note(g,'Checkpoint saved. Resume in Jobs.','ticket');return true
    }
    if(op==='buy'){
       if(J.buy(g,i)){a.bought=i;clear(g);return true}return false
    }
    if(op==='send')return submit(g);
    if(op==='prev'||op==='newer'){
       const len=g.shift.chat.length;
       a.back=len?(a.back+len+(op==='prev'?1:-1))%len:0;clear(g);return true
    }
    if(op==='reply'){
       const item=g.shift.chat.at(-1-a.back)||a.greeting,v=item.choices[i];
       a.back=0;clear(g);return Q.execute(g,v)
    }
    return false
 }
 function key(g,key){
    const a=g.overlay,k=key.toLowerCase();
    const fire=op=>click(g,'air.'+op);
    if(k==='escape'||k==='l'){
       if(a.confirm>=0)return fire('undo');
       if(a.quiz>=0||a.medals)return fire('list');
       return fire('close')
    }
    const enter=k==='enter'&&!g.focus,n=/^[1-6]$/.test(k)?+k-1:-1;
    if(a.quiz>=0)return n>=0&&n<3?fire('answer.'+n):enter?fire('next'):false;
    if(k==='arrowleft'||k==='q')return tab(g,(a.tab+3)%4);
    if(k==='arrowright'||k==='e')return tab(g,(a.tab+1)%4);
    if(k==='f'&&a.tab!==1)return tab(g,1);
    if(k==='j'&&a.tab!==2)return tab(g,2);
    if(a.tab===1){
       if(enter||k==='/'){g.wire.listen?.();return true}
       if(k==='arrowup'||k==='arrowdown')return fire(k==='arrowup'?'prev':'newer');
       if(n>=0&&n<3)return fire('reply.'+n);
       return false
    }
    if(a.tab===3){
       if(n>=0&&n<4)return fire('buy.'+n);
       if(k==='t')return fire('quiz');
       return false
    }
    if(enter)return fire(a.tab===0?'go':a.receipt?'close':'start');
    if(a.tab===0&&k==='0')return fire('walk');
    const op=a.tab===0?'ride':'job';
    if(n>=0)return fire(op+'.'+n);
    if(k==='arrowup'||k==='arrowdown')return fire(op+'.'+((a[op]+(k==='arrowup'?5:1))%6));
    return false
 }
 function duty(g,id){
    const j=J.job(g),a=F.memory(g),r=g.trip;
    if(id==='duty.action')return J.press(g);
    if(id==='duty.swap')return J.pick(g);
    if(id==='duty.job')return open(g,2);
    if(id==='duty.help')return open(g,1);
    if(id==='duty.clear'){
       if(r.car)r.car.guide=null;if(r.craft)r.craft.guide=null;
       a.walk=a.pin=null;F.askBack(g);return true
    }
    if(id==='duty.auto'){
       if(Sky.stroll.current(g))return Sky.stroll.toggle(g);
       if(r.craft?.guide||r.car?.guide){
          if(r.car)r.car.guide=null;if(r.craft)r.craft.guide=null;
          return true
       }
       const p=j?J.next(g):a.pin;
       return p?J.assist(g,p):false
    }
    return false
 }
 function mini(c,g,sc){
    const m=g.shift,b=m.bird,j=m.job;
    const target=j?J.next(g):m.pin;
    if(target&&!(j?.id===5&&!j.hint)){
       const v=Sky.stroll.current(g);
       const x=(v?target.x:target.cx??target.x)*sc,z=(v?target.z:target.cz??target.z)*sc;
       if(v){
          const points=[[g.trip.x*sc,g.trip.z*sc],...v.path.slice(v.index+1).map(p=>[p.x*sc,p.z*sc])];
          line(c,points,'#0c213d',5.61);line(c,points,'#ffcc47',2.78)
       }else if(!g.trip.car?.guide){
          c.save();c.setLineDash([2.7,3.31]);line(c,[[g.trip.x*sc,g.trip.z*sc],[x,z]],'#ffffe5d3',1.36);c.restore()
       }
       disk(c,x,z,5.1,'#ff7849','#061830',1.62);disk(c,x,z,1.9,'#fff6cb');
       if(j?.id===3||j?.id===4){
          for(const q of J.list(g))if(q!==target)disk(c,q.cx*sc,q.cz*sc,3.6,P.paper,P.dark,1.43)
       }
    }
    if(b&&b.task!=='off'&&b.task!=='follow'){
       const x=b.x*sc,y=b.z*sc;disk(c,x,y,5.1,'#ffcf51','#102138',1.52);
       line(c,[[x-2.3,y-1],[x,y+1.5],[x+2.3,y-1]],'#112d46',1.37)
    }
 }
 function drawTarget(c,g,p,near,hidden,minY){
    if(!p||hidden||near||!g.cam?.proj)return;
    const l=g.l,{W,H}=l,eye=g.cam.eye;
    const x=p.cx??p.x,z=p.cz??p.z,d=F.length({x:eye[0],z:eye[2]},p);
    const world=[x,p.air?p.y:p.n!=null&&p.n<30?1.47:.425,z];
    const [u,v,depth]=g.cam.proj(world);
    if(depth<.1||v<minY||u<32||u>W-32||v>H*.788||(p.air&&d<4.4))return;
    const r=l.mobile?10.7:12.2;
    const up=Math.max(minY+3,Math.min(H*.72,v-r-7));
    c.save();c.translate(u,up);
    poly(c,[[0,r*1.68],[-r*.79,r*.34],[r*.79,r*.34]],'#0a2032');
    disk(c,0,0,r+3.29,'#0a2032','#f6fffeae',1.26);disk(c,0,0,r*.894,'#ffcd52');
    disk(c,0,0,r*.366,'#0d1d34');
    c.restore()
 }
 function street(c,g,l){
    const r=g.trip,m=g.shift,j=m.job,p=j?J.next(g):m.pin;
    if(!r||!j&&!p||r.map||r.guide||r.room||r.ride||r.meet||r.wheel||r.commute||r.hedge||r.vista)return;
    const {W,H,mobile}=l;
    const b=m.bird,done=j?j.goals.filter(v=>j.done&(1<<v.i)).length:0;
    const v=Sky.stroll.current(g);
    const auto=v?.auto||r.craft?.guide||r.car?.guide,near=j?.near,other=j&&J.list(g).length>1;
    const target=v?.ahead||p||b;
    const distance=v?Math.ceil(v.distance*17):p?Math.round(17*J.distance(r,p)):0;
    const hide=j?.id===5&&!j.hint&&!near;
    const touch=mobile||g.touchDevice,top=mobile?(r.car?267:211):104;
    const w=mobile?W-26:Math.min(602,W-556),h=mobile&&hide?89:mobile?69:76;
    const left=mobile?13:(W-w)/2+(r.craft?49:0),right=left+w;
    const each=mobile?10:14,by=top+each,bh=h-2*each;
    drawTarget(c,g,p,near,hide,top+h+19);
    const label=v?auto?'Take over':'Follow':j?J.action(g):auto?'Take over':'Auto route';
    const glyph=v?auto?'pause':'walk':!j?'pin':near?'check':j.id===3&&!j.used||j.id===5&&!j.hint?'radio':auto?'pause':'right';
    const head=j?J.jobs[j.id].name:'Finch Nine';
    const sub=v?p.name:hide?p.clue:p?p.n==null||p.n>29?p.name:(Sky.rules.spots[p.n].name+'  ·  '+C.name(p.n)):'Finch is delivering';
    const route=v?auto?'Guided':'On foot':j?(done+'/'+j.goals.length+'   /   '+J.clock(j.time)):b?.task==='wait'?'Waiting':'Marked';
    const info=(mobile?route:head+'    /    '+route).toUpperCase()+(p&&!hide?'    ·    '+distance+' M':'');
    const width=mobile?v?114:135:183,alt=other||!j;
    const bx=right-width-each,mid=top+h*.5;
    const ox=mobile?38:52,tx=left+ox+7;
    const space=bx-tx-(alt?(mobile?49:58):11);
    const hoverInfo=j?'duty.job':'duty.help';
    Sky.enamel.button(c,left,top,w,h,hover(g,hoverInfo)?'blue':'navy',3,2);
    const cx=left+ox*.5+4;
    if(target&&!hide&&!near){
       const yaw=Math.atan2((target.cx??target.x)-r.x,(target.cz??target.z)-r.z)-r.yaw;
       c.save();c.translate(cx,mid);c.rotate(-yaw);
       const u=mobile?10.56:13.53;
       poly(c,[[0,-u*1.39],[u,u], [0,u*.663],[-u,u]],'#ffdb73');c.restore()
    }else icon(c,near?'check':hide?'camera':'radio',cx,mid,24,P.lime);
    text(c,info,tx,top+(mobile?18:22),mobile?13.55:14.41,P.mint,'number','left',space,.68);
    if(hide)para(c,sub,tx,top+(mobile?39:43),space,mobile?16.54:17.32,'#fff','bold',mobile?17.4:19,mobile?3:2);
    else text(c,sub,tx,top+(mobile?44:50),mobile?19.5:21.53,'#fff','bold','left',space);
    hit(g,hoverInfo,left,top,bx-left-(alt?48:5),h,head+'. '+sub+'. '+route);
    if(alt){
       const k=other?'duty.swap':'duty.clear';
       L.small(c,g,k,other?'loop':'close',bx-(mobile?25:31),mid,mobile?38:45,other?'Change destination ( ] )':'Clear waypoint',true)
    }
    button(c,g,j?'duty.action':'duty.auto',bx,by+(bh>56?(bh-52)/2:0),width,bh>56?52:bh,label,near||!auto?'lime':'light',mobile?'':glyph,mobile?17.47:18.58,false,label+' (Z)',touch?'':'Z');
    if(!mobile&&j&&!g.still&&j.time<6.28&&r.craft&&!auto&&!near){
       const txt=r.craft.kind==='plane'?'WASD   Pilot       E / Q   Height       Shift   Boost':'W / S   Throttle       A / D   Steer       Space   Brake';
       Sky.enamel.inset(c,W/2-241,H-64,482,40,'base');
       text(c,txt,W/2,H-44,17,'#fff','bold','center',450)
    }
 }
 return {drawTarget,open,tab,quiz,accept,submit,click,key,duty,street,mini,draw:Sky.receiver.draw}
})();
