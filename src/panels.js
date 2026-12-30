'use strict';
Sky.panels=(()=>{
 const R=Sky.rules,B=Sky.layout,I=Sky.ink,{colors:P,icon,text,para,rect,line,poly,disk,raise,flat,grad}=I;
 const {hit,button,small,hover}=B;
 const dim='#cfe1f8',Z=Sky.enamel,X=Sky.pixel;
 const nameOf=id=>R.cards[id]?.name||['시빅 센터','올드 포트','노스 테라스','베이프런트'][id-10];
 const stageName=s=>s.stage===3?'포스트 특이점 유토피아':'단계 '+(s.stage+1)+'  /  '+R.stages[s.stage];
 function dialog(c,g,l,w,h,title,eyebrow,canClose,draw){
    const a=Math.min((l.W-24)/w,(l.H-26)/h,l.mobile?1.18:1.08),x=(l.W-a*w)/2,y=(l.H-a*h)/2;
    c.save();c.fillStyle='#051224aa';c.fillRect(0,0,l.W,l.H);
    g.hits=[];if(canClose)hit(g,'dismiss',0,0,l.W,l.H,'닫기');
    const n=g.hits.length;
    c.translate(x,y);c.scale(a,a);
    Sky.enamel.window(c,0,0,w,h,'deep');
    hit(g,'sheet',0,0,w,h,title,true);
    text(c,eyebrow.toUpperCase(),30,32,14.73,'#fff2a4','number','left',w-115,1.42);
    Sky.enamel.letter(c,title,29,73,37,'#fff8e2','italic','left',w-85,3.74);
    Sky.enamel.rule(c,29,106,w-58);
    if(canClose)small(c,g,'back','close',w-40,40,42,'닫기',true);
    draw(w,h);
    for(let j=n;j<g.hits.length;j++){
       const q=g.hits[j];q.x=q.x*a+x;q.y=q.y*a+y;q.w*=a;q.h*=a
    }
    c.restore()
 }
 function row(c,x,y,w,ic,title,desc){
   Z.inset(c,x,y-4,42,42,'base');
   icon(c,ic,x+20.5,y+17.5,25,P.mint);
   text(c,title,x+54,y+5,20.8,'#fff','bold','left',w-56);
   para(c,desc,x+54,y+31,w-56,17.4,dim,'regular',20.4,2);
 }
 function help(c,g,l){
   dialog(c,g,l,542,793,'게임 방법','메리디안 베이    /    현장 안내',true,(w,h)=>{
     const tab=g.helpTab||0,b=(w-48)/3;
     ['카드','탐험','헌장'].forEach((label,j)=>{
        const key='guide'+j,x=24+b*j,active=j===tab;
        Z.button(c,x+3,126,b-6,44,active?'yellow':hover(g,key)?'blue':'navy',3,2,g.held===key);
        text(c,label,x+b/2,148,18,active?P.dark:'#fff','bold','center',b-28);
        hit(g,key,x+3,126,b-6,44,label+' guide')
     });
     const [a,mid,z]=R.modes[g.s.mode].goals;
     const data=tab===1?[
       ['ticket','자유 탐험   /   T','완성된 도시를 둘러보거나 내 도시를 걸어보세요. 나가도 카드는 그대로 남아 있어요.'],
       ['walk','거리로 나서기   /   R','WASD로 이동하고 끌어서 둘러봐요. V를 눌러 정류장을 고르고 안내해 줘를 선택하세요. Enter는 안으로 들어가요.'],
       ['radio','탈것과 라디오   /   L','스쿠터, 배, 수상비행기, 버스, 자전거, 택시를 이용하세요. 핀치에게 일감이나 길을 물어보세요.'],
       ['book','현장 기록 열기   /   F','다섯 번째 쪽에서 등불의 밤을 찾아보세요. 거리에서 N은 책을 열고, G는 점들을 소개해요.'],
       ['camera','사진 찍기   /   U','사진 산책의 여섯 장면을 모두 찾으세요. 시간대를 확인하고 구도를 잡은 뒤 Space를 누르세요.'],
       ['club','클럽 88 방문','타이틀 화면에서 G를 누르세요. 마을에서는 G 다음 C예요. 점을 눌러 새 옷을 입거나 주크박스에서 춤춰보세요.']
     ]:tab===2?[
       ['flag','헌장 시작   /   J','네 개의 옛 구역, 두 경쟁자, 하나의 만. 의회는 전략 게임을 따로 저장해요.'],
       ['survey','조사하고 정착하기','미지의 구획을 조사하세요. A로 부지를 비교하고, 구역 여덟 개를 지어 기술을 여세요.'],
       ['trophy','사업 고르기   /   V','유토피아로 가는 한 갈래를 고르세요. 무역은 동맹 둘, 에너지는 잉여 전력, 시민은 신뢰가 필요해요.'],
       ['link','협상   /   N','경쟁자가 땅을 차지하고 권한을 얻어요. 항구 주문을 채우거나, 봉쇄로 시간을 벌거나, 오래가는 동맹을 맺으세요.'],
       ['rail','네트워크 짓기   /   Z','교통으로 케이블 노선을 그어 막힘을 풀어보세요. 내가 그린 노선을 직접 타 볼 수도 있어요.'],
       ['time','지난 일 다시 보기   /   I','도시 기록에서 라운드를 다시 보세요. 한 장면을 골라 메리디안 가제트 1면으로 저장할 수 있어요.']
     ]:[
       R.discovery(g.s)?['evolve','진행도 100 달성','탐험 모드는 다섯 번쯤 지으면 끝나요. 표준과 전문가는 정해진 도시 일수가 있어요. 천천히 해도 됩니다.']:['evolve','세 번의 마감을 넘기세요','도달 '+a+', '+mid+' and '+z+' 총 진행도가 필요해요. 목표를 놓치면 판이 끝나요.'],
       ['right','오른쪽으로 밀어 건설','카드 값을 먼저 냅니다. 건설 화면에 일일 수입과 환급 후 남는 금액이 보여요.'],
       ['left','왼쪽으로 밀어 패스','하루를 $3M과 일일 수입으로 바꿉니다. 파이낸스 로가 있으면 패스마다 $2M이 더 붙어요.'],
       ['pin','부지 고르기','P로 부지를 비교하세요. 강변은 $2M을 돌려주고, 내륙은 옆에 다른 시대가 있으면 진행도 2를 더해요.'],
       ['swap','다음 카드 미리 보기',R.discovery(g.s)?'단계마다 한 번 교체할 수 있어요. 편지를 고정해 두면 K로 그 교체를 주민이 원하는 구역에 써요.':'단계마다 한 번, 맨 위 두 카드를 무료로 바꿔요. 카드나 다음을 눌러 결과를 보세요.'],
       ['stack','선택이 쌓이는 도시','같은 구역을 또 지으면 진행도 2를 더 받아요. 효과는 겹칩니다. 유토피아에서는 구역을 무료로 짓거나 바꿀 수 있어요.']
     ];
     data.forEach(([ic,t,d],i)=>row(c,30,205+i*83,w-60,ic,t,d));
     const id=tab===2?'charter':tab===1?'passes':'guide1';
     button(c,g,id,28,h-80,(w-66)/2,53,tab===2?'헌장 열기':tab===1?'투어 고르기':'탐험 안내','navy',tab===2?'flag':tab===1?'ticket':'walk',18);
     button(c,g,'ok',w/2+5,h-80,(w-66)/2,53,'알겠어요','lime','check')
   })
 }
 function ledger(c,g,l){
   const s=g.s,free=R.openCity(s);
   dialog(c,g,l,504,636,'도시 진행도','메리디안 베이  /  '+R.modes[s.mode].title,true,(w,h)=>{
     R.stages.slice(0,3).forEach((title,i)=>{
       const active=s.stage===i,y=147+51*i;
       if(active)Z.inset(c,24,y-22,w-48,44,'well',true);
       icon(c,s.stage>i?'check':'evolve',50,y,24,s.stage>=i?P.lime:dim);
       text(c,title,74,y,19.4,'#fff');
       const day=s.stage>i?'해제됨':R.discovery(s)?active?'지금':'나중에':R.count(active?s.days:R.modes[s.mode].duration[i]+(R.has(s,0)?2:0),'day')+(active?' left':'');
       text(c,day,255,y,16.5,active?P.lime:dim,'number','center',103);
       text(c,R.modes[s.mode].goals[i]+' 진행도',w-37,y,17,'#fff','number','right',127)
     });
     text(c,free?'포스트 특이점 유토피아 해금':'100이 되면 포스트 특이점 유토피아가 열려요.',w/2,294,18.4,P.mint,'bold','center',w-52);
     text(c,R.count(R.uses(s),'build')+'   /   '+R.count(s.time,'day')+' used   /   '+R.count(s.skips,'pass','passes'),w*.5,325,17,dim,'number','center',w-57);
     line(c,[[31,352],[w-31,352]],'#bfd5f041',1.41);
     text(c,R.discovery(s)?'탐험':'적용 중인 보너스',30,382,22,'#fff');
     if(R.discovery(s)){
        row(c,30,419,w-60,'time','시간을 아껴 쓰기','건설에서 줄인 날이나 퀀텀 랩스가 돌려준 날마다 진행도 2가 붙어요.');
        row(c,30,492,w-60,'walk','잠깐 돌아가기','언제든 걷고, 달리고, 날 수 있어요. 도시 시계는 짓거나 패스할 때만 흘러요.')
     }else if(!s.perks.length)para(c,'단계를 마치면 이번 판에 남을 보너스를 고르세요. 처음 두 마감에서 쓰지 않은 날도 각각 $1M이 돼요.',30,433,w-60,19.6,dim,'regular',24.8,4);
     else s.perks.forEach((i,j)=>{let a=R.perks[i];row(c,30,419+j*73,w-60,a.icon,a.title,a.description)});
     button(c,g,'ok',29,h-76,w-58,50,'도시로 돌아가기','lime')
   })
 }
 function book(c,g,l){
   const s=g.s,free=R.openCity(s);
   dialog(c,g,l,547,735,free?'구역 고르기':'구역',free?'포스트 특이점 유토피아':'카드 열 장  /  세 시대',true,(w,h)=>{
      text(c,free?'구역을 눌러 손에 넣으세요.':'구역을 눌러 비용과 시기, 효과를 보세요.',29,134,17.7,dim,'regular','left',w-58);
      for(const a of R.cards){
         const id=a.id,tx=25+252*(id%2),ty=161+108*Math.floor(id/2);
         const k='pickCard'+id,act=hover(g,k),col=Sky.print.accents[a.era];
         Z.button(c,tx,ty,242,98,act?'yellow':'paper',3,2.2,g.held===k);
         X.fill(c,tx+5,ty+5,90,84,'#231637',9);
         c.save();X.contour(c,tx+7,ty+7,86,80,7);c.clip();
         Sky.posters.draw(c,id,tx+7,ty+7,86,80);c.restore();
         text(c,a.name,tx+103,ty+23,18.7,P.dark,'italic','left',130,-.2);
         text(c,R.eras[a.era],tx+103,ty+47,15.7,col.ink,'bold','left');
         const line=free?(s.levels[id]?s.levels[id]+' built':'무료 배치'):R.money(a.cost)+'  /  '+a.days+'d  /  +'+R.base(s,a);
         text(c,line,tx+103,ty+70,16.1,'#322747','number','left',131);
         if(s.levels[id]){disk(c,tx+15,ty+15,10,P.navy);icon(c,'check',tx+15,ty+15,14,P.lime)}
         hit(g,k,tx,ty,242,98,a.name+', '+R.eras[a.era]+'. '+s.levels[id]+' built.')
      }
      text(c,free?'카드를 고른 뒤 부지를 정하세요.':'기본 가격    /    건설 기간    /    진행도',w*.5,h-27,16.4,dim,'bold','center',w-65)
   })
 }
 function details(c,g,l){
   const s=g.s,id=g.inspect,card=R.cards[id],base=g.from==='book',next=g.from==='next',built=g.from==='explore'||g.from==='map',free=R.openCity(s);
   const o=card?(built&&g.receipt||R.quote(s,id,g.site)):null,cost=card?R.money(base?card.cost:o.cost):'';
   let sub=!card?'창설 구역':R.eras[card.era]+'   /   '+(built?'부지 '+R.spots[g.inspectedSite].name:base?'기본 계획':next?'다음 차례':'손에 든 카드');
   dialog(c,g,l,490,674,nameOf(id),sub,true,(w,h)=>{
      Sky.print.art(c,g,id,28,124,w-56,235,6);
      if(card){
        if(free)text(c,'비용 없음   /   마감 없음',w*.5,390,21.8,P.lime,'bold','center');
        else {
          const stats=[['money',cost],['time',R.count(base?card.days:o.days,'day')],['evolve','+'+(base?R.base(s,card):o.points)+' 진행도']];
          stats.forEach(([ic,t],j)=>{
             const x=[43,167,298][j];icon(c,ic,x,389,24,P.lime);text(c,t,x+19,389,19.6,'#fff','number','left',j===2?131:100)
          })
        }
        para(c,card.effect,w*.5,434,w-62,19.8,'#fff','regular',24,2,'center');
      }else{
        const intro=['원래의 도심은 주 다리를 통해 두 강변을 이어요.','북쪽 강변 시계탑 둘레에 교역소가 늘어서 있어요.','북부 교외는 아파트와 야외 코트가 중심이에요.','남쪽 강변은 관람차와 강변 축제가 상징이에요.'][id-10];
        para(c,intro,w*.5,398,w-73,20.2,'#fff','regular',24,3,'center')
      }
      Z.inset(c,27,485,w-54,92,'base');
      if(!card||built||base||free){
        const a=!card?'원래 도시의 일부예요. 바꿀 수 없고 시대 보너스에도 들어가지 않아요.':base?card.detail+'. '+(!s.levels[id]?'이 도시에 같은 구역이 없어요.':s.levels[id]===1?'한 번 지었어요.':'건설됨 '+s.levels[id]+' times.'):built?card.detail+'. '+(free?'자유 건설에서는 이 구역을 바꿀 수 있어요.':'이 효과는 이번 판 내내 이어져요.'):card.detail+'. 이제 도시는 무료 건설과 재개발을 지원해요.';
        para(c,a,w*.5,517,w-90,18.1,dim,'regular',22,2,'center')
      }else if(o.blocked){
         text(c,o.blocked,w*.5,510,19.7,'#ffc78e','bold','center');
         text(c,'패스 수입 '+R.money(R.passGain(s))+(s.swapped?'.':' 아니면 맨 위 두 카드를 무료로 바꿔요.'),w/2,545,17.1,dim,'regular','center',w-78)
      }else{
         const site=o.rebate?'$2M 해안 환급':o.bonus?'+'+o.bonus+'주변 시대에서':o.lv?'반복 보너스 포함':'일일 수입 포함';
         text(c,'건설 후   /   '+site,w*.5,510,16.65,dim,'bold','center',w-82);
         const clock=R.discovery(s)?'일 '+(1+Math.max(0,s.time+o.days-o.refund)):R.count(o.left,'day')+' 남음';
         text(c,R.money(o.balance)+'   /   '+clock+'   /   '+o.total+' 진행도',w*.5,544,19.4,P.mint,'number','center',w-70)
      }
      const action=built||base?'backInfo':next&&!s.swapped?'swapNow':!next&&!o.blocked?'buildNow':'backInfo';
      const lab=action==='swapNow'?'무료 교체':action==='buildNow'?free?'구역 배치':'비용 '+cost:built?'도시로 돌아가기':base?'구역으로 돌아가기':'손으로 돌아가기';
      if(built){
         button(c,g,'backInfo',28,h-77,147,52,'뒤로','navy','left');
         button(c,g,'visitSite',187,h-77,w-215,52,'걸어서 방문','lime','walk')
      }else button(c,g,action,28,h-77,w-56,52,lab,'lime')
   })
 }
 function menu(c,g,l){Sky.title.screen(c,g,l)}
 function confirm(c,g,l){
   const s=g.s,mode=g.nextMode;
    dialog(c,g,l,464,399,g.nextSeed===s.seed&&mode===s.mode?'이번 판을 다시 할까요?':'새 도시를 시작할까요?',R.modes[mode].title,true,(w,h)=>{
     const warning=g.post?.order?.length?'지금 도시를 대신해요. 편지와 부두, 기록은 그대로 남아요.':'지금 도시를 대신해요. 최고 점수와 승리 횟수는 남아요.';
     para(c,warning,w/2,151,w-87,19.5,'#e5f0fc','regular',24,3,'center');
     text(c,'목표    '+R.modes[mode].goals.join('   /   '),w/2,222,20,P.lime,'number','center');
     button(c,g,'confirm',27,263,w-54,53,'시작하기','lime','',20,false,'판 시작. '+warning);
     button(c,g,'ok',27,326,w-54,48,'계속하기','navy')
   })
 }
 function choose(c,g,l){
   const s=g.s;
   dialog(c,g,l,543,607,'보너스 고르기',R.stages[s.stage]+' complete',false,(w,h)=>{
     text(c,R.stages[s.stage+1]+'   /   도달 '+R.modes[s.mode].goals[s.stage+1]+' total progress',w/2,139,20.5,'#fff','bold','center',w-54);
     text(c,s.days?R.count(s.days,'쓰지 않은 날')+(s.days===1?' earns ':' earn ')+R.money(s.days)+' 다음 단계를 위해.':'마지막 날에 이번 단계를 마쳤어요.',w/2,170,17.75,dim,'regular','center',w-62);
     s.choices.forEach((id,j)=>{
       const x=28,y=201+j*115,b=w-56,key='perkPick'+id,v=R.perks[id],hot=hover(g,key);
       Z.button(c,x,y,b,101,hot?'yellow':'paper',4,2.2,g.held===key);
       Z.inset(c,x+17,y+22,55,55,'well');
       icon(c,v.icon,x+44,y+49,31,P.lime);
       text(c,v.title,x+88,y+29,24,P.dark,'italic','left',b-150,-.47);
       para(c,v.description,x+88,y+58,b-133,18.4,'#374b60','regular',21,2);
       icon(c,'angle',x+b-24,y+49,23,P.navy);
       hit(g,key,x,y,b,101,v.title+'. '+v.description)
     });
     text(c,'이 보너스는 이번 판이 끝날 때까지 이어져요.',w/2,h-35,17.6,dim,'regular','center')
   })
 }
 function lost(c,g,l){
   const s=g.s,gap=R.goal(s)-s.progress;
   dialog(c,g,l,486,491,'시간이 다 됐어요',R.stages[s.stage]+'  /  판 종료',false,(w,h)=>{
     text(c,s.progress+' / '+R.goal(s)+' 진행도',w*.5,157,30,P.lime,'number','center');
     text(c,R.count(R.uses(s),'새 구역')+'   /   '+R.count(s.skips,'pass','passes')+'   /   '+R.count(s.time,'day'),w/2,203,17.8,dim,'number','center',w-64);
     const tip=s.skips>3?'에어로포트는 패스를 진행도로 바꿔줘요.':!s.swapped?'교체해서 더 빠른 사업을 노려보세요.':'다른 시대 옆 내륙 부지를 노려보세요.';
     para(c,'필요했던 '+gap+' more progress. '+tip,w*.5,246,w-79,18.6,'#fff','regular',23,2,'center');
     button(c,g,'replay',28,301,w-56,51,'이 덱 다시 하기','lime','loop');
     button(c,g,'new',28,363,w-56,49,'새 도시','navy','city');
     button(c,g,'roam',28,422,w-56,46,'도시 둘러보기','navy','walk',18.8)
   })
 }
 function delivery(c,g,l){
   const a=Sky.planner.delivery(g);
   if(!a)return;
   const {q,k,task,id,where,cmd,reason,person,host}=a,free=R.openCity(g.s);
   const title=Sky.postbag.stories[k>>1].title;
   dialog(c,g,l,534,623,title,person+'의 부탁    /    '+String(1+(k>>1)).padStart(2,'0'),true,(w,h)=>{
      const x=28,y=125,wide=w-56,end=y+270;
      // A perforated ticket from the city post office. Its right end
      // carries the resident's face as a cancellation mark.
      X.fill(c,x,y+6,wide,270,'#101134',16);
      X.fill(c,x,y,wide,270,Z.grad(c,x,y,0,270,'paper'),15);
      X.fill(c,x+12,y+12,wide-24,251,'#fff8df',9);
      const m=x+18,n=y+19;
      X.fill(c,m-2,n-2,202,141,'#463155',7);
      Sky.posters.draw(c,id,m+2,n+2,194,133);
      const sx=x+237;
      text(c,'구역 카드',sx,y+38,16,'#8b443a','number','left',wide-265,1.4);
      Z.letter(c,R.cards[id].name,sx,y+75,29.4,'#242053','italic','left',wide-251,2.7,'#ffffff');
      const detail=!where?'빈 부지 없음':where.name+'   '+(where.water?'해안':'내륙');
      icon(c,'pin',sx+10,y+112,22,P.navy);
      text(c,detail,sx+29,y+112,19.6,'#194b72','bold','left',wide-283);
      const line2=free?'자유 건설':q?R.money(q.cost)+'   /   '+R.count(q.days,'day')+'   /   +'+q.points:'';
      text(c,line2,sx,y+143,19,'#17594e','number','left',wide-258);
      for(let j=18;j<wide-14;j+=13){c.fillStyle='#ae795e';c.fillRect(x+j,y+171,7.5,2)}
      for(let xx of [x,x+wide])disk(c,xx,y+172,9,'#1a2569');
      Sky.puppets.head(c,x+54,end-51,74,host,true);
      para(c,task.task,x+100,end-65,wide-128,20.9,'#322248','bold',26,2);
      Z.inset(c,x,end+24,wide,95,'base');
      const mark=cmd==='plan'||cmd==='focus'?'pin':cmd?'swap':'lock';
      icon(c,mark,x+35,end+70,32,P.lime);
      const compact=reason.length<78;
      para(c,reason,x+65,end+(compact?58:48),wide-84,19.7,'#fff8d9','regular',23,3);
      button(c,g,'back',x,h-82,146,56,'뒤로','navy','left',20.5);
      const label=!cmd?'사용할 수 없음':cmd==='focus'?'표시 '+where.name:cmd==='plan'?'구역 선택':'교체 쓰기';
      button(c,g,'acceptPlan',x+159,h-82,wide-159,56,label,'lime',mark,22,!cmd)
   })
 }
 function render(c,g,l,o){
   switch(g.page){
     case 'delivery':return delivery(c,g,l);
     case 'passes':return Sky.visitors.draw(c,g,l);
     case 'help':return help(c,g,l);case 'ledger':return ledger(c,g,l);
     case 'book':return book(c,g,l);case 'detail':return details(c,g,l);
     case 'menu':return menu(c,g,l);case 'confirm':return confirm(c,g,l);
     case 'choose':return choose(c,g,l);case 'lost':return lost(c,g,l);
     case 'victory':return Sky.keepsake.screen(c,g,l);case 'sites':return Sky.planner.compare(c,g,l,o)
   }
 }
 return {render,nameOf,dialog,row}
})();
