'use strict';
Sky.game=(()=>{
 const R=Sky.rules,L=Sky.layout,I=Sky.ink,Scene=Sky.scene;
 const {clamp,step,lerp,ease}=L;
 function make(saved=null,wire={}){
    let s;
    try{s=R.load(saved?.run)}catch{}
    s??=R.fresh(R.SEED,2);
    const g={s,wire,tune:Sky.duet?.valid(saved?.tune)?saved.tune:'',clubLook:Sky.club?.safeLook(saved?.clubLook)??0,service:Sky.jobs?.book(saved),settings:Sky.optics?.normal(saved?.settings),overlay:null,notebook:Sky.journal?.state(saved),mute:!!saved?.mute,still:!!saved?.still,
      stats:{wins:Math.max(0,Number(saved?.wins)||0),best:Math.max(0,Number(saved?.best)||0,s.progress)},
      page:s.phase==='choose'?'choose':s.phase==='lost'?'lost':null,inspect:null,from:null,
      now:0,lock:0,site:null,manual:false,hover:null,focus:null,drag:null,held:null,press:null,
      v:null,motion:null,toast:null,pending:null,effects:[],hits:[],l:null};
    g.manual=!!saved?.manual&&R.sites(s).some(p=>p.n===saved.site);
    g.site=R.quote(s,s.deck[0],g.manual?saved.site:null).n;
    Sky.letters?.boot(g,saved);Sky.chamber?.boot(g,saved);return g
 }
 const encode=g=>({...(Sky.chamber?.snapshot(g)||{run:R.save(g.trip?.home||g.s),site:g.site,manual:g.manual}),letters:g.post&&Sky.postbag.load(g.post),...(g.tune?{tune:g.tune}:{}),clubLook:g.clubLook,service:g.service&&Sky.jobs.saved(g),settings:g.settings&&{...g.settings},notebook:g.notebook&&Sky.journal.state(g),mute:g.mute,still:g.still,...g.stats});
 const notify=g=>g.wire.change?.(g);
 const save=g=>g.wire.save?.(encode(g));
 const cue=(g,key)=>{if(!g.mute)g.wire.cue?.(key,g)};
 function note(g,text,kind='info'){g.toast={at:g.now,text,kind}}
 function page(g,name){
   g.cameraTools=false;g.page=name;g.hover=g.focus=g.held=g.drag=g.press=g.spring=null;g.toast=null;
   notify(g)
 }
 function zoomBounds(l){
    return [l.mobile?10:16,Math.min(163,Math.max(l.W/l.H*74,98))]
 }
 function focus(g,duration=.57,plain=false){
   if(!g.l)return;
   let next=g.homeBoard?Sky.chamber.view(g):L.framing(g.l,g.s,g.site,plain);
   if(g.page==='sites')next=Sky.planner.survey(g.l).cam;
   go(g,next,duration)
 }
 function go(g,v,duration){
   if(!g.v||g.still||!duration||g.wire.staticCamera){
     g.v={...v};g.glide=null
   }else{
     const tau=2*Math.PI;
     v={...v,yaw:v.yaw+tau*Math.round((g.v.yaw-v.yaw)/tau)};
     g.glide={at:g.now,a:{...g.v},b:v,duration}
   }
 }
 function clampView(g,v){
   v.x=clamp(v.x,-28,28);v.z=clamp(v.z,-35,35);
   v.span=clamp(v.span,...zoomBounds(g.l));v.pitch=clamp(v.pitch,.381,1.364);
   return v
 }
 function centerSite(g,n,duration=.35,force=false){
   if(!g.l||!g.v||g.page==='sites')return;
   const l=g.l,v=g.glide?.b||g.v,p=R.spots[n];
   if(!p)return;
   const cam=Scene.camera(v,l.W,l.H);
   const [x,y]=cam.proj([p.x,.4,p.z]);
   const radius=Math.min(cam.k*4,l.mapW*.16);
   if(force||x<radius||x>l.mapW-radius||y<l.top+radius||y>l.top+l.mapH-radius){
     const w=lerp(v.x,p.x,.728),z=lerp(v.z,p.z,.728);
     const next={...v,x:w,z,ax:l.ax/l.W,ay:l.ay/l.H};
     const [u,b]=Scene.camera(next,l.W,l.H).proj([p.x,.4,p.z]);
     if(u<radius||u>l.mapW-radius||b<l.top+radius||b>l.top+l.mapH-radius){next.x=p.x;next.z=p.z}
     go(g,next,duration)
   }
 }
 function frame(g,w,h,t){
    g.now=t;
    if(!g.l||g.w!==w||g.h!==h){
      g.l=L.size(w,h);g.w=w;g.h=h;
      if(g.trip){
        g.trip.resized=true;
        g.trip.aerial=g.homeBoard?Sky.chamber.view(g):L.framing(g.l,g.s,g.site,g.trip.cameFrom==='explore'||g.trip.cameFrom==='victory');
        if(g.trip.cameFrom==='explore')g.oldCam=L.framing(g.l,g.s,g.site)
      }
      if(g.page==='sites'||g.page==='explore')g.oldCam=L.framing(g.l,g.s,g.site);
      focus(g,0,g.page==='explore'||g.page==='victory');
      if(!g.page)centerSite(g,g.site,0)
    }
    ready(g);
    if(g.council?.watch&&!g.trip)Sky.chronicle.tick(g);
    if(g.delivery)Sky.letters.tick(g);
    if(g.overlay?.kind==='club')Sky.club.tick(g,t);
   const leaf=g.overlay?.leaf;
    if(leaf&&(g.still||!leaf.held&&t-leaf.at>=leaf.span))g.overlay.leaf=null;
    if(g.overlay?.kind==='pilot'){
       if(g.trip)g.trip.then=t;
       Sky.journal.tick(g,t);
       g.cam=Sky.regatta.camera(g,g.l.W,g.l.H);
       return {n:-98,grow:1,wave:-1}
    }
    if(g.trip){
       if(g.overlay)g.trip.then=t;else{Sky.roam.tick(g,t);Sky.journal?.look(g)}
       g.cam=g.overlay?.kind==='photo'?Sky.lens.camera(g,g.l.W,g.l.H):Sky.roam.camera(g,g.l.W,g.l.H);
       return {n:-98,grow:1,wave:-1}
    }
    g.cam=Scene.camera(g.v,g.l.W,g.l.H);
    const m=g.motion;
    const wave=R.openCity(g.s)&&g.wonAt!=null&&!g.still&&g.now-g.wonAt<2.54?(g.now-g.wonAt)*22:-1;
    const growth=m?.kind==='build'&&!g.still?lerp(m.start||0,1,L.clamp((g.now-m.at-.014)/.674)):1;
    const preview=previewLevel(g);
    return {n:m?.kind==='build'?m.o.n:-98,grow:growth,print:!!m?.print,wave,preview,site:g.site}
 }
 const previewLevel=g=>Sky.planner.preview(g);
 function draw(c,g,w,h,t,background){
   const motion=frame(g,w,h,t);
   const l=g.l;
   if(background&&g.overlay?.kind!=='club'&&(g.page!=='menu'||g.overlay))background(g,g.overlay?.kind==='photo'?Sky.lens.camera(g,w,h):g.overlay?.kind==='pilot'?Sky.regatta.camera(g,w,h):g.trip?Sky.roam.camera(g,w,h):Scene.camera(g.v,w,h),motion);
   if(g.wire.present?.(g,c))return;
   g.hits=[];const o=R.quote(g.s,g.s.deck[0],g.site);
   c.save();c.scale(l.k,l.k);c.lineJoin=c.lineCap='round';
   if(g.overlay)Sky.options.draw(c,g,l);
   else if(g.page==='menu')Sky.title.screen(c,g,l);
    else if(g.trip)Sky.roam.hud(c,g,l);
   else if(g.page==='charter')Sky.council.draw(c,g,l);
   else{
     L.draw(c,g,l,g.cam,o);
     if(g.page)Sky.panels.render(c,g,l,o)
   }
   L.focus(c,g);
   if(g.toast){
     const {text:label,at,kind}=g.toast,f=clamp((g.now-at)/2.137);
     const tx=g.trip||g.page==='explore'||l.mobile||g.homeBoard?l.W/2:l.ax;
     const job=g.trip&&(g.shift?.job||g.shift?.pin)&&!g.trip.map&&!g.trip.room&&!g.trip.ride;
     const y=job?l.mobile?(g.trip.car?368:336):215:g.trip?l.H*.251:g.page==='explore'?l.H-111:l.top+(!g.page?(l.mobile?84:99):39);
     const width=Math.min((l.mobile?l.W:l.mapW)-23,Math.max(196,70+label.length*9.4));
     const x=tx-width/2;
     c.save();c.globalAlpha=clamp((1-f)*7);
     I.raise(c,.283,5,11);I.rect(c,x,y-21,width,42,13,'#081a30f4','#e1f0fe86',1.42);I.flat(c);
     I.icon(c,kind,x+23,y,22,kind==='lock'?'#ffbb8a':I.colors.lime);
     I.text(c,label,tx+13,y,17.7,'#f7fbff','bold','center',width-52);
     c.restore()
   }
   c.restore()
 }
 function ready(g){
   if(g.pending&&g.now>=g.pending.at){
     const p=g.pending.name;g.pending=null;page(g,p);
     cue(g,p==='choose'?'bell':'lost')
   }
   if(g.toast&&g.now-g.toast.at>2.137)g.toast=null;
   if(g.motion&&g.now-g.motion.at>1.46)g.motion=null;
   if(g.spring&&g.now-g.spring.at>.339)g.spring=null;
   if(g.glide){
      const {a,b,at,duration}=g.glide,u=step((g.now-at)/duration);
      for(const k of ['x','z','yaw','pitch','span','ax','ay','y'])g.v[k]=lerp(a[k],b[k],u);
      if(u>=1)g.glide=null
   }
 }
 function start(g,seed,mode){
   g.blueprint=null;g.s=R.fresh(seed,mode);Sky.letters?.reset(g);g.motion=g.pending=g.wonAt=null;g.site=R.quote(g.s).n;g.manual=false;
   g.lock=g.now+.141;
   page(g,null);focus(g,.491);save(g);cue(g,'new');g.wire.warm?.(g)
 }
 function chooseSite(g,n,focus=true){
   if(!R.sites(g.s).some(e=>e.n===n))return;
   g.site=n;g.manual=true;g.toast=null;g.hover=null;
   if(focus)centerSite(g,n,.452);
   if(g.page!=='sites')save(g);
   notify(g);g.wire.warm?.(g)
 }
 function cycle(g,k){
   const choices=R.sites(g.s);
   const i=choices.findIndex(p=>p.n===g.site);
   chooseSite(g,choices[(i+k+choices.length)%choices.length].n)
 }
 function action(g,kind,arg,dx=0,dy=0){
   const s=g.s;
   if(g.pending||g.now<g.lock||(kind==='pick'?g.page!=='choose':!!g.page))return false;
   const old=R.quote(s,s.deck[0],g.site),before=R.openCity(s),cash=s.budget,phase=s.stage;
   const held=kind==='build'&&g.l&&!g.wire.staticCamera;
   const start=held&&!Sky.planner.enabled(g)?step((dx/g.l.cw-.05)/.207):0;
   const print=!!held&&!g.still&&(previewLevel(g)>.54||start>.76);
   if(!R.act(s,kind,kind==='build'?g.site:arg)){
     if(kind==='swap'||kind==='build'){
       note(g,kind==='swap'?'One free swap per phase':old.blocked||'Site unavailable','lock');
       g.bump=g.now;cue(g,'disabled')
     }return false
   }
   g.lock=g.now+(g.still?.058:kind==='pick'?.099:.121);
   g.held=g.press=g.drag=g.focus=g.toast=g.hover=g.spring=null;
    g.motion={kind:kind==='reserve'?'swap':kind,o:old,dx,dy,at:g.now,start,print};
   const won=!before&&R.openCity(s);
   if(kind==='build')g.manual=false;
   const keep=g.manual||kind==='pick';
   g.site=R.quote(s,s.deck[0],keep?g.site:null).n;
   g.stats.best=Math.max(g.stats.best,s.progress);
   if(kind==='pick'){
      page(g,null);note(g,R.perks[arg].title+' active',R.perks[arg].icon);
   }
   if(won){
      g.blueprint=null;g.stats.wins++;g.wonAt=g.now;page(g,'victory');g.lock=g.now+(g.still?.05:.341);
     focus(g,.861,true);cue(g,'win')
   }else if(s.phase!=='play'){
     g.pending={at:g.now+(g.still?.109:.486),name:s.phase==='lost'?'lost':'choose'}
   }else if(kind==='build'){
      if(!before)focus(g,.427);
      centerSite(g,g.site,.427);
      if(s.stage!==phase||old.id===4&&s.levels[4]===1){
        if(old.id===4&&s.levels[4]===1)note(g,'Metro open   /   Ride in Roam','rail');
        else if(s.stage!==phase)note(g,R.stages[s.stage]+'   /   New swap ready','evolve')
      }
   }else if(kind==='pass'){
      centerSite(g,g.site);
      if(!before)note(g,'Passed   +'+R.money(s.budget-cash)+'   /   1 day','wallet')
   }else if(kind==='swap'||kind==='reserve'||kind==='plan'){
      centerSite(g,g.site,.415);
      if(!before)note(g,'Swapped   /   No time spent','swap')
   }
   if(g.post&&(g.post.active>=0||g.post.invite>=0))Sky.letters.afterMove(g,kind,old);
    cue(g,kind==='reserve'?'swap':kind);save(g);notify(g);g.wire.warm?.(g);return true
 }
 function inspect(g,id,from){
   g.from=from;g.inspect=id;page(g,'detail')
 }
 function back(g,accept=false){
   const p=g.page;
   if(p==='choose'||p==='lost'||p==='victory')return;
   if(p==='passes'){page(g,g.passReturn||null);g.passReturn=null;return}
   if(p==='help'&&g.helpReturn){page(g,g.helpReturn);g.helpReturn=null;return}
   if(p==='detail')page(g,['book','explore'].includes(g.from)?g.from:null);
   else if(p==='explore'){
      const prev=g.returnPage||null;
      page(g,prev);go(g,g.oldCam||L.framing(g.l,g.s,g.site),.467)
   }else if(p==='sites'){
      if(!accept){g.site=g.previousSite;g.manual=g.previousManual}
      else save(g);
      page(g,null);go(g,g.oldCam||L.framing(g.l,g.s,g.site),.418);centerSite(g,g.site,.387)
   }else if(p==='confirm')page(g,g.beforeConfirm||null);
   else page(g,null)
 }
 function zoom(g,factor,pos){
   if(!g.v||!g.l)return;
   const v=g.glide?.b||g.v;
   const a=clampView(g,{...v,span:v.span*factor});
   if(pos){
     const diff=Scene.unproject(Scene.camera(v,g.l.W,g.l.H),...pos);
     const b=Scene.unproject(Scene.camera(a,g.l.W,g.l.H),...pos);
     a.x+=diff[0]-b[0];a.z+=diff[1]-b[1]
   }
   go(g,clampView(g,a),pos?.09:.326)
 }
 function perform(g,id){
    if(!id||g.pending||g.now<g.lock)return false;
    const s=g.s;
    if(g.overlay)return Sky.options.click(g,id);
    if(g.trip?.duet&&id!=='audio')return Sky.roam.toggle(g,id);
    if(Sky.planner.handle(g,id))return true;
    if(g.page==='victory'&&/^welcome[0-4]$/.test(id))return Sky.keepsake.visit(g,+id.slice(7));
    if(g.page==='menu'&&Sky.title.handle(g,id))return true;
    if(id==='letters'||id==='storyOpen')return Sky.letters.show(g);
    if(id==='storyBox')return Sky.musicbox.open(g);
    if(id==='storyDock')return Sky.letters.show(g,Sky.letters.near(g));
    if(id==='storyFerry')return Sky.letters.sail(g);
    if(id==='storyDrive')return Sky.letters.drive(g);
    if(id==='storyMeet')return Sky.letters.show(g,Sky.postbag.forHost(g.trip?.meet?.id));
    if(id==='club')return Sky.club.open(g);
    if(['radio','finch','tasks'].includes(id))return Sky.radio.open(g,id==='finch'?1:id==='tasks'?2:0);
    if(id==='settings')return Sky.options.open(g);
    if(id==='vault'||id==='cc.vault')return Sky.vault.open(g);
    if(id==='studio')return Sky.lens.open(g);
    if(id==='notes'&&Sky.journal)return Sky.journal.open(g);
    if(id==='venueGame'&&Sky.journal)return Sky.journal.play(g,Sky.journal.location(g));
    if(g.trip&&id!=='audio')return Sky.roam.toggle(g,id);
    if(id==='passes'&&Sky.visitors){
       g.passReturn=['charter','choose','victory','lost','menu'].includes(g.page)?g.page:null;
       cue(g,'page');page(g,'passes');return true
    }
    if(g.page==='charter'&&id!=='audio')return Sky.chamber.click(g,id);
    if(g.page==='passes'&&id==='walkTown'){
       const scene=g.passReturn;g.passReturn=null;page(g,scene==='menu'?null:scene);
       cue(g,'tap');Sky.roam.enter(g);return true
    }
    if(id==='charter'){Sky.chamber.open(g);return true}
    if(id==='meetDots')return Sky.meet.open(g);
    if(id.startsWith('daypass')&&g.page==='passes')return Sky.visitors.start(g,+id.slice(7));
    if(id==='tour'){
       const sample=R.showcase();if(!sample)return false;
       cue(g,'tap');
       if(g.page==='menu')page(g,null);
       g.s=sample;Sky.roam.enter(g,30);g.trip.home=s;
       Sky.roam.toggle(g,'ride');
       return true
    }
    if(id==='roam'||id==='visitSite'){
       cue(g,'tap');Sky.roam.enter(g,id==='visitSite'?g.inspectedSite:undefined);return true
    }
    if(['pass','build','swap'].includes(id))return action(g,id);
    if(id==='buildNow'||id==='swapNow'){
       page(g,null);return action(g,id==='buildNow'?'build':'swap')
    }
    if(id.startsWith('perkPick'))return action(g,'pick',+id.slice(8));
    if(id!=='audio')cue(g,'tap');
    if(['back','dismiss','ok','backInfo','useSite'].includes(id))back(g,id==='useSite');
    else if(id==='card'||id==='next')inspect(g,s.deck[id==='next'?1:0],id);
    else if(id==='ledger'||id.startsWith('perk'))page(g,'ledger');
    else if(id==='bookMore'||id==='book')page(g,'book');
    else if(id==='menu'||id==='help'){g.front='';g.frontPick=0;g.helpTab=0;g.helpReturn=null;page(g,id)}
    else if(g.page==='help'&&/^guide[012]$/.test(id)){g.helpTab=+id.slice(-1);g.focus=g.hover=null;notify(g)}
    else if(id.startsWith('pickCard')){
       const n=+id.slice(8);
       if(R.openCity(s)){page(g,null);action(g,'plan',n)}
       else inspect(g,n,'book')
    }else if(id==='audio'){
       g.mute=!g.mute;g.wire.mute?.(g.mute);if(!g.mute)cue(g,'tap');save(g)
    }else if(id==='motion'){g.still=!g.still;save(g)}
    else if(id==='continue'){page(g,null);focus(g,.697);centerSite(g,g.site,.693)}
    else if(id==='explore'){
       g.oldCam={...(g.glide?.b||g.v)};g.returnPage=g.page;
       page(g,'explore');focus(g,.636,true)
    }else if(id==='save')g.wire.portrait?.(g);
    else if(id==='sites'||id==='selected'){
       g.previousSite=g.site;g.previousManual=g.manual;
       g.oldCam={...(g.glide?.b||g.v)};page(g,'sites');focus(g,.518)
    }else if(id==='prevSite'||id==='nextSite')cycle(g,id==='nextSite'?1:-1);
    else if(id.startsWith('site'))chooseSite(g,+id.slice(4));
    else if(id==='focus'){focus(g,.512,g.page==='explore');if(!g.page)centerSite(g,g.site,.537)}
    else if(id==='turnL'||id==='turnR'){
       const a={...(g.glide?.b||g.v)};a.yaw+=id==='turnL'?-.524:.524;go(g,a,.477)
    }else if(id==='less'||id==='more')zoom(g,id==='more'?1/1.246:1.246);
    else if(['new','replay','mode','mode0','mode1','mode2'].includes(id)){
       g.nextMode=id==='mode'?(s.mode+1)%3:id.startsWith('mode')?Number(id.slice(-1)):s.mode;
       g.nextSeed=id==='replay'?s.seed:g.nextMode===2&&s.mode!==2?R.SEED:R.shuffleSeed(s.seed,g.nextMode,g.wire.seed?.());
       if(s.history.length&&s.phase!=='lost'){g.beforeConfirm=g.page;page(g,'confirm')}
       else start(g,g.nextSeed,g.nextMode)
    }else if(id==='confirm')start(g,g.nextSeed,g.nextMode);
    else return false;
    return true
 }
 function mapTap(g,x,y){
   const [a,b]=Scene.unproject(g.cam,x,y,.04);
   const site=R.spots.find(p=>Math.abs(a-p.x)<4.976&&Math.abs(b-p.z)<4.976);
   if(!site)return;
   if(g.page!=='explore'&&R.sites(g.s).some(p=>p.n===site.n)){
      chooseSite(g,site.n);cue(g,'tap')
   }else if(g.s.slots[site.n]>=0&&g.page!=='sites'){
      g.inspectedSite=site.n;
      // A completed district shows what it cost when built, including its own site bonus.
      g.receipt=null;
      if(!R.openCity(g.s)&&site.core<0){
         const s=R.fresh(g.s.seed,g.s.mode);
         for(const [op,arg] of g.s.history){
            if(op==='build'&&arg===site.n){g.receipt=R.quote(s,s.deck[0],arg);break}
            R.act(s,op,arg)
         }
      }
      inspect(g,g.s.slots[site.n],g.page==='explore'?'explore':'map');cue(g,'tap')
   }else if(g.page==null)note(g,'Choose a site beside the city','pin')
 }
 function down(g,x,y,rotate=false){
    if(g.press||g.pending||g.now<g.lock)return;
    g.focus=null;
    const q=L.find(g,x,y);let id=q?.id;
    if(!q&&!g.overlay&&[null,'explore','sites'].includes(g.page))id='map';
    if(!id)return;
    if(g.cameraTools&&!['cameraTools','turnL','turnR','less','more','focus','explore'].includes(id))g.cameraTools=false;
    if(q?.disabled){if(id==='build'||id==='swap')perform(g,id);return}
    g.press={id,x,y,at:g.now,v:{...g.v},rotate};g.held=id;
    if(id==='card')g.drag={dx:0,dy:0}
 }
 function move(g,x,y){
   const hit=L.find(g,x,y);g.hover=hit?.id||null;
   const p=g.press;if(!p)return;
   const dx=x-p.x,dy=y-p.y;
   if(p.id==='room.track.seek'&&g.overlay?.page==='jukebox')return Sky.jukebox.scrub(g,x);
   if(g.overlay?.kind==='notes'&&Sky.journal.drag(g,p,dx,dy))return;
   if(p.id==='box.stage')return Sky.musicbox.drag(g,p,dx,dy);
   if(p.id==='shop.view'&&g.overlay?.kind==='garage')return Sky.garage.drag(g,p,dx,dy);
   if(p.id==='lens.view'&&g.overlay?.kind==='photo')return Sky.lens.drag(g,p,dx,dy);
   if(g.drag){
      g.drag.dx=dx;g.drag.rawY=dy;g.drag.dy=clamp(dy*.452,-g.l.ch*.32,g.l.ch*.32)
   }else if((p.id==='map'||p.id.startsWith('site')||p.id==='selected')&&Math.hypot(dx,dy)>6&&g.page!=='sites'){
     p.moved=true;g.glide=null;
     const v={...p.v};if(p.rotate){
        v.yaw+=dx/g.l.W*4.83;v.pitch+=dy/g.l.H*1.378
     }else{
       const cam=Scene.camera(v,g.l.W,g.l.H);
       const u=Scene.unproject(cam,p.x,p.y),w=Scene.unproject(cam,x,y);
       v.x+=u[0]-w[0];v.z+=u[1]-w[1]
     }
     g.v=clampView(g,v)
   }
 }
 function up(g,x,y,cancel=false){
   const p=g.press,d=g.drag;
   g.held=g.press=g.drag=null;
   if(!p)return;
   const dx=x-p.x,dy=y-p.y,dist=Math.hypot(dx,dy);
   if(p.id==='room.track.seek'&&g.overlay?.page==='jukebox')return Sky.jukebox.scrub(g,x,true,cancel);
   if(p.id==='room.floor'&&g.overlay?.kind==='club'){
      if(!cancel)Sky.club.tap(g,x,y);return
   }
   if(g.overlay?.kind==='notes'&&Sky.journal.drag(g,p,dx,dy,true,cancel))return;
   if(d){
      if(!cancel&&Sky.planner.swipeReady(g.l.cw,g.now-p.at,dx,dy)){
         if(action(g,dx<0?'pass':'build',null,dx,d.dy))return
      }else if(!cancel&&dist<9){perform(g,'card');return}
      if(!g.still)g.spring={at:g.now,...d}
   }else if(!cancel&&!p.moved&&dist<20){
      if(p.id==='map'&&!p.rotate)mapTap(g,x,y);
      else if(L.find(g,x,y)?.id===p.id)perform(g,p.id)
   }
 }
 function key(g,key){
    if(g.press||g.pending)return false;
    if(g.overlay)return Sky.options.key(g,key);
    if(g.trip?.duet&&key.toLowerCase()!=='m')return Sky.duet.key(g,key.toLowerCase());
    if(key.toLowerCase()==='v'&&!g.trip&&[null,'explore','menu','victory'].includes(g.page)&&Sky.letters)return perform(g,'letters');
    if(g.page==='menu'){const v=Sky.title.key(g,key.toLowerCase());if(v!==null)return v}
    if(g.trip?.commute&&key.toLowerCase()!=='m')return Sky.commute.key(g,key.toLowerCase());
    if(g.trip?.hedge&&key.toLowerCase()!=='m')return Sky.trail.key(g,key.toLowerCase());
    if(g.council?.watch&&key.toLowerCase()!=='m')return Sky.chronicle.key(g,key.toLowerCase());
    if(key.toLowerCase()==='l'&&(g.trip||g.page!=='charter')&&Sky.radio)return Sky.radio.open(g,0);
    if(!g.trip&&key.toLowerCase()==='u')return Sky.vault.open(g);
    if(key==='F2'||!g.trip&&key.toLowerCase()==='o')return Sky.options.open(g);
    if((g.trip?key.toLowerCase()==='n':key.toLowerCase()==='f')&&Sky.journal)return Sky.journal.open(g);
    if(g.trip&&key.toLowerCase()==='u')return Sky.lens.open(g);
    if(g.trip&&key.toLowerCase()!=='m')return Sky.roam.key(g,key);
    if(g.page==='charter'&&key.toLowerCase()!=='m')return Sky.chamber.key(g,key);
    if(key.toLowerCase()==='j'&&[null,'menu'].includes(g.page))return perform(g,'charter');
    if(g.page==='help'&&/^[123]$/.test(key))return perform(g,'guide'+(+key-1));
    if(g.page==='passes'&&key.toLowerCase()==='r')return perform(g,'walkTown');
    if(g.page==='passes'&&/^[1234]$/.test(key))return perform(g,'daypass'+(+key-1));
    if(key.toLowerCase()==='t'&&[null,'menu'].includes(g.page))return perform(g,'passes');
    if(key.toLowerCase()==='y'&&[null,'menu'].includes(g.page)){perform(g,'tour');return true}
    if(key.toLowerCase()==='g'&&[null,'explore','victory','lost'].includes(g.page))return perform(g,'meetDots');
    if(key.toLowerCase()==='r'&&[null,'explore','victory','lost'].includes(g.page)){perform(g,'roam');return true}
    if(!g.page&&g.cameraTools&&key==='Escape')return perform(g,'cameraTools');
    if(key==='Escape'){if(g.page)back(g);else perform(g,'menu');return true}
    const k=key.toLowerCase();
    if(k==='m'){perform(g,'audio');return true}
    if(g.page==='victory'){
       if(/^[1-5]$/.test(k))return perform(g,'welcome'+(+k-1));
       if(k==='k')return perform(g,'save');
       if(k==='enter'&&!g.focus)return perform(g,'continue')
    }
    if(g.page==='choose'&&/^[123]$/.test(k)){perform(g,'perkPick'+g.s.choices[+k-1]);return true}
    if(g.page==='delivery'&&!g.focus&&['enter',' ','k'].includes(k))return perform(g,'acceptPlan');
    if(g.page==='sites'){
       const id={1:'offer0',2:'offer1',arrowleft:'prevSite',arrowright:'nextSite',enter:'useSite'}[k];
       if(id){perform(g,id);return true}
    }
    if(g.page&&g.page!=='explore')return false;
    if(g.page==='explore'&&(k==='arrowleft'||k==='arrowright')){
       perform(g,k==='arrowleft'?'turnL':'turnR');return true
    }
    const common={q:'turnL',e:'turnR','+':'more','=':'more','-':'less','0':'focus',c:g.page?'back':'explore'};
    const id=common[k]||(!g.page&&{arrowleft:'pass',arrowright:'build',s:'swap',x:'blueprint',k:'followLetter',i:'card',b:'book',h:'help','?':'help',p:'sites'}[k]);
    if(!id)return false;perform(g,id);return true
 }
 const focusSite=g=>centerSite(g,g.site,0);
 return {make,encode,save,cue,note,page,focus,focusSite,go,clampView,frame,draw,ready,start,previewLevel,chooseSite,action,inspect,back,zoom,perform,down,move,up,key}
})();
