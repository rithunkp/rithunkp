// Ask Rithun: an instant-messenger window. An AI answers questions about Rithun from his CV and project pages (/api/ask)
// and links each answer to the window it came from.
import { h, setupRoot } from './projects.kit.js';

const MAX = 300;
const SUGGESTIONS = ['What has he won?', 'Does he have RAG experience?', 'Which project should I open first?', 'What is he studying?'];
const PROBLEMS = {
  not_configured: 'The assistant is offline right now.',
  too_many_questions: 'That is a lot of questions in a short time. Please wait a minute and ask again.',
  busy: 'The assistant is busy. Please try again in a minute.',
};

export default {
  id: 'messenger', title: 'Ask Rithun', icon: 'messenger', size: [460, 540], minSize: [320, 340], single: true, resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    const turns = [];
    let alive = true, waiting = false;

    const log = h('div', { class: 'im-log xp-scroll', role: 'log', 'aria-live': 'polite', 'aria-label': 'Conversation', tabindex: '0' });
    const ideas = h('div', { class: 'im-ideas' }, SUGGESTIONS.map((q) => h('button', { class: 'im-idea', type: 'button', text: q, onclick: () => ask(q) })));
    const input = h('input', { class: 'xp-input im-input', type: 'text', maxlength: String(MAX), placeholder: 'Type a question', 'aria-label': 'Your question', autocomplete: 'off' });
    const sendButton = h('button', { class: 'xp-btn default im-send', type: 'submit', text: 'Send' });
    const form = h('form', { class: 'im-form' }, input, sendButton);
    root.append(
      h('header', { class: 'im-head' },
        h('span', { class: 'im-photo', role: 'img', 'aria-label': 'Rithun K P' }),
        h('div', {}, h('b', { text: 'Rithun’s assistant' }), h('span', { class: 'im-note', text: 'An AI that has read his CV and project pages' }))),
      log, ideas, form,
      h('p', { class: 'im-foot', text: 'AI answers can be wrong. Check the linked window. Don’t share private details.' }));

    function say(from, text, extra) {
      const line = h('div', { class: `im-line im-${from}` },
        h('span', { class: 'im-who', text: from === 'you' ? 'You say:' : 'Assistant says:' }),
        h('p', { text }), extra);
      log.append(line);
      log.scrollTop = log.scrollHeight;
      return line;
    }
    function openSource(open) {
      if (open.startsWith('project:')) ctx.openApp('browser', { projectId: open.slice(8) });
      else ctx.openApp(open);
    }
    const openButton = (label, open) => h('button', { class: 'im-source', type: 'button', text: label, onclick: () => openSource(open) });

    async function ask(question) {
      if (waiting || !question.trim()) return;
      waiting = true; sendButton.disabled = true; ideas.hidden = true; input.value = '';
      say('you', question.trim());
      const typing = say('them', 'Typing…'); typing.classList.add('im-typing');
      let reply;
      try {
        const r = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, history: turns }) });
        reply = await r.json();
      } catch (e) { console.error('[messenger]', e); reply = { ok: false }; }
      if (!alive) return;
      typing.remove();
      waiting = false; sendButton.disabled = false;
      if (reply.ok) {
        turns.push({ role: 'user', text: question }, { role: 'assistant', text: reply.answer });
        say('them', reply.answer, reply.sources.length ? h('div', { class: 'im-sources' }, h('span', { text: 'From:' }), reply.sources.map((s) => openButton(s.label, s.open))) : null);
        ctx.sound('ding');
        ctx.achieve('ask');
      } else {
        say('them', PROBLEMS[reply.error] || 'Something went wrong on my side. Please try again.',
          h('div', { class: 'im-sources' }, openButton('Contact Me', 'contact'), openButton('My Résumé', 'resume')));
        ctx.sound('error');
      }
      if (!ctx.isMobile) input.focus({ preventScroll: true });
    }

    bag.on(form, 'submit', (e) => { e.preventDefault(); ask(input.value); });
    say('them', 'Hi! Ask me anything about Rithun’s projects, skills or studies. I answer from his CV and project pages, and link to where I found it.');
    if (!ctx.isMobile) requestAnimationFrame(() => input.focus({ preventScroll: true }));
    return { unmount() { alive = false; bag.dispose(); } };
  },
};
