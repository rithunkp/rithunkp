// The crash screen: a skill dump on a blue screen, then a reboot. Nothing is really broken.
import resume from './resume-data.js';

const SECONDS = 9;

/** Shows the screen and resolves when it is time to restart (after a countdown, a tap or a key). */
export function showCrash(reason) {
  const el = document.createElement('div');
  el.id = 'kz-crash'; el.setAttribute('role', 'alert'); el.tabIndex = -1;
  const p = (cls, text) => { const x = document.createElement('p'); x.className = cls; x.textContent = text; el.append(x); return x; };
  p('cr-title', 'ITZRICK XP hit something it cannot fix');
  p('cr-reason', `Cause: ${reason}`);
  p('cr-text', 'Everything here turned out to depend on one person. Before stopping, the desktop saved what he knows:');
  const dump = document.createElement('dl');
  resume.skills.forEach((g, i) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = `0x${(0x5ca1e + i * 0x1f3).toString(16).toUpperCase().padStart(6, '0')} ${g.label}`;
    dd.textContent = g.items.join(', '); dump.append(dt, dd);
  });
  el.append(dump);
  const progress = p('cr-progress', '');
  p('cr-text', 'No skills were lost. Tap or press any key to restart now.');
  document.body.append(el);
  el.focus({ preventScroll: true });
  return new Promise((resolve) => {
    const began = performance.now(), ac = new AbortController();
    const done = () => { ac.abort(); clearInterval(timer); el.remove(); resolve(); };
    const tick = () => {
      const part = Math.min(1, (performance.now() - began) / (SECONDS * 1000)), blocks = Math.round(part * 20);
      progress.textContent = `Saving skills  ${'█'.repeat(blocks)}${'░'.repeat(20 - blocks)}  ${Math.round(part * 100)}%`;
      if (part >= 1) done();
    };
    const timer = setInterval(tick, 250); tick();
    const skip = (e) => { if (performance.now() - began > 900) { e.preventDefault(); e.stopPropagation(); done(); } };
    addEventListener('click', skip, { capture: true, signal: ac.signal });
    addEventListener('keydown', skip, { capture: true, signal: ac.signal });
  });
}
