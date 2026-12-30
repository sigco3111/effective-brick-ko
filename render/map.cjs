'use strict';
// The visitor city's exact layout, as printed from V → Map PNG.
const {Sky:S,path,fs,root}=require('./env.cjs');
const dest=path.join(root,'dist');
fs.mkdirSync(dest,{recursive:true});
const city=S.rules.showcase(),paper=S.surveyor.print(city);
fs.writeFileSync(path.join(dest,'Effective-Brick-Meridian-Map.png'),paper.toBuffer('image/png'));
console.log('Printed a',paper.width+' × '+paper.height,'souvenir for',S.dots.population(city),'Dots.');
