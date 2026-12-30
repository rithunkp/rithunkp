import {studio,h,button} from './studio-ui.js';
import resume from '../lib/resume-data.js';
import {ACHIEVEMENTS,has} from '../lib/achievements.js';
import {iconImg} from '../lib/icons.js';
const VISITOR='Yours';
export default {
  id:'vault',title:'Achievement Vault',icon:'resume',size:[690,520],minSize:[340,280],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'AV',title:'Achievement Vault',subtitle:'Awards, leadership and certifications'});
    const entries=(resume.ventures||[]).flatMap(v=>v.title==='Certificates'
      ? (v.bullets||[]).map(t=>({title:t,group:'Certificates',detail:'Listed in my résumé.'}))
      : [{title:v.title,group:/^(Winner|Top 100)/.test(v.title)?'Awards':'Activities',detail:[v.org,...(v.bullets||[])].filter(Boolean).join(' · ')}]);
    const filters=h('div',{class:'studio-toolbar'}), grid=h('div',{class:'vault-grid'});
    ui.body.append(filters,grid);
    let group='All',expanded='';
    function draw(){
      filters.replaceChildren();
      for(const g of ['All','Awards','Activities','Certificates',VISITOR]){
        const b=button(g===VISITOR?`Yours (${ACHIEVEMENTS.filter(a=>has(a.id)).length}/${ACHIEVEMENTS.length})`:g,()=>{group=g;expanded='';draw();},'xp-btn'+(g===group?' is-active':''));
        b.setAttribute('aria-pressed',String(g===group));filters.append(b);
      }
      grid.replaceChildren();
      if(group===VISITOR){
        grid.append(...ACHIEVEMENTS.map(a=>{
          const got=has(a.id), hide=a.secret&&!got;
          return h('div',{class:'vault-card vault-ach'+(got?' got':'')+(a.rare?' rare':'')},iconImg(a.icon,28,{shadow:false}),
            h('strong',{text:hide?'???':a.name}),h('small',{class:'vault-caption',text:hide?'A secret. Keep poking around.':a.how}));
        }));
        return;
      }
      for(const e of entries.filter(e=>group==='All'||e.group===group)){
        const b=button('',()=>{expanded=expanded===e.title?'':e.title;draw();},'vault-card'+(expanded===e.title?' selected':''));
        b.append(h('span',{class:'vault-medal',text:e.group==='Awards'?'★':e.group==='Certificates'?'◆':'✦'}),
          h('span',{class:'studio-kicker',text:e.group}),h('strong',{text:e.title}));
        if(expanded===e.title)b.append(h('small',{class:'vault-caption',text:e.detail}));
        b.setAttribute('aria-expanded',String(expanded===e.title));grid.append(b);
      }
    }
    document.addEventListener('itzrick:achievement',draw);
    if(ctx.args?.group)group=ctx.args.group;
    draw();return {...ui,unmount(){document.removeEventListener('itzrick:achievement',draw);ui.unmount();}};
  }
};
