import { REMINDERS, getSettings, getState, getStats, dayKey, t, digits, h } from './shared.js';

const app = document.getElementById('app');

function sendPause(until) {
  return chrome.runtime.sendMessage({ type: 'pause', until }).then(render);
}

function computeStreak(stats) {
  let streak = 0;
  const d = new Date();
  const total = (key) => Object.values(stats[key] || {}).reduce((a, b) => a + b, 0);
  if (total(dayKey(d)) === 0) d.setDate(d.getDate() - 1);
  while (total(dayKey(d)) > 0) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

async function render() {
  const s = await getSettings();
  const st = await getState();
  const stats = await getStats();
  const lang = s.lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';

  const today = stats[dayKey()] || {};
  const rows = Object.keys(REMINDERS)
    .filter((id) => s.reminders[id].enabled && today[id])
    .map((id) => h('div', { class: 'stat' }, h('span', {}, t(lang, 'name_' + id)), h('b', {}, digits(today[id], lang))));
  const streak = computeStreak(stats);

  const paused = st.pausedUntil > Date.now();
  let pauseBlock;
  if (paused) {
    const time = new Date(st.pausedUntil).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : undefined, { hour: '2-digit', minute: '2-digit' });
    pauseBlock = [
      h('div', { class: 'sub' }, t(lang, 'paused_until', { time })),
      h('button', { class: 'primary', type: 'button', onclick: () => sendPause(0) }, t(lang, 'resume'))
    ];
  } else {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [hh, mm] = s.workStart.split(':').map(Number);
    tomorrow.setHours(hh, mm, 0, 0);
    pauseBlock = h('div', { class: 'pauses' },
      h('button', { type: 'button', onclick: () => sendPause(Date.now() + 30 * 60000) }, t(lang, 'pause_30')),
      h('button', { type: 'button', onclick: () => sendPause(Date.now() + 60 * 60000) }, t(lang, 'pause_60')),
      h('button', { type: 'button', onclick: () => sendPause(tomorrow.getTime()) }, t(lang, 'pause_tomorrow'))
    );
  }

  app.replaceChildren(
    h('div', { class: 'brand' },
      h('img', { src: 'cup.svg', alt: '' }),
      h('div', {}, h('b', {}, t(lang, 'app')), h('span', { class: 'sub' }, t(lang, 'tagline')))
    ),
    h('div', { class: 'card' },
      h('h2', {}, t(lang, 'today')),
      rows.length ? rows : h('div', { class: 'sub' }, t(lang, 'nothing_yet')),
      streak > 0 ? h('div', { class: 'sub', style: 'margin-top:8px' }, t(lang, 'streak', { n: digits(streak, lang) })) : null
    ),
    h('div', { class: 'stack' }, pauseBlock,
      h('button', { type: 'button', onclick: () => chrome.runtime.openOptionsPage() }, t(lang, 'settings'))
    )
  );
}

render();
