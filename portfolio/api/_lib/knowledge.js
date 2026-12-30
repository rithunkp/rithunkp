// What "Ask Rithun" may answer from: the résumé data and the project pages, cut into small notes. Each note says which
// window it came from, so an answer can link back to it. All of it together is about 2,500 tokens, so every question
// gets the whole set: nothing can be missed by a search step.
import { readFile } from 'node:fs/promises';
import resume from '../../lib/resume-data.js';

const PAGE_RE = /^\/data\/projects\/([a-z0-9-]+)\.html$/;
const PHONE_RE = /\s*(Phone|Contact):\s*\+?[\d\s-]{8,}/gi; // the chat points to the contact form instead
const plain = (s) => String(s ?? '').replace(PHONE_RE, '').replace(/\s+/g, ' ').trim();
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k]));
const stripTags = (html) => plain(decode(html.replace(/<[^>]*>/g, ' ')));

const RESUME = { id: 'resume', label: 'My Résumé', open: 'resume' };
const projectSource = (p) => ({ id: `project-${p.id}`, label: p.title, open: `project:${p.id}` });

function resumeNotes() {
  const entry = (kind) => (e) => ({ source: RESUME, text: plain([`${kind}: ${e.title}`, e.org, e.dates, ...(e.bullets || [])].filter(Boolean).join('. ')) });
  return [
    { source: RESUME, text: plain(`About Rithun: ${resume.summary} Based in ${resume.location}.`) },
    ...resume.experience.map(entry('Work experience')),
    ...resume.ventures.map(entry('Achievement or activity')),
    ...resume.education.map(entry('Education')),
    { source: RESUME, text: `Skills. ${resume.skills.map((g) => `${g.label}: ${g.items.join(', ')}`).join('. ')}.` },
    { source: RESUME, text: `Languages spoken: ${resume.languages.join(', ')}. Hobbies and interests: ${resume.interests.join(', ')}.` },
  ];
}

/** Everything the project's own page says: its line under the title, tags and detail bullets. */
async function projectPage(p) {
  const id = PAGE_RE.exec(p.url)?.[1];
  if (!id) return ''; // a project hosted elsewhere: only its description is known here
  const html = await readFile(new URL(`../../data/projects/${id}.html`, import.meta.url), 'utf8');
  const pick = (re) => [...html.matchAll(re)].map((m) => stripTags(m[1]));
  const tags = /<div class="tags">([\s\S]*?)<\/div>/.exec(html)?.[1] || '';
  const details = /<section class="project-details">([\s\S]*?)<\/section>/.exec(html)?.[1] || '';
  return [
    ...pick(/<p class="meta">([\s\S]*?)<\/p>/g),
    `Built with ${[...tags.matchAll(/<span>([\s\S]*?)<\/span>/g)].map((m) => stripTags(m[1])).join(', ')}`,
    ...[...details.matchAll(/<(?:p|li)>([\s\S]*?)<\/(?:p|li)>/g)].map((m) => stripTags(m[1])),
    `Code: ${/href="(https:\/\/github\.com\/[^"]+)"/.exec(details)?.[1] || 'not public'}`,
  ].join('. ');
}

/** Every note about Rithun for the current site document: [{ source: { id, label, open }, text }] */
export async function buildKnowledge(projects) {
  const projectNotes = await Promise.all(projects.map(async (p) => ({
    source: projectSource(p),
    text: plain(`Project ${p.title} (${[p.category, p.year, p.award].filter(Boolean).join(', ')}): ${p.description} ${await projectPage(p)}`),
  })));
  return [...resumeNotes(), ...projectNotes];
}
