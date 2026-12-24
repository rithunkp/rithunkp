export const WALLPAPERS=[
  {id:'hill',name:'Classic Hill',description:'The original ITZRICK XP grass landscape.'},
  {id:'hill-lite',name:'Classic Hill Lite',description:'The same grass landscape with fewer grass instances for smoother performance.'},
  {id:'atlas',name:'Contour Atlas',description:'An ink-blue topographic field drawing · Sunset theme.'},
  {id:'manga',name:'Ink Panels',description:'Black-and-white manga art · Day theme.',scope:'desktop'},
  {id:'frieren-cosmos',name:'Blue Hour',description:'Frieren beneath a bright, star-filled sky · Night theme.',scope:'desktop'},
  {id:'last-touch',name:'Last Touch',description:'A stadium lights-up moment, suspended above the pitch · Day theme.',scope:'desktop'},
  {id:'last-touch-mobile',name:'Last Touch · Mobile',description:'The raised hand, stadium glow, and a field-side palette · Day theme.',scope:'mobile'},
  {id:'stillwater-mobile',name:'Stillwater',description:'A quiet silhouette in silver grass · Day theme.',scope:'mobile'},
  {id:'launch-window-mobile',name:'Launch Window',description:'A winter road beneath a waiting rocket · Day theme.',scope:'mobile'},
];
function hillPreview(lite=false){
  const c=document.createElement('canvas');c.width=480;c.height=270;
  const g=c.getContext('2d'),sky=g.createLinearGradient(0,0,0,190);
  sky.addColorStop(0,'#3986cc');sky.addColorStop(.58,'#74b4e5');sky.addColorStop(1,'#c5e3ed');
  g.fillStyle=sky;g.fillRect(0,0,c.width,c.height);
  const cloud=(x,y,s)=>{
    g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(247,250,245,.9)';
    [[0,12,25],[25,0,29],[55,10,23],[82,15,17]].forEach(([cx,cy,r])=>{g.beginPath();g.arc(cx,cy,r,0,Math.PI*2);g.fill();});
    g.fillRect(0,12,84,17);g.restore();
  };
  cloud(42,48,.8);cloud(325,72,.62);cloud(202,28,.42);
  const hill=(color,y,amp,phase)=>{
    g.beginPath();g.moveTo(0,270);g.lineTo(0,y);
    for(let x=0;x<=480;x+=8)g.lineTo(x,y+Math.sin(x*.011+phase)*amp+Math.sin(x*.027-phase)*amp*.28);
    g.lineTo(480,270);g.closePath();g.fillStyle=color;g.fill();
  };
  hill('#547f68',157,14,1.1);hill('#377447',181,17,3.2);
  const ground=g.createLinearGradient(0,155,0,270);ground.addColorStop(0,'#55963b');ground.addColorStop(1,'#174d2b');
  g.beginPath();g.moveTo(0,270);g.lineTo(0,207);
  for(let x=0;x<=480;x+=6)g.lineTo(x,207+Math.sin(x*.009+1.7)*25+Math.sin(x*.022)*7);
  g.lineTo(480,270);g.closePath();g.fillStyle=ground;g.fill();
  let seed=8317;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const blades=lite?170:760;
  for(let i=0;i<blades;i++){
    const x=rnd()*480,y=212+rnd()*64,t=(y-212)/58,h=(4+rnd()*13)*t,w=.6+rnd()*1.1;
    g.strokeStyle=['#245d32','#347a3d','#79a944','#a4bc57'][Math.floor(rnd()*4)];g.lineWidth=w;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-2-rnd()*4,y-h*.55,x-2-rnd()*8,y-h);g.stroke();
  }
  const vignette=g.createRadialGradient(240,125,65,240,135,300);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#081c2630');
  g.fillStyle=vignette;g.fillRect(0,0,480,270);
  if(lite){g.fillStyle='rgba(14,39,44,.72)';g.fillRect(12,242,142,18);g.fillStyle='#e7f2dc';g.font='bold 9px Consolas,monospace';g.fillText('CLASSIC HILL / LITE',18,254);}
  return c;
}
const hillCache=hillPreview(false),hillLiteCache=hillPreview(true);
const imageSources={
  manga:['local','../assets/wallpapers/ink-panels.jpg'],
  'frieren-cosmos':['local','../assets/wallpapers/frieren-cosmos.jpeg'],
  'last-touch':['local','../assets/wallpapers/last-touch-desktop.png'],
  'last-touch-mobile':['local','../assets/wallpapers/last-touch-mobile.jpeg'],
  'stillwater-mobile':['local','../assets/wallpapers/blue-hour-mobile.jpeg'],
  'launch-window-mobile':['local','../assets/wallpapers/launch-window-mobile.jpeg'],
};
const imageCache=new Map();
function imageWallpaper(id){
  if(imageCache.has(id))return imageCache.get(id);
  const [,src]=imageSources[id];const img=new Image();img.src=new URL(src,import.meta.url).href;
  imageCache.set(id,img);return img;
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
  return c;
}
const atlasCache = atlas();
export function makeWallpaper(id) { return id==='hill'?hillCache:id==='hill-lite'?hillLiteCache:imageSources[id]?imageWallpaper(id):atlasCache; }
