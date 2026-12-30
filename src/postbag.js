'use strict';
// Six neighbors, two possible replies each. The follow-up questions and
// recollections use facts from the player's letters, never a wall clock.
Sky.postbag=(()=>{
 const stories=[
  {host:12,title:'집으로 가는 막차',lead:'에코',icon:'music',art:4,
   note:'내 연주는 12시 10분에 끝나. 막차는 열두 시에 떠나고. 스킵은 앙코르를 빼도 된다고 해. 더 좋은 생각이 있으면 꼭 알려줘.',
   choices:[
    {title:'막차를 붙잡아 두기',task:'강변에 메트로 허브를 짓고 밤에 타세요.',inside:'열차 타기',card:4,coast:true,venue:4,icon:'rail',place:'달빛 역',
     reply:'스킵이 열차를 잡아 줬어. 열두 명이 탔지. 세 번째 역쯤엔 객차 전체가 앙코르를 부르고 있었어.',
     memory:'그 파란 표 한 장은 아직도 갖고 있어.',club:'한 곡만 더. 스킵이 열차를 잡고 있어!',witness:'시간표에 12시 12분이라고 펜으로 적어 뒀어.'},
    {title:'에코를 집까지 태워다 주기',task:'밤 버스로 강을 건너 C3까지 가세요.',icon:'bus',card:0,place:'12시 10분 정류장',
     reply:'불빛을 다 지나 먼 길로 돌아왔구나. 피아노를 위해 앞자리를 비워 뒀어. 이제 지붕 있는 정류장도 생겼어.',
     memory:'네 버스 소리는 어디서든 알아.',club:'정류장에 지붕을 올린 건 네 생각이었어.',witness:'네 밤 버스는 차장까지 기다려 줘.'}
   ]},
  {host:0,title:'빵 먹는 사람들',lead:'오트',icon:'mill',art:0,
   note:['에코의 막차에서 내린 사람들이 다 토스트를 먹으러 와. 방앗간은 아직 자고 있고. 객차 하나를 어떻게 다 먹여?','네 버스가 사람을 내려 줄 때마다 내 화덕은 식어 가. 에코 말로는 너도 야간 근무를 좀 안다며.'],
   choices:[
    {title:'밤에 방앗간 돌리기',task:'밀 쿼터를 짓고 그 안에서 물레방아를 돌리세요.',inside:'방앗간 돌리기',card:0,venue:0,icon:'medieval',place:'밀가루 탑',
     reply:'창문을 열었더니 강이 반죽을 해 줬어. 이제 줄이 둘이야. 사람 줄하고 오리 줄.',
     memory:'네 덕분에 야간 근무로도 계속 빵을 구워.',club:'갓 구운 빵! 네가 탈 때 먹으라고 하나 빼 뒀어.',witness:'오트는 방앗간 주인에게 시나몬 롤로 값을 치러.'},
    {title:'빵배 띄우기',task:'따뜻한 빵을 실은 배를 몰아 에코의 부두로 가세요.',card:2,icon:'boat',place:'밀대',
     reply:'첫 쟁반이 따뜻한 채로 건너왔어. 네 배의 줄무늬 차양은 내 새 좌판에 달았어. 그래도 오리들은 찾아냈지만.',
     memory:'빵이 냅킨보다 튼튼했어.',club:'그 빵을 구울 때마다 강 냄새가 나.',witness:'네 빵배를 집까지 따라왔어.'}
   ]},
  {host:5,title:'비밀 정원',lead:'클로버',icon:'park',art:5,
   note:'정원 문은 여섯 시에 닫혀. 우리 야간조는 꽃을 한 번도 못 봤어. 씨앗 여섯 개와 색유리 한 조각을 남겨 뒀어.',
   choices:[
    {title:'달꽃 피우기',task:'테라스 공원을 짓고 그 안에서 꽃을 피우세요.',inside:'꽃 피우기',card:5,venue:5,icon:'heart',place:'달이 뜨는 정원',
     reply:'어두워지자 하얀 꽃이 온 화단 가득 피었어. 첫 꽃에 네 이름을 붙이려 했는데. 다 같이 피어 버렸지.',
     memory:'네 꽃은 늘 해 질 때를 기다려.',club:'피아노 곁에 달꽃 한 송이 가져왔어.',witness:'그 하얀 꽃잎은 생각보다 빛이 적게 필요해.'},
    {title:'유리 정원 만들기',task:'타이드글래스 수도원에서 장미빛 연주를 풀어 보세요.',card:3,icon:'quill',place:'유리 정원',
     reply:'네가 맞춘 무늬가 지붕이 됐어. 화단이 비어 있어도 바닥에 장미를 그려 줘.',
     memory:'네 유리 장미는 시들지 않아.',club:'바닥 조명이 네 스테인드글라스 같아.',witness:'유리 지붕에서 세 가지 색을 쟀어.'}
   ]},
  {host:7,title:'주머니 가득한 햇빛',lead:'솔',icon:'bolt',art:7,
   note:['꽃은 폈는데 길은 깜깜해. 클로버는 계단에 불을 켜되 벌들은 재우라고 해.','유리 정원은 자정에 어두워져. 클로버가 햇빛을 좀 빌리고 싶대. 성냥갑에 들어갈 것 같아.'],
   choices:[
    {title:'오후를 저장하기',task:'헬리오 구역을 짓고 그 핵을 점화하세요.',inside:'핵 점화',card:7,venue:7,icon:'bolt',place:'주머니 속 태양',
     reply:'네 작은 태양이 밤새 길 조명을 밝혀. 벌통 위에는 차양을 씌웠어. 그래도 벌들은 불평이 없어.',
     memory:'네가 켠 배터리는 아직 따뜻해.',club:'네 작은 태양 덕에 스피커가 계속 켜져 있었어!',witness:'내 연주 직전에 발치 조명이 들어왔어.'},
    {title:'윅 라이트 빌리기',task:'망원경으로 기구 세 개를 모두 찾아내세요.',card:9,icon:'survey',place:'윅의 여동생',
     reply:'아직 깨어 있는 조종사 셋을 찾았구나. 그들이 빛에 거울을 비스듬히 세웠어. 불빛이 돌 때마다 정원으로 가는 길이 그려져.',
     memory:'셋을 세 봐. 불빛이 온다.',club:'관리인이 인사로 세 번 깜박여.',witness:'조종석에서도 그 작은 등불이 보여.'}
   ]},
  {host:11,title:'종소리에 대하여',lead:'틱',icon:'time',art:1,
   note:'내 시계는 하루에 1분씩 늦어. 사람들은 공연에 일찍 오곤 했는데. 이제는 뛰어오는 소리가 들려.',
   choices:[
    {title:'새 종 주조하기',task:'길드 공방을 짓고 화로에 불을 붙이세요.',inside:'화로 피우기',card:1,venue:1,icon:'medieval',place:'놋쇠 종',
     reply:'네가 부은 종소리는 물 건너까지 퍼져. 제비 한 쌍이 탑에 둥지를 틀었어. 정각마다 날아가.',
     memory:'네 종은 첫 음만 들어도 알아.',club:'그게 우리 종소리야, 첫 박에.',witness:'종을 두 번 만들어야 했어. 틱이 첫 번째를 가져갔지.'},
    {title:'조수 시계 맞추기',task:'수도원 안에서 시계 태엽을 세 번 감으세요.',card:9,icon:'time',place:'조수 시계',
     reply:'세 번 감으니 됐어. 배들까지 제시간에 와. 공연 전에 차를 다 마시는 게 아직 어색해.',
     memory:'세 번 감기. 설명서에 적어 뒀어.',club:'주크박스와 네 시계가 1초까지 맞아.',witness:'틱의 시계가 관람차를 돌릴 때를 알려 줘.'}
   ]},
  {host:13,title:'둘을 위한 자리',lead:'선데이',icon:'wheel',art:8,
   note:['네가 종을 건 뒤로 손님들이 10분씩 일찍 와. 다들 두 번째 놀이기구를 달라고 해.','네 조수 시계 덕에 막배가 일찍 들어와. 관람차엔 사람이 가득한데 하늘 한쪽이 비어 있어.'],
   choices:[
    {title:'에어쇼 열기',task:'에어로포트를 짓고 비행 갑판에서 이륙하세요.',inside:'이륙',card:8,venue:8,icon:'fly',place:'클라우드 나인',
     reply:'관람차 꼭대기 자리에서 첫 비행을 봤어. 조종사가 나한테 손을 흔들더라. 객실 전체가 답례했지.',
     memory:'네 비행기 소리가 들리면 아직도 하늘을 봐.',club:'제트가 구름 위 자리 두 개를 남겨 뒀어.',witness:'그 비행을 마지막 자리까지 딱 맞췄구나.'},
    {title:'영화관 열기',task:'파라다이스 부두에 가서 영화 결말을 고르세요.',card:6,icon:'ticket',place:'두 편 상영',
     reply:'강 위에 스크린을 세웠어. 네 결말로 두 번 상영했지. 다들 크레딧까지 앉아 있었어.',
     memory:'네 앞줄 자리는 비워 뒀어.',club:'오늘 영화 크레딧에 네 이름이 있어.',witness:'네가 고른 결말에 작은 곡을 하나 썼어.'}
   ]}
 ];
 const owner=k=>k>>1;
 const choice=k=>stories[k>>1]?.choices[k&1];
 const host=i=>stories[i]?.host,person=i=>stories[i]?.lead;
 const witness=[4,12,7,8,1,12];
 const whole=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 const latest=(p,i)=>p.order.find(k=>owner(k)===i)??-1;
 const unlocked=(p,i)=>whole(i,5)&&(!(i&1)||latest(p,i-1)>=0);
 const count=p=>stories.filter((_,i)=>latest(p,i)>=0).length;
 const forHost=id=>stories.findIndex(a=>a.host===id);
 // One shelf per pier. A miniature comes from an earned reply, and the
 // recipient keeps that particular gift, even if the landmark later changes.
 // The two endings of Sundae’s film leave different prints.
 const gifts=[
    ['장난감 피아노','검은 건반도 소리가 나.',[
       '', '반죽이 부풀 때 연주해.', '벌의 조로 되어 있어.', '달빛으로도 연주돼!', '낮은 음이 간지러워.', '우리 무성영화에 소리가 생겼어!']],
    ['밤 버스','앞자리 남겨 뒀어.',[
       '', '여섯 명이 앉아. 아니면 빵 마흔 개.', '달팽이들이 위층을 차지했어.', '전조등 배선을 이어 놨어.', '내 시계를 그거에 맞출게.', '이제 추격 장면을 찍을 수 있어.']],
    ['갓 구운 빵','위에 오리 발자국이 찍혔어.',[
       '이거 높은음자리표야?', '', '혹시 몰라서 빵가루를 심어 뒀어.', '주머니에서 데웠어.', '오늘은 티타임이 일찍 왔어.', '오리들이 속편을 원해.']],
    ['빵배','구명정은 먹어도 돼.',[
       '이름은 바다 단조라고 붙였어.', '', '내 물조리개에 띄워 봤어.', '작은 안개등을 달아 줬어.', '빵 반 시에 출항해.', '첫 항해, 매진!']],
    ['moonflower','해 질 때까지 자게 둬.',[
       '앙코르로 시작해.', '바닐라 냄새가 나.', '', '그걸 위해 길 조명을 낮췄어.', '정확해. 해 질 때마다.', '밤 공연 앞줄이야.']],
    ['유리 장미','깨진 유리창으로 만들었어.',[
       '높은 도를 치면 노래해.', '해 질 무렵엔 밀가루가 분홍빛이야.', '', '꽃잎 하나에 무지개가 다 있네!', '이건 영원히 갈 거야.', '스크린이 분홍빛이 됐어!']],
    ['주머니 속 태양','흐린 날에 태엽을 감아 봐.',[
       '이제 악보가 보여.', '봐! 버터가 녹고 있어.', '아주 혼란스러운 해바라기 하나.', '', '내 해시계가 밤에도 돌아가!', '안내원을 위한 조명이야.']],
    ['lighthouse','세 번 깜박이면 인사야.',[
       '하나, 둘, 셋. 왈츠 박자!', '오리들이 불빛을 따라와.', '나방 세 마리가 이사 왔어.', '', '세 번째 째깍마다. 마법 같아.', '관람차에서 답으로 깜박일게.']],
    ['놋쇠 종','강에 맞춰 조율했어.',[
       '완벽한 내림나. 들어 봐!', '이제 빵이 안 타.', '벌들이 종소리에 답해.', '해 질 때 울려.', '', '우리 첫 막간 종이야!']],
    ['조수 시계','차 마실 시간을 위해 1분 빠르게 가.',[
       '한 곡 더 부를 1분.', '빵이랑 딱 맞춰 왔어.', '이제 정각마다 물을 줘.', '거의 어제네!', '', '영화 상영 시간을 그걸로 맞출게.']],
    ['biplane','잼 색으로 칠했어.',[
       '내 피아노 위로 내려앉아.', '날개 모양 빵을 만들어 볼게.', '잠자리가 그걸로 속았어.', '양 날개가 햇빛을 받아.', '한 바퀴 시간을 쟀어. 4초!', '']],
    ['페리 사진','마지막 프레임을 남겨 뒀어.',[
       '아직도 뱃고동이 들려.', '봐! 내 오리 한 마리야!', '물에 내 정원이 보여.', '마지막 빛을 담았구나.', '페리는 결국 해냈어.', '']],
    ['달 사진','어느 달이 진짜였어?',[
       '하나씩 곡을 썼어.', '아주 둥근 빵이네.', '내 꽃이 두 번 피었어.', '달이 둘. 태양 하나는 빚졌네.', '오늘 밤은 조수가 두 배야!', '']]
 ];
 const parcel=(p,i)=>whole(i,5)?((p.parcels>>>(4*i))&15)-1:-1;
 const giftKey=id=>id===12?11:id;
 const giftId=(p,k)=>k===11&&p.marks[k]?.film===2?12:k;
 const thanks=(p,i)=>gifts[parcel(p,i)]?.[2][i]||'';
 const giftLabel=id=>person(owner(giftKey(id)))+'’s '+gifts[id][0];
 function canGive(p,id,i){
    return whole(id,gifts.length-1)&&whole(i,5)&&i!==owner(giftKey(id))&&
       !!p.marks[giftKey(id)]&&latest(p,i)>=0
 }
 function give(p,id,i){
    if(!canGive(p,id,i))return false;
    p.parcels=(p.parcels&~(15<<(4*i)))|((id+1)<<(4*i));return true
 }
 function load(data){
    const p={active:-1,unread:-1,invite:-1,order:[],marks:Array(12).fill(null),tours:0,opened:0};
    if(!data||!Array.isArray(data.order)||!Array.isArray(data.marks))return p;
    for(const k of data.order.slice(0,12)){
       const a=data.marks[k];
       if(!whole(k,11)||p.marks[k]||!a||!whole(a.at,32))continue;
       const prev=whole(a.prev,11)&&owner(a.prev)===(k>>1)-1?a.prev:-1;
       p.marks[k]={at:a.at,prev,city:whole(a.city,65535)?a.city:0,film:k===11&&a.film===2?2:1};
       p.order.push(k)
    }
    p.order=p.order.filter(k=>{
       if(unlocked(p,owner(k)))return true;
       p.marks[k]=null;return false
    });
    if(whole(data.active,11)&&unlocked(p,owner(data.active)))p.active=data.active;
    if(p.active===-1&&whole(data.unread,11)&&p.order.includes(data.unread))p.unread=data.unread;
    p.tours=whole(data.tours,65535)?data.tours:0;
    p.opened=whole(data.opened,63)?data.opened:0;
    if(whole(data.invite,11)&&p.order.includes(data.invite))p.invite=data.invite;
    const valid=n=>whole(n,29)&&Sky.rules.spots[n].core<0;
    for(const k of p.order){
       const d=data.marks[k].shop;
       if(valid(d?.n)&&whole(d.city,p.tours))p.marks[k].shop={city:d.city,n:d.n,seen:d.seen===true,prev:valid(d.prev)?d.prev:-1}
    }
    if(whole(data.parcels,0xffffff))for(let i=0;i<6;i++)give(p,parcel(data,i),i);
    return p
 }
 function pending(p){
    if(!p||p.active>=0||p.unread>=0)return -1;
    for(const k of p.order){
       const i=owner(k)+1;
       if((i&1)&&!(p.opened&1<<i)&&unlocked(p,i)&&latest(p,i)<0)return i
    }
    return -1
 }
 function signature(p){
    let mask=0;
    for(let i=0;i<6;i++){
       const k=latest(p,i);
       if(k>=0)mask|=(1+(k&1))<<(i*2)
    }
    return mask
 }
 function note(p,i){
    const story=stories[i],last=latest(p,i),prev=i&1?latest(p,i-1):-1;
    const question=prev<0?story.note:story.note[prev&1];
    if(last<0)return question;
    const v=choice(last);
    // If the earlier half of a story changed, its author notices that too.
    if(prev>=0&&p.marks[last].prev!==prev)return question+'계획을 바꿔 볼까요?';
    if(p.marks[i*2]&&p.marks[i*2+1])return v.memory+' 두 생각을 다 해 봤어요. 하나를 다시 고르거나, 답장을 넘겨 부두를 바꿔 보세요.';
    return v.memory+' 다른 생각을 하고 있었어요. 해 볼래요? 첫 답장은 앨범에 남아 있어요.'
 }
 function reply(p,k){
    const mark=p.marks[k],variant=choice(k);
    if(k===11)return mark.film===2?'네가 달을 띄웠어. 스크린 위의 달이 머무는 동안 진짜 달이 뒤로 떠올랐지. 어느 쪽이 진짜인지 몰랐어.':
        '네가 페리를 집으로 데려왔어. 크레딧이 오를 때 진짜 배가 뱃고동을 울렸지. 네가 꾸민 줄 알았어.';
    return variant.reply
 }
 // The item on the cart and what its owner says both follow the
 // particular reply used for the favor, even after a pier is restored.
 const carts=[
   ['piano','첫 곡은 12시 12분 사람들을 위한 거야.','스킵이 시간표를 내림나로 바꾸자고 해.','승차권 발매기를 위해 왈츠를 썼어.'],
   ['piano','피아노를 위해 앞자리를 비워 뒀어.','들려? 버스 경적이 음정이 맞아.','다리 위에서 다리 부분을 익혔어.'],
   ['밀가루 수레','갓 간 밀가루. 오리들 먹고 두 봉지 남았어.','이제 물레방아가 야간 근무를 해.','첫 빵은 네 거야. 김 조심해.'],
   ['빵 수레','빵이 배에서 멀쩡히 내렸어.','그 줄무늬 차양이 비를 막아 줘.','하나는 너, 하나는 건너갈 때.'],
   ['moonflowers','야간조가 퇴근할 때 꽃이 펴.','나방 한 마리가 첫 화분에 들어왔어.','창가에 둘 꺾꽂이 하나 가져가.'],
   ['유리 장미','네 창이 유리를 기르는 법을 알려 줬어.','화분을 돌려 봐. 장미가 보도에 떨어져.','햇빛을 좋아해. 물은 조금만 줘.'],
   ['햇빛 램프','온 블록에 나눠 줄 만큼 햇빛을 병에 담았어.','하나는 길에, 하나는 네 책상에.','벌들은 여전히 푹 잘 자.'],
   ['beacons','작은 등대 셋, 수레 하나에.','나란히 세우면 윅이 답으로 깜박여.','이걸 만들고 나서 우산을 덜 잃어버려.'],
   ['bells','네 놋쇠 마지막 조각으로 부었어.','제비들이 모든 음을 알아.','하나는 책상에, 하나는 문가에.'],
   ['clocks','시계 셋이 모두 조수에 맞춰 가.','분침에 두 번, 행운에 한 번.','공연 전에 차 마실 시간이 넉넉해.'],
   ['모형 비행기','네 에어쇼를 작게 만들어 봤어.','관람차가 한 바퀴 돌 때마다 곡예비행을 해.','이번엔 네가 조종사가 되어 봐.'],
   ['projector','부두에서 네가 고른 영화 가져왔어.','해 뜨기 전에 한 번 더 상영하자.','앞자리는 여전히 네 자리야.']
 ];
 const address=n=>Sky.rules.spots[n].name;
 function counter(p,k,n=0){
    const a=p.marks[k]?.shop;
    if(!n&&a?.prev>=0)return a.prev===a.n?'같은 모퉁이: '+address(a.n)+'! 길을 알고 있었어.':'짐을 싼 곳: '+address(a.prev)+'. 이제 여기 왔어요: '+address(a.n)+'!';
    if(n===3&&a)return '다음 도시에도 이런 모퉁이 하나 남겨 줘: '+address(a.n)+'.';
    return carts[k][Math.min(3,1+n)]
 }
 function recall(p,k,club=false){
    const shop=p.marks[k]?.shop;
    if(shop&&p.tours>shop.city)return '아직도 기억해요, 우리 모퉁이: '+address(shop.n)+'.';
    if(shop&&p.invite===k&&shop.city===p.tours)return counter(p,k);
    if(p.tours>p.marks[k].city)return [
       '새 도시에서도 여전히 12시 12분 열차를 타.',
       '이사 온 날에도 네 버스를 찾았어.',
       '옛 거리에서 맷돌을 챙겨 왔어.',
       '같은 배, 새 스카이라인. 빵 하나 먹을래?',
       '네 첫 정원에서 꺾꽂이를 가져왔어.',
       '네 스테인드글라스도 함께 왔어.',
       '우리가 아낀 태양이 이곳 첫밤을 밝혔어.',
       '새 도시에서도 세 번 깜박임은 같아.',
       '우리가 뭘 제일 먼저 쌌게?',
       '이곳 모든 시계를 네 조수 시계에 맞췄어.',
       '저 위에선 두 도시가 다 보여.',
       '새 영화관 개관작이 뭔지 알아?'
    ][k];
    return club?choice(k).club:choice(k).memory
 }
 function line(p,id,club=false){
    if(!p)return '';
    const active=p.active,i=forHost(id);
    if(active>=0&&i===owner(active))return active&1?['이 곡 끝나고 버스 타도 돼?','우리 배를 위해 빵을 따뜻하게 지켰어.','유리를 잘 맞췄어?','기구 세 개 조심해.','그 시계는 세 번 힘껏 감아야 해.','결말은 네가 골라.'][i]:
       ['물가에 역이 하나 필요해.','네가 물레방아를 돌리면 내가 밀가루를 가져올게.','유리 온실에 씨앗 여섯 개를 두고 왔어.','핵 스위치는 네게 남겨 뒀어.','화로의 불똥 조심해!','첫 비행은 네가 해.'][i];
    if(p.invite>=0&&owner(p.invite)===i&&p.marks[p.invite]?.shop?.city===p.tours)return counter(p,p.invite);
    const gift=parcel(p,i);
    if(gift>=0)return giftLabel(gift)+'? '+thanks(p,i);
    for(const k of p.order){
       if(owner(k)===i)return recall(p,k,club);
       if(witness[owner(k)]===id)return choice(k).witness
    }
    return ''
 }
 return {stories,choice,owner,host,person,latest,unlocked,count,load,pending,signature,forHost,note,reply,line,carts,counter,recall,gifts,parcel,giftKey,giftId,thanks,giftLabel,canGive,give}
})();
