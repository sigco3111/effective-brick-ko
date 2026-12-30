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
    if(s.phase==='lost')return {line:'This run has ended. Try a fresh city or keep its streets open for a walk. Discovery has no countdown.',why:'A phase ends if the last day passes before the target is met.'};
    if(s.phase==='choose'){
       const perks=s.choices.map(id=>R.perks[id]);
       const p=perks.find(p=>[0,2,6].includes(p.id))||perks[0];
       return {line:'My vote is '+p.title+'. '+p.description,why:'A longer phase or cheaper districts let you make more use of a good draw.'}
    }
    if(R.openCity(s))return {line:'Utopia is open. Use the catalogue to fill any empty block or replace an old one. I’d leave one garden for late-night walks.',why:'The city has cleared 100 progress. There’s no cost or countdown here.'};
    const a=choose(s,focus);if(!a)return {line:'No plan available. Try a fresh draw.'};
    const {q,swap,n,id,end,reply,nodes}=a;
    const headline=(swap?'Swap first. ':'')+(a.pass?'Pass on '+R.cards[id].name+' for '+R.money(R.passGain(s))+'.':
       'Build '+q.c.name+' at '+code(n)+' for '+R.money(q.cost)+'. That adds '+q.points+' progress and leaves '+R.money(q.balance)+'.');
    const follow=R.openCity(end)?' That reaches utopia.':end.phase==='choose'?' That earns a perk.':
       end.phase==='lost'?' The target is out of reach this phase.':reply?.end.phase==='lost'?' Both visible cards fall short of this deadline.':
       reply?.q?' Then try '+reply.q.c.name+' at '+code(reply.n)+'.':reply?.pass?' Pass the next card for income.':'';
    const facts=[];
    if(q?.water)facts.push('The waterfront returns $2M.');
    if(q?.bonus)facts.push('Neighbours add '+q.bonus+' progress.');
    if(q?.speedBonus)facts.push('Time saved adds '+q.speedBonus+' progress.');
    if(q?.gift)facts.push('The market brings in '+R.money(q.gift)+'.');
    if(R.income(end)>R.income(s))facts.push('Income rises to '+R.money(R.income(end))+' per day.');
    if(!facts.length)facts.push('The pair leaves '+R.money((reply?.end||end).budget)+' with '+(reply?.end||end).progress+' progress.');
    return {line:headline+follow,site:n,offer:!a.pass&&!swap?'pinPlan':null,plan:a,why:'I compared '+nodes+' lines using the two visible cards. '+facts.slice(0,2).join(' ')}
 }
 function charter(c,focus,pin){
    if(C.terminal(c))return {line:'This Charter is closed. Open the city paper to replay the decisions that shaped it.'};
    const a=C.audit(c),projects=C.projects(c,a);
    if(C.free(c))return {line:'Your project is complete. Finish the transit network at leisure. The Charter won’t advance.'};
    const t=projects.find(p=>p.id===pin)||projects.slice().sort((u,v)=>v.done/v.rows.length-u.done/u.rows.length)[0];
    if(focus==='project'){
       const needs=t.rows.filter(r=>!r.ok);
       return {line:t.name+(needs.length?' still needs '+needs.slice(0,2).map(k=>k.label+' ('+k.val+'/'+k.need+')').join(' and ')+'.':' is ready. Open Projects to sign it.'),
          why:'You have met '+t.done+' of '+t.rows.length+' requirements with '+Math.max(0,c.limit+1-c.turn)+' rounds left.'}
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
       return {line:c.scans&&C.canScan(c,n)?'Survey '+code(n)+' before you spend a permit. It could open another building site.':'Save cash this round. Check the ledger and settle a contract before building again.',
          why:'There’s no legal, affordable build on the sites currently visible.'}
    }
    const {id,n,d}=best;
    const metricName=T.measures.find(q=>q[0]===metric)?.[1].toLowerCase()||'power';
    const price=R.money(d.price);
    const delta=metric==='cash'?R.money(d.a[metric]):d.a[metric];
    return {line:'Try '+R.cards[id].name+' at '+code(n)+' for '+price+'. That puts '+metricName+' at '+delta+' with '+d.a.grid+' power in reserve.',
       why:'I checked '+nodes+' legal plans against '+t.name+'. This one forecasts '+C.sign(d.a.trust)+' trust per round and '+d.a.jams+' excess trips.',
       site:n,id,offer:'charterPlan'}
 }
 function suggest(g,focus=''){
    const ref=g.trip?.home||g.s;
    const p=g.homeBoard?charter(g.charter,focus,g.projectPin):explain(ref,focus);
    if(g.trip?.home)p.line='Back home, '+p.line[0].toLowerCase()+p.line.slice(1);
    if(g.trip||g.page&&!g.homeBoard||g.council?.page||g.council?.routes)p.offer=null;
    return p
 }
 return {value,plays,choose,explain,charter,suggest}
})();
