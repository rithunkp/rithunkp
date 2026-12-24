// Procedural, non-musical desert ambience. Audio starts only from a user gesture.
export function createDuneAudio(){
 let ctx=null,master=null,windGain=null,windFilter=null,noiseSource=null,muted=false,lastGust=0;
 try{muted=localStorage.getItem('itzrick.duneMuted')==='1';}catch(_){}
 function ensure(){
  if(ctx)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  ctx=new C();master=ctx.createGain();master.gain.value=muted?0:0.17;master.connect(ctx.destination);
  const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0);
  let low=0;for(let i=0;i<data.length;i++){low=low*0.985+(Math.random()*2-1)*0.015;data[i]=low*4;}
  noiseSource=ctx.createBufferSource();noiseSource.buffer=buffer;noiseSource.loop=true;
  windFilter=ctx.createBiquadFilter();windFilter.type='bandpass';windFilter.frequency.value=210;windFilter.Q.value=0.36;
  windGain=ctx.createGain();windGain.gain.value=0.16;noiseSource.connect(windFilter).connect(windGain).connect(master);noiseSource.start();
 }
 async function resume(){ensure();if(ctx&&ctx.state==='suspended')try{await ctx.resume();}catch(_){} }
 function setMuted(value){muted=!!value;try{localStorage.setItem('itzrick.duneMuted',muted?'1':'0');}catch(_){}
  if(master&&ctx)master.gain.setTargetAtTime(muted?0:0.17,ctx.currentTime,0.08);}
 function toggle(){setMuted(!muted);if(!muted)resume();return muted;}
 function getMuted(){return muted;}
 function gust(value,now){if(!ctx||ctx.state!=='running'||now-lastGust<0.16)return;lastGust=now;
  windFilter.frequency.setTargetAtTime(125+value*290,ctx.currentTime,0.28);windGain.gain.setTargetAtTime(0.085+value*0.12,ctx.currentTime,0.34);}
 function transient(kind){
  if(!ctx||ctx.state!=='running'||muted)return;
  const t=ctx.currentTime,amp=ctx.createGain(),duration=kind==='worm'?2.9:kind==='impact'?0.48:0.75,peak=kind==='worm'?0.33:kind==='impact'?0.19:0.12;
  amp.gain.setValueAtTime(0.0001,t);amp.gain.exponentialRampToValueAtTime(peak,t+0.22);amp.gain.exponentialRampToValueAtTime(0.0001,t+duration);amp.connect(master);
  const osc=ctx.createOscillator(),filter=ctx.createBiquadFilter();osc.type=kind==='worm'?'sawtooth':'sine';
  osc.frequency.setValueAtTime(kind==='worm'?34:kind==='impact'?58:70,t);osc.frequency.exponentialRampToValueAtTime(kind==='worm'?17:kind==='impact'?24:42,t+(kind==='worm'?2.1:0.52));
  filter.type='lowpass';filter.frequency.value=kind==='worm'?145:kind==='impact'?110:260;osc.connect(filter).connect(amp);osc.start(t);osc.stop(t+duration+0.1);
  if(kind==='worm'||kind==='impact'){
   const source=ctx.createBufferSource(),band=ctx.createBiquadFilter(),call=ctx.createGain();source.buffer=noiseSource.buffer;band.type='bandpass';band.frequency.setValueAtTime(380,t);band.frequency.exponentialRampToValueAtTime(105,t+2.5);band.Q.value=0.7;
   call.gain.setValueAtTime(0.001,t);call.gain.exponentialRampToValueAtTime(0.23,t+0.35);call.gain.exponentialRampToValueAtTime(0.0001,t+2.7);source.connect(band).connect(call).connect(master);source.start(t);source.stop(t+2.8);
  }
 }
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden&&ctx.state==='running')ctx.suspend();});
 return {resume,setMuted,toggle,getMuted,gust,transient};
}
