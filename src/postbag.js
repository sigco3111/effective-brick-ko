'use strict';
// Six neighbors, two possible replies each. The follow-up questions and
// recollections use facts from the player's letters, never a wall clock.
Sky.postbag=(()=>{
 const stories=[
  {host:12,title:'Last train home',lead:'Echo',icon:'music',art:4,
   note:'My set ends at 12:10. The last train leaves at twelve. Skip says I could cut the encore. Please tell me you have a better idea.',
   choices:[
    {title:'Hold the last train',task:'Build a waterfront Metro Hub, then board at night.',inside:'Board train',card:4,coast:true,venue:4,icon:'rail',place:'Moonlight Station',
     reply:'Skip held the train. Twelve of us got on. By the third stop, the whole carriage was singing the encore.',
     memory:'I still have that little blue ticket.',club:'One more song. Skip’s holding the train!',witness:'I wrote 12:12 on the timetable in ink.'},
    {title:'Drive Echo home',task:'Take the night bus across the river to C3.',icon:'bus',card:0,place:'The 12:10 stop',
     reply:'You drove the long way, past all the lights. I saved the front seat for my piano. There’s a stop with a roof now.',
     memory:'I know the sound of your bus anywhere.',club:'That roof over the bus stop was your idea.',witness:'Your night bus even waits for the conductor.'}
   ]},
  {host:0,title:'The breadfast club',lead:'Oat',icon:'mill',art:0,
   note:['Everyone from Echo’s late train comes in for toast. The mill is still asleep. How do I feed a whole carriage?','Your bus drops people off just as my oven cools. Echo says you know a thing or two about the night shift.'],
   choices:[
    {title:'Turn the mill at night',task:'Build Mill Quarter and start the wheel inside.',inside:'Start mill',card:0,venue:0,icon:'medieval',place:'The flour tower',
     reply:'I opened a window and the river did the kneading. Now there are two queues. One for people and one for ducks.',
     memory:'Still baking on the night shift, thanks to you.',club:'Fresh rolls! I set one aside for your ride.',witness:'Oat pays the miller in cinnamon rolls.'},
    {title:'Run a bread boat',task:'Steer a boat with warm rolls to Echo’s pier.',card:2,icon:'boat',place:'The rolling pin',
     reply:'The first tray made it across warm. Your boat’s striped awning is on my new stall. The ducks found us anyway.',
     memory:'The rolls held up better than the napkins.',club:'I smell the river every time I bake that loaf.',witness:'I followed your bread boat all the way home.'}
   ]},
  {host:5,title:'The secret garden',lead:'Clover',icon:'park',art:5,
   note:'The garden gate shuts at six. Our night crew has never seen the flowers. I saved six seeds and a piece of colored glass.',
   choices:[
    {title:'Grow moonflowers',task:'Build Terrace Park. Open the blooms inside.',inside:'Open blooms',card:5,venue:5,icon:'heart',place:'Moonrise Gardens',
     reply:'A whole bed of white flowers opened after dark. I tried to name the first one after you. They opened together.',
     memory:'Your flowers always wait for dusk.',club:'I brought a moonflower for the piano.',witness:'Those white petals need less light than I thought.'},
    {title:'Make a glass garden',task:'Solve Rose Light at Tideglass Abbey.',card:3,icon:'quill',place:'The glass garden',
     reply:'That pattern you lined up became the roof. It paints roses on the ground, even when the flowerbeds are empty.',
     memory:'Your glass roses never wilt.',club:'The floor lights look like your stained glass.',witness:'I measured three colors on the glass roof.'}
   ]},
  {host:7,title:'A pocketful of sun',lead:'Sol',icon:'bolt',art:7,
   note:['The flowers are open. The path is pitch black. Clover says light the steps, but let the bees sleep.','The glass garden goes dark at midnight. Clover wants to borrow some sun. I think I can fit it in a matchbox.'],
   choices:[
    {title:'Save the afternoon',task:'Build Helio District and ignite its core.',inside:'Ignite core',card:7,venue:7,icon:'bolt',place:'The pocket sun',
     reply:'That little sun of yours runs the path lights all night. I put a shade over the hive. Still no complaints from the bees.',
     memory:'The battery you lit is still warm.',club:'Your tiny sun kept the speakers on!',witness:'The footlights came on just before my set.'},
    {title:'Borrow Wick Light',task:'Spot all three balloons through the telescope.',card:9,icon:'survey',place:'Wick’s little sister',
     reply:'You found three pilots still awake. They angled a mirror on the light. Every sweep draws a path back to the garden.',
     memory:'Count to three. Here comes the beam.',club:'The keeper sends three flashes for hello.',witness:'Even from the cockpit I can see the little beacon.'}
   ]},
  {host:11,title:'About chime',lead:'Tick',icon:'time',art:1,
   note:'My clock loses one minute a day. People used to arrive early for the show. Now I can hear them running.',
   choices:[
    {title:'Cast a new bell',task:'Build Guild Works, then light the forge.',inside:'Light forge',card:1,venue:1,icon:'medieval',place:'The brass bell',
     reply:'That bell you cast carries right across the water. A pair of swallows moved into the tower. They leave on the hour.',
     memory:'I know your bell by its very first note.',club:'That’s our bell on the downbeat.',witness:'We had to make the bell twice. Tick kept the first.'},
    {title:'Set the tide clock',task:'Wind the clock three times inside the abbey.',card:9,icon:'time',place:'Tidewater Clock',
     reply:'Three turns did it. Even the boats arrive on time. It feels strange to finish my tea before the show.',
     memory:'Three turns. I’ve put it in the manual.',club:'The jukebox and your clock agree to the second.',witness:'Tick’s clock tells me when to start the wheel.'}
   ]},
  {host:13,title:'A seat for two',lead:'Sundae',icon:'wheel',art:8,
   note:['Since you hung that bell, my riders arrive with ten minutes to spare. They keep asking me for a second attraction.','Your tide clock gets the last ferry in early. I’ve got a crowd at the wheel and one empty bit of sky.'],
   choices:[
    {title:'Put on an air show',task:'Build an Aeroport. Take off from its Flight Deck.',inside:'Take off',card:8,venue:8,icon:'fly',place:'Cloud Nine',
     reply:'I saw the first pass from the top seat of the wheel. The pilot waved at me. An entire cabin waved back.',
     memory:'I still look up when I hear your plane.',club:'Jet saved two seats above the clouds.',witness:'You timed that flyby to the very last seat.'},
    {title:'Start a picture house',task:'Visit Paradise Pier and choose a film ending.',card:6,icon:'ticket',place:'The double bill',
     reply:'We painted a screen over the river. I played your ending twice. Everyone stayed through the credits.',
     memory:'I saved your seat in the front row.',club:'Tonight’s film has your name in the credits.',witness:'I wrote a little music for the ending you chose.'}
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
    ['toy piano','Even the black keys play.',[
       '', 'I play while the dough rises.', 'It’s in the key of bee.', 'It works by moonlight!', 'The low notes tickle.', 'Our silent films have sound!']],
    ['night bus','I saved you the front seat.',[
       '', 'Seats six. Or forty rolls.', 'The snails took the top deck.', 'I wired up the headlights.', 'I’ll set my watch by it.', 'We can film the chase now.']],
    ['fresh loaf','That’s a duck footprint on top.',[
       'Is that a treble clef?', '', 'I planted a crumb. Just in case.', 'I warmed it up in my pocket.', 'Tea time came early today.', 'The ducks want a sequel.']],
    ['bread boat','You can eat the lifeboats.',[
       'I called it the Sea Minor.', '', 'It floats in my watering can.', 'I gave it a little fog light.', 'It sails at half past bun.', 'First voyage. Sold out!']],
    ['moonflower','Please let it sleep till dusk.',[
       'It opens for the encore.', 'It smells like vanilla.', '', 'I dimmed the path for it.', 'Right on time. Every dusk.', 'Front row for the night show.']],
    ['glass rose','I made it from a broken pane.',[
       'It sings when I hit high C.', 'My flour’s pink at sunset.', '', 'A whole rainbow in one petal!', 'This one’ll last forever.', 'The screen’s gone pink!']],
    ['pocket sun','Wind it up on a cloudy day.',[
       'I can read my music now.', 'Look! My butter’s melting.', 'One very confused sunflower.', '', 'My sundial works at night!', 'A spotlight for the usher.']],
    ['lighthouse','Three flashes means hello.',[
       'One, two, three. Waltz time!', 'The ducks follow the beam.', 'Three moths moved in.', '', 'Every third tick. Like magic.', 'I’ll flash back from the wheel.']],
    ['brass bell','It’s tuned to the river.',[
       'A perfect B flat. Listen!', 'No more burnt buns.', 'The bees answer it.', 'I ring it at sundown.', '', 'Our first intermission bell!']],
    ['tide clock','It runs a minute fast for tea.',[
       'One more minute to sing.', 'Just in time for the rolls.', 'I water on the hour now.', 'It’s nearly yesterday!', '', 'I’ll time the film by it.']],
    ['biplane','Painted it the color of jam.',[
       'It lands on my piano.', 'I’ll try a wing-shaped bun.', 'A dragonfly fell for it.', 'Both wings catch the sun.', 'I timed a lap. Four seconds!', '']],
    ['ferry print','I saved the very last frame.',[
       'I can still hear the horn.', 'Look! One of my ducks!', 'I see my garden in the water.', 'You caught the last light.', 'The ferry made it after all.', '']],
    ['moon print','Which moon was the real one?',[
       'I wrote a song for each.', 'That’s a very round bun.', 'My flowers opened twice.', 'Two moons. I owe you a sun.', 'Twice the tide tonight!', '']]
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
    if(prev>=0&&p.marks[last].prev!==prev)return question+' Shall we change our plan?';
    if(p.marks[i*2]&&p.marks[i*2+1])return v.memory+' We’ve tried both ideas. Pick one to do again, or flip through your replies to change the pier.';
    return v.memory+' I’ve been thinking about the other idea. Want to try it? Your first reply stays in the album.'
 }
 function reply(p,k){
    const mark=p.marks[k],variant=choice(k);
    if(k===11)return mark.film===2?'You sent the moon up. It stayed on the screen while a real one rose behind it. We couldn’t tell which was which.':
        'You brought the ferry home. A real boat blew its horn as the credits rolled. I thought you had arranged it.';
    return variant.reply
 }
 // The item on the cart and what its owner says both follow the
 // particular reply used for the favor, even after a pier is restored.
 const carts=[
   ['piano','The first song is for the 12:12 crowd.','Skip wants the timetable in B flat.','I wrote a waltz for the ticket machine.'],
   ['piano','I kept the front seat for the piano.','Hear that? The bus horn is in tune.','I learned the bridge on the bridge.'],
   ['flour cart','Fresh flour. Two bags left after the ducks.','The mill wheel works the night shift now.','You get the first loaf. Mind the steam.'],
   ['bread cart','The rolls made it off the boat in one piece.','That striped awning keeps the rain off.','One for you and one for the crossing.'],
   ['moonflowers','They bloom as the night crew clocks out.','A moth has moved into the first pot.','Take a cutting for your windowsill.'],
   ['glass roses','Your window taught me to grow glass.','Turn the pot. A rose falls on the pavement.','They love sunlight. Go easy on the water.'],
   ['sun lamps','I bottled enough daylight for the whole block.','One for the path and one for your desk.','The bees still get a good night’s sleep.'],
   ['beacons','Three little lighthouses, all on one cart.','Wick flashes back if I line them up.','I’ve lost fewer umbrellas since I made these.'],
   ['bells','I cast these from the last of your brass.','The swallows know every note.','One for the desk. One for the door.'],
   ['clocks','All three clocks keep time with the tide.','Two turns for the minute hand. One for luck.','Plenty of time for tea before the show.'],
   ['model planes','I made a tiny version of your air show.','It does a loop for every turn of the wheel.','You can be the pilot this time.'],
   ['projector','I brought the film you picked at the pier.','One more showing before the sun comes up.','That seat in the front is still yours.']
 ];
 const address=n=>Sky.rules.spots[n].name;
 function counter(p,k,n=0){
    const a=p.marks[k]?.shop;
    if(!n&&a?.prev>=0)return a.prev===a.n?'Same corner at '+address(a.n)+'! I knew the way.':'I packed up at '+address(a.prev)+'. Now we’re here at '+address(a.n)+'!';
    if(n===3&&a)return 'Next city, save me a corner like '+address(a.n)+'.';
    return carts[k][Math.min(3,1+n)]
 }
 function recall(p,k,club=false){
    const shop=p.marks[k]?.shop;
    if(shop&&p.tours>shop.city)return 'I still remember our corner at '+address(shop.n)+'.';
    if(shop&&p.invite===k&&shop.city===p.tours)return counter(p,k);
    if(p.tours>p.marks[k].city)return [
       'New city. Still catching that 12:12 train.',
       'I looked for your bus the day we moved in.',
       'I saved the millstone from our old street.',
       'Same boat. New skyline. Want a roll?',
       'I brought cuttings from your first garden.',
       'Your stained glass came with us.',
       'The sun we saved lit our first night here.',
       'Same three flashes, even in a new city.',
       'Guess which bell we packed first?',
       'I set every clock here by your tide clock.',
       'You can see both cities from up there.',
       'Guess which film opened the new cinema?'
    ][k];
    return club?choice(k).club:choice(k).memory
 }
 function line(p,id,club=false){
    if(!p)return '';
    const active=p.active,i=forHost(id);
    if(active>=0&&i===owner(active))return active&1?['Can we take the bus after this song?','I kept the rolls warm for our boat.','Did you get the glass to line up?','Mind the three balloons.','That clock needs three good turns.','You get to pick the ending.'][i]:
       ['We’ll need a station by the water.','I’ll bring the flour if you start the wheel.','I left six seeds at the glasshouse.','I left the switch to the core for you.','Mind the sparks at the forge!','You’re flying the first pass.'][i];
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
