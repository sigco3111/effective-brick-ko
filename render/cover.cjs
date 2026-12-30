'use strict';
// Opening shot, thumbnail and high-resolution banner share the harbor scene.
const E=require('./env.cjs'),art=require('./keyart.cjs');
function cover(w,h){
   return {draw:(c,t,still)=>art.wide(c,w,h,t,still)}
}
if(require.main===module){
   const name=process.argv[2]||'cover',w=1600,h=900;
   const {c,img}=E.init(w,h);
   cover(w,h).draw(c,1.14,true);
   E.png(img,name);
   if(process.argv.includes('--publish')){
      const dir=E.path.join(E.root,'dist');E.fs.mkdirSync(dir,{recursive:true});
      E.fs.writeFileSync(E.path.join(dir,'Effective-Brick-Thumbnail.jpg'),img.toBuffer('image/jpeg',97));
      const banner=E.init(1920,1080);art.wide(banner.c,1920,1080);
      E.fs.writeFileSync(E.path.join(dir,'Effective-Brick-Banner.png'),banner.img.toBuffer('image/png'))
   }
}
module.exports={cover};
