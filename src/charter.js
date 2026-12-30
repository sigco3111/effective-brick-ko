'use strict';
// An independent, replayable 4X campaign. R.spots is the very same street grid
// that the inhabitants, renderer and free-roam vehicles use.
Sky.charter=(()=>{
 const R=Sky.rules,S=R.spots,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const resources=[
   ['벽돌 점토','건설 비용이 $3M 줄어요.','점토 −$3M','#f7ae70','cube'],
   ['햇빛 능선','전력망에 전력 2를 더해요.','태양 +2','#ffdb61','sun'],
   ['과수원','라운드마다 신뢰 1을 더해요.','숲 +1','#bcf783','tree'],
   ['기록관','라운드마다 아이디어 1을 더해요.','잉크 +1','#94e4ff','book'],
   ['해안','라운드마다 $2M을 더해요.','항구 +$2M','#5ae3e0','water']
 ].map(([name,detail,short,tint,icon],id)=>({name,detail,short,tint,icon,id}));
 // Lanes used by each district are traced all the way to the nearest station.
 const plans=[
   [5, 1, 2,1,0,0,'붙어 있는 길드마다 $1M을 더해요.'],
   [7, 2,-2,2,0,-1,'길드마다 다음 건설 비용을 $1M씩, 최대 $3M까지 깎아요.'],
   [6, 1,-1,2,0,0,'이웃한 구역 종류마다 $1M을 벌어요.'],
   [8, 0,-1,1,1,1,'개장하면 신뢰 4를 얻어요. 중세 블록 옆이면 아이디어가 더 붙어요.'],
   [9, 0,-1,0,0,0,'주변 통근자를 역으로 모아요. 붐비는 노선마다 아이디어 +1.'],
   [6,-1, 0,1,0,2,'산업 부담을 상쇄해요. 파이낸스 옆이면 $1M이 더해져요.'],
   [9, 4,-2,3,0,-1,'공원 옆이면 신뢰 +1. 거래소는 전력으로 돌아가요.'],
   [12,1, 7,1,0,0,'전력망에 전력을 보태요. 랩 옆이면 전력 +2.'],
   [12,3,-3,0,1,-1,'동네 역이에요. 동맹 도시마다 $2M을 벌어요.'],
   [11,0,-3,2,3,0,'연구 캠퍼스예요. 발전소 옆이면 아이디어 +1.']
 ].map(([cost,cash,grid,trips,ideas,trust,detail],id)=>({id,...R.cards[id],cost,cash,grid,trips,ideas,trust,detail}));
 const facilities=[
   {name:'태양광 차양',short:'태양',icon:'sun',tint:'#ffe370',grid:2,detail:'붙어 있는 도로마다 차로 3, 전력 2, 라운드마다 $1M과 아이디어 1을 더해요.'},
   {name:'동네 의원',short:'의원',icon:'heart',tint:'#ffac99',grid:-1,detail:'돌보는 구역마다 신뢰 +1. 라운드마다 전력 1과 $1M이 들어요.'},
   {name:'공공 도서관',short:'도서관',icon:'book',tint:'#82deff',grid:-2,detail:'돌보는 구역마다 아이디어 +1. 라운드마다 전력 2와 $1M이 들어요.'}
 ];
 // A zoning permit is independent of construction. Air rights over the
 // central intersection create homes, shops or studios without replacing
 // the district or consuming another build. Every resident needs one real
 // job within two streets (bridges count twice), or on a direct cable line.
 const zones=[
   {name:'지우기',icon:'close',slots:0,grid:0,tint:'#e1e7e7',hint:'용도 지정을 해제해요. 구역과 공공 시설은 그대로 남아요.'},
   {name:'주거',icon:'city',slots:3,grid:-1,tint:'#ffc375',hint:'주민 셋. 일자리가 없는 주민마다 라운드마다 신뢰 1이 줄어요.'},
   {name:'상점',icon:'money',slots:3,grid:-1,tint:'#91f5d5',hint:'일자리 셋. 일하는 주민마다 $1M을 벌어요. 빈자리는 $1M이 들어요.'},
   {name:'작업실',icon:'idea',slots:2,grid:-2,tint:'#c6b4ff',hint:'일자리 둘. 일하는 주민마다 아이디어 1을 벌어요. 빈자리는 $1M이 들어요.'}
 ];
 const district=(c,n)=>S[n]?.core===-1&&c.owner[n]===0;
 const permit=(c,id)=>free(c)||!id?0:2;
 const employedGoal=4;
 function commuter(c,a,b){
    const t=S[a],k=S[b],distance=Math.abs(t.i-k.i)+Math.abs(t.j-k.j);
    const line=c.lines.findIndex(v=>v.includes(a)&&v.includes(b));
    if(line!==-1)return {line,via:-1,cost:1+Math.abs(c.lines[line].indexOf(a)-c.lines[line].indexOf(b))};
    if(distance>2)return null;
    if(t.neighbors.includes(b))return {line:-1,via:-1,cost:distance+6};
    const via=t.neighbors.find(j=>c.owner[j]===0&&k.neighbors.includes(j));
    return via==null?null:{line:-1,via,cost:8}
 }
 // Successive shortest augmenting paths, including reverse arcs. A Dot
 // with a choice of jobs can step aside for a neighbour with one option.
 // Maximise occupied jobs first, then minimise travel cost deterministically.
 function employment(c){
    const used=Array(30).fill(0),homes=[],work=[],links=[];
    const stats={used,homes:0,jobs:0,filled:0,links,rides:[0,0],cash:0,trust:0,grid:0,ideas:0};
    if(!c.zones)return stats;
    for(let n=0;n<30;n++){
       const id=c.zones[n];if(!id||!district(c,n))continue;
       const z=zones[id];stats.grid+=z.grid;
       if(id===1){homes.push(n);stats.homes+=z.slots}
       else{work.push(n);stats.jobs+=z.slots}
    }
    if(homes.length&&work.length){
       const graph=Array.from({length:32},()=>[]),direct=[];
       function link(a,b,cap,weight){
          const e={a,b,cap,weight},back={a:b,b:a,cap:0,weight:-weight,other:e};
          e.other=back;graph[a].push(e);graph[b].push(back);return e
       }
       for(const n of homes)link(30,n,zones[1].slots,0);
       for(const n of work)link(n,31,zones[c.zones[n]].slots,0);
       for(const a of homes)for(const b of work){
          const path=commuter(c,a,b);if(!path)continue;
          direct.push({a,b,path,e:link(a,b,3,path.cost)})
       }
       for(;;){
          const score=Array(32).fill(1e6),path=Array(32),queued=Array(32).fill(false),q=[30];
          score[30]=0;
          for(let j=0;j<q.length;j++){
             const v=q[j];queued[v]=false;
             for(const e of graph[v]){
                const next=score[v]+e.weight;
                if(e.cap<1||score[e.b]<=next)continue;
                score[e.b]=next;path[e.b]=e;
                if(!queued[e.b]){queued[e.b]=true;q.push(e.b)}
             }
          }
          if(!path[31])break;
          let flow=3;
          for(let n=31;n!==30;n=path[n].a)flow=Math.min(flow,path[n].cap);
          for(let n=31;n!==30;n=path[n].a){path[n].cap-=flow;path[n].other.cap+=flow}
          stats.filled+=flow
       }
       for(const {a,b,path,e} of direct)if(e.other.cap){
          const filled=e.other.cap;used[a]+=filled;used[b]+=filled;
          links.push({a,b,count:filled,line:path.line,via:path.via});
          if(path.line>=0)stats.rides[path.line]+=filled;
          if(c.zones[b]===2)stats.cash+=filled;else stats.ideas+=filled
       }
    }
    stats.cash-=stats.jobs-stats.filled;
    stats.trust=Math.floor(stats.filled/3)-(stats.homes-stats.filled);
    return stats
 }
 const facility=(c,n)=>c.retro[n]?facilities[c.facility?.[n]||0]:null;
 const fields=['교역','에너지','시빅'],tints=['#58dddb','#a7b3ff','#c9f873'];
 const tech=[
   ['강철 트러스',4,'새 구역마다 비용이 $2M 줄어요.'],
   ['직통 노선',8,'모든 거리에 차로가 2 늘어요. 역은 아이디어를 하나 더 만들어요.'],
   ['공동 시장',13,'동맹 도시마다 라운드마다 $3M을 내요. 열린 해협을 열 수 있어요.'],
   ['마이크로그리드',4,'방앗간과 태양광 발전소가 전력을 3씩 더 공급해요.'],
   ['정밀 조사',8,'라운드마다 어디든 무료 조사 두 번. 랩과 기록관은 아이디어를 하나 더 줘요.'],
   ['별 렌즈',13,'전력망 전체가 전력 4를 얻어요. 태양 왕관을 열 수 있어요.'],
   ['공공 부엌',4,'지금 신뢰 8을 얻고 라운드마다 1씩 더 얻어요.'],
   ['초록 거리',8,'공원이 교통 정류장이 되고 비용이 $2M 줄어요.'],
   ['시민 배당',13,'개조할 때마다 라운드마다 신뢰 1이 생겨요. 가든 유니언을 열 수 있어요.']
 ].map(([name,cost,desc],id)=>({id,name,cost,desc,req:id%3?id-1:-1,field:Math.floor(id/3)}));
 const taxes=[
   ['균형',0,0,0,'보너스도 부담금도 없어요.'],
   ['수출',4,0,-3,'+$4M, 라운드마다 신뢰 −3.'],
   ['아카데미',-3,2,0,'−$3M, 라운드마다 아이디어 +2.'],
   ['복지',-3,0,2,'−$3M, 라운드마다 신뢰 +2.']
 ].map(([name,cash,ideas,trust,desc])=>({name,cash,ideas,trust,desc}));
 const cities=[
   {name:'오커 웍스',short:'오커',tint:'#ffab69',trade:'배터리 사기',reward:'네 라운드 동안 전력 +4.',fee:4,pledge:'영구 전력 +4.',start:0,id:1,
     bio:'주물 공장 주인들. 광맥을 따라 움직이다 항구를 위해 이주했어요.'},
   {name:'바이올렛 키',short:'바이올렛',tint:'#d8a5ff',trade:'항해 후원',reward:'지금 아이디어 +5.',fee:5,pledge:'라운드마다 영구 아이디어 +2.',start:29,id:2,
     bio:'선원과 학자들. 해안을 살피고 도서관을 사들여요.'}
 ];
 // The two navies have separate cargo manifests. Choose the supplier by
 // developed shoreline, never by information still hidden by the survey fog.
 const orders=[
    [['겨울 곡물',0,2],['전지',7,1],['엔진 부품',1,0]],
    [['방문 학자',3,9],['철도 우편',4,6],['종자 교환',5,8]]
 ];
 const trades=c=>c.hard?3:2;
 const shipment=(c,i)=>orders[i][Math.floor(rng(c.seed,i,491)*orders[i].length)];
 const shippingTypes=(c,i)=>shipment(c,i).slice(1);
 function shipping(c,i){
    const r=c.rivals[i],offer=shipment(c,i);
    const types=offer.slice(1),ports=[],available=[];
    for(const p of S){
       if(!p.water||p.core>=0)continue;
       const n=p.n;
       if(c.owner[n]===0&&types.includes(c.slots[n]))ports.push(n);
       if(c.owner[n]===-1&&frontier(c,n))available.push(n)
    }
    const select=ports[0]??-1;
    const quote=(n,id)=>price(c,n,id);
    const slot=available.find(n=>c.seen[n])??available[0]??-1;
    const id=slot<0?types[0]:quote(slot,types[1])<quote(slot,types[0])?types[1]:types[0];
    return {title:offer[0],types,ports,select,slot,id,live:r.pier>=0}
 }
 const goals=[
   ['열린 해협','두 해안의 상인을 하나로 모으세요.','link'],
   ['태양 왕관','두 번째 태양의 빛으로 도시를 돌리세요.','sun'],
   ['가든 유니언','점마다 초록 거리를 마련하세요.','tree']
 ].map(([name,desc,icon],id)=>({name,desc,id,icon}));
 const incidents=[
   ['만조','봄 조수가 밀려와요. 부두 부엌에 일손이 하나 더 필요해요.',
      ['홀 열기',-5,0,9],['마른 선석 경매',8,0,-4]],
   ['야간 근무','지친 기술자들이 지름길을 찾았어요. 그 이름은 특허 어딘가에 들어가야 해요.',
      ['공개 특허',0,4,2],['독점권',11,0,-2]],
   ['따뜻한 기계','마을 컴퓨터가 남는 열을 수영장으로 돌리거나 밤새 켜 둘 수 있어요.',
      ['수영장 데우기',-2,0,8],['시뮬레이션 돌리기',0,6,-2]],
   ['마지막 한 에이커','선의의 클럽이 과수원의 가치를 재겠다며 과수원을 사겠대요.',
      ['열매 지키기',-3,0,9],['가치 재기',6,3,-2]],
   ['다리 하나 더','문 앞에 다리 모형이 놓였어요. 청구서도 같이요.',
      ['시험 후원',-6,7,1],['작은 다리 팔기',8,0,0]],
   ['좋은 손에','은퇴한 지도 제작자가 지도책과 적잖은 재산을 도시에 남겼어요.',
      ['견습생 기르기',0,5,1],['유산 나누기',5,0,6]]
 ];
 const finds=[
   ['봉인된 가마',7,0,0],['별자리 탁자',0,4,0],['작은 도서관',0,2,3],
   ['가장 오래된 씨앗',0,0,7],['난파선',5,2,0],['첫 벽돌',3,1,4]
 ];
 function rng(seed,a,b=0){
    let v=(seed^Math.imul(a+31,0x91e10da5)^Math.imul(b+17,0xe52116fb))>>>0;
    v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);
    return ((v^(v>>>16))>>>0)/4294967296
 }
 function shuffle(c,values,tag){
    const a=values.slice();
    for(let i=a.length-1;i>0;i--){let j=Math.floor(rng(c.seed,i,tag)*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a
 }
 const other=(c,n)=>c.owner[n]>0?c.rivals[c.owner[n]-1]:null;
 const neighbor=(c,n,faction=0)=>S[n]?.neighbors.some(j=>c.owner[j]===faction);
 const frontier=(c,n)=>c.owner[n]===-1&&neighbor(c,n);
 const has=(c,i)=>c.tech.includes(i);
 const free=c=>c.phase==='win';
 const terminal=c=>c.phase==='lost';
 const allies=c=>c.rivals.filter(a=>a.allied).length;
 const sign=n=>(n>0?'+':'')+n;
 function gain(c,cash,ideas,trust){
    c.cash+=cash;c.ideas+=ideas;c.trust=clamp(c.trust+trust,0,100)
 }
 function delta(cash,ideas,trust){
    return [cash?(cash<0?'−':'+')+'$'+Math.abs(cash)+'M':'',ideas?sign(ideas)+' ideas':'',trust?sign(trust)+' trust':''].filter(Boolean).join('  ·  ')
 }
 const changes=(c,line)=>{c.log.unshift({round:c.turn,line});c.log.length=Math.min(c.log.length,24)};
 function draw(c,k=3){
    const next=[];
    for(let i=0;i<k;i++){
       if(!c.bag.length)c.bag=shuffle(c,plans.map(p=>p.id),100+c.pile++);
       let j=c.bag.findIndex(n=>!(k===3?next:c.hand).includes(n));
       if(j===-1){c.bag.push(...shuffle(c,plans.map(p=>p.id),100+c.pile++));j=c.bag.findIndex(n=>!(k===3?next:c.hand).includes(n))}
       next.push(c.bag.splice(j,1)[0])
    }
    return next
 }
 function fresh(seed=R.SEED,hard=false){
   const c={seed:seed>>>0,hard:!!hard,limit:hard?14:16,threat:hard?57:68,turn:1,phase:'play',reason:'',goal:-1,
     slots:S.map(p=>p.core),owner:S.map(p=>p.core===-1?-1:0),seen:S.map(p=>p.core!==-1),retro:S.map(()=>false),facility:S.map(()=>0),
     ground:[],relic:S.map(()=>-1),rivals:cities.map((r,i)=>({i,power:0,deals:0,allied:false,frozen:0,until:0,next:0,target:-1,pier:-1})),
     zones:S.map(()=>0),permit:-1,
     tax:0,tech:[],lines:[[],[]],amended:0,hand:[],bag:[],pile:1,redraw:false,cash:hard?18:22,ideas:2,trust:hard?55:63,scans:1,
     deck:[],event:-1,log:[],last:-1,rewards:[],history:[]};
   const a=shuffle(c,Array.from({length:20},(_,i)=>i%4),65);
   c.ground=S.map(p=>p.water?4:a.pop());
   for(const r of cities){c.slots[r.start]=r.id;c.owner[r.start]=r===cities[0]?1:2;c.seen[r.start]=true}
   const unowned=shuffle(c,S.filter(p=>c.owner[p.n]===-1).map(p=>p.n),82);
   for(let j=0;j<6;j++)c.relic[unowned[j]]=j;
   // Two first parcels show real yields. The rest must be explored.
   c.seen[18]=c.seen[11]=true;c.relic[18]=c.relic[11]=-1;
   c.deck=shuffle(c,incidents.map((_,i)=>i),97);
   c.hand=[0,4,6];c.bag=shuffle(c,plans.map(p=>p.id).filter(i=>!c.hand.includes(i)),7);
   changes(c,'헌장이 내려졌어요. 줄무늬 구획을 조사하거나 도시 블록 옆에 지으세요.');
   forecast(c);return c
 }
 // A line is a simple path through up to six districts. Base-31 digits
 // keep a public-works motion as compact as the other two-argument orders.
 function encodeLine(stops){return stops.reduce((v,n)=>v*31+n+1,0)}
 function decodeLine(code){
    if(!Number.isSafeInteger(code)||code<0||code>=31**6)return null;
    const stops=[];
    while(code>0){stops.unshift(code%31-1);code=Math.floor(code/31)}
    return stops
 }
 function validLine(c,a){
    return Array.isArray(a)&&a.length!==1&&a.length<=6&&new Set(a).size===a.length&&
           a.every((n,i)=>Number.isInteger(n)&&c.owner[n]===0&&(!i||S[a[i-1]].neighbors.includes(n)))
 }
 const serves=(a,j,n)=>{const k=a.indexOf(j);return k>=0&&(a[k+1]===n||a[k-1]===n)};
 function fare(c,i,a){
    return free(c)?0:a.filter((n,k)=>k&&!serves(c.lines[i],a[k-1],n)).length*(has(c,1)?1:2)
 }
 // Public services follow the road graph. Crossing the river uses both
 // steps. Old-town hubs conduct a service but do not consume it.
 function reach(c,n){
   const connected=i=>c.owner[i]===0;
   if(!connected(n))return [];
   const open=[n],cost=Array(30).fill(3);cost[n]=0;
   for(let q=0;q<open.length;q++){
      const j=open[q];
      if(cost[j]>=2)continue;
      for(const k of S[j].neighbors)if(connected(k)){
         const t=cost[j]+(Math.abs(S[j].j-S[k].j)===2?2:1);
         if(t<cost[k]){open.push(k);cost[k]=t}
      }
   }
   return S.filter(p=>p.core<0&&cost[p.n]<3).map(p=>p.n)
 }
 function coverage(c){
    const map=[[],Array(30).fill(0),Array(30).fill(0)];
    for(const p of S)if(c.retro[p.n]&&c.facility[p.n]){
       const layer=map[c.facility[p.n]];
       for(const n of reach(c,p.n))layer[n]++
    }
    return map
 }
 const solar=(c,n)=>c.retro[n]&&!c.facility[n];
 function capacity(c,j,n){
   return (Math.abs(S[j].j-S[n].j)===2?2:3)+(has(c,1)?2:0)+(solar(c,j)?3:0)+(solar(c,n)?3:0)+(serves(c.lines[0],j,n)?2:0)+(serves(c.lines[1],j,n)?2:0)
 }
 const station=(c,id)=>id>=10||id===4||id===8||id===5&&has(c,7);
 // Multi-source shortest paths. Split individual trips over equal routes, preferring
 // the link with most spare capacity. Never route traffic through another city.
 function routes(c){
   const d=Array(30).fill(99),q=[],edges=new Map(),loads=Array(30).fill(0);
   for(let i=0;i<30;i++)if(c.owner[i]===0&&station(c,c.slots[i])){q.push(i);d[i]=0}
   for(let k=0;k<q.length;k++){
      const j=q[k];
      for(const n of S[j].neighbors)if(c.owner[n]===0&&d[n]>d[j]+1){d[n]=d[j]+1;q.push(n)}
   }
   let jams=0,trips=0;
   for(let root of q.slice().reverse()){
      if(!d[root])continue;
      const count=plans[c.slots[root]]?.trips||0;
      trips+=count;
      for(let k=0;k<count;k++){
         let j=root;
         while(d[j]){
            let winner=null,slack=-1e3;
            for(let n of S[j].neighbors)if(d[n]===d[j]-1){
               const key=j*30+n;
               const e=edges.get(key)||{a:j,b:n,cap:capacity(c,j,n),used:0};
               if(e.cap-e.used>slack){winner=e;slack=e.cap-e.used}
            }
            if(!winner)break;
            const e=winner;e.used++;edges.set(e.a*30+e.b,e);
            if(e.used>e.cap)jams++;j=e.b;
            if(!d[j])loads[j]++
         }
      }
   }
   // Allocate the first two passengers on each serviced leg to its cable
   // car. Where lines overlap, the first car fills before the second.
   const riders=[0,0];
   for(const e of edges.values()){
      let left=e.used;
      for(let i=0;i<2;i++)if(serves(c.lines[i],e.a,e.b)){
         const aboard=Math.min(2,left);riders[i]+=aboard;left-=aboard
      }
   }
   return {edges:[...edges.values()],jams,loads,trips,d,riders}
 }
 function audit(c){
   const flow=routes(c),count=Array(10).fill(0),tax=taxes[c.tax],friends=allies(c);
   const r1=c.rivals[0],r2=c.rivals[1],exports=c.rivals.filter(a=>a.pier>=0).length*2;
   let grid=4+(r1.allied||r1.until>=c.turn?4:0)+(has(c,5)?4:0);
   let cash=4+exports+tax.cash+(has(c,2)?3*friends:0),ideas=1+tax.ideas+(r2.allied?2:0),trust=1+tax.trust+(has(c,6)?1:0),lots=0;
   const local=[],services=coverage(c);
   for(let n=0;n<30;n++){
      if(c.owner[n]!==0||c.slots[n]>=10)continue;
      const id=c.slots[n],plan=plans[id],tile=c.ground[n],work=facility(c,n),shade=work===facilities[0];
      count[id]++;lots++;
      const adj=S[n].neighbors.filter(i=>c.owner[i]===0).map(i=>c.slots[i]);
      let k=plan.cash+(tile===4?2:0)+(shade?1:work?-1:0);
      let w=plan.grid+(tile===1?2:0)+(work?.grid||0);
      let t=plan.trust+(tile===2?1:0)+(work&&has(c,8)?1:0)+(services[1][n]?1:0);
      let z=plan.ideas+(tile===3?(has(c,4)?2:1):0)+(shade?1:0)+(services[2][n]?1:0);
      if(id===0)k+=adj.filter(i=>i===1).length;
      if(id===2)k+=new Set(adj).size;
      if(id===3)z+=adj.filter(i=>i<4).length;
      if(id===4)z+=Math.min(3,Math.ceil(flow.loads[n]/3))+(has(c,1)?1:0);
      if(id===5&&adj.includes(6))k++;
      if(id===6&&adj.includes(5))t++;
      if(id===7&&adj.includes(9))w+=2;
      if((id===7||id===0)&&has(c,3))w+=3;
      if(id===8)k+=friends*2;
      if(id===9)z+=(adj.includes(7)?1:0)+(has(c,4)?1:0);
      cash+=k;grid+=w;trust+=t;ideas+=z;
      local[n]={cash:k,grid:w,trust:t,ideas:z,trips:flow.d[n]?plan.trips:0}
   }
   const workers=employment(c);
   cash+=workers.cash;grid+=workers.grid;trust+=workers.trust;ideas+=workers.ideas;
   // A direct-ride commuter adds one fare, irrespective of stops passed.
   for(let i=0;i<2;i++)flow.riders[i]+=workers.rides[i];
   let fares=0;
   for(let i=0;i<c.lines.length;i++)if(c.lines[i].length){
      const passengers=flow.riders[i];
      fares+=Math.floor(passengers/3)-1;
      if(passengers>=3)trust++
   }
   cash+=fares;
   const shortage=Math.max(0,-grid),upkeep=Math.floor(lots/3);
   const penalty=Math.min(14,shortage*2+flow.jams*2);
   cash-=upkeep+Math.min(10,flow.jams+shortage);
   trust-=penalty+upkeep;
   if(shortage>0)ideas=Math.ceil(ideas/2);
   return {...flow,workers,services,cash,grid,trust,ideas,fares,exports,shortage,upkeep,penalty,count,lots,local}
 }
 function projects(c,A=audit(c)){
    return goals.map(p=>{
       const req=(label,x,y)=>({label,val:x,need:y,ok:x>=y});
       const rows=[req('새 구역',A.lots,8),req(tech[2+3*p.id].name,+has(c,2+3*p.id),1)];
       if(p.id===0)rows.push(req('동맹 도시',allies(c),2),req('바자르, 파이낸스, 에어로포트',A.count[2]+A.count[6]+A.count[8],2));
       if(p.id===0&&c.hard)rows.push(req('두 도시의 항구 주문',c.rivals.filter(r=>r.pier>=0).length,2));
       if(p.id===1)rows.push(req('헬리오 구역',A.count[7],1),req('퀀텀 랩스',A.count[9],1),req('여유 전력',A.grid,6));
       if(p.id===2)rows.push(req('테라스 공원',A.count[5],2),req('신뢰',c.trust,85),req('과도한 교통',A.jams,0));
       if(p.id===2)rows[4].ok=A.jams===0;
       if(c.hard)rows.push(req('일하는 주민',A.workers.filled,employedGoal));
       const done=rows.filter(r=>r.ok).length;
       return {...p,rows,done,ready:done===rows.length}
    })
 }
 function price(c,n,id,A=audit(c)){
   if(free(c))return 0;
   const base=plans[id].cost;
   const catalog=c.hand.includes(id)?0:3;
   const discount=(c.ground[n]===0?3:0)+(has(c,0)?2:0)+(has(c,7)&&id===5?2:0)+Math.min(3,A.count[1]);
   return Math.max(1,base+catalog-discount)
 }
 const signPrice=(c,n)=>6+Math.floor((plans[c.slots[n]]?.cost||0)/2)+(other(c,n)?.allied?-4:0);
 function canScan(c,n){
   return Number.isInteger(n)&&c.owner[n]===-1&&!c.seen[n]&&(free(c)||has(c,4)||S[n].neighbors.some(i=>c.seen[i]&&c.owner[i]<=0))
 }
 const elig=(c,n)=>c.owner[n]===-1&&c.seen[n]&&(free(c)||frontier(c,n));
 function suggestion(c,id=c.hand[0]){
    const A=audit(c);
    const rank=n=>(c.rivals.some(r=>r.target===n)?9:0)+(c.ground[n]===1&&A.grid<3?7:0)+(c.ground[n]===3&&A.ideas<3?6:0)+(S[n].water?2:0)+(c.ground[n]===0?2:0)+S[n].neighbors.filter(i=>c.owner[i]===0).length;
    let options=S.map(p=>p.n).filter(n=>elig(c,n));
    if(!free(c)&&c.scans>0&&(!options.length||c.turn>1)){
       const targets=S.map(p=>p.n).filter(n=>frontier(c,n)&&canScan(c,n));
       if(targets.length)return targets.sort((a,b)=>S[b].neighbors.filter(i=>c.owner[i]===0).length-S[a].neighbors.filter(i=>c.owner[i]===0).length)[0]
    }
    if(!options.length)options=S.map(p=>p.n).filter(n=>canScan(c,n)&&frontier(c,n));
    if(!options.length)options=S.map(p=>p.n).filter(n=>c.owner[n]>0&&neighbor(c,n)&&!cities.some(q=>q.start===n));
    if(!options.length)return S.find(p=>c.owner[p.n]===0&&p.core<0)?.n??17;
    return options.sort((a,b)=>rank(b)-rank(a))[0]
 }
 function rivalsScore(c,r){
    if(r.allied||r.frozen>=c.turn)return 0;
    const holdings=c.owner.filter(a=>a===r.i+1).length;
    return (r.i===0?3:2)+Math.floor(holdings/2)+(r.i&&c.turn>=5?1:0)+(c.hard?1:0)
 }
 // Once announced a claim remains fixed until the deadline. Beating a
 // rival to its chosen plot cancels that expedition, including its bonus.
 function bounty(c,r){
   const n=r.target;
   if(n<0||r.allied||c.owner[n]!==-1||r.frozen>=c.turn)return 0;
   return (r.i?[3,4]:[0,1]).includes(c.ground[n])?(c.hard?4:2):0
 }
 function forecast(c){
   const reserved=[];
   for(const r of c.rivals){
      const i=r.i;
      if(r.allied||r.frozen>=c.turn||free(c)){r.target=-1;continue}
      if(r.due>=c.turn&&r.target>=0){
         if(c.owner[r.target]===-1)reserved.push(r.target);
         else{r.target=-1;r.denied=r.due}
         continue
      }
      if(r.denied>=c.turn)continue;
      r.target=-1;
      const rate=c.hard?2:3;
      // Each city has its own expansion clock, even if a route is blocked.
      r.due=c.turn+((rate-((c.turn+i+1)%rate))%rate);
      let best=-1e4;
      for(let n=0;n<30;n++){
         if(c.owner[n]!==-1||reserved.includes(n)||!neighbor(c,n,i+1))continue;
         const kind=c.ground[n],priority=i===0?[4,3,1,0,3]:[1,0,2,4,5];
         const score=priority[kind]+(frontier(c,n)?1.4:0)+rng(c.seed,n,314+i+c.turn)*2;
         if(score>best){r.target=n;best=score}
      }
      if(r.target>=0)reserved.push(r.target)
   }
 }
 function expand(c,r){
    const n=r.target;
    if(r.allied||r.frozen>=c.turn||r.due!==c.turn||n<0)return;
    if(c.owner[n]!==-1){changes(c,cities[r.i].short+' withdrew from '+S[n].name+'.');return}
    const bonus=bounty(c,r);r.power+=bonus;
    const id=r.i?[5,4,9,2,6]:[1,7,0,3,4];
    c.owner[n]=r.i+1;c.seen[n]=true;c.slots[n]=id[c.ground[n]];
    changes(c,cities[r.i].name+' opened '+plans[c.slots[n]].name+' at '+S[n].name+(bonus?' for +'+bonus+' mandate':'')+'.')
 }
 function loss(c,reason){
    c.phase='lost';c.reason=reason;changes(c,reason)
 }
 function found(c,i){
    c.phase='win';c.goal=i;c.seen.fill(true);c.event=-1;
    for(const r of c.rivals){r.allied=true;r.target=-1}
    changes(c,goals[i].name+' opened. All plans are free. The city is yours.')
 }
 function closeRound(c){
    if(free(c))return;
    const a=audit(c);
    gain(c,a.cash,a.ideas,a.trust);
    if(c.cash<0){c.trust=Math.max(0,c.trust+2*c.cash);c.cash=0}
    for(const r of c.rivals){r.power+=rivalsScore(c,r);expand(c,r)}
    if(!c.trust)return loss(c,'공적 신뢰가 바닥났어요. 고층을 짓기 전에 공원을 늘리거나 교통을 줄이세요.');
    const won=projects(c).find(v=>v.ready);
    const leader=c.rivals.find(r=>!r.allied&&r.power>=c.threat);
    if(c.turn===c.limit||leader){
       if(won)return found(c,won.id);
       return loss(c,leader?cities[leader.i].name+' 권한을 얻었어요. 협약이나 봉쇄로 경주를 늦추세요.':'권한이 만료됐어요. 마지막 라운드가 끝나기 전에 사업 하나를 마치세요.')
    }
    c.turn++;c.amended=0;c.permit=-1;c.scans=has(c,4)?2:1;c.redraw=false;
    c.hand=draw(c);c.event=c.turn%4===0?c.deck.shift():-1;
    forecast(c)
 }
 // A single validator powers tooltips, input, AI play tests and deterministic replay.
 function check(c,op,n,id){
    if(terminal(c))return '헌장이 끝났어요';
    if(!Number.isSafeInteger(n)||!Number.isSafeInteger(id))return '알 수 없는 계획';
    const site=S[n],r=c.rivals[n],p=tech[n];
    const needs=v=>v>c.cash?'필요 $'+(v-c.cash)+'M 더':'';
    if(free(c)&&op!=='build'&&op!=='retro'&&op!=='line'&&op!=='zone')return '유토피아가 열렸어요';
    switch(op){
       case 'zone':
          if(!district(c,n))return '새 구역 중 하나를 고르세요';
          if(!zones[id])return '알 수 없는 용도';
          if(!free(c)&&c.permit!==-1)return '다음 허가 라운드 '+(c.turn+1);
          if(c.zones[n]===id)return id?'이미 용도가 지정됐어요':'해제할 용도가 없어요';
          return needs(permit(c,id));
       case 'line':{
          if(n<0||n>1)return '알 수 없는 케이블 노선';
          if(c.amended&(1<<n)&&!free(c))return '다음 라운드에 다시 편집하세요';
          const a=decodeLine(id);
          if(!validLine(c,a))return a?.length===1?'두 번째 정류장을 고르세요':'이웃한 구역을 연결하세요';
          if(id===encodeLine(c.lines[n]))return '노선이 그대로예요';
          return needs(fare(c,n,a))
       }
       case 'build':
          if(!site||!plans[id]||site.core>=0)return '지을 수 있는 구획을 고르세요';
          if(free(c))return '';
          if(!c.seen[n])return '이 구획을 먼저 조사하세요';
          if(c.owner[n]!==-1)return '이미 쓰고 있는 구획이에요';
          if(!frontier(c,n))return '먼저 내 도시와 연결하세요';
          return needs(price(c,n,id));
       case 'scan':
          if(!canScan(c,n))return '이웃 구획을 먼저 살피세요';
          return needs(c.scans?0:3);
       case 'swap':return c.redraw?'라운드마다 한 번 새로 뽑기':n<0||n>2?'카드를 고르세요':'';
       case 'retro':
          if(!site||site.core>=0||c.owner[n]!==0)return '내 구역 중 하나를 고르세요';
          if(!facilities[id])return '알 수 없는 서비스';
          if(c.retro[n]&&(!free(c)||id===c.facility[n]))return '이미 설치했어요';
          return needs(free(c)?0:6);
       case 'annex':
          if(!site||c.owner[n]<1||cities.some(q=>q.start===n))return '보호된 수도';
          if(!neighbor(c,n))return '먼저 그들의 경계에 닿으세요';
          return needs(signPrice(c,n));
       case 'study':
          if(!p||has(c,n))return '이미 익혔어요';
          if(p.req>=0&&!has(c,p.req))return '필요 '+tech[p.req].name;
          return p.cost>c.ideas?'필요 '+(p.cost-c.ideas)+' more ideas':'';
       case 'tax':return !taxes[n]||c.tax===n?'시행 중인 정책':'';
       case 'export':{
          if(!r||r.pier>=0)return '이미 배송 중이에요';
          if(r.allied)return '조약을 맺었어요';
          if(r.frozen>=c.turn)return '봉쇄가 진행 중이에요';
          if(r.power+4>=c.threat)return '권한을 잃게 돼요';
          if(!shipping(c,n).ports.includes(id))return '물 위의 공급자를 고르세요';
          return ''
       }
       case 'deal':case 'pact':case 'block':
          if(!r||r.allied)return '이미 동맹이에요';
          if(r.next>c.turn)return '사용 가능 라운드 '+r.next;
          if(op==='pact'&&c.hard&&r.pier<0)return '항구 주문을 먼저 공급하세요';
          if(op==='pact'&&r.deals<trades(c))return '필요 '+trades(c)+' trade credits';
          return needs(op==='pact'?8:op==='block'?4:cities[n].fee);
       case 'event':
          if(c.event<0||n!==0&&n!==1)return '계류 중인 안건이 없어요';
          return needs(-incidents[c.event][2+n][1]);
       case 'award':
          if(n<0||n>2||c.rewards.includes(n))return '이미 받았어요';
          return '';
       case 'found':return projects(c)[n]?.ready?'':'조건이 아직 안 갖춰졌어요';
       case 'grant':return '';
       default:return '알 수 없는 작업'
    }
 }
 function place(c,op,n,id){
    if(op==='build'){
       c.cash-=price(c,n,id);c.owner[n]=0;c.slots[n]=id;c.last=n;c.retro[n]=false;c.facility[n]=0;
       if(id===3&&!free(c))gain(c,0,0,4)
    }else if(op==='zone'){
       c.cash-=permit(c,id);c.zones[n]=id;c.last=n;
       if(!free(c))c.permit=n
    }else if(op==='retro'){
       c.cash-=free(c)?0:6;c.last=n;c.retro[n]=true;c.facility[n]=id
    }else if(op==='annex'){
       const q=other(c,n);
       c.cash-=signPrice(c,n);q.power=Math.max(0,q.power-6);q.deals=Math.max(0,q.deals-1);
       c.owner[n]=0;c.last=n
    }
 }
 // Impacts always reflect the new network, including displaced bottlenecks.
 function preview(c,op,n,id=0){
    const block=check(c,op,n,id);
    const sim={...c,slots:[...c.slots],owner:[...c.owner],zones:[...c.zones],retro:[...c.retro],facility:[...c.facility],rivals:c.rivals.map(r=>({...r}))};
    place(sim,op,n,id);
    const a=audit(sim),b=audit(c);
    return {block,cost:c.cash-sim.cash,a,
       balance:sim.cash+a.cash,confidence:clamp(sim.trust+a.trust+Math.min(0,sim.cash+a.cash)*2,0,100),
       cash:a.cash-b.cash,grid:a.grid-b.grid,ideas:a.ideas-b.ideas,jams:a.jams-b.jams,trust:a.trust-b.trust+sim.trust-c.trust}
 }
 function act(c,op,n=0,id=0){
    if(check(c,op,n,id))return false;
    let line='',advance=false;
    const site=S[n],r=c.rivals[n];
    switch(op){
       case 'zone':{
          place(c,op,n,id);
          const w=employment(c);
          line=site.name+' · '+(id?zones[id].name+' opened':'해제됨')+' · '+w.filled+' of '+w.homes+' 일하는 주민.';
          break
       }
       case 'line':{
          const a=decodeLine(id);
          c.cash-=fare(c,n,a);c.lines[n]=a;
          if(!free(c))c.amended|=1<<n;
          line=(n?'코랄':'제이드')+' line · '+(a.length?a.map(j=>S[j].name).join(' – '):'서비스가 닫혔어요.');
          break
       }
       case 'scan':{
          if(c.scans)c.scans--;else c.cash-=3;
          c.seen[n]=true;
          const f=finds[c.relic[n]];
          line=site.name+' · '+resources[c.ground[n]].name;
          if(f){gain(c,...f.slice(1));line+=' · '+f[0]+'  '+delta(...f.slice(1))}
          break
       }
       case 'build':case 'retro':case 'annex':
          place(c,op,n,id);advance=true;
          line=site.name+' · '+plans[c.slots[n]].name+({build:' opened',retro:' · '+(facilities[id]?.name||'공공 사업')+' installed',annex:' 도시에 합류했어요'})[op]+'.';break;
       case 'grant':
          gain(c,6,1,1);advance=true;line='시 보조금  +$6M · 아이디어 +1 · 신뢰 +1';break;
       case 'swap':
          c.hand[n]=draw(c,1)[0];c.redraw=true;line='새 계획 · '+plans[c.hand[n]].name;break;
       case 'tax':
          c.tax=n;line='정책 · '+taxes[n].name;break;
       case 'study':
          c.tech.push(n);c.ideas-=tech[n].cost;
          if(n===6)gain(c,0,0,8);
          if(n===4)c.scans++;
          line='연구 완료 '+tech[n].name+'.';break;
       case 'export':
          r.pier=id;r.deals++;r.power+=4;
          line=shipping(c,n).title+' from '+S[id].name+' · 라운드마다 +$2M · '+cities[n].short+' +4 mandate.';break;
       case 'deal':
          c.cash-=cities[n].fee;r.next=c.turn+2;r.deals++;
          if(n===0)r.until=Math.max(r.until,c.turn+3);else c.ideas+=5;
          line=cities[n].short+' · '+cities[n].reward;break;
       case 'block':
          c.cash-=4;r.frozen=c.turn+2;r.next=c.turn+3;r.pier=-1;r.deals=Math.max(0,r.deals-1);gain(c,0,0,-5);
          forecast(c);line='봉쇄 · '+cities[n].short+' 세 라운드를 잃어요.';break;
       case 'pact':
          c.cash-=8;r.allied=true;r.target=-1;line=cities[n].name+' 연방에 합류했어요.';break;
       case 'found':found(c,n);break;
       case 'event':{
          const choice=incidents[c.event][2+n];
          gain(c,...choice.slice(1));line=choice[0]+' · '+delta(...choice.slice(1));c.event=-1;break
       }
       case 'award':{
          const reward=[[0,4,0],[6,0,0],[0,0,7]][n];
          gain(c,...reward);c.rewards.push(n);line='현장 보너스 · '+delta(...reward);break
       }
    }
    if(line)changes(c,line);
    // Policy changes within the same round can be tried freely without bloating a save.
    if(op==='tax'){
       for(let i=c.history.length-1;i>=0;i--){
         if(['grant','build','annex','retro'].includes(c.history[i][0]))break;
         if(c.history[i][0]==='tax'){c.history.splice(i,1);break}
       }
       const last=c.history.findLast(q=>q[0]==='tax')?.[1]??0;
       if(n!==last)c.history.push([op,n,id])
    }else if(!free(c)||op==='found')c.history.push([op,n,id]);
    if(!c.trust&&!free(c))loss(c,'신뢰가 0이 되어 의회가 소환했어요.');
    else if(advance)closeRound(c);
    return true
 }
 // No world geometry or derived rates in saves. Validate moves with the same
 // deterministic rules as play. Snapshots bound history size in open-ended Utopia.
 function save(c){
    if(!c)return null;
    const end=c.history.findIndex(a=>a[0]==='found');
    const state={version:1,seed:c.seed,hard:c.hard,history:c.history.slice(0,end<0?Math.min(768,c.history.length):end+1)};
    if(free(c))state.end={zones:[...c.zones],slots:[...c.slots],retro:[...c.retro],facility:[...c.facility],owner:[...c.owner],lines:c.lines.map(a=>a.slice()),last:c.last};
    return state
 }
 function load(s){
    if(!s||s.version!==1||s.seed!==(s.seed>>>0)||!Array.isArray(s.history)||s.history.length>768)return null;
    const c=fresh(s.seed,s.hard===true);
    for(const move of s.history){
       if(!Array.isArray(move)||move.length!==3||typeof move[0]!=='string'||!act(c,...move))return null;
       if(free(c))break
    }
    if(free(c)&&s.end){
       const {slots,retro,owner,last,facility=Array(30).fill(0)}=s.end;
       if(!Array.isArray(facility)||facility.length!==30)return null;
       if(!Array.isArray(slots)||!Array.isArray(retro)||slots.length!==30||retro.length!==30)return null;
       for(let n=0;n<30;n++){
          const id=slots[n];
          if(!Number.isInteger(facility[n])||!facilities[facility[n]]||(!retro[n]&&facility[n]))return null;
          if(id!==c.slots[n]||retro[n]!==c.retro[n]||owner?.[n]!==c.owner[n]||facility[n]!==c.facility[n]){
             if(!Number.isInteger(id)||!plans[id]||S[n].core>=0||typeof retro[n]!=='boolean'||owner?.[n]!==0)return null;
             c.slots[n]=id;c.owner[n]=0;c.retro[n]=retro[n];c.facility[n]=facility[n]
          }
       }
       if(s.end.zones!=null){
          const a=s.end.zones;
          if(!Array.isArray(a)||a.length!==30||a.some((v,n)=>!Number.isInteger(v)||!zones[v]||v&&!district(c,n)))return null;
          c.zones=[...a]
       }
       if(s.end.lines!=null){
          if(!Array.isArray(s.end.lines)||s.end.lines.length!==2||!s.end.lines.every(a=>validLine(c,a)))return null;
          c.lines=s.end.lines.map(a=>a.slice())
       }
       if(Number.isInteger(last)&&S[last]&&c.slots[last]!==-1)c.last=last
    }
    return c
 }
 // The ordinary renderer sees exactly one continuous city of 30 parcels.
 function city(c){
    const s=R.fresh(c.seed,2);
    s.slots=c.slots.slice();
    s.time=c.turn-1;s.budget=c.cash;s.lastSite=c.last;s.stage=free(c)?3:c.turn<6?0:c.turn<11?1:2;
    s.progress=free(c)?100:Math.floor(100*(c.turn-1)/c.limit);
    for(const id of s.slots)if(id>=0&&id<10)s.levels[id]++;
    s.deck=[...c.hand];
    const A=audit(c);
    const strain=[...new Set(A.edges.filter(e=>e.used>e.cap).flatMap(e=>[e.a,e.b]))];
    s.charter={zones:[...c.zones],filled:A.workers.used,commutes:A.workers.links,lines:c.lines.map(a=>a.slice()),owner:[...c.owner],retro:[...c.retro],facility:[...c.facility],strain,goal:c.goal,
       allies:c.rivals.map(r=>r.allied),piers:c.rivals.map(r=>r.pier),shortage:A.shortage,tech:[...c.tech],tax:c.tax};
    return s
 }
 return {resources,plans,zones,district,employment,employedGoal,commuter,permit,trades,shipping,shippingTypes,bounty,facility,facilities,reach,coverage,fields,tints,tech,taxes,cities,goals,incidents,finds,sign,delta,
    encodeLine,decodeLine,validLine,fare,serves,capacity,other,neighbor,frontier,has,free,terminal,allies,fresh,routes,audit,projects,price,signPrice,
    canScan,elig,suggestion,rivalsScore,check,act,preview,save,load,city}
})();
