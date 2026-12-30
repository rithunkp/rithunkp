// The two places résumé pages come from. Both give the same thing back:
// [{ width, height, lines: [{ y, h, words: [[x, width, text]] }], links: [{ url, x, y, w, h }], art, paint(scale) }]  (PDF points)
import { h } from './projects.kit.js';

const DATA = new URL('../data/resume/', import.meta.url);

/** The CV in data/: vector pages made by `npm run resume`, sharp at every zoom with nothing to redraw. */
export async function builtInPages() {
  const r = await fetch(new URL('pages.json', DATA));
  if (!r.ok) throw new Error(`resume pages ${r.status}`);
  const { pages } = await r.json();
  return pages.map((p) => ({
    ...p,
    art: h('img', { class: 'rs-pdf-art', src: new URL(p.image, DATA).href, alt: '', draggable: 'false' }),
    paint() {},
  }));
}

/** A PDF linked in the admin panel: drawn by PDF.js, which is only downloaded in this case. */
export async function linkedPdfPages(url) {
  const pdfjs = await import('../vendor/pdfjs-4.10.38/pdf.mjs');
  const vendor = (p) => new URL(`../vendor/pdfjs-4.10.38/${p}`, import.meta.url).href;
  pdfjs.GlobalWorkerOptions.workerSrc = vendor('pdf.worker.mjs');
  const doc = await pdfjs.getDocument({ url, isEvalSupported: false, standardFontDataUrl: vendor('standard_fonts/'), cMapUrl: vendor('cmaps/'), cMapPacked: true }).promise;
  return Promise.all(Array.from({ length: doc.numPages }, async (_, i) => {
    const page = await doc.getPage(i + 1);
    const { width, height } = page.getViewport({ scale: 1 });
    const { items } = await page.getTextContent();
    const annotations = await page.getAnnotations({ intent: 'display' });
    const art = h('canvas', { class: 'rs-pdf-art', 'aria-hidden': 'true' });
    let task = null;
    return {
      width, height, art,
      lines: items.filter((t) => t.str?.trim()).map((t) => ({ y: height - t.transform[5] - t.height * 0.78, h: t.height, words: [[t.transform[4], t.width, t.str]] })),
      links: annotations.filter((a) => a.subtype === 'Link' && /^(https?|mailto|tel):/i.test(a.url || ''))
        .map(({ url: href, rect: [x1, y1, x2, y2] }) => ({ url: href, x: x1, y: height - y2, w: x2 - x1, h: y2 - y1 })),
      async paint(scale) {
        task?.cancel();
        const viewport = page.getViewport({ scale: scale * Math.max(2, devicePixelRatio || 1) });
        const sheet = document.createElement('canvas');
        sheet.width = Math.ceil(viewport.width); sheet.height = Math.ceil(viewport.height);
        task = page.render({ canvasContext: sheet.getContext('2d'), viewport });
        try { await task.promise; } catch (e) { if (e.name === 'RenderingCancelledException') return; throw e; }
        art.width = sheet.width; art.height = sheet.height;
        art.getContext('2d').drawImage(sheet, 0, 0);
      },
    };
  }));
}
