'use strict';
// Toolbar sprites. Every image is drawn in eighteen game pixels, including
// the dark keyline that keeps a tool readable over sky, paving or a map.
Sky.sprites=(()=>{
 const X=Sky.pixel;
 const {D,K,N,B,ice,sky,river,navy,snow,cream,gold,honey,copper,rust,clay,coral,plum,mauve,pink,
    jade,mint,teal,forest,leaf,lemon}=X.palette;
 const white='#fffbea',blue='#7edff4',slate='#394869',wine='#7d3044';
 const aliases={wallet:'money',clock:'time',rise:'evolve',progress:'evolve',level:'evolve',city:'present',
    mail:'letter',park:'tree',mill:'medieval',notes:'quill',flip:'swap',deck:'card',radioTower:'radio',booklet:'book',stack:'cube',chat:'bubble',station:'rail',
    rocket:'fly',landmark:'survey',near:'pin',tall:'present',angle:'right',flagpole:'flag',carriage:'rail',spark:'star'};
 const mono=new Set(['left','right','close','plus','minus','menu','locate','fullscreen','turnL','turnR','loop','playSong','stopSong','pause','swap','infinite','check','link','network']);
 const symbolNames=('spark star flag radio money ticket card book quill heart time calendar lock bolt evolve idea bell help info camera sound mute map door car sun moon trophy hand walk waveDot present future medieval tree rail bus boat bike fly water wheel pin settings survey cube music bubble brick gear lens helmet letter medal key cursor arcade smile clothes shake club').split(' ');
 const ids=new Set([...symbolNames,...mono]);
 function paint(g,id,fg){
    const {box:b,line:l,oval:o,poly:p,dot:d,stamp:s}=g;
    const star=(x,y,col=lemon)=>{b(x-2,y,5,1,col);b(x,y-2,1,5,col);d(x,y,snow)};
    const rim=(x,y,w,h,lit,fill,shade)=>{
       b(x+1,y,w-2,h,shade);b(x,y+1,w,h-2,shade);b(x+1,y,w-2,h-1,fill);b(x,y+1,w-1,h-3,fill);
       b(x+1,y,w-2,1,lit);b(x,y+1,1,h-3,lit)
    };
    const pipe=(x,y,u,v,width=2)=>l(x,y,u,v,fg,width);
    switch(id){
    case 'arcade':
       rim(2,7,14,8,white,clay,rust);b(3,9,12,3,cream);b(4,12,10,2,plum);
       b(6,3,2,7,D);o(6,4,3,3,plum);o(6,3,2,2,coral);d(5,2,snow);b(11,7,3,2,teal);break;
    case 'smile':
       o(9,9,7,7,honey);o(8,8,6,6,gold);o(7,6,4,3,cream);
       for(const x of [6,11]){b(x-1,6,2,1,D);d(x-2,7,D);d(x+1,7,D)}
       b(5,10,8,2,plum);b(6,12,6,1,plum);b(7,13,4,1,clay);b(7,10,4,1,white);break;
    case 'clothes':
       l(6,4,8,2,gold,2);l(9,2,11,4,gold,2);l(11,5,8,8,gold,2);
       p([[2,10],[6,7],[9,9],[12,7],[16,10],[14,13],[12,12],[12,16],[5,16],[5,12],[3,13]],teal);
       l(6,8,8,10,snow);l(9,10,12,8,cream);b(6,12,5,1,mint);b(9,13,2,2,clay);break;
    case 'shake':
       l(10,9,14,2,D,2);l(11,9,14,2,pink);p([[4,8],[13,8],[11,16],[6,16]],snow);
       b(6,11,6,2,pink);o(8,6,4,3,cream);o(8,4,3,2,snow);b(3,8,11,2,clay);o(7,2,1,1,clay);break;
    case 'club':
       o(9,9,7,7,navy);o(9,8,6,6,sky);o(8,6,4,4,blue);b(6,4,2,3,snow);
       for(let x=5;x<15;x+=4)b(x,4,1,10,navy);
       for(let v=6;v<14;v+=4)b(3,v,12,1,navy);
       star(13,4,snow);b(4,11,1,2,pink);b(10,11,2,2,gold);b(6,7,3,2,mint);break;
    case 'brick':
       p([[1,6],[9,3],[16,5],[8,9]],coral);
       p([[1,6],[8,9],[8,15],[1,12]],rust);
       p([[8,9],[16,5],[16,11],[8,15]],clay);
       l(2,6,8,9,cream);l(8,9,15,6,honey);
       for(const a of [3,7]){
          b(a+2,7-a*.26,3,1,rust);d(a+2,8-a*.26,cream)
       }
       b(4,10,2,2,D);b(10,11,2,2,D);d(5,10,snow);d(10,11,snow);break;
    case 'money':
       for(const [x,y] of [[1,10],[1,7],[1,4],[6,12],[6,9],[6,6]]){
          b(x,y+1,10,3,copper);b(x+2,y+4,6,1,rust);b(x+1,y,8,4,honey);
          b(x+1,y+3,8,1,copper);b(x+2,y+2,2,2,gold);b(x+6,y+2,1,2,rust);
          b(x+1,y,8,2,gold);b(x+2,y-1,6,1,lemon);b(x+1,y,3,1,snow);b(x+3,y+1,4,1,honey)
       }
       star(14,3);break;
    case 'calendar':
       rim(2,4,14,12,white,cream,copper);
       b(2,4,14,4,clay);b(2,4,14,1,coral);b(3,7,12,1,rust);
       for(const x of [4,11]){
          b(x,2,3,4,navy);b(x+1,2,1,3,white);d(x+1,2,ice)
       }
       for(let y=9;y<14;y+=3)for(let x=4;x<14;x+=3)b(x,y,2,2,x===10&&y===12?clay:y===9?N:B);
       break;
    case 'time':
       rim(6,1,6,3,cream,honey,rust);
       o(9,10,7,6,copper);o(9,9,7,6,gold);o(9,9,6,5,navy);o(9,9,5,4,white);
       b(8,6,2,5,navy);l(9,9,11,11,clay,2);d(9,9,gold);
       b(3,5,3,1,white);b(12,14,2,1,honey);break;
    case 'evolve':
       p([[3,15],[4,10],[7,7],[12,6],[13,11],[9,14]],jade);
       p([[4,13],[7,8],[11,6],[11,10],[7,13]],mint);
       l(2,15,8,10,cream);
       p([[2,5],[6,5],[6,4],[9,1],[12,4],[12,5],[16,5],[11,10],[11,7],[9,6],[6,9]],honey);
       p([[3,5],[7,5],[9,1],[11,5],[15,5],[11,7],[9,11],[7,7]],gold);
       l(5,5,8,5,snow);d(9,3,snow);d(11,6,honey);star(14,12);break;
    case 'bolt':
       p([[8,1],[14,1],[10,7],[15,7],[5,16],[7,10],[3,10]],copper);
       p([[7,1],[13,1],[9,6],[14,6],[5,15],[8,9],[3,9]],gold);
       l(7,1,12,1,cream);l(6,3,4,8,snow);l(9,6,13,6,lemon);break;
    case 'medal':case 'trophy':
       if(id==='trophy'){
          for(let x of [1,12]){b(x,3,5,2,gold);b(x+(x===1?0:3),4,2,4,honey);b(x+1,7,3,2,copper)}
          b(7,10,4,5,copper);b(8,10,2,4,cream);
          rim(4,14,10,3,gold,copper,rust);
       }else{
          p([[2,1],[6,1],[10,7],[6,8]],clay);
          p([[11,1],[15,1],[11,8],[8,7]],blue)
       }
       const t=id==='medal'?6:1;
       b(4,t,10,7,copper);b(6,t+7,6,2,honey);b(4,t,9,6,gold);b(6,t+6,5,2,gold);
       b(4,t,10,1,snow);b(5,t+1,2,5,cream);d(5,t+1,snow);
       d(6,t+6,snow);b(11,t+2,2,4,honey);
       d(9,t+3,copper);d(8,t+4,copper);d(10,t+4,copper);d(9,t+5,copper);break;
    case 'radio':
       l(5,6,13,1,white);l(8,5,14,2,B);b(12,1,3,2,coral);
       b(3,4,3,2,clay);
       rim(1,6,16,10,cream,honey,rust);b(2,7,13,6,gold);
       b(10,8,5,2,D);b(11,8,3,1,mint);d(12,9,clay);
       b(10,11,2,2,plum);b(13,11,2,2,slate);d(13,11,white);
       o(6,10,3,3,rust);o(5,10,3,3,K);o(5,10,2,2,B);
       o(5,10,1,1,D);d(4,8,blue);break;
    case 'ticket':
       rim(1,4,16,10,white,gold,rust);
       b(1,8,2,2,null);b(15,8,2,2,null);
       b(3,5,12,1,copper);b(3,12,12,1,copper);b(4,6,5,6,cream);
       for(let i=0;i<4;i++)b(10,5+2*i,1,1,rust);
       b(5,7,3,4,clay);b(4,8,5,1,clay);b(12,7,2,4,teal);break;
    case 'card':
       p([[1,5],[10,2],[13,13],[4,16]],blue);l(2,6,4,14,river);
       b(4,3,10,13,plum);b(5,2,10,13,cream);b(6,3,8,11,rust);
       p([[7,1],[16,3],[14,16],[5,14]],white);
       p([[8,3],[15,4],[13,14],[7,13]],clay);l(7,13,13,14,rust);
       p([[9,8],[11,5],[13,8],[10,11]],gold);d(10,7,snow);break;
    case 'book':
       b(1,4,16,11,rust);b(1,14,16,1,clay);b(2,3,6,10,cream);b(9,3,7,10,white);
       b(8,4,2,10,copper);
       for(let y=5;y<=11;y+=2){b(3,y,4,1,y===5?clay:honey);b(11,y,4,1,sky)}
       break;
    case 'quill':
       rim(2,5,10,11,cream,snow,copper);b(2,5,2,10,rust);b(5,7,5,1,honey);b(5,10,5,1,honey);
       p([[6,13],[8,7],[11,3],[16,1],[15,6],[13,8],[8,11]],forest);
       p([[7,11],[8,6],[12,2],[16,1],[14,6],[12,9]],teal);
       l(8,7,12,3,mint);l(5,13,14,4,K);l(6,13,15,4,river);
       d(12,4,snow);d(14,6,cream);break;
    case 'flag':
       b(2,2,3,14,copper);b(2,2,1,14,cream);b(3,2,1,14,honey);
       p([[5,3],[9,2],[11,3],[16,4],[16,10],[10,9],[8,10],[5,10]],rust);
       b(5,3,6,6,clay);b(6,2,4,1,coral);b(7,4,2,2,white);b(11,4,5,5,coral);b(12,8,4,1,clay);d(11,4,cream);
       b(2,1,3,2,gold);d(2,1,snow);break;
    case 'tree':
       b(7,11,3,5,copper);b(9,13,2,3,rust);b(6,15,6,1,forest);
       for(const [x,y] of [[5,8],[12,8],[9,5]]){
          o(x,y+1,4,4,forest);o(x,y,4,4,jade);o(x-1,y-1,3,2,leaf);b(x-2,y-2,2,1,lemon)
       }break;
    case 'map':
       for(let j=0;j<3;j++){
          const x=2+j*5,y=j===1?4:3;
          b(x,y,5,11,j===1?ice:cream);b(x,y,1,11,white);
          b(x+1,y+3,3,3,leaf);b(x,y+1,4,1,honey);b(x+1,y+7,4,2,j===1?river:sky)
       }
       l(4,6,12,12,white,2);b(8,4,3,4,rust);b(7,2,5,4,clay);d(8,3,snow);break;
    case 'pin':
       p([[3,6],[15,6],[14,10],[9,16],[4,10]],rust);
       o(9,6,6,5,clay);b(5,5,8,6,clay);b(7,10,4,3,clay);b(7,1,4,1,coral);
       o(9,6,3,3,rust);o(9,6,2,2,cream);l(4,5,6,3,white);break;
    case 'camera':
       rim(1,5,16,10,ice,N,K);b(3,3,4,2,clay);b(9,3,4,2,cream);b(1,6,16,2,cream);b(2,8,14,1,honey);
       o(9,10,4,4,ice);o(9,10,3,3,D);o(9,10,2,2,river);b(7,8,2,2,snow);d(10,11,mint);d(3,10,coral);break;
    case 'sun':
       for(let j=0;j<8;j++){const a=Math.PI*j/4;l(8+6*Math.cos(a),8+6*Math.sin(a),8+7*Math.cos(a),8+7*Math.sin(a),gold,2)}
       o(9,9,5,5,copper);o(8,8,4,4,gold);b(6,6,3,2,cream);d(6,5,snow);break;
    case 'moon':
       o(8,9,7,7,ice);o(8,8,7,7,cream);o(12,6,6,6,null);l(3,5,5,3,snow);d(4,9,honey);star(13,5,blue);break;
    case 'help':case 'info':
       o(9,9,7,7,navy);o(9,8,7,7,id==='info'?sky:gold);b(4,4,2,1,white);b(6,2,4,1,cream);
       if(id==='help')s('11111/11111/1..11/...11/.1111/.11../...../.11../.11..',7,4,{1:K});
       else{b(8,4,2,2,D);b(7,7,3,2,D);b(8,9,2,4,D);b(7,12,4,1,D)}
       break;
    case 'bubble':
       b(4,11,2,5,cream);p([[4,14],[8,11],[5,11]],cream);
       rim(1,2,15,11,snow,cream,copper);
       for(let x=4;x<14;x+=4)b(x,7,2,2,navy);break;
    case 'letter':
       rim(1,4,16,10,white,cream,honey);
       l(2,5,9,10,copper);l(9,10,16,5,copper);b(7,8,4,4,clay);b(8,9,2,2,gold);break;
    case 'sound':case 'mute':
       p([[1,7],[5,7],[9,3],[9,14],[5,11],[1,11]],ice);
       b(1,7,5,4,white);l(5,7,8,4,cream);b(8,5,1,7,sky);
       if(id==='sound'){
          l(11,6,12,7,mint);b(12,7,1,4,mint);l(12,10,11,11,mint);
          l(13,4,15,6,snow);b(15,6,1,6,snow);l(15,11,13,13,snow)
       }else{l(11,6,15,10,clay,2);l(11,10,15,6,coral,2)}
       break;
    case 'helmet':case 'walk':case 'hand':case 'waveDot':
       if(id==='walk'){
          b(5,8,7,5,clay);b(7,7,5,4,coral);b(4,11,3,4,navy);b(8,12,3,4,river);
          b(3,14,3,2,cream);b(8,15,5,1,honey);b(3,7,5,4,copper);b(4,7,1,4,gold);
          b(11,10,4,2,gold);b(12,10,2,1,cream);
          o(10,5,4,4,honey);b(7,4,8,4,gold);b(11,5,1,2,D);b(14,5,1,2,D);
          b(6,2,7,3,clay);b(9,4,7,1,coral);d(7,2,white);
       }else if(id==='helmet'){
          o(8,9,6,6,copper);o(8,8,6,6,honey);o(7,8,5,5,gold);
          b(7,2,3,8,copper);b(7,1,2,8,cream);b(1,10,16,3,gold);b(2,13,14,1,copper);l(3,6,5,4,snow);
       }else{
          b(5,7,10,7,honey);
          for(let j=0;j<4;j++){const x=j*3+5,y=[4,2,3,5][j];b(x,y,2,9,cream);d(x+1,y,snow)}
          b(5,7,10,5,cream);
          l(1,7,4,10,honey,3);l(1,7,5,11,cream,2);b(6,12,7,3,honey);b(7,14,6,3,river);
          if(id==='waveDot')star(3,3,lemon)
       }
       break;
    case 'present':case 'future':case 'medieval':
       if(id==='medieval'){
          b(3,6,12,10,copper);b(6,5,6,11,cream);
          for(const x of [2,12]){
             b(x,5,4,11,ice);b(x+1,7,2,4,river);p([[x-1,6],[x+2,1],[x+4,6]],clay);
             d(x+2,2,cream)
          }
          o(9,13,2,3,K);b(7,13,5,3,K);b(6,9,6,1,honey)
       }else if(id==='present'){
          for(const [x,y] of [[1,7],[11,6],[5,2]]){
             b(x,y,6,16-y,sky);b(x+4,y,2,16-y,river);b(x,y,5,1,white);
             for(let v=y+2;v<15;v+=3)b(x+1,v,2,2,v%2?cream:blue)
          }
       }else{
          o(8,8,5,7,teal);o(8,7,4,6,blue);b(8,3,2,10,snow);b(5,13,7,2,slate);b(3,15,11,1,teal);
          l(1,11,15,5,gold,2);b(1,9,1,3,honey);b(14,4,1,3,honey);d(5,5,snow)
       }break;
    case 'door':
       rim(3,1,12,15,honey,copper,rust);
       b(5,3,8,13,D);p([[6,4],[11,2],[11,16],[6,15]],coral);b(7,5,3,3,rust);b(8,11,2,2,gold);break;
    case 'lock':
       rim(4,1,10,10,white,ice,B);b(6,3,6,5,K);
       rim(3,7,12,9,cream,gold,copper);b(7,9,4,3,rust);b(8,12,2,2,rust);break;
    case 'heart':
       p([[1,4],[5,2],[8,5],[12,2],[16,5],[16,9],[9,16],[1,9]],rust);
       b(2,4,6,6,clay);b(10,4,6,6,clay);b(5,6,8,6,clay);b(7,10,4,4,clay);b(3,4,4,2,pink);d(3,5,snow);break;
    case 'star':
       p([[9,1],[11,6],[16,7],[12,10],[13,16],[9,13],[4,16],[5,10],[1,7],[7,6]],honey);
       p([[9,2],[10,6],[16,6],[12,10],[12,13],[9,11],[5,14],[6,10],[2,7],[7,6]],gold);
       b(7,6,3,3,cream);d(6,7,snow);break;
    case 'gear':case 'settings':
       for(let j=0;j<8;j++){const a=Math.PI*j/4;b(7+6.4*Math.cos(a),7+6.4*Math.sin(a),3,3,B)}
       o(8,9,6,6,B);o(8,8,6,6,ice);o(8,8,3,3,slate);o(8,8,2,2,K);l(4,5,6,3,white);break;
    case 'idea':
       o(9,7,6,6,honey);o(8,6,5,5,gold);b(6,9,6,4,gold);b(6,13,6,2,B);b(8,15,2,1,ice);
       l(5,4,7,2,snow);l(6,7,8,10,copper);l(11,7,9,10,copper);break;
    case 'bell':
       o(8,7,5,5,gold);b(3,7,11,5,gold);b(10,5,3,7,copper);
       b(2,11,13,3,honey);b(2,11,12,1,cream);b(7,14,4,2,copper);b(4,6,1,4,cream);break;
    case 'music':
       l(5,4,14,2,teal,2);l(5,7,14,5,mint,2);
       for(let x of [5,14]){let k=x===5?0:-2;b(x,4+k,2,10,mint);o(x-2,14+k,2,2,teal);d(x-2,13+k,cream)}
       break;
    case 'rail':case 'bus':
       rim(2,1,14,14,white,id==='bus'?jade:clay,plum);b(4,4,10,6,navy);b(5,4,8,4,sky);
       l(6,6,8,4,white);l(10,7,12,5,blue);b(4,10,10,1,cream);b(6,2,6,1,gold);
       b(4,12,2,1,lemon);b(12,12,2,1,lemon);b(4,14,3,2,K);b(11,14,3,2,K);
       if(id==='rail'){b(2,15,14,1,B);b(5,13,8,1,N)}break;
    case 'car':
       p([[2,10],[5,5],[12,5],[15,10]],honey);b(6,5,6,1,cream);b(6,6,6,3,sky);
       l(7,7,8,6,white);b(8,5,1,4,navy);rim(1,9,16,5,cream,gold,copper);b(1,10,3,1,white);
       for(let x of [5,13]){o(x,13,2,2,K);d(x,13,ice)}
       b(14,10,2,1,clay);b(7,3,4,2,gold);b(8,3,1,1,K);break;
    case 'boat':case 'water':
       if(id==='boat'){
          b(3,7,11,4,cream);b(5,4,6,5,white);b(6,5,4,2,river);b(8,1,2,3,copper);b(9,1,4,2,clay);
          p([[1,9],[16,9],[13,13],[4,13]],clay);b(3,10,12,1,cream)
       }
       for(let y=id==='boat'?14:4;y<17;y+=4){
          for(let j=0;j<4;j++){const x=1+4*j;b(x,y,4,2,river);b(x,y-1,3,2,sky);b(x+1,y-1,2,1,white)}
       }break;
    case 'bike':
       for(let x of [4,13]){o(x,12,3,3,navy);o(x,12,2,2,null);d(x,9,ice);d(x,15,blue)}
       l(4,12,7,6,coral);b(7,6,5,2,gold);l(8,12,11,7,coral);l(13,12,11,4,cream);
       b(9,3,4,2,teal);l(8,12,5,4,coral);b(3,4,4,2,copper);d(8,12,gold);break;
    case 'fly':
       p([[1,5],[5,5],[10,6],[14,2],[16,2],[16,4],[12,9],[13,16],[11,16],[8,11],[5,13],[3,16],[2,16],[2,12],[6,9]],ice);
       l(3,13,14,2,white,2);l(1,5,9,7,clay,2);l(10,9,11,15,clay,2);b(12,5,2,2,river);d(13,6,blue);break;
    case 'survey':case 'lens':
       o(8,7,6,6,B);o(7,7,6,6,gold);o(7,7,5,5,river);o(7,7,4,4,sky);l(4,7,7,4,snow,2);
       l(11,11,14,14,copper,3);l(12,10,15,13,cream);break;
    case 'wheel':
       for(let i=0;i<8;i++){const x=8+6*Math.cos(i*Math.PI/4),y=7+6*Math.sin(i*Math.PI/4);l(x,y,8,7,ice);b(x-1,y-1,3,3,i%2?gold:clay)}
       l(8,7,5,15,teal,2);l(8,7,11,15,teal,2);b(7,6,3,3,snow);break;
    case 'cube':
       p([[2,5],[9,2],[15,5],[9,9]],cream);p([[2,5],[9,9],[9,16],[2,12]],sky);p([[9,9],[15,5],[15,12],[9,16]],river);
       l(9,8,9,14,ice);l(6,4,12,7,copper);break;
    case 'key':
       o(5,6,4,4,honey);o(5,5,4,4,gold);o(5,5,2,2,null);l(7,7,14,14,gold,2);l(13,12,15,10,cream,2);d(10,11,copper);break;
    case 'cursor':p([[3,1],[14,11],[8,11],[3,16]],cream);l(5,6,9,10,gold);break;
    case 'left':case 'right':{
       let k=id==='left'?1:-1;
       b(2,7,14,4,fg);
       for(let j=0;j<6;j++){const x=k>0?1+j:13-j;b(x,7-j,3,3,fg);b(x,8+j,3,3,fg)}
       break
    }
    case 'turnL':case 'turnR':case 'loop':{
       const k=id==='turnR'?1:-1;
       for(let j=0;j<6;j++){const x=7+(6-j)*k;b(x,6-j,3,2,fg);b(x,6+j,3,2,fg)}
       b(5,6,8,2,fg);b(k===1?3:12,7,3,6,fg);b(5,12,8,2,fg);break
    }
    case 'swap':
       for(let j of [1,-1]){
          const y=j===1?4:12;b(2,y,14,2,fg);
          for(let i=0;i<4;i++){b(j===1?14-i:1+i,y-i,3,2,fg);b(j===1?14-i:1+i,y+i,3,2,fg)}
       }break;
    case 'menu':for(let y of [3,8,13])b(2,y,14,3,fg);break;
    case 'plus':b(7,2,4,14,fg);
    case 'minus':b(2,7,14,4,fg);break;
    case 'playSong':for(let i=0;i<7;i++)b(4+i*2,2+i,2,15-i*2,fg);break;
    case 'stopSong':b(3,3,13,13,fg);break;
    case 'pause':b(4,3,4,12,fg);b(11,3,4,12,fg);break;
    case 'close':pipe(3,3,12,12,3);pipe(12,3,3,12,3);break;
    case 'check':pipe(1,8,5,12,3);pipe(5,12,14,3,3);break;
    case 'infinite':pipe(4,5,12,11);pipe(4,11,12,5);for(let x of [1,12]){b(x,5,4,2,fg);b(x,11,4,2,fg);b(x+(x===1?0:2),7,2,4,fg)}break;
    case 'fullscreen':
       for(let y of [2,14])for(let x of [2,14]){b(x===2?2:10,y,6,2,fg);b(x,y===2?2:10,2,6,fg)}break;
    case 'link':case 'network':
       pipe(3,12,7,5);pipe(8,5,14,10);
       for(let [x,y]of [[3,13],[8,5],[14,11]]){b(x-2,y-2,5,5,fg);d(x,y,D)}break;
    case 'locate':
       b(1,8,16,2,fg);b(8,1,2,16,fg);o(9,9,6,6,fg);o(9,9,4,4,null);b(8,8,3,3,fg);break;
    }
    if(!mono.has(id))g.trim(D)
 }
 function icon(c,s,x,y,size,color){
    const id=aliases[s]||s;
    if(!ids.has(id)||!(size>0))return false;
    const monoInk=mono.has(id)?(typeof color==='string'&&/^#[\da-f]{6}$/i.test(color)?color:color==='#fff'||color==='white'?snow:color==='#000'?D:snow):'';
    const img=X.sprite('glyph'+id+monoInk,18,18,g=>paint(g,id,monoInk));
    const k=monoInk?size:size*1.12;
    X.image(c,img,x-k/2,y-k/2,k,k);
    return true
 }
 return {icon,ids,paint}
})();
