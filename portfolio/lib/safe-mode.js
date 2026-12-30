// Safe Mode: what visitors get when the browser has no WebGL 2, so the 3D desktop cannot start.
import { getSite } from './site.js';
import { iconImg } from './icons.js';

export const hasWebGL = (() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext(); // hand the slot back to the real renderer
  return Boolean(gl);
})();

function link(href, text, { newTab = false } = {}) {
  const a = document.createElement('a');
  a.href = href; a.textContent = text;
  if (newTab) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  return a;
}

export async function showSafeMode() {
  const screen = document.createElement('div');
  screen.id = 'kz-safe'; screen.className = 'kz-screen on';
  screen.innerHTML = `
    <span class="safe-corner tl">Safe Mode</span><span class="safe-corner tr">Safe Mode</span>
    <span class="safe-corner bl">Safe Mode</span><span class="safe-corner br">Safe Mode</span>
    <section class="xpwin safe-win" aria-labelledby="safe-title">
      <div class="titlebar"><span class="ticon"></span><span class="title" id="safe-title">ITZRICK XP · Safe Mode</span></div>
      <div class="body">
        <p class="lead"><b>Rithun K P</b> · AI, computer science and software engineering</p>
        <p class="role">The 3D desktop needs WebGL, which is off in this browser. Everything that matters is still here. For the full desktop, turn on hardware acceleration in your browser settings and reload.</p>
        <div class="btns safe-main"></div>
        <h2>Projects</h2>
        <ul class="safe-projects"></ul>
      </div>
    </section>`;
  screen.querySelector('.ticon').append(iconImg('about', 16));
  document.body.append(screen);
  document.documentElement.classList.remove('kz-wait');

  const { settings, projects } = await getSite();
  const main = screen.querySelector('.safe-main');
  main.append(link('/data/Rithun_K_P_CV.pdf', 'Open résumé', { newTab: true }));
  if (settings.contactEmail) main.append(link(`mailto:${settings.contactEmail}`, 'Email me'));
  if (settings.linkedin) main.append(link(settings.linkedin, 'LinkedIn', { newTab: true }));
  main.querySelectorAll('a').forEach((a, i) => { a.className = 'xpbtn' + (i ? '' : ' default'); });
  screen.querySelector('.safe-projects').append(...projects.map((p) => {
    const li = document.createElement('li');
    li.append(link(p.url, p.title), document.createTextNode(` ${p.description}`));
    return li;
  }));
}
