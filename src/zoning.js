'use strict';
// Zoning and commutes. The preview and the committed plan ask the very
// same solver, down to the seats taken by each cable-car passenger.
Sky.zoning=(()=>{
 const B=Sky.chamber,C=Sky.charter,I=Sky.ink,L=Sky.layout,{spots}=Sky.rules;
 const {text,rect,disk,line,icon,colors:P,para}=I;
 const ink='#091b2c',pale='#e3f2ff',soft='#acc8db',bright='#83efd6',warn='#ffab82';
 const districtName=(X,n)=>spots[n].name+'  /  '+C.plans[X.slots[n]].name;
 function pick(g,n){
    const u=g.council,X=g.charter,w=u.a.workers;
    if(!C.district(X,n))return false;
    u.zn=n;
    u.tab=X.zones[n]||(w.homes>w.jobs?2:1);
    u.zpreview=null;g.focus=g.hover=g.held=null;
    return true
 }
 function start(g){
    const u=g.council,X=g.charter;
    if(C.terminal(X))return false;
    B.pane(g,'zones');
    const owned=spots.filter(p=>C.district(X,p.n));
    const list=owned.filter(p=>!X.zones[p.n]);
    let n=C.district(X,u.n)?u.n:list[0]?.n??owned[0]?.n??-1;
    if(!C.district(X,u.n)&&list.length>1){
       const w=u.a.workers,id=w.homes>w.jobs?2:1;
       const scores=list.map(p=>{
          const zones=[...X.zones];zones[p.n]=id;
          return {n:p.n,v:C.employment({...X,zones}).filled}
       });
       n=scores.sort((a,b)=>b.v-a.v)[0].n
    }
    u.zn=-1;u.tab=1;pick(g,n);Sky.game.cue(g,'tap');return true
 }
 function preview(g){
    const u=g.council,X=g.charter,n=u.zn,id=u.tab;
    const key=[n,id,u.revision].join('/');
    if(u.zpreview?.key!==key){
       let delta={a:u.a,block:'Build a new district first',cost:0};
       if(C.district(X,n))delta=C.preview(X,'zone',n,id);
       u.zpreview={key,...delta}
    }
    return u.zpreview
 }
 function click(g,p,n){
    const u=g.council,X=g.charter;
    if(p==='zones')return start(g);
    if(u.page!=='zones'&&u.page!=='zoningGuide')return false;
    if(p==='zoneRoute')return Sky.commute.start(g,u.zn);
    if(p==='zoneLot'){
       if(!pick(g,n))return false
    }else if(p==='zoneGuide'){
       const tab=u.tab;B.pane(g,u.page==='zones'?'zoningGuide':'zones');u.tab=tab
    }else if(p==='zoneVisit'){
       if(!C.district(X,u.zn))return false;
       B.select(g,u.zn);
       if(!B.click(g,'cc.see'))return false;
       // Approach from the south so the balcony and its occupants are visible.
       const r=g.trip,s=spots[u.zn],F=Sky.footpaths;
       const [x,z]=F.walk(g.s,s.x,s.z+1.904);
       Object.assign(r,{x,z,y:F.ground(g.s,x,z)+.122,yaw:Math.PI+Math.atan2(x-s.x,z-s.z),pitch:.337});
       r.hint=false;return true
    }else if(p==='zoneApply'){
       const v=preview(g);
       if(v.block){Sky.game.note(g,v.block,'lock');return false}
       if(!B.operation(g,'zone',u.zn,u.tab))return false;
       B.select(g,u.zn);
       u.zpreview=null;return true
    }else return false;
    Sky.game.cue(g,'tap');g.wire.change?.(g);return true
 }
 function key(g,k){
    const u=g.council,X=g.charter;
    if(k==='h'||k==='?')return click(g,'zoneGuide');
    if(u.page==='zoningGuide')return false;
    if(k==='d')return B.close(g);
    if(k==='r')return click(g,'zoneVisit');
    if(k==='c')return click(g,'zoneRoute');
    if(k==='enter'&&!g.focus)return click(g,'zoneApply');
    if(/^[0-3]$/.test(k))return B.click(g,'cc.tab.'+k);
    const delta={arrowleft:-1,arrowright:1,arrowup:-5,arrowdown:5}[k];
    if(!delta)return false;
    const list=spots.filter(p=>C.district(X,p.n)),v=u.zn+delta;
    const candidate=list.find(p=>p.n===v)||list[(list.findIndex(p=>p.n===u.zn)+Math.sign(delta)+list.length)%list.length];
    return candidate?pick(g,candidate.n):false
 }
 function guide(c,g,l){
    const X=g.charter;
    Sky.panels.dialog(c,g,l,509,726,'A short commute','Zoning   /   Air rights',true,(w,h)=>{
       const rows=[
        ['city','Start with two districts','Pick a district you built. Zone three homes over the intersection. Next round, zone shops or studios nearby.'],
        ['calendar','One permit per round','A permit costs $2M and takes no turn. Clear a zone for free using your permit. Homes and shops use 1 power, studios use 2.'],
        ['network','Connect homes to jobs','Residents travel up to two roads through your city. Crossing a bridge uses both. A direct cable line works at any distance.'],
        ['heart','Keep the lights on','Every three workers add 1 trust. Vacant jobs cost $1M each. Unemployed residents cost 1 trust each. All zones draw power.'],
        ['rail','Test a new route',X.hard?'Expert projects need four residents at work. Try two sets of homes and two shops. Follow a worker with C.':'Any two stops on one line connect. Select a linked home or job and choose Follow to join a resident’s commute.']
       ];
       rows.forEach(([ic,label,info],j)=>{
          const y=146+j*103;
          disk(c,46,y+6,20,'#1c4053');icon(c,ic,46,y+6,23,bright);
          text(c,label,82,y,20,'#fff','bold','left',w-102);
          para(c,info,82,y+25,w-109,16.8,pale,'regular',19.5,3)
       });
       L.button(c,g,'cc.zoneGuide',25,h-74,w-50,49,'Return to zoning','lime','left',18.6)
    })
 }
 function chart(c,g,w,forecast){
    const u=g.council,X=g.charter,v=forecast.a.workers,shown=X.zones.slice();
    if(u.zn>=0)shown[u.zn]=u.tab;
    const span=w-50,dx=span/5;
    const anchors=spots.map(p=>[25+(p.i+2.5)*dx,220+(Math.floor(p.n/5))*42+(p.j>0?16:0)]);
    rect(c,24,197,w-48,273,14,'#091b2f','#688ea158',1.3);
    for(let j=-2;j<=2;j++)line(c,[[26,375+j*2],[w*.38,377+j*2],[w*.51,375+j*2],[w-26,376+j*2]],j===2?'#409bb5':'#206888',2.1);
    for(const p of spots)if(X.owner[p.n]===0){
       for(const k of p.neighbors)if(k<p.n&&X.owner[k]===0){
          line(c,[anchors[k],anchors[p.n]],'#406178',3.71)
       }
    }
    const routes=[];
    for(const e of v.links){
       if(e.a===u.zn||e.b===u.zn)routes.push(e);
       const points=[anchors[e.a]];
       if(e.line>=0){
          const a=X.lines[e.line],d=a.indexOf(e.a),f=a.indexOf(e.b);
          for(let i=d+Math.sign(f-d);i!==f;i+=Math.sign(f-d))points.push(anchors[a[i]])
       }else if(e.via>=0)points.push(anchors[e.via]);
       points.push(anchors[e.b]);
       const col=e.line===1?'#ff997a':e.line===0?bright:'#ffc375';
       line(c,points,ink,8);line(c,points,col,5.2)
    }
    for(const p of spots){
       const n=p.n,selected=n===u.zn,name=p.name,valid=C.district(X,n),owner=X.owner[n],key='cc.zoneLot.'+n;
       const id=shown[n],z=C.zones[id],tint=z.tint;
       const [x,y]=anchors[n],on=valid&&(L.hover(g,key)||selected);
       const width=dx-13,fill=valid?id?z.tint:on?'#496886':'#254664':owner===0?'#1e3445':'#10263b';
       rect(c,x-width/2,y-15.5,width,31,8,fill,selected?P.lime:valid?on?'#fff':'#94b4cf62':'#29496166',selected?3:1.2);
       if(id){
          text(c,name,x-width*.5+6,y,14.3,ink,'number','left',23);
          icon(c,z.icon,x-2,y,15.2,ink);
          text(c,v.used[n]+'/'+z.slots,x+width/2-6,y,15.1,ink,'number','right',26);
          if(v.used[n]!==z.slots)disk(c,x+width*.5-1,y-13.2,4.4,'#fe6942',ink,1.1)
       }else if(valid){
          text(c,name,x-8,y,16.2,'#fff','number','center');
          icon(c,'plus',x+19,y,16,on?P.lime:bright)
       }else{
          text(c,name,x-6,y,14.7,owner===0?soft:'#537589','number','center');
          if(owner!==-1)icon(c,owner===0?'city':'flag',x+16,y,13,owner===0?soft:C.cities[owner-1].tint)
       }
       if(valid)L.hit(g,key,x-dx*.5+1,y-19.5,dx-2,39,districtName(X,n)+(id?' · '+z.name+' · '+v.used[n]+' of '+z.slots:' · No zone'))
    }
    return routes
 }
 function draw(c,g,l){
    const u=g.council,X=g.charter,free=C.free(X),n=u.zn,id=u.tab;
    if(u.page==='zoningGuide')return guide(c,g,l);
    const q=preview(g),a=q.a,wage=a.workers,before=u.a.workers;
    const state=X.permit>=0?'Permit used':'1 permit';
    const eyebrow=free?'Utopia    /    Unlimited permits':'Round '+X.turn+'   /   $'+X.cash+'M   /   '+state;
    Sky.panels.dialog(c,g,l,528,824,'Zoning',eyebrow,true,(w,h)=>{
       L.small(c,g,'cc.zoneGuide','help',w-96,40,42,'How zoning works (H)',true);
       const title=n<0?'Build a district first':districtName(X,n);
       text(c,title,w-28,81,21,bright,'italic','right',291,-.41);
       const brief=[['Residents',wage.homes],['Jobs',wage.jobs],['At work',wage.filled],X.hard&&!free?['Expert goal',C.employedGoal]:['On transit',wage.rides[0]+wage.rides[1]]];
       const step=(w-46)/4;
       brief.forEach(([key,num],i)=>{
          const center=23+(i+.5)*step;
          text(c,key,center,135,16.1,soft,'bold','center',step-8);
          text(c,i===2&&before.filled!==num?before.filled+' → '+num:num,center,163,24,i===2?P.lime:'#fff','number','center',step-11)
       });
       const routes=chart(c,g,w,q),z=C.zones[id];
       let hint=n<0?'Build a district to unlock its air rights.':!id?'Clearing a zone keeps its host district.':'Two streets or one cable line connect homes to jobs.';
       if(routes.length){
          hint=routes.map(e=>e.count+' '+(e.a===n?'to ':'from ')+spots[e.a===n?e.b:e.a].name+(e.line<0?' by bike':e.line?' on Coral':' on Jade')).join('   ·   ')
       }
       text(c,hint,w/2,491,16.5,routes.length?bright:pale,'bold','center',w-49);
       for(const [j,i] of [1,2,3,0].entries()){
          const t=C.zones[i],key='cc.tab.'+i,on=id===i,x=23+step*j;
          rect(c,x+2,515,step-4,48,11,on?t.tint:L.hover(g,key)?'#30516d':'#20394f',X.zones[n]===i&&i?'#fff':null,1.5);
          icon(c,t.icon,x+21,539,18.5,on?ink:t.tint);
          text(c,t.name,x+step*.5+10,539,17,on?ink:'#fff','bold','center',step-41);
          L.hit(g,key,x+1,515,step-2,48,t.name+'. '+t.hint)
       }
       para(c,z.hint,w*.5,588,w-54,17.5,pale,'regular',21,2,'center');
       const title2=u.zn<0||X.zones[n]===id?'CITY TOTALS PER ROUND':'FORECAST AFTER PERMIT';
       text(c,title2,w*.5,636,13.2,soft,'number','center',w-36,1.58);
       const vals=[['Income',(a.cash<0?'−':'')+'$'+Math.abs(a.cash)+'M',a.cash<0],['Power',C.sign(a.grid),a.grid<0],['Trust',C.sign(a.trust),a.trust<0],['Ideas',C.sign(a.ideas),false]];
       vals.forEach(([k,v,d],i)=>{
          const x=23+i*step;
          rect(c,x+2,650,step-4,56,8,'#081b2d');
          text(c,k,x+step/2,666,14.8,soft,'bold','center',step-8);
          text(c,v,x+step/2,690,20,d?warn:'white','number','center',step-9)
       });
       const ready=!q.block;
       const footer=ready?(free?'Change zones freely.':X.hard?'Four residents at work unlock Expert projects.':'Uses this permit. You can still build this round.'):q.block;
       text(c,footer,w/2,728,16.7,ready?bright:soft,'bold','center',w-45);
       const b=(key,x,width,title,theme,ic,off=false)=>L.button(c,g,'cc.'+key,x,752,width,49,title,theme,ic,17.8,off);
       const match=before.links.find(e=>e.a===n||e.b===n);
       if(match)b('zoneRoute',25,124,'Follow','navy',match.line>=0?'rail':'bike');
       else b('policy',25,124,'Policy','navy','settings');
       b('zoneVisit',159,113,'Visit','navy','walk',n<0);
       b('zoneApply',282,w-307,id?(q.cost?'Zone  $'+q.cost+'M':'Apply zone'):'Clear zone','lime',ready?'check':'lock',!ready)
    })
 }
 return {start,click,key,draw,preview}
})();
