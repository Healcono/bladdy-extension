import {
  REMINDERS,
  getSettings,
  getState,
  saveState,
  getStats,
  saveStats,
  dayKey,
  buildPayload,
  t
} from './shared.js';

const ICON = 'icons/icon-128.png';
// Firefox has no buttons on notifications; there, clicking the notification itself answers it.
const FIREFOX = navigator.userAgent.includes('Firefox/');
const handledNotifications = new Set();

// ---------- scheduling ----------

function nextTimeToday(hhmm) {
  const [h, m] = (hhmm || '13:00').split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

async function scheduleAll() {
  const s = await getSettings();
  const all = await chrome.alarms.getAll();
  for (const a of all) {
    if (a.name.startsWith('r:')) await chrome.alarms.clear(a.name);
  }
  for (const [id, def] of Object.entries(REMINDERS)) {
    const r = s.reminders[id];
    if (!r.enabled) {
      await chrome.alarms.clear('s:' + id);
      continue;
    }
    if (def.kind === 'daily') {
      await chrome.alarms.create('r:' + id, { when: nextTimeToday(r.time), periodInMinutes: 1440 });
    } else {
      await chrome.alarms.create('r:' + id, { delayInMinutes: r.interval, periodInMinutes: r.interval });
    }
  }
}

async function ensureAlarms() {
  const s = await getSettings();
  for (const [id, def] of Object.entries(REMINDERS)) {
    const r = s.reminders[id];
    if (!r.enabled) continue;
    const existing = await chrome.alarms.get('r:' + id);
    if (existing) continue;
    if (def.kind === 'daily') {
      await chrome.alarms.create('r:' + id, { when: nextTimeToday(r.time), periodInMinutes: 1440 });
    } else {
      await chrome.alarms.create('r:' + id, { delayInMinutes: r.interval, periodInMinutes: r.interval });
    }
  }
}

// Restart an interval reminder's timer. Repeated skipping gently lengthens the gap.
async function restart(id, firstDelay) {
  const s = await getSettings();
  const r = s.reminders[id];
  if (!r.enabled) return;
  await chrome.alarms.clear('s:' + id);
  if (REMINDERS[id].kind === 'daily') return;
  const st = await getState();
  const streak = Math.min(st.skipStreak[id] || 0, 4);
  const period = Math.round(r.interval * (1 + 0.25 * streak));
  await chrome.alarms.create('r:' + id, {
    delayInMinutes: firstDelay ?? period,
    periodInMinutes: period
  });
}

// ---------- conditions ----------

function minutesOf(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function inWorkHours(s, now) {
  if (!s.days.includes(now.getDay())) return false;
  const cur = now.getHours() * 60 + now.getMinutes();
  const from = minutesOf(s.workStart), to = minutesOf(s.workEnd);
  // An end before the start means a night shift that runs past midnight.
  return from <= to ? cur >= from && cur <= to : cur >= from || cur <= to;
}

async function maybeShow(id, isRetry) {
  const s = await getSettings();
  const r = s.reminders[id];
  if (!r || !r.enabled) return;
  const st = await getState();
  if (st.pausedUntil > Date.now()) return;
  const daily = REMINDERS[id].kind === 'daily';
  if (!daily && !inWorkHours(s, new Date())) return;

  const idle = await chrome.idle.queryState(120);
  if (idle !== 'active') {
    if (daily) await chrome.alarms.create('s:' + id, { delayInMinutes: 10 });
    return;
  }
  try {
    const w = await chrome.windows.getLastFocused();
    if (w && w.state === 'fullscreen') {
      await chrome.alarms.create('s:' + id, { delayInMinutes: 5 });
      return;
    }
  } catch (e) {
    // ignore
  }
  await deliver(id, s);
}

// ---------- delivery ----------

async function deliver(id, settings, sample = false) {
  const s = settings || (await getSettings());
  const payload = { ...buildPayload(id, s), sample };
  try {
    const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    const tab = tabs[0];
    if (tab && tab.id != null && /^https?:/i.test(tab.url || '')) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content.js'] });
      await chrome.tabs.sendMessage(tab.id, { type: 'show', payload });
      return;
    }
  } catch (e) {
    // fall through to a system notification
  }
  const text = payload.body || payload.title;
  const info = { type: 'basic', iconUrl: ICON, title: payload.title, message: text };
  if (FIREFOX) info.message += '\n' + t(s.lang, 'click_note', { done: payload.buttons.done });
  else info.buttons = [{ title: payload.buttons.done }, { title: payload.buttons.snooze }];
  chrome.notifications.create('n:' + id + ':' + Date.now() + (sample ? ':t' : ''), info);
}

// ---------- user responses ----------

async function handleAction(id, action) {
  if (!REMINDERS[id]) return;
  const s = await getSettings();
  const st = await getState();

  if (action === 'done') {
    const stats = await getStats();
    const key = dayKey();
    stats[key] = stats[key] || {};
    stats[key][id] = (stats[key][id] || 0) + 1;
    const keep = Object.keys(stats).sort().slice(-40);
    const pruned = {};
    for (const k of keep) pruned[k] = stats[k];
    await saveStats(pruned);

    st.skipStreak[id] = 0;
    st.timedOut[id] = false;
    if (id === 'water') {
      st.waterSinceBladder = (st.waterSinceBladder || 0) + 1;
      if (st.waterSinceBladder >= 3 && s.reminders.bladder.enabled) {
        const a = await chrome.alarms.get('r:bladder');
        if (!a || a.scheduledTime - Date.now() > 20 * 60000) {
          await chrome.alarms.create('s:bladder', { delayInMinutes: 20 });
        }
        st.waterSinceBladder = 0;
      }
    }
    if (id === 'bladder') st.waterSinceBladder = 0;
    await saveState(st);
    await restart(id);
  } else if (action === 'snooze') {
    await chrome.alarms.create('s:' + id, { delayInMinutes: s.snoozeMin });
  } else if (action === 'skip') {
    st.skipStreak[id] = (st.skipStreak[id] || 0) + 1;
    st.timedOut[id] = false;
    await saveState(st);
    if (REMINDERS[id].kind === 'daily') {
      await chrome.alarms.create('s:' + id, { delayInMinutes: 60 });
    } else {
      await restart(id, 60);
    }
  } else if (action === 'timeout') {
    // Ignored popup: come back once, a bit later, then wait for the normal cycle.
    if (!st.timedOut[id]) {
      st.timedOut[id] = true;
      await saveState(st);
      await chrome.alarms.create('s:' + id, { delayInMinutes: 15 });
    }
  }
}

// ---------- listeners ----------

chrome.alarms.onAlarm.addListener(async (alarm) => {
  const [kind, id] = alarm.name.split(':');
  if (!REMINDERS[id]) return;
  if (kind === 'r') {
    const st = await getState();
    st.timedOut[id] = false;
    await saveState(st);
  }
  await maybeShow(id, kind === 's');
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg.type === 'action') await handleAction(msg.id, msg.action);
    else if (msg.type === 'test') await deliver(msg.id, null, true);
    else if (msg.type === 'pause') {
      const st = await getState();
      st.pausedUntil = msg.until || 0;
      await saveState(st);
    }
    sendResponse({ ok: true });
  })();
  return true;
});

chrome.notifications.onButtonClicked?.addListener(async (nid, index) => {
  const id = nid.split(':')[1];
  handledNotifications.add(nid);
  if (nid.endsWith(':t')) return void chrome.notifications.clear(nid); // a sample is not counted
  await handleAction(id, index === 0 ? 'done' : 'snooze');
  chrome.notifications.clear(nid);
});

if (FIREFOX) chrome.notifications.onClicked.addListener(async (nid) => {
  handledNotifications.add(nid);
  if (!nid.endsWith(':t')) await handleAction(nid.split(':')[1], 'done');
  chrome.notifications.clear(nid);
});

chrome.notifications.onClosed.addListener(async (nid, byUser) => {
  if (handledNotifications.has(nid)) {
    handledNotifications.delete(nid);
    return;
  }
  if (nid.endsWith(':t')) return;
  const id = nid.split(':')[1];
  await handleAction(id, byUser ? 'skip' : 'timeout');
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.settings) return;
  // Restart the timer only when the timing itself changed, not for language, sound and so on.
  const timing = (s) => s ? JSON.stringify(Object.entries(s.reminders).map(([k, r]) => [k, r.enabled, r.interval, r.time])) : '';
  if (timing(changes.settings.oldValue) !== timing(changes.settings.newValue)) scheduleAll();
});

chrome.runtime.onInstalled.addListener(async (details) => {
  await scheduleAll();
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
});

chrome.runtime.onStartup.addListener(() => {
  ensureAlarms();
});

ensureAlarms();
