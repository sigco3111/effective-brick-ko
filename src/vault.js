'use strict';
// City Hall keeps two different documents. A transfer file replays the games.
// A visitor pass is a photograph of the board expressed as parcels and lines.
// It never contains a history, personal score, preferences or photographs.
Sky.vault=(()=>{
 const C=Sky.charter,R=Sky.rules,S=R.spots,G=()=>Sky.game;
 const site='https://effective-brick.modestglove128.chatgpt.site/';
 const version='#visit/1-',limit=2200000;
 const d=i=>i.toString(36),value=s=>parseInt(s,36),pack=arr=>arr.map(d).join(''),unpack=s=>[...s].map(value);
 const mask=a=>a.reduce((x,i)=>x|(1<<i),0);
 function pass(s){
    const c=s.charter;
    const lots=s.slots.map(v=>v+1);
    const prefix=version+s.stage+'-'+d(s.seed)+'-'+pack(lots);
    // Only the architecture is public. Six small digits select the pier
    // models. Guests never import the album, who asked, or what was said.
    if(!c)return s.quay?prefix+'-q'+pack(Array.from({length:6},(_,i)=>s.quay>>(2*i)&3)):prefix;
    const works=S.map(({n})=>c.owner[n]>0?15+c.owner[n]:c.zones[n]+4*(c.retro[n]?c.facility[n]+1:0));
    const charter=pack([c.goal+1,c.tax,+c.allies[0]+2*c.allies[1],...c.piers.map(n=>n+1)]);
    return prefix+'-'+pack(works)+'-'+charter+'-'+d(mask(c.tech))+'-'+c.lines.map(a=>pack(a)||'z').join('-')
 }
 function readPass(s){
    if(typeof s!=='string'||s.length>160||!s.startsWith(version)||!/^[0-9a-z-]+$/.test(s.slice(version.length)))return null;
    const parts=s.slice(version.length).split('-');
    const [age,seed,blocks,jobs,opts,policy,lineA,lineB]=parts;
    const piers=parts.length===4&&/^q[012]{6}$/.test(jobs);
    if((parts.length!==3&&parts.length!==8&&!piers)||age.length!==1||seed.length>7||blocks.length!==30)return null;
    const k=value(seed),stage=value(age),slots=unpack(blocks).map(v=>v-1);
    if(stage>3||k!==(k>>>0)||slots.some((v,n)=>S[n].core>=0?S[n].core!==v:v>9))return null;
    let city;
    if(parts.length===3||piers){
       city=R.fresh(k,2);city.slots=slots;
       if(piers){
          const shapes=unpack(jobs.slice(1));
          if(shapes.some((u,i)=>u&&(i&1)&&!shapes[i-1]))return null;
          city.quay=shapes.reduce((q,u,i)=>q|u<<(i*2),0)
       }
       for(const id of slots)if(id>=0&&id<10)city.levels[id]++
    }else{
       if(jobs.length!==30||opts.length!==5||!policy||policy.length>2)return null;
       const c=C.fresh(k);c.slots=slots;
       const fits=unpack(jobs);
       for(const {n,core} of S){
          const u=fits[n];
          if(u>17||u&&(core>=0||slots[n]<0))return null;
          c.owner[n]=slots[n]<0?-1:u>15?u-15:0;
          if(u<16){
             c.zones[n]=u%4;c.retro[n]=u>=4;
             c.facility[n]=c.retro[n]?Math.floor(u/4)-1:0
          }
       }
       const [goal,tax,treaties,...ports]=unpack(opts);
       if(goal>3||(goal>0)!==(stage===3)||tax>3||treaties>3)return null;
       c.phase=goal?'win':'play';c.goal=goal-1;c.tax=tax;
       for(let j=0;j<2;j++){
          const n=ports[j]-1;
          if(n>=0&&(!S[n]?.water||S[n].core!==-1||c.owner[n]!==0))return null;
          c.rivals[j].pier=n;c.rivals[j].allied=!!(treaties&(1<<j))
       }
       c.lines=[lineA,lineB].map(v=>v==='z'?[]:unpack(v));
       if(!c.lines.every(a=>C.validLine(c,a)))return null;
       c.tech=C.tech.filter(e=>value(policy)&(1<<e.id)).map(e=>e.id);
       city=C.city(c)
    }
    city.stage=stage;
    // Canonical spelling also rejects missing fields and out-of-range flags.
    return pass(city)===s?city:null
 }
 function visit(g,s){
    if(g.trip||g.overlay||g.pending)return false;
    const board=readPass(s);
    if(!board){G().note(g,'Incomplete tour link. Your city is safe.','ticket');return false}
    const home=g.s;
    g.s=board;
    Sky.roam.enter(g,30);
    const r=g.trip;r.home=home;r.guest=true;
    // Start at the span, above traffic and clear of its twin cable fans.
    r.fly=true;r.y=r.height=5.16;r.pitch=-.297;r.yaw=Math.PI+.344;
    r.liveSky=false;r.light=board.stage===3?1:Math.min(1,board.stage);
    G().note(g,'Visitor pass   /   Exit tour to return home','ticket');
    return true
 }
 function archive(g){
    const {settings,mute,still,...state}=G().encode(g);
    return JSON.stringify({title:'Effective Brick',version:1,state})
 }
 function read(raw){
    if(typeof raw!=='string'||raw.length>limit||!raw.length)return null;
    try{
       const doc=JSON.parse(raw);
       if(doc?.title!=='Effective Brick'||doc.version!==1)return null;
       const a=doc.state;
       if(!a?.run||!a.notebook||typeof a.notebook!=='object'||Array.isArray(a.notebook))return null;
       if(!Number.isSafeInteger(a.wins)||!Number.isSafeInteger(a.best)||a.wins<0||a.best<0)return null;
       if(!Array.isArray(a.run.history)||a.run.history.some(t=>!Array.isArray(t)||typeof t[0]!=='string'||t.length===2&&!Number.isInteger(t[1])))return null;
       if(!R.load(a.run)||a.charter&&!C.load(a.charter)||a.charterOn&&!a.charter)return null;
       // Re-encode only values derived from the same validated moves as play.
       const restored=G().make({run:a.run,site:a.site,manual:!!a.manual,notebook:a.notebook,letters:a.letters,tune:a.tune,service:a.service,clubLook:a.clubLook,
          wins:a.wins,best:a.best,projectPin:a.projectPin,charter:a.charter,charterOn:a.charterOn===true,charterSite:a.charterSite});
       return restored
    }catch{return null}
 }
 function summary(g){
    const run=g.homeBoard?.s||g.s,c=g.charter;
    return [R.modes[run.mode].title+'    /    '+run.progress+' progress',c?(C.free(c)?C.goals[c.goal].name:'Charter    /    Round '+c.turn+(c.hard?'  ·  Expert':'')):'Charter not started',
      Sky.journal.count(g.notebook.visits)+' stamps    /    '+(g.post?.order.length||0)+' replies']
 }
 function report(g,msg,bad=false){
    const a=g.overlay;if(a?.kind!=='vault')return;
    a.status=msg;a.bad=bad;a.label='Save and share. '+msg;
    g.wire.change?.(g)
 }
 function open(g){
    if(g.overlay||g.trip||g.pending||g.council?.watch)return false;
    const previous=g.wire.backup?.();
    G().cue(g,'page');
    return Sky.options.push(g,{kind:'vault',label:'Save and share. '+summary(g).join('. '),link:site+pass(g.s),undo:!!previous,
         status:g.wire.saved?.()===false?'Autosave unavailable. Keep a file copy.':'Autosaved in this browser.',bad:g.wire.saved?.()===false})
 }
 function preview(g,raw,undo=false){
    const a=g.overlay;if(a?.kind!=='vault')return false;
    const next=read(raw);
    if(!next){report(g,'Could not read this save. No changes made.',true);return false}
    a.next=next;a.swap=undo;a.label='Check this save. '+summary(next).join('. ');a.status='';
    g.focus=g.hover=null;g.wire.change?.(g);return true
 }
 function apply(g){
    const a=g.overlay,other=a?.next;
    if(!other||a.kind!=='vault')return false;
    const before=archive(g),wire=g.wire;
    if(wire.backup?.(before)===false){
       report(g,'Cannot keep a recovery copy. No changes made.',true);return false
    }
    const {now,w,h,still,mute,settings,touchDevice,filmLoaded,prints}=g;
    for(const k of Object.keys(g))delete g[k];
    Object.assign(g,other,{now,wire,still,mute,settings,touchDevice,filmLoaded,prints});
    wire.present?.reset?.();G().frame(g,w,h,now);g.lock=now+.2;
    G().save(g);wire.change?.(g);wire.warm?.(g);G().cue(g,'page');
    G().note(g,wire.saved?.()===false?'Session only. Save this city to a file.':'City restored   /   Undo in Save & share','check');
    return true
 }
 function back(g){
    const a=g.overlay;
    if(a.next){a.next=null;a.swap=false;report(g,'No changes made.');return true}
    return Sky.options.close(g)
 }
 function click(g,id){
    const a=g.overlay,wire=g.wire;
    if(['back','dismiss','vault.back'].includes(id))return back(g);
    if(!id.startsWith('vault.'))return false;
    const action=id.slice(6);
    if(a.next)return action==='apply'?apply(g):false;
    G().cue(g,'tap');
    if(action==='load')wire.pick?.(limit,raw=>{if(g.overlay===a)preview(g,raw)});
    if(action==='undo')preview(g,wire.backup?.(),true);
    if(action==='copy'){
       const done=ok=>{
          if(g.overlay!==a)return;
          if(!ok){a.fail=true;report(g,'Clipboard blocked. Use Save link instead.',true)}
          else report(g,'Tour link copied. Visitors get a read-only city.')
       };
       try{Promise.resolve(wire.copy?.(a.link)).then(done,()=>done(false))}catch{done(false)}
    }
    if(action==='save'||action==='link'){
       try{
          const file=action==='save';
          wire.file(file?'Effective-Brick-Save.json':'Effective-Brick-Tour.txt',file?archive(g):a.link,file?'application/json':'text/plain');
          report(g,file?'Save file prepared. Keep the JSON to transfer cities.':'Tour address saved to a text file.')
       }catch{report(g,'Download unavailable in this browser.',true)}
    }
    return true
 }
 function key(g,k){
    if(k==='Escape')return back(g);
    return false
 }
 function draw(c,g,l){
    const a=g.overlay,{text,para,icon,rect,line,colors:P}=Sky.ink,{button}=Sky.layout;
    const btn=(id,x,y,w,s,col,ic)=>button(c,g,'vault.'+id,x,y,w,51,s,col,ic,18.7);
    const dim='#bad0e5',pale='#f2f7ff';
    function row(x,y,w,ic,title,item){
       icon(c,ic,x+11,y,21,P.mint);
       text(c,title,x+34,y,16.2,dim,'regular','left',93);
       text(c,item,x+w,y,17,pale,'bold','right',w-126)
    }
    const section=(x,y,s)=>text(c,s,x,y,14.4,P.mint,'number','left',403,1.38);
    const status=(w,y)=>text(c,a.status,w*.5,y,16.4,a.bad?'#ffbb92':P.mint,'regular','center',w-58);
    Sky.panels.dialog(c,g,l,494,a.next?563:685,a.next?'Check this save':'Save & share','City Hall   /   '+(a.next?'File transfer':'Meridian Bay'),true,(w,h)=>{
       const p=a.next||g,lines=summary(p),b=(w-68)/2;
       const y=a.next?140:344;
       if(!a.next){
          section(30,139,'INVITE A VISITOR');
          const s=g.s;
          const label=s.charter?'Charter city':R.modes[s.mode].title;
          text(c,label+'    /    '+R.count(R.uses(s)+4,'district'),30,173,22,pale,'bold','left',w-56);
          para(c,'Visitors see your buildings and piers. Letters, turns, scores and photos stay private.',30,207,w-57,17.9,dim,'regular',22.5,3);
          btn(a.fail?'link':'copy',28,261,w-56,a.fail?'Save link':'Copy tour link','lime','link');
       }
       section(30,y,a.next?(a.swap?'PREVIOUS SAVE':'INCOMING SAVE'):'CITIES, LETTERS & FIELD NOTES');
       rect(c,27,y+24,w-54,128,13,'#08172899','#b6d4ef31',1);
       [ ['Cards','city'],['Council','flag'],['Field notes','quill'] ].forEach(([name,ic],i)=>{
          const r=y+48+i*40;row(42,r,w-84,ic,name,lines[i]);
          if(i<2)line(c,[[43,r+20],[w-43,r+20]],'#bbd4f32c',1)
       });
       if(a.next){
          para(c,'This replaces both cities, letters and field notes. You can undo it here. This device keeps its own settings and photo album.',29,332,w-60,18,dim,'regular',24,4);
          status(w,439);
          btn('back',28,478,b,'Cancel','navy','left');btn('apply',40+b,478,b,'Restore save','lime','check')
       }else{
          text(c,'Photo files and settings stay on this device.',w/2,523,16.8,dim,'regular','center',w-58);
          btn('save',28,551,b,'Save file','light','book');
          btn('load',40+b,551,b,'Load file','navy','map');
          if(a.undo){
             button(c,g,'vault.undo',28,618,154,41,'Undo import','navy','loop',16.2);
             text(c,a.status,w-28,638,16,a.bad?'#ffbb92':P.mint,'regular','right',w-224)
          }else status(w,640)
       }
    })
 }
 return {pass,readPass,visit,archive,read,preview,apply,open,key,click,draw}
})();
