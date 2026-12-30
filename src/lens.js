'use strict';
// The photo walk is an optional collection in the player's own town. Cameras
// always point into the real scene. The shutter never changes the city clock.
Sky.lens=(()=>{
 const {clamp}=Sky.world,{dot}=Sky.mesh;
 const G=()=>Sky.game;
 const walk=[
   ['Hello, neighbor','A PORTRAIT','Open Meet Dots or stand close enough to get a clear picture of a Dot.','waveDot'],
   ['Twelve lights','B4  /  OLD PORT','In Tideglass Abbey, put the center of the rose window in your frame.','sun'],
   ['After hours','C3  /  PIANO LOUNGE','Frame the keyboard of the grand piano. The best angle is just above the bench.','bell'],
   ['City in miniature','C4  /  MAP ROOM','Look down at the little city on the planning table in Civic Center.','city'],
   ['Round trip','C5  /  BAYFRONT','Outside Bayfront, aim for the hub of the big wheel. Step back to see the rim.','wheel'],
   ['The late crossing','MERIDIAN BRIDGE','Frame a pylon or the center of the bridge at blue hour. Press T or tap the sun.','moon']
 ].map(([title,place,hint,icon],id)=>({id,title,place,hint,icon}));
 const ratios=[['16:9',1920,1080],['9:16',1080,1920],['1:1',1536,1536]];
 const tally=g=>Sky.journal.count(g.notebook.photos||0);
 const fov=(w,h)=>Math.min(.5*h/Math.tan(Math.PI*30.5/180),.5*w/Math.tan(Math.PI*32.5/180));
 function frame(l,format){
    const {W,H,mobile:m}=l,[,w,h]=ratios[format];
    const k=Math.min((W-(m?18:66))/w,(H-(m?252:244))/h);
    return {x:(W-w*k)/2,y:(H-h*k)/2,w:w*k,h:h*k,k}
 }
 function open(g){
    const r=g.trip;
    if(!r||g.overlay||r.map||r.guide)return false;
    const l=g.l,original=Sky.roam.camera(g,l.W,l.H);
    const stamp=g.still&&!r.wheel&&!r.room&&!r.ride&&!r.car?0:g.now;
    const a={kind:'photo',when:stamp,still:g.still,base:original,yaw:original.yaw,pitch:original.pitch,
       zoom:1,light:original.light,format:l.mobile?1:0,brand:false,grid:true,clock:!!original.clock,
       capture:null,busy:false,album:false,selected:-1,match:null,label:'Viewfinder'};
    g.prints??=Array(6).fill(null);
    if(!g.filmLoaded){
       g.filmLoaded=true;
       g.wire.album?.(g.prints,()=>g.wire.change?.(g))
    }
    Sky.options.push(g,a);
    G().cue(g,'gear');return true
 }
 function camera(g,w,h,output=false){
    const a=g.overlay,base=a.base;
    const box=frame(g.l,a.format);
    const multiplier=output?1:fov(box.w,box.h)/fov(g.l.W,g.l.H);
    const c=Sky.street.camera(w,h,base.eye,a.yaw,a.pitch,a.light,base.scale*a.zoom*multiplier,
       base.rail,base.vehicle,base.room,base.social);
    c.craft=base.craft;c.finch=base.finch;c.gates=base.gates;c.garland=base.garland;c.pier=base.pier;c.mates=base.mates;c.avatar=base.avatar;c.lampOrigin=base.lampOrigin;c.lyre=base.lyre;c.hedge=base.hedge;c.chimes=base.chimes;
    c.festival=a.light===2?base.festival:null;c.clock=a.clock;c.solarTime=a.when;c.tram=base.tram;c.headlamps=base.headlamps;
    if(base.air)c.air={...base.air,clear:true};
    return c
 }
 function aim(g,cam){
    const a=g.overlay,box=frame(g.l,a.format),eye=cam.eye;
    const size=Math.min(box.w,box.h),items=[];
    const room=cam.room?.id;
    // An object must have a visible footprint in the final print. Occlusion
    // uses the very meshes seen from this position, including furniture.
    function add(id,x,y,z,radius,allowance=radius,who=null){
       const p=[x,y,z],[u,v,d]=cam.proj(p);
       if(!(d>.044&&d<72))return;
       const r=radius*cam.k/d;
       if(!(r>size*.023)||u<box.x+box.w*.066||u>box.x+box.w*.934||v<box.y+box.h*.075||v>box.y+box.h*.925)return;
       const center=Math.hypot((u-cam.w/2)/box.w,(v-cam.h/2)/box.h);
       const weight=center-.057*clamp(r/size)+(+!!(g.notebook.photos&(1<<id)))*.076;
       if(center>.43)return;
       items.push({id,x:u,y:v,d,radius:r,allowance,who,weight,delta:p.map((q,i)=>q-eye[i])})
    }
    if(room===11)add(1,0,9.18,-15.69,2.983,2.355);
    if(room===12)add(2,.119,1.16,-.139,.941,.584);
    if(room===10)add(3,.08,1.067,-.637,1.916,1.06);
    if(room==null){
       for(const e of Sky.scene.blocks(g.s).fx)if(e.type==='wheel')add(4,...e.v,1.21,.42);
       if(a.light===2){
          for(const z of [8.106,11.894]){
             add(5,5,3.394,z,1.24,.43);
             for(const i of [-1,1])add(5,5+i*.504,1.852,z,1.24,.395)
          }
          add(5,5,.71,10,1.38,1.131)
       }
    }
    const group=Sky.dots.visible(g.s,cam,a.when,-99,2);
    for(const o of group.near.concat(group.far)){
       if(o.player&&Math.cos(o.yaw-cam.yaw)>-.45)continue;
       if(Math.hypot(o.x-eye[0],o.z-eye[2])>Math.max(.38,o.scale*16))continue;
       add(0,o.x,o.y+o.scale*1.351,o.z,o.scale*.785,o.scale*.658,o)
    }
    items.sort((a,b)=>a.weight-b.weight);
    if(!items.length)return null;
    const parts=Sky.street.sceneParts(g.s,cam).parts;
    const moving=cam.room?Sky.rooms.dynamic(g.s,cam.room,a.when):null;
    for(const item of items.slice(0,7)){
       const length=Math.hypot(...item.delta);
       const dir=item.delta.map(v=>v/length);
       const far=length-item.allowance;
       if(far<.024)continue;
       let blocked=false;
       for(const p of parts){
          if(!cam.room&&p.n>=0&&(Math.hypot(eye[0]-p.x,eye[2]-p.z)>far+7.35||!cam.test(p.x,3,p.z,8.469)))continue;
          if(Sky.places.trace(p.data,eye,dir,far)<far-.002){blocked=true;break}
       }
       if(blocked||moving&&Sky.places.trace(moving,eye,dir,far)<far-.002)continue;
       // Reject a landmark hidden directly behind a foreground Dot.
       for(const o of group.near){
          if(o===item.who)continue;
          const q=[o.x-eye[0],o.y+o.scale*1.233-eye[1],o.z-eye[2]],t=dot(q,dir);
          if(t>0&&t<far&&dot(q,q)-t*t<.36*o.scale*o.scale){blocked=true;break}
       }
       if(!blocked)return item
    }
    return null
 }
 function find(g){
    const a=g.overlay;
    const key=[g.l.W,g.l.H,a.light,a.zoom,a.yaw,a.pitch,a.format,g.notebook.photos].join('/');
    if(key!==a.lookup&& !g.press?.moved){
       a.match=aim(g,camera(g,g.l.W,g.l.H));a.lookup=key;
       a.label='Viewfinder. '+(a.match?walk[a.match.id].title+'. ':'')+'Drag to aim. Space to photograph. P opens the contact sheet.'
    }
    return a.match
 }
 function drag(g,p,dx,dy){
    const a=g.overlay;
    p.from??={yaw:a.yaw,pitch:a.pitch,k:camera(g,g.l.W,g.l.H).k};
    p.moved=Math.abs(dx)+Math.abs(dy)>3;
    a.yaw=p.from.yaw-dx/p.from.k;a.pitch=clamp(p.from.pitch-dy/p.from.k,-1.526,1.526);
    a.match=a.lookup=null
 }
 function zoom(g,k){
    const a=g.overlay;
    if(a.busy||a.capture||a.album)return;
    a.zoom=clamp(k*a.zoom,.667,3.257);g.wire.change?.(g)
 }
 function place(g){
    const a=g.overlay,base=a.base,r=g.trip;
    if(base.social?.meet!=null)return Sky.dotModel.cast[g.s.slots[base.social.meet]]?.name||'Meridian Bay';
    if(base.room)return Sky.places.name(base.room.id);
    if(r.ride)return Sky.roam.lineName(g.s,r.ride);
    if(r.wheel)return 'Bayfront Wheel';
    return Sky.roam.mapName(g.s,Sky.roam.locate(r))||'Meridian Bay'
 }
 async function shoot(g){
    const a=g.overlay;
    if(!g.wire.capture||a?.kind!=='photo'||a.busy||a.capture||a.album)return false;
    const [,w,h]=ratios[a.format],cam=camera(g,w,h,true);
    const item=find(g),title=place(g),id=item?.id;
    a.busy=true;a.fault='';
    G().cue(g,'shutter');g.wire.change?.(g);
    try{
       const image=await g.wire.capture(g.s,cam,a.when);
       if(!image||image.width!==w||image.height!==h)throw Error('Capture dimensions');
       if(g.overlay!==a)return false;
       const name=item?walk[id].title:title;
       const tag=name.replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'');
       if(a.brand)Sky.darkroom.imprint(image,g,title,a.light);
       a.capture={image,tag:tag||'Meridian-Bay',name,id,at:g.now};
       a.label='Photograph of '+name+'. Save PNG or take another photograph.';
       if(item){
          const scale=Math.min(556/w,416/h);
          const mini=Sky.canvas(Math.round(w*scale),Math.round(h*scale)),c=mini.getContext('2d');
          c.imageSmoothingQuality='high';c.drawImage(image,0,0,mini.width,mini.height);
          g.prints[id]=mini;
          const first=!(g.notebook.photos&(1<<id));
          a.capture.first=first;g.notebook.photos=(g.notebook.photos||0)|(1<<id);
          if(g.wire.remember?.(id,mini)===false)a.capture.temporary=true;
          a.selected=id;
          if(first){G().cue(g,'stamp');G().save(g)}
       }
       if(g.shift?.job?.id===5)Sky.jobs.photo(g);
       return true
    }catch{
       a.fault='Couldn’t render this frame. Try again.';return false
    }finally{
       a.busy=false;g.wire.change?.(g)
    }
 }
 async function download(g,sheet=false){
    const a=g.overlay;
    if(a.busy||!g.wire.download||!a.capture&&!sheet)return false;
    a.busy=true;a.fault='';
    try{
       const data=sheet?Sky.darkroom.sheet(g):a.capture.image;
       const name=sheet?'Six-Views':a.capture.tag;
       await g.wire.download(data,'Effective-Brick-'+name+'-'+g.s.seed+'.png');
       a.saved=sheet?'sheet':'frame';G().cue(g,'tap');return true
    }catch{a.fault='Your browser couldn’t save the print.';return false}
    finally{a.busy=false;g.wire.change?.(g)}
 }
 function close(g){
    const a=g.overlay;
    if(a.busy)return false;
    a.capture=null;Sky.options.close(g);
    if(a.jobDone&&g.shift?.receipt)return Sky.radio.open(g,2,true);
    G().cue(g,'tap');return true
 }
 function click(g,id){
    const a=g.overlay;
    if(!id||a.busy)return false;
    if(id==='back'||id==='dismiss'||id==='lens.backToShot')id='lens.back';
    if(!id.startsWith('lens.'))return false;
    const [,op,key]=id.split('.');
    if(op==='close')return close(g);
    if(op==='view')return true;
    a.saved=null;a.fault='';
    if(op==='back'){
       if(!a.album&&!a.capture)return close(g);
       if(a.album){a.album=false;a.label=a.capture?'Print preview.':'Viewfinder.';a.lookup=null}
       else{a.capture=null;a.lookup=null}
    }else if(op==='album'){
       a.album=true;a.label='Photo walk. '+tally(g)+' of six photographs collected.';
       if(!(a.selected>=0))a.selected=Math.max(0,walk.findIndex(o=>!(g.notebook.photos&(1<<o.id))))
    }else if(a.album){
       if(op==='print'){download(g,true);return true}
       if(op==='select'&&walk[+key])a.selected=+key;
       else return false
    }else if(a.capture){
       if(op==='save'){download(g);return true}
       if(op==='retry'){a.capture=null;a.lookup=null}
       else return false
    }else if(op==='snap'){shoot(g);return true}
    else if(op==='light'){a.light=(a.light+1)%(Sky.rules.openCity(g.s)?4:3);a.clock=false}
    else if(op==='brand')a.brand=!a.brand;
    else if(op==='grid')a.grid=!a.grid;
    else if(op==='aspect')a.format=(a.format+1)%ratios.length;
    else if(op==='tele')zoom(g,1.193);
    else if(op==='wide')zoom(g,1/1.193);
    else if(op==='reset'){
       a.zoom=1;a.yaw=a.base.yaw;a.pitch=a.base.pitch;a.light=a.base.light;a.clock=!!a.base.clock
    }else return false;
    G().cue(g,op==='album'||op==='back'?'page':'tap');
    g.focus=g.hover=null;g.wire.change?.(g);return true
 }
 function key(g,key){
    const k=key.toLowerCase(),a=g.overlay;
    if(a.busy)return true;
    if(k==='m'){g.mute=!g.mute;g.wire.mute?.(g.mute);G().save(g);return true}
    if(k==='escape')return click(g,'lens.back');
    if(k==='u')return close(g);
    if(k==='p')return click(g,a.album?'lens.back':'lens.album');
    if(g.focus&&(k==='enter'||k===' '))return false;
    if(a.album){
       const dir={arrowup:-2,arrowdown:2,arrowleft:-1,arrowright:1}[k];
       if(dir)return click(g,'lens.select.'+((a.selected+6+dir)%6));
       if(k==='k')return click(g,'lens.print');
       return false
    }
    if(a.capture){
       if(k==='k'||k==='enter')return click(g,'lens.save');
       if(k===' '||k==='r')return click(g,'lens.retry');
       return false
    }
    const id={k:'snap',' ':'snap',enter:'snap',t:'light',x:'aspect',b:'brand','0':'reset',g:'grid','+':'tele','=':'tele','-':'wide'}[k];
    if(id)return click(g,'lens.'+id);
    if(k.startsWith('arrow')){
       const d=.092/a.zoom;
       if(k==='arrowright'||k==='arrowleft')a.yaw+=k==='arrowright'?-d:d;
       if(k==='arrowup'||k==='arrowdown')a.pitch=clamp(a.pitch+(k==='arrowup'?d:-d),-1.52,1.52);
       return true
    }
    return false
 }
 return {open,walk,ratios,frame,tally,camera,find,aim,drag,zoom,shoot,download,click,key,place}
})();
