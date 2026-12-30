'use strict';
// Transparent cutout of the posed, full-detail in-game model. Used only
// by the offline cover and its 2.1-second title animation.
const {Sky:S}=require('./env.cjs');
function plate(native,id,t,params={}){
 const actor={
    id,x:0,y:0,z:0,yaw:-.337,turn:.114,seed:8,level:3,scale:1,
    since:t+.086,look:1,wave:.952,tilt:.029,...params
 };
 if(native){
    const w=native.width,h=native.height;
    const cam=S.street.camera(w,h,[0,1.29,3.571],Math.PI,-.075,0,1.432,null,null,{id});
    cam.studio=[actor];
    return native.draw(null,cam,t+1.23)
 }
 const mesh=S.dotModel.raw(actor,t+1.23,3);
 return S.raster.make(S.raster.view(1072,934,3.286,0,.075,[0,1.072,0]),[mesh],{ao:true,shadow:0}).canvas
}
function sticker(c,native,t,still){
 const img=plate(native,6,.612+(still?0:t));
 const left=1264,mid=681,scale=769;
 c.save();c.translate(left,mid);c.rotate(-.059);
 const w=img.width/img.height*scale;
 c.shadowColor='rgba(2,11,30,.81)';c.shadowOffsetX=1;c.shadowOffsetY=12;c.shadowBlur=24;
 c.drawImage(img,-w/2,-scale/2,w,scale);
 c.restore()
}
module.exports={sticker,plate};
