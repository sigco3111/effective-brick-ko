'use strict';
// Follow an actual matched resident from home to their job. The cable
// view uses the correct section and direction of the built gondola line.
// A road trip runs down the lanes of the neighbourhoods in the match.
Sky.commute=(()=>{
 const D=Sky.gondola,W=Sky.world,F=Sky.footpaths,L=Sky.layout,I=Sky.ink;
 const {sin,cos}=Sky.mesh,{clamp}=W,{spots}=Sky.rules;
 const {text,line,icon,disk,rect,colors:P}=I;
 const pi=Math.PI,turn=v=>Math.atan2(sin(v),cos(v));
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
 function street(e){
    // District centres are open crossroads. Use a continuous side lane,
    // including the four walkable interbank links at the two inner bridges.
    const points=[],legs=[];
    let total=0;
    const add=(x,z)=>{
       const p=points.at(-1),q={x,z};
       if(!p){points.push(q);return}
       const length=distance(p,q);if(length<.001)return;
       legs.push({p,q,from:total,end:total+length,length,yaw:Math.atan2(x-p.x,z-p.z)});
       total+=length;points.push(q)
    };
    const lots=(e.via>=0?[e.a,e.via,e.b]:[e.a,e.b]).map(n=>spots[n]);
    let p=lots[0];
    add(p.x-.2,p.z-.2);
    for(const q of lots.slice(1)){
       if(Math.abs(p.z-q.z)>15){
          const bridge=p.x<0?-15:5,lane=bridge+(bridge===-15?.4:.468);
          const h=p.z<10?4.8:15.2,t=p.z<10?15.2:4.8;
          add(p.x-.2,h);add(lane,h);add(lane,t);add(q.x-.2,t)
       }
       add(q.x-.2,q.z-.2);p=q
    }
    return {points,legs,total,duration:total/1.193+1.63}
 }
 function cable(c,e){
    const path=D.path(e.line,c.lines[e.line]),ids=c.lines[e.line];
    if(!path)return null;
    const j=ids.indexOf(e.a),k=ids.indexOf(e.b),dir=Math.sign(k-j);
    const first=path.legs.findIndex(v=>v.p.n===e.a&&v.q.n===ids[j+dir]);
    if(first<0)return null;
    const legs=path.legs.slice(first,first+Math.abs(k-j)),from=legs[0].from+.538;
    const total=legs.reduce((v,l)=>v+l.d,0),duration=legs.at(-1).end-from+.521;
    return {path,from,total,duration,points:[legs[0].p,...legs.map(p=>p.q)],legs}
 }
 function point(path,d){
    const l=path.legs.find(u=>u.end>=d)||path.legs.at(-1),f=clamp((d-l.from)/l.length);
    return {x:l.p.x+(l.q.x-l.p.x)*f,z:l.p.z+(l.q.z-l.p.z)*f}
 }
 function rider(s,a,t){
    const path=a.path,stop=path.duration-1.63,run=clamp((t-.365)/(stop+.9));
    // Integral of the speed ramp. The vehicle eases out from its home,
    // holds a steady cruise speed and rolls to a stop under the office.
    const q=.9/(stop+.9);
    const u=run<q?run*run/(2*q):run>1-q?1-q-(1-run)**2/(2*q):run-q/2;
    const d=path.total*clamp(u/(1-q)),p=point(path,d),ahead=point(path,d+.28),back=point(path,d-.28);
    const a0=point(path,d-.086),b0=point(path,d+.086);
    const x0=.5*p.x+.25*(a0.x+b0.x),z0=.5*p.z+.25*(a0.z+b0.z);
    const can=F.canStand(s,x0,z0),x=can?x0:p.x,z=can?z0:p.z;
    const heading=Math.atan2(ahead.x-back.x,ahead.z-back.z);
    const behind=Math.atan2(p.x-back.x,p.z-back.z),bank=d>.283&&d<path.total-.283?clamp(turn(heading-behind),-.234,.234):0;
    const delta=.036,dx=sin(heading)*delta,dz=cos(heading)*delta;
    const ground=F.ground(s,x,z)+.0017;
    const slope=clamp(Math.atan((F.ground(s,x+dx,z+dz)-F.ground(s,x-dx,z-dz))/(2*delta)),-.26,.26);
    return {x,z,y:ground+.114,heading,ground,d,slope,bank}
 }
 function passenger(a){
    const p=a.path,q=D.motion(p.path,p.from+a.t);
    const d=p.legs.reduce((v,l)=>l.end<=p.from+a.t?v+l.d:l.from>p.from+a.t?v:v+distance(q,l.p),0);
    // The camera looks down the arriving track during the last dwell.
    const edge=p.legs.find(l=>l.end>=p.from+a.t)||p.legs.at(-1);
    let heading=q.yaw;
    if(edge===p.legs[0]&&a.t<1.08)heading=edge.heading;
    if(p.from+a.t>=p.legs.at(-1).end)heading=p.legs.at(-1).heading;
    return {x:q.x,y:q.y-.212,z:q.z,d,heading,station:q.stop,waiting:q.waiting}
 }
 function update(g,dt=0,initial=false){
    const r=g.trip,a=r.commute;
    const old=a.t;
    if(!a.paused)a.t=Math.min(a.path.duration,a.t+dt*a.rate);
    if(!a.done&&a.t>=a.path.duration){
       a.done=true;Sky.game.cue(g,'bell');g.wire.change?.(g)
    }
    const p=a.rail?passenger(a):rider(g.s,a,a.t);
    a.pose=p;
    if(initial){
       a.view=p.heading;a.tilt=a.rail?.089:.369;a.arm=Infinity;
       r.yaw=a.rail?(a.link.line?-.231:.231):.187;r.pitch=0;r.zoom=1
    }else if(a.t!==old){
       const target=p.heading;
       a.view+=turn(target-a.view)*(g.still?1:1-Math.exp(-dt*(a.rail?7.2:13.85)));
       if(a.rail&&p.waiting&&!a.waiting&&!a.done)Sky.game.cue(g,'gear')
    }
    a.waiting=p.waiting;
    r.x=p.x;r.y=p.y;r.z=p.z;
    a.v=(a.done||a.paused)?0:(p.d-(a.last||0))/Math.max(.0001,dt);
    a.last=p.d
 }
 function entries(s){
    const c=s.charter;if(!c?.commutes)return [];
    const list=[],live=new Map();
    for(const link of c.commutes){
       for(let i=0;i<link.count;i++){
          const slot=live.get(link.a)||0;
          list.push({link,who:Sky.arcades.person(c,link.a,slot)});
          live.set(link.a,slot+1)
       }
    }
    return list
 }
 function start(g,n,index=-1){
    const choices=entries(g.s);
    const at=index>=0?index:choices.findIndex(({link:e})=>e.a===n||e.b===n);
    const choice=choices[at];if(!choice)return false;
    const {link,who}=choice,rail=link.line>=0;
    const path=rail?cable(g.s.charter,link):street(link);if(!path)return false;
    if(!g.trip)Sky.roam.enter(g,link.a);
    const r=g.trip;Sky.roam.clear(g);
    g.toast=g.focus=null;r.hint=false;r.scout=null;
    r.commute={link,who,path,rail,at,total:choices.length,t:0,rate:g.still?.65:1,paused:false,done:false,then:g.now};
    update(g,0,true);Sky.game.cue(g,rail?'gear':'bell');g.wire.change?.(g);
    return true
 }
 function camera(g,w,h){
    const r=g.trip,a=r.commute,p=a.pose;
    const yaw=a.view+r.yaw,tilt=clamp(a.tilt-r.pitch,-.193,.934);
    const up=sin(tilt),dx=-sin(yaw)*cos(tilt),dz=-cos(yaw)*cos(tilt);
    const extent=(a.rail?1.41:.487)*clamp(.68+.32*w/h,.84,1.15);
    const limit=Sky.flight.boom(g.s,r.x,r.y,r.z,dx,up,dz,extent);
    const dt=clamp(g.now-a.then,0,.09);a.then=g.now;
    a.arm=Math.min(limit,g.still?extent:a.arm+(extent-Math.min(a.arm,extent))*(1-Math.exp(-10*dt)));
    // At a tight tower or gateway use the passenger's own view instead.
    const inside=a.arm<(a.rail?.354:.195);
    const arm=inside?0:a.arm;
    const eye=[p.x+arm*dx,p.y+up*arm,p.z+arm*dz];
    const pitch=inside?clamp(r.pitch,-.76,.86):(a.rail?.032:.008-.033*clamp((.33-arm)*7))-tilt;
    const cam=Sky.street.camera(w,h,eye,yaw,pitch,r.light,r.zoom);
    cam.clock=r.liveSky&&!g.still;
    cam.journey={seed:a.who.seed,line:a.link.line,time:(a.path.from||0)+a.t,coat:a.who.coat};
    if(a.rail){
       if(inside)cam.tram=a.link.line
    }else if(!inside){
       const wave=a.done?clamp((g.now-(a.ended??=g.now))*1.85):0;
       const gaze=clamp(1.89-Math.abs(turn(yaw+pi-p.heading)));
       cam.avatar={...a.who,n:a.link.a,x:p.x,y:p.ground+Sky.bicycle.seat,z:p.z,ground:p.ground,
         yaw:p.heading,bank:p.bank*.256,slope:p.slope,bike:Sky.bicycle.motion(p.d,p.bank),
         phase:0,walk:0,turn:clamp(turn(yaw+pi-p.heading),-.49,.49)*gaze,look:gaze,
         tilt:-.097,wave:wave*clamp((a.ended??0)+2-g.now),since:g.now-(a.ended??0)}
    }
    return cam
 }
 function action(g,key){
    const r=g.trip,a=r.commute;
    switch(key){
       case 'job.back':Sky.roam.leave(g);Sky.game.cue(g,'page');return true;
       case 'job.next':return a.total>1&&start(g,null,(a.at+1)%a.total);
       case 'job.play':
          if(a.done)return start(g,null,a.at);
          a.paused=!a.paused;break;
       case 'job.speed':a.rate=a.rate<1?1:a.rate===1?2:.65;break;
       case 'job.explore':{
          const n=a.rail?a.pose.station:a.link.b;
          r.commute=null;Sky.roam.clear(g);
          if(a.rail)Sky.roam.visit(g,n);
          else{
             r.yaw+=a.view;r.pitch=.14;r.y=F.ground(g.s,r.x,r.z)+.122;
             r.at=F.siteAt(r.x,r.z);if(r.at<0)r.at=30;r.first=r.flash=g.now;r.hint=true
          }
          g.focus=null;Sky.game.cue(g,'door');return true
       }
       default:return false
    }
    Sky.game.cue(g,'tap');g.wire.change?.(g);return true
 }
 function key(g,k){
    if(k==='k'||k==='t')return Sky.roam.toggle(g,k==='k'?'postcard':'daylight');
    if(g.focus&&(k==='enter'||k===' '))return false;
    const op={escape:'back',r:'back',' ':'play',enter:'play',x:'explore',s:'speed',arrowright:'next'}[k];
    return op?action(g,'job.'+op):false
 }
 const lineName=a=>a.rail?D.label(a.link.line):'Bicycle';
 function describe(g){
    const a=g.trip.commute;
    return a.who.name+' travels from '+spots[a.link.a].name+' to '+spots[a.link.b].name+'. '+lineName(a)+'. '+(a.done?'Arrived.':a.paused?'Paused.':'In transit.')
 }
 function hud(c,g,l){
    const a=g.trip.commute,m=l.mobile,{W,H}=l,e=a.link;
    const x=m?12:25,y=m?15:22,h=m?68:76,width=Math.min(m?W-148:369,W-145);
    rect(c,x,y,width,h,16,'#0a1b30ed','#c8e6f950',1.3);
    icon(c,a.rail?'rail':'bike',x+29,y+h*.5,30,P.lime);
    text(c,'TO WORK    /    '+lineName(a).toUpperCase(),x+56,y+20,13.8,P.mint,'number','left',width-69,1.26);
    text(c,a.who.name+'    '+spots[e.a].name+' → '+spots[e.b].name,x+55,y+h-22,m?23:26,'#fff','italic','left',width-72,-.577);
    L.button(c,g,'job.back',W-x-116,y+9,116,50,'Zoning','navy','left',18);
    const home=Sky.arcades.names[g.s.charter.zones[e.a]],work=Sky.arcades.names[g.s.charter.zones[e.b]];
    const w=Math.min(W-24,652),left=(W-w)/2,top=H-(m?160:181);
    rect(c,left,top,w,m?141:150,19,'#091b30ef','#a0cce761',1.3);
    const d=Math.round(Math.min(a.pose.d,a.path.total)*17),total=Math.round(a.path.total*17);
    const name=a.done?'Arrived at '+work:a.paused?'Paused   /   Drag to look around':a.rail&&a.pose.waiting?'At '+spots[a.pose.station].name+' station':a.t<2.1?'Leaving '+home:'Heading to '+work;
    text(c,name,left+16,top+24,m?17:19,a.done?P.lime:'#fff','bold','left',w-159);
    text(c,d+' / '+total+' m',left+w-16,top+24,16.85,P.mint,'number','right',132);
    const px=left+20,ww=w-40,py=top+54,p=a.pose.d/a.path.total;
    const col=a.rail?e.line?'#ff9468':P.mint:'#ffd481';
    rect(c,px,py-2.7,ww,5.4,2.6,'#51728b');
    if(p>0)rect(c,px,py-2.7,ww*Math.min(1,p),5.4,2.6,col);
    if(a.rail){
       let n=0;
       for(const q of a.path.legs){disk(c,px+ww*n/a.path.total,py,4.4,'#092337',col,2);n+=q.d}
    }
    disk(c,px+ww*Math.min(p,1),py,7.37,'white','#102030',2);
    let bx=left+13;
    const by=top+(m?78:83),step=w-26;
    for(const [op,title,unit,key] of [
       ['play',a.done?'Replay':a.paused?'Resume':'Pause',.255,'Space'],
       ['speed',a.rate+'×',.196,'S'],
       ['next','Next Dot',.264,'Right'],
       ['explore',a.done?'Explore':a.rail?'Get off':'Walk',.285,'X']
    ]){
       const bw=unit*step;
       L.button(c,g,'job.'+op,bx+3,by,bw-6,49,title,op==='explore'?'lime':'navy',m?'':op==='next'?'right':op==='explore'?'walk':op==='play'?a.done?'loop':a.paused?'right':'pause':'',m?16.75:18,op==='next'&&a.total<2,title+' ('+key+')');
       bx+=bw
    }
 }
 return {start,entries,update,camera,describe,action,key,hud,street,rider,cable,passenger}
})();
