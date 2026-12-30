'use strict';
// An exportable front page typeset from a single turn of the player's own game.
// Everything here, including the skyline photograph, is generated locally.
Sky.gazette=(()=>{
 const {rect,text,line,disk,poly,icon,para}=Sky.ink,{goals,cities}=Sky.charter;
 const R=Sky.rules,ink='#162a33',muted='#455863',rust='#a63c21',aqua='#09695e';
 const W=1800,H=2250,X=78,right=W-X,span=right-X;
 const font='Georgia, "Times New Roman", serif';
 function type(c,msg,x,y,max,sz=60,style='bold',color=ink,align='left'){
    c.font=style+' '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.fillText(msg,x,y,max)
 }
 function heading(f){
    return f.tag==='start'?'세 도시, 땅을 주장하다':
       f.tag==='lost'?'새 의회, 키를 잡다':
       f.tag==='win'?['열린 해협, 만을 하나로 묶다','메리디안 위의 두 번째 태양','정원, 하늘로 오르다'][f.goal]:
       f.tag==='grant'?'시, $6M 보조금 확보':f.tag==='retro'?f.title+' 문을 열어요':
       f.tag==='annex'?f.title:f.tag==='build'?f.title+' 문을 열어요':'의회, 만에서 다시 모이다'
 }
 function chart(c,frames,x,y,w,h,field,max,color){
    const N=frames.length;
    const points=frames.map((f,i)=>[x+5+(w-10)*i/Math.max(1,N-1),y+h-h*f[field]/max]);
    for(let j=0;j<3;j++)line(c,[[x,y+j*h/2],[x+w,y+j*h/2]],'#2e525a50',1.5);
    if(N>1){
       poly(c,[[x+5,y+h],...points,[x+w-5,y+h]],color+'1c');line(c,points,color,4.2)
    }
    for(let j=0;j<N;j++)disk(c,points[j][0],points[j][1],j===N-1?7:4.1,color,'#f5edd4',1.8)
 }
 function graph(c,a,f){
    const w=485;
    text(c,'도시 회계',X,1532,25,rust,'number','left',w,2.64);
    [0,1].forEach(j=>{
       const y=1603+j*249;
       type(c,j?'공적 신뢰':'재무',X,y,331,48,'bold');
       text(c,j?f.trust+' / 100':R.money(f.cash),X+w,y,33,j?aqua:rust,'number','right',171);
       const max=j?100:Math.max(24,...a.map(q=>q.cash));
       chart(c,a,X,y+65,w,113,j?'trust':'cash',max,j?aqua:rust)
    });
    text(c,a.length>1?'창설   —   라운드 '+f.no:'개시 잔액',X,2089,24,muted,'number','left',w,1.81)
 }
 function dispatch(c,a,f){
    const x=631,w=550;
    text(c,'의회에서',x,1532,25,rust,'number','left',w,2.64);
    const n=f.marker.filter(r=>r.treaty).length,piers=f.marker.filter(r=>r.pier>=0).length;
    const tech=f.techs+' '+(f.techs===1?'advance':'advances');
    const lead=f.tag==='win'?goals[f.goal].name:f.tag==='lost'?'권한 종료':n===2?'공동의 목표':piers?'떠오른 상업':f.jams?'교통 보고':f.grid<0?'불빛이 흔들리다':f.techs?'아카데미에서':'점호';
    const headline=f.tag==='win'?['세 도시가 공동 헌장에 서명했다. 의전 비행선이 이제 강 위를 돌고 있다.','오늘 기술자들이 태양 왕관을 밝혔다. 그 고리가 물 위에 두 번째 새벽을 던진다.','가든 유니언이 하늘 온실을 열었다. 도시 최초의 공중 과수원이 지금 철이다.'][f.goal]:
       f.tag==='lost'?'의회가 물러났다. 마지막 일은 다음 행정부를 위해 이 도시 회계를 남기는 것이었다.':
       n===2?'오커 웍스와 바이올렛 키가 연방에 합류했다. 두 도시 모두 권한 경주에서 빠졌다.':
       piers?'항구가 채우는 것 '+(piers===1?'해외 주문 하나':'해외 주문 둘')+'. 부둣가가 벌어오는 금액 '+R.money(2*piers)+' every round.':
       f.jams?'도로가 초과한 정도 '+f.jams+' '+(f.jams===1?'trip.':'trips.')+' 계획가들이 도로 부담을 덜 새 케이블 노선을 검토하고 있어요.':
       f.grid<0?'전력 부족으로 연구가 느려졌어요. 도시에는 하나 더 필요해요: '+(-f.grid)+' 전력 단위가 전력망 균형에 필요해요.':
       f.techs?'연구진 보고 '+tech+'. 그들은 '+f.ideas+' 지금 예산으로 더 밀어붙일 아이디어가 남았어요.':
       '네 개의 옛 구역이 헌장의 심장을 이룬다. 만 건너편에서 두 경쟁 의회가 각자의 계획을 세우고 있다.';
    type(c,lead,x,1603,w,48,'bold');
    const count=para(c,headline,x,1679,w-6,32,ink,'regular',42,5);
    const y=1679+count*42+28;
    line(c,[[x,y],[x+w,y]],'#41565666',1.5);
    const shift=f.pop-a[0].pop;
    const line2=shift>0?'인구 조사 대상: '+shift+' 점 더'+(shift===1?'':'s')+' 창설 때보다. 각각 정확히 하나로 셉니다.':'모든 점에게 한 표가 주어진다. 도량형 사무소는 모든 표의 무게가 같다고 확인했다.';
    para(c,line2,x,y+56,w-5,30,muted,'regular',38,4)
 }
 function field(c,f){
    const page=f.goal===0||f.marker.some(q=>q.pier>=0)?2:f.goal===1||f.techs>=7?1:f.goal===2?3:0;
    const x=1251,w=471;
    text(c,'현장 기록',x,1532,25,rust,'number','left',w,2.64);
    const paper=Sky.pencil.image(page),height=w*paper.height/paper.width;
    c.save();c.globalCompositeOperation='multiply';c.drawImage(paper,x,1583,w,height);c.restore();
    const caption=['타이드글래스 수도원, 올드 포트','시청과 역','메리디안 다리','시계공 틱'][page];
    type(c,caption,x,1979,w,35,'italic',ink);
    para(c,['열두 개의 불빛, 종 하나, 그리고 일찍 도착하는 오랜 전통.','철골 구조가 역 지붕 위로 안테나를 얹고 있다.','조종사가 바라본 물길과 썰물 때의 아치.','틱은 만일을 대비해 수도원 시계를 5분 늦게 맞춰 둔다.'][page],x,2043,w,28,muted,'regular',36,3)
 }
 function paper(c,campaign,a,f,photo){
    const no=String(f.no).padStart(2,'0'),name=f.tag==='start'?'창간호':f.tag==='win'?'유토피아판':f.tag==='lost'?'최종판':'도시판';
    Sky.pencil.stock(c,W,H,campaign.seed+f.no);
    const rule=(y,t=2,col=ink)=>line(c,[[X,y],[right,y]],col,t);
    const center=(label,y,s,color=ink,spacing=1)=>text(c,label,W*.5,y,s,color,'number','center',span-40,spacing);
    c.lineJoin='round';c.lineCap='butt';
    rule(61,5);rule(73,1.7);
    text(c,'메리디안 베이',X,116,27,ink,'number','left',494,3.2);
    center(name,116,28,rust,4.1);
    text(c,'벽돌 하나',right,116,27,ink,'number','right',369,3.2);
    type(c,'메리디안 가제트',900,246,span-1,176,'bold',ink,'center');
    rule(354,4.3);rule(429,2.6);
    text(c,(campaign.hard?'전문가':'헌장')+'    /    NO. '+no,X,392,28,ink,'number','left',544,2.54);
    center('담을 수 있는 모든 좋은 소식',392,27,ink,3.14);
    text(c,'시드 '+campaign.seed,right,392,28,ink,'number','right',533,2.3);
    type(c,heading(f),900,527,span-9,106,'bold',ink,'center');
    const lot=f.lots===1?'district':'districts';
    const deck=f.lots+' new '+lot+'     •     '+f.pop+' 점     •     '+f.ideas+' ideas     •     '+(f.grid<0?-f.grid+' power needed':f.grid+' spare power');
    type(c,deck,900,635,span-80,44,'italic',muted,'center');
    rect(c,X-3,689,span+6,712,0,null,ink,3.1);
    c.drawImage(photo,X+4,696,span-8,698);
    c.save();c.globalCompositeOperation='multiply';c.fillStyle='#f6ecdb';c.fillRect(X+4,696,span-8,698);c.restore();
    type(c,'공중에서 본 메리디안 베이, '+(f.no?'round '+f.no:'첫날 아침에')+'.',X,1446,1166,32,'italic',ink);
    text(c,'시 조사',right,1446,24,muted,'number','right',468,2);
    rule(1492,2.4);
    line(c,[[598,1516],[598,2113]],'#233b487e',1.6);
    line(c,[[1218,1516],[1218,2113]],'#233b487e',1.6);
    graph(c,a,f);dispatch(c,a,f);field(c,f);
    rule(2143,1.7);rule(2155,4.1);
    text(c,'이펙티브 브릭',X,2204,26,ink,'number','left',544,2.6);
    text(c,'시 인쇄소',right,2204,25,muted,'number','right',807,2.6);
    icon(c,'cube',900,2203,35,rust)
 }
 async function print(c,frames,i,capture,t){
    const f=frames[i],w=span-8,h=698;
    // This crop deliberately follows the civic center, not the unbuilt outskirts.
    const pitch=.479,yaw=.386;
    const v={x:-.63,y:f.goal>=0?3.2:1.21,z:2.44,span:f.goal>=0?48.4:43.5,pitch,yaw,ax:.5,ay:.5};
    const photo=await capture(f.s,v,w,h,t);
    const sheet=Sky.canvas(W,H);
    paper(sheet.getContext('2d'),c,frames.slice(0,i+1),f,photo);
    return sheet
 }
 return {heading,print}
})();
