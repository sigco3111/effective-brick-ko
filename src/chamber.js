'use strict';
// UI bridge. The card game remains parked while the player governs the Charter.
// Street visits share the same geometry and come back to the same parcel.
Sky.chamber=(()=>{
 const C=Sky.charter,R=Sky.rules,L=Sky.layout;
 const G=()=>Sky.game;
 const names={zones:'Zoning',zoningGuide:'How zoning works',shipping:'Port orders',history:'City history',works:'Public works',intro:'The Meridian Charter',goals:'Utopia projects',tech:'Research',neighbors:'Other cities',policy:'City services',cards:'District plans',menu:'Council menu',help:'How to govern',log:'Council record',vote:'Council vote'};
 function bounds(l){
    const {W,H,mobile,pad}=l;
    const dock=mobile?66:88,top=mobile?102:81;
    const sheet=mobile?Math.min(289,Math.max(234,H*.291)):Math.min(706,H-152);
    const bw=mobile?Math.min(590,W-16):Math.min(456,W*.328);
    const bx=mobile?(W-bw)/2:W-pad-bw-23;
    const by=mobile?H-dock-sheet:(H+top-sheet)/2;
    const mx=mobile?0:pad+10,my=top+(mobile?0:47);
    const mw=mobile?W:bx-mx-14,mh=(mobile?by:H-dock)-my;
    const pitch=mobile?.984:.954;
    const k=Math.min((mw-18)/53,(mh-12)/(71*Math.sin(pitch)+2.9));
    return {top,dock,sheet,bw,bx,by,mx,my,mw,mh,pitch,k}
 }
 function view(g){
    if(g.council?.watch)return Sky.chronicle.view(g);
    const {mx,my,mw,mh,pitch,k}=bounds(g.l);
    return {x:0,y:1,z:0,yaw:0,pitch,span:g.l.W/k,ax:(mx+mw/2)/g.l.W,ay:(my+mh/2)/g.l.H}
 }
 function boot(g,saved){
    g.projectPin=Number.isInteger(saved?.projectPin)&&C.goals[saved.projectPin]?saved.projectPin:-1;
    try{g.charter=C.load(saved?.charter)}catch{g.charter=null}
    if(g.charter&&saved?.charterOn===true)open(g,false,saved.charterSite)
 }
 function snapshot(g){
    const b=g.homeBoard;
    return {charter:C.save(g.charter),projectPin:g.projectPin??-1,charterOn:!!b,charterSite:g.council?.n,run:R.save(b?.s||g.trip?.home||g.s),
       site:b?b.site:g.site,manual:b?b.manual:g.manual}
 }
 function pane(g,id=null){
    const u=g.council;
    u.page=id;u.tab=0;g.press=g.held=g.hover=g.focus=g.toast=null;
    g.wire.change?.(g)
 }
 function resync(g){
    const c=g.charter,u=g.council;
    g.s=C.city(c);g.site=u.n;g.manual=false;
    u.revision=(u.revision||0)+1;
    u.a=C.audit(c);u.projects=C.projects(c,u.a);
    u.forecast=null;u.focusSince=g.now;
    if(u.routes)Sky.bureau.update(g);
    if(g.l&&!g.trip){g.v=view(g);g.glide=null}
 }
 function open(g,intro=true,n=null){
    if(g.homeBoard||g.trip)return;
    g.homeBoard={s:g.s,site:g.site,manual:g.manual,v:g.glide?.b||g.v,layout:g.l,page:['menu','help'].includes(g.page)?null:g.page};
    g.charter??=C.fresh();
    const c=g.charter;
    g.council={n:Number.isInteger(n)&&R.spots[n]?n:C.suggestion(c),plan:c.hand[0],layer:0,tab:0,focusSince:g.now,first:!c.history.length};
    g.pending=g.motion=g.glide=g.wonAt=null;
    G().page(g,'charter');resync(g);
    pane(g,C.terminal(c)?'result':intro&&g.council.first?'intro':null);
    if(intro){G().cue(g,'tap');G().save(g);g.wire.warm?.(g)}
 }
 function exit(g){
    const b=g.homeBoard;
    if(!b)return false;
    g.s=b.s;g.site=b.site;g.manual=b.manual;g.motion=g.glide=g.wonAt=g.council=g.homeBoard=null;
    G().page(g,b.page);if(b.v&&g.l===b.layout)g.v=b.v;
    else if(g.l){G().focus(g,0);G().focusSite(g)}
    G().save(g);g.wire.warm?.(g);return true
 }
 function select(g,n){
   if(!Number.isInteger(n)||!R.spots[n])return;
   const u=g.council;u.focusSince=g.now;u.forecast=null;u.n=g.site=n;
   g.hover=g.focus=g.toast=null;g.wire.change?.(g)
 }
 function fresh(g,hard,same){
    const seed=same?g.charter.seed:R.shuffleSeed(g.charter.seed,2,g.wire.seed?.());
    g.charter=C.fresh(seed,hard);g.projectPin=-1;
    const u=g.council;
    u.routes=null;u.n=C.suggestion(g.charter);u.plan=g.charter.hand[0];u.layer=0;u.first=false;
    g.wonAt=g.motion=null;pane(g);resync(g);
    G().cue(g,'new');G().save(g);g.wire.warm?.(g)
 }
 function forecast(g,op,n,id=0){
    const u=g.council;
    const key=[op,n,id].join('/');
    if(!u.forecast||u.forecast.key!==key)u.forecast={key,...C.preview(g.charter,op,n,id)};
    return u.forecast
 }
 function operation(g,op,n=0,id=0){
    const c=g.charter,u=g.council;
    const blocked=C.check(c,op,n,id);
    if(blocked){G().note(g,blocked,'lock');G().cue(g,'disabled');return false}
    const phase=c.phase;
    if(!C.act(c,op,n,id))return false;
    const advance=['grant','build','retro','annex'].includes(op);
    const modal=u.page;
    if(advance){
       u.plan=C.free(c)?u.plan:c.hand[0];select(g,C.free(c)?n:C.suggestion(c));
       if(op==='build')g.motion={kind:'build',o:{n,id},at:g.now,start:0};
       if(c.event>=0)pane(g,'vote');else pane(g)
    }else if(op==='swap'){u.plan=c.hand[n];pane(g)}
    else if(op==='event'){pane(g)}
    if(c.phase!==phase){
       if(C.free(c)){g.wonAt=g.now;g.stats.wins++}
       pane(g,'result')
    }
    resync(g);
    if(op==='tax'&&modal==='policy')u.page='policy';
    if(op==='export'){u.page='shipping';u.tab=n}
    G().cue(g,c.phase!==phase?C.free(c)?'win':'lost':advance?op==='grant'?'pass':'build':op==='study'||op==='scan'||op==='export'?'bell':op==='swap'?'swap':'tap');
    if(['scan','event','award','pact'].includes(op)&&!u.page)G().note(g,c.log[0].line,'spark');
    if(advance)g.lock=g.now+.125;
    G().save(g);g.wire.change?.(g);g.wire.warm?.(g);return true
 }
 function close(g){
    const u=g.council,p=u.page;
    if(u.watch)return Sky.chronicle.close(g);
    if(p==='intro'&&u.first)return exit(g);
    if(p==='result'&&C.terminal(g.charter))return exit(g);
    if(p==='zoningGuide')return Sky.zoning.click(g,'zoneGuide');
    if(p==='reset')pane(g,'menu');
    else if(p==='deal'||p==='shipping')pane(g,'neighbors');
    else if(p==='help'||p==='log')pane(g,u.back||null);
    else if(p)pane(g);
    else pane(g,'menu');
    return true
 }
 function street(g){
    const u=g.council,c=g.charter;
    if(!C.terminal(c))pane(g);
    Sky.roam.enter(g,c.slots[u.n]===-1?(c.last>=0?c.last:16):u.n);return true
 }
 function click(g,id){
    const u=g.council,c=g.charter;
    if(!u||!id||id==='sheet')return false;
    if(u.watch)return Sky.chronicle.click(g,id);
    if(u.page==='atlas')return Sky.atlas.click(g,id);
    if(id==='cc.atlas'||id==='cc.compare')return Sky.atlas.open(g,id==='cc.compare');
    if(id==='cc.history')return Sky.chronicle.open(g);
    if(!u.page&&u.routes){
       if(Sky.bureau.click(g,id))return true;
       if(['cc.exit','cc.cards','cc.pick'].includes(id))Sky.bureau.end(g)
    }
    if(id==='back'||id==='dismiss'||id==='cc.back'){G().cue(g,'tap');return close(g)}
    if(!id.startsWith('cc.'))return false;
    const [,p,b,d]=id.split('.'),i=Number(b);
    if(p.startsWith('zone'))return Sky.zoning.click(g,p,i);
    if(p==='pin'&&u.page==='goals'&&!C.free(c)){
       g.projectPin=g.projectPin===u.tab?-1:u.tab;pane(g);G().save(g);G().cue(g,'tap');return true
    }
    if(p==='routes')return Sky.bureau.start(g);
    if(p==='quay'&&u.page==='shipping'&&c.rivals[i]?.pier>=0){
       select(g,c.rivals[i].pier);street(g);
       if(Sky.harbor)Sky.harbor.visit(g,i);
       return true
    }
    if(p==='ship'&&u.page==='shipping'&&c.rivals[i]){
       const quote=C.shipping(c,i);
       return operation(g,'export',i,quote.ports.includes(u.n)?u.n:quote.select)
    }
    if(p==='supplier'&&u.page==='shipping'&&c.rivals[i]){
       const quote=C.shipping(c,i);
       if(quote.slot<0||quote.live||c.rivals[i].allied)return false;
       u.plan=quote.id;select(g,quote.slot);pane(g);G().cue(g,'tap');
       G().note(g,'Plan for '+C.cities[i].short+' · '+C.plans[u.plan].name+' on the waterfront','water');return true
    }
    if(p==='do')return operation(g,b,+d||0);
    if(p==='build')return operation(g,'build',u.n,u.plan);
    if(p==='swap')return operation(g,'swap',Math.max(0,c.hand.indexOf(u.plan)));
    if(p==='scan'||p==='annex')return operation(g,p,u.n);
    if(p==='install'&&u.page==='works')return operation(g,'retro',u.n,u.tab);
    if(p==='retro'){
       if(c.owner[u.n]!==0||R.spots[u.n].core>=0)return false;
       pane(g,'works');u.tab=c.facility[u.n];G().cue(g,'tap');return true
    }
    G().cue(g,'tap');
    if(p==='exit')return exit(g);
    if(p==='see'){if(b!=null)select(g,i);return street(g)}
    if(p==='vista'&&C.free(c)){pane(g);return Sky.marvels.vista(g)}
    if(p==='start'){
       if(!c.history.length&&!i){u.first=false;pane(g);G().save(g);return true}
       fresh(g,i===1,!c.history.length||b==='same');return true
    }
    if(p==='replay'){fresh(g,c.hard,true);return true}
    if(p==='lot')select(g,i);
    else if(p==='target'){select(g,i);pane(g)}
    else if(p==='tab'){u.tab=i;g.focus=g.hover=null}
    else if(p==='card'){if(u.routes)Sky.bureau.end(g);u.plan=i;u.forecast=null;pane(g)}
    else if(p==='layer')u.layer=1-u.layer;
    else if(p==='pick'){select(g,C.suggestion(c));pane(g)}
    else if(p==='deal'){pane(g,'deal');u.tab=i}
    else if(p==='help'||p==='log'){u.back=u.page;pane(g,p)}
    else if(p==='settings'&&Sky.options)return Sky.options.open(g);
    else if(p==='notes'&&Sky.journal)return Sky.journal.open(g);
    else if(p==='resume'){pane(g)}
    else if(p in names&&p!=='works'||['reset','result'].includes(p)){
       const focus=u.tab,from=u.page;
       pane(g,p);
       if(p==='goals'){
          const ready=u.projects.find(a=>a.ready);
          if(C.free(c))u.tab=c.goal;
          else if(ready)u.tab=ready.id;
          else if(from==='tech')u.tab=focus;
          else if(g.projectPin>=0)u.tab=g.projectPin
       }else if(p==='tech'&&from==='goals')u.tab=focus;
       else if(p==='tech'&&g.projectPin>=0)u.tab=g.projectPin
    }
    else return false;
    g.wire.change?.(g);return true
 }
 function key(g,key){
    const k=key.toLowerCase(),u=g.council,c=g.charter;
    if(!u.page&&u.routes){
       if(k==='escape'||k==='z')return click(g,'cc.finish');
       const op={backspace:'undo',delete:'clear',enter:'commit',r:'board','1':'jade','2':'coral'}[k];
       if(op&&(k!=='enter'||!g.focus))return click(g,'cc.'+op);
       if(k==='3')return false
    }
    if(u.page==='atlas')return Sky.atlas.key(g,k);
    if(k==='a'&&!u.routes&&(!u.page||['policy','cards','menu'].includes(u.page)))return Sky.atlas.open(g,u.page!=='policy');
    if(k==='i'&&!u.routes)return Sky.chronicle.open(g);
    if(k==='escape')return close(g);
    if(u.page==='zones'||u.page==='zoningGuide')return Sky.zoning.key(g,k);
    if(k==='d'&&(!u.page||u.page==='policy'||u.page==='goals'))return Sky.zoning.start(g);
    if(u.page&&['tech','goals','help','log'].includes(u.page)&&!g.focus&&/^[1-4]$/.test(k)){
       if(+k<=({tech:3,goals:3,help:4,log:2})[u.page])return click(g,'cc.tab.'+(+k-1));return false
    }
    if(u.page==='works'&&!g.focus){
       if(['1','2','3'].includes(k))return click(g,'cc.tab.'+(+k-1));
       if(k==='enter')return click(g,'cc.install')
    }
    if(u.page)return false;
    if(k==='q')return Sky.radio.open(g,1);
    if(k==='r')return street(g);
    const common={z:'routes',b:'cards',t:'tech',n:'neighbors',p:'policy',h:'help','?':'help',v:'goals',l:'layer',x:'pick',f:'notes',o:'settings'};
    if(common[k])return click(g,'cc.'+common[k]);
    if(['1','2','3'].includes(k))return click(g,'cc.card.'+c.hand[+k-1]);
    if(k==='enter'&&!g.focus){
       const n=u.n;
       if(!c.seen[n])return operation(g,'scan',n);
       if(c.owner[n]===0&&R.spots[n].core<0&&!C.free(c))return click(g,'cc.retro');
       if(C.elig(c,n)||C.free(c)&&R.spots[n].core===-1)return click(g,'cc.build');
       return false
    }
    const offset={arrowleft:-1,arrowright:1,arrowup:-5,arrowdown:5}[k];
    if(!offset)return false;
    const n=u.n+offset;
    if(n>=0&&n<30&&(Math.abs(offset)===5||Math.floor(n/5)===Math.floor(u.n/5)))select(g,n);
    return true
 }
 function describe(g){
    const c=g.charter,u=g.council,a=u.a;
    if(u.page==='atlas')return Sky.atlas.report(g);
    if(u.page==='zones'){
       const q=Sky.zoning.preview(g),w=q.a.workers;
       return 'Zoning. '+(R.spots[u.zn]?.name||'Build a district')+'. '+C.zones[u.tab].name+'. '+w.filled+' of '+w.homes+' residents at work. '+(q.block||'Issue a permit.')
    }
    if(u.watch){const f=u.watch.frames[u.watch.i];return 'City history. Round '+f.no+'. '+f.title+'. '+f.deck+'. '+f.lots+' districts, '+f.pop+' Dots.'}
    if(u.routes&&!u.page)return Sky.gondola.label(u.routes.i)+'. '+u.routes.stops+'. '+u.routes.advice;
    return (names[u.page]||'Meridian Charter')+'. Round '+c.turn+' of '+c.limit+'. '+R.money(c.cash)+', '+a.grid+' reserve power, '+a.jams+' excess trips, '+c.trust+' trust, '+c.ideas+' ideas. '+R.spots[u.n].name+' selected. '+c.log[0].line
 }
 return {bounds,view,boot,snapshot,open,resync,exit,pane,select,forecast,operation,click,key,describe}
})();
