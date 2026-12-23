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
export function pixelCoast() {
  const [c, out] = surface();
  const small=document.createElement('canvas');small.width=320;small.height=180;
  const g=small.getContext('2d');
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const sky=['#202b4b','#30375c','#49436b','#675079','#90627f','#b57c83','#d69987','#eab38e'];
  sky.forEach((col,i)=>rect(0,i*14,320,15,col));
  // The stepped sun and its reflection share the same pixel grid as the shore.
  g.fillStyle='#ffd39b';g.beginPath();g.arc(228,73,25,0,Math.PI*2);g.fill();
  for(let y=89;y<112;y+=5)rect(197,y,62,2,'#b57c83');
  const ridge=(base,amp,phase,col)=>{
    for(let x=0;x<320;x+=2){
      const y=Math.round((base+amp*Math.sin(x*.035+phase)+amp*.35*Math.sin(x*.087+phase))/2)*2;
      rect(x,y,2,180-y,col);
    }
  };
  ridge(91,7,1,'#665878');ridge(99,8,3,'#464665');
  rect(0,112,320,68,'#344768');
  for(let y=115;y<180;y+=4)for(let x=0;x<320;x+=8){
    const n=Math.sin(x*1.71+y*2.31);
    if(n>.25)rect(x+Math.round(n*3),y,2+Math.round((n+1)*3),1,n>.75?'#667b90':'#465e7b');
    if(Math.abs(x-228)<(y-105)*.7 && n>-.2)rect(x,y,5,1,'#d39683');
  }
  ridge(154,12,5,'#283952');ridge(169,9,2,'#1e2d43');
  out.imageSmoothingEnabled=false;out.drawImage(small,0,0,1600,900);
  label(out,'PIXEL COAST','DUSK STUDY  /  03',42,815,'#e5c5a2');
  return c;
}
