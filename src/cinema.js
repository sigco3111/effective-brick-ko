'use strict';
// Meridian's repertory society named the streets. Each entry is a clue,
// not a character, a line of dialogue or a piece of borrowed artwork.
Sky.cinema=(()=>{
 const streets=[
    ['Glass Slipper Lane','A shoe smaller than a minute hand sits over the door.'],
    ['Pendragon Steps','Once a king mistook a quarry for a cutlery drawer.'],
    ['Platform Quarter','The missing fraction of a platform is under the bricks.'],
    ['Iron Orchard','A very tall visitor ate the entire scrapyard.'],
    ['Spindle Field','One loose thread, and the whole garden fell asleep.'],
    ['Marmalade Court','A parcel from Peru still arrives for the station bear.'],
    ['Solaris Reach','Some mornings the sea remembers your dreams.'],
    ['Tin Heart Row','The smith keeps an oilcan for matters of the heart.'],
    ['Cornfield Loop','The best equations here came from a dusty bookshelf.'],
    ['Polar Terminus','Listen for a sleigh bell at the end of the line.'],
    ['Adriatic Rise','A scarlet speck over the water always means the mail is in.'],
    ['Blue Dune','Too many blue eyes for an ordinary spice market.'],
    ['Emerald Arcade','All the paving stones used to be yellow.'],
    ['Wardrobe Green','A lamppost stays lit through the longest winter.'],
    ['Montmartre Hill','The mill turned red on the first night of the cabaret.'],
    ['Bramble Bank','A terraced bathhouse waits at the end of a flooded track.'],
    ['Twin Pines Wharf','Two pines stood here before a clock lost one minute.'],
    ['Folded Plaza','At noon the buildings on opposite streets almost touch.'],
    ['Ivory Stock','The printers argue over the exact shade of a business card.'],
    ['Blue Note Walk','A lamppost has a better dance partner than most of us.'],
    ['Cloud Falls','There are enough balloons in that attic to take the house south.'],
    ['Saffron Moor','No matter how far you walk, the horizon is painted.'],
    ['Prater Pier','Everyone has a different price from the top of the wheel.'],
    ['Origami Canal','A paper unicorn survives the rain under a neon sign.'],
    ['Green Boot Way','A tiny plant in an old boot sent a signal to the stars.'],
    ['Umbrella Bend','The umbrellas here make better aircraft than most planes.'],
    ['Willow Warren','A very short resident had a very long way to return a ring.'],
    ['Foxglove Hill','The apple farmers have a peculiar insurance policy.'],
    ['Minuet Maze','The last dance on the other side of the labyrinth starts at thirteen.'],
    ['Porchlight Point','A basket, a bicycle and a moon were all it took to leave town.']
 ];
 const hosts=[
    ['Roux','I made a tasting menu for a critic with very small paws.'],
    ['Rockwell','We sold a whole scrapyard to someone with an enormous appetite.'],
    ['Indigo','My best spice comes in on the back of something too large to park.'],
    ['Spindle','The castle staff just submitted a hundred years of overtime.'],
    ['Sixth Stop','The last train skims the water and takes no return tickets.'],
    ['Wellies','I once grew a whole world in a left boot.'],
    ['Watermark','The coffee is free. The bone-white stationery cost a fortune.'],
    ['Icarus','We have one payload and an appointment with the sun.'],
    ['Adriatic','A crimson pilot taught me to read the ripples before landing.'],
    ['Dust','Tell me which books fell off the shelf. I can work out when.'],
    ['Fold','I keep a little spinning top next to the building plans.'],
    ['Pines','That tower has caught one bolt of lightning more than it needed.'],
    ['Lamplight','There is a yellow dress and a pair of tap shoes in the piano stool.'],
    ['Prater','A wheel turns. Everyone looks like a Dot from up there.']
 ];
 // A shuffled crowd can repeat a first name. The surname ties it to a
 // story and the resident's home. The seed and all appearances stay stable.
 const surnames=['Kettle','Peachpit','Padding','Whimsy','Lenses','Orbit','Whistle','Mitts','Neon','Hound',
   'Spindle','Sepia','Marmalade','Velvet','Kansas','Hillhole','Stone','Moonrise','Macaw','Porchlight',
   'Gumdrop','Clockwork','Mushroom','Blanca','Sidewalk','Starkey','Greenwood','March','Spirals','Checkmate',
   'Roadway','Stardust','Evergreen','Tangerine','Whitby','Sundae','Marigold','Nautilus','Sherwood','Bearwood',
   'Kestrel','Truman','Tea','Dust','Labyrinth','Sands','Bells','Sherbet','Peru','Moors','Firefly'];
 const films=[
    ['Twin Pines Wharf','In the oldest port, a clock was struck by lightning. What went missing?',['A pine','A ticket','A lantern'],0,'Tick left a parcel for you beside the second tree.'],
    ['Ivory Stock','The printers in the financial district argue over which detail?',['A security seal','A shade of white','The price of coffee'],1,'Penn printed your name in the most expensive white.'],
    ['Green Boot Way','What made one lonely machine send a message into orbit?',['A new spring','An umbrella','A seedling'],2,'Clover found a sprout on your workbench.'],
    ['Prater Pier','Where does Sundae say people look smallest?',['From the bay','From a wheel','From a train'],1,'Sundae handed you the last ticket of the evening.'],
    ['Cornfield Loop','Quill’s clock has no hands. What tells the time?',['Falling books','Rising water','A taxi meter'],0,'A page slipped out. Someone pencilled your initials on it.'],
    ['Adriatic Rise','Jet learned to land a plane by watching what?',['Spinning tops','Lanterns','Ripples'],2,'The airmail stamp on this envelope is still warm.']
 ];
 const name=n=>streets[n]?.[0]||({30:'Meridian Bridge',31:'Paradise Pier',32:'Wick Light'})[n]||'Meridian Strait';
 const full=id=>id===14?'Scout Moonrise':Sky.dotModel.cast[id].name+' '+hosts[id][0];
 return {streets,hosts,films,name,full,surnames}
})();
