import {studio,h,button,section} from './studio-ui.js';
import resume from '../lib/resume-data.js';
export default {
  id:'system',title:'System Properties',icon:'about',size:[650,510],minSize:[340,280],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'SYS',title:'System Properties',subtitle:'Profile and desktop information'});
    const tabs=h('div',{class:'studio-toolbar',role:'tablist','aria-label':'System information'}), panel=h('div',{class:'system-panel',role:'tabpanel'});
    ui.body.append(tabs,panel);
    let tab='General';
    function draw(){
      tabs.replaceChildren();
      for(const t of ['General','Skills','Education','Environment']){
        const b=button(t,()=>{tab=t;draw();},'xp-btn'+(tab===t?' is-active':''));
        b.setAttribute('role','tab');b.setAttribute('aria-selected',String(tab===t));tabs.append(b);
      }
      panel.replaceChildren();
      if(tab==='General'){
        panel.append(section(resume.name,h('p',{text:resume.tagline}),h('p',{text:resume.summary}),
          h('p',{class:'studio-muted',text:resume.location}),button('Open Résume',()=>ctx.openApp('resume'))));
      }else if(tab==='Skills'){
        for(const g of resume.skills)panel.append(section(g.label,h('p',{text:g.items.join(' · ')})));
      }else if(tab==='Education'){
        for(const e of resume.education)panel.append(section(e.title,h('p',{text:e.org+' · '+e.dates})));
      }else{
        panel.append(section('Browser environment',h('p',{text:'ITZRICK XP · Web desktop'}),
          h('p',{text:'Viewport: '+innerWidth+' × '+innerHeight+' px'}),
          h('p',{text:'Wallpaper: '+ctx.getWallpaper()}),button('Change wallpaper',()=>ctx.openApp('wallpaper'))));
      }
    }
    draw();return ui;
  }
};
