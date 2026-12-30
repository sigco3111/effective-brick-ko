'use strict';
// A fresh process for each case bounds peak use and prevents caches, clocks
// or a mocked browser from influencing another simulation.
const {spawnSync}=require('node:child_process'),path=require('node:path');
const root=path.join(__dirname,'..');
const portable=`
   bundle cadence spec discovery planner stroll keepsake dots rig traffic rail cables gondola wonders brand music turntable duet dock vision-roam
   vision-flight vision-motion ride carriage drive auto-drive interiors props footpaths streetlife-check
   charter govern activities field-mix book halls photos day services studio airways visitors
   commerce chronicle parks guide lanterns follow maquette zoning vault bells atlas pages garage commute surveyor
   residents mail-ui river-post waterline opening-day night-post musicbox
   bay-club bay-air bay-queue bay-motion bay-paths bay-routes bay-watch
`.trim().split(/\s+/);
const hardware='build-frames rise lights-play lights-check optics seasons sunlight river beam'.split(' ');
const flags=process.argv.slice(2);
const full=flags.includes('--native');
if(full&&process.platform!=='win32')throw Error('The optional WGL checks require Windows. Use npm run verify for the portable suite.');
const env={...process.env,EFFECTIVE_BRICK_TEST_NO_PNG:'1',NO_CAPTURE:'1'};
const cases=full?[...portable,...hardware]:portable;
const failures=[];
function run(file,args=[],cfg={}){
   const mark=Date.now();
   const p=spawnSync(process.execPath,['--expose-gc',file,...args],{cwd:root,env:{...env,...cfg},windowsHide:true,encoding:'utf8',maxBuffer:8*1024*1024});
   if(p.status!==0||p.error){
      console.error('FAILED',file,p.error||'',p.stdout,p.stderr);
      failures.push(file)
   }else{
      console.log('PASS',file,Math.round((Date.now()-mark)/100)/10+'s');
      if(flags.includes('--detail'))process.stdout.write(p.stdout)
   }
}
run('build.cjs');
run('render/identity.cjs');
run('test/field-mix.cjs',['--hosted']);
const options={'stroll':full?['--all']:[],'footpaths':['--all'],'streetlife-check':['--all'],'bay-club':['all'],
  'musicbox':full?['all']:[],'night-post':full?['all']:[],'river-post':full?['all']:[],'mail-ui':full?['all']:[],'waterline':full?['all']:[],'opening-day':full?['all']:[],
  'bay-air':full?['--live','--no']:['--no'],'bay-queue':full?['--live']:[],
  'bay-routes':['all','30','--quiet'],'bay-watch':full?['--live','--phone']:['--phone'],
  'bay-motion':full?['--render']:[]};
for(const name of cases)run('test/'+name+'.cjs',options[name]||[],
   name==='book'?{EMPTY:full?'':'1'}:{});
run('render/walkthrough.cjs',['--quiet']);
run('render/sequence.cjs');
run('render/after-hours.cjs');
console.log(cases.length+' test scripts, including '+(full?hardware.length:0)+' WGL-only scripts. Also checked build, identity, both walkthroughs and the six-pier late set.');
if(failures.length){process.exitCode=1;console.error('Failed:',failures.join(', '))}
else console.log('All checks passed.');
