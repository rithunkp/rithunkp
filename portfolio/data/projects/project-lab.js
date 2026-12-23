// Illustrative, local simulations. No model or production service is invoked.
const demos = {
  'downtime-arbiter': {
    title: 'Downtime decision console', intro: 'Adjust the maintenance and production signals to explore an illustrative arbitration decision.',
    fields: [['risk','Failure risk',0,100,68,'%'],['urgency','Production urgency',0,100,75,'%']],
    run: ({risk,urgency}) => {
      const urgent = risk >= 75, defer = !urgent && urgency >= 65 && risk < 55;
      const horizon = urgent ? 'Now' : defer ? '+72h' : '+24h';
      return { result: 'Schedule · '+horizon, detail: urgent ? 'High risk overrides production urgency in this example.' : defer ? 'The example defers maintenance while production is urgent.' : 'The example balances both signals with a near-term slot.',
        nodes: ['Maintenance: '+risk+'%','Production: '+urgency+'%','Arbiter: '+horizon], meter: risk };
    }
  },
  openadapt: {
    title: 'Curriculum simulator', intro: 'Explore how a training controller could advance an agent through incident-triage tiers.',
    fields: [['tier','Current tier',1,5,2,''],['score','Recent solve rate',0,100,82,'%']],
    run: ({tier,score}) => {
      const next = Math.min(5, tier + (score >= 80 ? 1 : 0));
      return {result: next > tier ? 'Advance to tier '+next : 'Continue at tier '+next, detail: next > tier ? 'The illustrative 80% threshold has been met.' : 'The controller retains the current tier for more practice.',
        nodes:['Generate tier '+tier,'Validate scenario','Curriculum: '+next],meter:score};
    }
  },
  deltashot: {
    title: 'Reference codec bench', intro: 'Change screenshot similarity to see an illustrative choice between reference and standalone compression.',
    fields: [['similarity','Reference similarity',0,100,78,'%']],
    run: ({similarity}) => {
      const ref = similarity >= 40, saving = ref ? Math.round(similarity * .62) : 0;
      return {result:ref ? 'Reference-conditioned' : 'Standalone fallback',detail:ref ? 'Shared regions can reduce redundant information in this illustrative model.' : 'An unrelated reference is discarded in this example.',
        nodes:['Frame pair','Similarity: '+similarity+'%',ref ? 'Delta codec' : 'Standalone codec'],meter:saving,meterLabel:'Illustrative redundancy reduction'};
    }
  },
  recall: {
    title: 'Memory gate', intro: 'Adjust three simulated agent votes to see whether a frame is stored, reviewed or skipped.',
    fields: [['novelty','Novelty score',0,100,74,'%'],['agreement','Agent agreement',0,100,85,'%']],
    run: ({novelty,agreement}) => {
      const decision = agreement < 60 ? 'Review' : novelty >= 65 ? 'Store' : 'Skip';
      return {result:decision,detail:decision==='Review' ? 'Disagreement sends the frame to a review queue.' : decision==='Store' ? 'A novel frame enters memory.' : 'A familiar frame is omitted in this example.',
        nodes:['Frame','Three agents',decision+' memory'],meter:novelty};
    }
  },
  'github-codebase-rag-assistant': {
    title: 'Retrieval playground', intro: 'Choose a sample question to trace retrieval through a small, illustrative code index.',
    fields: [['query','Question',['Where is authentication handled?','How are documents indexed?','Where is the API configured?'],0]],
    run: ({query}) => {
      const hits = [['auth/session.py','session validation'],['index/build.py','chunking and embeddings'],['config/api.py','API configuration']];
      const index = ['Where is authentication handled?','How are documents indexed?','Where is the API configured?'].indexOf(query);
      const hit = hits[Math.max(0,index)];
      return {result:'Retrieved · '+hit[0],detail:'Example match for '+hit[1]+'. A generator would use the retrieved context to answer.',
        nodes:['Query','Vector search',hit[0]],meter:90};
    }
  },
  'urban-complaint-ml': {
    title: 'Municipal triage desk', intro: 'Route a sample civic complaint through an illustrative prioritization workflow.',
    fields: [['category','Complaint type',['Water leak','Road damage','Waste collection'],0],['severity','Severity',1,5,4,' / 5']],
    run: ({category,severity}) => {
      const teams = {'Water leak':'Water services','Road damage':'Road maintenance','Waste collection':'Sanitation'};
      const priority = severity >= 4 ? 'High' : severity >= 2 ? 'Standard' : 'Low';
      return {result:priority+' priority · '+teams[category],detail:'The example routes the complaint by category and severity.',
        nodes:[category,'Severity '+severity,teams[category]],meter:severity*20};
    }
  },
  'campus-assistant': {
    title: 'Campus signal simulator', intro: 'Select a simulated gesture to follow a kiosk message to a campus node.',
    fields: [['gesture','Gesture',['Open palm','Point right','Closed fist'],0]],
    run: ({gesture}) => {
      const routes = {'Open palm':['Campus help','help desk'],'Point right':['Classroom request','classroom node'],'Closed fist':['Cancel request','kiosk']};
      const [action,node] = routes[gesture];
      return {result:action,detail:'Illustrative MQTT routing to the '+node+'. No camera or device is connected.',
        nodes:[gesture,'MQTT message',node],meter:100};
    }
  }
};

const id = location.pathname.split('/').pop().replace(/\.html$/,'');
const demo = demos[id], host = document.getElementById('lab');
if (demo && host) {
  const el = (tag, cls, text) => { const n=document.createElement(tag); if(cls)n.className=cls; if(text!==undefined)n.textContent=text; return n; };
  host.append(el('div','eyebrow','INTERACTIVE LAB / SIMULATION'),el('h2','',demo.title),el('p','lab-intro',demo.intro));
  const controls=el('div','lab-controls'), form=el('form','lab-form');
  const inputs={};
  for (const [key,label,min,max,initial,unit] of demo.fields) {
    const wrap=el('label','lab-field'), name=el('span','field-name',label);
    const input=el(Array.isArray(min)?'select':'input','');
    if(Array.isArray(min)) { for (const [i,v] of min.entries()) { const o=el('option','',v); o.value=v; o.defaultSelected=i===max; input.append(o); } input.selectedIndex=max; }
    else { input.type='range'; input.min=min; input.max=max; input.defaultValue=initial; input.value=initial; }
    const value=el('span','field-value');
    const update=()=>{value.textContent=Array.isArray(min)?input.value:input.value+unit;};
    input.addEventListener('input',update); update();
    wrap.append(name,value,input); form.append(wrap); inputs[key]=input;
  }
  const reset=el('button','lab-reset','Reset scenario'); reset.type='button';
  const result=el('div','lab-result'); result.setAttribute('aria-live','polite');
  function render() {
    const values={};
    for (const [key,,min] of demo.fields) values[key]=Array.isArray(min)?inputs[key].value:Number(inputs[key].value);
    const out=demo.run(values);
    const flow=el('div','lab-flow');
    for (const n of out.nodes) flow.append(el('span','flow-node',n));
    const meter=el('progress','lab-meter'); meter.max=100; meter.value=out.meter; meter.setAttribute('aria-label',out.meterLabel||'Scenario signal');
    result.replaceChildren(flow,el('strong','result-title',out.result),el('p','',out.detail),meter);
    if(out.meterLabel) result.append(el('small','',out.meterLabel));
  }
  form.addEventListener('input',render); form.addEventListener('change',render);
  form.addEventListener('submit',e=>e.preventDefault());
  reset.addEventListener('click',()=>{form.reset(); for(const i of Object.values(inputs))i.dispatchEvent(new Event('input')); render();});
  controls.append(form,reset); host.append(controls,result); render();
}
