// My Résumé: the CV as sharp page images with real, selectable text and working links on top.
import { h, setupRoot, menubar, toolbar, statusbar } from './projects.kit.js';
import { builtInPages, linkedPdfPages } from './resume.pages.js';

const CV = new URL('../data/Rithun_K_P_CV.pdf', import.meta.url).href;
const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

// Invisible text and link areas in the page's own coordinates, so they follow every zoom level.
function overlay({ width, height, lines, links }) {
  const layer = svg('svg', { class: 'rs-pdf-text', viewBox: `0 0 ${width} ${height}` });
  for (const line of lines) {
    const text = svg('text', { y: line.y + line.h * 0.78, 'font-size': line.h * 0.92 });
    for (const [x, w, word] of line.words) {
      const span = svg('tspan', { x, textLength: w, lengthAdjust: 'spacingAndGlyphs' });
      span.textContent = word;
      text.append(span, ' ');
    }
    layer.append(text);
  }
  for (const l of links) {
    const a = svg('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Open ${l.url}` });
    a.append(svg('rect', { x: l.x, y: l.y, width: l.w, height: l.h }));
    layer.append(a);
  }
  return layer;
}

export default {
  id: 'resume', title: 'My Résumé', icon: 'resume', size: [940, 780], minSize: [380, 320], single: true, resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    let url = CV, pages = [], fit = true, zoom = 1, alive = true, timer = 0;
    const status = statusbar([{ text: 'Loading résumé…', flex: true }, { text: '', width: 100 }, { text: '', width: 65 }]);
    const sheet = h('div', { class: 'rs-pdf-scroll', tabindex: '0', 'aria-label': 'Résumé pages' });

    function open() { window.open(url, '_blank', 'noopener,noreferrer'); }
    function save() {
      const a = h('a', { href: url, download: 'Rithun_K_P_CV.pdf', target: '_blank', rel: 'noopener' });
      document.body.append(a); a.click(); a.remove();
    }
    function setZoom(z) { fit = false; zoom = Math.max(0.5, Math.min(4, z)); layout(); }
    function fitWidth() { fit = true; zoom = 1; layout(); }
    const menus = menubar([
      { label: '&File', items: [
        { label: '&Open PDF in new tab', action: open }, { label: '&Save a Copy...', action: save }, { sep: true },
        { label: 'E&xit', action: () => ctx.close() }] },
      { label: '&View', items: [
        { label: 'Zoom &In', action: () => setZoom(zoom * 1.25) }, { label: 'Zoom &Out', action: () => setZoom(zoom / 1.25) },
        { label: '&Fit Width', checked: () => fit, action: fitWidth }] },
    ]);
    const tools = toolbar([
      { id: 'in', icon: 'zoomin', label: 'Zoom In', action: () => setZoom(zoom * 1.25) },
      { id: 'out', icon: 'zoomout', label: 'Zoom Out', action: () => setZoom(zoom / 1.25) },
      { id: 'fit', icon: 'views', label: 'Fit Width', action: fitWidth }, '|',
      { id: 'open', icon: 'web', label: 'Open PDF', action: open },
      { id: 'save', icon: 'save', label: 'Save', action: save },
    ]);
    root.append(menus, tools, sheet, status);

    function pageNumber() {
      if (!pages.length) return;
      const mid = sheet.scrollTop + sheet.clientHeight * 0.4;
      const n = pages.findIndex((p) => p.el.offsetTop + p.el.offsetHeight > mid);
      status.set(1, `Page ${n < 0 ? pages.length : n + 1} of ${pages.length}`);
    }
    function layout() {
      if (!pages.length || sheet.clientWidth < 20) return;
      const at = sheet.scrollTop / Math.max(1, sheet.scrollHeight);
      const scale = Math.max(0.15, (sheet.clientWidth - 2 * parseFloat(getComputedStyle(sheet).paddingLeft)) / pages[0].width) * zoom;
      for (const p of pages) { p.el.style.width = `${p.width * scale}px`; p.paint(scale); }
      sheet.scrollTop = at * sheet.scrollHeight;
      status.set(2, `${Math.round(scale * 75)}%`); // 100% = the size it prints at
      pageNumber();
    }
    // Phones: double-tap switches between the whole page and a size you can read, around the spot tapped
    function toggleZoomAt(e) {
      const box = pages[0].el.getBoundingClientRect(), view = sheet.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width, y = (e.clientY - view.top + sheet.scrollTop) / sheet.scrollHeight;
      if (fit) setZoom(2); else fitWidth();
      sheet.scrollTo(x * pages[0].el.offsetWidth - sheet.clientWidth / 2, y * sheet.scrollHeight - sheet.clientHeight / 2);
    }
    async function load(from) {
      try {
        const next = await from;
        if (!alive) return;
        pages = next.map((p, i) => ({ ...p, el: h('article', { class: 'rs-pdf-page', 'aria-label': `Page ${i + 1}`, style: { aspectRatio: `${p.width} / ${p.height}` } }, p.art, overlay(p)) }));
        sheet.replaceChildren(...pages.map((p) => p.el));
        status.set(0, ctx.isMobile ? 'Double-tap to zoom' : 'Original CV');
        layout();
      } catch (e) {
        if (!alive) return;
        console.error('[resume]', e);
        sheet.replaceChildren(h('p', { class: 'rs-pdf-message', text: 'The résumé could not be shown here.' }),
          h('button', { class: 'xp-btn', type: 'button', text: 'Open PDF', onclick: open }));
        status.set(0, 'Open PDF to view it directly');
      }
    }

    bag.on(sheet, 'scroll', pageNumber, { passive: true });
    if (ctx.isMobile) bag.on(sheet, 'dblclick', (e) => { if (pages.length) toggleZoomAt(e); });
    bag.on(root, 'keydown', (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(zoom * 1.25); }
      if (e.key === '-') { e.preventDefault(); setZoom(zoom / 1.25); }
      if (e.key === '0') { e.preventDefault(); fitWidth(); }
    });
    const later = () => { clearTimeout(timer); timer = setTimeout(layout, 60); };
    const ro = new ResizeObserver(later); ro.observe(sheet); bag.push(() => ro.disconnect());
    ctx.site.then(({ settings }) => {
      if (settings.resumePdfUrl) url = settings.resumePdfUrl;
      return load(settings.resumePdfUrl ? linkedPdfPages(url) : builtInPages());
    });
    return { unmount() { alive = false; clearTimeout(timer); bag.dispose(); }, onResize: later };
  },
};
