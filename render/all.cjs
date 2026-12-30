'use strict';
// Rebuild the entire video. Each shot uses a fresh process to bound memory use.
const {execFileSync}=require('node:child_process'),path=require('node:path');
if(process.argv.includes('--full'))process.env.EFFECTIVE_BRICK_CUT='full';
const {spans,full}=require('./cut.cjs');
const {ffmpeg}=require('./film.cjs');
const env={...process.env,FFMPEG:ffmpeg()};
execFileSync(env.FFMPEG,['-version'],{windowsHide:true,stdio:'ignore'});
if(full)require('./walkthrough.cjs').verify();
const scenes=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
for(const name of scenes)if(!Object.hasOwn(spans,name))throw Error('Unknown scene '+name);
for(const k of Object.keys(spans)){
    if(scenes.length&&!scenes.includes(k))continue;
    execFileSync(process.execPath,['--expose-gc',path.join(__dirname,'film.cjs'),k],{env,windowsHide:true,stdio:'inherit'})
}
if(!scenes.length)execFileSync(process.execPath,[path.join(__dirname,'mix.cjs')],{env,windowsHide:true,stdio:'inherit'});

