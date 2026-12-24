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
export function lanternDistrict() {
  const [c,g]=canvas();
  const sky=g.createLinearGradient(0,0,0,900);
  sky.addColorStop(0,'#182342');sky.addColorStop(.42,'#39405f');sky.addColorStop(.73,'#876477');sky.addColorStop(1,'#d18a7a');
  g.fillStyle=sky;g.fillRect(0,0,1600,900);
  const halo=g.createRadialGradient(1120,198,20,1120,198,260);
  halo.addColorStop(0,'#f2d9b59c');halo.addColorStop(1,'#f2d9b500');g.fillStyle=halo;g.fillRect(820,0,620,460);
  g.fillStyle='#efdfc0';g.beginPath();g.arc(1120,198,76,0,Math.PI*2);g.fill();
  g.fillStyle='#777080';g.beginPath();g.arc(1152,178,68,0,Math.PI*2);g.fill();
  let seed=61;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<150;i++){
    const x=rand()*1600,y=rand()*390;
    g.fillStyle='rgba(245,224,199,'+(.28+rand()*.58)+')';g.fillRect(x,y,1+rand()*2,1+rand()*2);
  }
  const ridge=(base,amp,phase,fill)=>{
    g.beginPath();g.moveTo(0,900);g.lineTo(0,base);
    for(let x=0;x<=1600;x+=10)g.lineTo(x,base+amp*Math.sin(x*.004+phase)+amp*.28*Math.sin(x*.011+phase*2));
    g.lineTo(1600,900);g.closePath();g.fillStyle=fill;g.fill();
  };
  ridge(420,36,1.1,'#49435c');ridge(494,42,2.4,'#35374f');
  // Canal and reflected windows form the foreground light path.
  g.fillStyle='#29364c';g.fillRect(0,610,1600,290);
  const water=g.createLinearGradient(0,610,0,900);water.addColorStop(0,'#465064');water.addColorStop(.34,'#333e56');water.addColorStop(1,'#202c43');
  g.fillStyle=water;g.fillRect(0,610,1600,290);
  for(let i=0;i<90;i++){
    const x=rand()*1600,y=635+rand()*245,w=14+rand()*78;
    g.fillStyle=['#d89178','#e5bb8a','#86788d'][i%3];g.globalAlpha=.12+rand()*.25;g.fillRect(x,y,w,1+rand()*2);
  }
  g.globalAlpha=1;
  // Canal-side houses, each with different roofline and warm windows.
  const house=(x,y,w,h,wall,roof,seedShift)=>{
    g.fillStyle=wall;g.fillRect(x,y,w,h);
    poly(g,[[x-14,y+4],[x+w*.16,y-24],[x+w*.56,y-18],[x+w+12,y+3],[x+w-1,y+10],[x+w*.52,y-7],[x+4,y+12]],roof,'#302b43',3);
    g.fillStyle='#51445a';g.fillRect(x+w*.65,y-15,w*.12,15);
    for(let wx=x+15;wx<x+w-10;wx+=31){
      g.fillStyle='#f3ca8b';g.fillRect(wx,y+20,w>180?12:9,18);
      g.fillStyle='#ffdfa4';g.fillRect(wx+3,y+22,3,13);
    }
    g.fillStyle='#342f45';g.fillRect(x+8,y+h-24,w-16,24);
    g.fillStyle='#d89c69';g.fillRect(x+12,y+h-20,4,15);
  };
  house(45,424,254,230,'#554759','#302c47',0);
  house(304,462,196,194,'#614b59','#3c344b',1);
  house(1040,436,240,218,'#56485a','#322d48',2);
  house(1288,391,269,263,'#4a4359','#2b2b43',3);
  // A low arched footbridge connects both banks.
  g.beginPath();g.moveTo(505,633);g.quadraticCurveTo(792,518,1090,633);g.lineTo(1090,649);g.quadraticCurveTo(792,557,505,649);g.closePath();
  g.fillStyle='#66525a';g.fill();g.strokeStyle='#c08b70';g.lineWidth=3;g.stroke();
  line(g,[[510,628],[1085,628]],'#e0b17c',4);
  for(let x=550;x<1080;x+=64){line(g,[[x,624],[x,650]],'#ba8b70',2);}
  // Paper lanterns above the walkways and their small pools of light.
  for(const [x,y,s] of [[340,396,1],[785,430,.85],[1010,388,1.1],[1340,340,.8],[1480,490,.72]]){
    g.save();g.translate(x,y);g.scale(s,s);
    const glow=g.createRadialGradient(0,0,2,0,0,86);glow.addColorStop(0,'#f4b97753');glow.addColorStop(1,'#f4b97700');
    g.fillStyle=glow;g.fillRect(-90,-90,180,180);
    line(g,[[0,-44],[0,-28]],'#342c42',3);
    g.fillStyle='#e8b477';g.beginPath();g.ellipse(0,-12,15,22,0,0,Math.PI*2);g.fill();
    g.fillStyle='#ffe0a4';g.fillRect(-2,-29,4,34);line(g,[[-13,-12],[13,-12]],'#a96d62',2);
    g.restore();
  }
  // A few drifting petals and foreground branches, kept quiet around the focal canal.
  line(g,[[0,240],[90,257],[170,300],[231,353]],'#29283e',13);
  line(g,[[69,254],[113,217],[170,196]],'#29283e',7);
  for(let i=0;i<44;i++){
    const x=rand()*1600,y=270+rand()*370;
    g.fillStyle=['#d6939c','#e7b2a8','#bd8199'][i%3];g.beginPath();g.ellipse(x,y,3+rand()*3,2+rand()*2,rand()*3,0,Math.PI*2);g.fill();
  }
  caption(g,'LANTERN DISTRICT','CANAL WALK  /  05','#e7c0a4');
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
