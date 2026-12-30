'use strict';
// Scenery behind the vehicle carousel. These are little 2D sets, each
// painted once. The player gets a full, unobscured view of the real vehicle.
Sky.paintbox=(()=>{
 const X=Sky.pixel,Z=Sky.enamel;
 const {K,D,N,B,ice,sky,river,navy,snow,cream,gold,honey,copper,rust,clay,coral,plum,mauve,pink,jade,mint,teal,forest,leaf,lemon}=X.palette;
 const edge='#182048',brick='#ae4451',deep='#1d2755',rind='#f98c55',indigo='#282559',aqua='#70cfee';
 function slot(i){
    return X.sprite('showroom-'+i,192,124,g=>{
       const {b,l,o,p,d,sky:paint,cloud,skyline,ri,water,ridge,boat,tree,shrub,shine,light,flock,house,pine,windows}=Sky.posters.tools(g,i);
       const solar=[0,1,2,4,3,0,2,4][i],y=79;
       paint(solar,81,147,45,10);
       ridge(solar,77,18,13);
       if(i!==5)skyline(solar,79,i===4||i===7?38:22);
       flock(35,39,deep);flock(158,51,navy);
       if(i===2||i===6){
          water(77,solar,147);
          boat(17,107,.81);boat(135,95,.46);boat(173,88,.73);
          for(let j=0;j<6;j++){
             cloud(j*39-12,ri(109,129),1.56+ri(0,57)/50,snow,ice);
             cloud(j*34-7,ri(119,132),2.3,snow,'#d7f7f6')
          }
          cloud(0,55,.64);cloud(182,51,.95);
          shine(152,84,cream);shine(34,91,cream,1);
          return
       }
       if(i===1){
          water(78,solar,137);
          boat(28,85,.91);boat(162,86,.71);
          for(let v of [84,93,102,117]){
             const x=ri(11,43);b(x,v,ri(5,18),1,ice);shine(191-x,v,cream,1)
          }
          for(let j=0;j<2;j++){
             const x=j?181:4;
             b(x,52,8,57,plum);b(x,52,4,56,copper);b(x,56,2,52,coral);
             for(const v of [55,91]){b(x-1,v,10,4,plum);b(x,v+1,6,1,cream)}
             o(x+3,51,4,2,'#ffbb78');l(x+1,62,x+(j?18:-12),70,cream,2)
          }
          for(let j=0;j<4;j++)b(ri(7,171),ri(109,123),ri(8,32),1,ice)
       }else{
          const night=i===3||i===4||i===7,hi=night?'#ffd677':'#ffedbc',bush=night?[edge,indigo,navy,river,sky]:undefined;
          if(i===0||i===5){
             if(i===0)for(let u=6;u<178;u+=18)house(u,86,17,ri(16,26),0,ri(0,1)?cream:'#efc492');
             if(i===5)for(let u=4;u<192;u+=6)pine(u,86,ri(17,36));
             b(0,80,192,15,forest);
             for(let u=0;u<192;u+=12)shrub(u,86,ri(5,11));
             for(let u of [0,18,178,194])tree(u,87,ri(31,45));
             tree(7,90,55,i===0?undefined:[navy,plum,brick,coral,pink]);tree(181,89,57);
             b(0,90,192,9,'#df8963');b(0,90,192,2,hi)
          }else{
             for(let j=0;j<9;j++){
                const x=ri(-6,189),h=ri(23,46),v=94-h;
                b(x,v,18,h,indigo);b(x+1,v,10,h,navy);b(x,v,1,h,ice);b(x+3,v-3,11,3,navy);
                windows(x+1,v+2,4,Math.floor(h/6),3,4,4,6,deep,river)
             }
             b(0,86,192,12,deep);b(0,88,192,2,sky);
             for(let j=0;j<2;j++){
                const x=j?145:0;
                b(x,55,47,32,indigo);b(x,55,47,4,teal);b(x,55,46,1,mint);
                b(x+2,62,39,19,navy);windows(x+3,67,5,1,6,14,8,6,edge,honey)
             }
             for(const u of [6,29,170,188])shrub(u,89,8,bush);
             b(0,90,192,8,navy);b(0,90,192,2,ice)
          }
          b(0,94,192,30,night?deep:'#364374');
          b(0,93,192,2,night?N:B);b(0,94,192,1,hi);
          for(let j=0;j<78;j++){b(ri(0,190),ri(96,123),ri(3,9),1,night?navy:'#405589')}
          for(let j=0;j<7;j++)b(j*32-14,114,19,2,hi);
          light(12,95,41,edge);light(177,96,45,edge);
          for(let x=0;x<192;x+=11){b(x,118,15,1,navy);l(x,118,x+8,123,navy)}
          if(i===3||i===4)for(let j=0;j<33;j++){let x=j%2?176:11;b(x+ri(-6,6),ri(96,122),ri(1,6),1,j%3?mauve:gold)}
          if(i===5||i===0)for(let j=0;j<4;j++)shrub(j%2?185:1,ri(119,126),ri(4,10))
       }
    },963+i*682)
 }
 function landscape(c,x,y,w,h,i,edge=17){
    const a=slot(i);
    Z.inset(c,x,y,w,h,'base',false,3);
    c.save();X.contour(c,x+3,y+3,w-6,h-7,edge);c.clip();
    X.image(c,a,x+2,y+2,w-4,h-4);
    const mix=c.createLinearGradient(x,y,x,y+h);
    mix.addColorStop(0,'#17143a9c');mix.addColorStop(.45,'#17143a14');mix.addColorStop(.75,'#17143a41');mix.addColorStop(1,'#17143a26');
    c.fillStyle=mix;c.fillRect(x,y,w,h);
    c.restore()
 }
 function field(c,x,y,w,h,slot=0,clipped=false){
    const a=Sky.posters.plate(slot);if(!a)return;
    c.save();if(clipped){X.contour(c,x,y,w,h,14);c.clip()}
    X.image(c,a,x,y,w,h);
    c.restore()
 }
 function price(c,g,id,x,y,w,h,active,hot=false){
    Z.button(c,x,y,w,h,active?'yellow':hot?'blue':'navy',4,2.15,g.held===id);
    Z.inset(c,x+5,y+6,w-10,h-(h>114?44:31),active?'dusk':'well',false,2)
 }
 return {landscape,slot,field,price}
})();
