'use strict';
// The atlas reads the council ledger directly. Evaluating a plan places a
// temporary district in the simulator, never in the visible city or save.
Sky.atlas=(()=>{
 const C=Sky.charter,R=Sky.rules,S=R.spots,L=Sky.layout,I=Sky.ink;
 const {button,hit,hover,small}=L,{text,rect,icon,grad,line,para,disk,colors:P,raise,flat}=I;
 const bright='#8cf7e4',weak='#adc7e0',pale='#eff6ff',navy='#08192c',warn='#ffb08a';
 const measures=[
    ['cash','Income','wallet','per round'],
    ['grid','Power','bolt','net supply'],
    ['trust','Trust','heart','per round'],
    ['ideas','Ideas','idea','per round'],
    ['jams','Traffic','car','excess trips']
 ];
 const money=n=>(n<0?'−':n>0?'+':'')+R.money(Math.abs(n));
 const value=(k,n)=>k===0?money(n):C.sign(n);
 const eligible=(x,n)=>C.free(x)?S[n].core<0:C.elig(x,n);
 function block(x,a,n){
    const q=a.local[n];
    if(!q)return null;
    // Attribute zoning at the actual home or workplace. Shared income,
    // network losses, policies, fares and upkeep stay on the city ledger.
    const z=x.zones[n],jobs=a.workers.used[n],space=C.zones[z].slots;
    return {cash:q.cash+(z===2?jobs:0)-(z>=2?space-jobs:0),grid:q.grid+C.zones[z].grid,
       trust:q.trust-(z===1?space-jobs:0),ideas:q.ideas+(z===3?jobs:0),jams:q.trips}
 }
 function evaluate(x,a,id,test){
    return S.map(({n})=>{
       if(!test){
          const f=block(x,a,n);
          return f?{v:measures.map(([k])=>f[k]),a,price:0,msg:''}:null
       }
       if(!eligible(x,n))return null;
       const q=C.preview(x,'build',n,id);
       return {v:measures.map(([k])=>q.a[k]-a[k]),a:q.a,price:q.cost,msg:q.block}
    })
 }
 function rank(x,k){
    const sign=x.test&&k===4?-1:1;
    const order=[];
    for(let n=0;n<x.data.length;n++)if(x.data[n])order.push(n);
    return order.sort((a,b)=>{
       const z=x.data[a],y=x.data[b];
       return Number(!!z.msg)-Number(!!y.msg)||sign*(y.v[k]-z.v[k])||z.price-y.price||a-b
    })
 }
 function update(g,keep=true){
    const c=g.charter,u=g.council,x=u.atlas;
    const key=x.test?x.id:10;
    x.data=x.cache[key]??=evaluate(c,u.a,x.id,x.test);
    x.order=rank(x,x.k);
    if(!keep||!x.data[x.n])x.n=x.order[0]??u.n;
    x.revision++;
    g.hover=g.focus=null;g.wire.change?.(g)
 }
 function open(g,test=true,k=0){
    const u=g.council;
    if(!u||u.routes||u.watch||C.terminal(g.charter)||u.page==='vote'||g.trip)return false;
    const from=u.page;
    u.atlas={n:u.n,k,id:u.plan,test,from,cache:[],revision:0};
    Sky.chamber.pane(g,'atlas');update(g);
    Sky.game.cue(g,'page');return true
 }
 function close(g,use=false){
    const u=g.council,x=u?.atlas;
    if(!x)return false;
    u.atlas=null;
    if(use){
       Sky.chamber.select(g,x.n);if(x.test)u.plan=x.id;
       u.layer=0
    }
    Sky.chamber.pane(g,use?null:x.from);
    Sky.game.cue(g,'page');return true
 }
 function click(g,id){
    const x=g.council.atlas;
    if(!x)return false;
    if(['back','dismiss','cc.at.close'].includes(id))return close(g);
    if(!id.startsWith('cc.at.'))return false;
    const [,,op,arg]=id.split('.'),j=Number(arg);
    if(op==='select')return close(g,true);
    if(op==='lot'){if(!S[j])return false;x.n=j}
    else if(op==='mode'){x.test=!!j;update(g)}
    else if(op==='card'){
       x.id=(x.id+(j===1?1:9))%10;x.test=true;update(g)
    }else if((op==='meter'||op==='detail')&&measures[j]){x.k=j;update(g)}
    else if(op==='rank'){if(x.order.length)x.n=x.order[0]}
    else return false;
    x.revision++;g.focus=g.hover=null;g.wire.change?.(g);
    Sky.game.cue(g,op==='card'?'page':'tap');return true
 }
 function key(g,k){
    const x=g.council.atlas;
    if(k==='a'||k==='escape')return close(g);
    if(k==='enter'&&!g.focus)return close(g,true);
    if(k==='q'||k==='e')return click(g,'cc.at.card.'+(k==='q'?0:1));
    if(k==='t')return click(g,'cc.at.mode.'+Number(!x.test));
    if(/^[1-5]$/.test(k))return click(g,'cc.at.meter.'+(+k-1));
    const offset={arrowleft:-1,arrowright:1,arrowup:-5,arrowdown:5}[k];
    if(!offset)return false;
    const n=x.n+offset;
    if(S[n]&&(Math.abs(offset)===5||Math.floor(n/5)===Math.floor(x.n/5)))return click(g,'cc.at.lot.'+n);
    return true
 }
 const name=(X,n)=>!X.seen[n]?'Uncharted':X.slots[n]>=0?Sky.panels.nameOf(X.slots[n]):C.resources[X.ground[n]].name;
 function report(g){
    const x=g.council.atlas,n=x.n,r=x.data[n],s=x.test?'Test '+C.plans[x.id].name:'This city';
    return 'City atlas. '+s+'. '+S[n].name+' '+name(g.charter,n)+'. '+(r?measures.map(([,title],j)=>title+' '+value(j,r.v[j])).join(', '):'Select to inspect.')
 }
 function heading(c,g,l,b,x){
    const {mobile:m,W,pad}=l,yy=m?26:40,end=m?W-14:W-pad-27;
    rect(c,0,0,W,b.top,0,'#07182afa');
    const left=m?15:pad+28;
    if(!m)icon(c,'map',left+16,yy,29,P.lime);
    text(c,'City atlas',left+(m?0:44),yy,m?24:31,'#fff','italic','left',m?120:175,-.6);
    const size=m?99:149,start=end-56-size*2;
    for(let i=0;i<2;i++){
       const id='cc.at.mode.'+i,on=x.test===!!i,a=start+size*i;
       rect(c,a,yy-20,size-6,40,10,on?P.lime:hover(g,id)?'#375778':'#213951');
       text(c,i?'Test plan':'Today',a+size/2-3,yy,m?15.8:18,on?navy:'#fff','bold','center',size-14);
       hit(g,id,a,yy-21,size-6,42,i?'Compare a plan across sites':'Current local output').pressed=on
    }
    small(c,g,'cc.at.close','close',end-20,yy,42,'Close the atlas',true);
    const q=measures[x.k],legend=x.test?'Change per round':'Output before shared costs';
    const y=m?76:yy,leftX=m?15:left+231;
    const s=x.k===4?x.test?'Fewer excess trips is better':'Trips produced by each district':legend;
    const total=g.council.a[q[0]],note=q[1]+'   '+(x.k===4?total+' excess':value(x.k,total));
    text(c,s,leftX,y,m?15.7:18,weak,'bold','left',m?W-184:Math.min(335,start-leftX-239));
    text(c,note,m?end:start-36,y,m?16:20,bright,'number','right',m?153:196);
    line(c,[[0,b.top-1],[W,b.top-1]],'#cceaff5f',1.13)
 }
 function tint(k,v){return !v?'#b5c9da':(k===4?-v:v)>0?'#82f9ce':'#ffb38e'}
 function map(c,g,l,b,x){
    const X=g.charter,m=l.mobile,k=g.cam.k*10,h=k*Math.sin(g.v.pitch);
    const base=x.order[0],best=x.data[base];
    const maximum=Math.max(1,...x.order.map(n=>Math.abs(x.data[n].v[x.k])));
    for(const p of S){
       const n=p.n,v=x.data[n],key='cc.at.lot.'+n,active=x.n===n,hot=hover(g,key);
       const [cx,cy]=g.cam.proj([p.x,.05,p.z]);
       const w=k*.949,H=h*.925,left=cx-w/2,top=cy-H/2,rad=6;
       const score=v?.v[x.k]??0,num=value(x.k,score),str=x.k===4&&!x.test?String(score):num;
       const dataColor=tint(x.k,score),edge=active?P.lime:hot?pale:v?dataColor:'#b3d4e333';
       const known=X.seen[n],us=X.owner[n]===0;
       rect(c,left,top,w,H,rad,!known?'#0a1d31f1':v?'#071e31da':'#0c203770');
       if(v){
          const col=x.k===4?-score:score;
          const fill=Math.min(1,Math.abs(score)/maximum);
          c.save();c.globalAlpha=.12+.56*fill;
          rect(c,left,top,w,H,rad,col<0?'#b54924':col>0?'#13856d':'#405770');
          c.restore();
          const cost=x.test?C.free(X)?X.slots[n]<0?'Open':Sky.panels.nameOf(X.slots[n]):R.money(v.price):Sky.panels.nameOf(X.slots[n]);
          const free=!v.msg;
          const big=H>49&&w>47;
          text(c,str,cx,cy-(big?4:0),Math.min(m?21.5:27,H*.47),pale,'number','center',w-6);
          if(big)text(c,cost,cx,cy+H*.291,Math.min(x.test&&!C.free(X)?15:13.3,H*.205),free?dataColor:warn,'bold','center',w-6);
          if(best&&n===base&&x.test&&free){
             const size=Math.min(17,w*.24,H*.31);
             disk(c,left+w-8,top+8,size*.58,P.lime);icon(c,'check',left+w-8,top+8,size*.84,navy)
          }
       }else if(!known||!us||p.core>=0||!x.test){
          const tint=X.owner[n]>0?C.cities[X.owner[n]-1].tint:'#c4dafa';
          const glyph=!known?C.canScan(X,n)?'survey':'lock':X.owner[n]>0?'flag':p.core>=0?'city':X.owner[n]<0?'pin':'map';
          const size=Math.min(h*.697,m?24:29);
          disk(c,cx,cy,size*.625,'#091e32c9');
          icon(c,glyph,cx,cy,size*.824,tint)
       }
       rect(c,left,top,w,H,rad,null,edge,active?3:hot?2.5:1.16);
       if(!m||H>62&&w>66){
          const aw=m?18:24,ah=m?12.5:16;
          rect(c,left+2,top+2,aw,ah,4,active?P.lime:navy);
          text(c,p.name,left+2+aw/2,top+2+ah/2,m?9.23:11.86,active?navy:pale,'number','center',aw-2)
       }
       hit(g,key,cx-k/2,cy-h/2,k,h,p.name+' '+name(X,n)+(v?' · '+measures[x.k][1]+' '+str:'')).pressed=active
    }
    if(!m){
       const y=b.top+29;
       const marker=best&&x.test&&!best.msg?(C.free(X)?'Top site':'Best affordable site')+'   /   '+S[base].name:'Select a parcel';
       const s=x.test?marker+(C.free(X)?'     ·     Free build and replacement':'     ·     Prices include any reserve fee'):'Tap a district to see its contribution to city services';
       const w=Math.min(624,b.mw-40),at=b.mx+b.mw*.5;
       rect(c,at-w/2,y-18,w,36,12,'#0b233bf5','#abc5de66',1.21);
       text(c,s,at,y,17,bright,'bold','center',w-29)
    }
 }
 function panel(c,g,l,b,x){
    const X=g.charter,m=l.mobile,n=x.n,v=x.data[n],plan=C.plans[x.id];
    const {bx,by:y,bw:w,sheet:h}=b;
    const left=bx+(m?12:21),end=bx+w-(m?12:21),center=bx+w*.5,width=end-left;
    const label=S[n].name+'   /   '+name(X,n);
    const before=g.council.a;
    raise(c,.34,5,14);rect(c,bx,y,w,h,19,grad(c,bx,y,bx+w,y+h,['#193c5d','#0b2035','#06172a']),'#e4f5ff61',1.25);flat(c);
    const y1=y+(m?25:38);
    text(c,label,left,y1,m?20.9:26,'#fff','italic','left',width-111,-.43);
    const zone=C.zones[X.zones[n]].name;
    const tag=x.test?v?C.free(X)?'Free':R.money(v.price):'—':X.zones[n]?zone:'Today';
    text(c,tag,end,y1,m?18:21,v?.msg?warn:P.lime,'number','right',104);
    const y2=y+(m?68:105);
    if(x.test){
       small(c,g,'cc.at.card.0','left',left+20,y2,m?39:45,'Previous district plan',true);
       small(c,g,'cc.at.card.1','right',end-20,y2,m?39:45,'Next district plan',true);
       text(c,plan.name,center,y2,m?21.7:25,pale,'bold','center',width-101);
    }else{
       const site=X.seen[n]?C.resources[X.ground[n]]:null,iconName=site?site.icon:'lock';
       icon(c,iconName,left+13,y2,22,site?.tint||weak);
       text(c,site?site.detail:'Explore this parcel to see its resource.',left+33,y2,m?16.2:17.7,site?.tint||weak,'bold','left',width-36)
    }
    const gap=m?0:Math.min(h-514,179);
    if(!m&&gap>28){
       const id=x.test?x.id:X.slots[n];
       if(id>=0&&id<10)Sky.print.model(c,g,id,center-gap*.725,y+138,gap*1.45,gap,false);
       else icon(c,!X.seen[n]?'survey':X.owner[n]>0?'flag':'map',center,y+138+gap/2,gap*.61,bright)
    }
    const yy=y+(m?112:186+Math.max(0,gap));
    for(let j=0;j<measures.length;j++){
       const u=width/5,at=left+u*(j+.5),f=j===x.k;
       const numb=v?v.v[j]:null;
       rect(c,at-u/2+1,yy-(m?18:24),u-2,m?47:61,7,f?'#2c4b63':'#091d32',f?'#c1fd7e':null,1.36);
       text(c,j===4?x.test?'Excess':'Trips':measures[j][1],at,yy-5,m?12.5:13.7,weak,'bold','center',u-7);
       text(c,numb==null?'—':!x.test&&j===4?String(numb):value(j,numb),at,yy+(m?15:19),m?17:19,numb==null?weak:tint(j,numb),'number','center',u-6);
       hit(g,'cc.at.detail.'+j,at-u/2,yy-(m?18:24),u,m?47:61,measures[j][1]+' layer').aliasOf='cc.at.meter.'+j
    }
    let note;
    if(!X.seen[n])note='Survey this site to compare its yield.';
    else if(!v)note=S[n].core>=0?'The founding districts are permanent.':X.owner[n]>0?'A neighboring city controls this land.':x.test?'Select an open site on the frontier.':'Select one of your new districts.';
    else if(v.msg)note=v.msg;
    else if(!x.test)note='Shared costs and bonuses appear in city totals.';
    else{
       const key=measures[x.k][0];
       const count=a=>x.k===4?String(a.jams):value(x.k,a[key]);
       note=(x.k===4?'Excess trips':measures[x.k][1])+' citywide    '+count(before)+'   →   '+count(v.a)
    }
    text(c,note,center,m?yy+48:yy+73,m?16.5:18.1,v?.msg?warn:bright,'bold','center',width-4);
    if(!m){
       const detail=x.test?C.free(X)&&x.id===3?'Castle Ward gains ideas beside other medieval districts.':plan.detail:'Includes local services and jobs. The city also pays for transit, upkeep and any overloaded roads.';
       para(c,detail,center,yy+119,width-10,17.5,weak,'regular',22.4,3,'center');
       const info=x.test?(C.free(X)?'Free build':X.hand.includes(x.id)?'In hand':'Reserve fee included'):'The atlas does not advance a round.';
       text(c,info,center,y+h-109,15.21,weak,'number','center',width-10)
    }
    const base=y+h-(m?55:77),p=width*.407;
    const best=x.test?x.data[x.order[0]]?.msg?'Top site':'Best site':x.k===4?'Busiest':'Top site';
    button(c,g,'cc.at.rank',left,base,p,m?44:53,best,'navy','pin',m?16.5:18.7,!x.order.length);
    button(c,g,'cc.at.select',left+p+9,base,width-p-9,m?44:53,x.test&&v?'Review plan':'Inspect site','lime','map',m?17:18.7)
 }
 function draw(c,g,l){
    const u=g.council,x=u.atlas,b=Sky.chamber.bounds(l),m=l.mobile;
    heading(c,g,l,b,x);map(c,g,l,b,x);panel(c,g,l,b,x);
    const w=m?l.W-12:Math.min(900,b.mw-18),xx=m?6:b.mx+(b.mw-w)/2;
    const y=l.H-b.dock+7,h=b.dock-(m?13:23);
    rect(c,xx,y,w,h,15,'#091e32f5','#f3faff80',1.2);
    for(let i=0;i<5;i++){
       const id='cc.at.meter.'+i,width=w/5,x0=xx+i*width;
       const on=x.k===i,fill=on?navy:pale;
       rect(c,x0+4,y+4,width-8,h-8,12,on?P.lime:hover(g,id)?'#284a69':null);
       icon(c,measures[i][2],x0+(m?width*.5:width*.194),y+(m?16:h/2),m?18:22,fill);
       text(c,measures[i][1],x0+width/2+(m?0:10),y+(m?36:h/2),m?14.2:18.5,fill,'bold','center',width-(m?9:51));
       hit(g,id,x0,y,width,h,measures[i][1]+' layer').pressed=on
    }
 }
 return {measures,block,evaluate,rank,update,open,close,click,key,draw,report}
})();
