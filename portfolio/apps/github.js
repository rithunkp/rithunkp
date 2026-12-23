import {studio,h,button,section,REPOS,repoUrl} from './studio-ui.js';
export default {
  id:'github',title:'GitHub Console',icon:'browser',size:[750,550],minSize:[350,300],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'GH',title:'GitHub Console',subtitle:'Public repositories · rithunkp'});
    const search=h('input',{class:'xp-input studio-input',type:'search',placeholder:'Search repositories','aria-label':'Search repositories'});
    const status=h('p',{class:'studio-muted',role:'status',text:'Loading GitHub repositories…'});
    const list=h('div',{class:'repo-list'}), detail=h('div',{class:'repo-detail'});
    const reload=button('Refresh',()=>load());
    ui.body.append(h('div',{class:'studio-toolbar'},search,reload),status,h('div',{class:'repo-layout'},list,detail));
    let repos=[], selected='', alive=true, request=0;
    function draw(){
      const q=search.value.toLowerCase();
      const filtered=repos.filter(r=>(r.name+' '+(r.description||'')+' '+(r.language||'')).toLowerCase().includes(q));
      list.replaceChildren();
      for(const r of filtered){
        const b=button(r.name,()=>{selected=r.name;draw();},'repo-item'+(selected===r.name?' selected':''));
        b.setAttribute('aria-pressed',String(selected===r.name)); list.append(b);
      }
      if(!filtered.length) list.append(h('p',{class:'studio-muted',text:'No matching repositories.'}));
      const r=filtered.find(x=>x.name===selected)||filtered[0]; selected=r?.name||'';
      detail.replaceChildren();
      if(!r)return;
      detail.append(section(r.name,h('p',{text:r.description||'Public repository.'}),
        h('p',{class:'studio-muted',text:[r.language,r.stargazers_count!==undefined?'★ '+r.stargazers_count:null].filter(Boolean).join(' · ')||'Project archive'}),
        h('a',{class:'studio-link',href:r.html_url,target:'_blank',rel:'noopener noreferrer',text:'Open on GitHub ↗'})));
      // Repaint selection after selecting the first result.
      [...list.querySelectorAll('.repo-item')].forEach(b=>{const on=b.textContent===selected;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
    }
    async function load(){
      const ticket=++request; reload.disabled=true;status.textContent='Loading GitHub repositories…';
      try{
        const response=await fetch('https://api.github.com/users/rithunkp/repos?per_page=100&sort=updated');
        if(!response.ok)throw Error('GitHub returned '+response.status);
        const data=await response.json(); if(!alive||ticket!==request)return;
        repos=data.filter(r=>!r.fork&&!r.private).map(r=>({name:r.name,description:r.description,language:r.language,stargazers_count:r.stargazers_count,html_url:r.html_url}));
        status.textContent=repos.length+' public repositories · live GitHub data';
      }catch{
        if(!alive||ticket!==request)return;
        repos=Object.keys(REPOS).map(id=>({name:REPOS[id],html_url:repoUrl(id)}));
        status.textContent='GitHub is unavailable. Showing the curated project links. Refresh to retry.';
      }finally{if(alive&&ticket===request){reload.disabled=false;draw();}}
    }
    ui.bag.on(search,'input',draw); load();
    return {unmount(){alive=false;ui.unmount();}};
  }
};
