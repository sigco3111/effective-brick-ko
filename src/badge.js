'use strict';
// Our little accelerating brick, in the same colors as the title board.
// The lettering is plotted on the grid by hand, with separate contours,
// relief and a strip of sky light across each face.
Sky.badge=(()=>{
 const X=Sky.pixel;
 const {K,D,N,ice,cream,white,coral,gold,sky,copper,honey,clay,plum,rust}=X.palette;
 const outline='#130f35',light='#fff9d3',blue='#2363b4';
 const glyphs={
   E:['11111111','11111111','111.....','1111111.','1111111.','111.....','11111111','11111111'],
   F:['11111111','11111111','111.....','1111111.','1111111.','111.....','111.....','111.....'],
   C:['.111111.','11111111','111..111','111.....','111.....','111..111','11111111','.111111.'],
   T:['111111111','111111111','...111...','...111...','...111...','...111...','...111...','...111...'],
   I:['1111','1111','1111','1111','1111','1111','1111','1111'],
   V:['111...111','111...111','111...111','111...111','.111.111.','.111.111.','..11111..','...111...'],
   B:['1111111.','11111111','111..111','1111111.','1111111.','111..111','11111111','1111111.'],
   R:['1111111.','11111111','111..111','111..111','1111111.','111.111.','111..111','111..111'],
   K:['111..111','111..111','111.111.','111111..','111111..','111.111.','111..111','111..111'],
   '/':['..111','..111','..111','.111.','.111.','111..','111..','111..']
 };
 function word(g,name,x,y,sx=1,sy=1,gap=1,creamInk=false,bevel=2,slant=.159){
    const at=[],h=sy*8;
    let pen=x;
    for(const ch of name){
       const table=glyphs[ch];
       if(!table){pen+=gap+sx;continue}
       const w=table[0].length;
       for(let v=0;v<h;v++){
          const col=table[Math.floor(v/sy)],offset=Math.floor((h-v)*slant);
          for(let u=0;u<sx*w;u++){
             const k=Math.floor(u/sx);
             if(col[k]!=='1')continue;
             const a=u%sx===0&&col[k-1]!=='1',b=v%sy===0&&table[Math.floor(v/sy)-1]?.[k]!=='1';
             const m=u%sx===sx-1&&col[k+1]!=='1',n=v%sy===sy-1&&table[Math.floor(v/sy)+1]?.[k]!=='1';
             const high=a||b,lit=v/h<.42,light=creamInk?'#ffffec':'#fff8a3',top=creamInk?'#fff9ce':'#ffe251',
                base=creamInk?'#d4eff1':v/h<.71?'#ffbe33':'#ff9f23',shade=creamInk?'#9ed7ef':'#eb601e';
             const color=high?light:sy>=3&&((m||n)&&v>3)?shade:lit?top:base;
             at.push([pen+offset+u,y+v,color])
          }
       }
       pen+=w*sx+gap
    }
    for(const [x,y] of at)g.box(x-1,y-1,3,bevel+3,outline);
    for(let i=bevel;i>0;i--)for(const [x,y] of at)g.dot(x,y+i,creamInk?blue:i<bevel-1?'#e4441a':'#941542');
    for(const [x,y,col] of at)g.dot(x,y,col)
 }
 function brick(g){
    const {box:b,dot:d,poly:p,line:l,oval:o}=g;
    // Speed graph turns into a slipstream, with the stray brick lifting off.
    p([[2,56],[9,54],[19,44],[3,49],[19,38],[24,31],[38,35],[40,29],[51,30],[41,47],[30,49],[36,44],[25,47],[14,55]],'#e8402c');
    p([[2,56],[16,49],[20,44],[8,47],[24,37],[39,31],[39,38],[31,45],[22,46]],gold);
    p([[13,49],[23,41],[24,38],[32,34],[26,42]],light);
    l(21,53,32,48,cream,2);b(4,41,4,2,light);b(12,38,3,2,cream);b(8,58,5,2,sky);
    p([[5,22],[42,5],[55,11],[55,29],[18,44],[5,38]],plum,outline);
    p([[6,22],[42,6],[53,11],[18,27]],'#ff913e');
    l(6,22,41,6,light);l(42,6,53,11,cream);
    for(let j=0;j<3;j++){
       const x=18+j*11,y=20-j*5;
       p([[x-4,y],[x+2,y-3],[x+6,y-1],[x,y+2]],'#ac282c');
       l(x-2,y,x+2,y-2,'#6b1f36');l(x,y+3,x+6,y,cream)
    }
    p([[6,23],[17,28],[17,43],[6,37]],'#c12d2f');l(6,23,6,36,coral);l(7,35,17,40,rust);
    p([[18,27],[54,12],[54,29],[18,43]],'#f65128');
    p([[18,38],[53,24],[53,28],[18,43]],'#e03629');
    l(18,27,53,12,'#ffec82');l(19,28,52,14,coral);l(18,28,18,42,coral);
    l(20,41,53,28,'#aa2532');l(10,28,14,30,coral);
    for(let i=0;i<2;i++){
       const x=i?44:28,y=i?21:28;
       b(x,y,4,7,outline);b(x+1,y-1,2,9,outline);b(x+1,y,2,2,'#fffff1');
       b(x+(i?3:-4),y+6,4,2,'#ff9652')
    }
    l(34,31,36,32,outline,2);l(36,32,41,29,outline,2);b(40,28,2,2,outline);
    b(19,14,6,1,light);b(21,12,1,6,light);
    g.trim(outline,true);g.trim(outline);g.trim(light,true)
 }
 function icon(){return X.sprite('brickface',60,64,brick)}
 function title(){
    return X.sprite('bricktitle',181,66,g=>{
       word(g,'EFFECTIVE',14,4,2,2,2,true,3,.219);
       word(g,'BRICK',6,23,4,4,3,false,6,.244);
       g.trim(outline);g.trim(outline,true);g.trim('#fff8d0',true);g.trim('#fffbe6');g.box(26,22,8,2,outline)
    })
 }
 function logotype(c,x,y,w,blink=0){
    // A light stagger lets the mascot bob independently of the letters.
    const k=w/237;
    X.image(c,icon(),x,y-blink*k,60*k,64*k);
    X.image(c,title(),x+56*k,y,181*k,66*k)
 }
 function mast(c,x,y,k=1,style='wide',jump=0){
    const mobile=style==='short';
    if(mobile){
       X.image(c,icon(),x-3*k,y-34*k-4*jump,68*k,70*k);
       const art=X.sprite('mobileWord',160,37,g=>{
          word(g,'E/',4,2,3,3,3,true,4,.156);word(g,'BRICK',52,2,2,3,2,false,4,.156);g.trim(outline,true)
       });
       X.image(c,art,x+61*k,y-18*k,157*k,37*k)
    }else logotype(c,x,y-33*k,237*k,4*jump)
 }
 return {word,icon,title,logotype,mast}
})();
