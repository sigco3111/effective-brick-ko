'use strict';
globalThis.Sky={};
// EFFECTIVE BRICK. All changes in a run occur here. Time advances only on build or pass.
Sky.rules=(()=>{
 const cards=[
   ['Mill Quarter',0,4,2,4,'Earn $1M more every day.','Grain mills, cottages and bakeries'],
   ['Guild Works',0,6,2,6,'All later districts cost $2M less, down to $1M.','Craft halls, kilns and foundries'],
   ['Grand Bazaar',0,4,2,4,'Earn $3M for each era you’ve built, including this one.','Open markets and merchant houses'],
   ['Castle Ward',0,11,3,10,'Gain 2 extra progress per earlier medieval district.','An old keep and its surrounding town'],
   ['Metro Hub',1,9,3,6,'All later builds take one fewer day, down to one.','Rail terminal and station district'],
   ['Terrace Park',1,6,1,2,'Gain 2 extra progress for each other era you’ve built.','A park among garden apartments'],
   ['Finance Row',1,7,2,6,'Earn $1M more per day and $2M more each time you pass.','Twin towers and the exchange'],
   ['Helio District',2,13,3,12,'Earn $2M more every day.','Solar collectors and a fusion plant'],
   ['Aeroport',2,12,3,10,'Gain 4 extra progress per card passed this phase.','An elevated transport terminal'],
   ['Quantum Labs',2,10,2,4,'Recover 3 days when construction finishes.','A research campus for quantum computing']
 ].map(([name,era,cost,days,value,effect,detail],id)=>({name,era,cost,days,value,effect,detail,id}));
 const perks=[
   ['Time reserve','Start each remaining phase with 2 extra days.','time'],
   ['Export boom','Earn an extra $2M each day.','rise'],
   ['Modular builds','All future builds cost $3M less, down to $1M.','cube'],
   ['Blueprints','Gain 4 more progress for every repeat district.','stack'],
   ['Recycling','Each pass earns 2 progress as well as its usual income.','loop'],
   ['Open city','Gain 2 extra progress the first time you build each district type.','network'],
   ['Night shift','Three-day builds take 2 days before transit savings.','moon'],
   ['Public grant','Get $12M and 4 progress immediately.','wallet'],
   ['Time bridge','Gain 2 extra progress when consecutive builds span different eras.','link']
 ].map(([title,description,icon],id)=>({id,title,description,icon}));
 const stages=['Expansion','Automation','Singularity','Utopia'],eras=['Medieval','Present','Future'];
 // Mode indices 0 and 1 remain stable for existing saved runs.
 const modes=[{title:'Standard',goals:[15,44,100],duration:[8,7,7]},{title:'Expert',goals:[18,50,100],duration:[7,7,6]},
   {title:'Discovery',goals:[38,68,100],duration:[0,0,0]}];
 const discovery=s=>s.mode===2;
 const base=(s,card)=>card.value+(discovery(s)?12:0);
 const SEED=13991;
 const spots=[],lookup=new Map();
 for(const j of [-3,-2,-1,0,2,3])for(let i=-2;i<=2;i++){
   const n=spots.length;
   const core=j===0&&i===0?10:j===0&&i===-1?11:j===-1&&i===0?12:j===2&&i===0?13:-1;
   spots.push({n,i,j,x:i*10,z:j*10,water:j===0||j===2,core,name:String.fromCharCode(i+67)+(j<1?j+4:j+3)});
   lookup.set([i,j].join(),n);
 }
 for(const p of spots){
   const {i,j}=p;
   p.neighbors=[[i-1,j],[i+1,j],[i,j-1],[i,j+1]].map(a=>lookup.get(a.join())).filter(Number.isInteger);
   if((j===0||j===2)&&[-2,-1,0,1].includes(i))p.neighbors.push(lookup.get(i+','+(2-j)))
 }
 const count=(n,s,plural=s+'s')=>n+' '+(n===1?s:plural);
 const money=n=>'$'+n+'M';
 const has=(s,id)=>s.perks.includes(id);
 const openCity=s=>s.stage===3;
 const goal=s=>openCity(s)?100:modes[s.mode].goals[s.stage];
 const income=s=>(discovery(s)?2:1)+s.levels[0]+s.levels[6]+2*s.levels[7]+(has(s,1)?2:0);
 const passGain=s=>3+income(s)+s.levels[6]*2;
 const eraSet=s=>new Set(cards.filter(c=>s.levels[c.id]).map(c=>c.era));
 const uses=s=>s.levels.reduce((a,b)=>a+b,0);
 function random(s){
    let a=s.rand=(s.rand+0x6D2B79F5)>>>0;
    a=Math.imul(a^(a>>>15),a|1);a^=a+Math.imul(a^(a>>>7),a|61);
    return ((a^(a>>>14))>>>0)/4294967296
 }
 function shuffle(s,arr){
    for(let i=arr.length-1;i>0;i--){let j=Math.floor((i+1)*random(s));[arr[i],arr[j]]=[arr[j],arr[i]]}
    return arr
 }
 function draw(s){
    const used=s.deck.shift();
    if(s.deck.length<2){
       const fresh=shuffle(s,cards.map(c=>c.id));
       if(fresh[0]===s.deck[0]||fresh[0]===used){
         const k=fresh.findIndex(i=>i!==used&&i!==s.deck[0]);
         [fresh[0],fresh[k]]=[fresh[k],fresh[0]]
       }
       s.deck.push(...fresh)
    }
 }
 function fresh(seed=SEED,mode=0){
   const s={seed:seed>>>0,mode,rand:seed>>>0,stage:0,days:modes[mode].duration[0],time:0,budget:10,progress:0,
     levels:Array(10).fill(0),slots:spots.map(p=>p.core),deck:[],perks:[],choices:[],history:[],last:-1,lastSite:-1,
     passes:0,skips:0,phase:'play',swapped:false,win:null};
   s.deck=shuffle(s,cards.map(c=>c.id));
   if(discovery(s)){
      s.budget=25;
      if(seed===SEED)s.deck=[6,3,4,9,7,0,5,8,2,1];
      return s
   }
   const first=s.seed===SEED?6:s.deck.find(id=>cards[id].cost<=s.budget&&id!==9);
   s.deck.splice(s.deck.indexOf(first),1);s.deck.unshift(first);
   return s
 }
 function sites(s){
   const free=openCity(s);
   return spots.filter(p=>p.core<0&&(free||s.slots[p.n]<0&&p.neighbors.some(n=>s.slots[n]!==-1)))
 }
 // Street connections count only between districts the player added.
 function links(s,id,n){
   const eras=new Set();
   if(n>=0)for(const neighbor of spots[n].neighbors){
     const card=cards[s.slots[neighbor]];
     if(card&&card.era!==cards[id].era)eras.add(card.era)
   }
   return eras.size
 }
 function options(s,id=s.deck[0]){
    const loc=sites(s);
    return loc.map(p=>{
       const join=links(s,id,p.n);
       const fill=s.slots[p.n]!==-1;
       const roads=p.neighbors.reduce((k,n)=>k+(s.slots[n]>=0?1:0),0);
       const d=Math.hypot(p.i-.38,p.j+.11);
       const merit=(fill?-90:0)+(p.water?.4:join*4)+roads*.12-d+.04*p.i;
       return {n:p.n,join,merit,fill,water:p.water}
    }).sort((a,b)=>b.merit-a.merit)
 }
 function quote(s,id=s.deck[0],site=null){
   const c=cards[id],free=openCity(s),lv=s.levels[id];
   const n=Number.isInteger(site)&&spots[site]?.core<0&&(free||s.slots[site]<0&&spots[site].neighbors.some(i=>s.slots[i]>=0))?site:(options(s,id)[0]?.n??-1);
   const water=spots[n]?.water||false,rebate=water&&!free?2:0;
   const bonus=water||free?0:links(s,id,n)*2;
   const cost=free?0:Math.max(1,c.cost-2*s.levels[1]-(has(s,2)?3:0));
   const days=free?0:Math.max(1,Math.min(has(s,6)?2:3,c.days)-s.levels[4]);
   let extra=0,gift=0,refund=0;
   if(id===3)extra=2*s.levels.slice(0,4).reduce((a,v)=>a+v,0);
   if(id===5||id===2){
      const de=eraSet(s);de.add(c.era);
      if(id===5)extra=(de.size-1)*2;else gift=de.size*3
   }
   if(id===8)extra=s.passes*4;
   if(id===9)refund=3;
   if(free){gift=0;refund=0;extra=0}
   const swappedEra=has(s,8)&&s.last>=0&&cards[s.last].era!==c.era;
   const perks=free?0:(lv>0?2:0)+(has(s,3)&&lv>0?4:0)+(has(s,5)&&!lv?2:0)+(swappedEra?2:0);
   const speedBonus=discovery(s)&&!free?2*(refund+c.days-days):0;
   const points=free?0:base(s,c)+extra+bonus+perks+speedBonus;
   const blocked=n<0?'No open site':!discovery(s)&&days>s.days?'Needs '+count(days,'day'):cost>s.budget?'Short '+money(cost-s.budget):'';
   return {id,c,lv,n,days,cost,points,extra,gift,bonus,perks,refund,water,rebate,blocked,replace:s.slots[n]>=0,
     balance:s.budget-cost+income(s)*days+gift+rebate,left:discovery(s)?0:s.days-days+refund,total:s.progress+points,speedBonus}
 }
 function act(s,kind,arg){
   if(s.phase==='choose'&&kind==='pick'&&s.choices.includes(arg)){
     s.perks.push(arg);s.choices=[];s.stage++;
     s.budget+=s.days+(arg===7?12:0);if(arg===7)s.progress+=4;
     s.days=modes[s.mode].duration[s.stage]+(has(s,0)?2:0);s.phase='play';
     s.passes=0;s.swapped=false;s.history.push(['pick',arg]);return true
   }
   if(s.phase!=='play')return false;
   if(openCity(s)){
      if(kind==='plan'&&Number.isInteger(arg)&&cards[arg]){
        const k=s.deck.indexOf(arg);if(k>=0)s.deck.splice(k,1);
        s.deck.unshift(arg);return true
      }
      if(kind==='pass'){draw(s);return true}
      if(kind==='swap'){[s.deck[0],s.deck[1]]=[s.deck[1],s.deck[0]];return true}
      if(kind!=='build')return false;
      const o=quote(s,s.deck[0],arg);
      if(o.n<0||arg!=null&&arg!==o.n)return false;
      if(s.slots[o.n]>=0)s.levels[s.slots[o.n]]--;
      s.slots[o.n]=o.id;s.levels[o.id]++;s.lastSite=o.n;s.last=o.id;draw(s);return true
   }
   // Neighbors can put a plan in front of the player once per Discovery
   // run. That order must replay identically even outside the local album.
   if(kind==='favor'){
      if(!discovery(s)||!Number.isInteger(arg)||!cards[arg]||s.history.some(q=>q[0]==='favor'))return false;
      const at=s.deck.indexOf(arg);if(at>=0)s.deck.splice(at,1);
      s.deck.unshift(arg);s.history.push(['favor',arg]);return true
   }
   // The transit fund can sponsor one card run. The voucher is an
   // explicit ledger entry so a saved city still replays from its seed.
   if(kind==='fund'){
     if(arg!==3||s.history.some(step=>step[0]==='fund'))return false;
     s.budget+=arg;s.history.push(['fund',arg]);return true
   }
       // On a resident delivery the Discovery swap can reach further into
    // the pack. Store the district, never the letter or its private answer.
    if(kind==='reserve'){
       if(!discovery(s)||s.swapped||![0,1,4,5,7,8].includes(arg)||s.deck[0]===arg)return false;
       const j=s.deck.indexOf(arg);
       if(j>0)s.deck.splice(j,1);
       s.deck.unshift(arg);s.swapped=true;s.history.push(['reserve',arg]);return true
    }
    if(kind==='swap'){
       if(s.swapped)return false;
     [s.deck[0],s.deck[1]]=[s.deck[1],s.deck[0]];
     s.swapped=true;s.history.push(['swap']);return true
   }
   if(kind==='build'){
      const o=quote(s,s.deck[0],arg);
      if(o.blocked||arg!=null&&arg!==o.n)return false;
      s.slots[o.n]=o.id;s.lastSite=o.n;s.last=o.id;s.levels[o.id]++;
      s.time+=o.days-(discovery(s)?o.refund:0);s.days=o.left;s.budget=o.balance;s.progress=o.total;
      s.time=Math.max(0,s.time);
      s.history.push(['build',o.n])
   }else if(kind==='pass'){
      s.budget+=passGain(s);if(!discovery(s))s.days--;s.time++;s.passes++;s.skips++;
      if(has(s,4))s.progress+=2;
      s.history.push(['pass'])
   }else return false;
   draw(s);
   if(s.progress>=goal(s)){
      if(s.stage===2||discovery(s)&&s.progress>=100){
        s.win={budget:s.budget,days:s.days,progress:s.progress,districts:uses(s)};
        s.stage=3;s.swapped=false;s.passes=0;
      }else if(discovery(s)){
        s.stage=s.progress>=modes[2].goals[1]?2:1;s.swapped=false;s.passes=0
      }else{
        s.phase='choose';s.choices=shuffle(s,perks.map(p=>p.id).filter(i=>!has(s,i))).slice(0,3)
      }
   }else if(!discovery(s)&&s.days===0)s.phase='lost';
   return true
 }
 function clone(s){return {...s,slots:s.slots.slice(),levels:s.levels.slice(),deck:s.deck.slice(),perks:s.perks.slice(),history:s.history.slice(),choices:s.choices.slice()}}
 function save(s){
    const v={seed:s.seed,mode:s.mode,history:s.history.slice()};
    if(openCity(s))v.free={slots:s.slots.slice(),deck:s.deck.slice(),rand:s.rand,last:s.last,lastSite:s.lastSite};
    return v
 }
 function load(a){
    if(!a||!Number.isInteger(a.seed)||a.seed!==(a.seed>>>0)||!Number.isInteger(a.mode)||!modes[a.mode]||!Array.isArray(a.history)||a.history.length>(a.mode===2?100000:100))return null;
    const s=fresh(a.seed,a.mode);
    for(const step of a.history)if(openCity(s)||!Array.isArray(step)||step.length>2||!act(s,...step))return null;
    if(openCity(s)&&a.free){
      const f=a.free;
      if(!Array.isArray(f.slots)||f.slots.length!==spots.length||!Array.isArray(f.deck)||f.deck.length<2||f.deck.length>24||!f.deck.every(i=>Number.isInteger(i)&&cards[i]))return null;
      s.levels.fill(0);
      for(let k=0;k<spots.length;k++){
        const id=f.slots[k],core=spots[k].core;
        if(!Number.isInteger(id)||(core>=0?id!==core:id< -1||id>9))return null;
        if(cards[id])s.levels[id]++
      }
      if(!Number.isInteger(f.last)||!Number.isInteger(f.lastSite)||!cards[f.last]||f.slots[f.lastSite]!==f.last||!Number.isInteger(f.rand)||f.rand!==(f.rand>>>0))return null;
      s.slots=f.slots.slice();s.deck=f.deck.slice();s.rand=f.rand>>>0;s.last=f.last;s.lastSite=f.lastSite
    }
    return s
 }
 // A bounded search is run on prospective shuffles only. A winning line proves
 // a new city's deadlines can be met. No part of a live run is altered by it.
 function witness(seed,mode,limit=375){
    let nodes=0;
    function visit(s){
       if(s.win)return s;
       if(s.phase==='lost'||++nodes>limit)return null;
       const moves=[];
       if(s.phase==='choose'){
          const value=[5.5,2.62,2.94,4.41,2.46,3.77,2.1,3.68,3.89];
          for(const id of s.choices)moves.push([value[id],'pick',id])
       }else{
          for(let k=0;k<(s.swapped?1:2);k++){
             const o=quote(s,s.deck[k]);
             if(o.blocked)continue;
             const longTerm=([3.5,3.41,1.11,0,5.6,0,4.23,3.6,0,1.72][o.id])*(s.stage<2?1:.31);
             const worth=o.total>=goal(s)?55+o.points-o.days:(o.points+longTerm+Math.min(0,o.balance-4)*.25)/(o.days-.541*o.refund);
             if(k===1)moves.push([worth-.764,'swap']);
             else {
                moves.push([worth,'build',o.n]);
                if(!o.water&&s.budget<10){
                   const coast=options(s,o.id).find(v=>v.water);
                   if(coast)moves.push([worth-.81,'build',coast.n])
                }
             }
          }
          moves.push([s.budget<6&&s.days>1?2.02:.741,'pass'])
       }
       for(const [,kind,arg] of moves.sort((a,b)=>b[0]-a[0])){
          if(nodes>limit)return null;
          const q=clone(s);
          if(!act(q,kind,arg))continue;
          const solved=visit(q);if(solved)return solved
       }
       return null
    }
    return visit(fresh(seed,mode))
 }
 function shuffleSeed(previous,mode,candidate=Math.floor(Math.random()*1e8)){
    for(let i=0;i<12;i++){
       const seed=(candidate+i*37697)>>>0;
       if(seed&&seed!==previous&&(mode===2||witness(seed,mode)))return seed
    }
    return previous===SEED?25:SEED
 }
 // A separate Standard-mode city for the skyline tour, including all ten districts.
 function showcase(){
    const city=load({seed:SEED,mode:0,history:[
      ['build',18],['build',13],['pass'],['build',14],['swap'],['build',8],
      ['pick',8],['swap'],['build',9],['pass'],['build',7],['build',6],
      ['pick',0],['swap'],['build',11],['build',10],['build',2],['build',3]
    ]});
    if(!city?.win||!act(city,'plan',3)||!act(city,'build',1))return null;
    return city
 }
 return {SEED,cards,perks,stages,eras,modes,spots,count,money,has,openCity,uses,goal,income,passGain,eraSet,fresh,options,links,sites,quote,act,clone,save,load,witness,shuffleSeed,showcase,discovery,base}
})();
