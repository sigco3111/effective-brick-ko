'use strict';
// Original cartridge cover. The artwork is redrawn for each aspect ratio.
const E=require('./env.cjs'),{fs,path}=E;
const art=require('./keyart.cjs');
function poster(width,height){
   const {c,img}=E.init(width,height);art.vertical(c,width,height);return img
}
const sizes={portrait:['Portrait',1080,1920],feed:['Portrait-4x5',1440,1800],three:['Portrait-3x4',1440,1920]};
function render(){
   const proof=process.argv.includes('--proof'),publish=process.argv.includes('--publish');
   const requested=process.argv.slice(2).filter(k=>k in sizes);
   for(const key of requested.length?requested:Object.keys(sizes)){
      const [name,w,h]=sizes[key],width=proof?648:w,height=Math.round(h*width/w);
      const img=poster(width,height);
      const filename=path.join(E.root,publish?'dist':'test','Effective-Brick-'+name+(proof?'-proof':'')+'.png');
      fs.writeFileSync(filename,img.toBuffer('image/png'));
      console.log(filename,width+'x'+height,fs.statSync(filename).size);
      global.gc?.()
   }
}
if(require.main===module)render();
module.exports={poster};
