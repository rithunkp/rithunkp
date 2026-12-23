export const WALLPAPERS=[
  {id:'hill',name:'Classic Hill',description:'The original animated landscape.'},
  {id:'studio',name:'Copper Studio',description:'Warm copper traces and a quiet studio grid.'},
  {id:'atlas',name:'Contour Atlas',description:'An ink-blue topographic field drawing.'},
];
function copper(){
  const c=document.createElement('canvas');c.width=1600;c.height=900;
  const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,1450,900);grad.addColorStop(0,'#65432d');grad.addColorStop(.58,'#382a22');grad.addColorStop(1,'#211c1a');
  g.fillStyle=grad;g.fillRect(0,0,1600,900);
  const glow=g.createRadialGradient(1140,190,0,1140,190,800);glow.addColorStop(0,'#c5884750');glow.addColorStop(1,'#00000000');g.fillStyle=glow;g.fillRect(0,0,1600,900);
  g.lineWidth=1;g.strokeStyle='#e8b97c1d';
  for(let x=0;x<1600;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,900);g.stroke();}
  for(let y=0;y<900;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(1600,y);g.stroke();}
  g.strokeStyle='#d4a36352';g.lineWidth=2;
  for(let i=0;i<16;i++){
    const x=i<8?0:1600,d=i<8?1:-1,y=55+(i%8)*108,len=100+(i%4)*42;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+d*len,y);g.lineTo(x+d*(len+48),y+48);g.lineTo(x+d*(len+105),y+48);g.stroke();
    g.beginPath();g.arc(x+d*(len+105),y+48,4,0,Math.PI*2);g.stroke();
  }
  g.fillStyle='#e5bc8390';g.font='bold 15px Consolas, monospace';g.fillText('ITZRICK / COPPER STUDIO',42,800);
  g.font='11px Consolas, monospace';g.fillText('DESKTOP  /  RITHUN K P',42,820);
  return c;
}
// Deterministic contour lines from a hand-tuned scalar field using marching squares.
function atlas(){
  const c=document.createElement('canvas');c.width=1600;c.height=900;
  const g=c.getContext('2d'), bg=g.createLinearGradient(0,0,1600,900);
  bg.addColorStop(0,'#243a43');bg.addColorStop(1,'#101f28');g.fillStyle=bg;g.fillRect(0,0,1600,900);
  const field=(x,y)=>1.6*Math.sin(x*.004+y*.002)+1.15*Math.cos(y*.007-x*.002)
    +.55*Math.sin(x*.009-y*.006)+.36*Math.cos(x*.014+y*.011);
  const step=16, cols=101, rows=58, z=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>field(i*step,j*step)));
  for(let k=-34;k<=34;k++){
    const level=k*.11;g.beginPath();
    for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
      const x=i*step,y=j*step, v=[z[j][i],z[j][i+1],z[j+1][i+1],z[j+1][i]];
      const p=[[x,y],[x+step,y],[x+step,y+step],[x,y+step]], hits=[];
      for(let e=0;e<4;e++){const n=(e+1)%4;if((v[e]<level)===(v[n]<level))continue;
        const t=(level-v[e])/(v[n]-v[e]);hits.push([p[e][0]+t*(p[n][0]-p[e][0]),p[e][1]+t*(p[n][1]-p[e][1])]);}
      for(let n=0;n+1<hits.length;n+=2){g.moveTo(...hits[n]);g.lineTo(...hits[n+1]);}
    }
    g.strokeStyle=k%5===0?'#a5b6a5a0':'#83a69c60';g.lineWidth=k%5===0?1.8:1;g.stroke();
  }
  g.strokeStyle='#a9bab32e';g.lineWidth=1;
  for(let x=40;x<1600;x+=80){g.beginPath();g.moveTo(x,0);g.lineTo(x,900);g.stroke();}
  for(let y=40;y<900;y+=80){g.beginPath();g.moveTo(0,y);g.lineTo(1600,y);g.stroke();}
  g.fillStyle='#14242ce8';g.fillRect(38,774,290,52);
  g.fillStyle='#cbd4be';g.font='bold 15px Consolas, monospace';g.fillText('ITZRICK / CONTOUR ATLAS',50,795);
  g.font='11px Consolas, monospace';g.fillText('FIELD STUDY  /  01',50,815);
  return c;
}
export function makeWallpaper(id){return id==='atlas'?atlas():copper();}
