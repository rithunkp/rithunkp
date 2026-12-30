// Achievements for exploring the desktop: which exist, which this visitor has, and the pixel toast that announces one.
import { iconCanvas } from './icons.js';
import { play } from './sound.js';

const KEY = 'itzrick.achievements';
export const ACHIEVEMENTS = [
  { id: 'hello', name: 'Hello, World!', how: 'Log on to the desktop', icon: 'logo' },
  { id: 'resume', name: 'Due Diligence', how: 'Open My Résumé', icon: 'resume' },
  { id: 'project', name: 'Show Your Work', how: 'Open a project', icon: 'projects' },
  { id: 'projects', name: 'Read the Whole Docs', how: 'Open every project', icon: 'browser', rare: true },
  { id: 'ask', name: 'It Talks Back', how: 'Ask the assistant a question', icon: 'messenger' },
  { id: 'contact', name: 'First Contact', how: 'Send Rithun a message', icon: 'contact' },
  { id: 'guestbook', name: 'Planting a Flag', how: 'Sign the guestbook', icon: 'notepad' },
  { id: 'skies', name: 'Full Day’s Work', how: 'See day, sunset and night', icon: 'sunset' },
  { id: 'weather', name: 'Packed an Umbrella', how: 'Make it rain or snow', icon: 'wallpaper' },
  { id: 'windows', name: 'Too Many Tabs', how: 'Have six windows open at once', icon: 'folder' },
  { id: 'run', name: 'Power User', how: 'Use the Run box', icon: 'system' },
  { id: 'paint', name: 'Starving Artist', how: 'Open Paint', icon: 'paint' },
  { id: 'tasks', name: 'Have You Tried Ending It?', how: 'End a process in Task Manager', icon: 'tasks' },
  { id: 'mines', name: 'Watch Your Step', how: 'Win a game of Mines', icon: 'mines' },
  { id: 'snake', name: 'Lawn Mower', how: 'Eat 15 apples in one game of Grass Snake', icon: 'snake' },
  { id: 'inbox', name: 'Actually Inbox Zero', how: 'Clear a level of Inbox Zero', icon: 'inbox' },
  { id: 'reversi', name: 'Flipped the Script', how: 'Beat the computer at Reversi', icon: 'reversi' },
  { id: 'solitaire', name: 'House of Cards', how: 'Win a game of Solitaire', icon: 'solitaire' },
  { id: 'typer', name: 'Ships on Friday', how: 'Clear 20 tasks in one round of Compile Rush', icon: 'typer' },
  { id: 'night', name: 'Night Shift', how: 'Visit between midnight and 5 am', icon: 'moon', secret: true },
  { id: 'signal', name: 'Signal Found', how: 'Find the hidden receiver', icon: 'net', secret: true },
  { id: 'crash', name: 'It’s a Feature', how: 'Crash the desktop', icon: 'error', secret: true },
  { id: 'all', name: 'Nothing Left to Unlock', how: 'Unlock everything else', icon: 'sun', rare: true },
];

const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const state = { got: [], sets: {}, ...read() };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: kept for this visit */ } };

const queue = [];
let ready = false, showing = false;

function showNext() {
  if (!ready || showing || !queue.length) return;
  showing = true;
  const a = queue.shift();
  const el = document.createElement('div');
  el.className = `ach-toast${a.rare ? ' rare' : ''}`; el.setAttribute('role', 'status');
  const icon = document.createElement('span'); icon.className = 'ach-icon'; icon.append(iconCanvas(a.icon, 2, { shadow: false }));
  const text = document.createElement('span'); text.className = 'ach-text';
  const kicker = document.createElement('b'); kicker.textContent = a.rare ? 'Rare achievement!' : 'Achievement unlocked!';
  const name = document.createElement('span'); name.textContent = a.name;
  text.append(kicker, name); el.append(icon, text); document.body.append(el);
  play(a.rare ? 'fanfare' : 'achievement');
  setTimeout(() => el.classList.add('leaving'), 4200);
  setTimeout(() => { el.remove(); showing = false; showNext(); }, 4700);
}

export const has = (id) => state.got.includes(id);
export function award(id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) throw new Error(`unknown achievement: ${id}`);
  if (has(id)) return;
  state.got.push(id); save();
  queue.push(a); showNext();
  document.dispatchEvent(new CustomEvent('itzrick:achievement'));
  if (id !== 'all' && ACHIEVEMENTS.every((x) => x.id === 'all' || has(x.id))) award('all');
}
/** Award once `total` different items have been collected over any number of visits. */
export function collect(id, item, total) {
  const set = state.sets[id] ||= [];
  if (!set.includes(item)) { set.push(item); save(); }
  if (set.length >= total) award(id);
}
/** Toasts wait while there is no desktop to show them on. */
export function setReady(on) { ready = on; showNext(); }
