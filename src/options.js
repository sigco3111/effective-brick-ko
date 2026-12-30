'use strict';
// Pausable in-world overlays share the existing hit-testing, keyboard focus,
// canvas scaling and screen-reader controls. Settings take effect immediately.
Sky.options=(()=>{
 const I=Sky.ink,L=Sky.layout,O=Sky.optics,{text,para,icon,line,disk,rect,grad,colors:P,raise,flat}=I;
 const Z=Sky.enamel;
 const ink='#0a1a30',weak='#b8cede',glow='#8ceed8',paper='#f2f8ff';
 const flag=['Off','On'],tabs=['Display','Lighting','Camera','Sound'];
 const rows=[
  [
    ['scale','Render scale',['65%','85%','100%','125%'],'Controls world resolution independently of the interface.'],
    ['adaptive','Adaptive quality',flag,'Lowers render cost during movement and recovers on quiet frames.'],
    ['aa','Anti-aliasing',['Off','FXAA','MSAA 4×'],'Smooths stair steps on railings, roofs and foliage.'],
    ['detail','Crowd detail',['Light','Regular','Full'],'Adjusts how far away detailed residents are drawn.'],
    ['sharp','Sharpening',['Off','Low','High'],'Restores local contrast after antialiasing.'],
    ['grade','Color grade',['Natural','Amber','Marine','Graphite'],'Changes the color balance of the city and saved views.'],
    ['grain','Film grain',flag,'Adds a fine film texture below the interface.'],
    ['rate','Motion frame limit',['30 fps','60 fps','90 fps','120 fps','Display'],'Limit moving frames to save power. Display follows your screen. Idle views use fewer frames.']
  ],[
    ['shadows','Shadow maps',['Off','1024','1536','2048 soft'],'Sun and interior lighting. The highest setting softens shadow edges.'],
    ['ao','Ambient occlusion',['Off','6 taps','12 taps'],'Deepens corners and grounds objects using screen-space depth.'],
    ['rays','Reflections',['Sky','5 steps','9 steps','15 steps'],'Traces water and glass against two views of the surrounding city.'],
    ['bloom','Bloom',['Off','Soft','Bright'],'Spreads warm light around lanterns and bright windows.'],
    ['sunbeams','Light shafts',['Off','Abbey','Abbey & city'],'The rose window casts colored light. With shadows on, Abbey & city also traces sunlight through the streets.'],
    ['weather','Weather',['Clear','Overcast','Rain'],'Rain wets the roads and brings in the sound of a passing storm.'],
    ['boardLight','City lighting',['Auto','Daylight','Sunset','Blue hour','Utopia','Live sky'],'Live sky runs a full day in 156 seconds. T changes street lighting. Auto follows progress.'],
    ['season','Season',['Summer','Blossom','Autumn','Winter'],'Changes trees, rooftops and gardens. In winter, rain turns to snow.']
  ],[
    ['view','Field of view',['Close','Normal','Wide','Panorama'],'Adjusts the walking and driving camera. The mouse wheel still zooms.'],
    ['look','Look speed',['Slowest','Slow','Normal','Fast','Fastest'],'Changes drag sensitivity on the street.'],
    ['shake','Head movement',flag,'Adds footstep motion and eases the chase camera through turns.'],
    ['focus','Depth of field',['Off','Center','Close-up'],'Focuses the center or a near subject. On the map it adds tilt-shift blur.'],
    ['vignette','Vignette',flag,'Gently darkens the corners of the picture.'],
    ['still','Reduced motion',flag,'Disables camera glides, idle motion and view bobbing.'],
    ['meter','Frame meter',flag,'Shows live frame rate, triangle count and render size. Shortcut F3.'],
    ['follow','Street camera',['First person','Follow'],'P follows Scout or your car. Hold a direction to glide. Press 9 on foot to cycle.']
  ],[
    ['master','Master level',null,'Controls every sound in the city. M mutes and restores sound.'],
    ['music','Music',null,'Controls the score and Club 88 jukebox independently of street sounds.'],
    ['ambience','Ambience',null,'Mixes crowds, harbors, rain, trains and interior acoustics.'],
    ['fx','Effects',null,'Controls interactions, cards, construction and engines.'],
    ['steps','Footsteps',null,'Adjusts the sound of walking and running.'],
    ['mute','Mute all',flag,'Silences the game. M switches the sound on or off.']
  ]
 ];
 function push(g,state){
    if(g.trip)Sky.roam.clear(g);
    g.held=g.press=g.drag=g.focus=g.hover=g.toast=null;
    g.overlay=state;g.wire.present?.reset?.();g.wire.change?.(g);
    return true
 }
 function open(g){
    if(g.overlay?.kind==='settings')return false;
    Sky.game.cue(g,'tap');
    return push(g,{kind:'settings',tab:0,line:0,peek:false})
 }
 function close(g){
    if(g.trip){Sky.roam.clear(g);g.trip.then=g.now}
    push(g,null);Sky.game.save(g);return true
 }
 function refresh(g){
    g.settings=O.normal(g.settings);
    g.wire.settings?.(g.settings);g.wire.mute?.(g.mute);
    g.wire.change?.(g);Sky.game.save(g)
 }
 function value(g,k){
    return k==='mute'?+g.mute:k==='still'?+g.still:k==='meter'?+(g.wire.status?.().meter||false):g.settings[k]
 }
 // The software path has the full roaming controls and audio mixer.
 const portable=['rate','master','music','fx','steps','mute','ambience','still','look','view','shake','meter','weather','follow'];
 const unavailable=(key,status)=>status?.gpu===false&&!portable.includes(key);
 function adjust(g,i,step,to=null){
    const a=g.overlay,row=rows[a.tab][i];if(!row)return false;
    if(unavailable(row[0],g.wire.status?.()))return false;
    const [k,_,values]=row,limit=values?values.length:11,n=value(g,k);
    const v=to==null?values?(n+step+limit)%limit:Math.max(0,Math.min(limit-1,n+step)):Math.max(0,Math.min(limit-1,to));
    if(k==='mute'||k==='still')g[k]=!!v;
    else if(k==='meter')g.wire.meter?.(!!v);
    else{
       g.settings[k]=v;
       if(k==='follow'&&g.trip)g.trip.scout=null;
       if(k==='boardLight'&&g.trip)Sky.roam.syncLight(g);
       if(k==='master'||k==='music'||k==='fx'||k==='steps'||k==='ambience')g.mute=false
    }
    a.line=i;refresh(g);
    if(k!=='mute'||!g.mute)Sky.game.cue(g,'tap');
    return true
 }
 function click(g,id){
    const a=g.overlay;
    if(!a)return false;
    if(a.kind==='musicbox')return Sky.musicbox.click(g,id);
    if(a.kind==='letters')return Sky.letters.click(g,id);
    if(a.kind==='club')return Sky.club.click(g,id);
    if(a.kind==='radio')return Sky.radio.click(g,id);
    if(a.kind==='garage')return Sky.garage.click(g,id);
    if(a.kind==='vault')return Sky.vault.click(g,id);
    if(a.kind==='photo')return Sky.lens.click(g,id);
    if(a.kind!=='settings')return Sky.journal?.click(g,id)||false;
    if(['back','dismiss','opt.close','opt.done'].includes(id))return close(g);
    if(!id?.startsWith('opt.'))return false;
    const [,name,num,num2]=id.split('.'),i=+num;
    if(name==='inc'||name==='dec'||name==='cycle')return adjust(g,i,name==='dec'?-1:1);
    if(name==='read'){a.line=i;g.wire.change?.(g);return true}
    if(name==='level')return adjust(g,i,0,+num2);
    if(name==='tab'){a.line=0;a.tab=i;g.focus=g.hover=null}
    if(name==='peek')a.peek=!a.peek;
    if(name==='preset'&&g.wire.status?.()?.gpu===false)return false;
    if(name==='preset'&&O.presets[i]){Object.assign(g.settings,O.presets[i]);a.line=0;refresh(g)}
    if(name==='reset'){
       if(a.tab===3)g.mute=false;
       for(const [k] of rows[a.tab]){
          if(k==='meter')g.wire.meter?.(false);
          else if(k!=='mute'&&k!=='still')g.settings[k]=O.initial[k]
       }
       if(a.tab===1&&g.trip)Sky.roam.syncLight(g);
       refresh(g)
    }
    Sky.game.cue(g,'tap');g.wire.change?.(g);return true
 }
 function key(g,key){
    const a=g.overlay;
    if(a.kind==='musicbox')return Sky.musicbox.key(g,key);
    if(a.kind==='letters')return Sky.letters.key(g,key);
    if(a.kind==='club')return Sky.club.key(g,key);
    if(a.kind==='radio')return Sky.radio.key(g,key);
    if(a.kind==='garage')return Sky.garage.key(g,key);
    if(a.kind==='vault')return Sky.vault.key(g,key);
    if(a.kind==='photo')return Sky.lens.key(g,key);
    if(a.kind!=='settings')return Sky.journal?.key(g,key)||false;
    const k=key.toLowerCase();
    if(k==='escape'||k==='o'){if(a.peek){a.peek=false;return true}return close(g)}
    if(a.peek){if(k===' '||k==='enter'){a.peek=false;return true}return false}
    if(k==='m'){g.mute=!g.mute;refresh(g);return true}
    if(k==='arrowup'||k==='arrowdown'){const n=rows[a.tab].length;a.line=(a.line+n+(k==='arrowup'?-1:1))%n;g.hover=null;return true}
    if(k==='arrowleft'||k==='arrowright')return adjust(g,a.line,k==='arrowleft'?-1:1);
    if('1234'.includes(k)&&k.length===1)return click(g,'opt.tab.'+(+k-1));
    return false
 }
 function draw(c,g,l){
    const a=g.overlay;
    if(a.kind==='musicbox')return Sky.musicbox.draw(c,g,l);
    if(a.kind==='letters')return Sky.mailbox.draw(c,g,l);
    if(a.kind==='club')return Sky.club.draw(c,g,l);
    if(a.kind==='radio')return Sky.radio.draw(c,g,l);
    if(a.kind==='garage')return Sky.garage.draw(c,g,l);
    if(a.kind==='vault')return Sky.vault.draw(c,g,l);
    if(a.kind==='photo')return Sky.darkroom.draw(c,g,l);
    if(a.kind!=='settings')return Sky.journal.draw(c,g,l);
    g.hits=[];
    if(a.peek){
       L.button(c,g,'opt.peek',l.W/2-102,l.H-74,204,54,'Back to settings','navy','settings',18.5);
       return
    }
    const tab=a.tab,m=l.mobile;
    const w=538,h=799,k=Math.min((l.W-17)/w,(l.H-21)/h,m?1.15:1.07),x=m?(l.W-w*k)/2:l.pad+31,y=(l.H-k*h)/2;
    const status=g.wire.status?.()||{gpu:true,level:2};
    const r=rows[tab],limit=O.bounded(g.settings,status.level??2);
    const detail=g.hover?.match(/^opt\.(inc|dec|cycle|read|level)\.(\d)/);
    const cursor=detail&&r[+detail[2]]?+detail[2]:a.line;
    const disabled=status.gpu===false;
    const onlyGPU=k=>unavailable(k,status);
    c.save();c.fillStyle=grad(c,0,0,l.W,0,['#0513279f',m?'#051327a4':'#0513271c']);c.fillRect(0,0,l.W,l.H);
    L.hit(g,'dismiss',0,0,l.W,l.H,'Close settings');
    c.translate(x,y);c.scale(k,k);
    L.hit(g,'sheet',0,0,w,h,'Graphics and sound',true);
    Sky.enamel.window(c,0,0,w,h,'deep');
    I.dots(c,339,12,167,74,12,'#7bc6ff21');
    text(c,'SETTINGS',25,27,13.5,P.lime,'number','left',115,1.81);
    Z.letter(c,'Graphics & sound',24,62,32,'#fff7d0','italic','left',364);
    L.small(c,g,'opt.peek','fullscreen',w-94,44,42,'Preview the current view',true);
    L.small(c,g,'opt.close','close',w-39,44,42,'Close settings',true);
    const tw=(w-36)/4;
    tabs.forEach((t,i)=>{
       const id='opt.tab.'+i,x=18+tw*i;
       Z.button(c,x+3,94,tw-6,44,tab===i?'yellow':L.hover(g,id)?'blue':'navy',3.7,2,g.held===id);
       text(c,t,x+tw/2,116,16.75,tab===i?ink:paper,'bold','center',tw-18);L.hit(g,id,x,94,tw,44,t+' settings')
    });
    if(tab<2){
       const active=disabled?-1:O.active(g.settings),dw=(w-51)/3;
       O.presets.forEach((v,i)=>{
          const id='opt.preset.'+i,xx=23+dw*i,on=i===active;
          Z.inset(c,xx,153,dw-4,39,on?'well':L.hover(g,id)?'reef':'base',on,2);
          if(on)icon(c,'check',xx+18,172,18,glow);
          text(c,v.name,xx+dw/2+(on?8:0),172,16.3,on?glow:weak,'bold','center',dw-(on?38:17));
          L.hit(g,id,xx,153,dw-4,39,v.name+' preset',disabled)
       })
    }else{
       text(c,tab===2?'Street camera and accessibility':'Level mixer',26,173,18.5,glow,'bold');
       if(tab===3)text(c,g.mute?'MUTED':'SOUND ON',w-26,173,14.4,g.mute?'#ffad86':P.lime,'number','right',162,1)
    }
    const dy=tab===3?68:r.length>7?51:58,start=210;
    r.forEach(([name,label,values],i)=>{
        const cy=start+dy*(i+.5),tint=i===cursor?glow:paper,v=value(g,name),off=onlyGPU(name);
        if(cursor===i)Z.inset(c,18,cy-dy*.48,w-36,dy*.96,'base');
        else if(i)line(c,[[26,cy-dy/2],[w-26,cy-dy/2]],'#bdd8ea1c',1);
        text(c,label,30,cy,18.2,off?'#8399ae':tint,'bold','left',209);
        L.hit(g,'opt.read.'+i,23,cy-21,218,42,label+'. '+r[i][3]);
        const x0=260,x1=w-49;
        for(const [id,xx,ic] of [['dec',x0,'left'],['inc',x1,'right']]){
           const hit='opt.'+id+'.'+i;Z.button(c,xx-21,cy-20,42,40,off?'off':L.hover(g,hit)?'blue':'navy',3,1.9,g.held===hit);
           icon(c,ic,xx,cy,20,off?'#65778d':paper);
           L.hit(g,hit,xx-21,cy-22,42,44,(id==='dec'?'Lower ':'Raise ')+label+' · '+(values?values[v]:v*10+'%'),off)
        }
        const left=x0+26,right=x1-26;
        if(values){
           const capped=!off&&limit[name]!=null&&v>limit[name];
           const valueLabel=off?'Unavailable':name==='weather'&&v===2&&g.settings.season===3?'Snow':values[v];
           text(c,valueLabel,(left+right)/2,cy-(capped?7:0),17.8,off?weak:'#fff','number','center',right-left-6);
           if(capped)text(c,'Auto  /  '+values[limit[name]],(left+right)/2,cy+12,12.5,glow,'number','center',right-left-5);
           L.hit(g,'opt.cycle.'+i,left,cy-22,right-left,44,label+' · '+valueLabel,off)
        }else{
           const span=(right-left-9)/11;
           for(let j=0;j<=10;j++){
              const xx=left+5+span*j;
              if(j>0)Z.band(c,xx-span*.45,cy-9,span*.75,17,v>=j?j>8?'sun':'lagoon':'gray',2);
              L.hit(g,'opt.level.'+i+'.'+j,xx-span*.5,cy-19,span,43,label+' '+j*10+'%')
           }
           text(c,v*10+'%',(left+right)/2,cy+21,13.9,weak,'number','center')
        }
    });
    const sy=637;
    Z.inset(c,22,sy-11,w-44,69,'base');
    icon(c,'info',45,sy+21,21,glow);
    const help=onlyGPU(r[cursor][0])?'This effect requires WebGL 2. Street cameras, driving and sound work with the current renderer.':disabled&&r[cursor][0]==='weather'?'Rain adds a storm soundtrack. The visual effects require WebGL 2.':r[cursor][0]==='weather'&&g.settings.season===3?'A quiet winter sky, cloud cover or a flurry of snow. Indoors stays dry.':r[cursor][3];
    para(c,help,66,sy+11,w-103,16.5,paper,'regular',21.2,2);
    const line1=disabled?'Canvas renderer   /   GPU effects unavailable':status.size?'WebGL 2   /   '+status.size+(g.settings.adaptive?'   /   Adaptive':'   /   Fixed'):'WebGL 2   /   Live preview';
    text(c,line1,26,716,14.3,weak,'number','left',w-52,.3);
    L.button(c,g,'opt.reset',23,h-66,(w-59)*.5,47,'Reset tab','navy','loop',17.8);
    L.button(c,g,'opt.done',35+(w-59)*.5,h-66,(w-59)*.5,47,'Done','lime','check',19);
    for(let i=1;i<g.hits.length;i++){
       const q=g.hits[i];q.x=q.x*k+x;q.y=q.y*k+y;q.w*=k;q.h*=k
    }
    c.restore()
 }
 return {push,open,close,click,key,draw,refresh,rows}
})();
