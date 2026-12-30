'use strict';
// Export the exact in-game paths. SVGs are outlined and need no external fonts.
const E=require('./env.cjs'),{Sky:S,fs,path}=E,B=S.brand;
function identity(dest=path.join(E.root,'dist')){
  const put=(name,data)=>{fs.writeFileSync(path.join(dest,'Effective-Brick-'+name),data)};
  fs.mkdirSync(dest,{recursive:true});
  put('Logo.svg',B.svg('wide',3)+'\n');
  put('Stacked.svg',B.svg('stack',5)+'\n');
  put('Short.svg',B.svg('short',5)+'\n');
  put('Mark.svg',B.svg('icon',2)+'\n');
  // Export the same pixel art used by the boot screen and title. Keep
  // the older outlined marks alongside the transparent cartridge artwork.
  for(const [name,w,h] of [['Pixel-Logo',237,66],['Pixel-Icon',64,64]]){
     const {img,c}=E.init(w*12,h*12);
     if(w===237)S.badge.logotype(c,0,0,w*12);
     else S.pixel.image(c,S.badge.icon(),24,0,720,768);
     put(name+'.png',img.toBuffer('image/png'))
  }
  for(const [name,kind,w,h,margin] of [['Logo','wide',2240,512,62],['Icon','icon',1024,1024,109],['Wordmark','stack',1600,638,104]]){
     const {img,c}=E.init(w,h);
     const a=B.variants[kind],scale=Math.min((w-margin*2)/a.w,(h-margin*2)/a.h);
     if(kind!=='wide'){
        c.fillStyle=B.ink;c.fillRect(0,0,w,h)
     }
     B.paint(c,a,(w-a.w*scale)/2,(h-a.h*scale)/2,scale);
     put(name+'.png',img.toBuffer('image/png'))
  }
}
if(require.main===module)identity();
module.exports=identity;

