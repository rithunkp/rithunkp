import {studio,h,button,section} from './studio-ui.js';
export default {
  id:'recruiter',title:'Recruiter Mode',icon:'contact',size:[580,390],minSize:[320,250],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'RM',title:'Recruiter Mode',subtitle:'Open the portfolio essentials together'});
    const status=h('p',{class:'studio-muted',role:'status'});
    const launch=button('Open portfolio workspace',async()=>{
      launch.disabled=true; status.textContent='Opening windows…';
      const w=innerWidth,hgt=innerHeight;
      const rect=(x,y)=>({rect:{x:Math.max(8,Math.round(x)),y:Math.max(8,Math.round(y))}});
      try{
        await ctx.openApp('contact',undefined,rect(w*.52,hgt*.14));
        await ctx.openApp('projects',undefined,rect(w*.42,hgt*.22));
        await ctx.openApp('resume',undefined,rect(w*.05,hgt*.08));
        status.textContent='Résume, projects and contact are open. Use the taskbar to switch windows.';
      }catch{status.textContent='A window could not open. Try again from Start.';}
      finally{launch.disabled=false;}
    },'xp-btn default');
    ui.body.append(section('Portfolio workspace',h('p',{text:'Open my Résume, projects and contact form in one step.'}),launch),status);
    return ui;
  }
};
