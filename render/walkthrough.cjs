'use strict';
// Two complete campaigns with their own independent saves. The same controls,
// rules, street simulation and movement code are used in the shipped game.
const E=require('./env.cjs'),S=E.Sky;
const quick=require('./sequence.cjs'),{fps,at}=quick;
const intro=2.72,duration=180,submit=178,closing=175;
const chapterNames=[
 'A city in ten cards','Coffee with Penn','Building a medieval keep',
 'Trading time for cash','The last twelve points','Free construction',
 'Flying the Crimson Tern','Tick and the abbey clock','A new pier and Club 88',
 'A delivery with Finch','The Meridian Charter','An archive and a port',
 'A deal with Ochre Works','A cable car across three blocks','Power and research',
 'The price of an orchard','A public library','Racing the neighbors',
 'A second sun','City history','The Solar Crown'
];
const marks=[['opening',0],['onFoot',14.43],['deal',22.37],['ascend',35.47],['air',46.73],['abbey',54.24],
 ['prater',66.1],['finch',72.9],['charter',79],['port',92.63],['transit',100],['energy',111.16],['services',125.74],
 ['race',136.16],['project',147.9],['replay',153.67],['crown',166.53],['credits',closing],['hold',submit]];
const spans=Object.fromEntries(marks.map(([name,start],j)=>[name,[start,marks[j+1]?.[1]??duration]]));
// The action strip remains below the game canvas so no control is obscured.
const captions=[
  [intro,1,'BUILD','Swipe right to put Finance Row on the waterfront.','Right'],
  [6.7,2,'MEET PENN','Our new bell ringer has a very specific coffee budget.','G','E'],
  [10.25,2,'WALK','Look up. That skybridge was on the card.','W','Drag'],
  [14.43,3,'CONNECT','Build a keep beside the offices for a cross-era bonus.','Right'],
  [17.6,3,'GREAT HALL','Step inside Castle Ward and light the hearth.','R','Enter','E'],
  [22.37,4,'METRO','Metro Hub cuts a day off each later build.','Right'],
  [25.72,4,'SWAP','Swap in Helio. Swipe left to pass and collect $8M.','S','Left'],
  [29.5,4,'RESEARCH','The lab takes one day to build and gives three back.','Right'],
  [32.73,5,'ASCEND','Twelve points short. The windmill should do it.','Right'],
  [36.11,5,'UTOPIA','Five builds to utopia. Pick a neighbour to visit their street.'],
  [39.18,6,'FREE BUILD','Pick any of the ten districts. Construction is free.','B'],
  [42.86,6,'FREE BUILD','Let’s add solar, a park and an airport.'],
  [46.73,7,'RIDES','Pick a floatplane from the six rides on the radio.','L','3'],
  [49.23,7,'CRIMSON TERN','Fly over the city. Hold A to bank left.','W','A'],
  [52.42,7,'BLUE HOUR','Watch the windows light up below us.','T'],
  [54.24,8,'LETTERS','Tick keeps losing time. He’s written to us for help.','V','B','5'],
  [59.15,8,'TIDEGLASS','We could build a foundry. Let’s wind the abbey clock.','E','E','E'],
  [63.81,8,'REPLY','Three turns. Tick builds a clock on the pier for everyone.'],
  [66.1,9,'BAYFRONT','This clock will still be here in our next city.'],
  [69.16,9,'CLUB 88','Even at the club, Tick remembers what we did.','G','2'],
  [72.9,10,'FINCH','Ask Finch to split a delivery.','F'],
  [75.55,10,'TEAM UP','Three parcels. Finch takes one across the bay.','Z'],
  [77.05,10,'SCOOTER','Leaving saves the route.','W'],
  [79,11,'CHARTER','Race two rival mayors to utopia in sixteen rounds.','J'],
  [83.13,11,'CHARTER','Track one of three projects. Let’s build a second sun.','V'],
  [87.37,12,'SURVEY','Scout C2 for free. An archive means extra research.'],
  [90.25,12,'BUILD','First, a mill at D4. The waterfront earns $2M per round.'],
  [93.69,13,'PORT ORDERS','Ship engine parts to Ochre for another $2M per round.'],
  [96.7,13,'PORT ORDERS','Ochre gains four mandate. We get a working pier.'],
  [100,14,'TRANSIT','Connect three stops from C3 to D4.','Z'],
  [103.91,14,'JADE LINE','The cable cars take pressure off the roads.'],
  [107.52,14,'JADE LINE','We can ride the route we just drew.'],
  [111.16,15,'ENERGY','Put Helio on the archive we found at C2.'],
  [114.98,15,'ENERGY','Microgrids boost both the mill and the solar plant.'],
  [118.16,15,'LABS','Build a lab beside Helio for extra power and ideas.'],
  [121.07,16,'VOTE','Sell the orchard to fund a study of the orchard.'],
  [124.29,16,'SURVEY','Deep survey opens the whole map to our scouts.'],
  [127.33,17,'LIBRARY','A library turns two power into ideas from nearby blocks.'],
  [130.81,17,'TRANSIT','Add a station on Sun Ridge to catch more commuters.'],
  [133.82,17,'STAR LENS','Thirteen ideas buy the last piece of our second sun.'],
  [136.81,18,'EXPAND','Open Finance Row, then a mill in the orchard.'],
  [140.27,18,'EXPAND','Ochre is heading for C1. We can get there first.'],
  [143.98,18,'EXPAND','One last park brings us to eight districts.'],
  [147.9,19,'UTOPIA','Every requirement met. Found the Solar Crown.','V'],
  [151.09,19,'UTOPIA','Round ten. Six rounds to spare.'],
  [153.67,20,'HISTORY','Replay the city from its first round at double speed.','I'],
  [158.43,20,'HISTORY','Each point on the graph takes us back to that round.'],
  [162.37,20,'HISTORY','Save the day’s front page with a picture of the city.'],
  [166.53,21,'SOLAR CROWN','Fly up to the second sun above Meridian Bay.'],
  [171.12,21,'SOLAR CROWN','The vote is over. The city is yours to explore.']
];
// Seek points follow the first frame of each numbered chapter. Include
// the opening title in chapter one and the end card in the last chapter.
const chapters=chapterNames.map((s,i)=>[i?captions.find(c=>c[1]===i+1)[0]:0,s]);
const input=[
 [5.06,'build',1.16],
 [6.69,'meetDots'],[8.62,'waveDot'],[10.25,'walkDot'],[12.77,'look',1.86,.556,.992],[12.84,'+w'],[14.03,'-w'],
 [14.42,'closeWalk'],[16.49,'build',.96],[17.6,'roam'],[18.97,'venue'],[20.55,'interact'],[22.05,'venue'],
 [22.35,'closeWalk'],[24.4,'build',1.05],[26.42,'swap'],[28.9,'pass',1.03],[31.5,'build',1.21],[35.45,'build',1.39],
 [39.18,'continue'],[40.17,'bookMore'],[41.62,'pickCard7'],[42.95,'build',.64],[44.23,'build',.59],[45.63,'build',.66],
 [46.72,'radio'],[47.98,'air.ride.2'],[49.19,'air.go'],[49.48,'+w'],[50.77,'+a'],[51.55,'-a'],[51.72,'daylight'],[52.55,'daylight'],[53.93,'-w'],
 [54.04,'closeWalk'],[54.25,'letters'],[55.17,'letters.list'],[56.22,'letters.read.4'],[59.15,'letters.go.9'],
 [60.56,'interact'],[61.55,'interact'],[62.45,'interact'],[66.1,'letters.visit'],
 [68.55,'closeWalk'],[68.78,'menu'],[69.16,'club'],[70.61,'room.mood.1'],[71.76,'room.finch'],
 [73.89,'air.reply.1'],[75.55,'air.reply.0'],[76.38,'duty.action'],[76.63,'+w'],[78.43,'-w'],[78.53,'closeWalk'],
 [78.99,'charter'],[81.93,'cc.start.0'],
 [83.14,'cc.goals'],[84.25,'cc.tab.1'],[86.41,'cc.pin'],
 [87.37,'cc.lot.7'],[88.46,'cc.scan'],[90.28,'cc.lot.18'],[91.43,'cc.build'],
 [92.63,'cc.neighbors'],[93.9,'cc.shipping'],[95.64,'cc.ship.0'],[96.61,'cc.quay.0'],[99.55,'closeWalk'],
 [100.01,'cc.routes'],[101.19,'cc.lot.12'],[101.94,'cc.lot.17'],[102.78,'cc.lot.18'],[104.14,'cc.commit'],[105.38,'cc.board'],[110.85,'closeWalk'],
 [111.16,'cc.routesDone'],[111.93,'cc.lot.7'],[112.85,'cc.card.7'],[113.97,'cc.build'],
 [115.11,'cc.tech'],[116.62,'cc.do.study.3'],[117.65,'back'],[118.15,'cc.lot.6'],[118.93,'cc.scan'],[120.24,'cc.build'],[122.54,'cc.do.event.1'],
 [123.71,'cc.tech'],[124.68,'cc.do.study.4'],[125.37,'back'],[125.74,'cc.lot.7'],[126.31,'cc.retro'],[127.23,'cc.tab.2'],[128.88,'cc.install'],
 [130.16,'cc.lot.13'],[130.83,'cc.scan'],[131.46,'cc.card.4'],[132.36,'cc.build'],[133.6,'cc.tech'],[134.87,'cc.do.study.5'],[135.71,'back'],
 [136.17,'cc.lot.11'],[136.62,'cc.card.6'],[137.44,'cc.build'],[138.34,'cc.lot.8'],[138.92,'cc.scan'],[139.73,'cc.build'],[141.16,'cc.do.event.0'],
 [141.89,'cc.lot.2'],[142.61,'cc.scan'],[143.41,'cc.build'],[144.42,'cc.lot.19'],[145.22,'cc.scan'],[146.36,'cc.build'],
 [147.89,'cc.goals'],[150.36,'cc.do.found.1'],[153.66,'cc.history'],[154.57,'cc.pace'],[155.41,'cc.watch'],[165.73,'cc.close'],[166.52,'cc.vista']
];
const actions=input.map(([sec,id,len=0,yaw,pitch])=>({f:at(sec),start:at(sec-len),id,len,yaw,pitch}));
function run(w,h,c,opts={}){return quick.run(w,h,c,{...opts,actions})}
function verify(w=1920,h=976,opts={}){
 const assert=require('node:assert/strict'),{c}=E.init(w,h);
 const {draw,g,notes,finished}=run(w,h,c,opts);
 let cursor=0;
 for(const [a,b] of Object.values(spans)){assert.equal(at(a),cursor);cursor=at(b)}
 assert.equal(cursor,at(duration));
 assert.ok(submit<180&&submit>closing+2.5);
 for(let i=1;i<actions.length;i++)assert.ok(actions[i].start>actions[i-1].f,'Overlapping '+actions[i].id);
 assert.equal(chapters.length,captions.at(-1)[1]);
 for(const [t,n] of captions)assert.ok(t>=chapters[n-1][0]&&t<(chapters[n]?.[0]??closing));
 let population=0;
 for(let i=0;i<at(duration);i++){
   draw(i);
   if(i===at(6))assert.equal(g.s.budget,24);
   if(i===at(21))assert.equal(g.trip.room.id,3);
   if(i===at(29.8))assert.equal(g.s.budget,30);
   if(i===at(33))assert.equal(g.s.progress,88);
   if(i===at(37)){assert.equal(g.s.last,0);assert.equal(g.s.progress,110);assert.equal(g.page,'victory')}
   if(i===at(51)){assert.equal(g.trip.craft.kind,'plane');population=S.dots.population(g.s)}
   if(i===at(64)){assert.equal(g.trip.room.id,11);assert.ok(g.notebook.secrets&2);assert.equal(g.overlay.k,9)}
   if(i===at(68)){assert.equal(S.letters.near(g),4);assert.equal(S.quay.route(g.s,4),2)}
   if(i===at(69.7)){assert.equal(g.overlay.bubble.speaker.id,11);assert.ok(g.overlay.bubble.line.includes('clock'))}
   if(i===at(71)){assert.equal(g.overlay.kind,'club');assert.equal(g.overlay.me.face,'dance')}
   if(i===at(73.8)){assert.equal(g.overlay.kind,'radio');assert.equal(g.overlay.tab,1)}
   if(i===at(76.93)){assert.equal(g.trip.craft.kind,'scooter');assert.equal(g.shift.job.id,3);assert.ok(g.shift.job.used)}
   if(i===at(78.17)){assert.equal(g.trip.craft.kind,'scooter');assert.ok(g.trip.craft.distance>.6)}
   if(i===at(78.7))assert.equal(g.service.paused.id,3);
   if(i===at(82))assert.ok(g.homeBoard.s.win);
   if(i===at(95.9))assert.equal(g.charter.rivals[0].pier,18);
   if(i===at(106))assert.equal(g.trip.ride.line,0);
   if(i===at(129.9)){assert.equal(g.charter.facility[7],2);assert.deepEqual(S.charter.reach(g.charter,7),[6,7])}
   if(i===at(152))assert.equal(g.charter.goal,1);
   if(i===at(157))assert.ok(g.council.watch.play)
 }
 assert.ok(finished()&&S.charter.free(g.charter)&&g.trip.vista);assert.equal(g.charter.turn,10);
 assert.ok(S.charter.load(S.charter.save(g.charter)));
 console.log('Verified',duration+'s',actions.length,'actions,',notes.length,'sound cues,',population,'Dots, both campaigns won, Star lens and second sun active')
}
if(require.main===module)verify(1920,976,{log:!process.argv.includes('--quiet'),fast:process.argv.includes('--fast')});
module.exports={fps,at,spans,duration,intro,closing,submit,run,captions,chapters,verify};

