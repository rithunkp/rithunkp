// Turns data/Rithun_K_P_CV.pdf into what the résumé window shows: one vector page image each, plus the words and links
// that sit over it. Run it after replacing the PDF:   npm run resume
// Needs poppler (pdftocairo, pdftotext): brew install poppler / apt install poppler-utils
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as pdfjs from '../vendor/pdfjs-4.10.38/pdf.mjs';

const path = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const PDF = path('data/Rithun_K_P_CV.pdf');
const OUT = path('data/resume/');

const unescape = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k]));
const round = (v) => Math.round(Number(v) * 100) / 100;
const box = (tag) => Object.fromEntries([...tag.matchAll(/(xMin|yMin|xMax|yMax)="([\d.]+)"/g)].map(([, k, v]) => [k, Number(v)]));

/** Lines of words with their positions in PDF points: { y, h, words: [[x, width, text], ...] } */
function readLines(n) {
  const html = execFileSync('pdftotext', ['-bbox-layout', '-f', String(n), '-l', String(n), PDF, '-'], { encoding: 'utf8' });
  return [...html.matchAll(/<line ([^>]*)>([\s\S]*?)<\/line>/g)].map(([, attrs, body]) => {
    const l = box(attrs);
    const words = [...body.matchAll(/<word ([^>]*)>([^<]*)<\/word>/g)].map(([, a, text]) => {
      const w = box(a);
      return [round(w.xMin), round(w.xMax - w.xMin), unescape(text)];
    });
    return { y: round(l.yMin), h: round(l.yMax - l.yMin), words };
  });
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const bytes = readFileSync(PDF);
const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
const pages = [];
for (let n = 1; n <= doc.numPages; n++) {
  const page = await doc.getPage(n);
  const { width, height } = page.getViewport({ scale: 1 });
  execFileSync('pdftocairo', ['-svg', '-f', String(n), '-l', String(n), PDF, `${OUT}page-${n}.svg`]);
  const links = (await page.getAnnotations()).filter((a) => a.subtype === 'Link' && a.url).map(({ url, rect: [x1, y1, x2, y2] }) => (
    { url, x: round(x1), y: round(height - y2), w: round(x2 - x1), h: round(y2 - y1) }));
  pages.push({ image: `page-${n}.svg`, width: round(width), height: round(height), lines: readLines(n), links });
}
const pdfHash = createHash('sha256').update(bytes).digest('hex');
writeFileSync(`${OUT}pages.json`, JSON.stringify({ pdfHash, pages }) + '\n');
console.log(`data/resume: ${pages.length} pages, ${pages.reduce((n, p) => n + p.lines.length, 0)} lines of text, ${pages.reduce((n, p) => n + p.links.length, 0)} links`);
process.exit(0); // pdf.js keeps its worker alive
