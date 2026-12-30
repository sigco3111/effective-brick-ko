'use strict';
// Pausable in-world overlays share the existing hit-testing, keyboard focus,
// canvas scaling and screen-reader controls. Settings take effect immediately.
Sky.options=(()=>{
 const I=Sky.ink,L=Sky.layout,O=Sky.optics,{text,para,icon,line,disk,rect,grad,colors:P,raise,flat}=I;
 const Z=Sky.enamel;
 const ink='#0a1a30',weak='#b8cede',glow='#8ceed8',paper='#f2f8ff';
 const flag=['끔','On'],tabs=['디스플레이','조명','카메라','소리'];
 const rows=[
  [
    ['scale','렌더 해상도',['65%','85%','100%','125%'],'인터페이스와 별개로 화면 해상도를 조절해요.'],
    ['adaptive','적응형 품질',flag,'움직일 때 부담을 줄이고 한가할 때 다시 회복해요.'],
    ['aa','안티앨리어싱',['끔','FXAA','MSAA 4×'],'난간과 지붕, 나뭇잎의 계단 현상을 부드럽게 해요.'],
    ['detail','인파 디테일',['불빛','보통','가득'],'주민을 얼마나 멀리까지 자세히 그릴지 정해요.'],
    ['sharp','선명도',['끔','낮음','높음'],'안티앨리어싱 후 흐려진 대비를 되살려요.'],
    ['grade','색 보정',['자연','앰버','바다','흑연'],'도시와 저장한 시점의 색 균형을 바꿔요.'],
    ['grain','필름 그레인',flag,'화면 아래에 얇은 필름 질감을 더해요.'],
    ['rate','동작 프레임 제한',['30 fps','60 fps','90 fps','120 fps','디스플레이'],'전력을 아끼려고 움직일 때의 프레임을 제한해요. 디스플레이는 화면 설정을 따르고, 멈춘 화면은 프레임을 줄여요.']
  ],[
    ['shadows','그림자 맵',['끔','1024','1536','2048 부드럽게'],'햇빛과 실내 조명이에요. 가장 높은 설정은 그림자 가장자리를 부드럽게 해요.'],
    ['ao','주변 폐색',['끔','6 샘플','12 샘플'],'화면 공간 깊이로 모서리를 어둡게 하고 물체를 바닥에 붙여 보여요.'],
    ['rays','반사',['하늘','5 단계','9 단계','15 단계'],'주변 도시를 두 시점으로 비춰 물과 유리에 반사를 그려요.'],
    ['bloom','개화',['끔','부드럽게','밝게'],'등불과 밝은 창가에 따뜻한 빛을 번지게 해요.'],
    ['sunbeams','빛줄기',['끔','수도원','수도원과 도시'],'장미창이 색색의 빛을 뿌려요. 그림자를 켜면 수도원과 도시가 거리로 드는 햇빛까지 그려요.'],
    ['weather','날씨',['지우기','흐림','비'],'비가 길을 적시고 지나가는 폭풍 소리를 들려줘요.'],
    ['boardLight','도시 조명',['자동','낮','노을','푸른 시간','유토피아','실시간 하늘'],'실시간 하늘은 하루를 156초에 담아요. T는 거리 조명을 바꾸고, 자동은 진행도를 따라가요.'],
    ['season','계절',['여름','꽃','가을','겨울'],'나무와 지붕, 정원을 바꿔요. 겨울에는 비가 눈으로 변해요.']
  ],[
    ['view','시야각',['닫기','보통','넓게','파노라마'],'도보와 운전 카메라를 조절해요. 마우스 휠 확대는 그대로예요.'],
    ['look','시점 속도',['가장 느림','느림','보통','빠름','가장 빠름'],'거리에서 끌기 민감도를 바꿔요.'],
    ['shake','머리 움직임',flag,'걸음마다 흔들림을 더하고 회전할 때 추적 카메라를 부드럽게 해요.'],
    ['focus','피사계 심도',['끔','가운데','근접'],'가운데나 가까운 대상을 선명하게 해요. 지도에서는 틸트시프트 흐림을 더해요.'],
    ['vignette','비네트',flag,'화면 모서리를 은근히 어둡게 해요.'],
    ['still','움직임 줄이기',flag,'카메라 이동과 대기 중 움직임, 시점 흔들림을 꺼요.'],
    ['meter','프레임 표시',flag,'실시간 프레임과 삼각형 수, 렌더 크기를 보여줘요. 단축키 F3.'],
    ['follow','거리 카메라',['1인칭','따라가기'],'P는 스카우트나 내 차를 따라가요. 방향을 잡으면 미끄러지듯 움직여요. 도보에서 9를 눌러 전환하세요.']
  ],[
    ['master','전체 음량',null,'도시의 모든 소리를 조절해요. M은 음소거와 해제를 반복해요.'],
    ['music','음악',null,'거리 소리와 별개로 배경 음악과 클럽 88 주크박스를 조절해요.'],
    ['ambience','환경음',null,'인파, 항구, 비, 열차, 실내 울림을 섞어요.'],
    ['fx','효과',null,'상호작용과 카드, 건설, 엔진 소리를 조절해요.'],
    ['steps','발소리',null,'걷고 뛰는 소리를 조절해요.'],
    ['mute','전체 음소거',flag,'게임 소리를 끕니다. M으로 켜고 끌 수 있어요.']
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
       L.button(c,g,'opt.peek',l.W/2-102,l.H-74,204,54,'설정으로 돌아가기','navy','settings',18.5);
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
    L.hit(g,'dismiss',0,0,l.W,l.H,'설정 닫기');
    c.translate(x,y);c.scale(k,k);
    L.hit(g,'sheet',0,0,w,h,'그래픽과 소리',true);
    Sky.enamel.window(c,0,0,w,h,'deep');
    I.dots(c,339,12,167,74,12,'#7bc6ff21');
    text(c,'설정',25,27,13.5,P.lime,'number','left',115,1.81);
    Z.letter(c,'그래픽 & 소리',24,62,32,'#fff7d0','italic','left',364);
    L.small(c,g,'opt.peek','fullscreen',w-94,44,42,'현재 화면 미리보기',true);
    L.small(c,g,'opt.close','close',w-39,44,42,'설정 닫기',true);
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
       text(c,tab===2?'거리 카메라와 접근성':'음량 조절',26,173,18.5,glow,'bold');
       if(tab===3)text(c,g.mute?'음소거됨':'소리 켜짐',w-26,173,14.4,g.mute?'#ffad86':P.lime,'number','right',162,1)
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
           L.hit(g,hit,xx-21,cy-22,42,44,(id==='dec'?'아래로 ':'올리기 ')+label+' · '+(values?values[v]:v*10+'%'),off)
        }
        const left=x0+26,right=x1-26;
        if(values){
           const capped=!off&&limit[name]!=null&&v>limit[name];
           const valueLabel=off?'사용 불가':name==='weather'&&v===2&&g.settings.season===3?'눈':values[v];
           text(c,valueLabel,(left+right)/2,cy-(capped?7:0),17.8,off?weak:'#fff','number','center',right-left-6);
           if(capped)text(c,'자동  /  '+values[limit[name]],(left+right)/2,cy+12,12.5,glow,'number','center',right-left-5);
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
    const help=onlyGPU(r[cursor][0])?'이 효과는 WebGL 2가 필요해요. 거리 카메라와 운전, 소리는 지금 렌더러에서도 동작해요.':disabled&&r[cursor][0]==='weather'?'비를 켜면 폭풍 음악이 더해져요. 시각 효과는 WebGL 2가 필요해요.':r[cursor][0]==='weather'&&g.settings.season===3?'조용한 겨울 하늘, 구름 낀 하늘, 흩날리는 눈 중에서 골라요. 실내에는 눈이 오지 않아요.':r[cursor][3];
    para(c,help,66,sy+11,w-103,16.5,paper,'regular',21.2,2);
    const line1=disabled?'캔버스 렌더러   /   GPU 효과 사용 불가':status.size?'WebGL 2   /   '+status.size+(g.settings.adaptive?'   /   적응형':'   /   고정'):'WebGL 2   /   실시간 미리보기';
    text(c,line1,26,716,14.3,weak,'number','left',w-52,.3);
    L.button(c,g,'opt.reset',23,h-66,(w-59)*.5,47,'탭 초기화','navy','loop',17.8);
    L.button(c,g,'opt.done',35+(w-59)*.5,h-66,(w-59)*.5,47,'완료','lime','check',19);
    for(let i=1;i<g.hits.length;i++){
       const q=g.hits[i];q.x=q.x*k+x;q.y=q.y*k+y;q.w*=k;q.h*=k
    }
    c.restore()
 }
 return {push,open,close,click,key,draw,refresh,rows}
})();
