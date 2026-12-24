// Original, deterministic desktop artwork. All three designs are drawn at 1600 × 900.
function surface() {
  const canvas = document.createElement('canvas');
  canvas.width = 1600; canvas.height = 900;
  return [canvas, canvas.getContext('2d')];
}
function line(g, points, color, width = 1) {
  g.beginPath(); g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.strokeStyle = color; g.lineWidth = width; g.stroke();
}
function label(g, title, sub, x = 42, y = 815, ink = '#d2d7b9') {
  g.fillStyle = ink; g.font = 'bold 17px Consolas, monospace'; g.fillText('ITZRICK / ' + title, x, y);
  g.font = '12px Consolas, monospace'; g.fillText(sub, x, y + 21);
}
export function signalScope() {
  const [c, g] = surface();
  const bg = g.createRadialGradient(810, 370, 40, 800, 430, 990);
  bg.addColorStop(0, '#183c30'); bg.addColorStop(.65, '#10291f'); bg.addColorStop(1, '#081810');
  g.fillStyle = bg; g.fillRect(0, 0, 1600, 900);
  for (let x = 0; x < 1600; x += 40) line(g, [[x,0],[x,900]], x % 160 === 0 ? '#719b6660' : '#719b6628');
  for (let y = 0; y < 900; y += 40) line(g, [[0,y],[1600,y]], y % 160 === 0 ? '#719b6660' : '#719b6628');
  const wave = (offset, alpha, phase) => {
    g.beginPath();
    for (let x = 0; x <= 1600; x += 3) {
      const envelope = .35 + .65 * Math.pow(Math.sin(x * .0022 + .3), 2);
      const y = 440 + offset + envelope * (94 * Math.sin(x * .012 + phase) + 28 * Math.sin(x * .034 + phase));
      if (!x) g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.strokeStyle = alpha; g.stroke();
  };
  g.save(); g.shadowColor = '#83ef87'; g.shadowBlur = 14; g.lineWidth = 3;
  wave(0, '#a7ee92', 0); g.restore();
  g.lineWidth = 1; wave(130, '#d6a35890', 1.8);
  for (let x = 80; x < 1600; x += 160) {
    line(g, [[x-5,440],[x+5,440]], '#c4e4a780');
    line(g, [[x,435],[x,445]], '#c4e4a780');
  }
  g.fillStyle = '#081810b0'; g.fillRect(30,777,345,64);
  label(g, 'SIGNAL SCOPE', 'OSCILLOSCOPE  /  CH 01', 44, 802, '#a9d299');
  return c;
}
export function draftingDesk() {
  const [c, g] = surface();
  const bg = g.createLinearGradient(0,0,1600,900);
  bg.addColorStop(0,'#e0d0ac'); bg.addColorStop(.5,'#cbb88e'); bg.addColorStop(1,'#aa946e');
  g.fillStyle = bg; g.fillRect(0,0,1600,900);
  for (let x=0;x<1600;x+=25) line(g,[[x,0],[x,900]], x%125===0?'#735f4260':'#806b4728');
  for (let y=0;y<900;y+=25) line(g,[[0,y],[1600,y]], y%125===0?'#735f4260':'#806b4728');
  g.save(); g.translate(850,430); g.rotate(-.055);
  const ink='#655238a0', faint='#65523855';
  for (const r of [95,150,208,250]) {
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=ink;g.lineWidth=r===150?3:1;g.stroke();
  }
  line(g,[[-370,0],[370,0]],ink,2);line(g,[[0,-320],[0,320]],ink,2);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18, r=250;
    line(g,[[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+12),Math.sin(a)*(r+12)]],ink,2);
  }
  const pts=[];
  for(let i=0;i<=6;i++){const a=i*Math.PI/3;pts.push([Math.cos(a)*150,Math.sin(a)*150]);}
  line(g,pts,ink,3);
  line(g,[[-290,-170],[-340,-215],[-500,-215]],faint,2);
  line(g,[[230,130],[330,210],[490,210]],faint,2);
  g.restore();
  g.strokeStyle='#6c593d80';g.lineWidth=2;g.strokeRect(22,22,1556,856);
  g.fillStyle='#d8c7a2';g.fillRect(35,772,360,65);
  label(g,'DRAFTING DESK','MECHANICAL STUDY  /  02',44,802,'#58472e');
  return c;
}
export function cloudKingdom() {
  const [c, out] = surface();
  const small=document.createElement('canvas');small.width=320;small.height=180;
  const g=small.getContext('2d');
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const sky=['#17243c','#263655','#384b6c','#52677e','#72858f','#9aa39a','#c3b999','#dec8a2'];
  sky.forEach((col,i)=>rect(0,i*14,320,15,col));
  let seed=83;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  // Pixel clouds, drawn as stepped banks instead of soft airbrush shapes.
  for(const [cx,cy,w] of [[62,61,70],[174,42,53],[278,70,62]]){
    rect(cx-w/2,cy,w,8,'#aab7b5');rect(cx-w/2+8,cy-8,w-16,8,'#c2c9bd');
    rect(cx-w/2+18,cy-14,w-36,6,'#d7d6c3');rect(cx-w/2+5,cy+8,w-10,4,'#8199a0');
  }
  // Quiet, distant floating islands and little waterfalls.
  const island=(x,y,w,col)=>{
    rect(x,y,w,8,col);rect(x+6,y-5,w-12,5,col);rect(x+12,y+8,w-24,5,'#263c4a');
    rect(x+w*.38,y+13,w*.24,12,'#627f83');rect(x+w*.42,y+25,w*.16,8,'#87a49a');
  };
  island(16,101,93,'#536d64');island(210,96,82,'#50685d');
  // Main island, old stone keep, and small garden lights.
  rect(45,131,232,12,'#4d6259');rect(57,124,207,8,'#74806a');
  rect(104,102,75,27,'#9f997c');rect(114,91,55,11,'#c8b68b');
  rect(96,107,10,22,'#706f68');rect(178,107,10,22,'#706f68');
  rect(123,110,9,10,'#f0cf91');rect(151,110,9,10,'#f0cf91');
  rect(133,117,16,12,'#46515a');rect(128,84,26,8,'#786f61');rect(138,77,7,7,'#d3aa70');
  for(let i=0;i<42;i++){
    const x=Math.floor(55+rand()*210),y=Math.floor(123+rand()*17);
    rect(x,y,2,2,i%3===0?'#d4b478':'#889574');
  }
  // Tiny footpath and lantern dots connect the floating isles.
  for(let i=0;i<16;i++){
    const t=i/15,x=100+t*112,y=104-Math.sin(t*Math.PI)*18;
    rect(x,y,3,2,i%2?'#c9a87c':'#879b95');
  }
  rect(0,158,320,22,'#172a39');rect(0,154,320,4,'#354b54');
  for(let i=0;i<19;i++){
    const x=Math.floor(rand()*320),y=Math.floor(160+rand()*18);
    if(rand()>.32)rect(x,y,2,1,i%2?'#d7b476':'#849b9b');
  }
  out.imageSmoothingEnabled=false;out.drawImage(small,0,0,1600,900);
  label(out,'CLOUD KINGDOM','FLOATING ISLES  /  04',42,815,'#e4d5b2');
  return c;
}
