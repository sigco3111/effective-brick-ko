'use strict';
// The plan over a site is a view. A preview never advances the deck,
// changes the mayor's funds or commits to a resident's request.
Sky.planner=(()=>{
 const L=Sky.layout,R=Sky.rules,I=Sky.ink,Z=Sky.enamel,X=Sky.pixel;
 const {text,icon,line,colors:P}=I,{button,hit,small,hover,clamp}=L;
 const paper='#fff9dd',aqua='#87ffe1',navy='#13163d';
 function forecast(s,o,pass=false){
    const free=R.openCity(s),fast=R.discovery(s);
    const budget=free?s.budget:pass?s.budget+R.passGain(s):o.balance;
    const points=free?0:pass?R.has(s,4)?2:0:o.points;
    const progress=s.progress+points;
    const time=free?s.time:Math.max(0,s.time+(pass?1:o.days-(fast?o.refund:0)));
    const income=R.income(s)+(free||pass?0:o.id===7?2:o.id===0||o.id===6?1:0);
    const left=free||fast?0:pass?s.days-1:o.left;
    const goal=R.goal(s),win=progress>=100,phase=!free&&progress>=goal;
    return {budget,points,progress,time,income,left,win,phase,lost:!phase&&!fast&&!free&&left===0}
 }
 // Use the exact same sideways distance, velocity window and angle for
 // the held card's stamp and for pointer-up. The art's vertical travel
 // is damped, the pointer's isn't.
 function swipeReady(width,dt,dx,dy){
    const travel=Math.abs(dx),quick=dt<.23&&travel>width*.119;
    return (quick||travel>width*.236)&&travel>Math.abs(dy)*.738
 }
 function enabled(g){return g.blueprint??!R.openCity(g.s)}
 function preview(g){
    if(g.overlay||g.page||g.pending||!g.l||g.s.phase!=='play'||g.homeBoard||g.trip)return 0;
    const slide=g.drag?.dx/g.l.cw||0;
    const pressed=!g.drag&&(hover(g,'build')||g.held==='build'),pass=!g.drag&&(hover(g,'pass')||g.held==='pass');
    if(pass||slide<-.05||(!enabled(g)&&slide<.052&&!pressed))return 0;
    if(R.quote(g.s,g.s.deck[0],g.site).blocked)return 0;
    // A static camera skips the reveal tween, but still needs a real
    // preview. Render the next site once rather than requesting two
    // high-resolution software frames during a short transition.
    if(pressed||g.still||g.wire.staticCamera)return 1;
    if(!enabled(g))return L.step((slide-.05)/.207);
    const m=g.motion;
    if(m&&m.kind==='build')return L.step((g.now-m.at-.69)/.32);
    if(m&&(m.kind==='swap'||m.kind==='pass'))return L.step((g.now-m.at-.07)/.27);
    return 1
 }
 function delivery(g){
    const k=g.post.active,s=g.s,T=Sky.letters,B=Sky.postbag;
    if(k<0||k&1||T.existing(g,k)>=0)return null;
    const task=B.choice(k),id=task.venue,free=R.openCity(s),hand=s.deck[0]===id;
    const plot=T.bestPlot(s,k);
    const n=R.sites(s).some(p=>p.n===g.site&&(!task.coast||p.water)&&s.slots[p.n]<0)?g.site:plot?.n;
    const where=R.spots[n];
    const q=where?R.quote(s,id,where.n):null;
    const cmd=!q?'':hand?'focus':free?'plan':s.swapped?'':s.deck[1]===id?'swap':R.discovery(s)?'reserve':'';
    const unlock=R.goal(s)===100?'Reach utopia to build for free':'Reach '+R.goal(s)+' progress for another swap';
    const reason=!q?'There’s no empty waterfront lot. More open up in free build.':
      !cmd?s.swapped?'Swap used. '+unlock+', or wait for this card to turn up.':
        'In timed games you can only swap with the next card. Keep an eye on the deck.':
      hand?(q.blocked?q.blocked+'. The site will stay selected.':'The card is in your hand. We’ll mark this lot. You decide when to build.'):
      free?'Choose this district for free. You can check the site before building.':
      'Use this phase’s swap to put '+q.c.name+' in your hand. Your current card goes next.';
    return {k,task,id,n,q,cmd,where,reason,person:B.person(k>>1),host:B.host(k>>1)}
 }
 function accept(g){
    const a=delivery(g),G=Sky.game;
    if(!a?.cmd)return false;
    G.page(g,null);
    if(a.cmd!=='focus'&&!G.action(g,a.cmd,a.id))return false;
    G.chooseSite(g,a.n);g.blueprint=true;
    G.note(g,R.cards[a.id].name+'   /   '+a.where.name,'pin');
    G.cue(g,'pin');return true
 }
 const deciding=g=>!g.overlay&&!g.page&&(g.drag?.dx<-18||(!g.drag&&(g.held==='pass'||hover(g,'pass'))))?'pass':
    !g.overlay&&!g.page&&(g.drag?.dx>18||(!g.drag&&(g.held==='build'||hover(g,'build'))))?'build':'';
 // The site map uses the same footprint as the world, with registered
 // parcels (A1 through E6) that stay aligned when the viewport changes.
 function survey(l){
    const {W,H,mobile:m,pad}=l,head=m?68:83;
    const w=m?Math.min(W-18,620):Math.min(433,W*.332),h=m?(H<808?199:207):676;
    const y=m?H-h-10:(H+head-h)/2;
    const x=m?(W-w)*.5:Math.min(W-w-34-pad,W*.5+154);
    const b=m?y-12:H-35,top=head+(m?31:45);
    const hi=b-top,wide=m?W-53:Math.min(x-52-pad,864),pitch=1.23;
    const k=Math.min(wide/50,hi/(70*Math.sin(pitch)));
    const cx=m?W*.5+7:Math.max(x-54-k*25,(x+pad)/2+14),cy=top+hi*.5;
    return {x,y,w,h,head,b,cx,cy,cam:{x:0,y:.1,z:0,yaw:0,pitch,span:W/k,ax:cx/W,ay:cy/H}}
 }
 function bids(s,all=R.options(s)){
    const free=R.openCity(s);
    // Quotes are sorted by the bonus first and connected streets second.
    return [0,1].map(i=>{
       const sites=all.filter(q=>+(free?q.fill:!q.water)===i);
       const best=free?sites[0]:sites.sort((a,b)=>b.join-a.join)[0];
       const count=sites.length;
       const name=free?(i?'Rebuild':'Open lots'):i?'Inland':'Waterfront';
       const why=!best?'None left':free?R.count(count,'site'):i?best.join?'+'+2*best.join+' from links':'No era links':'$2M refund';
       return {n:best?.n??-1,ic:free?i?'swap':'plus':i?'link':'water',name,why,count}
    })
 }
 function parcelMap(c,g,l,cam,o){
    const {W,H,mobile:m}=l,t=L.time(g),s=g.s,free=R.openCity(s);
    const {head,b,x}=survey(l),p=R.spots[o.n];
    const xy=(a,h=0)=>cam.proj([a.x,h+.123,a.z]);
    const poly=(p,r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,z])=>xy({x:p.x+x,z:p.z+z}));
    const all=R.options(s,o.id),step=cam.k*10,offers=bids(s,all);
    c.save();c.beginPath();c.rect(0,head,W,H-head);c.clip();
    // Keep the centre of the city bright, let the surroundings recede.
    const area=[[-25,-35],[25,-35],[25,35],[-25,35]].map(([x,z])=>xy({x,z}));
    c.beginPath();c.rect(0,0,W,H);for(let j=0;j<4;j++){const a=area[j];if(j===0)c.moveTo(...a);else c.lineTo(...a)}
    c.closePath();c.fillStyle='#0818427a';c.fill('evenodd');
    I.poly(c,area,'#18245a26','#b4f2ffbb',2.15);
    const tag=(x,y,s,match)=>{
       const sz=m?23:29;
       X.fill(c,x-sz*.5,y-sz*.5,sz,sz,match?'#ffd653':'#161d4bea',7);
       text(c,s,x,y,m?15.2:18,match?navy:paper,'number','center',sz-2)
    };
    const [ax,ay]=area[0];
    for(let i=0;i<5;i++)tag(xy(R.spots[i])[0],ay-(m?15:22),String.fromCharCode(65+i),p.i===i-2);
    for(let i=0;i<6;i++)tag(ax-(m?15:22),xy(R.spots[i*5])[1],String(i+1),p.j===R.spots[i*5].j);
    for(const bid of all){
       const q=R.spots[bid.n],sel=o.n===bid.n,key='site'+bid.n;
       const hot=hover(g,key),a=poly(q,4.731);
       const ink=sel?'#ffdb56':hot?'#fff9da':free?'#b0d6ff':bid.water?aqua:bid.join?'#ffeb92':'#f5feff';
       I.poly(c,a,sel?'#ffe36c6b':hot?'#fffbd554':bid.water?'#31eee02e':'#fffea927','#0f2149bb',sel?7:4);
       I.poly(c,a,null,ink,sel?4:1.9);
       if(sel){
          c.save();c.setLineDash([6.5,6.5]);c.lineDashOffset=-16*t;
          I.poly(c,poly(q,4.292),null,'#ffffe8',2.15);c.restore()
       }
    }
    if(o.bonus){
       const [x,y]=xy(p);
       const seen=new Set();
       for(const n of p.neighbors){
          const a=R.cards[s.slots[n]];
          if(!a||a.era===o.c.era||seen.has(a.era))continue;
          seen.add(a.era);
          const b=xy(R.spots[n]);
          line(c,[[x,y],b],navy,6);line(c,[[x,y],b],P.lime,3);
          I.disk(c,...b,m?11:14,navy,P.lime,2);icon(c,'link',...b,m?15:18,P.lime)
       }
    }
    for(const bid of all){
       const q=R.spots[bid.n],key='site'+bid.n,[u,v]=xy(q);
       const sel=o.n===bid.n,hot=hover(g,key);
       const bonus=bid.water?'+$2':'+'+2*bid.join;
       const match=offers.some(a=>a.n===bid.n);
       const lab=sel||match?q.name:!free&&(bid.water||bid.join)?bonus:'';
       const r=Math.min(step*.339,(m?18.2:22)+(hot?2:0)),a=lab.length>2?1.22:1;
       if(u<18||u>(m?W-18:x-29)||v<head+14||v>b-10)continue;
       X.fill(c,u-r*a-2,v-r-2,2*r*a+4,2*r+4,sel?'#fffee8':hot?'#ffde7f':match?aqua:'#b7dff4',12);
       Z.button(c,u-r*a,v-r,2*r*a,2*r,sel||hot?'yellow':match?'navy':'black',3,2.3,g.held===key);
       const ink=sel||hot?navy:match?paper:bid.water&&!free?aqua:lab?P.lime:paper;
       if(lab)text(c,lab,u,v-.6,m?16.9:19,ink,'number','center',r*a*1.66);
       else icon(c,bid.fill?'swap':'plus',u,v,r*1.278,ink);
       if(sel)continue;
       const rad=Math.min(33,step*.419,u,W-u,v-head,b+3-v);
       if(rad>0){
          const note=free?bid.fill?'replace '+R.cards[s.slots[q.n]].name:'open lot':bid.water?'$2M refund':'+'+bid.join*2+' progress';
          hit(g,key,u-rad,v-rad,rad*2,rad*2,q.name+'. '+note)
       }
    }
    c.restore()
 }
 // Each offer is a real parcel. Keep its forecast independent of the
 // active pin so both outcomes are visible before making a choice.
 function offer(c,g,bid,i,o,x,y,w,h,m){
    const s=g.s,free=R.openCity(s),spot=R.spots[bid.n],id='offer'+i;
    const q=spot?R.quote(s,o.id,bid.n):null;
    const sel=!!q&&q.n===o.n,hot=hover(g,id),down=g.held===id;
    const fg=Z.button(c,x,y,w,h,!spot?'off':sel?'paper':hot?'blue':'navy',4,2.44,down);
    const row=f=>y+(down?4:0)+(h-4)*f;
    const name=(i+1)+'. '+bid.name+(spot?' at '+spot.name:'')+'. '+bid.why;
    const indent=m?13:15,xx=x+indent;
    const risk=q&&!free&&!q.blocked&&forecast(s,q).lost;
    const note=risk?sel?'#872739':'#ffdfb3':sel?'#6e3042':spot?'#c8ffef':'#d2d9e9';
    const titleY=row(spot&&!free?.24:.33);
    text(c,bid.name,xx,titleY,m?18.6:20.2,fg,'bold','left',w-2*indent-(spot?38:0));
    if(spot){
       const tx=x+w-indent-15,ty=titleY;
       X.fill(c,tx-17,ty-12,34,24,sel?navy:'#132357',6);
       text(c,spot.name,tx,ty,m?16.8:17.7,sel?'#ffe476':paper,'number','center',30)
    }
    const subY=row(spot&&!free?.509:.688);
    icon(c,risk?'time':bid.ic,xx+10,subY,m?19:22,fg);
    text(c,risk?'Deadline missed':bid.why,xx+26,subY,m?16.4:17.3,note,'number','left',w-2*indent-26);
    let outcome='';
    if(q&&!free){
       const yy=row(.78);
       if(q.blocked){
          outcome=q.blocked;
          icon(c,'lock',xx+10,yy,19,fg);
          text(c,outcome,xx+26,yy,m?16:17.5,sel?'#872739':'#ffdfb3','number','left',w-2*indent-26)
       }else{
          const cash=R.money(q.balance),gain='+'+q.points,moneyW=(w-2*indent)*.565;
          icon(c,'money',xx+10,yy,m?20:23,fg);
          text(c,cash,xx+25,yy,m?17.8:19,fg,'number','left',moneyW-30);
          icon(c,'evolve',xx+moneyW+8,yy,m?19:22,fg);
          text(c,gain,xx+moneyW+22,yy,m?17.8:19,fg,'number','left',w-2*indent-moneyW-20);
          outcome=cash+' left. '+gain+' progress.'+(risk?' Deadline missed.':'')
       }
    }else if(q&&q.replace)outcome='Replaces '+R.cards[s.slots[q.n]].name;
    hit(g,id,x,y,w,h,name+(outcome?'. '+outcome:''),!spot).pressed=sel
 }
 function compare(c,g,l,o){
    const {W,mobile:m,pad}=l,{x,y,w,h,head}=survey(l),s=g.s,free=R.openCity(s);
    const opts=bids(s),p=R.spots[o.n],xx=x+w*.5;
    Z.band(c,0,0,W,head,'deep',0);
    icon(c,'pin',pad+(m?30:48),head*.49,m?28:36,P.lime);
    Z.letter(c,'Choose a site',pad+(m?54:84),head*.49,m?23:32,paper,'italic','left',m?174:305);
    text(c,m?o.c.name:free?'Pick an open lot or replace a district.':'Waterfront saves money. Inland links earn progress.',W-pad-(m?76:113),head*.49,m?18.4:21,'#c8fff0','bold','right',m?W-305:W*.54);
    small(c,g,'back','close',W-pad-(m?36:51),head/2,m?47:53,'Cancel site selection',true);
    const edge=m?16:22,width=w-2*edge,smallH=h<200;
    const left=x+edge,right=left+width;
    const risk=!free&&!o.blocked&&forecast(s,o).lost;
    const explain=free?(o.replace?'Replaces '+R.cards[s.slots[o.n]].name:'Free build'):
       R.money(o.days*R.income(s))+' income'+(o.gift?'   + '+R.money(o.gift)+' trade':'')+
       (o.rebate?'   + '+R.money(o.rebate)+' refund':o.bonus?'   /   +'+o.bonus+' progress from links':'');
    Z.window(c,x,y,w,h,'deep');
    if(!m){
       X.fill(c,left,y+22,width,188,navy,13);
       Sky.posters.draw(c,o.id,left+4,y+26,width-8,180);
       Z.letter(c,o.c.name,left+5,y+246,34,paper,'italic','left',width-91);
       text(c,free?'FREE':R.money(o.cost),right-4,y+246,24.5,'#ffdc77','number','right',82);
       Z.rule(c,left+4,y+276,width-8);
       text(c,free?'FIND A LOT':'AFTER BUILD',left+4,y+301,16.8,'#abdfff','number','left',width-155,1.7);
       Z.keycap(c,right-136,y+289,'1');
       Z.keycap(c,right-108,y+289,'2');
       text(c,'Compare',right-4,y+301,16.8,'#e1edff','bold','right',75)
    }
    const ty=y+(m?13:323),ch=m?smallH?84:90:106,cw=(width-10)*.5;
    for(const [i,a]of opts.entries())offer(c,g,a,i,o,left+i*(cw+10),ty,cw,ch,m);
    const result=free?explain:o.blocked||(risk?'Deadline missed':R.money(o.balance)+' left   /   +'+o.points+' progress');
    if(!m){
       Z.inset(c,left,y+446,width,122,'base');
       icon(c,'pin',left+26,y+470,24,paper);
       const tag=p.name+'   '+(p.water?'Waterfront':'Inland');
       text(c,tag,left+46,y+470,20.3,paper,'bold','left',width-183);
       icon(c,free?'infinite':'time',right-102,y+470,23,paper);
       text(c,free?'Free':R.count(o.days,'day'),right-22,y+470,19.5,paper,'number','right',64);
       text(c,explain,xx,y+500,18,'#c3e9ff','bold','center',width-27);
       Z.rule(c,left+16,y+516,width-32);
       text(c,free?'No cost or deadline':result,xx,y+541,20.8,o.blocked||risk?'#ffab9a':aqua,'number','center',width-30)
    }else{
       const ty=y+(smallH?114:121);
       icon(c,'pin',left+17,ty,23,paper);
       text(c,p.name,left+36,ty,20.1,paper,'number','left',65);
       text(c,result,right-6,ty,18.8,o.blocked||risk?'#ffb289':aqua,'number','right',width-104)
    }
    const by=y+h-(m?41:57),sz=m?49:57;
    small(c,g,'prevSite','left',left+sz/2,by,sz,'Previous site',true);
    small(c,g,'nextSite','right',right-sz/2,by,sz,'Next site',true);
    const bw=width-2*sz-20;
    button(c,g,'useSite',xx-bw*.5,by-sz*.5,bw,sz,'Use '+p.name,'lime','check',m?19.7:22.7,false,'Use site '+p.name+' (Enter)')
 }
 function handle(g,id){
    if(g.page==='sites'&&(id==='offer0'||id==='offer1')){
       const bid=bids(g.s)[+id.slice(-1)];
       if(bid.n<0){Sky.game.cue(g,'disabled');return true}
       Sky.game.chooseSite(g,bid.n,false);Sky.game.cue(g,'pin');return true
    }
    if(g.page==='delivery'&&id==='acceptPlan')return accept(g);
    if(g.page||g.trip||g.homeBoard)return false;
    const G=Sky.game;
    if(id==='blueprint'){
       const q=R.quote(g.s,g.s.deck[0],g.site);
       if(q.blocked){G.note(g,q.blocked,'lock');return true}
       g.blueprint=!enabled(g);g.hover=g.focus=null;
       G.cue(g,'page');return true
    }
    if(id==='cameraTools'){
       g.cameraTools=!g.cameraTools;
       g.hover=g.focus=null;G.cue(g,'page');return true
    }
    if(id==='followLetter'){
       const p=g.post,T=Sky.letters,k=p.active,m=T.waiting(g);
       if(m>=0)return T.openShop(g,m);
       if(k<0)return T.show(g);
       if(k&1||T.existing(g,k)>=0)return T.begin(g,k);
       G.page(g,'delivery');G.cue(g,'page');return true
    }
    return false
 }
 function letter(g){
    const p=g.post,T=Sky.letters,B=Sky.postbag;
    const k=p?.active??-1,waiting=T?.waiting(g)??-1,reply=p?.unread??-1,next=B?.pending(p)??-1;
    const i=reply>=0?reply>>1:waiting>=0?waiting>>1:k>=0?k>>1:next>=0?next:0;
    const name=B?.person(i);
    const fresh=p&&k<0&&!p.order.length&&!(p.opened&1);
    const pin=waiting>=0||k>=0;
    let action=waiting>=0?'Meet '+name:k>=0?(k&1?T.hand[i]:T.hint(g,k)):'';
    if(k>=0&&!(k&1)&&T.existing(g,k)<0){
       const id=B.choice(k).venue;
       action=(g.s.deck[0]===id?'Plan ':R.openCity(g.s)||!g.s.swapped&&(R.discovery(g.s)||g.s.deck[1]===id)?'Get ':'Find ')+R.cards[id].name
    }
    const label=reply>=0?'New reply':pin?name+'’s letter':next>=0||fresh?'From '+name:'Letters';
    return {k,i,label,pin,action,alert:reply>=0||next>=0||fresh}
 }
 function shelf(l,g){
    const m=l.mobile,x=m?11:l.pad+24,y=l.top+(m?11:17),h=m?53:60;
    const icons=[['charter','flag',g.charter?'Resume Charter':'Meridian Charter','J'],['notes','quill','Field notes','F'],['passes','ticket','City tours','T'],['radio','radio','Rides & radio','L']];
    const mail=letter(g),w=m?Math.min(mail.pin?211:242,l.W-205):272,gap=m?8:14;
    const letterW=mail.pin?h:m?Math.min(181,l.W-w-2*x-gap):195;
    const buttonW=mail.pin?(m?Math.min(242,l.W-w-h-2*x-2*gap):234):0;
    const right=x+w+letterW+gap+(mail.pin?buttonW+gap:0);
    return {x,y,h,icons,w,mail,gap,letterW,buttonW,right}
 }
 function shortcuts(c,g,l){
    const m=l.mobile,{x,y,h,icons,w,mail,gap,letterW,buttonW}=shelf(l,g);
    const r=x+w+gap;
    Z.button(c,x,y,w,h,'black',4,2.5);
    const step=(w-8)/icons.length;
    for(let j=0;j<icons.length;j++){
       const [id,ic,name,key]=icons[j],tx=x+4+step*(j+.5);
       if(j)line(c,[[tx-step*.5,y+11],[tx-step*.5,y+h-14]],'#afa8ef59',1.3);
       const hot=hover(g,id),pressed=g.held===id;
       if(hot)Z.button(c,tx-step/2+2,y+3,step-4,h-7,'blue',3,1.8,pressed);
       const dy=pressed?2:0;
       icon(c,ic,tx,y+h*.31+dy,m?23.6:27,hot?P.lime:paper);
       const label=['Charter','Notes','Tours','Radio'][j];
       text(c,label,tx,y+h*.735+dy,m?13.5:14.7,hot?P.lime:paper,'bold','center',step-6);
       hit(g,id,tx-step/2,y,step,h,name+' ('+key+')');
       if(hot&&!g.toast&&!g.touchDevice){
          const wide=62+name.length*9.86,xx=Math.max(x,tx-wide/2);
          X.fill(c,xx,y+h+5,wide,42,'#10133ff5',11);
          text(c,name,xx+12,y+h+26,17.1,paper,'bold','left',wide-52);
          Z.keycap(c,xx+wide-32,y+h+14,key,false,22)
       }
    }
    const lead=mail.pin?'':mail.label;
    button(c,g,'letters',r,y,letterW,h,lead,mail.alert?'light':'navy','letter',m?17.6:19.8,false,'Letters from residents (V). '+mail.label);
    if(mail.alert){
       I.disk(c,r+letterW-5,y+5,8,'#981935',navy,1.64);I.disk(c,r+letterW-5,y+3,7.25,'#ff4c32','#fff4c2',1.8)
    }
    if(mail.pin){
       button(c,g,'followLetter',r+letterW+gap,y,buttonW,h,mail.action,'lime',m?'':'pin',m?17.6:19.8,false,mail.label+'. '+mail.action+' (K)')
    }
 }
 function foot(l){
    const m=l.mobile,y=m?l.cardY-38:l.H-54,h=m?52:61;
    const x=m?12:l.pad+25,right=m?l.W-x:l.mapW-25;
    const gap=m?7:12,a=m?Math.min(67,l.W*.12):64;
    const b=m?Math.min(151,(right-x-a-gap*3)*.32):143;
    const w=m?Math.min(154,(right-x-a-gap*3-b)*.54):166;
    const d=m?Math.min(158,right-x-a-gap*3-b-w):146;
    const room=right-x-a-b-w-d-gap*4;
    return {x,y,h,a,b,w,d,right,room,gap}
 }
 function controls(c,g,l,o){
    const {x,y,h,a,b,w,d,right,room,gap}=foot(l),m=l.mobile;
    const y0=y-h/2,flag=enabled(g),z=g.cameraTools;
    const title=R.openCity(g.s)?'Sites':m?'Sites':'All sites';
    small(c,g,'cameraTools',z?'close':'camera',x+a*.5,y,Math.min(a,h+1),z?'Hide camera controls':'Camera controls',true);
    g.hits[g.hits.length-1].pressed=!!z;
    button(c,g,'roam',x+a+gap,y0,b,h,'Roam','blue','walk',m?18:22.4,false,'Roam the city on foot (R)');
    const left=right-w-d-gap;
    button(c,g,'blueprint',left,y0,w,h,'Preview',flag?'light':'navy','cube',m?17.8:20.8,!!o.blocked,'Show the proposed district (X)');
    g.hits[g.hits.length-1].pressed=flag&&!o.blocked;
    button(c,g,'sites',right-d,y0,d,h,title,'navy','pin',m?17.8:20.8,false,'Compare sites (P)');
    // Edge controls keep the desk clear of the lattice of available sites.
    Sky.meet.board(c,g,l,m?x:x+a+b+2*gap,y,false,room);
    if(z&&!g.page){
       const seq=[['turnL','turnL','Rotate left (Q)'],['turnR','turnR','Rotate right (E)'],['less','minus','Zoom out (-)'],['more','plus','Zoom in (+)'],['focus','locate','Center the camera (0)'],['explore','fullscreen','Explore fullscreen (C)']];
       const sep=m?55:61,dd=sep-4,at=y0-(m?44:53);
       Z.button(c,x,at-sep/2-5,seq.length*sep+16,sep+10,'black',4,2.5);
       for(let i=0;i<seq.length;i++){
          const [id,ic,name]=seq[i];
          small(c,g,id,ic,x+8+(i+.5)*sep,at,dd,name)
       }
    }
    if(m)return;
    if(!g.s.history.length&&!g.drag){
       const py=l.last+l.nh*.5+(l.H-l.last-l.nh*.5)*.5;
       if(py>l.last+l.nh*.5+17){
          Z.letter(c,'Swipe left to pass or right to build',l.cx,py,17.4,'#ffffee','bold','center',l.cw-11,2)
       }
    }
    if(!g.s.perks.length)return;
    for(let i=0;i<g.s.perks.length;i++){
       const p=R.perks[g.s.perks[i]],id='perk'+i,bw=154;
       const tx=x+i*(bw+9),ty=l.top+89;
       Z.button(c,tx,ty,bw,43,hover(g,id)?'blue':'black',2,2);
       icon(c,p.icon,tx+23,ty+21,23,P.mint);
       text(c,p.title,tx+43,ty+20,16.4,'#fff','bold','left',bw-51);
       hit(g,id,tx,ty,bw,43,p.title)
    }
 }
 function payoff(c,g,l,o,xx,w,h,pass,off){
    const free=R.openCity(g.s),a=forecast(g.s,o,pass),m=l.mobile;
    const sub=free?(pass?'See another':'Free build'):off?o.blocked:a.lost?'Deadline missed':
       pass?'+'+R.money(R.passGain(g.s))+'  /  1d':R.money(a.budget)+' left';
    const col=a.lost&&!free||off?'#ffceac':pass?'#d5f7ff':'#44233a';
    const danger=!free&&a.lost&&!off&&!pass;
    text(c,sub,xx,h*.721,m?16.45:18,danger?'#702132':col,'number','center',w-48);
    return free||off?sub:(pass?'Gain '+R.money(R.passGain(g.s))+' in one day':R.money(o.cost)+' for '+R.count(o.days,'day'))+
       '. '+R.money(a.budget)+' left. '+a.progress+' progress.'+(a.lost?' Deadline missed.':'')
 }
 return {survey,bids,parcelMap,compare,delivery,forecast,enabled,swipeReady,preview,deciding,handle,letter,shelf,shortcuts,foot,controls,payoff}
})();
