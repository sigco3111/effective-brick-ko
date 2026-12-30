'use strict';
// Local story state lives beside a run, never in a shared map. The waterfront
// is a derived two-bit code per pier. Reloading a deck keeps the neighbors.
Sky.letters=(()=>{
 const G=Sky.game,A=Sky.roam,R=Sky.rules,B=Sky.postbag,O=Sky.options,U=Sky.quay;
 const {latest,person,choice,host,unlocked,owner}=B;
 const targets=['Central Station','Mill House','Glasshouse','Sun Chamber','The Foundry','Flight Deck'];
 const hand=['Drive the bus','Sail with Oat','Play Rose Light','Find the balloons','Wind the clock','Watch the film'];
 const destination=[12,17,16,32,16,31];
 const point={x:1.16,z:8.85,name:'Echo’s pier',i:0};
 const receiptTime=5.8;
 function attach(g){
    const mask=B.signature(g.post);
    if(mask)g.s.quay=mask;else delete g.s.quay;
    // The plan appears in replay history. The sender and address belong
    // to the private album, so neither can be supplied by a visitor URL.
    const p=g.post,s=g.s,k=p.invite;
    if(p.parcels)s.parcels=p.parcels;else delete s.parcels;
    delete s.opening;
    if(k<0)return;
    if(!p.marks[k]||!R.discovery(s)||!s.history.some(a=>a[0]==='favor'&&a[1]===choice(k).card)){
       p.invite=-1;return
    }
    const m=p.marks[k].shop;
    if(!m||m.city!==p.tours)return;
    if(s.slots[m.n]===choice(k).card&&R.spots[m.n]?.core<0)s.opening={k,n:m.n};
    else p.invite=-1
 }
 function boot(g,saved){
    g.post=B.load(saved?.letters);attach(g)
 }
 function reset(g){
    g.post.tours=Math.min(65535,g.post.tours+1);g.post.invite=-1;
    attach(g);g.delivery=null
 }
 const native=g=>!g.homeBoard&&!g.trip?.home;
 const enabled=g=>native(g)&&!g.pending&&!g.trip?.commute&&!g.trip?.hedge&&g.s.phase==='play';
 const fits=(s,k,n)=>!(k&1)&&n>=0&&n<30&&s.slots[n]===choice(k)?.venue&&(!choice(k).coast||R.spots[n].water);
 function existing(g,k){
    if(k<0||k&1)return -1;
    const s=g.s;
    return fits(s,k,s.lastSite)?s.lastSite:s.slots.findIndex((id,n)=>fits(s,k,n))
 }
 function bestPlot(s,k){
    const v=choice(k);
    if(!v||k&1)return null;
    const all=R.options(s,v.venue).filter(p=>!v.coast||R.spots[p.n].water);
    return all.find(q=>s.slots[q.n]<0)??all[0]??null
 }
 function hint(g,k){
    if(k<0||k&1)return '';
    const s=g.s,v=choice(k),name=R.cards[v.venue].name;
    const n=existing(g,k);
    if(n>=0)return 'Visit '+targets[k>>1];
    if(R.openCity(s))return 'Free build  /  '+name;
    if(s.deck[0]===v.venue)return v.coast?'Build by the water':'Build '+name;
    if(s.deck[1]===v.venue&&!s.swapped)return 'Swap for '+name;
    return 'Find '+name
 }
 function waiting(g){
    const a=g.s.opening,p=g.post;
    return a&&p&&p.active<0&&p.unread<0&&!p.marks[a.k]?.shop?.seen?a.k:-1
 }
 function openShop(g,k){
    if(!enabled(g)||!g.s.opening||g.s.opening.k!==k)return false;
    const n=g.s.opening.n;own(g);
    return Sky.meet.open(g,n,true)
 }
 function built(g,o){
    const p=g.post,s=g.s,k=p.invite;
    if(k<0||!native(g))return;
    if(s.opening){
       if(s.opening.n===o.n&&o.id!==choice(k).card){delete s.opening;p.invite=-1}
       return
    }
    if(o.id!==choice(k).card)return;
    const m=p.marks[k];
    if(!m)return;
    m.shop={city:p.tours,n:o.n,prev:m.shop?.n??-1,seen:false};
    s.opening={n:o.n,k};
    if(!g.page)G.note(g,person(owner(k))+' is at '+R.spots[o.n].name+'   /   Open Letters','letter');
    G.cue(g,'stamp')
 }
 function afterMove(g,kind,o){
    if(kind==='build'&&g.post.invite>=0)built(g,o);
    const k=g.post?.active??-1;
    if(k<0||k&1||g.page||g.pending||!native(g))return;
    if(kind==='build'&&fits(g.s,k,o.n)){
       G.note(g,person(owner(k))+' is ready   /   Open Letters','mail');return
    }
    const v=choice(k);
    if(g.s.deck[0]===v.venue&&existing(g,k)<0){
       const q=bestPlot(g.s,k);
       if(q&&(!g.manual||v.coast&&!R.spots[g.site]?.water))G.chooseSite(g,q.n,true);
       G.note(g,person(owner(k))+'   /   '+hint(g,k),'mail')
    }
 }
 function mail(g,k,at,film=1){
    const p=g.post;
    if(!enabled(g)||p.active!==k||k<0||k>11||!unlocked(p,owner(k)))return false;
    const i=owner(k),first=!p.marks[k];
    const shop=p.marks[k]?.shop;
    p.marks[k]={at,city:p.tours,prev:i&1?latest(p,i-1):-1,film:k===11&&film===2?2:1};
    if(shop)p.marks[k].shop=shop;
    p.order=[k,...p.order.filter(j=>j!==k)];
    p.active=-1;p.unread=k;
    attach(g);
    if(first)Sky.jobs.token(g,2);
    G.save(g);G.cue(g,'stamp');
    const r=g.trip;
    if(r){r.errand=null;r.hint=false}
    const delay=k===0?2.52:k===10?1.94:k===1?1.33:k===11?1.73:1.36;
    g.delivery={k,at:g.now+(g.still?.29:delay),first,trip:r};
    if(!g.overlay)G.note(g,'Mail from '+person(i)+(first?'    +2 tickets':''),'mail');
    g.wire.change?.(g);g.wire.warm?.(g);
    return true
 }
 function room(g,r){
    const k=g.post?.active??-1;if(k<0||!r||!native(g))return;
    if(!(k&1)&&fits(g.s,k,r.n)&&r.id===choice(k).venue&&(r.active||r.id===4||r.id===8)){
       if(k===0&&g.trip){g.trip.light=2;g.trip.liveSky=false}
       mail(g,k,r.n)
    }else if(k===9&&r.id===11&&r.count>=3)mail(g,9,r.n)
 }
 function minigame(g,id){
    if(id===0&&g.post?.active===5&&native(g)&&mail(g,5,16)){
       if(g.overlay){g.overlay.prize='Clover wrote back!';g.overlay.hasMail=true}
       g.delivery=null
    }
 }
 function shore(g,a){
    if(!a?.done)return;
    if(a.stop===32&&g.post?.active===7)mail(g,7,32);
    if(a.stop===31&&g.post?.active===11)mail(g,11,31,a.reel)
 }
 function canFavor(g,k){
    const s=g.s;
    if(!g.post.marks[k]||!enabled(g)||!R.discovery(s)||R.openCity(s))return false;
    return !s.history.some(step=>step[0]==='favor')
 }
 function own(g){
    g.delivery=null;
    if(g.overlay)O.close(g);
    if(g.shift?.job)Sky.jobs.pause(g);
    if(g.shift){g.shift.pin=g.shift.bird=null;g.shift.arrival=false}
    if(g.trip)A.leave(g);
    if(g.page)G.page(g,null);
    g.lock=g.now;g.front='';g.focus=g.hover=null;
    g.motion=g.pending=null;G.focus(g,0);G.focusSite(g)
 }
 function favor(g,k){
    if(!canFavor(g,k))return false;
    const id=choice(k).card;
    own(g);
    if(!R.act(g.s,'favor',id))return false;
    g.post.invite=k;
    g.site=R.quote(g.s,id,g.manual?g.site:null).n;
    const active=g.post.active;
    if(active>=0&&choice(active)?.venue===id&&existing(g,active)<0){
       const q=bestPlot(g.s,active);if(q){g.site=q.n;g.manual=true}
    }
    G.focusSite(g);G.note(g,'Build '+R.cards[id].name+' to meet '+person(owner(k)),'mail');
    G.cue(g,'pick');G.save(g);g.wire.warm?.(g);return true
 }
 function build(g,k){
    const v=choice(k),s=g.s,id=v.venue;
    if(R.openCity(s)&&s.deck[0]!==id)R.act(s,'plan',id);
    const q=bestPlot(s,k);
    if(q&&s.deck[0]===id){
       g.site=q.n;g.manual=true;G.focusSite(g)
    }
    g.toast=null;
    G.cue(g,'pin');G.save(g);g.wire.warm?.(g);return true
 }
 function begin(g,k){
    if(!Number.isInteger(k)||k<0||k>11||!enabled(g)||!unlocked(g.post,k>>1))return false;
    const p=g.post,i=owner(k),guided=!(k&1),n=guided?existing(g,k):destination[i];
    own(g);p.active=k;p.unread=-1;G.save(g);
    if(guided&&n<0)return build(g,k);
    A.enter(g,k===1?22:k===3?20:n);
    const r=g.trip;r.errand=k;r.hint=false;
    r.light=[2,1,2,2,1,1][i];r.liveSky=false;
    if(guided||k===9||k===5){
       Sky.places.enter(g,n);
       r.hint=false;
       if(k===5)return Sky.journal.play(g,0);
       if(guided&&r.room?.active)r.room.active=r.switches[n]=false;
       g.toast=null;
       return true
    }
    if(k===1){
       // Use the eastbound curb at the wheel so we leave by the lit bridge.
       r.x=.84;r.z=14.835;r.yaw=Math.PI/2;
       Sky.helm.take(g,'bus');r.car.passengers=1;r.errand=k;r.hint=false;
       Sky.concourse.board(g,0,1,'echo');
       Sky.drive.route(g,12);
       return true
    }
    if(k===3){
       Sky.helm.take(g,'boat',20);
       r.x=-11.69;r.z=10;r.craft.heading=r.yaw=Math.PI/2;r.errand=k;r.hint=false;
       return Sky.helm.aim(g,point)
    }
    return Sky.shores.enter(g,n)
 }
 // The line links only the berths actually opened in this save. A missing
 // stop is skipped, never replaced with a pre-set city or someone else's deck.
 const circuit=[0,1,2,5,3,4];
 function nextPier(g,i=near(g)){
    if(i<0||!enabled(g)||g.trip?.invitation)return -1;
    for(let j=1;j<6;j++){
       const dest=circuit[(circuit.indexOf(i)+j)%6];
       if(latest(g.post,dest)>=0)return dest
    }
    return -1
 }
 function mooring(i){
    const b=U.piers[i];
    return {x:b.x,z:10-1.173*b.d,i,name:person(i)+'’s pier'}
 }
 // A parcel is only in transit on this boat. Leaving it mid-crossing
 // never overwrites the shelf at the far end, or consumes a stamp.
 function sail(g,mail=null){
    const from=near(g),to=mail?mail.to:nextPier(g,from);
    if(to<0||mail&&(!enabled(g)||!B.canGive(g.post,mail.id,to)||owner(B.giftKey(mail.id))!==from))return false;
    const here=mooring(from),target=mooring(to),r=g.trip;
    if(!Sky.helm.take(g,'boat'))return false;
    const a=r.craft;
    r.x=here.x;r.z=here.z+.33*U.piers[from].d;r.liveSky=false;r.light=2;
    r.pitch=.09;r.yaw=a.heading=U.piers[from].yaw;
    r.errand=null;r.hint=false;r.zoom=1;
    a.ferry={from,to,target};a.color=0xf1a828;
    if(mail)a.ferry.parcel=mail.id;
    if(!r.celebration&&B.count(g.post)===6)r.celebration={time:0,letters:true};
    G.cue(g,'board');
    return Sky.helm.aim(g,target)
 }
 function driving(g){
    const k=g.post?.active,r=g.trip;
    if(!r||!enabled(g)||r.ride||r.room||r.meet||r.map||r.guide||g.shift?.job||g.shift?.pin)return null;
    const ferry=r.craft?.ferry,bus=!ferry&&k===1;
    if(!ferry&&(r.errand!==k||(bus?!r.car?.bus:k!==3||r.craft?.kind!=='boat')))return null;
    const target=ferry?.target||(bus?R.spots[12]:point);
    const auto=!!(r.car?.guide||r.craft?.guide);
    const d=Math.hypot(target.x-r.x,target.z-r.z);
    const stopped=bus?Math.abs(r.car.speed)<.18&&!r.car.dwell:Math.abs(r.craft.speed)<.58;
    const near=!auto&&stopped&&(bus?r.car.stop===12||d<5.7:d<1.15);
    const i=ferry?ferry.from:owner(k),gift=B.gifts[ferry?.parcel];
    return {k,bus,ferry,i,auto,near,d:near?0:d,target,person:person(i),
       action:near?gift?'Deliver':ferry?'Step off':bus?'Let Echo off':'Unload bread':auto?'Take over':'Auto route',
       goal:gift?gift[0][0].toUpperCase()+gift[0].slice(1)+' to '+person(ferry.to):ferry?B.choice(latest(g.post,ferry.to)).place:bus?'C3   ·   '+A.mapName(g.s,12):'C4   ·   Echo’s pier'}
 }
 function drive(g){
    const a=driving(g);if(!a)return false;
    const r=g.trip;
    if(a.near){
       if(a.ferry){
          const i=a.ferry.to;
          A.visit(g,U.piers[i].n);return arrival(g,i,true,a.ferry.parcel)
       }
       if(a.bus){Sky.concourse.board(g,1,0,'echo');r.car.passengers=0}
       else r.craft.speed=r.craft.u=r.craft.v=0;
       return mail(g,a.k,a.bus?12:17)
    }
    if(a.auto){
       if(a.bus)r.car.guide=null;else r.craft.guide=null;
       G.cue(g,'tap');return true
    }
    return a.bus?Sky.drive.route(g,12):Sky.helm.aim(g,a.target)
 }
 function visit(g,i,parcel=-1){
    if(!enabled(g)||!unlocked(g.post,i)||latest(g.post,i)<0)return false;
    own(g);A.enter(g,U.piers[i].n);
    return arrival(g,i,false,parcel)
 }
 function arrival(g,i,ferry=false,parcel=-1){
    const r=g.trip;
    if(B.give(g.post,parcel,i)){
       attach(g);G.save(g);r.receipt={i,at:g.now};
       g.wire.change?.(g);g.wire.warm?.(g)
    }else r.receipt=null;
    const pos=U.arrival(i,B.parcel(g.post,i)>=0),v=U.piers[i];
    Object.assign(r,pos);r.light=i===1&&!ferry?1:2;r.liveSky=false;
    r.hint=false;r.at=v.n;r.quay=i;r.zoom=.92;
    if(B.count(g.post)>=6){r.celebration??={time:0,letters:true};r.light=2}
    G.cue(g,'bell');return true
 }
 function near(g){
    const r=g.trip;if(!r||!native(g)||!g.s.quay||r.room||r.ride||r.craft||r.car||r.meet||r.map||r.guide||r.wheel||r.fly||r.hedge||g.shift?.job||g.shift?.pin)return -1;
    return U.near(g.s,r.x,r.z)
 }
 function tick(g){
    const v=g.delivery;
    if(!v||g.now<v.at)return;
    if(v.trip!==g.trip||g.post.unread!==v.k||!enabled(g)||g.now>v.at+4){g.delivery=null;return}
    if(g.overlay||g.press||g.drag||g.trip?.touch?.size)return;
    g.delivery=null;
    const a=show(g,owner(v.k),'reply',v.k);
    if(a)g.overlay.fresh=v.first
 }
 function landmark(g,restore=false){
    const a=g.overlay,k=a.k;
    if(k<0||!g.post.marks[k]||!enabled(g))return false;
    if(restore){
       g.post.order=[k,...g.post.order.filter(j=>j!==k)];
       attach(g);G.save(g)
    }
    return visit(g,owner(k))
 }
 const canPost=(g,i,k)=>enabled(g)&&owner(k)===i&&!!g.post.marks[k]&&B.count(g.post)>1;
 function recipients(p,k){
    const i=owner(k),id=B.giftId(p,k);
    // Offer the other half of this story first, unless they already
    // have a display and another friend has a free shelf.
    return circuit.filter(j=>B.canGive(p,id,j)).sort((a,b)=>
       Number(B.parcel(p,a)>=0)-Number(B.parcel(p,b)>=0)||Number(b===(i^1))-Number(a===(i^1)))
 }
 function menu(g,i,screen='letter',k=-1){
    const a=g.overlay,p=g.post;
    if(screen==='post'&&!canPost(g,i,k))return false;
    a.i=i;a.k=k;a.screen=screen;a.time=g.now;a.bump=0;a.tip='';
    a.pick=screen==='post'?recipients(p,k)[0]:screen==='cards'?p.order[0]??0:screen==='list'?(unlocked(p,i)?i:Math.max(0,i-1)):
        screen==='letter'&&owner(p.active)===i?p.active&1:latest(p,i)===i*2?1:0;
    if(screen==='letter'&&!(p.opened&(1<<i))){p.opened|=1<<i;G.save(g)}
    if(screen==='reply'&&k===p.unread){p.unread=-1;G.save(g)}
    a.label=screen==='post'?'Night Post. Send '+person(i)+'’s '+B.gifts[B.giftId(p,k)][0]+' to a friend’s pier.':screen==='cards'?'Meridian Bay postcards. '+p.order.length+' of twelve. Choose a stamp or use K to save.':screen==='list'?'Letters from Meridian Bay. '+B.count(p)+' of six places.':
      person(i)+'. '+B.stories[i].title+'. '+(screen==='reply'?B.reply(p,k):B.note(p,i));
    g.focus=g.hover=g.held=null;g.wire.change?.(g);return true
 }
 function show(g,i=-1,screen='',k=-1){
    if(!g.post||g.pending||g.overlay&&!['club','letters'].includes(g.overlay.kind))return false;
    const p=g.post;if(!native(g)||g.trip?.hedge||g.trip?.commute)return false;
    if(screen==='post'&&!canPost(g,i,k))return false;
    const origin=g.overlay?.kind==='club'?g.overlay:null;
    const invite=waiting(g);
    if(i<0&&!screen&&invite>=0){k=invite;i=owner(k);screen='reply'}
    if(origin)origin.direction.clear();
    g.delivery=null;
    if(!Number.isInteger(i)||i<0||i>5){
       const pin=p.unread>=0?p.unread:p.active;
       const next=B.pending(p);
       i=pin>=0?owner(pin):next>=0?next:p.order.length?owner(p.order[0]):0;
       if(!screen&&pin<0&&p.order.length)screen='list'
    }
    if(!unlocked(p,i))screen='list';
    if(!screen){
       if(owner(p.active)===i)screen='letter';
       else if(latest(p,i)>=0){screen='reply';k=latest(p,i)}
       else screen='letter'
    }
    if(screen==='reply'&&(!p.marks[k]||owner(k)!==i)){k=latest(p,i);if(k<0)screen='letter'}
    O.push(g,{kind:'letters',clubOrigin:origin,fresh:false,running:false});
    G.cue(g,'page');return menu(g,i,screen,k)
 }
 function dismiss(g){
    if(g.overlay?.clubOrigin)return Sky.club.resume(g);
    G.cue(g,'tap');return O.close(g)
 }
 function click(g,id){
    const a=g.overlay,p=g.post;
    if(!id||a?.kind!=='letters')return false;
    if(['back','dismiss','letters.close'].includes(id))return dismiss(g);
    if(!id.startsWith('letters.'))return false;
    const [,cmd,n]=id.split('.'),num=Number(n),i=a.i;
    a.fresh=false;
    const change=(...args)=>{G.cue(g,'page');return menu(g,...args)};
    if(cmd==='list')return change(i,'list');
    if(cmd==='post'&&a.screen==='reply'&&canPost(g,i,a.k))return change(i,'post',a.k);
    if(a.screen==='post'){
       const id=B.giftId(p,a.k),to=a.pick;
       if(cmd==='reply')return change(i,'reply',a.k);
       if(cmd==='to'&&B.canGive(p,id,num)){
          a.pick=num;g.focus=g.hover=null;G.cue(g,'move');g.wire.change?.(g);return true
       }
       if(enabled(g)&&B.canGive(p,id,to)){
          if(cmd==='send')return visit(g,to,id);
          if(cmd==='carry')return visit(g,i)&&sail(g,{to,id})
       }
    }
    if(cmd==='cards'&&p.order.length){
       const pick=a.k;change(i,'cards');
       if(p.marks[pick])a.pick=pick;
       return true
    }
    if(cmd==='card'&&a.screen==='cards'&&Number.isInteger(num)&&num>=0&&num<12&&unlocked(p,owner(num))){
       if(p.marks[num])return change(owner(num),'reply',num);
       change(owner(num));a.pick=num&1;return true
    }
    if(cmd==='save'&&a.screen==='cards'&&p.order.length){void Sky.souvenirs.save(g,a);return true}
    if(cmd==='read'&&unlocked(p,num)){
       const offer=waiting(g);
       const k=offer>=0&&owner(offer)===num?offer:latest(p,num);
       return k<0||owner(p.active)===num?change(num):change(num,'reply',k)
    }
    if(cmd==='rewrite')return change(i);
    if(cmd==='letter'&&unlocked(p,num))return change(num);
    if(cmd==='stamp'&&p.order.includes(num))return change(owner(num),'reply',num);
    if(cmd==='cancel'){
       if(owner(p.active)!==i)return false;
       p.active=-1;if(g.trip)g.trip.errand=null;
       G.save(g);return change(i,'list')
    }
    if(cmd==='go'&&owner(num)===i)return begin(g,num);
    if(cmd==='visit')return landmark(g,latest(p,i)!==a.k);
    if(cmd==='favor')return g.s.opening?.k===a.k?openShop(g,a.k):favor(g,a.k);
    return false
 }
 function key(g,key){
    const a=g.overlay,k=key.toLowerCase();
    if(a.screen==='post'&&['escape','h','backspace','b'].includes(k))return click(g,'letters.reply');
    if((k==='escape'||k==='p')&&a.screen==='cards')return click(g,'letters.list');
    if(k==='p'&&g.post.order.length)return click(g,'letters.cards');
    if(k==='escape'||k==='v')return dismiss(g);
    if(k==='b'||k==='backspace')return a.screen==='list'?dismiss(g):click(g,'letters.list');
    if(g.focus&&['enter',' '].includes(k))return false;
    if(a.screen==='post'){
       if(k==='z')return click(g,'letters.carry');
       if(k==='enter'||k===' ')return click(g,'letters.send');
       if(/^[1-6]$/.test(k))return click(g,'letters.to.'+(+k-1));
       if(k.startsWith('arrow')){
          const dest=recipients(g.post,a.k).sort((a,b)=>a-b);
          const inc=['arrowdown','arrowright'].includes(k)?1:-1;
          return click(g,'letters.to.'+dest[(dest.indexOf(a.pick)+dest.length+inc)%dest.length])
       }
    }else if(a.screen==='cards'){
       if(k==='k')return click(g,'letters.save');
       if(k==='enter'||k===' ')return click(g,'letters.card.'+a.pick);
       const row=g.l.mobile?2:4;
       const delta={arrowleft:-1,arrowright:1,arrowup:-row,arrowdown:row}[k];
       if(delta){
          do{a.pick=(a.pick+12+delta)%12}while(!unlocked(g.post,owner(a.pick)));
          g.focus=g.hover=null;G.cue(g,'move');return true
       }
    }else if(a.screen==='list'){
       if(/^[1-6]$/.test(k))return click(g,'letters.read.'+(+k-1));
       if(k==='enter'||k===' ')return click(g,'letters.read.'+a.pick);
       if(k.startsWith('arrow')){
          const inc=['arrowdown','arrowright'].includes(k)?1:-1;
          do{a.pick=(a.pick+6+inc)%6}while(!unlocked(g.post,a.pick));
          g.focus=g.hover=null;G.cue(g,'move');return true
       }
    }else if(a.screen==='letter'){
       if(k.startsWith('arrow')){a.pick^=1;g.focus=g.hover=null;G.cue(g,'move');return true}
       const n=k==='1'?0:k==='2'?1:k==='enter'||k===' '?a.pick:-1;
       if(n>=0)return click(g,'letters.go.'+(2*a.i+n))
    }else{
       if(k==='enter'||k===' ')return click(g,'letters.visit');
       if(k==='h')return click(g,'letters.post');
       if(k==='f')return click(g,'letters.favor');
       if(k==='r')return click(g,'letters.rewrite')
    }
    return false
 }
 return {boot,reset,attach,enabled,native,canFavor,canPost,receiptTime,targets,hand,existing,bestPlot,hint,afterMove,room,minigame,shore,
    tick,show,menu,click,key,begin,driving,drive,near,nextPier,sail,visit,favor,waiting,openShop}
})();
