'use strict';
// Build the static site from the offline bundle, its 16:9 cover and the field guide.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..','dist');
const dir=path.resolve(process.argv[2]||path.join(root,'site'));
const game=fs.readFileSync(path.join(root,'Effective-Brick.html'),'utf8');
const cover=fs.readFileSync(path.join(root,'Effective-Brick-Thumbnail.jpg'));
const origin='https://effective-brick.modestglove128.chatgpt.site/';
const alt='Scout and Finch at the lighthouse beneath the flying brick, three district cards and the sunset over Meridian Bay.';
const copy=game.match(/<meta name="description" content="([^"]+)">/)[1];
const title="Effective Brick — Build a city. Walk its streets.";
if(!game.includes('<title>')||cover.length<1000||cover.readUInt16BE(0)!==0xffd8)throw Error('Rebuild the game and the cover before publishing.');
const meta=[
  '<link rel="canonical" href="'+origin+'">',
  ...Object.entries({
   'og:type':'website','og:site_name':'Effective Brick','og:title':title,'og:description':copy,'og:url':origin,
   'og:image':origin+'meridian-bay.jpg','og:image:width':'1600','og:image:height':'900','og:image:type':'image/jpeg','og:image:alt':alt,
   'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':copy,
   'twitter:image':origin+'meridian-bay.jpg','twitter:image:alt':alt
  }).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+v+'">')
].join('\n');
const single=fs.readFileSync(path.join(root,'..','assets','audio','the-1212.mp3'));
const embedded='data:audio/mpeg;base64,'+single.toString('base64');
if(!game.includes(embedded))throw Error('Rebuild the offline game with the current Club 88 record.');
// Preserve the single-file build. All hosted sounds retain their original
// bytes and are only requested when the corresponding mixer channel is heard.
const assets=path.join(root,'..','assets','audio');
const bank=JSON.parse(fs.readFileSync(path.join(assets,'bank.json'),'utf8'));
const files=Object.keys(bank.loops).concat('foley');
const field=new Map(files.map(k=>[k,fs.readFileSync(path.join(assets,k+'.mp3'))]));
const inline=JSON.stringify({...bank,data:Object.fromEntries(files.map(k=>[k,field.get(k).toString('base64')]))});
const urls=Object.fromEntries(files.map(k=>[k,'sounds/'+k+'.mp3']));
if(!game.includes(inline))throw Error('Rebuild the offline game with the current sound bank.');
const page=game.replace(embedded,'the-1212.mp3').replace(inline,()=>JSON.stringify({...bank,urls})).replace('<title>',()=>meta+'\n<title>');
fs.mkdirSync(dir,{recursive:true});
fs.mkdirSync(path.join(dir,'sounds'),{recursive:true});
for(const k of files)fs.writeFileSync(path.join(dir,urls[k]),field.get(k));
fs.writeFileSync(path.join(dir,'index.html'),page);
fs.writeFileSync(path.join(dir,'meridian-bay.jpg'),cover);
fs.writeFileSync(path.join(dir,'the-1212.mp3'),single);
const guide=path.join(root,'Effective-Brick-Field-Guide.pdf');
if(fs.existsSync(guide))fs.copyFileSync(guide,path.join(dir,'field-guide.pdf'));
console.log('Static game',Buffer.byteLength(page),'bytes. Social cover',cover.length,'bytes.');
