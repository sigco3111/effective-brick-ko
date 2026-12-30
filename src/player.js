'use strict';
(async()=>{
 const {game:G,layout:L,scene:S,rules:R}=Sky;
 const root=document.querySelector('main'),main=document.querySelector('#hud'),loading=document.querySelector('#boot');
 const status=document.querySelector('#announcement'),buttons=document.querySelector('#actions');
 const instruments=document.querySelector('#instruments'),marker=document.querySelector('#marker'),heads=document.querySelector('#perf');
 const aim=document.querySelector('#aim'),question=document.querySelector('#question');
 const platform={alpha:true};
 // Retain the original storage key so a returning player keeps their city.
 const ctx=main.getContext('2d',platform),dial=Sky.performance.instruments(instruments,marker),music=Sky.audio.instrument(),key='cityshift.meridian.v1';
 Sky.canvas=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v};
 let map=document.querySelector('#map'),gpu=null,bg=null;
 const pace=Sky.performance.pacer(),due=Sky.performance.cadence();
 let screenW=0,screenH=0,ratio=1,dirty=true,alive=false,started=0,hide=document.hidden;
 let state=null,storage=true;
 try{state=JSON.parse(localStorage.getItem(key))}catch{storage=false}
 if(state&&state.format==null&&!state.manual&&state.run?.mode===0&&state.run.seed===R.SEED&&state.run.history?.length===0){
    state.run={seed:R.SEED,mode:2,history:[]}
 }
 // New visitors see Scout. Existing profiles, imported games and
 // authored camera paths retain their chosen point of view.
 if(!state)state={settings:{follow:1},still:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
 const g=G.make(state,{
    change:()=>{dirty=true},save:v=>{try{localStorage.setItem(key,JSON.stringify({...v,format:2}));storage=true}catch{storage=false}},
    mute:m=>music.mute(m),cue:k=>music.cue(k),record:(op,v)=>music.record(op,v),ask:requestArt,warm,portrait:exportCity,present:Sky.performance.presenter(dial,pace)
 });
 let painter=null,busy=0,next=0;const tasks=new Map(),art=new Map();
 if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&OffscreenCanvas.prototype.transferToImageBitmap){
    try{
      const src=document.querySelector('#engine').textContent+'\n'+document.querySelector('#jobs').textContent;
      const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      painter=new Worker(url);URL.revokeObjectURL(url);
      painter.onerror=()=>{
         painter?.terminate();painter=null;busy=0;
         for(let [id,item] of tasks)item.resolve(null);tasks.clear();dirty=true
      };
      painter.onmessage=({data:{id,z,image,fx,mesh,error}})=>{
        const task=tasks.get(id);tasks.delete(id);busy=0;
        if(task){
           const q=task.q;
           if(error)task.resolve(null);
           else if(mesh)task.resolve(mesh);
           else task.resolve({canvas:image,z,fx,camera:q.type?null:S.camera(q.v,q.w,q.h)})
        }else image?.close?.();
        if(!mesh)dirty=true;send()
      }
    }catch{painter=null}
 }
 function send(){
    if(!painter||busy||!tasks.size)return;
    let entry;for(const a of tasks.values())if(!entry||a.priority<entry.priority)entry=a;
    busy=entry.id;painter.postMessage({id:entry.id,q:entry.q})
 }
 function task(q,priority){
    if(!painter)return Promise.resolve(null);
    return new Promise(resolve=>{const id=++next;tasks.set(id,{id,q,priority,resolve});send()})
 }
 function requestArt(q,priority=1){
    const id=q.id;
    if(Sky.print.cache.has(id))return Promise.resolve();
    if(art.has(id))return art.get(id);
    const job=task(q,priority).then(result=>{
       const img=result?.canvas||S.render(q).canvas;
       Sky.print.store(id,img);art.delete(id);dirty=true
    });
    art.set(id,job);return job
 }
 function prepare(id,priority=1){return requestArt({type:'print',id,w:684,h:480},priority)}
 const sketches=new Set();
 g.wire.sketch=(id,priority=6)=>{
    if(!painter||sketches.has(id)||Sky.pencil.has(id))return;
    sketches.add(id);
    task({type:'sketch',id},priority).then(r=>{
        if(r?.canvas)Sky.pencil.put(id,r.canvas);dirty=true;sketches.delete(id)
    })
 };
 let pendingPlates=null;
 g.wire.inking=()=>!!pendingPlates;
 g.wire.plates=()=>{
    if(!painter||Sky.surveyor.ready())return;
    if(!pendingPlates)pendingPlates=task({type:'plates'},0).then(r=>{
       if(r?.canvas)Sky.surveyor.put(r.canvas);
       pendingPlates=null;dirty=true
    });
    return pendingPlates
 };
 const pendingOutfits=new Map();
 function tailor(id,level,priority=3){
    if(!painter||!gpu||Sky.dotModel.has(id,level))return false;
    const key=id*4+level;
    if(pendingOutfits.has(key))return true;
    const request=task({type:'outfit',id,level},priority).then(mesh=>{
       if(mesh)Sky.dotModel.store(id,level,mesh);
       pendingOutfits.delete(key);
       if(g.trip)dirty=true
    });
    pendingOutfits.set(key,request);
    return true
 }
 function warm(){
    prepare(g.s.deck[0],0);
    if(painter){
       prepare(g.s.deck[1],1);if(g.s.deck.length>=3)prepare(g.s.deck[2],2);
       // Prioritise the current host and card, then cache the two street
       // detail levels. The high-detail groom is only needed for portraits.
       const n=Sky.meet.address(g);
       tailor(g.s.slots[n],3,1);tailor(g.s.deck[0],3,2)
    }
 }
 let previous=null,request='',waiting='',mem={},workerFrame=null;
 let walkImage=null,walkJob=null,walkKey='',walkMemo={};
 function walkQuery(g,w,h,t,fast=false){
    const cam=g.overlay?.kind==='photo'?Sky.lens.camera(g,w,h):g.overlay?.kind==='pilot'?Sky.regatta.camera(g,w,h):Sky.roam.camera(g,w,h);
   return {type:'walk',s:R.clone(g.s),craft:cam.craft,finch:cam.finch,directions:cam.directions,gates:cam.gates,garland:cam.garland,pier:cam.pier,mates:cam.mates,pilot:cam.pilot,avatar:cam.avatar,journey:cam.journey,cabin:cam.cabin,festival:cam.festival,air:cam.air,hedge:cam.hedge,lyre:cam.lyre,chimes:cam.chimes,w,h,eye:cam.eye,yaw:cam.yaw,pitch:cam.pitch,light:cam.light,zoom:cam.scale,rail:cam.rail,tram:cam.tram,vehicle:cam.vehicle,room:cam.room,social:cam.social,t,fast}
 }
 function renderWalk(q){
   return Sky.street.render(q.s,Object.assign(Sky.street.camera(q.w,q.h,q.eye,q.yaw,q.pitch,q.light,q.zoom,q.rail,q.vehicle,q.room,q.social),{craft:q.craft,finch:q.finch,directions:q.directions,gates:q.gates,garland:q.garland,pier:q.pier,mates:q.mates,pilot:q.pilot,avatar:q.avatar,journey:q.journey,cabin:q.cabin,festival:q.festival,tram:q.tram,air:q.air,hedge:q.hedge,lyre:q.lyre,chimes:q.chimes}),q.t,walkMemo,q.fast)
 }
 function streetSoftware(g,t){
   const fast=!!g.overlay?.running||Sky.roam.moving(g);
   const scale=Math.min(map.width/screenW,Math.sqrt((fast?147000:563000)/(screenW*screenH)));
   const q=walkQuery(g,Math.max(32,Math.round(screenW*scale)),Math.max(32,Math.round(screenH*scale)),t,fast);
   const key=S.key(g.s)+'!'+[q.w,q.h,...q.eye,q.yaw,q.pitch,q.light,q.zoom,q.room?.key,q.room?.active,q.room?.duet,q.room?.high,q.room?.low,q.rail,q.cabin?.outside,q.cabin?.since.map(t=>Math.min(12,Math.round(t*16))),q.mates?.[0]?.id,q.air?.clear,q.hedge,q.lyre?.id,q.chimes?.age?.map(a=>a>3.2?0:Math.floor(a*24)),q.craft?.kind,q.craft?.inside,q.craft?.color,q.gates?.path[0]?.i,q.finch?.x,q.directions?.[0],q.garland,q.pier?.reel,q.pier?.at,q.avatar?.wave,q.avatar?.phase,!!q.avatar?.bike,q.vehicle?.kit?.model,q.vehicle?.kit?.trim,q.vehicle?.color,q.journey?.time,Math.floor(t*5)].join('/');
   if(!walkJob&&walkKey!==key){
      if(painter){
         walkJob=task(q,-1).then(v=>{
            if(bg&&(g.trip||g.overlay?.kind==='pilot')){
              walkImage?.close?.();walkImage=v?.canvas||renderWalk(q);walkKey=key;dirty=true
            }else v?.canvas.close?.();
            walkJob=null
         })
      }else{walkImage=renderWalk(q);walkKey=key}
   }
   if(walkImage)bg.drawImage(walkImage,0,0,map.width,map.height);
   else{bg.fillStyle='#112741';bg.fillRect(0,0,map.width,map.height)}
   workerFrame=null
 }
 function soft(){
    if(bg)return;
    const fresh=Sky.canvas(map.width,map.height);
    fresh.id='map';fresh.setAttribute('aria-hidden','true');
    map.replaceWith(fresh);map=fresh;gpu=null;bg=map.getContext('2d',{alpha:false});
    g.wire.staticCamera=true;Sky.dotModel.request=null;dirty=true
 }
 // Laptops and phones can evict GPU state on suspend. Keep the same
 // controller and input surface alive in software while the driver returns.
 function watchContext(accelerated){
    let generation=0;
    accelerated.addEventListener('webglcontextlost',e=>{
       e.preventDefault();generation++;
       if(map===accelerated)soft()
    });
    accelerated.addEventListener('webglcontextrestored',async()=>{
       if(!bg)return;
       const turn=++generation;
       let next=null;
       try{
          next=await Sky.gpu.ready(accelerated);
          if(!next||turn!==generation||next.gl.isContextLost()||!bg)return;
          next.configure(g.settings);
          next.setQuality(pace.level)
       }catch{return}
       promote(accelerated,next);
       warm()
    })
 }
 const fonts=Promise.all(['BrickLocal','BrickExpress','BrickTerminal'].map(f=>document.fonts.load('24px '+f).catch(()=>null)));
 // A fresh title is fully two-dimensional. Show it as soon as the type is
 // ready. If someone starts before the GPU finishes, software draws the
 // first view and promotes the same city when the driver is ready.
 const landing=!g.page&&!g.homeBoard&&(!location.hash&&!g.s.history.length||location.hash==='#title'||location.hash==='#menu');
 const first=painter||!landing?prepare(g.s.deck[0],0):Promise.resolve();
 const earlyMap=map;
 function promote(target,next){
    previous?.img?.canvas?.close?.();walkImage?.close?.();
    previous=walkImage=workerFrame=null;request=walkKey='';walkMemo={};mem={};
    if(map!==target)map.replaceWith(target);
    map=target;bg=null;gpu=next;g.wire.staticCamera=false;Sky.dotModel.request=tailor;
    if(alive){
       // Swap and paint in the same task. Otherwise the compositor may
       // briefly show the empty target under the HUD on a late GPU start.
       pace.reset();worldSize();g.wire.present.reset();dirty=true;
       if(!hide&&(g.page!=='menu'||g.overlay))paint()
    }
 }
 async function graphics(){
    let next=null;
    try{
       next=await Sky.gpu.ready(earlyMap);
       if(!next||next.gl.isContextLost())return soft();
       next.configure(g.settings);next.setQuality(pace.level)
    }catch{return soft()}
    watchContext(earlyMap);promote(earlyMap,next)
 }
 if(!landing)await graphics();
 g.wire.settings=s=>{
    gpu?.configure(s);music.configure?.(s);
    if(!s.adaptive){pace.level=2;pace.constrained=false}
    if(gpu)gpu.setQuality(pace.level);
    pace.reset();worldSize();dirty=true
 };
 g.wire.status=()=>({gpu:!!gpu,meter:pace.stats,level:pace.level,size:map.width+' × '+map.height});
 g.wire.meter=on=>{pace.stats=on;heads.hidden=!on;pace.nextReadout=0;dirty=true};
 music.configure?.(g.settings);
 function paintSoftware(q,stamp){
    if(waiting||request===stamp&&previous)return;
    if(!painter){
       const img=S.render(q);previous={img,q,stamp};request=stamp;dirty=true;return
    }
    waiting=stamp;
    task(q,q.fast?0:1).then(raw=>{
       if(!bg){raw?.canvas?.close?.();waiting='';return}
       const old=previous;
       previous={img:raw||S.render(q),q,stamp};old?.img.canvas.close?.();
       waiting='';request=stamp;dirty=true
    })
 }
 const sceneTime=g=>g.overlay?.kind==='photo'?g.overlay.when:g.still&&!g.trip?.wheel&&!g.trip?.room&&!g.trip?.ride&&!g.trip?.car?0:g.now;
 function background(g,cam,motion){
    const t=sceneTime(g),s=g.s;
    if(gpu){
      if(gpu.paint(s,cam,t,motion)){g.effects=S.blocks(s).fx;return}
      soft()
    }
    if(!bg)soft();
    if(g.trip||g.overlay?.kind==='pilot'){streetSoftware(g,t);return}
    if(walkImage){walkImage.close?.();walkImage=null;walkKey=''}
    const fast=!!g.press||!!pinch||!!g.glide,scale=Math.min(map.width/screenW,Math.sqrt((fast?274000:1300000)/(screenW*screenH)));
    const project=motion.preview>.018?motion.site:-99;
    const v={...g.v},q={s:R.clone(s),v,w:Math.round(screenW*scale),h:Math.round(screenH*scale),fast,project};
    const stamp=S.key(s)+' '+[project,project<0?0:s.deck[0],q.w,q.h,v.yaw,v.pitch,v.x,v.z,v.span,v.ax,v.ay].map(n=>n.toFixed(3)).join('/');
    if(!previous){
       const first={...q,w:Math.max(240,Math.round(q.w*.61)),h:Math.max(180,Math.round(q.h*.61)),fast:true};
       previous={img:S.render(first),q:first,stamp:'boot'}
    }
    paintSoftware(q,stamp);
    const img=previous.img;
    if(workerFrame!==img||!g.still){
       S.draw(bg,previous.q.s,img,map.width,map.height,t,mem,previous.q.project);workerFrame=img
    }
    g.effects=img.fx;
    if(previous.stamp!==stamp&&waiting){
       g.cam=S.camera(previous.q.v,g.l.W,g.l.H)
    }
 }
 // The only text field is a real, labelled input so dictation, keyboard
 // selection and composition work without stealing the driving controls.
 let radioSession=null,questionBox='';
 if(question){
    g.wire.question=()=>{const q=question.value;question.value='';return q};
    g.wire.listen=()=>{if(!question.hidden)question.focus({preventScroll:true})};
    question.addEventListener('keydown',e=>{
       e.stopPropagation();
       if(e.isComposing||e.repeat)return;
       if(e.key==='Enter'){e.preventDefault();stamp();Sky.radio.submit(g);question.blur();dirty=true;paint()}
       else if(e.key==='Escape'){e.preventDefault();question.blur();if(g.overlay?.kind==='radio')Sky.options.close(g);dirty=true;paint()}
    });
    question.addEventListener('keyup',e=>e.stopPropagation())
 }
 function textField(){
    if(!question)return;
    const a=g.overlay?.kind==='radio'?g.overlay:null,o=a?.input;
    if(!o){
       if(!question.hidden){question.blur();question.hidden=true}
       if(!a){question.value='';radioSession=null}
       questionBox='';return
    }
    if(a!==radioSession){radioSession=a;question.value=''}
    const k=g.l.k,stamp=[o.x,o.y,o.w,o.h,k].join();
    if(questionBox!==stamp){
       questionBox=stamp;
       question.style.left=(o.x*k)+'px';question.style.top=(o.y*k)+'px';
       question.style.width=(o.w*k)+'px';question.style.height=(o.h*k)+'px';
       question.style.fontSize=Math.max(16,k*(g.l.mobile?17.8:21.7))+'px'
    }
    question.hidden=false
 }
 let announcing='',access='',lastHover,lastHits;
 function a11y(){
    if(g.hits===lastHits)return;
    lastHits=g.hits;
    const s=g.s,o=R.quote(s,s.deck[0],g.site),site=R.spots[o.n];
    const progress=R.discovery(s)?'Day '+(s.time+1)+'. '+s.progress+' of 100 progress.':R.count(s.days,'day')+' left. '+s.progress+' of '+R.goal(s)+' progress.';
    const description=R.openCity(s)?'Post-singularity utopia. Build for free with no deadline.':R.stages[s.stage]+'. '+R.money(s.budget)+', earning '+R.money(R.income(s))+' per day. '+progress;
    const card=s.phase==='lost'?' Deadline missed.':s.phase==='choose'?' Choose a bonus.':' '+o.c.name+'. '+(R.openCity(s)?'Free.':R.money(o.cost)+', '+R.count(o.days,'day')+', '+o.points+' progress. '+o.c.effect)+' Site '+site?.name+'. '+(o.blocked||'');
    const label=(g.overlay?(g.overlay.kind==='settings'?'Graphics and sound. Changes apply immediately.':g.overlay.kind==='photo'||g.overlay.kind==='vault'||g.overlay.kind==='garage'||g.overlay.kind==='radio'||g.overlay.kind==='club'||(g.overlay.kind==='letters'||g.overlay.kind==='musicbox')?g.overlay.label:'Field notes. '+(g.overlay.label||'')):g.trip?Sky.roam.description(g):g.homeBoard?Sky.chamber.describe(g):g.page==='menu'?'Effective Brick. Meridian Bay. '+(g.front==='new'?'Choose a game mode.':'Build a city or roam the bay.'):description+card)+(g.toast?' '+g.toast.text:'');
    if(announcing!==label){status.textContent=label;announcing=label}
    const live=g.pending?[]:g.hits.filter(q=>!q.aliasOf&&!['sheet','dismiss','stick'].includes(q.id));
    const signature=g.page+' '+live.map(h=>h.id+' '+h.label+h.disabled+(h.pressed??'')).join('/');
    if(signature===access)return;
    access=signature;
    const prev=document.activeElement?.dataset?.key;
    const frag=document.createDocumentFragment();
    for(let item of live){
      const b=document.createElement('button');
      b.textContent=item.label;b.dataset.key=item.id;b.disabled=!!item.disabled;b.type='button';
      if(typeof item.pressed==='boolean')b.setAttribute('aria-pressed',String(item.pressed));
      b.onfocus=()=>{g.focus=item.id;dirty=true};b.onblur=()=>{if(g.focus===item.id)g.focus=null;dirty=true};
      b.onclick=()=>{if(g.hits.find(a=>a.id===item.id&&!a.disabled)){stamp();G.perform(g,item.id);dirty=true;paint()}};
      frag.appendChild(b)
    }
    buttons.replaceChildren(frag);
    if(prev){
       const a=[...buttons.children].find(e=>e.dataset.key===prev&&!e.disabled);
       (a||buttons.querySelector('button:enabled'))?.focus({preventScroll:true})
    }
 }
 function stamp(){g.now=(performance.now()-started)/1000;return g.now}
 function paint(){
    if(!alive)return;
    dirty=false;
    G.draw(ctx,g,screenW,screenH,stamp(),background);textField();a11y();
    if(pace.stats)Sky.performance.meter(heads,pace,gpu,screenW,screenH,map);
    const pointer=g.drag||g.press?.moved||g.trip?.lens?'grabbing':g.hover==='card'||!g.hover&&(!g.page||g.page==='explore'||g.trip&&!g.trip.guide&&!g.trip.map)?'grab':g.hover&&g.hover!=='sheet'?'pointer':'default';
    if(pointer!==lastHover)main.style.cursor=lastHover=pointer
 }
 function frame(time){
    if(!hide){
       const pilot=g.overlay?.kind==='pilot',spin=g.overlay?.game?.spin;
       const turning=!g.still&&(!!g.overlay?.leaf||!!spin&&(time-started)*.001-spin.at<.265);
       if(g.still&&g.overlay?.kind==='club'&&g.overlay.page==='jukebox'){
          const rec=music.record(),stamp=rec.state+Math.floor(rec.pos*4);
          if(stamp!==g.overlay.recordTime){g.overlay.recordTime=stamp;dirty=true}
       }
       const expiring=g.still&&g.trip&&!g.overlay&&(g.now-g.trip.stampAt<2.9||g.trip.hint&&g.now-g.trip.first<13.03);
       const active=!!(g.overlay?.capture&&!g.still&&g.now-g.overlay.capture.at<.293||turning||g.drag||g.glide||g.press||g.motion||g.pending||g.delivery&&!g.overlay||pinch||(!g.overlay&&Sky.roam.moving(g))||g.overlay?.running||g.council?.watch?.play);
       const transition=g.page==='victory'&&g.now-g.wonAt<2.66;
       const paused=g.overlay?!g.overlay.peek:g.trip?(g.trip.map||g.trip.guide):g.page&&!['explore','victory','sites','charter'].includes(g.page)||g.council?.page;
       const hz=g.overlay?.kind==='musicbox'?active?30:12:g.overlay?.kind==='club'?active?Math.min(60,Sky.performance.rates[g.settings.rate]):24:active?Sky.performance.rates[g.settings.rate]:g.page==='menu'&&!g.overlay?24:paused?10:gpu?(g.trip?30:24):15;
       if(due(time,hz,dirty&&!active)){
          if(dirty||active||expiring||!g.still&&g.overlay?.kind!=='photo'||g.toast||transition||pace.stats){
             const phase=pilot?'pilot':g.trip?(g.trip.room?.key|| (g.trip.car?'car':g.trip.ride?'rail':g.trip.wheel?'wheel':'street')):'map'+g.s.history.length;
             if(pace.sample(time,active&&g.settings.adaptive&&(!g.overlay||pilot),phase,hz)&&gpu){gpu.setQuality(pace.level);worldSize()}
             paint()
          }
       }
       music.tick(!g.mute,g.overlay?.kind==='pilot'?(g.overlay.running?.564:null):g.trip?.car&&!g.trip.map&&!g.trip.guide&&!g.trip.meet?Math.min(1,Math.abs(g.trip.car.speed)/4.72):null,g.s.stage,!!g.trip?.room,g)
    }
    requestAnimationFrame(frame)
 }
 // The local photo roll holds six tiny JPEG contact prints. Full-resolution
 // photographs only become files when the player explicitly saves a PNG.
 const printsKey=key+'.contact.v1.';
 g.wire.album=(prints,refresh)=>{
    for(let i=0;i<6;i++){
       let data;
       try{data=localStorage.getItem(printsKey+i)}catch{return}
       if(!data||data.length>318000||!data.startsWith('data:image/jpeg;base64,'))continue;
       const img=new Image();
       img.onload=()=>{if(!prints[i]&&img.width<=560&&img.height<=420){prints[i]=img;refresh()}};
       img.src=data
    }
 };
 g.wire.remember=(slot,canvas)=>{
    try{
       const jpg=canvas.toDataURL('image/jpeg',.859);
       if(!jpg.startsWith('data:image/jpeg;base64,')||jpg.length>318000)return false;
       localStorage.setItem(printsKey+slot,jpg);return true
    }catch{return false}
 };
 function writeFile(b,file){
    if(!b)throw Error('Empty export');
    const link=document.createElement('a'),url=URL.createObjectURL(b);
    link.href=url;link.download=file;document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000)
 };
 g.wire.download=async(canvas,file)=>{
    writeFile(await new Promise(resolve=>canvas.toBlob(resolve,'image/png')),file)
 };
 // The player can keep the original PNG even if the host browser ignores
 // a download attribute. Native image menus are available outside the HUD.
 const proof=document.querySelector('#proof');
 if(proof&&typeof proof.showModal==='function'){
    const photo=proof.querySelector('img'),link=proof.querySelector('a');
    let active='';
    proof.addEventListener('keydown',e=>{e.stopPropagation();if(e.key.toLowerCase()==='k'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();link.click()}});
    proof.addEventListener('keyup',e=>e.stopPropagation());
    proof.addEventListener('close',()=>{
       const url=active;active='';
       link.removeAttribute('href');photo.removeAttribute('src');
       if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);
       dirty=true
    });
    proof.querySelector('button').onclick=()=>proof.close();
    g.wire.previewSheet=async(canvas,file,album='')=>{
       const from=g.overlay;
       const content=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
       if(!content)throw Error('Empty postcard sheet');
       if(g.overlay!==from||(album?from?.page!=='jukebox':from?.screen!=='cards')||proof.open)return;
       active=URL.createObjectURL(content);
       proof.querySelector('#proof-tip').textContent=canvas.width+' × '+canvas.height+' PNG. You can also hold or right-click the picture to save it.';
       proof.setAttribute('aria-label',album?'Record sleeve':'Postcards from Meridian Bay');
       photo.alt=album||'Your postcards from Meridian Bay. '+g.post.order.map(k=>Sky.postbag.choice(k).place).join(', ')+'.';
       photo.src=active;link.href=active;link.download=file;
       proof.showModal()
    }
 }
 g.wire.file=(name,data,type)=>writeFile(new Blob([data],{type}),name);
 g.wire.saved=()=>storage;
 // Keep a single recovery point, even if the browser temporarily denies storage.
 const lastKey=key+'.before-transfer';
 let recovery=null;
 g.wire.backup=v=>{
    if(v===undefined){
       if(recovery!=null)return recovery;
       try{return localStorage.getItem(lastKey)}catch{return null}
    }
    recovery=v;
    try{localStorage.setItem(lastKey,v)}catch{
       // If persistence is unavailable, this copy remains valid until reload.
       try{localStorage.removeItem(lastKey)}catch{}
    }
    return true
 };
 g.wire.copy=async address=>{
    try{await navigator.clipboard.writeText(address);return true}catch{return false}
 };
 g.wire.pick=(limit,done)=>{
    const picker=document.createElement('input');
    picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
    document.body.appendChild(picker);
    picker.oncancel=()=>picker.remove();
    picker.onchange=async()=>{
       const file=picker.files?.[0];
       picker.remove();
       if(!file)return;
       if(file.size>limit||!file.size)return done(null);
       let raw=null;
       try{raw=await file.text()}catch{}
       done(raw)
    };
    try{picker.click()}catch{picker.remove();done(null)}
 };
 g.wire.captureMap=async(s,v,w,h,t)=>{
    const canvas=Sky.canvas(w,h),cam=S.camera(v,w,h);pace.reset();
    if(gpu?.photo(s,cam,t,canvas))return canvas;
    const q={s:R.clone(s),v,w,h},img=await task(q,-3)||S.render(q);
    S.draw(canvas.getContext('2d'),s,img,w,h,t,{});img.canvas.close?.();
    return canvas
 };
 g.wire.capture=async(s,cam,t)=>{
    const {w,h,eye,yaw,pitch,light,scale,rail,vehicle,room,social,tram}=cam;
    const canvas=Sky.canvas(w,h);pace.reset();
    if(gpu?.photo(s,cam,t,canvas))return canvas;
    const q={type:'walk',s:R.clone(s),w,h,eye,yaw,pitch,light,zoom:scale,rail,tram,vehicle,room,social,t,fast:false,
       craft:cam.craft,finch:cam.finch,directions:cam.directions,gates:cam.gates,garland:cam.garland,pier:cam.pier,mates:cam.mates,pilot:cam.pilot,avatar:cam.avatar,journey:cam.journey,cabin:cam.cabin,festival:cam.festival,air:cam.air,hedge:cam.hedge,lyre:cam.lyre,chimes:cam.chimes};
    const result=await task(q,-4);
    if(!result)return renderWalk(q);
    canvas.getContext('2d').drawImage(result.canvas,0,0);
    result.canvas.close?.();return canvas
 };
 // The presentation-sized export uses the same meshes and camera as the live map.
 async function exportCity(){
   if(g.saving)return;g.saving=true;pace.reset();
   try{
     const m=g.trip?.meet,onFoot=!!g.trip,print=g.page==='victory'&&g.s.win;
     const shotName=m?Sky.dotModel.cast[m.id].name+' at '+Sky.roam.mapName(g.s,m.n):g.trip?.room?Sky.places.name(g.trip.room.id):g.trip?.wheel?'Bayfront Wheel':onFoot?Sky.roam.mapName(g.s,Sky.roam.locate(g.trip)):'Meridian Bay';
     G.note(g,onFoot?'Taking a photograph…':'Rendering your city view…','camera');dirty=true;
     const w=1920,h=1080,s=R.clone(g.s),v={...g.v,ax:.5,ay:.5},t=g.now;
     v.span=Math.max(v.span,v.span/g.l.W*g.l.H*w/h);
     const canvas=Sky.canvas(w,h),c=canvas.getContext('2d'),cam=onFoot?Sky.roam.camera(g,w,h):S.camera(v,w,h);
     c.lineJoin=c.lineCap='round';
     if(onFoot)delete cam.directions;
     if(!gpu?.photo(s,cam,sceneTime(g),canvas)){
        const q=onFoot?walkQuery(g,w,h,sceneTime(g)):{s,v,w,h};
        if(onFoot)delete q.directions;
        const img=await task(q,-3)||(onFoot?{canvas:renderWalk(q)}:S.render(q));
        if(onFoot)c.drawImage(img.canvas,0,0);else S.draw(c,s,img,w,h,t,{});
        img.canvas.close?.()
     }
     if(print)Sky.keepsake.poster(c,s,w,h);
     else{
     c.fillStyle=Sky.ink.grad(c,0,0,0,h,[[0,'#03132591'],[.21,'#0e142300'],[.767,'#0e142300'],[1,'#061627ae']]);c.fillRect(0,0,w,h);
     Sky.ink.logo(c,48,65,1.37);
     Sky.ink.text(c,shotName,45,h-71,54,'#fff','italic','left',683,-1.789);
     Sky.ink.text(c,(R.openCity(s)?'Post-singularity utopia':R.stages[s.stage])+'    /    '+(4+R.uses(s))+' districts',w-48,h-62,27,'#fff','bold','right');
     }
     await g.wire.download(canvas,'Effective-Brick-'+(print?'Utopia-':'')+shotName.replaceAll(' ','-')+'-'+s.seed+'.png');G.note(g,'City view ready','check')
   }catch{G.note(g,'Unable to save this view.','info')}
   g.saving=false;dirty=true
 }
 const pointers=new Map();let pinch=null;
 // A stationary pointer asks one question of the visible geometry. Dragging,
 // walking or driving never spends time on pointer ray tests.
 let aimTimer=null;
 function clearAim(){
    if(aimTimer!=null){clearTimeout(aimTimer);aimTimer=null}
    if(!aim.hidden){aim.hidden=true;main.removeAttribute('data-action')}
 }
 function pointAt(x,y){
    clearAim();
    const r=g.trip;
    if(!r||r.duet||r.commute||r.hedge||r.meet||r.ride&&!r.ride.tower&&!Sky.carriage.inside(r.ride)||r.car||r.craft||r.wheel||r.map||r.guide||r.keys.size||r.touch.size||g.hover)return;
    const room=r.room;
    aimTimer=setTimeout(()=>{
       if(g.trip!==r||r.room!==room||r.map||r.guide||r.keys.size||r.touch.size||g.hover||hide)return;
       const hit=Sky.places.target(g,x,y);
       if(!hit)return;
       aim.textContent=hit.title;aim.hidden=false;
       const w=aim.offsetWidth,h=aim.offsetHeight,u=x*g.l.k,v=y*g.l.k;
       aim.style.left=L.clamp(u+16,8,screenW-w-8)+'px';
       aim.style.top=L.clamp(v+27+h>screenH?v-13-h:v+21,8,screenH-h-8)+'px';
       main.setAttribute('data-action','');
       aimTimer=setTimeout(clearAim,2900)
    },142)
 }
 function worldSize(){
    const scale=[.65,.85,1,1.25][g.settings.scale],cap=g.settings.adaptive?pace.pixels()*(g.settings.scale===3?1.39:1):4200000;
    const worldRatio=Math.min(ratio*(gpu?scale:1),Math.sqrt((gpu?cap:1390000)/(screenW*screenH)));
    const w=Math.max(1,Math.round(screenW*worldRatio)),h=Math.max(1,Math.round(screenH*worldRatio));
    if(w!==map.width)map.width=w;
    if(h!==map.height)map.height=h;
    workerFrame=null
 }
 function layout(){
    clearAim();
    screenW=Math.max(1,root.clientWidth);screenH=Math.max(1,root.clientHeight);
    ratio=Math.min(2.48,window.devicePixelRatio||1,Math.sqrt(4000000/(screenW*screenH)));
    pace.reset();worldSize();
    main.width=Math.max(1,Math.round(screenW*ratio));main.height=Math.max(1,Math.round(screenH*ratio));
    ctx.setTransform(main.width/screenW,0,0,main.height/screenH,0,0);
    g.wire.present.reset();
    ctx.imageSmoothingQuality='high';dirty=true;workerFrame=null;
    if(g.press)G.up(g,g.press.x,g.press.y,true);
    if(g.trip)Sky.roam.clear(g);
    pinch=null;pointers.clear();
    if(alive)paint()
 }
 function pos(e){
   const r=main.getBoundingClientRect();
   return [(e.clientX-r.left)*g.l.W/r.width,(e.clientY-r.top)*g.l.H/r.height]
 }
 const gesture=()=>{
   const [a,b]=[...pointers.values()];
   return {dist:Math.hypot(a[0]-b[0],a[1]-b[1]),cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2}
 };
 main.addEventListener('contextmenu',e=>e.preventDefault());
 main.addEventListener('pointerdown',e=>{
    clearAim();
    if(!alive||e.button!==0&&e.button!==2||pointers.size>=2)return;
    e.preventDefault();stamp();const p=pos(e);
    if(document.activeElement?.dataset?.key||document.activeElement===question)document.activeElement?.blur();
    if(e.pointerType==='touch')g.touchDevice=true;
    if(g.trip&&!g.overlay){
       main.setPointerCapture(e.pointerId);Sky.roam.input(g,'down',e.pointerId,...p);dirty=true;return
    }
    if(pointers.size&&(g.overlay||g.drag||g.page&&g.page!=='explore'))return;
    pointers.set(e.pointerId,p);main.setPointerCapture(e.pointerId);
    if(pointers.size===2){
       G.up(g,...p,true);g.glide=null;pinch={...gesture(),v:{...g.v}}
    }else G.down(g,...p,e.button===2||e.shiftKey);
    dirty=true
 });
 main.addEventListener('pointermove',e=>{
    if(!alive)return;
    const p=pos(e);
    if(g.trip&&!g.overlay){
       const was=g.hover;
       Sky.roam.input(g,'move',e.pointerId,...p);
       if(g.trip.touch.size||was!==g.hover)dirty=true;
       if(e.pointerType==='mouse'&&!e.buttons)pointAt(...p);
       return
    }
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,p);
    if(pinch&&pointers.size===2){
       const cur=gesture(),v={...pinch.v};
       v.span*=Math.max(15,pinch.dist)/Math.max(15,cur.dist);G.clampView(g,v);
       const a=S.unproject(S.camera(pinch.v,g.l.W,g.l.H),pinch.cx,pinch.cy);
       const b=S.unproject(S.camera(v,g.l.W,g.l.H),cur.cx,cur.cy);
       v.x+=a[0]-b[0];v.z+=a[1]-b[1];g.v=G.clampView(g,v);dirty=true;return
    }
    if(pointers.size&&!pointers.has(e.pointerId))return;
    const prev=g.hover;G.move(g,...p);
    if(g.press||g.hover!==prev)dirty=true
 });
 function release(e,cancel){
   if(g.trip&&!g.overlay&&g.trip.touch.has(e.pointerId)){
      stamp();Sky.roam.input(g,'up',e.pointerId,...pos(e),cancel);dirty=true;paint();return
   }
   if(!alive||!pointers.has(e.pointerId))return;
   pointers.delete(e.pointerId);
   if(pinch){if(!pointers.size)pinch=null}
   else{stamp();G.up(g,...pos(e),cancel)}
   if(e.pointerType!=='mouse')g.hover=null;dirty=true;paint()
 }
 main.addEventListener('pointerleave',()=>{clearAim();g.hover=null;dirty=true});
 main.addEventListener('pointerup',e=>release(e,false));
 main.addEventListener('pointercancel',e=>release(e,true));
 main.addEventListener('lostpointercapture',e=>release(e,true));
 main.addEventListener('wheel',e=>{
   clearAim();
   if(g.overlay?.kind==='photo'){e.preventDefault();Sky.lens.zoom(g,Math.exp(-L.clamp(e.deltaY*.00146,-.28,.28)));dirty=true;return}
   if(g.overlay)return;
   if(g.trip){e.preventDefault();Sky.roam.zoom(g,Math.exp(-L.clamp(e.deltaY*.00146,-.291,.291)));dirty=true;return}
   if(!alive||g.page&&g.page!=='explore'||g.press||g.pending||e.ctrlKey&&Math.abs(e.deltaY)>250)return;
   e.preventDefault();stamp();G.zoom(g,Math.exp(L.clamp(e.deltaY*(e.deltaMode?16:1)*.00146,-.296,.296)),pos(e));dirty=true
 },{passive:false});
 window.addEventListener('keydown',e=>{
   clearAim();
   if(!alive||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
   if(e.code==='Backquote'||e.key==='F3'){
      e.preventDefault();pace.stats=!pace.stats;heads.hidden=!pace.stats;pace.nextReadout=0;dirty=true;return
   }
   stamp();if(G.key(g,e.key)){e.preventDefault();dirty=true;paint()}
 });
 window.addEventListener('keyup',e=>{
    if(alive&&g.overlay?.kind==='club'){Sky.club.keyUp(g,e.key);dirty=true;return}
    if(!alive||!g.trip)return;
    stamp();Sky.roam.keyUp(g,e.key);dirty=true
 });
 window.addEventListener('blur',()=>{clearAim();Sky.club.blur(g);if(g.trip)Sky.roam.clear(g);dirty=true});
 window.addEventListener('resize',layout);
 document.addEventListener('visibilitychange',()=>{hide=document.hidden;if(hide)Sky.club.blur(g);if(hide&&g.council?.watch)g.council.watch.play=false;if(hide&&g.trip)Sky.roam.clear(g);if(hide&&g.overlay?.kind==='pilot')Sky.journal?.pause(g);music.mute(hide||g.mute);music.record('hidden',hide);pace.reset();dirty=true});
 layout();
 if(landing)await fonts;
 else await Promise.all([fonts,Promise.race([first,new Promise(r=>setTimeout(r,2500))])]);
 alive=true;started=performance.now();
 if(location.hash.startsWith('#visit/')){G.frame(g,screenW,screenH,0);Sky.vault.visit(g,location.hash)}
 const station={'#rides':0,'#radio':1,'#finch':1,'#jobs':2,'#works':3,'#team':2,'#quiz':3}[location.hash];
 if(station!=null){
    G.frame(g,screenW,screenH,0);
    Sky.radio.open(g,station);
    if(location.hash==='#team')g.overlay.job=3;
    if(location.hash==='#quiz')Sky.radio.quiz(g)
 }
 if(['#boat','#plane','#scooter','#bus','#bike','#car','#skiff'].includes(location.hash)){
    G.frame(g,screenW,screenH,0);
    const ride=location.hash==='#skiff'?'boat':location.hash.slice(1);
    Sky.helm.take(g,ride,ride==='plane'?22:ride==='boat'?19:17)
 }
 if(location.hash==='#cinema'||location.hash==='#wick'){
    G.frame(g,screenW,screenH,0);
    const n=location.hash==='#cinema'?31:32;
    Sky.roam.enter(g,n);Sky.shores.enter(g,n)
 }
 if(location.hash==='#letters'){
    G.frame(g,screenW,screenH,0);
    if(g.homeBoard)Sky.chamber.exit(g);
    Sky.letters.show(g)
 }
 if(location.hash==='#club'||location.hash==='#jukebox'){
    G.frame(g,screenW,screenH,0);
    if(!g.homeBoard&&!g.page)G.page(g,'menu');
    if(Sky.club.open(g,location.hash==='#jukebox')&&location.hash==='#jukebox')Sky.club.jukebox(g)
 }
 if(location.hash==='#field'){G.frame(g,screenW,screenH,0);Sky.journal.open(g,0)}
 if(location.hash==='#abbey'){G.frame(g,screenW,screenH,0);Sky.roam.enter(g,16);Sky.places.enter(g,16)}
 if(location.hash==='#lanterns'){G.frame(g,screenW,screenH,0);Sky.journal.open(g,4)}
 if(location.hash==='#photo'){G.frame(g,screenW,screenH,0);Sky.roam.enter(g,22);Sky.lens.open(g)}
 if(location.hash==='#pilot'){G.frame(g,screenW,screenH,0);Sky.journal.play(g,2)}
 if(location.hash==='#charter'&&!g.homeBoard){G.frame(g,screenW,screenH,0);G.perform(g,'charter')}
 if(location.hash==='#passes'){G.frame(g,screenW,screenH,0);G.perform(g,'passes')}
 if(location.hash.toLowerCase().startsWith('#map')){
    G.frame(g,screenW,screenH,0);Sky.surveyor.openPlate(g,location.hash)
 }
 if(location.hash==='#maze'){
    G.frame(g,screenW,screenH,0);
    const home=Sky.hedge.ready(g.s,Sky.hedge.n)?null:g.s;
    if(home)g.s=R.showcase();
    Sky.roam.enter(g,Sky.hedge.n);
    if(home)g.trip.home=home;
    Sky.trail.enter(g)
 }
 if(location.hash==='#flight'){
    G.frame(g,screenW,screenH,0);
    if(!g.s.levels[8]){
       const home=g.s;g.s=R.showcase();Sky.roam.enter(g,10);g.trip.home=home
    }else Sky.roam.enter(g,g.s.slots.indexOf(8));
    Sky.airways.board(g,g.s.slots.indexOf(8));
    if(g.trip.home){g.trip.light=1;g.trip.liveSky=false}
 }
 if(location.hash==='#duet'){
    G.frame(g,screenW,screenH,0);
    const n=g.s.slots.indexOf(12);
    if(n>=0){Sky.roam.enter(g,n);Sky.places.enter(g,n);Sky.duet.open(g)}
 }
 if(location.hash==='#lasttrain'){
    G.frame(g,screenW,screenH,0);
    if(G.perform(g,'tour'))Sky.carriage.lastTrain(g)
 }
 if(location.hash==='#tour'||location.hash==='#night'){
    G.frame(g,screenW,screenH,0);
    G.perform(g,'passes');Sky.visitors.start(g,location.hash==='#night'?2:1)
 }
 if(landing)G.page(g,'menu');
 paint();
 if(landing)loading.style.transition='none';
 loading.style.opacity=0;setTimeout(()=>loading.remove(),420);
 if(!storage)G.note(g,'Local saving isn’t available in this browser.');
 requestAnimationFrame(frame);
 function prepareCity(){
    warm();
    if(painter&&gpu)g.wire.sketch(0,7);
    if(painter&&gpu)for(let level of [1,2])for(const a of Sky.dotModel.cast)tailor(a.id,level,level+2);
    if(painter)setTimeout(()=>{for(const id of g.s.deck.slice(2))prepare(id,5)},1077)
 }
 if(landing)requestAnimationFrame(()=>setTimeout(()=>graphics().then(prepareCity),0));
 else prepareCity()
})().catch(err=>{
 const b=document.querySelector('#boot small');if(b)b.textContent='Could not load Effective Brick. '+err.message;
 console.error(err)
});
