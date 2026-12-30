'use strict';
// The master has seekable chapters. Both cuts already have visible captions.
// The separate SRT is an optional text equivalent for players and editors.
const {root,fs,path}=require('./env.cjs');
const {captions,chapters,duration,closing,intro}=require('./walkthrough.cjs');
function stamp(t){
 const ms=Math.round(1000*t);
 return '00:'+String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+','+String(ms%1000).padStart(3,'0')
}
function create(dir){
 const file=path.join(dir,'chapters.txt');
 const metadata=chapters.map(([start,name],i)=>{
    const end=chapters[i+1]?.[0]??duration;
    return '[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(start*1000)+'\nEND='+Math.round(end*1000)+'\nTITLE='+name+'\n'
 }).join('');
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,';FFMETADATA1\n'+metadata);
 const cues=[[0,intro,'Effective Brick. Build a city. Walk its streets.']];
 captions.forEach(([from,j,name,desc,...keys],i)=>{
    const end=captions[i+1]?.[0]??closing;
    let label=keys[0]==='piano'?'1  3  5  6  8  5  3  1':keys.join('  ');
    cues.push([from,end,desc+(label?'\n['+label+']':'')])
 });
 cues.push([closing,178,'Effective Brick. Build a city. Walk its streets.']);
 const srt=cues.map(([a,b,text],i)=>(i+1)+'\n'+stamp(a)+' --> '+stamp(b)+'\n'+text+'\n').join('\n');
 const out=path.join(root,'dist');
 fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'Effective-Brick-Captions.en.srt'),srt);
 return file
}
if(require.main===module)create(path.join(root,'film-walkthrough'));
module.exports={create,chapters};

