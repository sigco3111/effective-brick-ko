'use strict';
// Out-of-turn decisions and the municipal desk. No timer runs behind these panes.
Sky.dispatch=(()=>{
 const C=Sky.charter,I=Sky.ink,L=Sky.layout,R=Sky.rules;
 const {text,para,icon,line,rect,grad,disk,poly,raise,flat,colors:P}=I;
 const weak='#b5cbdf',bright='#88f1d7',warn='#ffad86',navy='#0b2037',pale='#e9f3ff';
 function draw(c,g,l){
    const u=g.council,X=g.charter,A=u.a,page=u.page;
    const dialog=(height,heading,kicker,body,w=500,closable=true)=>Sky.panels.dialog(c,g,l,w,height,heading,kicker,closable,body);
    const btn=(id,x,y,w,h,s,theme='navy',ic='',sz=18.6,off=false,label=null)=>L.button(c,g,'cc.'+id,x,y,w,h,s,theme,ic,sz,off,label);
    const full=(id,y,w,s,theme='navy',ic='',off=false,sz=19.1,desc=null)=>btn(id,24,y,w-48,50,s,theme,ic,sz,off,desc);
    const pair=(y,w,A,B)=>{[A,B].forEach(([id,s,theme,ic,off],k)=>btn(id,24+(w-38)/2*k,y,(w-58)*.5,49,s,theme,ic,18.3,off))};
    const rule=(w,y)=>Sky.enamel.rule(c,26,y,w-52);
    function tabs(w,labels,tints=[],y=130){
       const span=(w-42)/labels.length;
       labels.forEach((s,i)=>{
          const key='cc.tab.'+i,x=21+span*i,on=u.tab===i;
          const hue=tints[i];
          Sky.enamel.button(c,x+3,y,span-6,42,on?'yellow':L.hover(g,key)?'blue':'navy',3,2,on);if(hue&&!on)Sky.pixel.fill(c,x+14,y+35,span-28,3,hue,0);
          text(c,s,x+span/2,y+21,16.9,on?P.dark:'#fff','bold','center',span-19);
          L.hit(g,key,x,y,span,42,s)
       })
    }
    function row(y,w,ic,title,detail,tint=bright){
       Sky.enamel.inset(c,26,y,41,41,'base');icon(c,ic,46.5,y+20.5,25,tint);
       text(c,title,81,y+7,20.1,'#fff','bold','left',w-103);
       para(c,detail,81,y+32,w-111,17.8,weak,'regular',21.6,3)
    }
    const info=(s,w,y,sz=17.1,tint=weak)=>text(c,s,w/2,y,sz,tint,'bold','center',w-50);
    if(page==='zones'||page==='zoningGuide')return Sky.zoning.draw(c,g,l);
    if(page==='intro')return dialog(705,'메리디안 헌장','전략   /   별도의 도시',(w,h)=>{
       // Small locator plate. The chart is drawn from this run's real geography.
       const y=121;
       Sky.enamel.inset(c,25,y,w-50,145,'well');
       const x=w-152;
       for(let p of R.spots){
          const px=x+Math.round((p.i+2)*21),py=y+17+(p.j+3)*18.2,owner=X.owner[p.n];
          const tint=owner<0?'#325470':owner===0?P.lime:C.cities[owner-1].tint;
          rect(c,px,py,18,15,3,tint);
          if(owner>=0)icon(c,owner?'flag':'city',px+9,py+7.7,11,navy)
       }
       for(let j=0;j<3;j++)line(c,[[x,y+86+5*j],[x+24,y+84+5*j],[x+62,y+87+5*j],[x+103,y+83+5*j]],'#70d3ec99',1.4);
       Sky.enamel.letter(c,'두 명의',43,y+36,30,'#fff9da','italic','left',w-217);
       Sky.enamel.letter(c,'경쟁 시장을',43,y+70,30,P.lime,'italic','left',w-217);
       Sky.enamel.letter(c,'이기고 유토피아로!',43,y+104,30,'#fff9da','italic','left',w-217);
       row(291,w,'survey','변경을 탐험하세요','줄무늬 구획을 조사해 자원을 찾으세요. 라운드마다 첫 조사는 무료예요.');
       row(380,w,'city','구역 여덟 개 짓기','계획과 연결된 부지를 고르세요. 건설이나 개조, 보조금 수령은 라운드를 끝내요.');
       row(472,w,'trophy','유토피아 경주에서 이기기','다른 도시가 권한을 얻기 전에 사업 하나의 목표를 채우세요. 신뢰는 0 위로 유지해야 해요.',P.lime);
       full('start.0',566,w,'도시 세우기   /   16 라운드','lime','flag');
       pair(626,w,['start.1','전문가 · 14 라운드','navy','bolt'],['exit','카드로 돌아가기','navy','left'])
    });
    if(page==='works'){
       const n=u.n,site=R.spots[n],id=u.tab,s=C.facilities[id],f=C.facility(X,n);
       const same=f===s,locked=!!f&&!C.free(X),free=C.free(X);
       const q=same?null:Sky.chamber.forecast(g,'retro',n,id);
       const target=id?C.reach(X,n):[n,...site.neighbors.filter(i=>X.owner[i]===0)];
       const overlap=id?target.filter(i=>A.services[id][i]>(same?1:0)):[];
       const fresh=target.length-overlap.length;
       return dialog(680,'공공 사업',site.name+'    /    '+Sky.panels.nameOf(X.slots[n])+'    /    '+(free?'무료':R.money(X.cash)),(w,h)=>{
          tabs(w,C.facilities.map(a=>a.short),C.facilities.map(a=>a.tint));
          const hue=s.tint;
          Sky.enamel.inset(c,25,191,w-50,267,'base');
          const x0=41,y0=207,cx=35,cy=34;
          // Keep the same five by six geography and actual links as the main map.
          line(c,[[x0-6,y0+144],[x0+59,y0+142],[x0+114,y0+147],[x0+174,y0+144]],'#2a6693',6);
          for(const p of R.spots){
             const i=p.n,x=x0+cx*(p.i+2),y=y0+cy*(p.j+3)-(p.j>0?14:0);
             if(i>=15&&i<=18)line(c,[[x+15,y+22],[x+15,y+cy+30]],'#516782',4);
             const our=X.owner[i]===0,on=target.includes(i),duplicate=overlap.includes(i);
             const tone=i===n?hue:on&&!duplicate?hue+'65':our?'#24415c':'#142940';
             rect(c,x,y,30,28,5,tone,on||our?(on?hue:'#7191aa'):null,i===n?2:1);
             if(i===n)icon(c,s.icon,x+15,y+14,20,navy);
             else if(duplicate)icon(c,'check',x+15,y+14,15,hue);
             else if(our)text(c,p.name,x+15,y+14,14,on?'#fff':weak,'number','center',25)
          }
          const l=234,r=w-l-36;
          text(c,s.name,l,224,23.5,hue,'italic','left',r,-.45);
          para(c,s.detail,l,258,r,17.3,pale,'regular',21.5,4);
          const count=id?target.length:target.length-1;
          const units=id?count===1?'district':'districts':count===1?'road':'roads';
          text(c,count+' '+units+(id?' in reach':' linked'),l,348,18.1,hue,'bold','left',r);
          const extra=id?(overlap.length?fresh+' unique, '+overlap.length+' shared. ':'')+'도로 둘 또는 다리 하나. '+(overlap.length?'공유 부지는 한 번만 셉니다.':'새로 지은 구역만 셉니다.'):'도시가 넓어지면 늘어난 차로는 이곳의 새 도로에 적용돼요.';
          para(c,extra,l,380,r,16.4,weak,'regular',20.6,3);
          const a=q?.a||A;
          const label=same?'설치됨   /   현재 네트워크':locked?'미리보기만   /   '+f.short+' installed':free?'무료 건설':'이번 라운드 후';
          text(c,label.toUpperCase(),26,486,14.2,weak,'number','left',w-111,.95);
          const data=[['예산',R.money(Math.max(0,!free&&q?q.balance:X.cash)),!free&&q?.balance<0],
             ['전력',C.sign(a.grid),a.grid<0],['초과',a.jams,a.jams>0],
             ['신뢰',!free&&q?q.confidence:X.trust,!free&&q?.confidence<X.trust],['아이디어',X.ideas+(!free&&q?a.ideas:0),false]];
          const span=(w-50)/5;
          Sky.enamel.inset(c,25,506,w-50,71,'base');
          data.forEach(([key,v,danger],i)=>{
             const x=25+span*(i+.5);
             text(c,key,x,525,15.8,weak,'bold','center',span-7);
             text(c,v,x,554,21,danger?warn:bright,'number','center',span-7)
          });
          if(locked||same)full('back',600,w,'구역으로 돌아가기','navy','left');
          else full('install',600,w,q.block||('설치 '+s.short.toLowerCase()+'   /   '+(free?'무료':'$6M  ·  1 라운드')),'lime',q.block?'lock':s.icon,!!q.block)
       },510)
    }
    if(page==='tech')return dialog(691,'연구',X.ideas+' ideas    /    '+C.sign(A.ideas)+' per round',(w,h)=>{
       tabs(w,C.fields,C.tints);
       const field=u.tab,hue=C.tints[field];
       for(let j=0;j<3;j++){
          const t=C.tech[field*3+j],on=C.has(X,t.id),blocked=C.check(X,'study',t.id,0);
          const y=189+j*137;
          if(j)line(c,[[48,y-20],[48,y+8]],on?hue:'#466078',3);
          Sky.enamel.inset(c,24,y,w-48,125,on?'well':'base',on);
          disk(c,49,y+26,14,on?hue:'#0b2034');
          if(on)icon(c,'check',49,y+26,17,navy);
          else text(c,j+1,49,y+26,16.5,hue,'number','center');
          text(c,t.name,73,y+26,21,'#fff','bold','left',w-202);
          text(c,t.cost+' ideas',w-40,y+26,17.6,hue,'number','right',100);
          para(c,t.desc,40,y+55,w-80,16.35,pale,'regular',18.5,2);
          const title=on?'습득':blocked||'배우기   ·   '+t.cost+' ideas';
          if(!on&&!blocked)btn('do.study.'+t.id,38,y+81,w-76,35,title,'lime','idea',16.6);
          else text(c,title,41,y+99,15.8,on?bright:weak,'number','left',w-80)
       }
       full('goals',610,w,'유토피아 사업 보기','navy','trophy')
    });
    if(page==='goals')return dialog(675,'유토피아 사업',A.lots+'새 구역   /   '+(C.free(X)?'유토피아':'라운드 '+X.turn+' of '+X.limit),(w,h)=>{
       tabs(w,C.fields,C.tints);
       const p=u.projects[u.tab];
       const hue=C.tints[p.id];
       icon(c,p.icon,48,215,29,hue);text(c,p.name,77,215,29,hue,'italic','left',w-254,-.65);
       text(c,p.desc,29,253,17.9,pale,'regular','left',w-58);
       p.rows.forEach((a,j)=>{
          const jobs=a.label==='일하는 주민',tight=p.rows.length===6;
          const y=(tight?290:296)+j*(tight?42:51);
          Sky.enamel.inset(c,25,y-(tight?18:21),w-50,tight?37:43,a.ok?'well':'base');
          icon(c,a.ok?'check':'lock',48,y,19.5,a.ok?bright:weak);
          text(c,jobs?a.label+'   /   용도 지정  ›':a.label,69,y,17.3,jobs?bright:'#fff','bold','left',w-193);
          if(jobs&&!C.terminal(X))L.hit(g,'cc.zones',25,y-18,w-50,37,'주거와 일자리 용도 지정');
          const val=a.need===0?a.val+' excess':a.need===1&&j===1?a.ok?'습득':'연구':a.val+' / '+a.need;
          text(c,val,w-40,y,16.6,a.ok?bright:weak,'number','right',102)
       });
       if(!C.free(X)&&!p.ready){
          const tracked=g.projectPin===p.id;
          btn('pin',w-158,194,133,41,tracked?'고정 해제':'추적',tracked?'lime':'navy','pin',17.4)
       }
       const help=C.free(X)?C.goals[X.goal].name+' inaugurated':p.ready?'취임 준비 완료. 더 이상 턴이 필요 없어요.':X.hard&&A.workers.filled<C.employedGoal?'용도 지정(D)을 열어 주거와 일자리를 연결하세요.':g.projectPin===p.id?'이 사업을 도시 지도에서 추적하고 있어요.':'한 갈래를 고르세요. 지도에서 추적할 수 있어요.';
       info(help,w,550,17.15,p.ready||C.free(X)?P.lime:pale);
       if(C.free(X))pair(584,w,['resume','도시 보기','navy','map'],['vista','사업지로 날아가기','lime','fly']);
       else if(p.ready&&!C.terminal(X))full('do.found.'+p.id,584,w,'발견 '+p.name,'lime','trophy');
       else pair(584,w,[p.id===0?'neighbors':'tech',p.id===0?'다른 도시':'연구','navy',p.id===0?'flag':'idea'],['resume','도시 보기','lime','map'])
    });
    if(page==='neighbors')return dialog(689,'다른 도시','권한 경주    /    먼저 '+X.threat,(w,h)=>{
       X.rivals.forEach((r,i)=>{
          const city=C.cities[i],x=24,y=126+i*223,tint=city.tint;
          Sky.enamel.inset(c,x,y,w-48,210,'base');
          rect(c,x+14,y+14,36,36,10,tint);icon(c,'flag',x+32,y+32,22,navy);
          text(c,city.name,x+62,y+31,22.5,'#fff','bold','left',w-231);
          text(c,r.allied?'동맹':r.power+' / '+X.threat,w-39,y+31,18.3,tint,'number','right',117);
          rect(c,x+16,y+60,w-80,6,3,'#061a2e');
          rect(c,x+16,y+60,Math.max(2,(w-80)*(r.allied?1:Math.min(1,r.power/X.threat))),6,3,tint);
          const bonus=C.bounty(X,r);
          const msg=r.allied?city.pledge:r.frozen>=X.turn?'봉쇄 유지 라운드 '+r.frozen:'+'+C.rivalsScore(X,r)+' 라운드당 권한    /    '+Math.min(r.deals,C.trades(X))+' of '+C.trades(X)+' credits';
          text(c,msg,41,y+90,16.5,tint,'number','left',w-82);
          const alert=bonus?'그들이 더 얻는 것 '+bonus+' 그들이 차지하면 권한 '+R.spots[r.target].name+'. 먼저 그곳에 지어 막으세요.':city.bio;
          para(c,r.allied&&r.pier>=0?'배달 출처: '+R.spots[r.pier].name+' 라운드마다 $2M을 벌어요.':alert,41,y+115,w-82,16,bonus?warn:pale,'regular',18.5,2);
          const lot=r.target>=0?r.target:city.start,name=r.target>=0?'목표 '+R.spots[lot].name+' · R'+r.due:'수도 '+R.spots[lot].name;
          btn('target.'+lot,38,y+152,(w-86)*.5,43,name,'navy','map',16.7);
          btn('deal.'+i,w*.5+5,y+152,(w-86)*.5,43,r.allied?'조약':'협상','light','link',17.9)
       });
       const n=X.rivals.filter(r=>r.pier>=0).length,ok=X.rivals.some((r,i)=>!r.allied&&r.pier<0&&C.shipping(X,i).ports.length);
       full('shipping',582,w,'항구 주문    /    '+n+' of 2',ok?'lime':'navy','water');
       info(X.hard?'전문가 협약에는 항구 주문을 포함한 공적 3이 필요해요.':'협약을 맺어 경쟁자를 경주에서 빼세요.',w,660,16.1)
    });
    if(page==='deal'){
       const i=u.tab,r=X.rivals[i],city=C.cities[i];
       return dialog(669,city.name,Math.min(C.trades(X),r.deals)+' of '+C.trades(X)+' credits   /   '+R.money(X.cash)+' on hand',(w,h)=>{
          info(r.allied?'영구 조약  ·  '+city.pledge:r.next>X.turn?'사절 귀환 라운드 '+r.next:'교역은 정리되는 데 두 라운드가 걸려요.',w,137,17.6,city.tint);
          const options=[['deal',city.trade,city.fee,city.reward+(i===0&&r.until>=X.turn?' 라운드까지 유지 '+r.until+'.':'')],
            ['pact','협약 맺기',8,city.pledge+' 그들이 경주에서 빠져요. '+(X.hard?'항구 주문을 포함한 공적 3.':'교역 공적 2.')],
            ['block','봉쇄',4,'세 라운드 동안 그들을 멈춰요. 신뢰 5와 공적 1, 그들의 항구 주문을 잃어요.']];
          options.forEach(([op,name,cost,effect],j)=>{
             const y=167+j*135,block=C.check(X,op,i,0);
             Sky.enamel.inset(c,24,y,w-48,124,'base');
             text(c,name,40,y+22,20,'#fff','bold','left',w-164);
             text(c,R.money(cost),w-42,y+22,19,city.tint,'number','right',82);
             para(c,effect,40,y+46,w-80,16.4,pale,'regular',18.3,2);
             const title=block||name+'    '+R.money(cost);
             btn('do.'+op+'.'+i,38,y+79,w-76,36,title,j===2?'red':'lime','',16.9,!!block)
          });
          pair(590,w,['neighbors','모든 도시','navy','left'],['shipping','항구 주문','navy','water'])
       })
    }
    if(page==='shipping')return dialog(731,'항구 주문','해외 교역    /    +$'+A.exports+'M / 라운드',(w,h)=>{
       para(c,'해안에 적힌 구역 중 하나를 지으세요. 해운은 교역 공적 1과 라운드마다 $2M을 벌어요. 협력 도시는 지금 권한 4를 얻어요.',26,136,w-52,17.4,pale,'regular',21.5,3);
       X.rivals.forEach((r,i)=>{
          const y=210+i*201,city=C.cities[i],hue=city.tint;
          const sh=C.shipping(X,i),port=sh.ports.includes(u.n)?u.n:sh.select;
          const status=sh.live?'배달 중':r.allied?'영업 종료':port>=0?'공급 준비 완료':'요청';
          Sky.enamel.inset(c,24,y,w-48,189,'base');
          rect(c,40,y+16,31,31,9,hue);icon(c,'flag',55.5,y+31.5,18,navy);
          text(c,sh.title,82,y+31.5,21.5,'#fff','italic','left',w-265,-.35);
          text(c,status,w-41,y+31.5,13.8,sh.live||port>=0?P.lime:hue,'number','right',145,.54);
          text(c,city.name+'   /   '+r.power+' of '+X.threat+' mandate',42,y+66,16.8,hue,'number','left',w-84);
          const names=sh.types.map(j=>C.plans[j].name).join(' or ');
          const desc=sh.live?Sky.panels.nameOf(X.slots[r.pier])+'   ·   라운드마다 +$2M':names;
          icon(c,'water',51,y+99,19,bright);
          text(c,desc,68,y+99,17.6,pale,'bold','left',w-106);
          const plan=port<0&&sh.slot>=0&&!r.allied&&!sh.live;
          const block=sh.live||plan?'':r.allied?'조약 체결':port<0?'주변에 빈 해안 없음':C.check(X,'export',i,port);
          const act=sh.live?'quay.'+i:plan?'supplier.'+i:'ship.'+i;
          const label=block||(sh.live?'부두 방문 '+R.spots[r.pier].name:plan?'계획 '+C.plans[sh.id].name+' at '+R.spots[sh.slot].name:'출발지 '+R.spots[port].name+'    /    +4 to '+city.short);
          btn(act,39,y+124,w-78,49,label,sh.live||plan?'navy':'lime',block?'lock':sh.live?'fly':plan?'map':'water',18.5,!!block)
       });
       info(X.hard?'전문가 협약마다 진행 중인 배송이 필요해요.':'협약을 맺기 전에 주문을 받으세요.',w,631,16.1);
       full('neighbors',655,w,'모든 도시','navy','left')
    },520);
    if(page==='policy')return dialog(716,'도시 서비스','정책    /    변경은 다음 라운드부터',(w,h)=>{
       const labels=[['예산',R.money(X.cash),C.sign(A.cash)],['전력',C.sign(A.grid),'spare'],['교통',A.jams,'excess'],['신뢰',X.trust,C.sign(A.trust)],['아이디어',X.ideas,C.sign(A.ideas)]];
       const span=(w-50)/5;
       labels.forEach(([name,val,detail],j)=>{
          const x=25+span*(j+.5);
          text(c,name,x,138,15.9,weak,'bold','center',span-5);
          text(c,val,x,166,22,'#fff','number','center',span-5);
          text(c,detail,x,189,14.7,bright,'bold','center',span-5)
       });
       const trouble=A.jams||A.shortage;
       Sky.enamel.inset(c,25,218,w-50,104,'base');
       text(c,trouble?'서비스 경고':'서비스 보고',40,242,19.3,trouble?warn:bright);
       const report=A.jams?'과한 통행은 수입과 신뢰를 깎아요. 교통에서 메트로 허브나 태양광 차양, 케이블카를 더하세요.':A.shortage?'정전이 나면 아이디어가 절반이 되고 신뢰가 줄어요. 방앗간이나 헬리오를 짓거나 오커에서 배터리를 사세요.':'도로와 전력은 건강해요. 새 구역 셋이 라운드마다 유지비 $1M과 신뢰 1을 써요.';
       para(c,report,40,268,w-80,16.5,pale,'regular',19.4,3);
       C.taxes.forEach((t,j)=>{
          const y=342+68*j,key='cc.do.tax.'+j,on=X.tax===j;
          Sky.enamel.button(c,25,y,w-50,60,on||L.hover(g,key)?'blue':'navy',2,2,on);
          text(c,t.name,42,y+18,18.9,on?bright:'#fff');
          text(c,t.desc,42,y+42,16,weak,'regular','left',w-107);
          icon(c,on?'check':'angle',w-54,y+30,23,on?bright:weak);
          L.hit(g,key,25,y,w-50,60,t.name+' · '+t.desc,on)
       });
       const ww=(w-67)/3;
       btn('atlas',24,637,ww,49,'도시 도감','navy','map',16.8,false,'도시 지도에서 지역 산출을 확인하세요 (A)');
       btn('zones',34+ww,637,ww,49,'용도 지정','navy','city',16.8,false,'주거와 일자리 용도 지정 (D)');
       btn('resume',44+2*ww,637,ww,49,'적용','lime','check',16.8)
    });
    if(page==='cards')return dialog(750,'구역 계획',C.free(X)?'무료 건설':'예비 계획은 $3M이 더 들어요',(w,h)=>{
       const n=u.n;
       C.plans.forEach((p,j)=>{
          const x=23+(j%2)*(w-36)*.5,y=128+Math.floor(j/2)*109,ww=(w-56)*.5;
          const id=p.id,key='cc.card.'+id,on=u.plan===id;
          const price=C.price(X,n,id,A),tint=on?P.lime:L.hover(g,key)?'#fff':'#38536c';
          Sky.enamel.inset(c,x,y,ww,99,'base',on);
          Sky.print.model(c,g,id,x+5,y+30,70,52,false);
          text(c,p.name,x+10,y+16,17,'#fff','bold','left',ww-65);
          text(c,R.money(price),x+ww-9,y+16,15.4,price>X.cash?warn:bright,'number','right',51);
          const effect=[['income',p.cash],['power',p.grid],['trust',p.trust],['ideas',p.ideas]].filter(e=>e[1]).map(([s,v])=>C.sign(v)+' '+s);
          if(!p.trips)effect.unshift('역');
          text(c,effect[0]||'구역',x+80,y+43,15.25,pale,'number','left',ww-87);
          text(c,effect[1]||p.trips+' trips',x+80,y+64,15,weak,'number','left',ww-87);
          text(c,X.hand.includes(id)?'손에 든 카드':'예비',x+ww-10,y+84,13.1,X.hand.includes(id)?P.lime:weak,'number','right',ww-25);
          L.hit(g,key,x,y,ww,99,'선택 '+p.name+' for '+R.money(price))
       });
       full('compare',678,w,'부지 비교: '+C.plans[u.plan].name,'light','map',false,18.1,'부지 비교: '+C.plans[u.plan].name+' (A)')
    },540);
    if(page==='help')return dialog(734,'운영 방법','메리디안 헌장    /    '+X.limit+' rounds',(w,h)=>{
       tabs(w,['도시','네트워크','공방','경쟁자']);
       const guides=[
         [['survey','변경 조사하기','줄무늬 구획을 조사해 점토와 과수원, 햇빛, 기록관, 유물을 찾으세요. 라운드마다 한 번은 무료예요.'],
          ['deck','계획 고르기','라운드마다 구역 카드 세 장이 와요. 교체를 한 번 쓰거나, $3M을 더 내고 예비 계획을 고르세요.'],
          ['city','구역 연결하기','도시 옆에 지으세요. 다리 건너도 지을 수 있어요. 확인 전에 다섯 가지 합계를 살펴보세요.'],
          ['time','라운드 마치기','건설이나 매입, 개조, 보조금 수령이 라운드를 끝내요. 다른 결정은 공짜 턴이에요. 라운드마다 수입이 들어오고 새 손패가 와요.']],
         [['bolt','불을 꺼뜨리지 않기','전력이 모자라면 연구가 절반이 되고 신뢰가 줄어요. 태양광 발전소와 방앗간, 양지 부지가 전력을 더해요.'],
          ['network','통근자 따라가기','교통은 거리를 따라 역으로 모여요. 도로마다 세 통행, 다리마다 두 통행을 감당해요. 교통을 골라 계획을 미리 보세요.'],
          ['rail','막힘 풀기','붉은 도로는 돈과 신뢰를 잡아먹어요. 교통에서 구역을 이어 차로 두 개를 더하고 케이블카를 타 보세요.'],
          ['heart','주거와 일자리 용도 지정   /   D','정책에서 용도 지정을 고르세요. 두 도로 안이나 한 케이블 노선으로 주거를 상점이나 작업실에 잇습니다. 전문가는 일꾼 넷이 필요해요.']],
         [['city','구역 업그레이드','새 구역 하나를 고르세요. $6M과 한 라운드를 들여 한 번 업그레이드해요. 승리 후에는 자유롭게 교체할 수 있어요.'],
          ['sun','도로 살피기','태양광 차양은 그 부지에서 나가는 도로마다 차로 세 개를 더해요. 전력과 수입, 아이디어도 올라가요.'],
          ['heart','서비스 구역 계획','의원은 신뢰를, 도서관은 연구를 올려요. 두 도로 안의 새 구역까지, 자기 구역도 포함해 돌봐요.'],
          ['book','간격 두기','다리는 도로 둘로 쳐요. 허브는 서비스를 이어 줘요. 구역마다 의원 하나와 도서관 하나를 쓸 수 있어요.']],
         [['flag','그들의 깃발 보기','독립 도시 둘이 구획을 차지하고 권한을 얻어요. 둘 다 목표보다 먼저 앞서거나, 경주에서 빠지도록 하세요.'],
          ['link','사절 보내기',X.hard?'전문가 협약은 항구 주문을 포함한 공적 3이 들어요. 교역하고 해안 구역을 공급한 뒤 협약을 맺으세요.':'교역 두 번이면 협약이 열려요. 항구 주문을 채우는 것도 포함돼요. 봉쇄는 시간을 벌어 줘요. 경계의 전초기지를 사세요.'],
          ['idea','한 갈래 연구','아이디어로 기술을 사요. 한 갈래에 집중하면 마지막 사업이 열려요. 아이디어가 남으면 다른 갈래에도 쓸 수 있어요.'],
          ['trophy','유토피아 세우기',X.hard?'구역 여덟 개를 짓고 용도 지정에서 주민 넷을 일자리에 이으세요. 사업 하나를 완료하고 취임시키세요.':'구역 여덟 개를 짓고 사업 하나를 완료해 취임시키세요. 승리 후에도 무료로 계속 지을 수 있어요.']]
       ];
       guides[u.tab].forEach(([ic,title,desc],j)=>row(206+110*j,w,ic,title,desc));
       full('back',655,w,'알겠어요','lime','check')
    });
    if(page==='vote'){
       const q=C.incidents[X.event];
       if(!q)return;
       return dialog(536,q[0],'라운드 '+X.turn+'   /   의회 표결',(w,h)=>{
          icon(c,'hand',w/2,151,45,P.lime);
          para(c,q[1],w/2,202,w-75,19.6,pale,'regular',24.6,3,'center');
          for(let i=0;i<2;i++){
             const choice=q[i+2],block=C.check(X,'event',i,0);
             const y=290+83*i,key='cc.do.event.'+i;
             Sky.enamel.button(c,26,y,w-52,72,block?'off':L.hover(g,key)?'blue':'navy',3,2);
             text(c,choice[0],44,y+23,20.5,'#fff');
             text(c,block||C.delta(...choice.slice(1)),44,y+49,16.9,block?warn:bright,'number','left',w-121);
             icon(c,block?'lock':'right',w-57,y+36,23,block?warn:bright);
             L.hit(g,key,26,y,w-52,72,choice[0]+' · '+C.delta(...choice.slice(1)),!!block)
          }
          info('선택 사항이에요. 안건은 이번 라운드가 끝나면 만료돼요.',w,487,16.1)
       })
    }
    if(page==='log')return dialog(707,'의회 기록','시드 '+X.seed+'    /    '+X.limit+' rounds',(w,h)=>{
       tabs(w,['최신','이전']);
       const lines=X.log.slice(u.tab*9,u.tab*9+9);
       if(!lines.length)info('더 이상 기록이 없어요.',w,268);
       lines.forEach(({round,line:label},i)=>{
          const y=201+i*47;
          text(c,'R'+round,28,y+4,15.8,bright,'number','left',38);
          para(c,label,73,y,w-100,16,pale,'regular',18.4,2);
          rule(w,y+32)
       });
       pair(630,w,['back','돌아가기','navy','left'],['history','도시 기록','light','time'])
    });
    if(page==='menu')return dialog(680,'의회 메뉴',(X.hard?'전문가':'헌장')+'    /    시드 '+X.seed,(w,h)=>{
       full('resume',131,w,'도시 이어하기','lime','map');
       pair(194,w,['help','게임 방법','navy','help'],['log','레코드','navy','calendar']);
       pair(257,w,['settings','그래픽 & 소리','navy','settings'],['vault','저장 및 공유','light','link']);
       pair(320,w,['notes','현장 기록','navy','quill'],['see.16','올드 포트','navy','walk']);
       pair(383,w,['exit','카드로 돌아가기','navy','left'],['history','도시 기록','light','time']);
       rule(w,462);pair(484,w,['atlas','도시 도감','light','map'],['reset','새 헌장','navy','loop']);
       para(c,'건설 전에 도시 도감을 열어 부지를 비교하세요. 헌장과 카드 게임은 따로 저장돼요.',w/2,578,w-82,18,weak,'regular',23,3,'center')
    });
    if(page==='reset')return dialog(495,'이 헌장을 바꿀까요?','새 도시',(w,h)=>{
       para(c,'지금 헌장을 대신해요. 원래 카드 게임과 현장 기록은 그대로 남아요.',w/2,149,w-69,18.5,pale,'regular',23.4,3,'center');
       full('replay',231,w,'이 지도 다시 하기','navy','loop');
       full('start.0',292,w,'새 헌장   /   16 라운드','navy','flag');
       full('start.1',353,w,'전문가 헌장   /   14 라운드','navy','bolt');
       full('back',414,w,'계속하기','lime','check')
    });
    if(page==='result'){
       const won=C.free(X);
       return dialog(628,won?C.goals[X.goal].name:'새 의회',won?'포스트 특이점 유토피아':'권한 종료',(w,h)=>{
          I.halo(c,w/2,197,101,won?'#cdff702f':'#ff946927');
          icon(c,won?'trophy':'flag',w/2,193,73,won?P.lime:warn);
          info(A.lots+'구역   /   라운드 '+X.turn+'   /   '+X.trust+' trust',w,273,19.6,bright);
          para(c,won?'당신의 사업이 이제 강 위에 떠 있어요. 날아올라 가까이 보거나, 무료로 계속 지으세요.':X.reason,w/2,322,w-78,19.2,pale,'regular',24,4,'center');
          full(won?'resume':'reset',422,w,won?'유토피아에서 계속하기':'새 헌장','lime',won?'city':'loop');
          if(won)pair(483,w,['see','거리를 걸어보기','navy','walk'],['vista','사업지로 날아가기','navy','fly']);
          else full('see',483,w,'거리를 걸어보기','navy','walk');
          pair(544,w,['exit','카드로 돌아가기','navy','left'],['history','도시 기록','light','time'])
       },500,won)
    }
 }
 return {draw}
})();
