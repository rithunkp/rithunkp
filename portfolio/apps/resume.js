// Render the supplied PDF directly with the locally hosted PDF.js viewer engine.
import {h,setupRoot,menubar,toolbar,statusbar} from './projects.kit.js';
import * as pdfjs from '../vendor/pdfjs/pdf.mjs';
pdfjs.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.mjs',import.meta.url).href;
const DEFAULT_PDF=new URL('../data/Rithun_K_P_CV.pdf',import.meta.url).href;
const FONT=new URL('../vendor/pdfjs/standard_fonts/',import.meta.url).href;
const CMAPS=new URL('../vendor/pdfjs/cmaps/',import.meta.url).href;
export default {
  id:'resume',title:'My Résume',icon:'resume',size:[940,780],minSize:[380,320],single:true,resizable:true,
  mount(root,ctx){
    const bag=setupRoot(root);
    let url=DEFAULT_PDF, pdf=null, task=null, generation=0, alive=true, fit=true, zoom=1, timer=0;
    const status=statusbar([{text:'Loading PDF…',flex:true},{text:'',width:100},{text:'',width:65}]);
    const canvas=h('div',{class:'rs-pdf-scroll',tabindex:'0','aria-label':'Résume PDF pages'});
    function open(){window.open(url,'_blank','noopener,noreferrer');}
    function save(){
      const a=h('a',{href:url,download:'Rithun_K_P_CV.pdf',target:'_blank',rel:'noopener'});
      document.body.append(a);a.click();a.remove();
    }
    function setZoom(z){fit=false;zoom=Math.max(.5,Math.min(3,z));schedule();}
    function fitWidth(){fit=true;zoom=1;schedule();}
    const menus=menubar([
      {label:'&File',items:[{label:'&Open PDF in new tab',action:open},{label:'&Save a Copy...',action:save},{sep:true},{label:'E&xit',action:()=>ctx.close()}]},
      {label:'&View',items:[{label:'Zoom &In',action:()=>setZoom(zoom*1.25)},{label:'Zoom &Out',action:()=>setZoom(zoom/1.25)},{label:'&Fit Width',checked:()=>fit,action:fitWidth}]}
    ]);
    const tools=toolbar([
      {id:'in',icon:'zoom',label:'Zoom In',action:()=>setZoom(zoom*1.25)},
      {id:'out',icon:'zoom',label:'Zoom Out',action:()=>setZoom(zoom/1.25)},
      {id:'fit',icon:'views',label:'Fit Width',action:fitWidth},'|',
      {id:'open',icon:'web',label:'Open PDF',action:open},
      {id:'save',icon:'save',label:'Save',action:save}
    ]);
    root.append(menus,tools,canvas,status);
    function pageNumber(){
      if(!pdf)return;
      const pages=[...canvas.querySelectorAll('.rs-pdf-page')];
      const mid=canvas.scrollTop+canvas.clientHeight*.4;
      let n=pages.findIndex(p=>p.offsetTop+p.offsetHeight>mid);
      status.set(1,'Page '+(n<0?pages.length:n+1)+' of '+pdf.numPages);
    }
    async function render(){
      if(!pdf||!alive||canvas.clientWidth<20)return;
      const ticket=++generation, fragment=document.createDocumentFragment();
      const oldRatio=canvas.scrollTop/Math.max(1,canvas.scrollHeight-canvas.clientHeight);
      try{
        const first=await pdf.getPage(1);
        const base=first.getViewport({scale:1});
        const scale=Math.max(.15,(canvas.clientWidth-32)/base.width)*(fit?1:zoom);
        const dpr=Math.min(2,devicePixelRatio||1);
        for(let i=1;i<=pdf.numPages;i++){
          const page=await pdf.getPage(i);
          if(ticket!==generation||!alive)return;
          const viewport=page.getViewport({scale});
          const surface=h('canvas',{'aria-hidden':'true'});
          surface.width=Math.ceil(viewport.width*dpr);surface.height=Math.ceil(viewport.height*dpr);
          surface.style.width=viewport.width+'px';surface.style.height=viewport.height+'px';
          const wrap=h('article',{class:'rs-pdf-page','aria-label':'PDF page '+i},surface);
          await page.render({canvasContext:surface.getContext('2d'),viewport,transform:[dpr,0,0,dpr,0,0]}).promise;
          const annotations=await page.getAnnotations({intent:'display'});
          for(const annotation of annotations){
            if(annotation.subtype!=='Link'||!annotation.url||!annotation.rect)continue;
            let href;
            try{const u=new URL(annotation.url);if(!['https:','http:','mailto:','tel:'].includes(u.protocol))continue;href=u.href;}catch{continue;}
            const [x1,y1,x2,y2]=viewport.convertToViewportRectangle(annotation.rect);
            const link=h('a',{class:'rs-pdf-link',href,target:'_blank',rel:'noopener noreferrer','aria-label':'Open '+href});
            Object.assign(link.style,{left:Math.min(x1,x2)+'px',top:Math.min(y1,y2)+'px',width:Math.abs(x2-x1)+'px',height:Math.abs(y2-y1)+'px'});
            wrap.append(link);
          }
          const content=await page.getTextContent();
          wrap.append(h('div',{class:'sr-only',text:content.items.map(x=>x.str||'').join(' ')}));
          fragment.append(wrap);
        }
        if(ticket!==generation||!alive)return;
        canvas.replaceChildren(fragment);
        canvas.scrollTop=oldRatio*Math.max(0,canvas.scrollHeight-canvas.clientHeight);
        status.set(0,'Original CV · PDF');status.set(2,Math.round(scale*100)+'%');pageNumber();
      }catch(e){if(ticket===generation&&alive)status.set(0,'Unable to render PDF. Use Open PDF.');}
    }
    function schedule(){clearTimeout(timer);timer=setTimeout(render,120);}
    async function load(next){
      if(task){try{await task.destroy();}catch{}}
      pdf=null;url=next;generation++;
      canvas.replaceChildren(h('p',{class:'rs-pdf-message',text:'Loading PDF…'}));
      status.set(0,'Loading PDF…');
      try{
        task=pdfjs.getDocument({url,isEvalSupported:false,standardFontDataUrl:FONT,cMapUrl:CMAPS,cMapPacked:true});
        const doc=await task.promise;
        if(!alive)return;
        pdf=doc;schedule();
      }catch{
        if(!alive)return;
        canvas.replaceChildren(h('p',{class:'rs-pdf-message',text:'The PDF could not be displayed here.'}),
          h('button',{class:'xp-btn',type:'button',text:'Open PDF',onclick:open}));
        status.set(0,'PDF unavailable · Open PDF to view directly');
      }
    }
    bag.on(canvas,'scroll',pageNumber,{passive:true});
    bag.on(root,'keydown',e=>{
      if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoom*1.25);}
      if(e.key==='-'){e.preventDefault();setZoom(zoom/1.25);}
      if(e.key==='0'){e.preventDefault();fitWidth();}
    });
    const ro=new ResizeObserver(schedule);ro.observe(canvas);bag.push(()=>ro.disconnect());
    load(DEFAULT_PDF);
    ctx.site.then(s=>{const custom=s?.settings?.resumePdfUrl;if(alive&&custom&&/^https?:\/\//i.test(custom)&&custom!==url)load(custom);}).catch(()=>{});
    return {unmount(){alive=false;generation++;clearTimeout(timer);task?.destroy().catch(()=>{});bag.dispose();},onResize:schedule};
  }
};
