'use strict';
// Check the actual, distributable game. Fixtures are synthetic 2.1 games,
// including one completed run with an edit after the final deadline.
const check=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=(name,encoding='utf8')=>fs.readFileSync(path.join(root,name),encoding);
const html=read('dist/Effective-Brick.html');
const version=JSON.parse(read('package.json')).version;
check.ok(html.includes('<meta name="version" content="'+version+'">'));
check.ok(html.includes("key='cityshift.meridian.v1'"));
check.doesNotMatch(html,/\b(?:href|src)\s*=\s*["'](?:https?:)?\/\//i);
check.doesNotMatch(html,/<!-- (?:BRICK|FONTS) -->|\/\* (?:TYPE|CITY|BACKGROUND|PLAY|SOUND BANK) \*\/|__ICON__/);
check.equal((html.match(/data:font\/ttf;base64,/g)||[]).length,3);
for(const face of ['BrickExpress','BrickLocal','BrickTerminal']){
 check.ok(html.includes('font-family:'+face+';src:url(data:font/ttf;base64,'+read('fonts/'+face+'.ttf','base64')),face)
}
check.ok(html.includes('<link rel="icon" href="data:image/png;base64,iVBOR'));
check.ok(html.includes('alt="Effective Brick" src="data:image/png;base64,iVBOR'));
const clips=JSON.parse(read('assets/audio/bank.json'));
for(const id of Object.keys(clips.loops).concat('foley')){
 const bytes=read('assets/audio/'+id+'.mp3','base64');
 check.ok(html.includes('"'+id+'":"'+bytes+'"'),id+' audio mismatch')
}
check.ok(html.includes("'data:audio/mpeg;base64,"+read('assets/audio/the-1212.mp3','base64')+"'"));
check.ok(!html.includes('/* CLUB SINGLE */'));
const blocks=Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),r=>r[1]);
check.equal(blocks.length,3);
const [engine,worker,play]=blocks;
new vm.Script(engine+'\n'+worker);
new vm.Script(play);
const page={},modules=fs.readdirSync(path.join(root,'src')).filter(f=>f.endsWith('.js'));
const all=blocks.join('\n');
for(const file of modules){
 const id=file.replace(/\.js$/,'');
 check.equal(all.split('\n// '+id+'\n').length-1,1,id)
}
vm.runInNewContext(engine+'\n'+play.slice(0,play.indexOf('\n// player\n')),page);
const {game:G,rules:R}=page.Sky;
const standard=[['build',18],['swap'],['build',13],['build',14],['pick',8],['build',9]];
const expert=standard.concat([['swap'],['build',8],['pass'],['build',7]]);
const discovery=[['build',18],['build',13],['swap']];
const done=[['build',18],['build',13],['pass'],['build',14],['swap'],['build',8],['pick',8],['swap'],['build',9],['pass'],['build',7],['build',6],['pick',0],['swap'],['build',11],['build',10],['build',2],['build',3]];
const free={slots:[-1,3,4,1,-1,-1,7,1,9,4,8,2,12,5,0,-1,11,10,6,-1,-1,-1,13,-1,-1,-1,-1,-1,-1,-1],deck:[5,6,9,8,7,0],rand:312143676,last:3,lastSite:1};
const clean=a=>JSON.parse(JSON.stringify(a));
for(const [mode,history,expected] of [
 [0,standard,[12,26,3,5,1]],[1,expert,[15,44,1,2,1]],
 [2,discovery,[22,42,9,0,1]],[0,done,[25,106,5,3,3]]
]){
 const run={seed:13991,mode,history,...(history===done?{free}:{})};
 const record={format:2,wins:2,best:145,manual:history!==done,site:11,mute:true,still:true,run};
 const g=G.make(clean(record)),s=g.s;
 check.deepEqual([s.budget,s.progress,s.deck[0],s.days,s.stage],expected);
 if(record.manual)check.equal(g.site,11);
 const after=clean(G.encode(g));
 check.deepEqual(after.run,record.run);
 for(const k of ['wins','best','mute','still'])check.equal(after[k],record[k]);
 check.deepEqual(clean(G.make(after).s),clean(s))
}
const hashes=['#title','#letters','#menu','#club','#jukebox','#lasttrain','#duet','#quiz','#rides','#radio','#finch','#jobs','#works','#team','#cinema','#wick','#scooter','#boat','#plane','#bus','#bike','#car','#photo','#field','#abbey','#lanterns','#maze','#passes','#tour','#flight','#pilot','#charter','#night','#map','#visit/'];
for(const hash of hashes)check.ok(play.includes("'"+hash+"'"),hash);
check.equal(R.showcase().win.progress,106);
console.log(version,modules.length,'modules, 3 faces, 10 audio files, '+hashes.length+' direct links and 4 legacy cities verified in the assembled HTML.');
