import { signalScope, draftingDesk, pixelCoast } from './wallpaper-art.js';
import { mechaHangar, moonShrine, arcadeOverworld } from './game-wallpaper-art.js';
export const WALLPAPERS=[
  {id:'hill',name:'Classic Hill',description:'The original animated landscape.'},
  {id:'atlas',name:'Contour Atlas',description:'An ink-blue topographic field drawing.'},
  {id:'scope',name:'Signal Scope',description:'A phosphor-green oscilloscope trace.'},
  {id:'draft',name:'Drafting Desk',description:'A warm mechanical drawing on graph paper.'},
  {id:'coast',name:'Pixel Coast',description:'A pixel-art shoreline at dusk.'},
  {id:'mecha',name:'Mecha Hangar',description:'A cel-shaded machine in its service bay.'},
  {id:'shrine',name:'Moon Shrine',description:'An anime-inspired shrine at violet dusk.'},
  {id:'overworld',name:'Arcade Overworld',description:'A 16-bit RPG field map with a castle and river.'},
];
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
const cache = new Map();
export function makeWallpaper(id) {
  if (!cache.has(id)) {
    const draw = { atlas, scope: signalScope, draft: draftingDesk, coast: pixelCoast, mecha: mechaHangar, shrine: moonShrine, overworld: arcadeOverworld }[id] || atlas;
    cache.set(id, draw());
  }
  return cache.get(id);
}
