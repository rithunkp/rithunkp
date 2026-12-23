import {studio,h,button} from './studio-ui.js';
import resume from '../lib/resume-data.js';
export default {
  id:'vault',title:'Achievement Vault',icon:'resume',size:[690,520],minSize:[340,280],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'AV',title:'Achievement Vault',subtitle:'Awards, leadership and certifications'});
    const entries=(resume.ventures||[]).flatMap(v=>v.title==='Certificates'
      ? (v.bullets||[]).map(t=>({title:t,group:'Certificates',detail:'Listed in my résume.'}))
      : [{title:v.title,group:/^(Winner|Top 100)/.test(v.title)?'Awards':'Activities',detail:[v.org,...(v.bullets||[])].filter(Boolean).join(' · ')}]);
    const filters=h('div',{class:'studio-toolbar'}), grid=h('div',{class:'vault-grid'});
    ui.body.append(filters,grid);
    let group='All',expanded='';
    function draw(){
      filters.replaceChildren();
      for(const g of ['All','Awards','Activities','Certificates']){
        const b=button(g,()=>{group=g;expanded='';draw();},'xp-btn'+(g===group?' is-active':''));
        b.setAttribute('aria-pressed',String(g===group));filters.append(b);
      }
      grid.replaceChildren();
      for(const e of entries.filter(e=>group==='All'||e.group===group)){
        const b=button('',()=>{expanded=expanded===e.title?'':e.title;draw();},'vault-card'+(expanded===e.title?' selected':''));
        b.append(h('span',{class:'vault-medal',text:e.group==='Awards'?'★':e.group==='Certificates'?'◆':'✦'}),
          h('span',{class:'studio-kicker',text:e.group}),h('strong',{text:e.title}));
        if(expanded===e.title)b.append(h('small',{class:'vault-caption',text:e.detail}));
        b.setAttribute('aria-expanded',String(expanded===e.title));grid.append(b);
      }
    }
    draw();return ui;
  }
};
