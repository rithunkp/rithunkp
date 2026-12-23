// Original game and anime-inspired desktop illustrations.
function canvas() {
  const c=document.createElement('canvas'); c.width=1600; c.height=900;
  return [c,c.getContext('2d')];
}
function poly(g, points, fill, stroke, width=2) {
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
  g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function line(g, points, color, width=1) {
  g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);
  g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function caption(g, name, detail, ink) {
  g.fillStyle=ink;g.font='bold 17px Consolas, monospace';g.fillText('ITZRICK / '+name,42,815);
  g.font='12px Consolas, monospace';g.fillText(detail,42,837);
}
export function mechaHangar() {
  const [c,g]=canvas();
  const bg=g.createLinearGradient(0,0,1600,900);bg.addColorStop(0,'#192533');bg.addColorStop(.6,'#273b4b');bg.addColorStop(1,'#111b27');
  g.fillStyle=bg;g.fillRect(0,0,1600,900);
  for(let x=0;x<1600;x+=160){line(g,[[x,0],[x+130,115],[x+130,620],[x,900]],'#61798b55',5);}
  for(let y=90;y<680;y+=105)line(g,[[0,y],[1600,y]],'#79909c35',2);
  poly(g,[[0,690],[1600,620],[1600,900],[0,900]],'#17232d');
  for(let x=-800;x<2400;x+=140)line(g,[[800,620],[x,900]],'#65809555',2);
  for(let y=690;y<900;y+=40)line(g,[[0,y],[1600,y-45]],'#65809544');
  g.save();g.translate(1030,420);
  const edge='#101a24', steel='#71899a', light='#b2c1c6', dark='#354b5d', red='#b85343', gold='#e2ad59';
  const part=(p,f)=>poly(g,p,f,edge,5);
  // Service gantry behind the machine.
  line(g,[[-320,290],[-320,-270],[-260,-320],[290,-320],[340,-260],[340,290]],'#526b7b',15);
  for(let y=-220;y<260;y+=65){line(g,[[-320,y],[-285,y+35]],'#698291',5);line(g,[[340,y],[307,y+35]],'#698291',5);}
  // Legs, shoulder plates, torso and helmet.
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    part([[18,105],[95,98],[118,175],[89,212],[32,197]],dark);
    part([[36,191],[90,197],[106,266],[87,295],[31,288]],steel);
    part([[29,280],[91,279],[119,312],[111,329],[15,329]],light);
    part([[100,-115],[166,-125],[204,-83],[182,-34],[119,-44]],steel);
    part([[157,-42],[192,-54],[205,17],[185,44],[150,24]],dark);
    part([[153,18],[193,14],[202,74],[181,105],[147,87]],light);
    part([[151,86],[184,92],[185,119],[156,124],[144,110]],dark);
    line(g,[[119,-94],[166,-104],[184,-85]],red,6);
    line(g,[[47,217],[78,222],[87,257]],dark,4);
    g.restore();
  }
  part([[-103,-98],[-68,-128],[68,-128],[103,-98],[83,34],[49,82],[-49,82],[-83,34]],steel);
  part([[-78,-97],[-34,-112],[34,-112],[78,-97],[61,-35],[0,-8],[-61,-35]],light);
  part([[-26,-89],[26,-89],[34,-55],[0,-36],[-34,-55]],red);
  part([[-38,50],[38,50],[52,105],[-52,105]],dark);
  part([[-46,-157],[-34,-188],[34,-188],[46,-157],[34,-123],[-34,-123]],light);
  part([[-38,-159],[38,-159],[30,-144],[-30,-144]],dark);
  line(g,[[-27,-151],[27,-151]],'#70d7d0',4);
  line(g,[[-28,-183],[-54,-215],[-13,-188]],gold,5);
  line(g,[[28,-183],[54,-215],[13,-188]],gold,5);
  g.restore();
  caption(g,'MECHA HANGAR','SERVICE BAY  /  UNIT 07','#91a9b5');
  return c;
}
export function moonShrine() {
  const [c,g]=canvas();
  const sky=g.createLinearGradient(0,0,0,900);sky.addColorStop(0,'#182347');sky.addColorStop(.48,'#574977');sky.addColorStop(.78,'#c57c8a');sky.addColorStop(1,'#e6a08e');
  g.fillStyle=sky;g.fillRect(0,0,1600,900);
  let seed=41;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<180;i++){g.fillStyle='rgba(255,224,211,'+(.18+rand()*.45)+')';g.fillRect(rand()*1600,rand()*430,1+rand()*2,1+rand()*2);}
  g.fillStyle='#f6d3b3';g.beginPath();g.arc(1110,252,121,0,Math.PI*2);g.fill();
  g.save();g.beginPath();g.arc(1110,252,121,0,Math.PI*2);g.clip();
  for(let i=0;i<15;i++)line(g,[[970,190+i*12],[1250,178+i*12]],'#dca9a64a',2);
  g.restore();
  function ridge(base,amp,phase,col) {
    const p=[[0,900],[0,base]];
    for(let x=0;x<=1600;x+=12)p.push([x,base+amp*Math.sin(x*.006+phase)+amp*.42*Math.sin(x*.015+phase)]);
    p.push([1600,900]);poly(g,p,col);
  }
  ridge(510,52,1,'#755d85');ridge(594,64,3,'#50476e');ridge(699,58,1,'#302e50');
  // A distant torii on the ridge.
  g.save();g.translate(1115,612);
  const torii='#33233e', edge='#d48280';
  poly(g,[[-101,-99],[-87,-96],[-74,34],[-91,34]],torii);
  poly(g,[[87,-96],[101,-99],[91,34],[74,34]],torii);
  poly(g,[[-126,-122],[-74,-112],[74,-112],[126,-122],[115,-103],[72,-96],[-72,-96],[-115,-103]],torii,edge,2);
  poly(g,[[-94,-80],[94,-80],[96,-66],[-96,-66]],torii);
  g.restore();
  // Branches and drifting petals frame the scene.
  line(g,[[1600,105],[1480,130],[1390,205],[1325,280]],'#30223d',17);
  line(g,[[1490,125],[1415,95],[1350,50]],'#30223d',9);
  line(g,[[1400,195],[1490,202],[1550,240]],'#30223d',7);
  for(let i=0;i<175;i++){
    const x=1290+rand()*310,y=35+rand()*260;
    if(rand()>.23){g.fillStyle=['#d68b9c','#eca8b0','#bd7895'][i%3];g.beginPath();g.ellipse(x,y,4+rand()*5,2+rand()*3,rand()*3,0,Math.PI*2);g.fill();}
  }
  for(let i=0;i<28;i++){const x=rand()*1400,y=250+rand()*430;line(g,[[x,y],[x+7,y-4]],'#e8a4ac90',3);}
  caption(g,'MOON SHRINE','DUSK PASS  /  02','#c5a8b9');
  return c;
}
export function arcadeOverworld() {
  const [c,out]=canvas();
  const small=document.createElement('canvas');small.width=320;small.height=180;
  const g=small.getContext('2d');
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);};
  rect(0,0,320,180,'#304d46');
  let seed=7;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let y=0;y<180;y+=4)for(let x=0;x<320;x+=4){
    const n=rand();if(n>.6)rect(x,y,2,1,n>.85?'#52735a':'#3a5b4b');
  }
  // River and stepping banks across the map.
  for(let x=0;x<320;x++){
    const y=Math.round(102+19*Math.sin(x*.034)+9*Math.sin(x*.068));
    rect(x,y-3,1,24,'#81916a');rect(x,y,1,18,'#376f7c');
    if(x%7<3)rect(x,y+4+(x%5)*2,2,1,'#69a0a1');
  }
  for(let y=40;y<153;y++){
    const x=Math.round(211+20*Math.sin(y*.047));
    rect(x-5,y,12,1,'#8b7958');rect(x-3,y,8,1,'#b49b6c');
  }
  const tree=(x,y)=>{
    rect(x-1,y+5,3,5,'#5b4937');rect(x-6,y-1,13,7,'#243f36');
    rect(x-5,y-5,11,7,'#315b40');rect(x-3,y-8,7,6,'#47764c');rect(x-2,y-7,3,2,'#638952');
  };
  for(let i=0;i<78;i++){
    const x=Math.floor(rand()*320),y=Math.floor(rand()*170)+5;
    if(Math.abs(x-(211+20*Math.sin(y*.047)))>24 && Math.abs(y-(102+19*Math.sin(x*.034)+9*Math.sin(x*.068)))>22 && (x<155||y>145))tree(x,y);
  }
  // Castle, bridge and a tiny player marker.
  rect(228,34,39,24,'#687477');rect(231,30,33,24,'#b1b3a0');
  for(const x of [228,241,254]){rect(x,24,10,20,'#d0c8aa');rect(x-1,21,12,5,'#6a7576');rect(x+3,29,3,5,'#495760');}
  rect(244,44,7,10,'#48545b');rect(237,19,1,8,'#d3b176');rect(238,19,8,3,'#bd6958');
  const by=Math.round(102+19*Math.sin(215*.034)+9*Math.sin(215*.068));
  rect(207,by-3,12,25,'#594e3d');for(let y=by-2;y<by+22;y+=3)rect(208,y,10,2,'#b39566');
  rect(190,70,5,4,'#e6c39b');rect(189,68,7,3,'#d7a65f');rect(189,74,7,5,'#a96150');rect(190,79,2,3,'#343e45');rect(194,79,2,3,'#343e45');
  out.imageSmoothingEnabled=false;out.drawImage(small,0,0,1600,900);
  caption(out,'ARCADE OVERWORLD','RPG FIELD MAP  /  03','#c9d1a3');
  return c;
}
