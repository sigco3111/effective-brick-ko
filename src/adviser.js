'use strict';
// Finch's planning desk has the same two face-up cards and visible sites as
// the mayor. Search over a copy of the run so a question cannot play a move.
Sky.adviser=(()=>{
 const R=Sky.rules,C=Sky.charter,T=Sky.atlas,code=n=>R.spots[n].name;
 const growth=s=>R.income(s)*1.14+Math.min(2,s.levels[4])*2.93+Math.min(3,s.levels[1])*1.087;
 function value(before,s,focus,moves){
    const finished=R.openCity(s),cleared=s.phase==='choose'||s.stage>before.stage;
    if(s.phase==='lost')return -1000+s.progress-s.time;
    const cash=focus==='cash'?.79:.22,tempo=R.discovery(s)?.6:1.21;
    return (finished?140:cleared?58:0)+(s.progress-before.progress)
       +cash*(Math.min(24,s.budget)-Math.min(24,before.budget))
       +.067*(s.budget-before.budget)+growth(s)-growth(before)
       -tempo*(s.time-before.time)-(finished?22:.67)*moves
 }
 function plays(s,flip=false){
    const a=[];
    if(s.phase!=='play'||R.openCity(s))return a;
    for(const swap of (flip&&!s.swapped?[false,true]:[false])){
       const z=R.clone(s);
       if(swap&&!R.act(z,'swap'))continue;
       const id=z.deck[0];
       for(const {n} of R.options(z,id)){
          const q=R.quote(z,id,n);if(q.blocked)continue;
          const end=R.clone(z);
          if(R.act(end,'build',n))a.push({id,n,q,end,swap})
       }
       const end=R.clone(z);
       if(R.act(end,'pass'))a.push({id,end,pass:true,swap})
    }
    return a
 }
 function choose(s,focus=''){
    let plan=null,score=-Infinity,nodes=0;
    for(const move of plays(s,true)){
       const next=(move.end.stage!==s.stage||move.end.phase!=='play')?[]:plays(move.end);
       for(const reply of next.length?next:[null]){
          const state=reply?reply.end:move.end;
          const first=value(s,move.end,focus,1);
          const worth=value(s,state,focus,reply?2:1)+first*.27-(move.swap?.115:0);
          nodes++;
          if(worth>score){
             score=worth;plan={...move,reply,score}
          }
       }
    }
    if(plan)plan.nodes=nodes;
    return plan
 }
 function explain(s,focus=''){
    if(s.phase==='lost')return {line:'이번 판은 끝났어요. 새 도시를 시작하거나, 이 거리를 열어 두고 걸어보세요. 탐험 모드에는 제한 시간이 없어요.',why:'목표를 채우기 전에 마지막 날이 지나면 단계가 끝나요.'};
    if(s.phase==='choose'){
       const perks=s.choices.map(id=>R.perks[id]);
       const p=perks.find(p=>[0,2,6].includes(p.id))||perks[0];
       return {line:'내 표는 '+p.title+'. '+p.description,why:'단계가 길거나 구역이 싸면 좋은 패를 더 잘 쓸 수 있어요.'}
    }
    if(R.openCity(s))return {line:'유토피아가 열렸어요. 목록을 써서 빈 블록을 채우거나 오래된 구역을 바꾸세요. 밤 산책을 위해 정원 하나는 남겨 두겠어요.',why:'도시가 진행도 100을 넘었어요. 여기엔 비용도 제한 시간도 없어요.'};
    const a=choose(s,focus);if(!a)return {line:'쓸 수 있는 계획이 없어요. 새로 뽑아 보세요.'};
    const {q,swap,n,id,end,reply,nodes}=a;
    const headline=(swap?'먼저 교체. ':'')+(a.pass?'패스하면 '+R.cards[id].name+' for '+R.money(R.passGain(s))+'.':
       '건설 '+q.c.name+' at '+code(n)+' for '+R.money(q.cost)+'. 더해지는 것: '+q.points+' 진행도, 남는 금액 '+R.money(q.balance)+'.');
    const follow=R.openCity(end)?' 유토피아에 닿아요.':end.phase==='choose'?' 특전을 얻어요.':
       end.phase==='lost'?' 이번 단계에서는 목표에 닿을 수 없어요.':reply?.end.phase==='lost'?' 보이는 카드 둘 다 이번 마감에는 모자라요.':
       reply?.q?' 그다음 시도: '+reply.q.c.name+' at '+code(reply.n)+'.':reply?.pass?' 다음 카드를 패스하면 수입이 들어와요.':'';
    const facts=[];
    if(q?.water)facts.push('해안은 $2M을 돌려줘요.');
    if(q?.bonus)facts.push('이웃이 더하는 진행도 '+q.bonus+' progress.');
    if(q?.speedBonus)facts.push('아낀 시간이 더하는 진행도 '+q.speedBonus+' progress.');
    if(q?.gift)facts.push('시장이 벌어오는 금액 '+R.money(q.gift)+'.');
    if(R.income(end)>R.income(s))facts.push('수입이 오르는 금액: '+R.money(R.income(end))+' per day.');
    if(!facts.length)facts.push('두 장이 남기는 것 '+R.money((reply?.end||end).budget)+' with '+(reply?.end||end).progress+' progress.');
    return {line:headline+follow,site:n,offer:!a.pass&&!swap?'pinPlan':null,plan:a,why:'비교했어요: '+nodes+' 보이는 카드 둘로 만드는 노선. '+facts.slice(0,2).join(' ')}
 }
 function charter(c,focus,pin){
    if(C.terminal(c))return {line:'이 헌장은 끝났어요. 도시 신문을 열면 도시를 만든 결정들을 다시 볼 수 있어요.'};
    const a=C.audit(c),projects=C.projects(c,a);
    if(C.free(c))return {line:'사업이 완성됐어요. 남은 교통망은 천천히 마무리하세요. 헌장은 더 진행되지 않아요.'};
    const t=projects.find(p=>p.id===pin)||projects.slice().sort((u,v)=>v.done/v.rows.length-u.done/u.rows.length)[0];
    if(focus==='project'){
       const needs=t.rows.filter(r=>!r.ok);
       return {line:t.name+(needs.length?' still needs '+needs.slice(0,2).map(k=>k.label+' ('+k.val+'/'+k.need+')').join(' and ')+'.':' 준비됐어요. 사업을 열어 서명하세요.'),
          why:'만난 상대: '+t.done+' of '+t.rows.length+' requirements with '+Math.max(0,c.limit+1-c.turn)+' rounds left.'}
    }
    const metric=focus||(['grid','jams','trust','cash','ideas'].find(k=>({grid:a.grid<2,jams:a.jams>0,trust:c.trust<61,cash:c.cash<18,ideas:true})[k]));
    let best=null,score=-Infinity,nodes=0;
    // Price and simulate all viable sites under this round's actual zoning,
    // employment and transport flows. Catalogue prices include the surcharge.
    for(const p of C.plans){
       const data=T.evaluate(c,a,p.id,true);
       data.forEach((d,n)=>{
          if(!d||d.msg)return;
          nodes++;
          const [cash,grid,trust,ideas,jams]=d.v;
          const delta={cash:cash-d.price*.09,grid,trust,ideas,jams:-jams};
          const mission=(t.id===1&&[7,9].includes(p.id)&&!a.count[p.id]||t.id===0&&[2,6,8].includes(p.id)||t.id===2&&p.id===5&&a.count[5]<2)?2.3:0;
          const value=(delta[metric]||0)*4+trust*.6+ideas+.6*cash-d.price*.213-
              1.5*jams+Math.min(3,d.a.grid)*.69-2.5*d.a.shortage+mission;
          if(value>score){best={n,d,id:p.id};score=value}
       })
    }
    if(!best){
       const n=C.suggestion(c);
       return {line:c.scans&&C.canScan(c,n)?'조사 '+code(n)+' 허가를 쓰기 전에요. 다른 건설 부지가 열릴 수 있어요.':'이번 라운드는 현금을 아끼세요. 장부를 확인하고 계약을 정리한 뒤 다시 지으세요.',
          why:'지금 보이는 부지에는 합법적이고 값이 맞는 건설이 없어요.'}
    }
    const {id,n,d}=best;
    const metricName=T.measures.find(q=>q[0]===metric)?.[1].toLowerCase()||'power';
    const price=R.money(d.price);
    const delta=metric==='cash'?R.money(d.a[metric]):d.a[metric];
    return {line:'시도 '+R.cards[id].name+' at '+code(n)+' for '+price+'. 결과: '+metricName+' at '+delta+' with '+d.a.grid+' 예비 전력.',
       why:'확인했어요: '+nodes+' 다음에 맞설 합법 계획: '+t.name+'. 이건 예상: '+C.sign(d.a.trust)+' 라운드당 신뢰, 그리고 '+d.a.jams+' excess trips.',
       site:n,id,offer:'charterPlan'}
 }
 function suggest(g,focus=''){
    const ref=g.trip?.home||g.s;
    const p=g.homeBoard?charter(g.charter,focus,g.projectPin):explain(ref,focus);
    if(g.trip?.home)p.line='집으로 돌아와, '+p.line[0].toLowerCase()+p.line.slice(1);
    if(g.trip||g.page&&!g.homeBoard||g.council?.page||g.council?.routes)p.offer=null;
    return p
 }
 return {value,plays,choose,explain,charter,suggest}
})();
