'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const code=files=>files.map(id=>'\n// '+id+'\n'+read('src/'+id+'.js')).join('\n');
const faces={BrickLocal:'BrickLocal',BrickExpress:'BrickExpress',BrickTerminal:'BrickTerminal',Galmuri9:'Galmuri9',Galmuri11:'Galmuri11'};
const fonts=Object.entries(faces).map(([family,name])=>{
   const b=fs.readFileSync(path.join(__dirname,'fonts',name+'.ttf')).toString('base64');
   return '@font-face{font-family:'+family+';src:url(data:font/ttf;base64,'+b+') format("truetype");font-weight:400;font-display:swap}'
}).join('\n');
const license=['InstrumentSans','Outfit','Galmuri'].map(f=>read('fonts/'+f+'-OFL.txt')).join('\n');
// Let the game's own pixel grid paint the loading mark and favicon.
// This step needs only Node, even for an offline source build.
function makeBadge(){
   const vm=require('node:vm'),z=require('node:zlib');
   const Sky={canvas(width,height){
      const a={width,height,data:null};
      a.getContext=()=>({createImageData:()=>({data:new Uint8ClampedArray(width*height*4)}),putImageData:v=>a.data=v.data});
      return a
   }};
   vm.runInNewContext(code(['pixel','badge']),{Sky});
   const cell=Sky.badge.icon(),letters=Sky.badge.title();
   const u=n=>{const a=Buffer.alloc(4);a.writeUInt32BE(n>>>0,0);return a};
   const chunk=(tag,value=Buffer.alloc(0))=>{
      const b=Buffer.concat([Buffer.from(tag),value]);
      let sum=-1;
      for(const n of b){
         sum^=n;
         for(let j=0;j<8;j++)sum=(sum>>>1)^((sum&1)?0xedb88320:0)
      }
      return Buffer.concat([u(value.length),b,u(~sum)])
   };
   function png(w,h,list){
      const pixels=Buffer.alloc((w*4+1)*h);
      for(const [x0,a]of list)for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
         const from=(y*a.width+x)*4;
         if(a.data[from+3])pixels.set(a.data.subarray(from,from+4),y*(4*w+1)+1+(x+x0)*4)
      }
      const data=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
         chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),
         chunk('IDAT',z.deflateSync(pixels,{level:9})),chunk('IEND')]);
      return 'data:image/png;base64,'+data.toString('base64')
   }
   return {logo:png(237,66,[[0,cell],[56,letters]]),icon:png(64,64,[[2,cell]])}
}
const badges=makeBadge();
const bank=JSON.parse(read('assets/audio/bank.json'));
bank.data=Object.fromEntries([...Object.keys(bank.loops),'foley'].map(k=>[k,fs.readFileSync(path.join(__dirname,'assets/audio',k+'.mp3')).toString('base64')]));
const html=read('src/shell.html')
  .replace('__ICON__',()=> badges.icon)
  .replace('<!-- BRICK -->',()=>'<img width="237" height="66" alt="Effective Brick" src="'+badges.logo+'">')
  .replace('/* TYPE */',()=>fonts)
  .replace('/* CITY */',()=>code(['rules','mesh','raster','models','abbey','belfry','atelier','districts','world','coach','bicycle','suburbs','utopia','hedge','parklife','traffic','rail','carriage','harbor','network','arcades','emblems','marvels','gondola','airways','boatyard','signal','bay','picture','quay','opening','scene','streetlife','footpaths','halls','maquette','rooms','dot-model','cinema','dots','street','pencil','surveyor','lanterns','regatta']))
  .replace('/* BACKGROUND */',()=>code(['worker']))
  .replace('/* PLAY */',()=>code(['dot-gl','sunroom','optics','gl','performance','brand','pixel','sprites','posters','enamel','badge','coast','puppets','sleeve','boardwalk','paintbox','ink','print','layout','planner','title','keepsake','panels','charter','chamber','atlas','zoning','commute','bureau','council','dispatch','gazette','chronicle','activities','options','journal','reading','night','lens','darkroom','game','flight','follow','roam','chimes','places','drive','helm','garage','stroll','wayfinder','walk-hud','trail','meet','visitors','vault','concourse','jobs','finch','adviser','frequency','receiver','radio','turntable','jukebox','duet','club','shores','postbag','letters','souvenirs','mailbox','musicbox','pressing','timbre','music','soundscape','audio','player']))
  .replace('/* SOUND BANK */null',()=>JSON.stringify(bank))
  .replace("/* CLUB SINGLE */'the-1212.mp3'",()=>"'data:audio/mpeg;base64,"+fs.readFileSync(path.join(__dirname,'assets/audio/the-1212.mp3')).toString('base64')+"'")
  .replace('<!-- FONTS -->',()=>'<!--\n'+license+'\n-->');
const target=path.resolve(process.argv[2]||path.join(__dirname,'dist','Effective-Brick.html'));
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,html,'utf8');console.log('Built',target,Buffer.byteLength(html),'bytes');
