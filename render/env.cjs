'use strict';
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
for(let [alias,f] of Object.entries({BrickLocal:'BrickLocal',BrickExpress:'BrickExpress',BrickTerminal:'BrickTerminal',OutfitB:'Outfit-Bold',Instrument:'InstrumentSans-Regular',InstrumentB:'InstrumentSans-Bold',Sprint:'InstrumentSans-BoldItalic',Galmuri9:'Galmuri9',Galmuri11:'Galmuri11'}))
 GlobalFonts.registerFromPath(path.join(root,'fonts',f+'.ttf'),alias);
for(let f of ['rules','mesh','raster','models','abbey','belfry','atelier','districts','world','coach','bicycle','suburbs','utopia','hedge','parklife','traffic','rail','carriage','harbor','network','arcades','emblems','marvels','gondola','airways','boatyard','signal','bay','picture','quay','opening','scene','streetlife','footpaths','halls','maquette','rooms','dot-model','cinema','dots','street','pencil','lanterns','regatta','dot-gl','sunroom','optics','gl','performance','brand','pixel','sprites','posters','enamel','badge','coast','puppets','sleeve','boardwalk','paintbox','ink','print','layout','planner','title','keepsake','panels','charter','chamber','atlas','zoning','commute','bureau','council','dispatch','gazette','chronicle','activities','options','journal','reading','night','lens','darkroom','game','flight','follow','roam','chimes','places','drive','helm','garage','surveyor','stroll','wayfinder','walk-hud','trail','meet','visitors','vault','concourse','jobs','finch','adviser','frequency','receiver','radio','turntable','jukebox','duet','club','shores','postbag','letters','souvenirs','mailbox','musicbox','pressing','timbre','music','soundscape','audio'])require(path.join(root,'src',f+'.js'));
globalThis.Sky.canvas=createCanvas;
function init(w,h){
 const img=createCanvas(w,h),c=img.getContext('2d');
 c.lineJoin=c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 return {img,c}
}
function png(img,name){if(process.env.EFFECTIVE_BRICK_TEST_NO_PNG)return;fs.mkdirSync(path.join(root,'test'),{recursive:true});fs.writeFileSync(path.join(root,'test',name+'.png'),img.toBuffer('image/png'))}
module.exports={init,png,fs,path,root,createCanvas,Sky:globalThis.Sky};
