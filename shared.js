// Shared constants, strings and storage helpers (used by background, popup and options).

// Bladdy does one thing: a gentle restroom reminder.
export const REMINDERS = {
  bladder: { kind: 'interval', icon: 'seat' }
};

export const STRINGS = {
  fa: {
    app: 'مثانهٔ من',
    tagline: 'یادآور مهربان برای بدنت',
    name_bladder: 'استراحت دستشویی',
    name_water: 'آب',
    name_move: 'حرکت و کشش',
    name_eyes: 'استراحت چشم',
    name_vitamin: 'ویتامین و مکمل',
    msg_bladder_respectful: 'یک استراحت کوتاه: بلند شو، و اگر لازم بود سری به دستشویی بزن.',
    msg_bladder_friendly: 'مثانه‌ات یواشکی می‌گوید سلام. یک سر به دستشویی بزن؟',
    discreet_title: 'استراحت کوتاه',
    msg_water: 'یک لیوان آب بنوش، بدنت ممنون می‌شود.',
    msg_move: 'چند دقیقه بلند شو، راه برو و گردن و شانه‌هایت را شل کن.',
    msg_eyes: 'به چیزی دور نگاه کن و چند بار پلک بزن. حدود ۲۰ ثانیه کافی است.',
    msg_vitamin: 'وقت مکمل‌های روزانه‌ات است.',
    msg_vitamin_label: 'وقت {label} است.',
    done: 'انجام شد',
    done_bladder: 'رفتم',
    done_water: 'خوردم',
    done_vitamin: 'خوردم',
    snooze: '{n} دقیقه بعد',
    click_note: 'برای ثبت «{done}» روی همین اعلان بزنید.',
    skip: 'الان نه',
    // popup
    today: 'امروز',
    nothing_yet: 'هنوز چیزی ثبت نشده است.',
    streak: 'زنجیره: {n} روز پیاپی',
    paused_until: 'تا ساعت {time} ساکت است',
    resume: 'ادامه',
    pause_30: '۳۰ دقیقه ساکت',
    pause_60: '۱ ساعت ساکت',
    pause_tomorrow: 'تا فردا ساکت',
    settings: 'تنظیمات',
    // options
    opt_title: 'تنظیمات مثانهٔ من',
    general: 'عمومی',
    language: 'زبان',
    sound: 'صدای ملایم',
    volume: 'بلندی صدا',
    seconds: 'مدت نمایش پاپ‌آپ (ثانیه)',
    work_hours: 'ساعت کاری',
    from: 'از',
    to: 'تا',
    days: 'روزهای فعال',
    reminders: 'یادآور دستشویی',
    enabled: 'فعال',
    every: 'هر چند دقیقه',
    tone: 'لحن پیام',
    tone_respectful: 'محترمانه',
    tone_friendly: 'دوستانه',
    tone_discreet: 'رمزی، بدون اشاره',
    time_of_day: 'ساعت',
    vitamin_label: 'نام مکمل (اختیاری)',
    test: 'نمایش نمونه',
    saved: 'ذخیره شد',
    privacy: 'همه‌چیز فقط روی این دستگاه می‌ماند. مثانهٔ من محتوای صفحه‌ها را نمی‌خواند و هیچ داده‌ای جایی نمی‌فرستد. دسترسی به سایت‌ها فقط برای نشان دادن پاپ‌آپ روی تب فعال لازم است. این برنامه توصیه‌ی پزشکی نمی‌کند و جای مشورت با پزشک را نمی‌گیرد.',
    day_names: ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
  },
  en: {
    app: 'My Bladder',
    tagline: 'A gentle reminder for your body',
    name_bladder: 'Restroom break',
    name_water: 'Water',
    name_move: 'Move and stretch',
    name_eyes: 'Eye rest',
    name_vitamin: 'Vitamins and supplements',
    msg_bladder_respectful: 'A short break: stand up, and visit the restroom if you need to.',
    msg_bladder_friendly: 'Your bladder is quietly saying hi. Quick restroom trip?',
    discreet_title: 'Short break',
    msg_water: 'Have a glass of water. Your body will thank you.',
    msg_move: 'Stand up, walk a bit, and loosen your neck and shoulders.',
    msg_eyes: 'Look at something far away and blink a few times. About 20 seconds is enough.',
    msg_vitamin: 'Time for your daily supplements.',
    msg_vitamin_label: 'Time for your {label}.',
    done: 'Done',
    done_bladder: 'Went',
    done_water: 'Drank',
    done_vitamin: 'Taken',
    snooze: 'In {n} min',
    click_note: 'Click this notification for “{done}”.',
    skip: 'Not now',
    today: 'Today',
    nothing_yet: 'Nothing logged yet.',
    streak: 'Streak: {n} days in a row',
    paused_until: 'Quiet until {time}',
    resume: 'Resume',
    pause_30: 'Quiet for 30 min',
    pause_60: 'Quiet for 1 hour',
    pause_tomorrow: 'Quiet until tomorrow',
    settings: 'Settings',
    opt_title: 'My Bladder settings',
    general: 'General',
    language: 'Language',
    sound: 'Soft sound',
    volume: 'Volume',
    seconds: 'Popup display time (seconds)',
    work_hours: 'Working hours',
    from: 'From',
    to: 'To',
    days: 'Active days',
    reminders: 'Restroom reminder',
    enabled: 'Enabled',
    every: 'Every (minutes)',
    tone: 'Message tone',
    tone_respectful: 'Respectful',
    tone_friendly: 'Friendly',
    tone_discreet: 'Discreet, no mention',
    time_of_day: 'Time',
    vitamin_label: 'Supplement name (optional)',
    test: 'Show a sample',
    saved: 'Saved',
    privacy: 'Everything stays on this device. My Bladder never reads page content and never sends data anywhere. Site access is only needed to show the popup on your active tab. This extension gives no medical advice and does not replace talking to a doctor.',
    day_names: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  }
};

// The café speaks Persian; English is one click away in the settings.
export function defaultLang() {
  return 'fa';
}

export function defaultSettings() {
  return {
    lang: defaultLang(),
    sound: false,
    volume: 0.25,
    seconds: 20,
    snoozeMin: 10,
    workStart: '09:00',
    workEnd: '18:00',
    days: [0, 1, 2, 3, 4, 5, 6],
    reminders: {
      bladder: { enabled: true, interval: 120, tone: 'respectful' }
    }
  };
}

function merge(base, over) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) {
    return over === undefined ? base : over;
  }
  const out = { ...base };
  for (const k of Object.keys(over || {})) {
    out[k] = k in base ? merge(base[k], over[k]) : over[k];
  }
  return out;
}

export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return merge(defaultSettings(), settings || {});
}

export async function saveSettings(settings) {
  await chrome.storage.local.set({ settings });
}

export async function getState() {
  const { state } = await chrome.storage.local.get('state');
  return { pausedUntil: 0, skipStreak: {}, timedOut: {}, waterSinceBladder: 0, ...(state || {}) };
}

export async function saveState(state) {
  await chrome.storage.local.set({ state });
}

export async function getStats() {
  const { stats } = await chrome.storage.local.get('stats');
  return stats || {};
}

export async function saveStats(stats) {
  await chrome.storage.local.set({ stats });
}

export function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function t(lang, key, vars) {
  let s = (STRINGS[lang] && STRINGS[lang][key]) ?? STRINGS.en[key] ?? key;
  if (vars) for (const k of Object.keys(vars)) s = s.replace('{' + k + '}', vars[k]);
  return s;
}

export function digits(n, lang) {
  const s = String(n);
  return lang === 'fa' ? s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) : s;
}

export function buildPayload(id, s) {
  const lang = s.lang;
  const r = s.reminders[id];
  let title = t(lang, 'app');
  let body = '';
  let icon = REMINDERS[id].icon;
  if (id === 'bladder') {
    if (r.tone === 'discreet') {
      title = t(lang, 'discreet_title');
      icon = 'dropclock';
    } else {
      body = t(lang, 'msg_bladder_' + (r.tone === 'friendly' ? 'friendly' : 'respectful'));
    }
  } else if (id === 'vitamin') {
    body = r.label ? t(lang, 'msg_vitamin_label', { label: r.label }) : t(lang, 'msg_vitamin');
  } else {
    body = t(lang, 'msg_' + id);
  }
  const doneKey = { bladder: 'done_bladder', water: 'done_water', vitamin: 'done_vitamin' }[id] || 'done';
  return {
    id,
    lang,
    dir: lang === 'fa' ? 'rtl' : 'ltr',
    title,
    body,
    icon,
    seconds: s.seconds,
    buttons: {
      done: t(lang, doneKey),
      snooze: t(lang, 'snooze', { n: digits(s.snoozeMin, lang) }),
      skip: t(lang, 'skip')
    },
    sound: { on: !!s.sound, volume: s.volume }
  };
}

// Tiny DOM helper for the popup and options pages.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
