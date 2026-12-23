import {h,setupRoot} from './projects.kit.js';
export {h};
export function studio(root,ctx,{code,title,subtitle}) {
  const bag=setupRoot(root); root.classList.add('studio-app');
  const head=h('header',{class:'studio-head'},h('span',{class:'studio-code',text:code}),
    h('div',{},h('div',{class:'studio-kicker',text:'ITZRICK XP / SYSTEM TOOLS'}),h('h1',{text:title}),h('p',{text:subtitle})));
  const body=h('div',{class:'studio-body xp-scroll'}); root.append(head,body);
  return {bag,body,unmount(){bag.dispose();}};
}
export function button(label,fn,cls='xp-btn') {
  return h('button',{type:'button',class:cls,text:label,onclick:fn});
}
export function section(title,...content) {
  return h('section',{class:'studio-section'},h('h2',{text:title}),...content);
}
export const REPOS = {
  swaram:'swaram', 'downtime-arbiter':'downtime-arbiter',openadapt:'open-adapt',deltashot:'deltashot',recall:'recall',
  'github-codebase-rag-assistant':'RAG-Codebase','urban-complaint-ml':'Urban-Complaint-ML','campus-assistant':'campus-assistant'
};
export const repoUrl = id => REPOS[id] ? 'https://github.com/rithunkp/'+REPOS[id] : '';
