'use strict';
// North-up plan view over the live 3D city. Markers sit on real site centres.
Sky.council=(()=>{
 const R=Sky.rules,C=Sky.charter,B=Sky.chamber,L=Sky.layout,I=Sky.ink;
 const {hit,hover,button,small,clamp}=L,{text,rect,icon,line,disk,poly,para,grad,raise,flat,colors:P}=I;
 const weak='#b1c9dc',pale='#e0eef9',bright='#89f2e0',danger='#ffad85',navy='#0b1d31',dark='#071629';
 function head(c,g,l,b){
    const {W,pad,mobile:m}=l,X=g.charter,u=g.council,A=u.a;
    const y=m?24:40;
    Sky.enamel.band(c,-2,-2,W+4,b.top+2,'deep',0);
    line(c,[[0,b.top],[W,b.top]],'#def3ff55',1);
    const left=m?13:pad+24;
    Sky.enamel.button(c,left,y-17,34,34,'blue',2,1.5);icon(c,'flag',left+17,y,22,P.lime);
    Sky.enamel.letter(c,'헌장',left+44,y,m?22.6:26,'#fff9da','italic','left',m?80:98);
    const round=R.openCity(g.s)?'유토피아':(m?'R':'라운드 ')+X.turn+' / '+X.limit;
    const rx=left+(m?135:153),rw=m?72:115;
    Sky.enamel.inset(c,rx,y-15,rw,30,'base');
    text(c,round,rx+rw/2,y+.2,m?15:14.5,X.turn>=X.limit-2&&!C.free(X)?danger:P.lime,'number','center',rw-10,.61);
    hit(g,'cc.goals',left,y-23,rx-left+rw,46,'사업과 권한 기간 보기');
    const end=W-(m?10:pad+19),gap=m?43:51,items=[['cc.layer',u.layer?'map':'network',u.layer?'지형 보기':'교통 보기'],['cc.help','help','게임 방법'],['audio',g.mute?'mute':'sound','소리 전환'],['cc.menu','menu','헌장 메뉴']];
    if(Sky.radio&&!u.routes)items.splice(1,0,['finch','radio','핀치에게 헌장 묻기 (Q)']);
    items.forEach(([id,ic,label],i)=>small(c,g,id,ic,end-(items.length-i-.5)*gap,y,gap-4,label,true));
    const a=m?13:rx+rw+Math.min(71,Math.max(14,(W-1289)*.14)),w=m?W-26:end-items.length*gap-20-a;
    const H=m?b.top-48:75,cy=m?74:y;
    const meters=[
       ['예산','wallet',R.money(X.cash),C.sign(A.cash),X.cash+A.cash<0],
       ['전력','bolt',C.sign(A.grid),'',A.grid<0],
       ['교통','car',A.jams,A.jams?(m?'over':'excess'):(m?'ok':'clear'),A.jams>0],
       ['신뢰','heart',X.trust,C.sign(A.trust),X.trust<35||A.trust<0],
       ['아이디어','idea',X.ideas,C.sign(A.ideas),false]
    ];
    if(m)line(c,[[a,48],[a+w,48]],'#bfd9ec30',1);
    let x=a;
    meters.forEach(([label,ic,val,gain,alarm],i)=>{
       const span=w*[.24,.15,.202,.211,.197][i],left=x+(i?m?8:17:1),right=x+span-(i===4?0:m?6:15);
       if(i)line(c,[[x,cy-H*.3],[x,cy+H*.3]],'#bdd4eb35',1.15);
       const tx=left+(m?0:25),s=m?12.3:14;
       const tx2=m?left:tx;
       if(!m)icon(c,ic,left+9,cy-12,20,alarm?danger:weak);
       text(c,label.toUpperCase(),tx,cy-(m?10.5:12),s,alarm?danger:weak,'number','left',right-tx,1);
       const room=right-tx2,sz=m?19.3:24,tail=gain?(i===2?Math.min(m?30:49,room*.54):Math.min(m?31:43,room*.37)):0;
       text(c,val,tx2,cy+(m?10:12),sz,alarm?danger:'#fff','number','left',room-tail);
       if(gain)text(c,gain,tx2+Math.min(c.measureText(String(val)).width,room-tail)+(m?4:6),cy+(m?11:13),m?14.9:16,alarm?danger:bright,'number','left',Math.max(16,tail-2));
       hit(g,i===4?'cc.tech':i===2?'cc.layer':'cc.policy',x,cy-H/2,span,H,label+' '+val+' '+gain+' per round');
       x+=span
    })
 }
 function swatch(c,x,y,size,ic,tint,selected=false,square=false){
    const a=size*.5;
    raise(c,.31,2.5,4);
    if(square)rect(c,x-a,y-a,size,size,7,selected?tint:dark,selected?'#fff':tint,selected?2.5:1.6);
    else disk(c,x,y,a,selected?tint:dark,selected?'#fff':tint,selected?2.5:1.6);
    flat(c);icon(c,ic,x,y,size*.586,selected?dark:tint)
 }
 function plan(c,g,l,b){
    const X=g.charter,u=g.council,A=u.a,k=g.cam.k*10,h=k*Math.sin(g.v.pitch),W=l.W,m=l.mobile;
    const anchors=R.spots.map(p=>g.cam.proj([p.x,.05,p.z]));
    c.save();
    c.fillStyle=grad(c,0,b.my,0,b.my+b.mh,['#06182f64','#0d1c3600','#06152b68']);
    c.fillRect(0,b.top,W,(m?b.by:l.H)-b.top);
    const e=new Map();
    for(const r of X.rivals)if(r.target>=0)e.set(r.target,r);
    for(const p of R.spots){
       const n=p.n,owner=X.owner[n],seen=X.seen[n],selected=u.n===n,hot=hover(g,'cc.lot.'+n),[x,y]=anchors[n];
       const free=owner===-1,resource=C.resources[X.ground[n]],known=seen&&free;
       const can=free&&(seen?C.elig(X,n):C.canScan(X,n));
       const rival=owner>0?C.cities[owner-1]:null,our=owner===0;
       const hue=rival?rival.tint:our?bright:known?resource.tint:can?'#bbd7e7':'#8295aa';
       const w=k*.962,span=h*.946,xx=x-w/2,yy=y-span/2;
       const active=hot||selected,tint=selected?P.lime:hot?'#fff':hue,works=C.facility(X,n);
       // A real cut in the map fog. Adjacent blanks are easy to survey.
       if(!seen){
          rect(c,xx,yy,w,span,6,can?'#11304ed9':'#081a30e3');
          c.save();c.beginPath();c.roundRect(xx,yy,w,span,6);c.clip();
          for(let j=-w;j<w;j+=m?9.5:13)line(c,[[xx+j,yy+span],[xx+j+span,yy]],can?'#8fb5d022':'#6487a420',1.42);
          c.restore()
       }else if(free){
          rect(c,xx,yy,w,span,6,can?resource.tint+'40':'#162e41a0')
       }else if(u.layer)rect(c,xx,yy,w,span,6,'#071e3694');
       if(u.routes&&!our)rect(c,xx,yy,w,span,6,'#0d25429e');
       if(selected&&!g.still){
          const f=L.step((g.now-u.focusSince)/.45);
          rect(c,xx-5+f*5,yy-5+f*5,w+10-f*10,span+10-f*10,8,null,'rgba(207,255,132,'+(1-f)+')',2.5)
       }
       rect(c,xx,yy,w,span,6,active?'#e7ff6e1b':null,active?tint:hue+(free&&can?'b6':rival?'eb':'61'),selected?3:hot?2.3:rival?2:1.25);
       const at=R.spots[n].name;
       if(u.routes){
          if(!our)icon(c,'lock',x,y,m?13:17,'#e0eeff84');
       }else if(m&&h<53){
          if(free||rival||selected||X.retro[n]){
             const ic=seen?free?resource.icon:rival?'flag':works?works.icon:'city':can?'survey':'lock';
             if(!u.layer||free||rival)swatch(c,x,y,Math.min(29,h*.67),ic,tint,active,!!rival)
          }
       }else{
          if(free){
            if(!seen&&!can){icon(c,'lock',x,y,m?17:20,'#7a92a8')}
            else swatch(c,x,y-(m?0:6),Math.min(h*.55,m?31:38),known?resource.icon:'survey',tint,active);
            if(!m&&can){if(known)rect(c,x-w*.455,y+span*.312-10,w*.91,21,6,'#081a2eea');text(c,known?resource.short:'조사',x,y+span*.312,Math.min(15,k*.153),tint,'number','center',w-12)}
          }else if(!u.layer){
             if(rival)swatch(c,x,y-(m?0:6),Math.min(h*.59,m?29:35),'flag',hue,true,true);
             if(works)swatch(c,x,y,26,works.icon,works.tint,false,true);
             if(!m){
                const label=rival?rival.short:Sky.panels.nameOf(X.slots[n]);
                rect(c,x-w*.459,y+span*.32-10,w*.918,21,6,'#05182de3');
                text(c,label,x,y+span*.32,Math.min(14,k*.146),rival?hue:'#fff','bold','center',w*.88)
             }
          }
       }
       if(!m||selected&&h>50){
          const w1=m?21:27,hh=m?15:18;
          rect(c,xx+3,yy+3,w1,hh,4,active?tint:'#051829dd');
          text(c,at,xx+3+w1/2,yy+3+hh/2,m?10.8:12,active?dark:'#e3eff9','number','center',w1-3)
       }
       const pier=X.rivals.find(a=>a.pier===n);
       if(pier&&!u.routes&&!u.layer){
          const mx=x+w*.5-(m?8:14),my=y-span*.5+(m?9:14);
          disk(c,mx,my,m?8:11,C.cities[pier.i].tint,navy,1.4);icon(c,'water',mx,my,m?12:16,dark)
       }
       if(e.has(n)&&!u.routes){
          const r=e.get(n),x1=x+w/2-(m?8:15),y1=y-span/2+(m?9:14);
          disk(c,x1,y1,m?7.5:10.5,C.cities[r.i].tint,navy,1.5);
          icon(c,'flag',x1,y1,m?10:14,dark)
       }
       const label=u.routes?at+(our?' · 노선 추가 또는 단축':' · 소유 아님'):at+' · '+(free?seen?resource.name:can?'조사':'미확인':Sky.panels.nameOf(X.slots[n])+' · '+(rival?rival.name:'내 도시'));
       hit(g,'cc.lot.'+n,x-k/2,y-h/2,k,h,label)
    }
    if(u.routes)Sky.bureau.map(c,g,l,anchors,k,h);
    else if(u.layer){
       const a=u.preview??A;
       for(const e of a.edges){
          const [x,y]=anchors[e.a],[xx,yy]=anchors[e.b],dx=xx-x,dy=yy-y;
          const tint=e.used>e.cap?'#ff7a48':e.used===e.cap?'#ffcf55':'#67fce4';
          const wide=Math.min(k*.15,3.5+e.used*1.6);
          line(c,[[x,y],[xx,yy]],'#071b32e9',wide+3);line(c,[[x,y],[xx,yy]],tint,wide);
          if(!g.still){
             const f=(g.now*.71)%1;disk(c,x+dx*f,y+dy*f,Math.min(3.5,wide*.5),'#fff')
          }
          const w=m?24:38;
          rect(c,x+dx*.5-w/2,y+dy*.5-(m?8:11),w,m?16:22,6,dark,tint,1.3);
          text(c,e.used+'/'+e.cap,x+dx*.5,y+dy*.5,m?11:14,tint,'number','center',w-3)
       }
       for(let n=0;n<30;n++)if(a.d[n]===0)swatch(c,...anchors[n].slice(0,2),m?18:29,'rail',bright,true)
    }
    if(!m){
       const left=b.mx+15,top=b.top+13,span=b.mw-30;
       const expiring=X.rivals.filter(r=>!r.allied).sort((a,b)=>b.power-a.power)[0];
       const first=u.routes?'노선 계획':u.layer?'선은 통행 / 차로를 나타내요':X.scans?X.scans+' free survey'+(X.scans>1?'s':''):'조사  $3M';
       const ico=u.routes?'rail':u.layer?'network':'survey';
       const track=!C.free(X)&&u.projects[g.projectPin];
       const progress=track?track.name+'   '+track.done+' / '+track.rows.length:A.lots+' / 구역 8';
       const labels=[[first,ico,bright,'cc.layer'],[expiring?C.cities[expiring.i].short+'   '+expiring.power+' / '+X.threat:'모든 도시 동맹','flag',expiring?C.cities[expiring.i].tint:bright,'cc.neighbors'],[progress,track?'pin':'city',track?C.tints[track.id]:'#fff','cc.goals']];
       const w=Math.min(span/3-8,228);
       labels.forEach(([label,ic,tint,id],i)=>{
          const x=left+span/2+(i-1)*(w+8)-w/2;
          rect(c,x,top,w,35,11,hover(g,id)?'#244460':'#0a1e33ef','#c7e1fa52',1);
          icon(c,ic,x+20,top+17.5,20,tint);text(c,label,x+w/2+10,top+17.3,16,tint,'number','center',w-50);
          hit(g,id,x,top,w,35,label)
       })
    }
    c.restore()
 }
 function miniature(c,g,id,x,y,w,h,cn,m){
   const X=g.charter,u=g.council,q='cc.card.'+id,on=u.plan===id;
   const cost=C.price(X,u.n,id,u.a);
   const hue=on?P.lime:hover(g,q)?'#fff':'#9db8d3';
   c.save();c.beginPath();c.roundRect(x,y,w,h,10);c.clip();
   Sky.posters.draw(c,id,x,y,w,h-(m?18:28));
   rect(c,x,y+h-(m?22:30),w,m?22:30,0,on?P.lime:navy);
   text(c,R.cards[id].name,x+w/2,y+h-(m?11:15),m?14.6:15.9,on?dark:'#fff','bold','center',w-8);
   const val=C.free(X)?'무료':R.money(cost);
   rect(c,x+3,y+3,46,20,6,'#07182ce8');
   text(c,val,x+26,y+13,13.9,cost>X.cash?danger:'#fff','number','center',42);
   c.restore();
   rect(c,x,y,w,h,10,null,hue,on?3:1.3);
   hit(g,q,x,y,w,h,R.cards[id].name+', '+val+'. 이 계획 선택')
 }
 function strip(c,g,x,y,w,h,q,m){
   const u=g.council,X=g.charter;
   const tiles=[['예산',R.money(Math.max(0,q.balance)),q.balance<0],['전력',C.sign(q.a.grid),q.a.grid<0],['초과',q.a.jams,q.a.jams>0],['신뢰',q.confidence,q.confidence<X.trust],['아이디어',X.ideas+q.a.ideas,false]];
   Sky.enamel.inset(c,x,y,w,h,'base');
   tiles.forEach(([name,v,bad],i)=>{
      const left=x+w*i/5;
      if(i)line(c,[[left,y+8],[left,y+h-8]],'#d7f1fc24',1.2);
      text(c,name,left+w/10,y+h*.285,m?12.7:14.2,weak,'bold','center',w/5-5);
      text(c,v,left+w/10,y+h*.691,m?16.3:20,bad?danger:bright,'number','center',w/5-7)
   })
 }
 function rail(c,g,l,b){
    const X=g.charter,u=g.council,n=u.n,p=R.spots[n],a=u.a,r=C.other(X,n),m=l.mobile;
    const free=C.free(X),lot=X.owner[n]===-1,owned=!r&&!lot;
    const eligible=C.elig(X,n)||free&&p.core<0;
    const resource=C.resources[X.ground[n]],seen=X.seen[n],district=X.slots[n];
    const rival=X.rivals.find(q=>q.target===n);
    const x=b.bx,y=b.by,w=b.bw,h=b.sheet,pad=m?12:20,left=x+pad,room=w-pad*2;
    const edge=left+room,xx=x+w/2;
    const tag=seen?lot?resource.name:Sky.panels.nameOf(district):'미개척';
    const hd=y+(m?23:35),base=y+h-(m?10:17),bh=m?43:55,by=base-bh;
    const ready=u.projects.find(q=>q.ready)&&!free;
    const btn=(id,x,y,w,h,title,mode,ic,size,block=false,aria)=>button(c,g,'cc.'+id,x,y,w,h,title,mode,ic,size,block,aria);
    Sky.enamel.window(c,x,y,w,h,'deep',true,!m);
    Sky.enamel.button(c,left,hd-14,40,28,'yellow',2,1.5);
    text(c,p.name,left+20,hd,17,navy,'number','center');
    const tools=eligible?(m?135:154):m?100:112;
    Sky.enamel.letter(c,tag,left+52,hd,m?22.5:28,'#fff9da','italic','left',room-tools-60);
    if(eligible){
       const swapWidth=m?40:46;
       if(!free)small(c,g,'cc.swap',X.redraw?'check':'swap',edge-tools+swapWidth/2,hd,swapWidth-2,X.redraw?'새로 뽑기 사용함':'고른 카드 새로 뽑기',true);
       btn('cards',edge-tools+swapWidth+4,hd-(m?17:20),tools-swapWidth-4,m?34:40,'계획','navy','deck',m?15:17)
    }else if(owned&&p.core<0)btn('zones',edge-tools,hd-17,tools,34,'용도 지정','navy','city',16,false,'용도와 일자리 (D)');
    else btn('pick',edge-tools,hd-17,tools,34,'다음 부지','navy','',16);
    if(!m)line(c,[[left,hd+32],[edge,hd+32]],'#e0ecff30',1.3);
    const readyButton=()=>btn('goals',left,by,room,bh,'유토피아 세우기','lime','trophy',19);
    if(eligible){
       const py=m?y+46:y+123;
       const ph=m?clamp(h-175,62,92):clamp(h*.188,106,131);
       const cw=(room-16)/3;
       const id=u.plan,plan=C.plans[id],q=B.forecast(g,'build',n,id);
       if(!m){
          icon(c,resource.icon,left+11,y+92,21.5,resource.tint);
          text(c,resource.detail,left+30,y+91,16.7,resource.tint,'bold','left',room-35);
          if(rival)text(c,C.cities[rival.i].short+' 이 구획을 원하는 라운드 '+rival.due,left+30,y+111,13.9,danger,'number','left',room-35)
       }
       const hand=X.hand.includes(id)?X.hand:[X.hand[0],X.hand[1],id];
       hand.forEach((id,j)=>miniature(c,g,id,left+j*(cw+8),py,cw,ph,j,m));
       const sy=m?by-51:by-97;
       if(!m){
          const y0=py+ph+40;
          text(c,plan.name,left,y0,31,'#fff','italic','left',room-91,-.65);
          text(c,R.eras[plan.era].toUpperCase(),edge,y0,13.7,Sky.print.accents[plan.era].hi,'number','right',89,1);
          para(c,plan.detail,left,y0+38,room,17.7,pale,'regular',21.7,2);
          const gains=[['wallet',q.cash,'income'],['bolt',q.grid,'power'],['car',q.jams,'excess'],['heart',q.trust,'trust'],['idea',q.ideas,'ideas']];
          const row=y0+103;
          gains.forEach(([ic,v,s],j)=>{
             const px=left+room*j/5;
             const tint=(ic==='car'?v>0:v<0)?danger:v?bright:weak;
             icon(c,ic,px+15,row,22,tint);
             text(c,C.sign(v),px+32,row,19,tint,'number','left',room/5-32);
             text(c,s,px+room/10-3,row+24,14.2,weak,'regular','center',room/5-2)
          });
          const alert=q.a.shortage?'전력이 모자라요. 방앗간이나 태양광 발전소를 더하세요.':q.a.jams?'도로가 막혔어요. 교통이나 메트로 허브를 써 보세요.':q.a.trust<0?'신뢰가 떨어져요. 공원이나 복지가 도움이 돼요.':X.hand.includes(id)?(q.cost<plan.cost?'지역 절감  ·  −$'+(plan.cost-q.cost)+'M':'손에 있음  ·  예비 수수료 없음'):'예비 계획  ·  $3M 수수료 포함';
          if(!free){
            rect(c,left,sy-78,room,38,9,'#162f48');
            icon(c,'info',left+20,sy-59,19,q.a.trust<0?danger:weak);
            text(c,alert,left+38,sy-59,15.1,q.a.trust<0?danger:pale,'bold','left',room-51)
          }
          text(c,free?'자유 건설':'이번 라운드 후',left,sy-23,13,weak,'number','left',room*.47,1.3);
          text(c,free?'도시 열기':q.block||'한 라운드',edge,sy-23,15.2,q.block?danger:'#fff','number','right',room*.52);
       }else if(sy-py-ph>23){
          text(c,(q.block||'건설 후')+'   ·   '+(free?'무료':resource.short),left,sy-14,14.6,resource.tint,'bold','left',room-8)
       }
       if(!free)strip(c,g,left,sy,room,m?45:68,q,m);
       else text(c,'모든 구역이 무료예요. 블록을 바꿀 수도 있어요.',xx,sy+(m?20:30),m?15.5:17,bright,'bold','center',room);
       const w1=free&&!owned?0:room*.39;
       if(free&&owned)btn('retro',left,by,w1,bh,'공방','navy','rise',m?16.5:18.4);
       if(!free){
          if(ready)btn('goals',left,by,w1,bh,'유토피아 준비 완료','lime','trophy',m?15:17);
          else btn('do.grant',left,by,w1,bh,'보조금 +$6M','navy','',m?16.5:18.4,false,'$6M과 아이디어 1, 신뢰 1을 받고 라운드를 마칩니다')
       }
       const label=q.block||((!lot?'교체':'건설')+(free?'  ·  무료':'   '+R.money(q.cost)));
       btn('build',left+w1+(w1?10:0),by,room-w1-(w1?10:0),bh,label,ready?'blue':'lime',q.block?'lock':'right',m?18:20.5,!!q.block,label+' · '+plan.name)
    }else{
       let title='',body='',foot='',op='',label='',cost=0,ic='survey',q=null;
       if(!seen){
          title=C.canScan(X,n)?'이 구획 공개':'조사 범위 밖';
          body=C.canScan(X,n)?'지역 자원이나 잃어버린 유물을 찾으세요. 조사는 라운드를 끝내지 않아요.':'이웃 구획을 공개하거나, 정밀 조사를 연구해 지역 전체를 살펴보세요.';
          foot=X.scans?X.scans+' free survey'+(X.scans>1?'s':'')+' 이번 라운드에 남음':'추가 조사는 한 번에 $3M이 들어요.';
          op='scan';cost=X.scans?0:3;label=cost?'조사  $3M':'조사 무료'
       }else if(r){
          const city=C.cities[r.i],cap=city.start===n;
          title=city.name+(r.allied?'  ·  동맹':cap?'  ·  수도':'  ·  전초기지');
          body=cap?X.hard?'보호된 수도예요. 항구 주문을 공급해 공적 3을 얻은 뒤 협약을 맺으세요.':'수도는 보호되고 있어요. 두 번 교역하고 동맹을 제안하면 이 도시를 경주에서 뺄 수 있어요.':'연결된 전초기지는 내 도시로 올 수 있어요. 인수하면 그들의 권한이 6 줄고 교역 공적 1이 사라져요.';
          foot=city.name+'    '+r.power+' / '+X.threat+' mandate';
          if(!cap&&C.neighbor(X,n)){op='annex';q=B.forecast(g,op,n);cost=q.cost;label='매입 '+R.money(cost);ic='flag'}
          else {op='deal.'+r.i;label='협상';ic='link'}
       }else if(owned){
          const core=p.core>=0,works=C.facility(X,n);
          const zone=X.zones[n];
          title=core?'창설 구역':zone?C.zones[zone].name+'   ·   '+a.workers.used[n]+' / '+C.zones[zone].slots+' filled':works?works.name:'공공 사업';
          body=core?'도시 서비스가 여기서 시작돼요. 이웃 통근자들이 이 정류장에서 이동을 마칠 수 있어요.':works?works.detail:'태양광 차양, 의원, 도서관 중 하나를 설치하세요. 구역마다 업그레이드는 하나예요.';
          const list=[a.services[1][n]?'의원':'',a.services[2][n]?'도서관':''].filter(Boolean);
          foot=core?'이 부지는 보호되고 있어요.':list.length?'제공   ·   '+list.join('   +   '):resource.name+'  ·  '+resource.detail;
          if(core){op='see';label='구역 방문';ic='walk'}
          else{op='retro';label=works?'서비스 보기':'개조  $6M';ic=works?works.icon:'rise'}
       }else{
          title='전력망 확장';body='이웃 구역을 지어 이 부지를 도시와 연결하세요.';foot=resource.detail;
          op='pick';label='변경 찾기';ic='right'
       }
       const blocked=['annex','scan'].includes(op)?C.check(X,op,n,0):'';
       const can=!blocked;
       const center=m?y+60:y+212;
       if(!m){
          if(district>=0&&district<10)Sky.print.model(c,g,district,xx-99,y+84,198,132);
          else{
             const tt=r?C.cities[r.i].tint:seen?resource.tint:bright;
             I.halo(c,xx,y+148,107,tt+'44',tt+'00');
             disk(c,xx,y+148,48,'#0c1d35',tt,2);icon(c,seen?lot?resource.icon:'city':ic,xx,y+148,52,tt)
          }
       }
       const titleY=m?center:center+43;
       text(c,title,xx,titleY,m?19.5:27,'#fff','italic','center',room,-.48);
       para(c,body,xx,titleY+(m?24:40),room-8,m?16:18.65,pale,'regular',m?18.8:24,m?2:4,'center');
       if(m&&q)strip(c,g,left,by-52,room,45,q,m);
       else{
          const fy=m?by-26:y+419;
          text(c,blocked||foot,xx,fy,m?15:17.5,blocked?danger:bright,'bold','center',room);
          if(!m&&rival)text(c,C.cities[rival.i].short+' 이 구획을 원하는 라운드 '+rival.due,xx,fy+32,16,danger,'number','center',room);
          if(!m&&q)strip(c,g,left,by-89,room,65,q,m);
          else if(!m&&a.local[n]){
             const z=a.local[n];text(c,C.delta(z.cash,z.ideas,z.trust)||'공공 서비스',xx,by-59,17,weak,'number','center',room)
          }else if(!m&&!r){
             const hint=u.layer?'교통 보기   ·   통행 / 도로 용량':'라운드마다 건설, 보조금, 개조 중 하나';
             text(c,hint,xx,by-57,16,weak,'number','center',room)
          }
       }
       const leftOp=ready?'goals':!lot&&op!=='see'?'see':free?'exit':'do.grant';
       btn(leftOp,left,by,room*.39,bh,ready?'유토피아 준비 완료':leftOp==='see'?'방문':free?'도시 닫기':'보조금 +$6M',ready?'lime':'navy',leftOp==='see'?'walk':'',m?16:18.25);
       btn(op,left+room*.39+9,by,room*.61-9,bh,label,'lime',can?ic:'lock',m?17:19.2,!can,blocked||label)
    }
 }
 function dock(c,g,l,b){
    const m=l.mobile,u=g.council,X=g.charter;
    const ready=u.projects.some(p=>p.ready)&&!C.free(X);
    const canStudy=C.tech.some(t=>!C.check(X,'study',t.id,0));
    const active=X.event>=0,pin=u.projects[g.projectPin];
    const cargo=X.rivals.some((r,i)=>!r.allied&&r.pier<0&&r.frozen<X.turn&&r.power+4<X.threat&&R.spots.some(p=>p.water&&X.owner[p.n]===0&&C.shippingTypes(X,i).includes(X.slots[p.n])));
    const W=m?l.W-12:Math.min(952,b.mw-22),x=m?6:b.mx+(b.mw-W)/2;
    const y=l.H-b.dock+7,h=b.dock-(m?13:23);
    const hiring=X.hard&&u.a.lots>0&&u.a.workers.filled<C.employedGoal&&X.permit<0;
    const entries=C.free(X)?
      [['cc.goals','trophy','유토피아'],['cc.notes','book','일지'],['cc.routes','rail','교통'],['cc.see','walk','탐험'],['cc.log','calendar','레코드'],['cc.exit','door','나가기']]:
      [['cc.tech','idea','연구',canStudy],['cc.neighbors','flag','도시',cargo],['cc.routes','rail','교통'],[active?'cc.vote':hiring?'cc.zones':'cc.policy',active?'hand':hiring?'city':'settings',active?'표결':hiring?'용도 지정':'정책',active||hiring],['cc.goals',pin?'pin':'trophy',pin&&m?C.fields[pin.id]+' '+pin.done+'/'+pin.rows.length:'사업',ready],['cc.see','walk','탐험']];
    Sky.enamel.button(c,x,y,W,h,'navy',3,2);
    const w=W/entries.length;
    entries.forEach(([id,ic,title,pulse],j)=>{
       const left=x+w*j,hue=pulse?P.lime:'#f0faff',hot=hover(g,id);
       if(j)line(c,[[left,y+11],[left,y+h-11]],'#adc6dc36',1.2);
       if(hot)Sky.enamel.button(c,left+4,y+4,w-8,h-8,'blue',1,1.5);
       icon(c,ic,left+(m?w/2:26),y+(m?16:h/2),m?21:25,hue);
       text(c,title,left+w/2+(m?0:12),y+(m?38:h/2),m?13.9:18.6,hue,'bold','center',w-(m?10:54));
       if(pulse)disk(c,left+w-(m?13:9),y+(m?12:10),3.5,P.lime);
       hit(g,id,left,y,w,h,title)
    })
 }
 function draw(c,g,l){
    if(g.council.watch)return Sky.chronicle.draw(c,g,l);
    if(g.council.page==='atlas')return Sky.atlas.draw(c,g,l);
    const b=B.bounds(l),u=g.council,X=g.charter;
    u.preview=null;
    if(!u.routes&&u.layer&&!C.terminal(X)&&C.elig(X,u.n)){
       const q=B.forecast(g,'build',u.n,u.plan);
       if(!q.block)u.preview=q.a
    }
    plan(c,g,l,b);head(c,g,l,b);
    if(u.routes)Sky.bureau.panel(c,g,l,b);
    else{rail(c,g,l,b);dock(c,g,l,b)}
    if(u.page)Sky.dispatch.draw(c,g,l)
 }
 return {draw}
})();
