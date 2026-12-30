'use strict';
// Short-range radio. Parse intents against the live city, not a fixed list
// of locations. Transcript, passenger nickname and follow-up context stay
// in the active session. Only delivery receipts are part of the game save.
Sky.frequency=(()=>{
 const F=Sky.finch,R=Sky.rules,H=Sky.helm,J=Sky.jobs,C=Sky.cinema,A=Sky.roam;
 const text=(title,question=title)=>({title,question});
 const action=(title,act,data={})=>({title,act,...data});
 const short=n=>R.spots[n]?.name||C.name(n);
 const response=(body,...choices)=>({body,choices:choices.filter(Boolean).slice(0,3)});
 const menu=()=>action('탈것','tab',{i:0});
 const jobs=()=>action('일감','tab',{i:2});
 const works=()=>action('작업실','tab',{i:3});
 const map=()=>action('여행 지도','map');
 const still=()=>action('계속 둘러보기','close');
 const why=()=>text('왜?','왜 그 선택이야?');
 const build=()=>text('다음 건설','다음엔 뭘 지어야 해?');
 const here=()=>text('여긴 어디야?','주변에 뭐가 있어?');
 const scare=()=>text('비밀','이 동네 비밀 하나 알려 줘.');
 const post=()=>text('내 일감','다음 정류장은 어디야?');
 const tasks=()=>text('같이 하기','소포 하나 배달해 줄 수 있어?');
 const ride=(n,kind)=>action(kind==='boat'?'출항':kind==='plane'?'거기로 날아가':'경로 '+short(n),'route',{n,kind});
 const scout=n=>action('핀치 보내기','scout',{n});
 const normal=raw=>String(raw).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9\u1100-\u11ff\u3131-\u318e\uac00-\ud7a3]+/g,' ').normalize('NFC').trim();
 const has=(q,s)=>(' '+q+' ').includes(' '+s+' ');
 const point=n=>n===30?'메리디안 다리':n===31?'파라다이스 부두':n===32?'윅 라이트':null;
 const extra=[
    ['windmill','mill','bakery'],['foundry','forge','smithy'],['bazaar','market','silk'],['castle','keep','fortress'],
    ['metro','station','trains','센트럴 역'],['park','greenhouse'],['bank','exchange','towers'],['발전소','fusion','solar'],
    ['airport','airfield','aeroport','에어포트','비행 갑판'],['lab','labs','laboratory','quantum'],
    ['center','plaza','시청','모형 도시','시민 회관','downtown','마을 회관'],
    ['clock','시계탑','조수 시계','church','cathedral','올드 포트','port','abbey','tideglass','harbour','harbor','bells'],
    ['lounge','piano','keys','jazz','노스 테라스'],['carnival','wheel','관람차','bay','bayfront','fairground']
 ];
 const other=[['bridge','메리디안 다리','river','strait'],['cinema','movie','야외 극장','theater','theatre','paradise','파라다이스 부두','movies','서쪽 부두'],['wick','윅 라이트','lighthouse','beacon','동쪽 부두','등대']];
 // Damerau distance bounded to one misspelling. Exact phrases always take
 // precedence, so "park" will never steal a destination from "올드 포트".
 function similar(a,b){
    if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1)return false;
    if(a.length<b.length)return similar(b,a);
    let k=0;while(k<a.length&&a[k]===b[k])k++;
    if(a.length===b.length)return a.slice(k+1)===b.slice(k+1)||a[k+1]===b[k]&&a[k]===b[k+1]&&a.slice(k+2)===b.slice(k+2);
    return a.slice(k+1)===b.slice(k)
 }
 function match(g,q){
    const code=q.match(/\b([a-e])\s*([1-6])\b/);
    if(code)return {n:(+code[2]-1)*5+code[1].charCodeAt(0)-97};
    let best=null,quality=0;
    function consider(str,obj,bonus=0){
       const s=normal(str);
       if(!s)return;
       const value=has(q,s)?10+s.length+bonus:!s.includes(' ')&&q.split(' ').some(v=>similar(s,v))?2.5:0;
       if(value>quality){best=obj;quality=value}
    }
    for(let n=0;n<30;n++){
       const name=C.name(n);
       consider(name,{n},2);
       const lead=normal(name).split(' ')[0];
       if(lead.length>5&&lead!=='platform')consider(lead,{n})
    }
    for(let i=0;i<3;i++)for(let s of other[i])consider(s,{n:i+30},1);
    for(let i=0;i<14;i++){
       const list=R.spots.filter(p=>g.s.slots[p.n]===i);
       const distance=p=>g.trip?F.length(p,g.trip):p.n;
       const n=list.length?list.sort((a,b)=>distance(a)-distance(b))[0].n:null;
       const obj={n,id:i};
       for(const s of [Sky.panels.nameOf(i),Sky.places.name(i),...extra[i]])consider(s,obj);
       const host={...obj,host:true};
       consider(C.full(i),host,2);consider(Sky.dotModel.cast[i].name,host);
       if(![2,3,7,9,13].includes(i))consider(C.hosts[i][0],host)
    }
    if(!best&&/\b(there|that place|that one|it|last stop|same place|them)\b/.test(q)&&g.shift?.where!=null)best={n:g.shift.where};
    return best
 }
 function where(g,n){
    const r=g.trip,v=F.address(g,n);
    if(!r)return '목표: '+short(n)+'. 지도에 있어요.';
    const d=F.length(r,v);
    if(n===A.locate(r)||d<1.19)return '여기가 네 자리야.';
    return '방향 '+F.bearing(r,v)+', 약 '+Math.round(d*17)+' m 떨어져 있어요.'
 }
 function brief(g,n,clue=false){
    const id=g.s.slots[n],room=id>=0?Sky.places.name(id):null;
    F.memory(g).where=n;
    const visit=room?action('만나기 '+Sky.dotModel.cast[id].name,'meet',{n}):null;
    const title=point(n)||short(n)+' · '+C.name(n);
    const fact=n===30?'가장 좋은 풍경은 푸른 시간이야. T로 조명을 바꿔 봐.':
      n===31?'영사기사가 마지막 다리 뒤에서 미스터리 영화를 틀고 있어.':
      n===32?'모터보트로 동쪽 다리를 지나가 봐. 등불 회랑에서 해협이 다 보여.':
      clue?C.streets[n][1]:room?C.full(id)+'은 '+room+'에서 일해요.':A.mapName(g.s,n)+' 돌아갈 여유가 있어요.';
    return response(title+'. '+fact+' '+where(g,n),ride(n,n>30?'boat':undefined),scout(n),visit||map())
 }
 // Finch can look up a real letter, the next unlocked request and the
 // current district card. Guests never inherit a stranger's correspondence.
 function mailbag(g,q){
    const p=g.post,B=Sky.postbag,T=Sky.letters;
    if(!p||!T?.native(g))return null;
    const named=B.stories.findIndex(v=>has(q,v.lead.toLowerCase())||has(q,v.lead.toLowerCase()+'s')||has(q,normal(v.title)));
    const byPlace=p.order.find(k=>{
       const name=normal(B.choice(k).place);
       return has(q,name)||name.startsWith('the ')&&has(q,name.slice(4))
    });
    const memory=/\b(who (remembers|knows|misses|wrote to|did i help)|does anyone remember|last city|old city|last time|old friends|what do you remember|my choices|memories|opening day|street carts?|pop up|who visited)\b/.test(q);
    const favor=/\b(favou?rs?|invites?|my invitation|invited)\b/.test(q);
    const called=p.invite>=0&&p.marks[p.invite];
    const picked=named>=0?named:byPlace!=null?B.owner(byPlace):
       (memory||favor)&&called?B.owner(p.invite):memory&&p.order.length?B.owner(p.order[0]):-1;
    const ferry=/\b(ferry|piers|night line|night shift|river taxi)\b/.test(q);
    if(picked<0&&!memory&&!favor&&!ferry&&!/\b(letters?|waterfront stamps?|replies|postbag|who wrote|post office|my mail|memories|my neighbors|my neighbours|residents|my favor|my favour|lantern night)\b/.test(q)&&!/(편지|우편|답장|부두|이웃|기억|엽서|등불|주민|소식)/.test(q))return null;
    const next=B.pending(p),active=B.owner(p.active);
    const i=picked>=0?picked:active>=0?active:next>=0?next:p.order.length?B.owner(p.order[0]):0;
    const album=action('모든 편지','letters',{i:-1,tab:'list'});
    const open=(i,tab='')=>action('읽기 '+B.person(i),'letters',{i,tab});
    const shore=i=>action('부두 방문','pier',{i});
    const k=B.latest(p,i),who=B.person(i),count=B.count(p);
    if(ferry||has(q,'등불의 밤')){
       const festival=count===6?'오늘 밤은 등불의 밤이야. 이웃들이 불꽃을 준비했어.':'등불의 밤을 위해 부두 여섯 곳에 불을 밝히세요.';
       if(count<2)return response('이웃 둘이면 밤 페리를 띄울 수 있어요. '+(count?'부두가 하나뿐이야. 다른 편지를 해 봐.':'편지 두 통에 답하면 부두가 둘 열려.'),open(i),album);
       const first=k>=0?i:B.owner(p.order[0]);
       return response('내 페리가 잇는 곳: 부두 '+count+'곳. '+B.person(first)+'의 부두에서 페리를 누르거나 Z를 누르세요. '+festival,shore(first),album,menu())
    }
    if(memory&&count===0&&picked<0)return response('에코, 클로버, 틱이 네 답장을 기다려. 편지를 골라 봐. 어떻게 돕든 새 장소는 다음 도시까지 함께 가.',open(0),open(2),open(4));
    if(called&&B.owner(p.invite)===i&&(memory||favor||p.active<0&&byPlace==null)){
       const j=p.invite,a=g.s.opening,item=B.carts[j][0],plan=R.cards[B.choice(j).card].name;
       if(a&&a.k===j){
          const slot=short(a.n);
          return response(who+'이 '+item+'을 '+plan+'('+slot+')에 가져왔어요. “'+B.counter(p,j)+'”',action('만나기 '+who,'opening',{k:j}),shore(i),album)
       }
       if(favor||memory)return response(who+'이 '+plan+'을 보냈어요. 하나를 짓고 찾아보세요: '+item+' 그 거리에 있어요. 탐험 판마다 호의는 한 번이에요.',open(i),album,build())
    }
    if(!B.unlocked(p,i))return response(who+' 기다리는 중: '+B.person(i-1)+'. 그 편지부터 답해 봐. 어느 쪽이든 괜찮아.',open(i-1),album);
    if(p.active>=0&&i===active&&(!memory||k<0)){
       const k=p.active,v=B.choice(k),n=T.existing(g,k);
       const tip=k&1?v.task+' 편지를 열면 여정을 다시 시작해요.':
          n>=0?'지은 곳: '+short(n)+'. 편지를 열고 방문하세요: '+T.targets[i]+'에서 '+v.inside+'를 고르세요.':
          R.openCity(g.s)?'고르기 '+R.cards[v.venue].name+' 무료 목록에 있어요. '+v.task:
          v.task+' '+(g.s.deck[0]===v.venue?'그건 네 손에 있어.':g.s.deck[1]===v.venue&&!g.s.swapped?'지금 교체하면 돼.':'나올 때까지 패스하거나 지어.');
       return response(who+' 도움이 필요해요. '+tip,open(i),album,build())
    }
    if(k>=0){
       const v=B.choice(k);
       if(byPlace!=null&&B.owner(byPlace)===i&&byPlace!==k){
          const dest=B.choice(byPlace).place;
          return response(dest+' 앨범에 있어요. '+v.place+' 오늘 그 부두에 있어요. 답장을 넘기면 예전 장소로 돌아가요.',open(i),shore(i),album)
       }
       if(favor&&T.canFavor(g,k))return response('답장 열기: '+who+' 그리고 부탁해요: '+R.cards[v.card].name+'. 평소 값을 내면 돼요. '+who+' 가져올 거예요: '+B.carts[k][0]+' 지을 때.',open(i),album,build());
       const fact=T.canFavor(g,k)?' 이번 판에 불러올 수 있어요: '+R.cards[v.card].name+'.':'';
       return response(who+'이 기억해요. “'+B.recall(p,k)+'” '+v.place+'에서 만나요, '+short(Sky.quay.piers[i].n)+'.'+fact,shore(i),open(i),album)
    }
    const a=B.stories[i].choices;
    return response(who+' 당신에게 편지를 썼어요. '+a[0].task+' 아니면 다른 경로로 가도 돼요. '+a[1].task,open(i),album,build())
 }
 function hostReply(g,p){
    if(p.n==null)return response(C.full(p.id)+' 기다리는 중: '+Sky.panels.nameOf(p.id)+' 열려면. 그 구역을 짓거나, 일일권으로 도시 전체를 둘러보세요.',build(),jobs(),here());
    const n=p.n,i=g.s.slots[n];
    if(i==null||i<0)return brief(g,n);
    F.memory(g).where=n;
    return response(C.full(i)+' · '+Sky.dotModel.cast[i].job+' at '+short(n)+'. “'+C.hosts[i][1]+'”',
       action('만나기 '+Sky.dotModel.cast[i].name,'meet',{n}),ride(n),scout(n))
 }
 const routes=[
    /\b(moped|vespa|scooter|roman spring|motorbike)\b/,
    /\b(boat|motorboat|boating|skiff|ship|launch|sail|amity belle|jetski)\b/,
    /\b(plane|plane ride|fly|flying|floatplane|airplane|aeroplane|crimson tern|seaplane)\b/,
    /\b(bus|coach|line 88|double decker)\b/,
    /\b(cab|taxi|checkmate|car|drive|driving|uber)\b/,
    /\b(cycling|bike|bicycle|cycle|moon basket)\b/
 ];
 function vehicle(q){
    const i=routes.findIndex(p=>p.test(q));return i>=0?H.fleet[i].kind:/\b(foot|walk|walking)\b/.test(q)?'walk':null
 }
 function recommendations(g){
    const a=F.memory(g),r=g.trip,j=a.job;
    if(j)return next(g);
    if(g.post?.active>=0&&Sky.letters?.native(g))return mailbag(g,'내 편지');
    if(a.bird?.task==='scout'||a.bird?.task==='wait')return response('지켜보는 중 '+a.bird.goal.name+'. '+where(g,a.bird.goal.n),ride(a.bird.goal.n),text('다시 와'),here());
    if(r){
       const n=A.locate(r),h=H.current(g);
       if(h==='boat')return response('다리 너머 등불 둘. 서쪽은 극장, 동쪽은 등대야. 어느 쪽으로 갈까?',text('서쪽 부두'),text('윅 라이트'),jobs());
       if(h==='plane')return response('위쪽 공기는 어때? 내가 먼저 날아가 줄 수 있어. 격자 칸을 말하거나 우편 비행을 부탁해.',text('C5 정찰'),text('항공 우편'),here());
       if(n>=0)return brief(g,n)
    }
    return response('시 우편국 핀치 나인입니다. 다음 건설을 살피거나, 거리를 정찰하거나, 배달을 나눌 수 있어요. 무엇을 도와드릴까요?',build(),tasks(),text('수도원 찾기','수도원이 어디야?'))
 }
 function next(g){
    const j=J.job(g),p=J.next(g);
    if(!j)return response('라디오에 일감은 없어. 원할 때 맡아. 느긋한 운행도 표를 벌어.',jobs(),menu(),works());
    if(!p)return response('내 소포가 마지막이야. 라디오를 닫으면 내가 비행을 마칠게.',still(),text('다시 와'));
    const spec=J.jobs[j.id],heading=j.id===5&&!j.hint?p.clue:spec.name+'. 다음은, '+p.name+'.';
    const message=j.id===5&&!j.hint?'네가 물을 때까지 답은 날개 밑에 두고 있을게.':j.id===3&&j.remote>=0?'갖고 있어요 '+short(j.goals[j.remote].n)+'.':J.action(g)+' Z로.';
    return response(heading+' '+message,action(J.action(g),'jobAct'),j.id===3&&!j.used?tasks():j.id===5&&!j.hint?text('힌트 보기'):text('게임 방법','내 일감은 어떻게 끝내?'),still())
 }
 function deliver(g,p){
    const j=J.job(g);
    if(j?.id!==3)return response('두 번의 여정이라는 일감을 맡아 봐. 소포 세 개를 받을 거야. 어느 정류장을 맡을지 말해 줘. 아니면 내가 가장 먼 곳으로 고를게.',
       action('같이 하기','job',{i:3}),jobs(),here());
    if(j.used){
       if(j.remote>=0)return response('저는 '+j.goals[j.remote].name+'. 내가 나는 동안 다른 정류장을 맡아도 돼.',post(),text('다시 와'),still());
       return response('내 가방은 비었어. 나머지는 네가 맡아.',post(),still())
    }
    if(p?.n!=null&&!J.options(g).some(v=>v.n===p.n)){
       return response('그건 목록에 없어. 이 중 하나를 맡을게.',...J.options(g).map(v=>text(short(v.n),'배달지: '+short(v.n))))
    }
    if(!J.send(g,p?.n))return next(g);
    const v=j.goals[j.remote],tag=short(v.n);
    const len=F.memory(g).bird.journey.reduce((n,v,i,a)=>i?n+F.length(a[i-1],v):0,0);
    F.memory(g).reason='지금 타는 것까지 넣어 우리 경로를 둘 다 계산했어요. 내 비행 구간: '+tag+', 약 '+Math.round(17*len)+' m.';
    return response('제가 맡을게요. '+tag+' 항공으로.'+(J.next(g)?' 다음 정류장은 '+J.next(g).name+'.':' 마지막 소포예요.')+' 라디오를 닫으면 출발할게요.',
       still(),why(),post())
 }
 function recommend(g,q){
    const focus=/\b(goal|project|win|victory|utopia)\b|사업|프로젝트|유토피아|승리|이겨/.test(q)?'project':/\b(cash|budget|money|income|economy|tax)\b|현금|예산|수입|벌어|돈/.test(q)?'cash':
       /\b(grid|energy|power|electricity|blackout)\b|전력|에너지/.test(q)?'grid':/\b(trust|confidence|satisfaction)\b|신뢰/.test(q)?'trust':
       /\b(jams?|traffic|transport|congestion)\b|통행|교통|혼잡/.test(q)?'jams':/\b(ideas|research|science)\b|아이디어|연구/.test(q)?'ideas':'';
    const m=F.memory(g),v=Sky.adviser.suggest(g,focus);m.reason=v.why;
    return response(v.line,v.offer?action('선택 '+short(v.site),v.offer,{n:v.site,id:v.id}):null,v.why&&why(),
       g.homeBoard?text('사업 확인','이 사업은 어떻게 이겨?'):text('일일 수입','하루에 얼마 벌어?'))
 }
 function startScout(g,n){
    if(n==null)return response('거리나 목적지, 아니면 B4 같은 칸을 말해. 지붕 위 경로를 찾아 줄게.',text('B4 정찰'),text('C5 정찰'),text('부두 정찰','파라다이스 부두 정찰'));
    const m=F.memory(g);m.where=n;
    if(!g.trip)A.enter(g);
    if(g.trip.ride?.pier||g.trip.ride?.tower)A.toggle(g,'ride');
    if(g.trip.room)Sky.places.exit(g);
    if(g.trip.meet)A.visit(g,g.trip.meet.n);
    const v=F.address(g,n);
    if(!F.dispatch(g,v))return response('소포를 나르는 중이야. 경로를 바꾸려면 먼저 다시 불러 줘.',text('다시 와'),post(),still());
    const b=m.bird,secs=Math.ceil(b.journey.reduce((s,p,i,a)=>s+(i?Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y,p.z-a[i-1].z):0),0)/F.speed(g));
    m.reason='지붕과 첨탑을 피해 깨끗한 길을 찾았어. 작은 지도에 목적지를 표시해 뒀어.';
    return response('정찰할게요. '+v.name+', 거기서 기다릴게요. 약 '+Math.max(1,secs)+'초 걸려요. 라디오를 닫으면 출발해요.',still(),ride(n,n>30?'boat':undefined),why())
 }
 function secret(g){
    const m=F.memory(g);
    const tips=[
       ['타이드글래스 수도원 안에서 시계를 세 번 감아. 새로 오르는 길이 열려. 종 다섯 개가 기다리고 있어.',16],
       ['서쪽 부두 영사기사는 이야기와 표를 바꿔. 마지막 다리 너머로 배를 타고 가 봐.',31],
       ['달빛 아래 버려진 자전거? 현장 기록 페이지의 그림을 찾아봐. 도시에는 연필 지도가 따로 있어.',29],
       ['주민에게 세 번째로 손을 흔들어 달라고 해 봐. 세 번째 대답은 늘 영화 이야기야.',12],
       ['돌 미로는 걸어서 시작하는 경주야. 등불이 나가는 길을 알려 줘.',28],
       ['모형 전시실에서 작은 구역을 누르면 바로 그 안으로 걸어 들어가.',17],
       ['예산 대부분은 벽돌로 가. 어차피 쌓였을 벽돌은 장부를 따로 적어 두지.',17]
    ];
    m.secret=((m.secret??-1)+1)%tips.length;
    const [body,n]=tips[m.secret];m.where=n;
    return response(body,ride(n,n===31?'boat':undefined),text('하나 더','다른 비밀'),here())
 }
 const jobWords=[/\b(passenger|bus route|last connection|late shift)\b/,/\b(lost cut|salvage|film can|reel hunt)\b/,
    /\b(air mail|airmail|sky gates?|gate run|mail run)\b/,/\b(two trips|team up|couriers?)\b/,/\b(shared taxi|long way|taxi run|taxi job)\b/,/\b(photo hunt|location scout|film locations?)\b/];
 // The radio parses Korean as well as English, so the prefilled questions
 // above and anything typed in Korean still find the same intents.
 function korean(g,q){
    const m=F.memory(g),r=g.trip,j=J.job(g),p=match(g,q),n=p?.n,alias=m.nick?', '+m.nick:'';
    if(/^(왜|어째서)/.test(q)&&m.reason)return response(m.reason,build(),here(),j?post():jobs());
    if(/하루에 얼마|수입|벌어|현금|예산/.test(q))return recommend(g,q);
    if(/사업|프로젝트|유토피아|이겨|승리|연구|전략|다음엔 뭘|뭘 지어|무엇을 지어|지어야|추천/.test(q))return recommend(g,q);
    if(/어떻게 끝내|내 일감|힌트|다음 정류장|목적지|뭐 해야/.test(q))return j?next(g):response('라디오에 일감은 없어. 원할 때 맡아. 느긋한 운행도 표를 벌어.',jobs(),menu(),works());
    if(/소포|택배|배달|나눠|대신 맡|같이 하/.test(q))return deliver(g,p);
    if(/정찰|먼저 가|찾아 ?줘|찾아봐|표시해/.test(q))return startScout(g,n??m.where);
    if(/비밀|숨은|이야기 하나/.test(q))return secret(g);
    if(/퀴즈|수수께끼/.test(q))return response('필름 조각 여섯, 이 거리에 관한 이야기 여섯. 하나만 맞히면 표를 줘.',action('영화 퀴즈','quiz'),text('극장 찾기'),scare());
    if(/고마|감사/.test(q))return response('언제든'+alias+'. 너는 거리를 따뜻하게, 나는 하늘을 볼게.',r?still():menu(),j?post():scare(),build());
    if(/^(안녕|하이|헬로|반가)/.test(q))return response('안녕'+alias+'. '+(j?'경로는 어때?':'핀치 나인입니다. 이 주파수에 도시 전체가 잡힙니다.'),j?post():here(),build(),tasks());
    if(/어떻게 해|조작|규칙|게임 방법|하는 법/.test(q))return response('오른쪽으로 밀면 건설, 왼쪽으로 밀면 패스야. 진행도 100이면 유토피아가 열려. 거리에서는 WASD나 스틱으로 움직이고, L로 라디오를 열어.',build(),menu(),jobs());
    if(/다시 와|계속 둘러보기/.test(q))return response('여기 있을게. 필요하면 불러 줘.',r?still():menu(),j?post():here());
    if(/일감|일자리|알바/.test(q)){
       const i=J.jobs.findIndex(z=>z.name&&q.includes(z.name.toLowerCase()));
       if(i>=0)return response(J.jobs[i].name+'. '+J.jobs[i].line+' '+J.jobs[i].pay+' 표에 보너스까지.',action(j?.id===i?'내 경로':'일감 맡기',j?.id===i?'close':'job',{i}),jobs(),menu());
       return j?next(g):response('게시판에 일감이 여섯 개야. 탁 트인 물길, 짧은 비행, 아니면 다른 배달부와의 경주?',text('인양'),text('항공 우편'),tasks());
    }
    if(/누구|만나|주민|주인|에코|오트|클로버|틱|선데이/.test(q)){
       if(p?.host)return hostReply(g,p);
       const a=r?A.locate(r):17;
       return hostReply(g,{n:g.s.slots[a]>=0?a:17})
    }
    if(/탈것|자전거|보트|비행기|택시|버스|스쿠터|모터/.test(q)){
       const kind=vehicle(q);
       if(kind){const v=H.byKind[kind];return response(v?v.name+' · '+v.label+'. '+v.blurb:'가장 가까운 걸을 수 있는 거리에 내릴게.',action(v?'타기 '+v.label.toLowerCase():'걸어서 가기','ride',{kind}),menu(),jobs())}
    }
    if(p&&n!=null){
       if(/가 ?줘|데려다|방문|경로|이동|안내|어디야|어디 있어|찾기/.test(q)){
          m.where=n;
          const type=kindOf(n);
          return response('경로를 잡았어요: '+C.name(n)+'. '+where(g,n)+' 조종하면 조종권이 돌아와요.',ride(n,type),scout(n),map())
       }
       return brief(g,n)
    }
    if(/여긴|주변|근처|여기|어디/.test(q)){
       const a=r?A.locate(r):g.site;
       return a>=0?brief(g,a,true):brief(g,30,true)
    }
    return null
 }
 function kindOf(n){return n>=31?'boat':null}
 function resolve(g,raw){
    const m=F.memory(g),q=normal(raw),r=g.trip,j=J.job(g),s=r?.home||g.s;
    const alias=m.nick?', '+m.nick:'';
    if(!q)return recommendations(g);
    if(!q.startsWith('call me ')&&!q.startsWith('내 이름은 ')&&!q.startsWith('im called ')){
       const mail=mailbag(g,q);if(mail)return mail
    }
    const ko=korean(g,q);if(ko)return ko
    if(/^(hi|hey|hello|yo|hola|good (morning|evening)|hiya|hello there|sup)\b/.test(q)&&q.split(' ').length<=3)return response('안녕'+alias+'. '+(j?'경로는 어때?':'핀치 나인입니다. 이 주파수에 도시 전체가 잡힙니다.'),j?post():here(),build(),tasks());
    if(/^(thanks?|thank you|good bird|cheers|nice)\b/.test(q))return response('언제든'+alias+'. 너는 거리를 따뜻하게, 나는 하늘을 볼게.',r?still():menu(),j?post():scare(),build());
    if(/\b(what is my name|whats my name|remember me|who am i)\b/.test(q))return response(m.nick?'불러 달라고 한 이름: '+m.nick+'.':'방문자 배지에는 스카우트 문라이즈라고 적혀 있어. 이번 접속에서 바꾸려면 나 불러 줘와 별명을 말해.',here(),text('너는 누구야?'));
    if(/^(call me|my name is|im called)\s/.test(q)){
       const nick=q.replace(/^(call me|my name is|im called)\s/,'').slice(0,18).replace(/\b\w/g,v=>v.toUpperCase());
       m.nick=nick;return response('알겠어요, '+nick+'. 별명은 새로고침할 때까지 이 라디오에 남아.',here(),build(),jobs())
    }
    if(/^(why|explain|how did|reason|what makes)\b/.test(q)&&m.reason)return response(m.reason,build(),here(),j?post():jobs());
    if(/\b(who are you|what are you|are you real|your name|finch nine|are you (an? )?(ai|robot|human)|about you|yourself|how do you work)\b/.test(q))return response('시 우편 자동인형 핀치 나인입니다. 오프라인으로 경로를 짜고 건설을 비교합니다. 이 라디오는 도시에 관한 질문을 알아듣고, 새로고침하면 이 대화를 잊습니다.',tasks(),here(),build());
    if(/\b(follow me|stay with me|fly with me|join me|come back|return to me|recall|come here|come with|hide finch|go away|leave me|dismiss|go home|goodbye|unfollow|stop following)\b/.test(q)){
       const hush=/\b(hide|away|leave|dismiss|home|goodbye|unfollow|stop)\b/.test(q);
       if(!hush&&!r)A.enter(g);
       const parcel=m.bird?.task==='parcel';
       if(!hush)F.join(g);
       F.askBack(g,hush);
       return response((hush?'대기하고 있을게. 필요하면 불러 줘.':'네 날개 위에'+alias+'.')+(parcel?' 소포가 다시 목록에 올라왔어요.':''),r||!hush?still():menu(),j?post():here())
    }
    const p=match(g,q),kind=vehicle(q),n=p?.n;
    if(/\b(parcel|package|dispatch|handle|split|share|you take|you cover|deliver|drop off for me|cover the|take a stop)\b/.test(q)&&!has(q,'어떻게 해'))return deliver(g,p);
    if(/\b(another|other|switch|change|next) (destination|rider|passenger|stop|drop)\b/.test(q)&&!has(q,'내 다음')&&j&&J.list(g).length>1){J.pick(g);return next(g)}
    if(/\b(quit|cancel|pause|end|abandon)\b/.test(q)&&j)return response('네가 둘러보는 동안 마지막으로 마친 정류장에 자리를 잡아 둘게.',action('일감 멈춤','pause'),still());
    if(/\b(resume|continue|pick up where)\b/.test(q)&&g.service.paused&&!j){
       const id=g.service.paused.id;return response('체크포인트는 안전해요. 준비 완료: '+J.jobs[id].name+'?',action('일감 재개','job',{i:id,resume:true}),jobs())
    }
    if(/\b(hint|what do i do|what now|what next|my job|my next|objective|current job|status|help me finish|directions|to do|where next|whats next)\b/.test(q)&&j){
       const v=J.next(g);
       if(has(q,'hint')&&v&&j.id===5){
          j.hint=true;j.clean=false;j.assists=Math.max(1,j.assists);J.record(g,j);return brief(g,v.n,true)
       }
       return next(g)
    }
    if(/\b(how|help|finish|stuck|instructions)\b/.test(q)&&j&&!p&&/\b(job|mission|ride|play|controls|bus|trip|parcel|game|steer|stuck|route)\b/.test(q)){
       return response(J.jobs[j.id].line+' '+(j.id===2?'E로 상승, Q로 하강해요. Z는 다음 관문으로 날아가요.':'Z나 경로 버튼을 써요. 조종하면 자동항법이 풀려요.'),post(),j.id===3?tasks():menu(),still())
    }
    if(/\b(income|earning|earnings|per day|bank balance|cash flow)\b/.test(q)&&!g.homeBoard)return response('도시에는 '+R.money(s.budget)+'. 벌어오는 금액 '+R.money(R.income(s))+' 건설 하루당. 지금 카드를 패스하면 '+R.money(R.passGain(s))+'.',build(),works());
    if(/\b(what to build|build|building|next move|what move|next turn|best (plot|district|choice|card|site|move|strategy)|suggest|recommend|pass or|swap|finance|budget|cash|economy|money|expand|progress|income|charter|utopia|trust|project|research|traffic|jams?|win|power|grid|energy|advice|strategy|plan ahead)\b/.test(q)&&!/(where|take me|ride to|find|scout)\b/.test(q))return recommend(g,q);
    if(/\b(ticket|tickets|upgrade|perks|workshop|grant|spend|reward|score|earned|works)\b/.test(q)){
       return response('보유 표 '+g.service.bank+'장, 일감 '+g.service.trips+'번과 지역 발견에서 모았어요. 셋을 모으면 시 보조금, 넷이면 새 모터, 다섯이면 부둣가 조명이에요.',works(),jobs(),tasks())
    }
    if(/\b(riddle|trivia|pop quiz|quiz|test me|play a game|cinema club)\b/.test(q))return response('필름 조각 여섯, 이 거리에 관한 이야기 여섯. 하나만 맞히면 표를 줘.',action('영화 퀴즈','quiz'),text('극장 찾기'),scare());
    if(/\b(joke|make me laugh|funny)\b/.test(q))return response('의회가 어차피 버스를 탔을 승객을 세어 달라고 했어. 그들은 모두 가정의 정류장에서 내렸지.',tasks(),scare(),jobs());
    if(/\b(secret|secrets|easter egg|hidden|surprise|another|lore|joke|tell me a story)\b/.test(q))return secret(g);
    const i=jobWords.findIndex(rx=>rx.test(q));
    if(i>=0){const z=J.jobs[i];return response(z.name+'. '+z.line+' '+z.pay+' 표에 보너스까지.',action(j?.id===i?'내 경로':'일감 맡기',j?.id===i?'close':'job',{i}),jobs(),menu())}
    if(/\b(job|jobs|work|mission|missions|quest|quests|contract|gigs|gig|task|tasks|challenge|earn|fare)\b/.test(q))return j?next(g):response('게시판에 일감이 여섯 개야. 탁 트인 물길, 짧은 비행, 아니면 다른 배달부와의 경주?',text('인양'),text('항공 우편'),tasks());
    if(/\b(scout|fly ahead|go ahead|send finch|send you|check out|wait at|watch|mark|search for|investigate|go look|pin)\b/.test(q)&&!p?.host)return startScout(g,n??m.where);
    if(/\b(meet|talk to|speak|who|find a dot|where does)\b/.test(q)||p?.host){
       if(p&&(p.id!=null||p.n!=null))return hostReply(g,p);
       const a=r?A.locate(r):17;
       return hostReply(g,{n:g.s.slots[a]>=0?a:17})
    }
    if(p){
       if(n==null)return hostReply(g,p);
       m.where=n;
       const to=/\b(take me|go|taxi|route|visit|to|navigate|autopilot|auto|drive|fly|sail|lead me|ride|show|travel)\b/.test(q);
       if(to&&!/\b(where|what is|whats|how far)\b/.test(q)){
          const type=kind==='plane'||kind==='boat'?kind:n>=31?'boat':kind==='bus'?'bus':null;
          return response('경로를 잡았어요: '+C.name(n)+'. '+where(g,n)+' 조향하면 조종권이 돌아와요.',ride(n,type),scout(n),map())
       }
       return brief(g,n,has(q,'clue')||has(q,'story'))
    }
    if(/\b(where am i|near me|my location|whats here|around|nearby|around me|my street|this place|neighborhood|neighbourhood|explore|local|my position|clue)\b/.test(q)){
       const a=r?A.locate(r):g.site;
       if(a>=0)return brief(g,a,true);
       if(r?.craft?.kind==='boat')return brief(g,r.x<0?31:32);
       return brief(g,30,true)
    }
    if(/\b(autopilot|auto route|auto drive|take me|route|travel|directions|lead me|drive me|show me the way|go there|lets go)\b/.test(q)){
       if(j)return next(g);
       if(m.where!=null)return brief(g,m.where);
       return response('어느 쪽? C5 같은 칸이나 장소, 아니면 주민 이름을 말해 줘.',text('에코 찾기'),text('C5 방문'),map())
    }
    if(kind){
       const v=H.byKind[kind];
       return response(v?v.name+' · '+v.label+'. '+v.blurb:'가장 가까운 걸을 수 있는 거리에 내릴게.',action(v?'타기 '+v.label.toLowerCase():'걸어서 가기','ride',{kind}),menu(),jobs())
    }
    if(/\b(vehicle|vehicles|rides|transport|garage|ride|speed|wheels)\b/.test(q))return response('모든 탈것이 준비돼 있어. 도로에서는 택시나 버스, 오솔길에서는 스쿠터나 자전거, 도시 밖으로는 하늘길이나 물길을 써.',menu(),text('수상비행기'),text('모터보트'));
    if(/\b(how do i play|how to play|want to play|play this|game|rules|begin|start|controls|how do i move)\b/.test(q))return response('오른쪽으로 밀면 건설, 왼쪽으로 밀면 패스야. 진행도 100이면 유토피아가 열려. 거리에서는 WASD나 스틱으로 움직이고, L로 라디오를 열어.',build(),menu(),jobs());
    if(/\b(hi|hello|help|do|can|hey|finch|next|chat|options)\b/.test(q))return recommendations(g);
    return response('못 알아들었어. 어느 거리로든 경로를 잡거나, 배달을 나누거나, 도시 계획을 볼 수 있어. 이름이나 C5 같은 칸으로 다시 말해 봐.',text('관람차 찾기'),build(),tasks())
 }
 function answer(g,query){
    const m=F.memory(g);
    const question=String(query||'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,114);
    const reply=resolve(g,question);
    const it={question,...reply};
    m.chat.push(it);if(m.chat.length>10)m.chat.shift();
    Sky.game.cue(g,'ack');g.wire.change?.(g);return it
 }
 function execute(g,v){
    const m=F.memory(g);
    if(!v)return false;
    if(v.question){answer(g,v.question);return true}
    if(v.act==='tab')return Sky.radio.tab(g,v.i);
    if(v.act==='scout'){
       const res=startScout(g,v.n);
       m.chat.push({question:v.title,...res});if(m.chat.length>10)m.chat.shift();
       return true
    }
    if(v.act==='quiz')return Sky.radio.quiz(g);
    if(v.act==='job')return Sky.radio.accept(g,v.i,v.resume);
    if(v.act==='pause'){J.pause(g);Sky.options.close(g);Sky.game.note(g,'체크포인트 저장됨','ticket');return true}
    if(g.overlay)Sky.options.close(g);
    if(v.act==='close')return true;
    if(v.act==='letters')return Sky.letters.show(g,v.i,v.tab);
    if(v.act==='pier')return Sky.letters.visit(g,v.i);
    if(v.act==='opening')return Sky.letters.openShop(g,v.k);
    if(v.act==='jobAct')return J.press(g);
    if(v.act==='pinPlan'&&!g.trip&&!g.page&&!g.homeBoard){
       if(R.sites(g.s).some(p=>p.n===v.n)){
          Sky.game.chooseSite(g,v.n);Sky.game.note(g,'핀치가 표시한 '+short(v.n),'pin');return true
       }return false
    }
    if(v.act==='charterPlan'&&g.homeBoard&&!g.trip&&!g.council.page){
       g.council.plan=v.id;Sky.chamber.select(g,v.n);Sky.game.note(g,'계획 대상 '+short(v.n)+' selected','pin');return true
    }
    if(v.act==='ride')return H.take(g,v.kind);
    if(v.act==='meet'&&g.s.slots[v.n]>=0){
       if(g.trip?.guide||g.trip?.map)g.trip.guide=g.trip.map=false;
       return Sky.meet.open(g,v.n)
    }
    if(!g.trip)A.enter(g);
    if(v.act==='map'){
       if(!g.trip.map)A.toggle(g,'travel');
       if(m.where!=null&&m.where<=30)g.trip.selected=m.where;
       return true
    }
    if(v.act==='route'){
       m.where=v.n;
       if(v.kind&&v.kind!==H.current(g))H.take(g,v.kind);
       else if(!v.kind&&!g.trip.car&&!g.trip.craft)H.take(g,'car');
       const spot=F.address(g,v.n);
       if(!J.job(g))m.pin=spot;
       if(!m.bird)F.join(g);
       return J.assist(g,spot)
    }
    return false
 }
 return {normal,similar,match,resolve,answer,execute,recommendations,startScout,next,vehicle}
})();
