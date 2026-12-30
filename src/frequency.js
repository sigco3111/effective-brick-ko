'use strict';
// Short-range radio. Parse intents against the live city, not a fixed list
// of locations. Transcript, passenger nickname and follow-up context stay
// in the active session. Only delivery receipts are part of the game save.
Sky.frequency=(()=>{
 const F=Sky.finch,R=Sky.rules,H=Sky.helm,J=Sky.jobs,C=Sky.cinema,A=Sky.roam;
 const text=(title,question=title)=>({title,question});
 const action=(title,act,data={})=>({title,act,...data});
 const short=n=>R.spots[n]?.name||C.name(n);
 const response=(body,...choices)=>({body,choices:choices.filter(Boolean).slice(0,3)});
 const menu=()=>action('Rides','tab',{i:0});
 const jobs=()=>action('Jobs','tab',{i:2});
 const works=()=>action('Workshop','tab',{i:3});
 const map=()=>action('Travel map','map');
 const still=()=>action('Keep roaming','close');
 const why=()=>text('Why?','Why that choice?');
 const build=()=>text('Next build','What should I build next?');
 const here=()=>text('What’s here?','What’s around me?');
 const scare=()=>text('Secrets','Tell me a local secret.');
 const post=()=>text('My job','What’s my next stop?');
 const tasks=()=>text('Team up','Can you deliver a parcel?');
 const ride=(n,kind)=>action(kind==='boat'?'Set sail':kind==='plane'?'Fly there':'Route to '+short(n),'route',{n,kind});
 const scout=n=>action('Send Finch','scout',{n});
 const normal=raw=>String(raw).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const has=(q,s)=>(' '+q+' ').includes(' '+s+' ');
 const point=n=>n===30?'Meridian Bridge':n===31?'Paradise Pier':n===32?'Wick Light':null;
 const extra=[
    ['windmill','mill','bakery'],['foundry','forge','smithy'],['bazaar','market','silk'],['castle','keep','fortress'],
    ['metro','station','trains','central station'],['park','greenhouse'],['bank','exchange','towers'],['power plant','fusion','solar'],
    ['airport','airfield','aeroport','air port','flight deck'],['lab','labs','laboratory','quantum'],
    ['center','plaza','city hall','model city','civic centre','downtown','town hall'],
    ['clock','clock tower','tidal clock','church','cathedral','old port','port','abbey','tideglass','harbour','harbor','bells'],
    ['lounge','piano','keys','jazz','north terrace'],['carnival','wheel','ferris wheel','bay','bayfront','fairground']
 ];
 const other=[['bridge','meridian bridge','river','strait'],['cinema','movie','outdoor cinema','theater','theatre','paradise','paradise pier','movies','west pier'],['wick','wick light','lighthouse','beacon','east pier','light house']];
 // Damerau distance bounded to one misspelling. Exact phrases always take
 // precedence, so "park" will never steal a destination from "Old Port".
 function similar(a,b){
    if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1)return false;
    if(a.length<b.length)return similar(b,a);
    let k=0;while(k<a.length&&a[k]===b[k])k++;
    if(a.length===b.length)return a.slice(k+1)===b.slice(k+1)||a[k+1]===b[k]&&a[k]===b[k+1]&&a.slice(k+2)===b.slice(k+2);
    return a.slice(k+1)===b.slice(k)
 }
 function match(g,q){
    const code=q.match(/\b([a-e])\s*([1-6])\b/);
    if(code)return {n:(+code[2]-1)*5+code[1].charCodeAt(0)-97};
    let best=null,quality=0;
    function consider(str,obj,bonus=0){
       const s=normal(str);
       if(!s)return;
       const value=has(q,s)?10+s.length+bonus:!s.includes(' ')&&q.split(' ').some(v=>similar(s,v))?2.5:0;
       if(value>quality){best=obj;quality=value}
    }
    for(let n=0;n<30;n++){
       const name=C.name(n);
       consider(name,{n},2);
       const lead=normal(name).split(' ')[0];
       if(lead.length>5&&lead!=='platform')consider(lead,{n})
    }
    for(let i=0;i<3;i++)for(let s of other[i])consider(s,{n:i+30},1);
    for(let i=0;i<14;i++){
       const list=R.spots.filter(p=>g.s.slots[p.n]===i);
       const distance=p=>g.trip?F.length(p,g.trip):p.n;
       const n=list.length?list.sort((a,b)=>distance(a)-distance(b))[0].n:null;
       const obj={n,id:i};
       for(const s of [Sky.panels.nameOf(i),Sky.places.name(i),...extra[i]])consider(s,obj);
       const host={...obj,host:true};
       consider(C.full(i),host,2);consider(Sky.dotModel.cast[i].name,host);
       if(![2,3,7,9,13].includes(i))consider(C.hosts[i][0],host)
    }
    if(!best&&/\b(there|that place|that one|it|last stop|same place|them)\b/.test(q)&&g.shift?.where!=null)best={n:g.shift.where};
    return best
 }
 function where(g,n){
    const r=g.trip,v=F.address(g,n);
    if(!r)return 'Aim for '+short(n)+' on the map.';
    const d=F.length(r,v);
    if(n===A.locate(r)||d<1.19)return 'You’re here.';
    return 'Look '+F.bearing(r,v)+', about '+Math.round(d*17)+' m away.'
 }
 function brief(g,n,clue=false){
    const id=g.s.slots[n],room=id>=0?Sky.places.name(id):null;
    F.memory(g).where=n;
    const visit=room?action('Meet '+Sky.dotModel.cast[id].name,'meet',{n}):null;
    const title=point(n)||short(n)+' · '+C.name(n);
    const fact=n===30?'The best view is at blue hour. Change the light with T.':
      n===31?'The projectionist is showing a mystery film behind the last bridge.':
      n===32?'Take a motorboat past the eastern bridge. The lantern gallery overlooks the whole strait.':
      clue?C.streets[n][1]:room?C.full(id)+' works in '+room+'.':A.mapName(g.s,n)+' has room for a detour.';
    return response(title+'. '+fact+' '+where(g,n),ride(n,n>30?'boat':undefined),scout(n),visit||map())
 }
 // Finch can look up a real letter, the next unlocked request and the
 // current district card. Guests never inherit a stranger's correspondence.
 function mailbag(g,q){
    const p=g.post,B=Sky.postbag,T=Sky.letters;
    if(!p||!T?.native(g))return null;
    const named=B.stories.findIndex(v=>has(q,v.lead.toLowerCase())||has(q,v.lead.toLowerCase()+'s')||has(q,normal(v.title)));
    const byPlace=p.order.find(k=>{
       const name=normal(B.choice(k).place);
       return has(q,name)||name.startsWith('the ')&&has(q,name.slice(4))
    });
    const memory=/\b(who (remembers|knows|misses|wrote to|did i help)|does anyone remember|last city|old city|last time|old friends|what do you remember|my choices|memories|opening day|street carts?|pop up|who visited)\b/.test(q);
    const favor=/\b(favou?rs?|invites?|my invitation|invited)\b/.test(q);
    const called=p.invite>=0&&p.marks[p.invite];
    const picked=named>=0?named:byPlace!=null?B.owner(byPlace):
       (memory||favor)&&called?B.owner(p.invite):memory&&p.order.length?B.owner(p.order[0]):-1;
    const ferry=/\b(ferry|piers|night line|night shift|river taxi)\b/.test(q);
    if(picked<0&&!memory&&!favor&&!ferry&&!/\b(letters?|waterfront stamps?|replies|postbag|who wrote|post office|my mail|memories|my neighbors|my neighbours|residents|my favor|my favour|lantern night)\b/.test(q))return null;
    const next=B.pending(p),active=B.owner(p.active);
    const i=picked>=0?picked:active>=0?active:next>=0?next:p.order.length?B.owner(p.order[0]):0;
    const album=action('All letters','letters',{i:-1,tab:'list'});
    const open=(i,tab='')=>action('Read '+B.person(i),'letters',{i,tab});
    const shore=i=>action('Visit pier','pier',{i});
    const k=B.latest(p,i),who=B.person(i),count=B.count(p);
    if(ferry||has(q,'lantern night')){
       const festival=count===6?'Tonight is Lantern Night. The neighbors have put on fireworks.':'Light all six piers for Lantern Night.';
       if(count<2)return response('Two neighbors can start a night ferry. '+(count?'You have one pier. Try another letter.':'Answer two letters to open two piers.'),open(i),album);
       const first=k>=0?i:B.owner(p.order[0]);
       return response('Your ferry connects '+count+' piers. Head to '+B.person(first)+'’s dock and tap Ferry or press Z. '+festival,shore(first),album,menu())
    }
    if(memory&&count===0&&picked<0)return response('Echo, Clover and Tick are waiting to hear from you. Choose a letter. Whichever way you help, the new place goes with you to the next city.',open(0),open(2),open(4));
    if(called&&B.owner(p.invite)===i&&(memory||favor||p.active<0&&byPlace==null)){
       const j=p.invite,a=g.s.opening,item=B.carts[j][0],plan=R.cards[B.choice(j).card].name;
       if(a&&a.k===j){
          const slot=short(a.n);
          return response(who+' brought the '+item+' to '+plan+' at '+slot+'. “'+B.counter(p,j)+'”',action('Meet '+who,'opening',{k:j}),shore(i),album)
       }
       if(favor||memory)return response(who+' sent you '+plan+'. Build one and look for the '+item+' on that street. You can use one favor per Discovery run.',open(i),album,build())
    }
    if(!B.unlocked(p,i))return response(who+' is waiting for '+B.person(i-1)+'. Answer that letter first. Either route will work.',open(i-1),album);
    if(p.active>=0&&i===active&&(!memory||k<0)){
       const k=p.active,v=B.choice(k),n=T.existing(g,k);
       const tip=k&1?v.task+' Open the letter to restart the trip.':
          n>=0?'You built it at '+short(n)+'. Open the letter, visit '+T.targets[i]+' and choose '+v.inside+'.':
          R.openCity(g.s)?'Pick '+R.cards[v.venue].name+' in the free catalogue. '+v.task:
          v.task+' '+(g.s.deck[0]===v.venue?'It’s in your hand.':g.s.deck[1]===v.venue&&!g.s.swapped?'You can swap for it now.':'Pass or build until it comes up.');
       return response(who+' needs a hand. '+tip,open(i),album,build())
    }
    if(k>=0){
       const v=B.choice(k);
       if(byPlace!=null&&B.owner(byPlace)===i&&byPlace!==k){
          const dest=B.choice(byPlace).place;
          return response(dest+' is in your album. '+v.place+' is on that pier today. Flip the reply to restore the older place.',open(i),shore(i),album)
       }
       if(favor&&T.canFavor(g,k))return response('Open the reply from '+who+' and ask for '+R.cards[v.card].name+'. Pay the usual price. '+who+' will bring the '+B.carts[k][0]+' when you build it.',open(i),album,build());
       const fact=T.canFavor(g,k)?' You can call in '+R.cards[v.card].name+' this run.':'';
       return response(who+' remembers. “'+B.recall(p,k)+'” Visit '+v.place+' at '+short(Sky.quay.piers[i].n)+'.'+fact,shore(i),open(i),album)
    }
    const a=B.stories[i].choices;
    return response(who+' wrote to you. '+a[0].task+' Or take the other route. '+a[1].task,open(i),album,build())
 }
 function hostReply(g,p){
    if(p.n==null)return response(C.full(p.id)+' is waiting for '+Sky.panels.nameOf(p.id)+' to open. Build that district, or visit the full city on a day pass.',build(),jobs(),here());
    const n=p.n,i=g.s.slots[n];
    if(i==null||i<0)return brief(g,n);
    F.memory(g).where=n;
    return response(C.full(i)+' · '+Sky.dotModel.cast[i].job+' at '+short(n)+'. “'+C.hosts[i][1]+'”',
       action('Meet '+Sky.dotModel.cast[i].name,'meet',{n}),ride(n),scout(n))
 }
 const routes=[
    /\b(moped|vespa|scooter|roman spring|motorbike)\b/,
    /\b(boat|motorboat|boating|skiff|ship|launch|sail|amity belle|jetski)\b/,
    /\b(plane|plane ride|fly|flying|floatplane|airplane|aeroplane|crimson tern|seaplane)\b/,
    /\b(bus|coach|line 88|double decker)\b/,
    /\b(cab|taxi|checkmate|car|drive|driving|uber)\b/,
    /\b(cycling|bike|bicycle|cycle|moon basket)\b/
 ];
 function vehicle(q){
    const i=routes.findIndex(p=>p.test(q));return i>=0?H.fleet[i].kind:/\b(foot|walk|walking)\b/.test(q)?'walk':null
 }
 function recommendations(g){
    const a=F.memory(g),r=g.trip,j=a.job;
    if(j)return next(g);
    if(g.post?.active>=0&&Sky.letters?.native(g))return mailbag(g,'my letters');
    if(a.bird?.task==='scout'||a.bird?.task==='wait')return response('I’m watching '+a.bird.goal.name+'. '+where(g,a.bird.goal.n),ride(a.bird.goal.n),text('Come back'),here());
    if(r){
       const n=A.locate(r),h=H.current(g);
       if(h==='boat')return response('Two lamps beyond the bridges. West leads to a cinema, east to the lighthouse. Which way?',text('West pier'),text('Wick Light'),jobs());
       if(h==='plane')return response('Enjoying the air up there? I can fly ahead of you. Name a grid square or ask for the mail run.',text('Scout C5'),text('Air mail'),here());
       if(n>=0)return brief(g,n)
    }
    return response('Finch Nine, city post. I can check the next build, scout a street or share a delivery. What do you have in mind?',build(),tasks(),text('Find the abbey','Where is the abbey?'))
 }
 function next(g){
    const j=J.job(g),p=J.next(g);
    if(!j)return response('No job on the radio. Take one when you like. Even a slow ride earns tickets.',jobs(),menu(),works());
    if(!p)return response('My parcel is the last one. Close the radio to let me finish the flight.',still(),text('Come back'));
    const spec=J.jobs[j.id],heading=j.id===5&&!j.hint?p.clue:spec.name+'. Next up, '+p.name+'.';
    const message=j.id===5&&!j.hint?'I’ll keep the answer under my wing until you ask.':j.id===3&&j.remote>=0?'I’ve got '+short(j.goals[j.remote].n)+'.':J.action(g)+' with Z.';
    return response(heading+' '+message,action(J.action(g),'jobAct'),j.id===3&&!j.used?tasks():j.id===5&&!j.hint?text('Show hint'):text('How to play','How do I finish my job?'),still())
 }
 function deliver(g,p){
    const j=J.job(g);
    if(j?.id!==3)return response('Take “A tale of two trips”. You’ll get three parcels. Tell me which stop to cover, or I’ll pick the biggest detour.',
       action('Team up','job',{i:3}),jobs(),here());
    if(j.used){
       if(j.remote>=0)return response('I have '+j.goals[j.remote].name+'. You can cover the other stops while I fly.',post(),text('Come back'),still());
       return response('My satchel is empty. Your turn to drop off the rest.',post(),still())
    }
    if(p?.n!=null&&!J.options(g).some(v=>v.n===p.n)){
       return response('That’s off the manifest. I can take one of these.',...J.options(g).map(v=>text(short(v.n),'Deliver to '+short(v.n))))
    }
    if(!J.send(g,p?.n))return next(g);
    const v=j.goals[j.remote],tag=short(v.n);
    const len=F.memory(g).bird.journey.reduce((n,v,i,a)=>i?n+F.length(a[i-1],v):0,0);
    F.memory(g).reason='I estimated both our routes, including your current ride. My flight to '+tag+' covers about '+Math.round(17*len)+' m.';
    return response('I’ll take '+tag+' by air.'+(J.next(g)?' Your next stop is '+J.next(g).name+'.':' That’s the last parcel.')+' Close the radio and we’ll move.',
       still(),why(),post())
 }
 function recommend(g,q){
    const focus=/\b(goal|project|win|victory|utopia)\b/.test(q)?'project':/\b(cash|budget|money|income|economy|tax)\b/.test(q)?'cash':
       /\b(grid|energy|power|electricity|blackout)\b/.test(q)?'grid':/\b(trust|confidence|satisfaction)\b/.test(q)?'trust':
       /\b(jams?|traffic|transport|congestion)\b/.test(q)?'jams':/\b(ideas|research|science)\b/.test(q)?'ideas':'';
    const m=F.memory(g),v=Sky.adviser.suggest(g,focus);m.reason=v.why;
    return response(v.line,v.offer?action('Select '+short(v.site),v.offer,{n:v.site,id:v.id}):null,v.why&&why(),
       g.homeBoard?text('Check project','How do we win the project?'):text('Daily income','How much am I earning per day?'))
 }
 function startScout(g,n){
    if(n==null)return response('Name a street, a destination or a square like B4. I’ll find a route above the roofs.',text('Scout B4'),text('Scout C5'),text('Scout the pier','Scout Paradise Pier'));
    const m=F.memory(g);m.where=n;
    if(!g.trip)A.enter(g);
    if(g.trip.ride?.pier||g.trip.ride?.tower)A.toggle(g,'ride');
    if(g.trip.room)Sky.places.exit(g);
    if(g.trip.meet)A.visit(g,g.trip.meet.n);
    const v=F.address(g,n);
    if(!F.dispatch(g,v))return response('I’m carrying a parcel. Call me back first if you’d like to change course.',text('Come back'),post(),still());
    const b=m.bird,secs=Math.ceil(b.journey.reduce((s,p,i,a)=>s+(i?Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y,p.z-a[i-1].z):0),0)/F.speed(g));
    m.reason='I look for a clear flight around roofs and spires. I’ve marked your destination on the small map.';
    return response('I’ll scout '+v.name+' and wait there. About '+Math.max(1,secs)+' seconds once the radio closes.',still(),ride(n,n>30?'boat':undefined),why())
 }
 function secret(g){
    const m=F.memory(g);
    const tips=[
       ['Wind the clock inside Tideglass Abbey three times. A new way up opens. Five bells are waiting.',16],
       ['The projectionist at the west pier trades stories for tickets. Take a boat past the last bridge.',31],
       ['Bicycle abandoned under the moon? Look for the drawings on the field notes page. The city has its own pencil map.',29],
       ['Ask a local to wave a third time. The third answer is always about a film.',12],
       ['The stone maze is a race you can start on foot. A lantern marks the way out.',28],
       ['In the model room, touch a tiny district to walk straight into it.',17],
       ['Most of the budget goes to bricks. We keep a second ledger for bricks that would have been laid anyway.',17]
    ];
    m.secret=((m.secret??-1)+1)%tips.length;
    const [body,n]=tips[m.secret];m.where=n;
    return response(body,ride(n,n===31?'boat':undefined),text('One more','Another secret'),here())
 }
 const jobWords=[/\b(passenger|bus route|last connection|late shift)\b/,/\b(lost cut|salvage|film can|reel hunt)\b/,
    /\b(air mail|airmail|sky gates?|gate run|mail run)\b/,/\b(two trips|team up|couriers?)\b/,/\b(shared taxi|long way|taxi run|taxi job)\b/,/\b(photo hunt|location scout|film locations?)\b/];
 function resolve(g,raw){
    const m=F.memory(g),q=normal(raw),r=g.trip,j=J.job(g),s=r?.home||g.s;
    const alias=m.nick?', '+m.nick:'';
    if(!q)return recommendations(g);
    if(!q.startsWith('call me ')&&!q.startsWith('my name is ')&&!q.startsWith('im called ')){
       const mail=mailbag(g,q);if(mail)return mail
    }
    if(/^(hi|hey|hello|yo|hola|good (morning|evening)|hiya|hello there|sup)\b/.test(q)&&q.split(' ').length<=3)return response('Hello'+alias+'. '+(j?'How’s the route going?':'I’m Finch Nine. The whole city is on this frequency.'),j?post():here(),build(),tasks());
    if(/^(thanks?|thank you|good bird|cheers|nice)\b/.test(q))return response('Any time'+alias+'. You keep the streets warm, I’ll mind the skies.',r?still():menu(),j?post():scare(),build());
    if(/\b(what is my name|whats my name|remember me|who am i)\b/.test(q))return response(m.nick?'You asked me to call you '+m.nick+'.':'Your visitor badge says Scout Moonrise. Tell me “call me” and a nickname to change it for this session.',here(),text('Who are you?'));
    if(/^(call me|my name is|im called)\s/.test(q)){
       const nick=q.replace(/^(call me|my name is|im called)\s/,'').slice(0,18).replace(/\b\w/g,v=>v.toUpperCase());
       m.nick=nick;return response('Copy that, '+nick+'. Your nickname stays on this radio until you reload.',here(),build(),jobs())
    }
    if(/^(why|explain|how did|reason|what makes)\b/.test(q)&&m.reason)return response(m.reason,build(),here(),j?post():jobs());
    if(/\b(who are you|what are you|are you real|your name|finch nine|are you (an? )?(ai|robot|human)|about you|yourself|how do you work)\b/.test(q))return response('Finch Nine, postal automaton. I plan routes and compare builds offline. My radio understands city questions. It forgets this conversation on reload.',tasks(),here(),build());
    if(/\b(follow me|stay with me|fly with me|join me|come back|return to me|recall|come here|come with|hide finch|go away|leave me|dismiss|go home|goodbye|unfollow|stop following)\b/.test(q)){
       const hush=/\b(hide|away|leave|dismiss|home|goodbye|unfollow|stop)\b/.test(q);
       if(!hush&&!r)A.enter(g);
       const parcel=m.bird?.task==='parcel';
       if(!hush)F.join(g);
       F.askBack(g,hush);
       return response((hush?'I’ll be on standby. Call when you need me.':'On your wing'+alias+'.')+(parcel?' The parcel is back on your list.':''),r||!hush?still():menu(),j?post():here())
    }
    const p=match(g,q),kind=vehicle(q),n=p?.n;
    if(/\b(parcel|package|dispatch|handle|split|share|you take|you cover|deliver|drop off for me|cover the|take a stop)\b/.test(q)&&!has(q,'how do i'))return deliver(g,p);
    if(/\b(another|other|switch|change|next) (destination|rider|passenger|stop|drop)\b/.test(q)&&!has(q,'my next')&&j&&J.list(g).length>1){J.pick(g);return next(g)}
    if(/\b(quit|cancel|pause|end|abandon)\b/.test(q)&&j)return response('I can hold your place at the last completed stop while you explore.',action('Pause job','pause'),still());
    if(/\b(resume|continue|pick up where)\b/.test(q)&&g.service.paused&&!j){
       const id=g.service.paused.id;return response('Your checkpoint is safe. Ready for '+J.jobs[id].name+'?',action('Resume job','job',{i:id,resume:true}),jobs())
    }
    if(/\b(hint|what do i do|what now|what next|my job|my next|objective|current job|status|help me finish|directions|to do|where next|whats next)\b/.test(q)&&j){
       const v=J.next(g);
       if(has(q,'hint')&&v&&j.id===5){
          j.hint=true;j.clean=false;j.assists=Math.max(1,j.assists);J.record(g,j);return brief(g,v.n,true)
       }
       return next(g)
    }
    if(/\b(how|help|finish|stuck|instructions)\b/.test(q)&&j&&!p&&/\b(job|mission|ride|play|controls|bus|trip|parcel|game|steer|stuck|route)\b/.test(q)){
       return response(J.jobs[j.id].line+' '+(j.id===2?'E climbs, Q descends. Z flies to the next gate.':'Use Z or the route button. Steering cancels autopilot.'),post(),j.id===3?tasks():menu(),still())
    }
    if(/\b(income|earning|earnings|per day|bank balance|cash flow)\b/.test(q)&&!g.homeBoard)return response('The city has '+R.money(s.budget)+'. It brings in '+R.money(R.income(s))+' per construction day. Passing the current card earns '+R.money(R.passGain(s))+'.',build(),works());
    if(/\b(what to build|build|building|next move|what move|next turn|best (plot|district|choice|card|site|move|strategy)|suggest|recommend|pass or|swap|finance|budget|cash|economy|money|expand|progress|income|charter|utopia|trust|project|research|traffic|jams?|win|power|grid|energy|advice|strategy|plan ahead)\b/.test(q)&&!/(where|take me|ride to|find|scout)\b/.test(q))return recommend(g,q);
    if(/\b(ticket|tickets|upgrade|perks|workshop|grant|spend|reward|score|earned|works)\b/.test(q)){
       return response('You have '+g.service.bank+' tickets from '+g.service.trips+' jobs and local finds. Collect three for a city grant, four for new motors or five to light the quays.',works(),jobs(),tasks())
    }
    if(/\b(riddle|trivia|pop quiz|quiz|test me|play a game|cinema club)\b/.test(q))return response('Six scraps of film, six tales about these streets. Get one right for a ticket.',action('Film quiz','quiz'),text('Find cinema'),scare());
    if(/\b(joke|make me laugh|funny)\b/.test(q))return response('The council asked me to count the passengers who would have taken the bus anyway. They all got off at the counterfactual stop.',tasks(),scare(),jobs());
    if(/\b(secret|secrets|easter egg|hidden|surprise|another|lore|joke|tell me a story)\b/.test(q))return secret(g);
    const i=jobWords.findIndex(rx=>rx.test(q));
    if(i>=0){const z=J.jobs[i];return response(z.name+'. '+z.line+' '+z.pay+' tickets plus bonuses.',action(j?.id===i?'My route':'Take job',j?.id===i?'close':'job',{i}),jobs(),menu())}
    if(/\b(job|jobs|work|mission|missions|quest|quests|contract|gigs|gig|task|tasks|challenge|earn|fare)\b/.test(q))return j?next(g):response('Six jobs on the board. Like open water, a quick flight, or a race with a second courier?',text('Salvage'),text('Air mail'),tasks());
    if(/\b(scout|fly ahead|go ahead|send finch|send you|check out|wait at|watch|mark|search for|investigate|go look|pin)\b/.test(q)&&!p?.host)return startScout(g,n??m.where);
    if(/\b(meet|talk to|speak|who|find a dot|where does)\b/.test(q)||p?.host){
       if(p&&(p.id!=null||p.n!=null))return hostReply(g,p);
       const a=r?A.locate(r):17;
       return hostReply(g,{n:g.s.slots[a]>=0?a:17})
    }
    if(p){
       if(n==null)return hostReply(g,p);
       m.where=n;
       const to=/\b(take me|go|taxi|route|visit|to|navigate|autopilot|auto|drive|fly|sail|lead me|ride|show|travel)\b/.test(q);
       if(to&&!/\b(where|what is|whats|how far)\b/.test(q)){
          const type=kind==='plane'||kind==='boat'?kind:n>=31?'boat':kind==='bus'?'bus':null;
          return response('I’ve plotted a course to '+C.name(n)+'. '+where(g,n)+' Steering hands control back to you.',ride(n,type),scout(n),map())
       }
       return brief(g,n,has(q,'clue')||has(q,'story'))
    }
    if(/\b(where am i|near me|my location|whats here|around|nearby|around me|my street|this place|neighborhood|neighbourhood|explore|local|my position|clue)\b/.test(q)){
       const a=r?A.locate(r):g.site;
       if(a>=0)return brief(g,a,true);
       if(r?.craft?.kind==='boat')return brief(g,r.x<0?31:32);
       return brief(g,30,true)
    }
    if(/\b(autopilot|auto route|auto drive|take me|route|travel|directions|lead me|drive me|show me the way|go there|lets go)\b/.test(q)){
       if(j)return next(g);
       if(m.where!=null)return brief(g,m.where);
       return response('Which way? Give a square like C5, a place, or the name of a local.',text('Find Echo'),text('Visit C5'),map())
    }
    if(kind){
       const v=H.byKind[kind];
       return response(v?v.name+' · '+v.label+'. '+v.blurb:'We’ll set down on the nearest walkable street.',action(v?'Take '+v.label.toLowerCase():'Go on foot','ride',{kind}),menu(),jobs())
    }
    if(/\b(vehicle|vehicles|rides|transport|garage|ride|speed|wheels)\b/.test(q))return response('The whole fleet is ready. Take a taxi or a bus on the road grid, a scooter or bike on the paths, or leave the city by air or water.',menu(),text('Floatplane'),text('Motorboat'));
    if(/\b(how do i play|how to play|want to play|play this|game|rules|begin|start|controls|how do i move)\b/.test(q))return response('Swipe right to build, left to pass. Reach 100 progress to open utopia. On the street, move with WASD or the stick. Open the radio with L.',build(),menu(),jobs());
    if(/\b(hi|hello|help|do|can|hey|finch|next|chat|options)\b/.test(q))return recommendations(g);
    return response('I missed that. I can route you to any street, split a delivery or look at the city plans. Try a name or a square like C5.',text('Find the wheel'),build(),tasks())
 }
 function answer(g,query){
    const m=F.memory(g);
    const question=String(query||'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,114);
    const reply=resolve(g,question);
    const it={question,...reply};
    m.chat.push(it);if(m.chat.length>10)m.chat.shift();
    Sky.game.cue(g,'ack');g.wire.change?.(g);return it
 }
 function execute(g,v){
    const m=F.memory(g);
    if(!v)return false;
    if(v.question){answer(g,v.question);return true}
    if(v.act==='tab')return Sky.radio.tab(g,v.i);
    if(v.act==='scout'){
       const res=startScout(g,v.n);
       m.chat.push({question:v.title,...res});if(m.chat.length>10)m.chat.shift();
       return true
    }
    if(v.act==='quiz')return Sky.radio.quiz(g);
    if(v.act==='job')return Sky.radio.accept(g,v.i,v.resume);
    if(v.act==='pause'){J.pause(g);Sky.options.close(g);Sky.game.note(g,'Checkpoint saved','ticket');return true}
    if(g.overlay)Sky.options.close(g);
    if(v.act==='close')return true;
    if(v.act==='letters')return Sky.letters.show(g,v.i,v.tab);
    if(v.act==='pier')return Sky.letters.visit(g,v.i);
    if(v.act==='opening')return Sky.letters.openShop(g,v.k);
    if(v.act==='jobAct')return J.press(g);
    if(v.act==='pinPlan'&&!g.trip&&!g.page&&!g.homeBoard){
       if(R.sites(g.s).some(p=>p.n===v.n)){
          Sky.game.chooseSite(g,v.n);Sky.game.note(g,'Finch marked '+short(v.n),'pin');return true
       }return false
    }
    if(v.act==='charterPlan'&&g.homeBoard&&!g.trip&&!g.council.page){
       g.council.plan=v.id;Sky.chamber.select(g,v.n);Sky.game.note(g,'Plan for '+short(v.n)+' selected','pin');return true
    }
    if(v.act==='ride')return H.take(g,v.kind);
    if(v.act==='meet'&&g.s.slots[v.n]>=0){
       if(g.trip?.guide||g.trip?.map)g.trip.guide=g.trip.map=false;
       return Sky.meet.open(g,v.n)
    }
    if(!g.trip)A.enter(g);
    if(v.act==='map'){
       if(!g.trip.map)A.toggle(g,'travel');
       if(m.where!=null&&m.where<=30)g.trip.selected=m.where;
       return true
    }
    if(v.act==='route'){
       m.where=v.n;
       if(v.kind&&v.kind!==H.current(g))H.take(g,v.kind);
       else if(!v.kind&&!g.trip.car&&!g.trip.craft)H.take(g,'car');
       const spot=F.address(g,v.n);
       if(!J.job(g))m.pin=spot;
       if(!m.bird)F.join(g);
       return J.assist(g,spot)
    }
    return false
 }
 return {normal,similar,match,resolve,answer,execute,recommendations,startScout,next,vehicle}
})();
