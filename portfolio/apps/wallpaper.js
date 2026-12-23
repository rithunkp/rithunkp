import {studio,h,button} from './studio-ui.js';
import {WALLPAPERS,makeWallpaper} from '../lib/wallpapers.js';
export default {
  id:'wallpaper',title:'Desktop Wallpaper',icon:'paint',size:[630,450],minSize:[320,280],css:false,single:true,
  mount(root,ctx){
    const ui=studio(root,ctx,{code:'WP',title:'Desktop Wallpaper',subtitle:'Choose the desktop background'});
    const grid=h('div',{class:'wallpaper-grid'}), status=h('p',{class:'studio-muted',role:'status'});
    ui.body.append(grid,status);
    function draw(){
      const current=ctx.getWallpaper();
      grid.replaceChildren();
      for(const w of WALLPAPERS){
        const b=button('',()=>{ctx.setWallpaper(w.id);draw();},'wallpaper-card'+(current===w.id?' selected':''));
        const swatch=h('span',{class:'wallpaper-swatch '+w.id});
        if(w.id==='atlas')swatch.style.backgroundImage='url('+makeWallpaper('atlas').toDataURL('image/png')+')';
        b.append(swatch,h('strong',{text:w.name}),h('small',{text:w.description}));
        b.setAttribute('aria-pressed',String(current===w.id));grid.append(b);
      }
      status.textContent='Active wallpaper · '+(WALLPAPERS.find(w=>w.id===current)?.name||current)+' · saved on this browser';
    }
    draw();return ui;
  }
};
