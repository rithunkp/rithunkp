const language=document.querySelector('#language'), outcome=document.querySelector('#outcome');
const flow=document.querySelector('#flow'), result=document.querySelector('#result'), counts=document.querySelector('#counts');
let totals={confirmed:0,declined:0,retry:0};
function draw(){
  counts.textContent='Confirmed '+totals.confirmed+' · Declined '+totals.declined+' · Retry '+totals.retry;
}
document.querySelector('#simulate').addEventListener('click',()=>{
  const v=outcome.value, retry=v==='No answer'||v==='Voicemail';
  totals[retry?'retry':v.toLowerCase()]++;
  flow.replaceChildren(...[language.value,'Voice response',retry?'Retry queue':v].map(t=>{
    const n=document.createElement('span');n.className='flow-node';n.textContent=t;return n;
  }));
  result.textContent=retry?'Queued for retry':'Recorded · '+v;draw();
});
document.querySelector('#reset').addEventListener('click',()=>{
  totals={confirmed:0,declined:0,retry:0};language.selectedIndex=outcome.selectedIndex=0;
  flow.replaceChildren();result.textContent='No responses yet';draw();
});
