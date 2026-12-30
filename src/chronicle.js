'use strict';
// Regenerate the city at the close of each actual round. Only the original
// command log is persisted. Browsing the record cannot spend a move.
Sky.chronicle=(()=>{
 const C=Sky.charter,B=Sky.chamber,R=Sky.rules,L=Sky.layout,I=Sky.ink;
 const {text,icon,line,disk,rect,para,grad,poly,raise,flat,colors:P}=I;
 const white='#f5faff',aqua='#8ff5e3',navy='#0b2034',mist='#b7cfe3',salmon='#ffad86';
 const goals=['Districts','Budget','Trust','Mandate'];
 const nums=[['lots'],['cash'],['trust'],['ochre','violet']];
 const colors=[P.lime,aqua,'#ffd25f',C.cities[0].tint,C.cities[1].tint];
 function describe(x,op,n,id){
    const p=R.spots[n],name=op==='build'?C.plans[id]?.name:Sky.panels.nameOf(x.slots[n]);
    if(op==='build')return [name,p.name+'   /   '+C.resources[x.ground[n]].name,n];
    if(op==='retro')return [C.facilities[id].name,'Installed in '+name+'   /   '+p.name,n];
    if(op==='annex')return [name+' joins the city','Outpost acquired   /   '+p.name,n];
    if(op==='grant')return ['Municipal grant','+$6M   /   +1 idea   /   +1 trust',-1];
    return ['City charter','The first four districts',-1]
 }
 function trace(c){
    const x=C.fresh(c.seed,c.hard),frames=[];
    const snapshot=(q,no,label,tag)=>{
       const a=C.audit(q),s=C.city(q),last=frames.at(-1),[title,deck,n]=label;
       const change=q.owner.map((owner,j)=>[owner,j]).filter(([v,j])=>v>0&&last&&last.s.charter.owner[j]!==v);
       const marker=q.rivals.map((r,i)=>({treaty:r.allied,pier:r.pier,claims:q.owner.filter(v=>v===i+1).length,score:r.power}));
       const record={no,title,deck,n,tag,s,change,marker,lots:a.lots,cash:q.cash,ideas:q.ideas,trust:q.trust,jams:a.jams,grid:a.grid,
          goal:q.goal,ochre:q.rivals[0].power,violet:q.rivals[1].power,techs:q.tech.length,pop:Sky.dots.population(s)};
       frames.push(record)
    };
    snapshot(x,0,['The founding','Four districts share a bay.',-1],'start');
    let pending=0,prior=null;
    for(const [op,n,id] of c.history){
       if(!C.act(x,op,n,id))break;
       pending++;
       if(['build','retro','grant','annex'].includes(op)){
          prior=describe(x,op,n,id);
          snapshot(x,frames.length,prior,op);pending=0
       }
       if(x.phase!=='play')break
    }
    const label=C.free(c)?C.goals[c.goal].name:C.terminal(c)?'Mandate over':'Council in session';
    const subtitle=C.free(c)?'Post-singularity utopia':C.terminal(c)?'A new council takes office.':pending+' decision'+(pending===1?'':'s')+' since the last round';
    if(pending>0||c.phase!=='play'){
       snapshot(c,c.turn,[label,subtitle,-1],C.free(c)?'win':C.terminal(c)?'lost':'present');
    }
    return frames
 }
 function box(l){
    const m=l.mobile,x=m?12:l.pad+27,y=m?12:21,W=l.W-x*2,top=m?67:93;
    const foot=m?290:212,card=m?0:Math.min(362,W*.256);
    const mapW=W-card,mapH=l.H-foot-top;
    return {m,x,y,W,top,foot,card,mapW,mapH,ax:x+mapW/2,ay:top+mapH/2,base:l.H-foot}
 }
 function view(g){
    const l=g.l,a=g.council.watch,b=box(l),f=a.frames[a.i];
    const p=a.follow&&R.spots[f.n],iso=!!p;
    const yaw=iso?.61:.28,pitch=iso?.555:.773;
    const span=iso?Math.max(23*l.W/b.mapW,19*l.W/b.mapH):Math.max(72*l.W/b.mapW,61*l.W/b.mapH);
    return {x:p?.x||0,y:iso?1.117:1.393,z:p?.z||0,yaw,pitch,span,ax:b.ax/l.W,ay:b.ay/l.H}
 }
 function seek(g,i,moving=false){
    const u=g.council,a=u.watch;
    a.i=L.clamp(i,0,a.frames.length-1);
    a.at=g.now;
    const f=a.frames[a.i];
    g.s=f.s;g.site=f.n>=0?f.n:u.n;
    g.wonAt=f.tag==='win'&&moving?g.now:null;
    g.motion=moving&&f.tag==='build'?{kind:'build',o:{n:f.n,id:f.s.slots[f.n]},at:g.now,start:0}:null;
    Sky.game.go(g,view(g),moving&&a.follow?.696:0);
    if(a.i===a.frames.length-1)a.play=false;
    if(moving){if(f.tag==='win')Sky.game.cue(g,'win');else Sky.game.cue(g,f.tag==='build'?'build':'tap')}
    g.wire.change?.(g)
 }
 function open(g){
    const u=g.council;
    if(!u||u.watch||g.trip)return false;
    const frames=trace(g.charter);
    u.watch={frames,i:0,play:false,at:g.now,follow:false,metric:0,prior:u.page,tab:u.tab,pace:1.92,
      original:g.s,site:g.site,old:g.v,layout:g.l};
    B.pane(g,'history');seek(g,frames.length-1);return true
 }
 function close(g){
    const u=g.council,a=u.watch;
    if(!a)return false;
    g.s=a.original;g.motion=g.glide=g.wonAt=null;g.site=a.site;
    u.watch=null;B.pane(g,a.prior);u.tab=a.tab;
    g.v=a.layout===g.l?a.old:B.view(g);
    g.wire.warm?.(g);return true
 }
 function tick(g){
    const a=g.council.watch;
    if(a.play&&g.now-a.at>=a.pace&&!g.press)seek(g,a.i+1,true)
 }
 function click(g,id){
    const u=g.council,a=u.watch;
    const [prefix,item,raw]=id.split('.'),i=Number(raw);
    if(id==='back'||id==='cc.back'||id==='cc.close')return close(g);
    if(prefix!=='cc')return false;
    if(item==='watch'){
       a.play=!a.play;a.at=g.now;
       if(a.play&&a.i===a.frames.length-1)seek(g,0)
    }else if(item==='pace'){a.pace=a.pace===1.92?.96:1.92}
    else if(item==='earlier'||item==='later'){a.play=false;seek(g,a.i+(item==='earlier'?-1:1))}
    else if(item==='step'&&a.frames[i]){a.play=false;seek(g,i)}
    else if(item==='metric'&&nums[i])a.metric=i;
    else if(item==='scope'){
       a.follow=!a.follow;Sky.game.go(g,view(g),.54)
    }else if(item==='edition'){a.play=false;publish(g)}
    else return false;
    g.wire.change?.(g);return true
 }
 function key(g,k){
    const a=g.council.watch;
    if(k==='escape'||k==='i')return close(g);
    if(k==='arrowleft'||k==='arrowright')return click(g,'cc.step.'+L.clamp(a.i+(k==='arrowleft'?-1:1),0,a.frames.length-1));
    if(k==='home'||k==='end')return click(g,'cc.step.'+(k==='home'?0:a.frames.length-1));
    if(k===' '||k==='enter'&&!g.focus)return click(g,'cc.watch');
    if(k==='z')return click(g,'cc.scope');
    if(/^[1-4]$/.test(k))return click(g,'cc.metric.'+(+k-1));
    return false
 }
 function plot(c,g,x,y,w,h){
    const u=g.council,a=u.watch,frames=a.frames,k=a.metric;
    const N=frames.length,W=w/N,cy=y+h-17;
    const max=k===2?100:k===3?g.charter.threat:Math.max(2,...frames.map(f=>f[nums[k][0]]));
    const loc=(i,n)=>[x+(i+.5)*W,cy-(h-21)*Math.min(1,frames[i][n]/max)];
    for(let i=0;i<N;i++){
       const xx=x+i*W,key='cc.step.'+i,hot=L.hover(g,key);
       if(i===a.i||hot)rect(c,xx+1,y-2,W-2,h+23,5,hot?'#3e607c84':'#99e9df1e');
       if(i!==0)line(c,[[xx,y+1],[xx,cy]],'#efffff12',1);
       const f=frames[i],label=i===0?'0':f.tag==='win'?'★':f.tag==='lost'?'×':f.tag==='present'?'•':String(i);
       text(c,label,xx+W/2,cy+22,Math.min(16.6,W*.58),a.i===i?white:mist,'number','center',W-1);
       L.hit(g,key,xx,y-5,W,h+29,'Round '+f.no+' · '+f.title)
    }
    for(let j=0;j<=2;j++){
       const cy0=cy-(h-21)*j*.5;
       line(c,[[x+5,cy0],[x+w-5,cy0]],'#e4f6ff2b',1.18)
    }
    nums[k].forEach((name,j)=>{
       const stroke=colors[k+j],points=frames.map((f,i)=>loc(i,name));
       if(N>1&&k!==3){
          const fill=grad(c,0,y,0,cy,[stroke+'53',stroke+'07']);
          poly(c,[[points[0][0],cy],...points,[points.at(-1)[0],cy]],fill)
       }
       if(N>1)line(c,points,stroke,2.6);
       points.forEach(([u,v],i)=>{
          if(i===a.i)disk(c,u,v,8,navy,stroke,2.55);
          disk(c,u,v,i===a.i?4:3.37,stroke,navy,.73)
       })
    })
 }
 function draw(c,g,l){
    const a=g.council.watch,{frames,i}=a,f=frames[i],t=frames.length-1,b=box(l);
    const {m,x,W,y,base,card}=b,tab=a.metric,hot=colors[tab];
    const btn=(id,x,y,w,h,s,theme='navy',ic='',sz=17.8,off=false,aria=null)=>L.button(c,g,'cc.'+id,x,y,w,h,s,theme,ic,sz,off,aria);
    const label=f.tag==='start'?'FOUNDING':f.tag==='win'?'UTOPIA':f.tag==='present'?'TODAY':'ROUND '+f.no;
    const pad=m?12:24;
    // A locality outline moves with the real camera and district footprint.
    if(f.n>=0){
       const p=R.spots[f.n],project=(x,z)=>g.cam.proj([p.x+x,.113,p.z+z]).slice(0,2),d=4.78;
       const path=[project(-d,-d),project(d,-d),project(d,d),project(-d,d),project(-d,-d)];
       c.save();c.beginPath();c.rect(0,b.top,l.W,b.mapH);c.clip();
       line(c,path,'#09213587',m?4:5.4);line(c,path,P.lime,m?1.93:2.57);
       c.restore()
    }
    rect(c,0,0,l.W,b.top,0,'#081b30fa');line(c,[[0,b.top],[l.W,b.top]],'#c2e7fc4a',1.2);
    const my=b.top*.5;
    if(!m){I.mark(c,x+3,my-23,46);text(c,'City history',x+63,my,34,white,'italic','left',275,-1.03)}
    else text(c,'City history',x,my,25.5,white,'italic','left',143,-.87);
    const hh=m?41:48,rr=x+W-hh;
    L.small(c,g,'cc.close','close',rr+hh/2,my,hh,'Exit history');
    const ww=m?103:171;
    btn('edition',rr-ww-10,my-hh/2,ww,hh,a.saving?'Saving…':m?'PNG':'Save front page','navy','book',m?16:18,!!a.saving,'Save this round’s newspaper as PNG');
    const sw=m?119:175;
    btn('scope',rr-ww-sw-19,my-hh/2,sw,hh,a.follow?m?'Wide':'Overview':m?'Follow':'Follow builds',a.follow?'light':'navy',a.follow?'map':'locate',m?16.1:18);
    if(!m){
       const mid=x+W*.45;
       text(c,(g.charter.hard?'EXPERT':'CHARTER')+'     /     SEED '+g.charter.seed,mid,my,16.7,mist,'number','center',W-768,1.42)
    }
    const r=m?x:x+W-card,by=m?base:Math.max(b.top+15,b.ay-188),cw=m?W:card;
    if(!m){
       raise(c,.38,7,22);rect(c,r,by,card,370,21,'#0b2036f4','#dcfcff70',1.45);flat(c);
       icon(c,f.tag==='win'?'trophy':'calendar',r+33,by+34,23,P.lime);
       text(c,label,r+56,by+34,17.2,P.lime,'number','left',cw-77,1.42);
       text(c,f.title,r+21,by+80,30.3,white,'italic','left',cw-42,-.82);
       text(c,f.deck,r+21,by+116,17.5,mist,'bold','left',cw-42);
       line(c,[[r+21,by+144],[r+cw-21,by+144]],'#90bad055',1.3);
       const fields=[['Districts',f.lots,'city'],['Budget',R.money(f.cash),'wallet'],['Trust',f.trust,'heart'],['Ideas',f.ideas,'idea']];
       fields.forEach(([name,val,ic],j)=>{
          const x0=r+21+(cw-32)*.5*(j%2),y0=by+172+Math.floor(j/2)*69;
          icon(c,ic,x0+10,y0,18.2,mist);text(c,name,x0+26,y0,16.7,mist,'bold','left',cw*.5-51);
          text(c,val,x0,y0+30,27.1,white,'number','left',cw*.5-31)
       });
       f.marker.forEach((data,j)=>{
          const y0=by+310+j*31,hue=C.cities[j].tint;
          icon(c,'flag',r+31,y0,18,hue);text(c,C.cities[j].name,r+50,y0,16,hue,'bold','left',cw-170);
          text(c,data.treaty?'Allied':data.score+' / '+g.charter.threat,r+cw-21,y0,17,hue,'number','right',100)
       })
    }
    const x1=x+W;
    rect(c,0,base,l.W,l.H-base,0,'#081b30fb');line(c,[[0,base],[l.W,base]],'#c2e7fc56',1.3);
    const start=base+(m?76:21);
    if(m){
       text(c,label,x+7,base+22,13.8,P.lime,'number','left',cw*.31,1.1);
       text(c,f.title,x+7,base+49,24.2,white,'italic','left',cw*.527,-.612);
       text(c,f.deck,x1-6,base+43,15.9,mist,'bold','right',cw*.422)
    }
    const optionsWidth=m?W:Math.min(W*.534,620);
    const w=optionsWidth*.25;
    goals.forEach((s,k)=>{
       const left=x+k*w,key='cc.metric.'+k,on=k===tab;
       rect(c,left+2,start,w-5,m?34:44,9,on?colors[k]:L.hover(g,key)?'#335470':'#1b364f');
       text(c,s,left+w/2,start+(m?17:22),m?15.8:18.1,on?navy:white,'bold','center',w-11);
       L.hit(g,key,left+2,start,w-5,m?34:44,s+' history')
    });
    const ty=m?base+226:start,bw=m?116:145,bh=m?48:44,step=m?42:46;
    const anchor=x1-bw-step*3-27;
    const value=tab===3?f.ochre+'  /  '+f.violet:tab===1?R.money(f.cash):f[nums[tab][0]];
    const scratch=tab===3?'OCHRE / VIOLET':goals[tab].toUpperCase();
    const max=m?anchor-x-11:anchor-x-optionsWidth-18,legendX=m?x+2:x+optionsWidth+18;
    text(c,scratch,legendX,ty+bh*.24,m?11.6:13.1,mist,'number','left',max,.8);
    text(c,String(value),legendX,ty+bh*.747,m?20.7:22.7,hot,'number','left',max);
    btn('earlier',anchor,ty,step,bh,'','navy','left',16,i===0,'Previous round');
    btn('watch',anchor+step+9,ty,bw,bh,a.play?'Pause':i===t?'Replay':'Play','lime',a.play?'':i===t?'loop':'right',m?17:19,!t);
    btn('later',anchor+bw+step+18,ty,step,bh,'','navy','right',16,i===t,'Next round');
    btn('pace',x1-step,ty,step,bh,a.pace===1.92?'1×':'2×','navy','',17.4);
    plot(c,g,x+2,base+(m?122:85),W-4,m?76:91)
 }
 async function publish(g){
    const a=g.council.watch;
    if(a.saving)return;
    a.saving=true;
    try{
       const v=g.charter,frame=a.frames[a.i],edition=await Sky.gazette.print(v,a.frames,a.i,g.wire.captureMap,g.now);
       await g.wire.download(edition,'Meridian-Gazette-'+v.seed+'-'+frame.no+'.png');
       if(g.council?.watch===a)Sky.game.note(g,'Front page saved','check')
    }catch{
       if(g.council?.watch===a)Sky.game.note(g,'Could not save this front page.','info')
    }finally{a.saving=false;g.wire.change?.(g)}
 }
 return {trace,view,open,close,tick,click,key,draw}
})();
