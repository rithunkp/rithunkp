// Task Manager: the open windows, the processes behind them, and a live frame-rate graph.
// The windows and the frame rate are real. The system processes and the CPU and memory figures are for fun.
import { h, setupRoot, msgbox, statusbar } from './projects.kit.js';

const TABS = ['Applications', 'Processes', 'Performance'];
const HISTORY = 60;

export default {
  id: 'tasks', title: 'Task Manager', icon: 'tasks', size: [470, 500], minSize: [310, 320], single: true, resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    let tab = 'Processes', selected = null, alive = true;
    const proc = (name, kind, load, memory, win) => ({ name, kind, load, memory, win, cpu: load, state: 'running' });
    const system = [proc('rithun.exe', 'System', 14, 2048), proc('curiosity.exe', 'System', 9, 990), proc('grass.exe', 'System', 6, 260)];
    const apps = new Map(); // window -> its process
    function processes() {
      const wins = ctx.windows();
      for (const w of apps.keys()) if (!wins.includes(w)) apps.delete(w);
      for (const w of wins) if (!apps.has(w)) apps.set(w, proc(`${w.def.id}.exe`, 'App', 3, 120 + w.def.id.length * 20, w));
      return [...system, ...apps.values()];
    }
    const frames = [];

    const tabs = h('div', { class: 'tm-tabs', role: 'tablist' });
    const panel = h('div', { class: 'tm-panel xp-scroll', role: 'tabpanel', tabindex: '0' });
    const actions = h('div', { class: 'tm-actions' });
    const status = statusbar([{ text: '', width: 110 }, { text: '', flex: true }]);
    root.append(tabs, panel, actions, status);
    const btn = (text, action, enabled = true) => h('button', { class: 'xp-btn', type: 'button', text, disabled: !enabled, onclick: action });
    const total = () => Math.min(100, Math.round(processes().reduce((n, p) => n + p.cpu, 0) * 0.55));

    function table(heads, rows) {
      return h('table', { class: 'xp-listview tm-table' }, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { text: t })))), h('tbody', {}, rows));
    }
    function row(key, cells, onOpen) {
      const tr = h('tr', { class: selected === key ? 'selected' : '', tabindex: '0', 'aria-selected': String(selected === key) }, cells.map((c) => h('td', { text: c })));
      tr.addEventListener('click', () => { selected = key; draw(); });
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selected = key; draw(); } });
      if (onOpen) tr.addEventListener('dblclick', onOpen);
      return tr;
    }

    // ---- tabs
    const VIEWS = {
      Applications() {
        const wins = ctx.windows();
        const win = wins.find((w) => w === selected);
        panel.replaceChildren(table(['Task', 'Status'], wins.map((w) => row(w, [w.title, w.shown ? 'Running' : 'Minimised'], () => ctx.showWindow(w)))));
        actions.replaceChildren(btn('End Task', () => { selected = null; win.close(); }, !!win), btn('Switch To', () => ctx.showWindow(win), !!win));
      },
      Processes() {
        const list = processes(), p = list.find((x) => x === selected);
        panel.replaceChildren(table(['Image Name', 'Type', 'CPU', 'Memory'], list.map((x) => row(x,
          [x.name, x.kind, x.state === 'running' ? String(Math.round(x.cpu)).padStart(2, '0') : '--', x.state === 'running' ? `${(x.memory * 4).toLocaleString('en-US')} K` : x.state]))));
        actions.replaceChildren(btn('End Process', () => end(p), !!p && p.state === 'running'));
      },
      Performance() {
        panel.replaceChildren(graph('Frame rate (real)', 'fps'), graph('CPU usage', 'cpu'));
        actions.replaceChildren(h('span', { class: 'tm-hint', text: `Desktop up for ${Math.max(1, Math.round(performance.now() / 60000))} min` }));
        plot();
      },
    };
    function graph(title, id) {
      return h('fieldset', { class: 'xp-groupbox tm-graph' }, h('legend', { text: title }),
        h('canvas', { width: '240', height: '66', 'data-graph': id, role: 'img', 'aria-label': title }), h('b', { 'data-value': id }));
    }
    function plot() {
      const draw1 = (id, values, max, unit) => {
        const c = panel.querySelector(`[data-graph=${id}]`), g = c.getContext('2d');
        g.fillStyle = '#04140a'; g.fillRect(0, 0, 240, 66);
        g.fillStyle = '#0f4a26';
        for (let x = 0; x < 240; x += 12) g.fillRect(x, 0, 1, 66);
        for (let y = 5; y < 66; y += 12) g.fillRect(0, y, 240, 1);
        values.forEach((v, i) => {
          const bar = Math.max(2, Math.round((Math.min(v, max) / max) * 30) * 2), x = 240 - (values.length - i) * 4;
          g.fillStyle = '#1f7a3d'; g.fillRect(x, 66 - bar, 4, bar);
          g.fillStyle = '#6dff8a'; g.fillRect(x, 66 - bar, 4, 2);
        });
        panel.querySelector(`[data-value=${id}]`).textContent = values.length ? `${Math.round(values.at(-1))}${unit}` : '…';
      };
      draw1('fps', frames.map((f) => f.fps), 75, ' fps');
      draw1('cpu', frames.map((f) => f.cpu), 100, '%');
    }
    function draw() {
      tabs.replaceChildren(...TABS.map((t) => h('button', { class: 'tm-tab', type: 'button', role: 'tab', 'aria-selected': String(t === tab), text: t, onclick: () => { tab = t; selected = null; draw(); } })));
      const at = panel.scrollTop;
      VIEWS[tab]();
      panel.scrollTop = at;
      status.set(0, `Processes: ${processes().length}`); status.set(1, `CPU Usage: ${total()}%`);
    }

    async function end(p) {
      if (p.name === 'rithun.exe') {
        const choice = await msgbox(root, { title: 'Task Manager Warning', icon: 'warn32', text: 'rithun.exe is holding this whole desktop together.\nEnding it will close every window, including anything you have not saved or sent.\n\nEnd it anyway?', buttons: ['End Process', 'Cancel'], defaultIndex: 1 });
        if (choice === 0) ctx.crash('rithun.exe was ended by a visitor.');
        return;
      }
      if (p.win) { selected = null; ctx.achieve('tasks'); p.win.close(); if (alive) draw(); return; }
      ctx.sound('minimize');
      for (const [state, wait] of [['ending…', 900], ['restarting…', 1100]]) {
        p.state = state; if (alive) draw();
        await new Promise((r) => setTimeout(r, wait));
      }
      p.state = 'running';
      ctx.achieve('tasks');
      if (!alive) return;
      draw(); ctx.sound('error');
      msgbox(root, { title: 'Task Manager', icon: 'info32', text: `${p.name} started itself again.\nIt is a system process. It has seniority.` });
    }

    // ---- once a second: new numbers, and the frame rate counted since the last tick
    let drawn = 0, since = performance.now(), raf = 0;
    const count = () => { drawn++; raf = requestAnimationFrame(count); };
    raf = requestAnimationFrame(count);
    const timer = setInterval(() => {
      const now = performance.now();
      for (const p of processes()) p.cpu = Math.max(0, p.load * (0.5 + Math.random()));
      frames.push({ fps: (drawn * 1000) / (now - since), cpu: total() }); frames.splice(0, frames.length - HISTORY);
      drawn = 0; since = now;
      if (tab === 'Performance') { plot(); status.set(1, `CPU Usage: ${total()}%`); } else if (!panel.contains(document.activeElement)) draw();
    }, 1000);

    draw();
    return { unmount() { alive = false; clearInterval(timer); cancelAnimationFrame(raf); bag.dispose(); } };
  },
};
