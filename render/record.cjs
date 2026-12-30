'use strict';
// Club 88 release artwork. The offline player and the retail MP3 use the
// same stereo pressing. No WAV, artwork or external fonts needed to play.
const E=require('./env.cjs'),{Sky:S,root,path,fs}=E;
const folder=path.join(root,'dist'),prefix=path.join(folder,'Effective-Brick-The-1212');
const record=path.join(root,'assets','audio','the-1212.mp3');
fs.mkdirSync(folder,{recursive:true});
const art=S.sleeve.sleeve();
function jacket(n){
 const {img,c}=E.init(n,n);
 S.pixel.image(c,art,0,0,n,n);
 return img.toBuffer('image/png')
}
fs.writeFileSync(prefix+'.png',jacket(2400));
if(process.argv.includes('--master')){
 const cp=require('node:child_process'),ff=require('./film.cjs').ffmpeg();
 // Supply the 48 kHz stereo master as dist/Effective-Brick-The-1212.wav.
 const cover=path.join(folder,'club-sleeve.png');
 fs.writeFileSync(cover,jacket(960));
 cp.execFileSync(ff,['-n','-loglevel','error','-i',prefix+'.wav','-i',cover,'-map','0:a:0','-map','1:v:0',
   '-c:a','libmp3lame','-q:a','2','-ar','48000','-c:v','copy','-id3v2_version','3',
   '-metadata','title=The 12:12','-metadata','artist=Echo Lamplight','-metadata','album=Effective Brick',
   '-metadata','comment=Club 88, Meridian Bay','-metadata','track=2','-metadata','genre=Jazz-Funk',
   '-metadata:s:v','title=The 12:12','-metadata:s:v','comment=Cover (front)','-disposition:v:0','attached_pic',
   record],{windowsHide:true,stdio:'inherit'})
}
fs.copyFileSync(record,prefix+'.mp3');
console.log('The 12:12. Exported the stereo single and 2400 x 2400 cover.')
