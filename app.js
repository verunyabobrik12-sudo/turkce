'use strict';
(() => {
const CFG = window.LEKSIKON_CONFIG || {};
const SYNC_ON = !!(CFG.url && CFG.key);
// Из одного кода собираются два приложения (build_castor.py): ЛингвоБобрик и LingvoCastor, только испанский.
// Аккаунт и база общие. Колоды и карточки делятся по языку колоды; счётчики дня, настройки и прогресс грамматики у каждого свои.
const CASTOR = false, FIBER = false, DEMO = true;   // демо курса турецкого: самостоятельный проект, код правится здесь
const OWNL = 'tr';                   // язык отдельного приложения
const KS = { tr: window.KURS };      // связные курсы: kurs.js — турецкий, kurs-hi.js — хинди
let KURS = KS.tr || KS.la || null;                                            // курс, который открыт сейчас
const APP = CASTOR ? 'LingvoCastor' : FIBER ? 'LingvoFiber' : 'ЛингвоБобрик';
const PRE = 'ld.';                                 // localStorage общий для всего домена github.io
const OWN_KINDS = ['day', 'set', 'gram'];                       // у LingvoCastor в базе они лежат как «es.day» и т. п.
const SPFX = OWNL ? OWNL + '.' : '';                              // префикс day/set/gram в базе: es. или la.
const mineAll = d => !!d && (OWNL ? d.lang === OWNL : d.lang !== 'es' && d.lang !== 'la');
// пространство: у турецкого и хинди свои главная, колоды, план на день и курс. Остальные языки живут вместе с турецким
const SP = () => KURS ? KURS.L : '';
const spOf = d => d && d.lang === 'hi' ? 'hi' : FIBER ? 'la' : 'tr';
const mineDeck = d => mineAll(d) && (!KURS || spOf(d) === SP());

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const now = () => Date.now();
const DAY = 864e5;
const pl = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };
const cards = n => n + ' ' + pl(n, 'карточка', 'карточки', 'карточек');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// «учебный день» начинается в 4:00: занятия после полуночи не сбрасывают серию и не открывают новый лимит новых слов
const DAYSHIFT = 4 * 3600e3;
const dayDate = () => new Date(Date.now() - DAYSHIFT);
const dayStartMs = () => { const d = dayDate(); d.setHours(0, 0, 0, 0); return d.getTime() + DAYSHIFT; };
const today = () => ymd(dayDate());
const LANGS = [['en','английский'],['de','немецкий'],['fr','французский'],['es','испанский'],['it','итальянский'],['pl','польский'],['pt','португальский'],['tr','турецкий'],['hi','хинди'],['lt','литовский'],['zh','китайский'],['ja','японский'],['ko','корейский'],['la','латынь'],['xx','другой']].filter(([k]) => OWNL ? k === OWNL : k !== 'es' && k !== 'la');   // испанский живёт в LingvoCastor
const langName = c => (LANGS.find(l => l[0] === c) || ['', 'другой'])[1];
const RL = ['Новые', 'Не помню', 'Смутно', 'Средне', 'Почти', 'Знаю'];
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';

/* ---------- local store (IndexedDB) ---------- */
let idb = null;
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const store = (n, m) => idb.transaction(n, m).objectStore(n);
const kvGet = k => idb ? req(store('kv', 'readonly').get(k)) : Promise.resolve(null);
const kvSet = (k, v) => idb ? req(store('kv', 'readwrite').put(v, k)) : Promise.resolve();
const itemPut = (k, v) => idb ? req(store('items', 'readwrite').put(v, k)).catch(storeErr) : Promise.resolve();
function itemsAll() { return new Promise((res, rej) => { const out = []; const c = store('items', 'readonly').openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push([cur.key, cur.value]); cur.continue(); } else res(out); }; c.onerror = () => rej(c.error); }); }
function openIDB() { return new Promise((res, rej) => { const r = indexedDB.open('lingvodemo', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('items'); d.createObjectStore('kv'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
let storeWarned = false;
function storeErr(e) { console.warn(e); if (!storeWarned) { storeWarned = true; toast('Память устройства переполнена или недоступна'); } }

let S = { deck: {}, card: {}, day: {}, set: {}, img: {}, gram: {} };
const tombs = {};
const dirty = new Set();
const noDirty = o => { if (!o || !('dirty' in o)) return o; const { dirty, ...r } = o; return r; };   // служебная метка «не отправлено» не должна попадать в данные и в облако
const splitKey = key => { const i = key.indexOf(':'); return [key.slice(0, i), key.slice(i + 1)]; };
const getAny = key => { const [k, id] = splitKey(key); return (S[k] && S[k][id]) || tombs[key]; };

function put(k, o) {
  const prev = S[k][o.id];
  o = { ...o, k, mod: Math.max(now(), ((prev && prev.mod) || 0) + 1, (o.mod || 0) + 1) };
  const key = k + ':' + o.id;
  S[k][o.id] = o; delete tombs[key]; dirty.add(key);
  itemPut(key, { ...o, dirty: 1 }); scheduleSync();
  return o;
}
function putMany(items) {
  let tx = null, os = null; try { if (idb) { tx = idb.transaction('items', 'readwrite'); os = tx.objectStore('items'); tx.onerror = () => storeErr(tx.error); } } catch (e) {}
  for (const [k, o0] of items) { const prev = S[k][o0.id]; const o = { ...o0, k, mod: Math.max(now(), ((prev && prev.mod) || 0) + 1) }; const key = k + ':' + o.id; S[k][o.id] = o; delete tombs[key]; dirty.add(key); if (os) os.put({ ...o, dirty: 1 }, key); }
  scheduleSync();
}
function del(k, id) {
  const o = S[k][id]; if (!o) return;
  const key = k + ':' + id, t = { k, id, del: 1, mod: Math.max(now(), o.mod + 1) };
  delete S[k][id]; tombs[key] = t; dirty.add(key);
  itemPut(key, { ...t, dirty: 1 }); scheduleSync();
}
const setts = () => ({ goal: 20, auto: false, rate: 0.9, ret: 0.9, newPerDay: 25, revPerDay: null, newFrom: null, type: 'p', name: '', ...(S.set.main || {}) });
const saveSet = o => put('set', { ...setts(), ...o, id: 'main' });

/* ---------- cloud sync (Supabase REST) ---------- */
let lastEmail = '', syncStart = 0, sess = null, syncing = false, again = false, syncT = null, syncState = 'local', syncMsg = '';
function scheduleSync(ms) { if (!sess) return; clearTimeout(syncT); syncT = setTimeout(sync, ms ?? 1500); }
async function call(path, opt = {}, auth = true) {
  const h = { apikey: CFG.key, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (auth && sess) h.Authorization = 'Bearer ' + sess.access_token;
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 25e3);
  let r; try { r = await fetch(CFG.url.replace(/\/$/, '') + path, { ...opt, headers: h, signal: ac.signal }); } catch (e) { throw new TypeError('network'); } finally { clearTimeout(to); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) { const e = new Error((j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status)); e.status = r.status; e.code = j && (j.error_code || j.code); throw e; }
  return j;
}
function setSess(j) {
  sess = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(now() / 1000) + (j.expires_in || 3600), user: { id: j.user.id, email: j.user.email } };
  return kvSet('sess', sess);
}
let refreshing = null;
function ensureToken() {
  if (sess.expires_at * 1000 - now() > 15 * 60e3) return Promise.resolve();   // обновляем за 15 минут до конца, а не в последний момент
  return refreshing || (refreshing = doRefresh().finally(() => { refreshing = null; }));
}
async function doRefresh(retry) {
  const used = sess.refresh_token;
  try { await setSess(await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: used }) }, false)); }
  catch (e) {
    if (!(e.status === 400 || e.status === 401 || e.status === 403)) throw e;          // сеть, сервер — не повод выходить
    const st = await kvGet('sess');                                                     // ключ мог уже обновиться и сохраниться
    if (st && st.refresh_token && st.refresh_token !== used) { sess = st; if (st.expires_at * 1000 > now() + 60e3) return; if (!retry) return doRefresh(true); }
    if (sess.expires_at * 1000 > now() + 30e3) return;                                 // текущий ключ ещё действует — работаем на нём
    lastEmail = sess.user.email; await kvSet('lastEmail', lastEmail); sess = null; await kvSet('sess', null); setSync('err', 'Вход истёк, войдите снова'); render(); throw e;
  }
}
function setSync(st, msg) {
  syncState = st; syncMsg = msg || '';
  const el = $('#sync'); if (!el) return;
  const txt = { local: SYNC_ON ? 'Войти для синхронизации' : 'На этом устройстве', ok: 'Синхронизировано', busy: 'Синхронизирую…', off: 'Офлайн: всё сохранено', err: msg || 'Ошибка синхронизации' }[st];
  el.className = 'sync ' + st; el.lastElementChild.textContent = txt;
}
const fixTs = s => new Date(String(s).replace(/(\.\d{3})\d+/, '$1')).getTime();
// слияние двух версий записи. Карточка: содержимое берём из более новой правки, прогресс (повторения) из той, где повторяли позже.
// День: счётчики только растут, берём максимум
function mergeRec(k, a, b) {
  const mod = Math.max(a.mod, b.mod) + 1;
  if (k === 'day') { const m = { ...b, ...a, mod }; ['n', 'ok', 'nw', 'nr', 'nwh', 'nrh'].forEach(f => { if (a[f] != null || b[f] != null) m[f] = Math.max(a[f] || 0, b[f] || 0); }); return m; }
  const newer = a.mod >= b.mod ? a : b, prog = (a.seen || 0) !== (b.seen || 0) ? ((a.seen || 0) > (b.seen || 0) ? a : b) : ((a.reps || 0) >= (b.reps || 0) ? a : b);
  const m = { ...newer, mod };
  ['p', 'r', 'conf', 'due', 'reps', 'streak', 'seen'].forEach(f => { if (prog[f] !== undefined) m[f] = prog[f]; else delete m[f]; });
  return m;
}
async function sync() {
  if (!sess || !SYNC_ON) { setSync('local'); return; }
  if (syncing) { again = true; return; }
  if (!navigator.onLine) { setSync('off'); return; }
  syncing = true; syncStart = Date.now(); setSync('busy');
  let changed = false;
  try {
    await ensureToken();
    const since = (await kvGet('since')) || '1970-01-01T00:00:00Z';
    let cursor = new Date(Math.max(0, fixTs(since) - 300e3)).toISOString(), last = since;
    let seed = null;
    for (let page = 0; page < 100; page++) {
      const rows = await call('/rest/v1/items?select=id,kind,data,mod,deleted,srv&srv=gt.' + encodeURIComponent(cursor) + '&order=srv.asc&limit=1000');
      for (let r of rows) {
        if (/^(es|la)\./.test(r.id)) { if (r.id.slice(0, 3) !== SPFX) continue; r = { ...r, id: r.id.slice(3) }; }
        else if (OWNL && OWN_KINDS.includes(splitKey(r.id)[0])) { if (CASTOR && r.id === 'set:main' && !r.deleted && r.data && r.data.gd === 'ges') seed = r.data; continue; }
        const [k, id] = splitKey(r.id); if (!S[k]) continue;
        const loc = getAny(r.id);
        if (loc && !loc.del && !r.deleted && dirty.has(r.id) && loc.mod !== r.mod && (k === 'card' || k === 'day')) {   // правили на двух устройствах: сливаем, а не выбираем одно
          const m = mergeRec(k, loc, { ...noDirty(r.data), k, id, mod: r.mod }); S[k][id] = m; itemPut(r.id, { ...m, dirty: 1 }); changed = true; continue;
        }
        if (loc && loc.mod >= r.mod) continue;
        if (r.deleted) { delete S[k][id]; tombs[r.id] = { k, id, del: 1, mod: r.mod }; itemPut(r.id, tombs[r.id]); }
        else { const o = { ...noDirty(r.data), k, id, mod: r.mod }; S[k][id] = o; delete tombs[r.id]; itemPut(r.id, o); }
        dirty.delete(r.id); changed = true;
      }
      if (rows.length) { cursor = rows[rows.length - 1].srv; if (fixTs(cursor) > fixTs(last)) last = cursor; }
      if (rows.length < 1000) break;
    }
    await kvSet('since', last);
    // курс испанского, открытый раньше в ЛингвоБобрике, в LingvoCastor открывается без повторного ввода кода
    if (seed && !setts().gk) { saveSet({ gk: seed.gk, gd: seed.gd, name: setts().name || seed.name || '' }); changed = true; }
    const keys = [...dirty];
    for (let i = 0; i < keys.length; i += 100) {
      const rows = keys.slice(i, i + 100).map(key => { const o = getAny(key); const p = o && OWNL && OWN_KINDS.includes(o.k) ? SPFX : ''; return o ? { user_id: sess.user.id, id: p + key, kind: p + o.k, data: o.del ? null : noDirty(o), mod: o.mod, deleted: !!o.del } : null; }).filter(Boolean);
      if (!rows.length) continue;
      await call('/rest/v1/items?on_conflict=user_id,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(rows) });
      rows.forEach(r => { const id = r.id.replace(/^es\./, ''), cur = getAny(id); if (cur && cur.mod === r.mod) { dirty.delete(id); itemPut(id, { ...cur }); } else if (!cur) dirty.delete(id); });
    }
    setSync(dirty.size ? 'busy' : 'ok');
    if (!dirty.size && !setts().trfx) setTimeout(trFix, 500);
    if (!dirty.size) { kSeedLa(); kImgLa(); }
  } catch (e) {
    console.warn(e);
    if (!sess) {} else if (!navigator.onLine || e instanceof TypeError) setSync('off');
    else setSync('err', e.status === 404 ? 'Нет таблицы items в базе' : 'Ошибка синхронизации');
  }
  syncing = false;
  if (changed && !busyView()) render();
  if (again) { again = false; scheduleSync(300); }
}
const busyView = () => ['study', 'learn', 'test', 'match', 'flip', 'bulk', 'leech', 'gex', 'kex'].includes(view.name) || !!$('#modal').innerHTML || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
async function signIn(email, pass, signup) {
  let j;
  if (signup) {
    j = await call('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password: pass }) }, false);
    if (!j.access_token) return 'confirm';
  } else j = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: pass }) }, false);
  // чужие карточки не должны попасть в этот аккаунт
  const owner = await kvGet('owner');
  if (owner && owner !== j.user.id) {
    if (dirty.size) throw new Error('other-account');
    await wipeLocal();
  }
  await setSess(j); await kvSet('owner', j.user.id);
  Object.keys(S).forEach(k => Object.values(S[k]).forEach(o => dirty.add(k + ':' + o.id)));
  Object.keys(tombs).forEach(k => dirty.add(k));
  await sync(); return 'ok';   // сразу показываем главную уже с карточками
}
// убрать с устройства всё, что принадлежит аккаунту: карточки, прогресс, имя
async function wipeLocal() {
  clearTimeout(syncT);
  if (idb) await req(store('items', 'readwrite').clear());
  Object.keys(S).forEach(k => { S[k] = {}; }); Object.keys(tombs).forEach(k => delete tombs[k]); dirty.clear();
  await kvSet('since', null); await kvSet('owner', null); await kvSet('lastEmail', null); lastEmail = '';
  try { localStorage.removeItem('lastPage'); } catch (e) {}
}
// выход: сначала отправляем несохранённое; если не получилось, ничего не стираем (false)
async function signOut(force) {
  for (let i = 0; syncing && i < 150; i++) await new Promise(r => setTimeout(r, 200));
  await sync();
  if (dirty.size && !force) return false;
  try { await call('/auth/v1/logout?scope=local', { method: 'POST' }); } catch (e) {}
  sess = null; await kvSet('sess', null); await wipeLocal(); setSync('local'); return true;
}

/* ---------- model ---------- */
const decks = () => Object.values(S.deck).filter(mineDeck).sort((a, b) => (b.used || b.created) - (a.used || a.created));
const cardsOf = id => Object.values(S.card).filter(c => c.deck === id).sort((a, b) => a.created - b.created);
const folders = () => [...new Set(decks().map(d => d.folder || '').filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
function stats(cs) { const n = cs.length, by = [0, 0, 0, 0, 0, 0]; let sum = 0, due = 0; const t = now(); cs.forEach(c => { by[c.conf || 0]++; sum += c.conf || 0; if (isDue(c, t)) due++; }); return { n, by, m: n ? Math.round(sum / (5 * n) * 100) : 0, due, fresh: by[0] }; }

/* ---------- FSRS-4.5: память по каждой стороне карточки ----------
   p — вспомнить слово по переводу (production), r — понять слово (recognition).
   Состояние стороны: { s: стабильность в днях, d: трудность 1–10, t: последнее повторение, due, n: повторений, l: забываний } */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const FF = 19 / 81, FDEC = -0.5, LEECH = 4;
const clampD = d => Math.min(10, Math.max(1, d));
const fR = (days, s) => Math.pow(1 + FF * days / s, FDEC);
const fD0 = g => clampD(W[4] - (g - 3) * W[5]);
const fIv = s => { let d = s / FF * (Math.pow(setts().ret, 1 / FDEC) - 1); if (d >= 3) d *= 0.95 + Math.random() * 0.1; return Math.min(365, Math.max(1, Math.round(d))); };
const G = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 4 }; // кнопки 1–5 → Again, Again, Hard, Good, Easy
function fsrs(st, g, t) {
  let s, d;
  if (!st) { s = W[g - 1]; d = fD0(g); }
  else {
    const R = fR(Math.max(0, (t - st.t) / DAY), st.s);
    d = clampD(W[7] * fD0(3) + (1 - W[7]) * (st.d - W[6] * (g - 3)));
    s = g === 1 ? Math.min(st.s, W[11] * Math.pow(st.d, -W[12]) * (Math.pow(st.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)))
      : st.s * (Math.exp(W[8]) * (11 - st.d) * Math.pow(st.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1) + 1);
  }
  s = Math.max(0.1, s);
  return { s: +s.toFixed(3), d: +d.toFixed(3), t, due: g === 1 ? t + 10 * 60e3 : t + fIv(s) * DAY, n: ((st && st.n) || 0) + 1, l: ((st && st.l) || 0) + (g === 1 && st ? 1 : 0) };
}
const IV = { 1: 10 * 60e3, 2: DAY, 3: 3 * DAY, 4: 7 * DAY, 5: 21 * DAY };
const LEG_S = { 1: 0.3, 2: 1, 3: 3, 4: 7, 5: 21 };
const deckOf = c => S.deck[c.deck] || {};
const prim = c => { const d = deckOf(c).dir || 'fwd'; return d === 'rev' ? ['p'] : d === 'mix' ? ['p', 'r'] : ['r']; };
const secOf = c => { const d = deckOf(c).dir || 'fwd'; return d === 'rev' ? 'r' : d === 'mix' ? null : 'p'; };
// состояние стороны; у старых карточек (до FSRS) выводится из оценки 1–5
function stOf(c, dir) {
  if (c[dir]) return c[dir];
  if (c.conf && !c.p && !c.r && prim(c).includes(dir)) return { s: LEG_S[c.conf], d: 5, t: c.seen || Math.max(0, (c.due || now()) - IV[c.conf]), due: c.due || 0, n: c.reps || 1, l: 0 };
  return null;
}
function active(c) {
  const p = prim(c), sd = secOf(c), on = deckOf(c).both === 'on';   // вторая сторона только если её включили в настройках колоды (раньше появлялась сама, когда слово закреплялось)
  return sd && on ? [...p, sd] : p;
}
const isFresh = c => !stOf(c, 'p') && !stOf(c, 'r');
const isDue = (c, t) => active(c).some(d => { const s = stOf(c, d); return s && s.due <= (t || now()); });
const lapses = c => ((c.p && c.p.l) || 0) + ((c.r && c.r.l) || 0);
const isLeech = c => lapses(c) >= LEECH;
const ikey = (id, dir) => id + ':' + dir;
const unkey = k => { const i = k.lastIndexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; };
// новая версия карточки после ответа: g — оценка FSRS 1–4, r — кнопка 1–5 для цвета
function review(c, dir, g, r, soft) {
  const n = { ...c }, t = now();
  ['p', 'r'].forEach(d => { if (!n[d]) { const s = stOf(c, d); if (s) n[d] = s; } });
  const old = n[dir];
  n[dir] = soft && old ? { ...old, due: g === 1 ? t + 10 * 60e3 : Math.max(old.due, t + fIv(old.s) * DAY) } : fsrs(old, g, t);
  if (prim(c).includes(dir) || !n.conf) n.conf = r;
  n.reps = (n.reps || 0) + 1; n.seen = t;
  n.due = Math.min(...['p', 'r'].filter(d => n[d]).map(d => n[d].due));
  return n;
}
function logNew(first) { const d = today(), o = S.day[d] || { id: d, n: 0, ok: 0 }, f = first ? 'nw' : 'nr'; put('day', { ...o, [f]: (o[f] || 0) + 1, ...(SP() === 'hi' ? { [f + 'h']: (o[f + 'h'] || 0) + 1 } : {}) }); }
// nw и nr — всего за день, nwh и nrh — из них хинди
const dayNew = (d, f) => SP() === 'hi' ? d[f + 'h'] || 0 : (d[f] || 0) - (d[f + 'h'] || 0);
const NF = () => SP() === 'hi' ? 'newFromHi' : 'newFrom';
// очередь: срочные (самые забытые первыми), новые стороны, новые карточки, остальные
// сторона карточки на время учёбы: как в наборе, наоборот или обе
const SIDE = { deck: c => active(c), rev: c => prim(c).length > 1 ? ['p', 'r'] : [secOf(c)], both: () => ['p', 'r'] };
function queueOf(cs, o) {
  const t = now(), due = [], side = [], fresh = [], later = [], dirs = SIDE[(o && o.side) || 'deck'] || SIDE.deck;
  cs.forEach(c => {
    if (isFresh(c)) { fresh.push(c); return; }
    dirs(c).forEach(d => { const s = stOf(c, d); if (!s) side.push(ikey(c.id, d)); else { const r = fR(Math.max(0, (t - s.t) / DAY), s.s); (s.due <= t ? due : later).push([ikey(c.id, d), r]); } });
  });
  const byR = (a, b) => a[1] - b[1]; due.sort(byR); later.sort(byR);
  const dc = c => deckOf(c).created || 0;
  fresh.sort((a, b) => dc(a) - dc(b) || a.created - b.created);
  return { due: due.map(x => x[0]), side, fresh: fresh.map(c => ikey(c.id, dirs(c)[0])), later: later.map(x => x[0]), freshCards: fresh };
}
// лимит повторений в день: по умолчанию 8 на каждое новое слово, но не меньше 100 (по расчёту FSRS обычная нагрузка около 6 на новое слово); 0 — без лимита
const revCap = s => s.revPerDay == null ? Math.max(100, 8 * s.newPerDay) : s.revPerDay;
// сколько сторон карточек уже повторено сегодня (не считая первого знакомства)
function reviewedToday() {
  const t0 = dayStartMs(); let n = 0;
  Object.values(S.card).filter(c => mineDeck(S.deck[c.deck])).forEach(c => ['p', 'r'].forEach(d => { const st = c[d]; if (st && st.t >= t0 && st.n > 1) n++; }));
  return n;
}
function todayPlan() {
  const s = setts(), day = S.day[today()] || {}, all = srcCards({ t: 'all' });
  const q = queueOf(all), nf = s[NF()], from = nf && nf.length ? new Set(nf) : null;
  const pool = q.freshCards.filter(c => c.term && c.tr && (!from || from.has(c.deck)));   // карточку без ответа учить нельзя
  const nLeft = Math.max(0, s.newPerDay - dayNew(day, 'nw')), sLeft = Math.max(0, s.newPerDay - dayNew(day, 'nr'));
  const leech = all.filter(c => isLeech(c));
  const cap = revCap(s), room = cap ? Math.max(0, cap - reviewedToday()) : Infinity, dueNow = q.due.slice(0, room);   // самые забытые первыми, остальные ждут до завтра
  return { rev: [...dueNow, ...q.side.slice(0, sLeft)], over: q.due.length - dueNow.length, due: dueNow.length, side: Math.min(q.side.length, sLeft), fresh: pool.slice(0, nLeft).map(c => c.id), pool: pool.length, nLeft, leech, leechNo: leech.filter(c => !c.mn).length };
}
function newCard(deck, o) { return { id: uid(), deck, term: '', tr: '', ex: '', note: '', mn: '', img: '', star: false, conf: 0, due: 0, reps: 0, streak: 0, created: now() + Math.random(), ...o }; }
function newDeck(name, lang, folder) { return put('deck', { id: uid(), name: name || 'Новая колода', lang: OWNL || lang || 'en', dir: 'fwd', folder: folder || '', created: now(), used: now(), best: 0 }); }
function touch(id) { const d = S.deck[id]; if (d) put('deck', { ...d, used: now() }); }
function logDay(ok) { const d = today(); const o = S.day[d] || { id: d, n: 0, ok: 0 }; put('day', { ...o, n: (o.n || 0) + 1, ok: (o.ok || 0) + (ok ? 1 : 0) }); }
// маскот: нарисованные позы в assets/bob; в спокойной позе моргает
const bobImg = (p, c) => `<img class="${c}" src="assets/bob/${p}.webp" alt="" draggable="false">`;
function beaver(mood, cls) {
  const p = mood || 'idle';
  return `<span class="bob ${p} ${cls || ''}" aria-hidden="true">${bobImg(p, 'main')}${p === 'idle' ? bobImg('blink', 'blink') : ''}</span>`;
}
// нажатие на бобра: по очереди вопрос по своим словам, ответ на него и проделки
const BOB_SAY = [['slap', 'Хвостом хлоп! Плотина сама себя не построит.'], ['love', 'Ой, приятно. Погладь ещё.'], ['slap', 'Бобры не сдаются. Ты тоже.'], ['love', 'Хрум! Это было слово на удачу.']];
let bobQ = null, bobN = 0, bobT = null;
function bobTap(btn) {
  const bub = btn.parentNode.querySelector('.bub'); if (!bub) return;
  const pose = (p, move) => { btn.innerHTML = beaver(p, move); clearTimeout(bobT); if (p !== 'think') bobT = setTimeout(() => { btn.innerHTML = beaver(btn.dataset.base); }, 3500); };
  bobN++;
  if (bobQ) { const c = bobQ; bobQ = null; bub.innerHTML = `${esc(c.term)} — ${esc(c.tr)}`; pose('joy', 'r-jump'); if (setts().auto) speak(fw(c), langOf(c)); return; }
  const all = srcCards({ t: 'all' }), seen = all.filter(c => !isFresh(c)), pool = seen.length ? seen : all;
  if (pool.length && bobN % 3) { bobQ = pool[Math.floor(Math.random() * pool.length)]; bub.innerHTML = `Помнишь, что такое «${esc(bobQ.term)}»?`; pose('think', 'r-wiggle'); return; }
  const [p, t] = BOB_SAY[Math.floor(Math.random() * BOB_SAY.length)]; bub.innerHTML = t; pose(p, 'r-wiggle');
}
const HI = { hi: ['नमस्ते', 'बहुत अच्छा!', 'शाबाश!'], tr: ['Merhaba', 'Harika!', 'Süper!', 'Aferin!', 'Çok iyi!'], en: ['Hello', 'Great!', 'Awesome!', 'Well done!'], es: ['Hola', '¡Genial!', '¡Muy bien!'], fr: ['Salut', 'Super !', 'Bravo !'], de: ['Hallo', 'Super!', 'Sehr gut!'], it: ['Ciao', 'Ottimo!', 'Bravo!'], pt: ['Olá', 'Ótimo!', 'Muito bem!'], pl: ['Cześć', 'Świetnie!', 'Brawo!'], lt: ['Labas', 'Puiku!', 'Šaunu!'] };
const hi = () => HI[SP() === 'hi' ? 'hi' : (decks()[0] || {}).lang] || ['Привет', 'Отлично!', 'Здорово!'];
const xpDay = d => (d.ok || 0) * 10 + Math.max(0, (d.n || 0) - (d.ok || 0)) * 3 + (d.nw || 0) * 5;
const xpAll = () => Object.values(S.day).reduce((s, d) => s + xpDay(d), 0);
const xpToday = () => S.day[today()] ? xpDay(S.day[today()]) : 0;
function xpHelp() { const lv = level(xpAll()); modal(`<h3>Как начисляется XP</h3><p>Верный ответ — <b>10 XP</b>, ошибка — <b>3 XP</b>, первое знакомство с новым словом — ещё <b>+5 XP</b>.</p><p>XP копятся и не сгорают. Сегодня набрано <b>${xpToday()}</b>, всего <b>${xpAll()}</b>.</p><p class="sm mut">Уровень ${lv.L}: ${lv.cur} из ${lv.need}. Каждый следующий уровень на 500 XP длиннее предыдущего.</p><div class="row" style="justify-content:flex-end"><button class="btn pri" data-act="close">Понятно</button></div>`); }
const LVN = ['Бобрёнок', 'Бобрик', 'Бобр-путешественник', 'Бобр-полиглот', 'Строитель плотин', 'Хозяин запруды', 'Капитан реки', 'Мудрый бобр', 'Легенда ЛингвоБобрика'];
function level(x) { let L = 1, base = 0; while (x >= base + 500 * L) { base += 500 * L; L++; } return { L, cur: x - base, need: 500 * L, name: LVN[Math.min(L - 1, LVN.length - 1)] }; }
const known = cs => cs.filter(c => (c.conf || 0) >= 4).length;
function ring(p, col, size, w, txt) { const r = (size - w) / 2, C = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p)); return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--rt,#F8F2E9)" stroke-width="${w}"/>${v ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C * v / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ''}${txt != null ? `<text x="50%" y="50%" dy=".35em" text-anchor="middle">${txt}</text>` : ''}</svg>`; }
const FLAME = '<svg viewBox="0 0 18 22" width="18" height="20" aria-hidden="true"><path d="M9 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z" fill="#FF7A2F"/><path d="M9 11c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1-3 1 1 2 0 2-2z" fill="#FFC93C"/></svg>';
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let instEv = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEv = e; if (view.name === 'home') render(); });
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installTip() {
  if (standalone() || localStorage.getItem(PRE + 'instHide')) return '';
  return `<div class="inst">${beaver('', 'mini')}<div><b>${APP} как приложение</b><span>Значок на экране и работа во весь экран</span></div><button class="ico" data-act="instHide" aria-label="Скрыть">✕</button><button class="btn go" data-act="install">Установить как приложение</button></div>`;
}
// где браузер умеет ставить сам — ставим по нажатию; на iPad и iPhone это можно только вручную, показываем шаги
async function installApp() {
  if (instEv) { const e = instEv; instEv = null; e.prompt(); await e.userChoice.catch(() => {}); render(); return; }
  const steps = isIOS() ? ['Откройте эту страницу в Safari', 'Нажмите «Поделиться» (квадрат со стрелкой вверх)', 'Выберите «На экран „Домой“», затем «Добавить»']
    : ['Откройте меню браузера', 'Выберите «Установить приложение» или «Добавить на главный экран»', 'Подтвердите установку'];
  modal(`<h3>Установить как приложение</h3><ol class="steps3">${steps.map(t => `<li>${t}</li>`).join('')}</ol>${isIOS() ? '<p class="sm mut">Затем откройте приложение с нового значка и войдите в аккаунт: у значка своя память, отдельная от Safari.</p>' : ''}<div class="row" style="justify-content:flex-end"><button class="btn pri" data-act="close">Понятно</button></div>`);
}
function pathCard() {
  const all = srcCards({ t: 'all' }), tr = all.filter(c => langOf(c) === 'tr'), cs = tr.length ? tr : all; if (!cs.length) return '';
  const k = known(cs), M = (tr.length ? ['Привет', 'Кафе', 'Отель', 'Переговоры'] : ['Старт', 'Основы', 'Уверенно', 'Свободно']).map((l, i) => [[0, 100, 300, 600][i], l]), top = Math.max(cs.length, 1000);
  const ends = [100, 300, 600, top];
  const seg = M.map(([s], i) => { const e = ends[i], f = Math.max(0, Math.min(1, (k - s) / (e - s))); return `<div><span style="width:${f * 100}%"></span></div>`; }).join('');
  return `<div class="pathc"><div class="row sp"><h2>${tr.length ? 'Путь в Стамбул' : 'Ваш путь'}</h2><b class="pk">${k} / ${cs.length}</b></div><div class="steps">${seg}</div><div class="stl">${M.map(([s, l]) => `<span class="${k >= s ? 'on' : ''}">${l}</span>`).join('')}</div><p class="sm mut">Слово считается выученным с оценкой «почти» или «знаю».</p></div>`;
}
function streakDays() { const d = dayDate(); let s = 0; if (!(S.day[ymd(d)] && S.day[ymd(d)].n)) d.setDate(d.getDate() - 1); while (S.day[ymd(d)] && S.day[ymd(d)].n) { s++; d.setDate(d.getDate() - 1); } return s; }
function fmtDue(c) { if (isFresh(c)) return 'новая'; if (isDue(c)) return 'повторить сейчас'; const d = c.due - now(); if (d <= 0) return 'повторить сейчас'; if (d < 3600e3) return 'через ' + Math.max(1, Math.round(d / 60e3)) + ' мин'; if (d < DAY) return 'через ' + Math.round(d / 3600e3) + ' ч'; const n = Math.round(d / DAY); return 'через ' + n + ' ' + pl(n, 'день', 'дня', 'дней'); }
function barHTML(st, big) { if (!st.n) return `<div class="bar${big ? ' big' : ''}"></div>`; return `<div class="bar${big ? ' big' : ''}">${[1, 2, 3, 4, 5, 0].map(k => st.by[k] ? `<span ${big ? `data-act="filt" data-k="${k}" title="${RL[k]}: ${st.by[k]}"` : ''} style="width:${st.by[k] / st.n * 100}%;background:var(--c${k})"></span>` : '').join('')}</div>`; }
function srcCards(src) {
  const live = Object.values(S.card).filter(c => mineDeck(S.deck[c.deck])); let cs;
  if (src.t === 'deck') cs = live.filter(c => c.deck === src.id);
  else if (src.t === 'folder') { const ids = new Set(decks().filter(d => (d.folder || '') === src.f).map(d => d.id)); cs = live.filter(c => ids.has(c.deck)); }
  else if (src.t === 'due') { const t = now(); cs = live.filter(c => isDue(c, t)); }
  else if (src.t === 'ids') cs = src.ids.map(i => S.card[i]).filter(c => c && S.deck[c.deck]);
  else if (src.t === 'leech') cs = live.filter(isLeech);
  else if (src.t === 'loose') cs = live.filter(c => !(S.deck[c.deck].folder));
  else if (src.t === 'decks') { const ids = new Set(src.ids); cs = live.filter(c => ids.has(c.deck)); }
  else cs = live;
  if (src.star) cs = cs.filter(c => c.star);
  return cs.sort((a, b) => a.created - b.created);
}
function srcName(src) { if (src.t === 'all' && src.star) return 'Избранное'; if (src.t === 'today') return 'Сегодня'; if (src.t === 'leech') return 'Трудные слова'; return src.t === 'deck' ? (S.deck[src.id] || {}).name || 'Колода' : src.t === 'folder' ? src.f : src.t === 'loose' ? 'Без класса' : src.t === 'due' ? 'Все срочные' : src.t === 'ids' ? src.title || 'Ошибки' : src.t === 'decks' ? 'Выбранные колоды' : 'Все колоды'; }
const backAct = src => src.k ? `data-act="theme" data-id="${esc(src.k.id)}"` : src.t === 'deck' ? `data-act="open" data-id="${esc(src.id)}"` : src.t === 'folder' ? `data-act="openF" data-f="${esc(src.f)}"` : src.t === 'loose' ? 'data-act="openF" data-f=""' : 'data-act="home"';
const dirOf = c => (S.deck[c.deck] || {}).dir || 'fwd';
const langOf = c => (S.deck[c.deck] || {}).lang;
const ACC = { es: 'á é í ó ú ñ ü ¿ ¡', fr: 'é è ê à â ç ô û ù ë ï œ', de: 'ä ö ü ß', it: 'à è é ì ò ù', pt: 'ã õ á é í ó ú â ê ô ç', pl: 'ą ć ę ł ń ó ś ź ż', lt: 'ą č ę ė į š ų ū ž', tr: 'ç ğ ı İ ö ş ü â' };
// деванагари: своя клавиатура, чтобы не ставить раскладку. Строки: знаки гласных, гласные, согласные по месту произношения
const DEV = ['ा ि ी ु ू े ै ो ौ ं', 'अ आ इ ई उ ऊ ए ऐ ओ औ', 'क ख ग घ च छ ज झ य र', 'ट ठ ड ढ ण त थ द ध न', 'प फ ब भ म ल व श ष स', 'ह ड़ ढ़ ज़ फ़ ख़ ँ ् ़ ृ'];
const ownKb = () => localStorage.getItem(PRE + 'hikb') === 'own';
const devKeys = () => ownKb() ? '<button type="button" class="link sm" data-act="hikb">Показать клавиатуру деванагари</button>'
  : `<div class="acc dkb" lang="hi">${DEV.map((r, i) => r.split(' ').map(ch => `<button type="button" data-act="acc" data-ch="${ch}"${i < 2 ? ' class="v"' : ''}>${/^\p{M}/u.test(ch) ? '◌' + ch : ch}</button>`).join('')).join('')}<button type="button" class="sp" data-act="acc" data-ch=" ">пробел</button>${[',', '।', '?'].map(x => `<button type="button" data-act="acc" data-ch="${x}">${x}</button>`).join('')}<button type="button" class="bs" data-act="accDel" aria-label="Стереть">⌫</button><button type="button" class="link sm own" data-act="hikb">У меня есть своя раскладка</button></div>`;
// пока открыта наша клавиатура, телефон не поднимает свою
const kbMode = () => { if ($('.dkb')) $$('#ans,#kans,#gans,.kdi,#kfree').forEach(i => i.setAttribute('inputmode', 'none')); };
const accKeys = lang => lang === 'hi' ? devKeys() : (ACC[lang] || '') ? `<div class="acc">${ACC[lang].split(' ').map(ch => `<button type="button" data-act="acc" data-ch="${ch}">${ch}</button>`).join('')}</div>` : '';
// скобки внутри слова («kal(ın)», «Здравствуй(-те)») остаются в слове; отдельные уходят на вторую строку:
// слово на изучаемом языке — крупно, пояснение по-русски — мелко
const big = (s, cls) => {
  const str = String(s || ''), m = [...str.matchAll(/\(/g)].find(x => !(/\p{L}$/u.test(str.slice(0, x.index)) && /^\(-?\p{L}{1,4}\)/u.test(str.slice(x.index))));
  if (/[\u0900-\u097f]/.test(str)) cls += ' dev';
  const main = m ? str.slice(0, m.index).trim() : '';
  if (!main) return `<div class="${cls}">${esc(str)}</div>`;
  const rest = str.slice(m.index), word = /\p{L}{2}/u.test(rest) && !/[а-яё]/i.test(rest);
  return `<div class="${cls}">${esc(main)}</div><div class="alt${word ? ' var' : ''}">${esc(rest)}</div>`;
};
// картинка хранится в двух видах: в карточке лежит миниатюра (c.img, для списков), полная — отдельной записью S.img[id]
const imgFull = c => (c && S.img[c.id] && S.img[c.id].data) || (c && c.img) || '';
const imgWith = (c, termSide) => c.img && ((c.imgOn || 'tr') === 'term') === termSide ? imgFull(c) : '';
const IMG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>';

/* ---------- speech (device voices, work offline) ---------- */
// из установленных голосов нужного языка берём самый качественный
const HOME_LOC = { hi: ['hi-in'], en: ['en-us', 'en-gb'], es: ['es-es'], fr: ['fr-fr'], de: ['de-de'], it: ['it-it'], pt: ['pt-pt', 'pt-br'], zh: ['zh-cn'] };
const BAD_VOICE = /compact|eloquence|espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa|rocko|shelley|sandy|reed|flo\b|eddy|fred|junior|kathy|ralph/i;
function bestVoice(list, lang) {
  if (lang === 'la') lang = 'it';
  const loc = v => String(v.lang || '').toLowerCase().replace('_', '-');
  const score = v => { const n = v.name + ' ' + (v.voiceURI || ''); return (/premium/i.test(n) ? 8 : /enhanced|улучш|neural|natural/i.test(n) ? 6 : /google|siri/i.test(n) ? 4 : 0) + ((HOME_LOC[lang] || [lang + '-' + lang]).includes(loc(v)) ? 2 : 0) + (v.localService ? 1 : 0) - (BAD_VOICE.test(n) ? 10 : 0); };
  return list.filter(v => loc(v).split('-')[0] === lang && (v.localService || navigator.onLine)).sort((a, b) => score(b) - score(a))[0];
}
/* латынь: голоса латыни в устройствах нет, читает итальянский голос. Перед чтением слово переписывается итальянской орфографией
   по классическому произношению (c и g всегда твёрдые, ae → ai, v → u), ударный гласный помечается знаком ударения по закону предпоследнего слога */
const LA_LONG = { 'ā': 'a', 'ē': 'e', 'ī': 'i', 'ō': 'o', 'ū': 'u', 'ȳ': 'i' }, LA_ACC = { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' };
function laWord(w0) {
  const s = w0.toLowerCase().replace(/ph/g, 'p').replace(/th/g, 't').replace(/rh/g, 'r').replace(/ch/g, 'c').replace(/y/g, 'i'), U = [];
  const base = c => LA_LONG[c] || c, isV = c => !!c && 'aeiou'.includes(base(c));
  for (let i = 0; i < s.length;) {
    const c = s[i], n = s[i + 1] || '';
    if ((c === 'q' || (c === 'g' && s[i - 1] === 'n')) && base(n) === 'u' && isV(s[i + 2])) { U.push({ t: 'c', s: c + 'u' }); i += 2; continue; }
    if (isV(c)) {
      const d = base(c) + n;
      if (!LA_LONG[c] && ['ae', 'oe', 'au'].includes(d)) { U.push({ t: 'v', s: d, long: 1 }); i += 2; continue; }
      if ((c === 'i' || c === 'u') && isV(n) && (!U.length || U[U.length - 1].t === 'v')) { U.push({ t: 'c', s: c }); i++; continue; }   // i, u перед гласным в начале слова и между гласными — согласные
      U.push({ t: 'v', s: base(c), long: !!LA_LONG[c] }); i++; continue;
    }
    U.push({ t: 'c', s: c === 'v' ? 'u' : c === 'j' ? 'i' : c, dbl: c === 'x' || c === 'z' }); i++;
  }
  const V = U.map((u, i) => u.t === 'v' ? i : -1).filter(i => i >= 0); let st = -1;
  if (V.length === 2) st = V[0];
  else if (V.length > 2) { const p = V[V.length - 2], c = U.slice(p + 1, V[V.length - 1]).filter(u => u.s !== 'h'), n = c.reduce((a, u) => a + (u.dbl ? 2 : 1), 0),
    mcl = c.length === 2 && 'bpdtgcf'.includes(c[0].s) && 'lr'.includes(c[1].s); st = U[p].long || (n >= 2 && !mcl) ? p : V[V.length - 3]; }
  return U.map((u, i) => { const x = u.s;
    if (u.t === 'v') return i === st ? (x.length === 2 ? LA_ACC[x[0]] + (x === 'au' ? 'u' : 'i') : LA_ACC[x]) : x === 'ae' ? 'ai' : x === 'oe' ? 'oi' : x;
    if (x === 'h') return '';
    const nx = U[i + 1]; return (x === 'c' || x === 'g') && nx && nx.t === 'v' && (nx.s === 'e' || nx.s === 'i') ? x + 'h' : x; }).join('');
}
const laSay = t => String(t).normalize('NFC').replace(/[a-zA-ZāēīōūȳĀĒĪŌŪȲ]+/g, w => laWord(w.normalize('NFC').toLowerCase().replace(/[ĀĒĪŌŪȲ]/g, c => c.toLowerCase())));
let readTok = 0;
// полный код языка: без голоса iPhone по одному «it» его не находит
const fullLoc = l => ((HOME_LOC[l] || [l + '-' + l])[0]).replace(/-(\w+)$/, (m, r) => '-' + r.toUpperCase());
// голоса нужного языка на устройстве нет: говорим, где его скачать, а не молчим. Один раз за запуск
const VOICE_LANG = { la: 'итальянский', it: 'итальянский', tr: 'турецкий', hi: 'хинди', es: 'испанский', fr: 'французский', de: 'немецкий', en: 'английский', pt: 'португальский', zh: 'китайский' };
const VOICE_HOW = l => `<p><b>iPhone, iPad:</b> Настройки → Универсальный доступ → Устный контент → Голоса → ${VOICE_LANG[l] ? VOICE_LANG[l][0].toUpperCase() + VOICE_LANG[l].slice(1) : 'нужный язык'}. Скачайте любой голос, кроме шуточных (подойдут Alice, Federica, Luca), и закройте приложение полностью: смахните его вверх в списке открытых.</p>
  <p><b>Android:</b> Настройки → Специальные возможности → Синтез речи → Google → Установка голосовых данных → ${VOICE_LANG[l] || 'нужный язык'}.</p>
  <p><b>Windows:</b> Параметры → Время и язык → Речь → Добавить голоса → ${VOICE_LANG[l] || 'нужный язык'}.</p>`;
let voiceWarned = false;
function noVoice(lang) {
  if (voiceWarned) return; voiceWarned = true;
  const n = VOICE_LANG[lang] || 'нужный';
  modal(`<h3>Нет ${lang === 'la' ? 'голоса для латыни' : 'голоса'}</h3><p>${lang === 'la' ? 'Латынь читает итальянский голос устройства, а на этом устройстве его нет.' : `На этом устройстве нет голоса «${esc(n)}».`} Голос бесплатный, скачивается один раз и потом работает без интернета.</p>${VOICE_HOW(lang)}<div class="row" style="justify-content:flex-end"><button class="btn pri" data-act="close" autofocus>Понятно</button></div>`);
}
function speak(text, lang) {
  if (!text || !window.speechSynthesis) return;
  if (isRu(text) && !CYR_LANGS.includes(lang)) return;   // русский не озвучиваем: учим другой язык
  const lang0 = lang;
  if (lang === 'la') { text = laSay(text); lang = 'it'; }
  try {
    const list = lang && lang !== 'xx' ? speechSynthesis.getVoices() : [], v = list.length ? bestVoice(list, lang) : null;
    const u = new SpeechSynthesisUtterance(text);
    if (lang && lang !== 'xx') {
      if (v) { u.voice = v; u.lang = v.lang.replace('_', '-'); }
      else { u.lang = fullLoc(lang); if (list.length) noVoice(lang0); }   // пустой список: голоса ещё грузятся, предупреждать рано
    }
    u.rate = setts().rate;
    if (speechSynthesis.paused) speechSynthesis.resume();   // после сворачивания iPhone иногда оставляет речь на паузе
    speechSynthesis.cancel(); speechSynthesis.speak(u); return u;
  } catch (e) {}
}
// строка в настройках: каким голосом читается язык приложения
const voiceLine = l => { if (!canSpeak) return ''; const list = speechSynthesis.getVoices(); if (!list.length) return ''; const v = bestVoice(list, l);
  return v ? `<p class="sm mut">${l === 'la' ? 'Латынь читает' : 'Читает'} голос ${esc(v.name.replace(/\s*\(.*\)$/, ''))} (${esc(v.lang)}).</p>` : `<p class="sm">${l === 'la' ? 'Для латыни нужен итальянский голос, а на этом устройстве его нет.' : 'Голоса этого языка на устройстве нет.'} <button type="button" class="link sm" data-act="voiceHow" data-l="${l}">Как установить</button></p>`; };
if (window.speechSynthesis) speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => { if (view && view.name === 'settings' && !$('#modal').innerHTML) render(); });
const canSpeak = !!window.speechSynthesis;
// «Не могу слушать»: задания на слух выключаются на 15 минут на этом устройстве (метро, тишина вокруг)
const EAR_OFF = PRE + 'earOff', EAR_MIN = 15;
const earOff = () => +(localStorage.getItem(EAR_OFF) || 0) > Date.now();
function earPause(back) { localStorage.setItem(EAR_OFF, String(Date.now() + EAR_MIN * 60e3)); toast(`Задания на слух выключены на ${EAR_MIN} минут`, () => { localStorage.removeItem(EAR_OFF); if (back) back(); }); }
const NOEAR_BTN = act => `<button type="button" class="btn" data-act="${act}">Не могу слушать</button>`;   // латынь читает итальянский голос по правилам классического произношения (laSay)
// озвучиваем всегда иностранную сторону: в некоторых наборах слово и перевод занесены наоборот
const CYR_LANGS = ['ru', 'uk', 'be', 'bg', 'sr', 'kk'];
const isRu = t => /[а-яё]/i.test(String(t || '').replace(/\([^)]*\)/g, ''));
const swapped = c => !CYR_LANGS.includes(langOf(c)) && isRu(c.term) && !!c.tr && !isRu(c.tr);
const fw = c => String(swapped(c) ? c.tr : c.term).replace(/\([^)]*[а-яё][^)]*\)/gi, '').trim();

/* ---------- ui helpers ---------- */
let toastT = null, undoFn = null, view = { name: 'home' }, post = null, timer = null, edit = null, pendImg = '', fileTarget = null;
const app = $('#app');
function toast(msg, undo) { undoFn = undo || null; $('#toast').innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${undo ? '<button data-act="undo">Вернуть</button>' : ''}</div>`; clearTimeout(toastT); toastT = setTimeout(() => { $('#toast').innerHTML = ''; undoFn = null; }, 5000); }
let modalFrom = null;
function modal(html) {
  const was = !!$('#modal').innerHTML;
  if (html && !was) modalFrom = document.activeElement;
  $('#modal').innerHTML = html ? `<div class="ov" data-act="ovClose"><div class="dlg" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>` : '';
  if (!html) { if (was && modalFrom && modalFrom.isConnected && modalFrom.focus) modalFrom.focus(); modalFrom = null; return; }
  const f = $('#modal [autofocus]') || (!was && $('#modal .dlg')); if (f) f.focus();
}
// окна занятий не должны оставаться поверх экрана входа; окно с шагами установки оставляем
function modalKeep() { if ($('#modal').innerHTML && !$('#modal .steps3')) modal(''); }
function go(name, p) { if (timer) { clearInterval(timer); timer = null; } view = { name, ...(p || {}) }; render(); window.scrollTo(0, 0); navSync(); }
/* навигация: свой стек страниц + история браузера */
const FOCUSV = ['study', 'learn', 'test', 'match', 'flip'];
let NS = [], NI = -1, skipPop = 0;
const srcDesc = s => !s ? { name: 'home' } : s.k ? { name: 'theme', id: s.k.id } : s.t === 'deck' ? { name: 'deck', id: s.id } : s.t === 'folder' ? { name: 'folder', f: s.f } : s.t === 'loose' ? { name: 'folder', f: '' } : s.t === 'leech' ? { name: 'leech' } : { name: 'home' };
function descOf(v) { if (FOCUSV.includes(v.name)) return { ...srcDesc(v.src), fx: 1 }; return v.name === 'deck' || v.name === 'bulk' || v.name === 'lesson' || v.name === 'gex' || v.name === 'theme' || v.name === 'kex' ? { name: v.name, id: v.id } : v.name === 'folder' ? { name: 'folder', f: v.f || '' } : { name: v.name }; }
const sameD = (a, b) => !!a && !!b && a.name === b.name && (a.id || '') === (b.id || '') && (a.f || '') === (b.f || '');
const hashOf = d => '#/' + (d.name === 'home' ? '' : d.name + (d.id ? '/' + encodeURIComponent(d.id) : d.name === 'folder' ? '/' + encodeURIComponent(d.f || '') : ''));
function hashDesc() { const p = location.hash.replace(/^#\/?/, '').split('/'), n = p[0] || 'home', x = p[1] != null ? decodeURIComponent(p[1]) : ''; if (n === 'deck' && S.deck[x]) return { name: 'deck', id: x }; if (n === 'bulk' && S.deck[x]) return { name: 'bulk', id: x }; if (n === 'folder' && decks().some(d => (d.folder || '') === x)) return { name: 'folder', f: x }; if (['stats', 'settings', 'leech', 'gram', 'kurs'].includes(n)) return { name: n === 'kurs' && !KURS ? 'home' : n }; if ((n === 'theme' || n === 'kex') && Object.values(KS).some(k => k && k.themes[x])) return { name: 'theme', id: x }; if ((n === 'lesson' || n === 'gex') && x) return { name: 'lesson', id: x }; return { name: 'home' }; }
function navSync() {
  const d = descOf(view);
  saveLast(d);
  if (NI < 0) { NS = [d]; NI = 0; history.replaceState({ i: 0 }, '', hashOf(d)); return; }
  const cur = NS[NI];
  if (d.fx && cur.fx) { NS[NI] = d; history.replaceState({ i: NI }, '', hashOf(d)); return; }          // новый раунд того же занятия
  if (!d.fx && NI > 0 && sameD(NS[NI - 1], d)) { NI--; skipPop++; history.back(); return; }          // туда, откуда пришли = шаг назад
  if (!d.fx && !cur.fx && sameD(cur, d)) return;                                                       // та же страница
  if (!d.fx && cur.fx && sameD(cur, d)) { NS[NI] = d; history.replaceState({ i: NI }, '', hashOf(d)); return; }
  NS = NS.slice(0, NI + 1); NS.push(d); NI++; history.pushState({ i: NI }, '', hashOf(d));
}
function saveLast(d) { try { localStorage.setItem(PRE + 'lastPage', JSON.stringify({ h: hashOf(d), t: Date.now() })); } catch (e) {} }
function openDesc(d) { saveLast(d); if (timer) { clearInterval(timer); timer = null; } view = { name: d.name, id: d.id, f: d.f, ...(d.name === 'bulk' ? { blank: 5 } : {}) }; render(); window.scrollTo(0, 0); }
window.addEventListener('popstate', e => {
  if (skipPop) { skipPop--; return; }
  if ($('#modal').innerHTML) { modal(''); NS = NS.slice(0, NI + 1); history.pushState({ i: NI }, '', hashOf(NS[NI])); return; }   // «назад» сначала закрывает окно
  const i = e.state && e.state.i;
  if (i == null || !NS[i]) { NS = [{ name: 'home' }]; NI = 0; history.replaceState({ i: 0 }, '', '#/'); openDesc(NS[0]); return; }
  NI = i; const d = NS[i]; openDesc(d.fx ? { name: d.name, id: d.id, f: d.f } : d);
});
// без входа в аккаунт приложение — это только экран входа: ни карточек, ни прогресса, ни настроек
function vLogin() {
  const n = Object.values(S.card).filter(c => mineAll(S.deck[c.deck])).length;
  return `<section class="band"><div class="login">${beaver('', 'big')}<h2>${APP}</h2>
  <form id="authf"><label class="f">Почта<input type="email" id="au-email" autocomplete="username" required value="${esc(lastEmail)}"></label><label class="f">Пароль, не короче 6 символов<input type="password" id="au-pass" autocomplete="current-password" minlength="6" required></label><button class="btn go big-go">Войти</button><button type="button" class="btn" data-act="signUp">Создать аккаунт</button><button type="button" class="link sm" data-act="forgot">Забыли пароль?</button><p class="sm" id="au-msg" role="status"></p></form>
  ${n ? `<p class="sm mut">На этом устройстве остались карточки: ${n}. Они добавятся в тот аккаунт, в который вы войдёте.</p><button class="link sm" data-act="wipe">Стереть их</button>` : ''}
  ${standalone() ? '' : '<button class="link sm" data-act="install">Установить как приложение</button>'}</div></section>`;
}
// открыли колоду, папку или урок другого языка — переходим в его пространство
function follow() {
  if (!KURS) return;
  const v = view, inF = x => (x.folder || '') === (v.f || '');
  const d = ['deck', 'bulk'].includes(v.name) ? S.deck[v.id] : v.name === 'folder' && !decks().some(inF) ? Object.values(S.deck).find(x => mineAll(x) && inF(x)) : null;
  if (d) setSpace(spOf(d)); else if (['gram', 'lesson', 'gex'].includes(v.name)) setSpace('tr');
}
function render() {
  post = null; follow();
  const guest = SYNC_ON && !sess;
  document.body.classList.toggle('guest', guest);
  if (guest) { if (timer) { clearInterval(timer); timer = null; } view = { name: 'login' }; document.body.classList.remove('focus'); modalKeep(); app.innerHTML = vLogin(); return; }
  const f = { home: vHome, deck: vDeck, study: vStudy, learn: vLearn, test: vTest, match: vMatch, flip: vFlip, bulk: vBulk, stats: vStats, settings: vSettings, leech: vLeech, folder: vFolder, gram: vGram, lesson: vLesson, gex: vGEx, kurs: vKurs, theme: vTheme, kex: vKex }[view.name] || vHome;
  app.innerHTML = f();
  $$('.nav button').forEach(b => b.classList.toggle('on', b.dataset.act === view.name || (b.dataset.act === 'home' && ['deck', 'bulk', 'leech', 'folder'].includes(view.name)) || (b.dataset.act === 'gram' && ['lesson', 'gex'].includes(view.name)) || (b.dataset.act === 'kurs' && ['theme', 'kex'].includes(view.name))));
  { const kb = $('.nav [data-act="kurs"]'); if (kb) kb.hidden = !kShow(); }
  { const gb = $('.nav [data-act="gram"]'); if (gb) gb.hidden = !gShow() || SP() === 'hi'; }
  document.body.classList.toggle('focus', ['study', 'learn', 'test', 'match', 'flip'].includes(view.name));
  const me = $('#me'); if (me) { const n = setts().name.trim(); me.innerHTML = n ? esc(n[0].toUpperCase()) : ME; }
  kbMode(); if (post) post();
}
const ME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
function readImg(file, max) { return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); }; im.src = u; }); }
const THUMB = 144;
function thumbOf(cv) { const k = Math.min(1, THUMB / Math.max(cv.width, cv.height)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(cv.width * k)); t.height = Math.max(1, Math.round(cv.height * k)); t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', .7); }
const toImg = async f => { const cv = await readImg(f, 560); return { full: cv.toDataURL('image/jpeg', .74), th: thumbOf(cv) }; };
// карточка с новой картинкой: полная уходит отдельной записью, в карточке остаётся миниатюра
function withImg(c, im) { put('img', { id: c.id, data: im.full }); return { ...c, img: im.th }; }
function commitEditImg() { if (edit._full) put('img', { id: edit.id, data: edit._full }); else if (!edit.img && S.img[edit.id]) del('img', edit.id); delete edit._full; }
// карточки со старой встроенной картинкой переносим в новый вид (один раз, в фоне); исходники кладём в запасную копию
async function migrateImgs() {
  const old = Object.values(S.card).filter(c => typeof c.img === 'string' && c.img.startsWith('data:') && c.img.length > 14000 && !S.img[c.id]);
  if (!old.length) return;
  try { if (!(await kvGet('imgBackup'))) await kvSet('imgBackup', old.map(c => ({ id: c.id, img: c.img }))); } catch (e) { return; }
  for (const c of old) {
    try {
      const cv = await readImg(await (await fetch(c.img)).blob(), 560), cur = S.card[c.id]; if (!cur || cur.img !== c.img) continue;
      put('img', { id: c.id, data: c.img }); put('card', { ...cur, img: thumbOf(cv) });
    } catch (e) { console.warn('img', c.id, e); }
  }
  if (!busyView()) render();
}
// записи картинок удалённых давно карточек больше не нужны
function gcImgs() { Object.keys(S.img).forEach(id => { const t = tombs['card:' + id]; if (t && now() - t.mod > 7 * DAY) del('img', id); }); }

/* ---------- home ---------- */
function vHome() {
  const ds = decks();
  if (!ds.length && kShow()) return `<section class="band hband"><div class="wrap home">${kSeg()}${kHome()}
  <div class="lib-h"><h2>Мои классы</h2><button class="btn" data-act="addMenu">+ Добавить</button></div>${SP() === 'hi' ? '<button class="gbig err" data-act="loadHI"><b>Хинди: вернуть забытое</b><span class="sm">Добавить 30 карточек: слова, формы и фразы</span></button>' : ''}</div></section>`;
  if (!ds.length) return `<section class="band"><div class="wrap">${emptyHome()}</div></section>`;
  const fl = folders(), loose = ds.filter(d => !d.folder);
  const tiles = [...fl.map((f, i) => classTile(f, ds.filter(d => d.folder === f), i)), loose.length ? classTile('', loose, fl.length) : ''].join('');
  const rec = ds.filter(d => d.used && d.used > (d.created || 0) + 1000).sort((a, b) => b.used - a.used).slice(0, 3);
  return `<section class="band hband"><div class="wrap home">${kSeg()}${kHome()}${planBar()}${DEMO ? '' : installTip()}
  ${rec.length ? `<div class="lib-h"><h2>Недавние колоды</h2></div><div class="dlist">${rec.map(drow).join('')}</div>` : ''}${pathCard()}
  <div class="lib-h"><h2>Мои классы</h2><button class="btn" data-act="addMenu">+ Добавить</button></div>
  <div class="ctiles">${tiles}</div>${DEMO ? installTip() : ''}</div></section>`;
}
const RING = ['#96592A', '#2DBE7E', '#FF8A3D', '#E0487F', '#1EA5C8', '#C9A100'];
const TINT = [['#FFE9D6', '#C2560F'], ['#DDF2E6', '#1F7A45'], ['#E3E8FF', '#2A44C9'], ['#FCEFC7', '#8A6400'], ['#F3E1F5', '#8A3C93'], ['#DCEFF5', '#1E6F86']];
function classTile(f, list, i) {
  const cs = srcCards(f ? { t: 'folder', f } : { t: 'loose' }), st = stats(cs), col = RING[i % RING.length];
  return `<button class="ctile" data-act="openF" data-f="${esc(f)}">${ring(st.m, col, 60, 8, st.m + '%')}<span class="cn">${esc(f || 'Без класса')}</span>
    <span class="cm">${list.length} ${pl(list.length, 'колода', 'колоды', 'колод')}<br>${st.due ? `<b class="due">${st.due} ждут</b>` : st.fresh === st.n ? 'ещё не начат' : `знаю ${known(cs)}`}</span></button>`;
}
function planBar() {
  bobQ = null; clearTimeout(bobT);
  const P = todayPlan(), mins = Math.max(1, Math.round((P.rev.length * 10 + P.fresh.length * 45) / 60)), sk = streakDays();
  const next = P.rev.length ? 'today' : P.fresh.length ? 'learnNew' : P.leechNo ? 'leech' : null;
  const chip = (n, l, act) => `<button class="pchip" data-act="${act}" ${n ? '' : 'disabled'}><b>${n}</b><span>${l}</span></button>`;
  const nm = setts().name.trim(), lv = level(xpAll());
  const msg = next ? (P.rev.length && P.fresh.length ? `Сегодня ${P.rev.length} на повтор и ${P.fresh.length} ${pl(P.fresh.length, 'новое слово', 'новых слова', 'новых слов')}. Погрызём?` : P.rev.length ? `${P.rev.length} ${pl(P.rev.length, 'слово ждёт', 'слова ждут', 'слов ждут')} повторения. Погрызём?` : P.fresh.length ? `Сегодня ${P.fresh.length} ${pl(P.fresh.length, 'новое слово', 'новых слова', 'новых слов')}. Погрызём?` : 'Есть сложные слова — разберём их вместе?') : sk ? `План выполнен! ${hi()[1]} Серия ${sk} ${pl(sk, 'день', 'дня', 'дней')} — завтра продолжим.` : 'На сегодня всё. Можно повторить любую колоду ниже.';
  const overNote = P.over ? `<br><span class="sm">Лимит повторений на сегодня: ещё ${P.over} подождут до завтра.</span>` : '';
  return `<div class="planbar"><div class="hrow"><div class="who"><span class="ava2">${nm ? esc(nm[0].toUpperCase()) : ME}</span><h1>${hi()[0]}${nm ? ', ' + esc(nm) : ''}!</h1></div><span class="flame${sk ? '' : ' off'}" title="Дней подряд">${FLAME}${sk}</span></div>
    <div class="lvl" data-act="xpHelp"><div class="lt"><span>${lv.name}, уровень ${lv.L}</span><span>${lv.cur} / ${lv.need} XP</span></div><div class="xbar"><span style="width:${lv.cur / lv.need * 100}%"></span></div></div>
    <div class="mascot"><button type="button" class="bobbtn" data-act="bober" data-base="${!next && sk ? 'sleep' : ''}" aria-label="Бобр">${beaver(!next && sk ? 'sleep' : '')}</button><div class="bub" aria-live="polite">${msg}${overNote}</div></div>
    <div class="pchips">${chip(P.rev.length, 'повторить', 'today')}${chip(P.fresh.length, 'новые', 'learnNew')}${chip(P.leech.length, 'сложные', 'leech')}</div>
    ${next ? `<button class="btn ${DEMO ? 'demo2' : 'go'} big-go" data-act="${next}">${next === 'today' ? 'Учить' : next === 'learnNew' ? 'Учить новые слова' : 'Сложные слова'}<small>около ${mins} мин</small></button>` : ''}</div>`;
}
/* ---------- класс ---------- */
function vFolder() {
  const f = view.f, list = decks().filter(d => (d.folder || '') === f).sort((a, b) => (a.created || 0) - (b.created || 0));
  if (!list.length) { view = { name: 'home' }; return vHome(); }
  const src = f ? { t: 'folder', f } : { t: 'loose' }, st = stats(srcCards(src));
  const kn = known(srcCards(src));
  return `<section class="band hband"><div class="wrap page"><div class="phero">
  <div class="crumbs"><button class="back" data-act="home">‹ Главная</button>${f ? `<button class="btn sm glass" data-act="folderMore">Изменить</button>` : ''}</div>
  <div class="phx">${ring(st.m, '#FFC93C', 96, 12, st.m + '%')}<div class="phead"><h2>${esc(f || 'Без класса')}</h2><p>${list.length} ${pl(list.length, 'колода', 'колоды', 'колод')}, ${cards(st.n)}</p><p class="kn">${kn ? `${kn} ${pl(kn, 'слово', 'слова', 'слов')} уже знаете` : 'Начните — и здесь появится прогресс'}${st.due ? `, ${st.due} ждут` : ''}</p></div></div>
  <button class="btn go big-go" data-act="study" data-src="${f ? 'folder' : 'loose'}" data-f="${esc(f)}" ${st.n ? '' : 'disabled'}>Учить весь класс</button></div>
  ${st.n > st.fresh ? `<div class="cbar">${barHTML(st, true)}${legend(st)}</div>` : ''}
  <div class="lib-h"><h3>Колоды</h3><button class="btn sm" data-act="newDeckIn" data-f="${esc(f)}">+ Колода</button></div>
  <div class="dlist">${list.map(drow).join('')}</div></div></section>`;
}
function drow(d) {
  const st = stats(cardsOf(d.id));
  return `<button class="dl" data-act="open" data-id="${esc(d.id)}">${ring(st.m, st.m >= 60 ? '#2DBE7E' : '#96592A', 44, 7)}<span class="dn"><b>${esc(d.name)}</b><span class="sm mut">${cards(st.n)}, ${st.n && st.fresh === st.n ? 'новая' : st.m + '%'}</span></span>${st.due ? `<span class="badge">${st.due}</span>` : '<span class="chev" aria-hidden="true">›</span>'}</button>`;
}
function legend(st) { return `<div class="leg">${[1, 2, 3, 4, 5].map(k => `<button data-act="filt" data-k="${k}" style="--k:var(--c${k})"><b>${st.by[k]}</b>${RL[k].toLowerCase()}</button>`).join('')}</div>`;
}
const hasTR = () => DEMO || Object.values(S.deck).some(d => mineAll(d) && d.lang === 'tr');
function emptyHome() {
  // до входа в аккаунт — только вход; создание колод, импорт и готовые наборы появляются после входа
  const extra = sess ? `<button data-act="newDeck"><b>Создать колоду</b><span class="mut">Слово, перевод, картинка, пример. Удобнее всего в редакторе списком.</span></button><button data-act="import"><b>Загрузить CSV</b><span class="mut">Таблица из Excel, Numbers, Google Таблиц или экспорт Quizlet: слово, перевод, пример, заметка.</span></button><button data-act="settings"><b>Перенести из Claude</b><span class="mut">Колоды, которые Claude составил по фото, копируются кнопкой «В приложение» и вставляются сюда.</span></button>${CASTOR ? '' : `<button data-act="demo"><b>Посмотреть на примере</b><span class="mut">12 английских слов о путешествиях, часть уже «выучена», чтобы было видно, как работает повторение.</span></button>`}` : '';
  return `<div class="empty">
  ${sess ? '' : '<button data-act="settings"><b>Войти в аккаунт</b><span class="mut">Или создать новый: колоды и прогресс будут на всех ваших устройствах.</span></button>'}
    ${extra}${standalone() ? '' : '<button data-act="install"><b>Установить как приложение</b><span class="mut">Значок на экране и работа во весь экран.</span></button>'}</div>`;
}

/* ---------- deck ---------- */
function vDeck() {
  const d = S.deck[view.id]; if (!d) { view = { name: 'home' }; return vHome(); }
  const all = cardsOf(d.id), st = stats(all), q = (view.q || '').toLowerCase(), sel = view.sel;
  let cs = all; if (view.k != null) cs = cs.filter(c => (c.conf || 0) === view.k); if (view.starOnly) cs = cs.filter(c => c.star); if (q) cs = cs.filter(c => (c.term + ' ' + c.tr + ' ' + (c.ex || '')).toLowerCase().includes(q));
  const so = view.starOnly ? ' data-star="1"' : '';
  const mode = (act, t, sub, ok) => `<button class="mchip" data-act="${act}" data-id="${esc(d.id)}"${so} ${ok ? '' : 'disabled'}><b>${t}</b><span>${sub}</span></button>`;
  const kn = known(all);
  return `<section class="band hband"><div class="wrap page"><div class="phero">
  <div class="crumbs"><button class="back" data-act="openF" data-f="${esc(d.folder || '')}">‹ ${esc(d.folder || 'Без класса')}</button><button class="btn sm glass" data-act="deckSet">Изменить</button></div>
  <div class="phx">${ring(st.m, '#FFC93C', 96, 12, st.m + '%')}<div class="phead"><h2>${esc(d.name)}</h2><p>${cards(st.n)}</p><p class="kn">${kn ? `${kn} ${pl(kn, 'слово', 'слова', 'слов')} уже знаете` : st.n ? 'Новая колода' : 'Пока пусто'}${st.due ? `, ${st.due} ждут` : ''}</p></div></div>
  <button class="btn go big-go" data-act="study" data-src="deck" data-id="${esc(d.id)}"${so} ${st.n ? '' : 'disabled'}>Учить</button></div>
  ${st.n > st.fresh ? `<div class="cbar">${barHTML(st, true)}${legend(st)}</div>` : ''}
  ${view.k != null ? `<p class="sm">Показаны: «${RL[view.k]}» <button class="link sm" data-act="filt" data-k="-1">показать все</button></p>` : ''}
  <div class="mchips">${mode('learn', 'Заучивание', 'выбор, потом письмо', st.n > 1)}${mode('test', 'Тест', 'с оценкой', st.n > 1)}${mode('flipm', 'Листать', 'свайпом', st.n)}${mode('match', 'Подбор пар', 'на время', st.n > 2)}</div>
  <div class="lib-h"><h3>Карточки${view.starOnly ? ' (избранные)' : ''}</h3><div class="row">${sel ? `<button class="btn sm dang" data-act="selDel" ${sel.length ? '' : 'disabled'}>Удалить (${sel.length})</button><button class="btn sm" data-act="selAll">Все</button><button class="btn sm" data-act="selOff">Готово</button>` : `<button class="btn sm" data-act="selOn" ${st.n ? '' : 'disabled'}>Выбрать</button><button class="btn sm" data-act="deckMore">Ещё</button><button class="btn sm pri" data-act="newCardM">+ Карточка</button>`}</div></div>
  ${st.n > 8 ? `<input type="search" id="q" placeholder="Поиск по колоде" value="${esc(view.q || '')}" aria-label="Поиск">` : ''}
  <div class="clist">${cs.length ? cs.map(c => `<div class="crow${sel && sel.includes(c.id) ? ' on' : ''}">${sel ? `<input type="checkbox" class="csel" data-sel="${esc(c.id)}" ${sel.includes(c.id) ? 'checked' : ''} aria-label="Выбрать ${esc(c.term)}">` : `<span class="cf k${c.conf || 0}" title="${RL[c.conf || 0]}"></span>`}
    <button class="cmain" data-act="${sel ? 'selTog' : 'edit'}" data-id="${esc(c.id)}">${c.img ? `<img class="thumb" src="${esc(c.img)}" alt="">` : ''}<span class="ct"><b>${esc(c.term)}</b><span>${esc(c.tr)}</span></span><span class="sm mut cd">${fmtDue(c)}</span></button>
    ${sel ? '' : `<button class="star${c.star ? ' on' : ''}" data-act="star" data-id="${esc(c.id)}" aria-label="Избранное">${STAR}</button><button class="ico" data-act="edit" data-id="${esc(c.id)}" aria-label="Изменить или удалить">${PEN}</button>`}</div>`).join('') : `<p class="mut" style="padding:18px 0">${st.n ? 'Ничего не найдено.' : 'Колода пуста. Нажмите «+ Карточка» или «Ещё → Импорт».'}</p>`}</div>
  </div></section>`;
}
const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
function addCard() { const t = $('#nt').value.trim(), r = $('#ntr').value.trim(); if (!t) { $('#nt').focus(); return; } const nc = newCard(view.id, { term: t, tr: r }); put('card', pendImg ? withImg(nc, pendImg) : nc); pendImg = ''; touch(view.id); view.focus = true; render(); }
function editHTML(c, isNew) {
  return `<h3>${isNew ? 'Новая карточка' : 'Карточка'}</h3>
  <label class="f">Слово или фраза<input type="text" id="e-term" value="${esc(c.term)}" autocapitalize="off" autofocus></label>
  <label class="f">Перевод<input type="text" id="e-tr" value="${esc(c.tr)}"></label>
  <label class="f">Пример<input type="text" id="e-ex" value="${esc(c.ex)}"></label>
  <label class="f">Заметка: транскрипция, род, форма<input type="text" id="e-note" value="${esc(c.note)}"></label>
  <label class="f">Ассоциация, чтобы запомнить<input type="text" id="e-mn" value="${esc(c.mn || '')}" placeholder="С чем это созвучно или что напоминает"></label>
  <label class="f">Где показывать картинку<select id="e-imgOn"><option value="tr" ${(c.imgOn || 'tr') === 'tr' ? 'selected' : ''}>Вместе с переводом: подсказка к значению</option><option value="term" ${c.imgOn === 'term' ? 'selected' : ''}>Вместе со словом: видна сразу</option></select></label>
  <label class="f">Колода<select id="e-deck">${decks().map(d => `<option value="${esc(d.id)}" ${d.id === c.deck ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" id="e-star" ${c.star ? 'checked' : ''}>В избранном</label>
  <div class="row">${c.img ? `<img class="thumb" style="width:72px;height:72px" src="${esc(c.img)}" alt=""><button class="btn sm" data-act="rmImg">Убрать картинку</button>` : ''}<button class="btn sm" data-act="pickImg" data-for="edit">${c.img ? 'Заменить картинку' : 'Добавить картинку'}</button><button class="btn sm" data-act="findImg">Подобрать по слову</button>${!isFresh(c) ? `<button class="btn sm" data-act="resetCard">Сделать новой</button>` : ''}</div>
  <div class="row sp">${isNew ? '<span></span>' : '<button class="btn dang" data-act="delCard">Удалить карточку</button>'}<div class="row"><button class="btn" data-act="close">Отмена</button>${isNew ? '<button class="btn" data-act="saveNext">Сохранить и ещё</button>' : ''}<button class="btn pri" data-act="saveCard">Сохранить</button></div></div>`;
}
// подбор картинки по слову: русская Википедия (главное фото статьи) и пиктограммы ARASAAC; оба сервиса отдают данные без ключа
let findTok = 0;
const IMG_HOSTS = ['https://upload.wikimedia.org/', 'https://static.arasaac.org/'];
const okImgUrl = u => typeof u === 'string' && IMG_HOSTS.some(h => u.startsWith(h));
function jget(url, ms) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 8000); return fetch(url, { signal: ac.signal }).then(r => { if (!r.ok) throw new Error('http'); return r.json(); }).finally(() => clearTimeout(t)); }
async function searchPics(q) {
  const wiki = jget('https://ru.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q, gsrlimit: '12', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '400', format: 'json', origin: '*' }))
    .then(d => Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index).filter(p => p.thumbnail && okImgUrl(p.thumbnail.source)).slice(0, 6).map(p => ({ url: p.thumbnail.source, label: p.title, src: 'Википедия' })));
  const ara = jget('https://api.arasaac.org/v1/pictograms/ru/search/' + encodeURIComponent(q))
    .then(d => (Array.isArray(d) ? d : []).slice(0, 6).map(p => ({ url: `https://static.arasaac.org/pictograms/${+p._id}/${+p._id}_300.png`, label: (p.keywords && p.keywords[0] && p.keywords[0].keyword) || q, src: 'ARASAAC' })));
  const [w, a] = await Promise.allSettled([wiki, ara]);
  if (w.status === 'rejected' && a.status === 'rejected') throw new Error('net');
  return [...(w.value || []), ...(a.value || [])];
}
function findHTML(q) {
  return `<h3>Подобрать картинку</h3><div class="row"><input type="text" id="pq" value="${esc(q)}" aria-label="Что искать" style="flex:1;min-width:0"><button class="btn sm pri" data-act="findGo">Искать</button></div>
  <div id="pres" class="pgrid" aria-live="polite"></div><p class="sm mut">Источники: русская Википедия и пиктограммы ARASAAC. Картинки сохраняются в карточке.</p>
  <div class="row sp"><button class="btn" data-act="findBack">← К карточке</button></div>`;
}
const pickWord = t => (t || '').replace(/\([^)]*\)/g, ' ').split(/[;,/]|\s+или\s+/)[0].replace(/^(to|ein|eine|der|die|das)\s+/i, '').trim();
async function runFind() {
  const q = $('#pq').value.trim(), box = $('#pres'), my = ++findTok; if (!q || !box) return;
  box.innerHTML = '<p class="mut sm">Ищу…</p>';
  let r; try { r = await searchPics(q); } catch (e) { if (my === findTok && $('#pres')) $('#pres').innerHTML = '<p class="mut sm">Поиск не ответил. Проверьте интернет и попробуйте ещё раз.</p>'; return; }
  if (my !== findTok || !$('#pres')) return;
  $('#pres').innerHTML = r.length ? r.map((x, i) => `<button class="pt" data-act="findPick" data-u="${esc(x.url)}" title="${esc(x.label)}"><img src="${esc(x.url)}" alt="${esc(x.label)}" loading="lazy"><span>${esc(x.src)}</span></button>`).join('') : '<p class="mut sm">Ничего не нашлось. Попробуйте другое слово, лучше существительное.</p>';
}
function readEdit() { ['term', 'tr', 'ex', 'note', 'mn', 'deck', 'imgOn'].forEach(f => { const e = $('#e-' + f); if (e) edit[f] = e.value.trim(); }); const s = $('#e-star'); if (s) edit.star = s.checked; }

/* ---------- study: FSRS-повторение по сторонам карточки ---------- */
function pickRound(cs, src, o) {
  o = o || {};
  if (src.t === 'today') return { ids: todayPlan().rev, extra: false };
  if (src.k || src.lo) return { ids: src.ids.map(i => S.card[i]).filter(Boolean).map(c => ikey(c.id, src.lo ? prim(c)[0] : swapped(c) ? 'r' : 'p')), extra: false };   // слова курса всегда с русского, новые слова дня — как задано в колоде
  const q = queueOf(cs, o);
  let all = [...q.due, ...q.side, ...q.fresh, ...q.later];
  if (o.order === 'seq' || o.order === 'rand') {
    const dirs = SIDE[o.side || 'deck'] || SIDE.deck, dc = c => deckOf(c).created || 0;
    all = cs.slice().sort((a, b) => dc(a) - dc(b) || a.created - b.created).flatMap(c => (isFresh(c) ? dirs(c).slice(0, 1) : dirs(c)).map(d => ikey(c.id, d)));
    if (o.order === 'rand') all = shuffle(all);
  }
  if (src.t !== 'ids' && src.t !== 'leech' && !o.cont) all = all.slice(0, 10);
  return { ids: all, extra: !o.order || o.order === 'smart' ? !q.due.length && !q.side.length && !q.fresh.length : false };
}
const studyOpts = () => ({ cont: false, side: 'deck', order: 'smart', ...(setts().so || {}) });
function startStudy(src, o) {
  o = o || (src.t === 'today' || src.t === 'ids' || src.t === 'leech' ? {} : studyOpts());
  const cs = srcCards(src); if (!cs.length) { toast('Здесь пока нет карточек'); return; }
  const r = pickRound(cs, src, o); if (!r.ids.length) { toast(src.t === 'today' ? 'На сегодня всё повторено' : 'Здесь пока нет карточек'); return; }
  if (src.t === 'deck') touch(src.id);
  go('study', { xp: 0, combo: 0, best: 0, ok: 0, cnt: 0, k0: known(cs), src, o, lap: 1, q: r.ids, total: r.ids.length, done: 0, flip: false, log: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, m0: stats(cs).m, extra: r.extra && src.t !== 'ids' && !o.cont, spoke: null, seen: {}, typed: null, mnEdit: false });
}
// окно «Как учить» перед учёбой набора или папки
function studySheet(src) {
  const o = studyOpts(), s = setts(), n = srcCards(src).length, due = srcCards(src).filter(c => isDue(c)).length;
  const seg = (f, list) => `<div class="seg3" style="grid-template-columns:repeat(${list.length},minmax(0,1fr))">${list.map(([v, l]) => `<button type="button" class="${o[f] === v ? 'on' : ''}" data-act="soSet" data-f="${f}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const hint = { cont: o.cont ? 'Без пауз между раундами, пока не нажмёте «Стоп»' : 'По 10 карточек, потом итог раунда', side: o.side === 'rev' ? 'Обратная сторона: если обычно вспоминаете слово, теперь — перевод, и наоборот' : o.side === 'both' ? 'Каждое слово с обеих сторон' : 'Как задано в настройках колоды', order: o.order === 'seq' ? 'Все карточки по порядку, даже не пришедшие к сроку' : o.order === 'rand' ? 'Все карточки в случайном порядке' : 'Сначала те, что вы скоро забудете, потом новые' };
  view.sheetSrc = src;
  modal(`<h3>Как учить «${esc(srcName(src))}»</h3><p class="sm mut" style="margin-top:-6px">${cards(n)}${due ? `, ${due} пора повторить` : ''}</p>
  <div class="sog"><span class="sm mut">Сколько</span>${seg('cont', [[false, 'Раунд из 10'], [true, 'Непрерывно']])}<span class="sm mut">${hint.cont}</span></div>
  <div class="sog"><span class="sm mut">Сторона карточки</span>${seg('side', [['deck', 'Как в колоде'], ['rev', 'Наоборот'], ['both', 'Обе']])}<span class="sm mut">${hint.side}</span></div>
  <div class="sog"><span class="sm mut">Порядок</span>${seg('order', [['smart', 'Умный'], ['seq', 'По порядку'], ['rand', 'Вперемешку']])}<span class="sm mut">${hint.order}</span></div>
  <label class="chk"><input type="checkbox" id="so-type" ${s.type !== 'off' ? 'checked' : ''}>Писать ответ перед оценкой</label>
  ${src.t === 'deck' ? `<label class="chk"><input type="checkbox" id="so-star" ${src.star ? 'checked' : ''}>Только избранные</label>` : ''}
  <button class="btn pri big-go" data-act="soGo">Учить</button>`);
}
const typeFor = dir => { const t = setts().type; return t === 'all' || (t === 'p' && dir === 'p'); };
function vStudy() {
  const src = view.src, cs = src.t === 'today' ? srcCards({ t: 'all' }) : srcCards(src), cont = view.o && view.o.cont;
  if (!view.q.length && cont && !view.stopped && cs.length) { const r = pickRound(cs, src, view.o); if (r.ids.length) { view.q = r.ids; view.lap++; view.total += r.ids.length; } }
  if (!view.q.length) {
    if (src.k || src.lo) return reward({ title: `Выучено: ${cards(src.ids.length)}`, xp: view.xp, acc: view.cnt ? Math.round(view.ok / view.cnt * 100) : 0, best: view.best, cs, k0: view.k0, btns: src.k ? kAfterCards(src.k) : `<button class="btn go big-go" ${backAct(src)}>Готово</button>` });
    const pl2 = src.t === 'today' ? todayPlan() : null;
    const btns = `${pl2 && pl2.fresh.length ? `<button class="btn go big-go" data-act="learnNew">Дальше: новые слова (${pl2.fresh.length})</button>` : src.t !== 'ids' && src.t !== 'today' && cs.length ? `<button class="btn go big-go" data-act="nextRound">${cont ? 'Продолжить' : 'Ещё раунд'}</button>` : ''}<button class="btn ghost big-go" ${backAct(src)}>Готово</button>`;
    return reward({ title: src.t === 'today' ? 'Повторение готово' : cont ? `Пройдено: ${cards(view.done)}` : 'Раунд пройден', xp: view.xp, acc: view.cnt ? Math.round(view.ok / view.cnt * 100) : 0, best: view.best, cs, k0: view.k0, btns });
  }
  const [id, dir] = unkey(view.q[0]), c = S.card[id]; if (!c || !S.deck[c.deck]) { view.q.shift(); view.total = Math.max(view.done, view.total - 1); return vStudy(); }
  const rev = dir === 'p', front = rev ? c.tr : c.term, backT = rev ? c.term : c.tr, k = c.conf || 0, multi = src.t !== 'deck', st = stOf(c, dir);
  const typing = typeFor(dir) && !view.flip && !((src.k || src.lo) && isFresh(c)), T = view.typed, lock = T && !T.ok && !T.over;
  const sug = sugOf(k, T);
  post = () => { const a = $('#ans'); if (a) a.focus(); else { const f = $('#flash'); if (f) f.focus({ preventScroll: true }); } if (setts().auto && view.spoke !== view.q[0] + view.flip && (rev === swapped(c) || view.flip)) { view.spoke = view.q[0] + view.flip; speak(fw(c), langOf(c)); } };
  const say = canSpeak ? `<button class="spk" data-act="say" data-id="${esc(c.id)}" aria-label="Произнести">${SPK}</button>` : '';
  const tag = !st ? (isFresh(c) ? 'новое слово' : rev ? 'новая сторона: вспомнить слово' : 'новая сторона: понять слово') : isLeech(c) ? 'трудное слово' : '';
  const mn = c.mn ? `<p class="mn"><b>Ассоциация:</b> ${esc(c.mn)} <button class="link sm" data-act="mnEdit">изменить</button></p>` : '';
  const mnBox = view.mnEdit || (isLeech(c) && !c.mn) ? `<div class="mnbox"><label class="f sm">${c.mn ? 'Ассоциация' : 'Слово не держится. Придумайте ассоциацию: созвучие, картинку, похожее русское слово'}<input type="text" id="mn" data-id="${esc(c.id)}" value="${esc(c.mn || '')}" placeholder="С чем это созвучно или что напоминает" autocomplete="off"></label></div>` : '';
  return `<section class="band"><div class="study"><div class="row sp"><button class="link" ${backAct(src)}>← ${esc(srcName(src))}</button><span class="row"><span class="sm mut">${view.extra ? 'Дополнительный раунд: срочных нет' : ''}</span>${cont ? '<button class="btn sm" data-act="stopStudy">Стоп</button>' : ''}</span></div>
  <div class="prog"><span>${cont ? `${view.done}${view.lap > 1 ? ', круг ' + view.lap : ''}` : view.done + ' / ' + view.total}</span><div class="bar"><span style="width:${cont ? Math.min(100, view.done % 20 / 20 * 100) : view.done / view.total * 100}%"></span></div><button type="button" class="xpp" data-act="xpHelp" title="XP за сегодня">${xpToday()} XP</button><button class="star${c.star ? ' on' : ''}" data-act="star" data-id="${esc(c.id)}" aria-label="Избранное">${STAR}</button><button class="ico pen" data-act="edit" data-id="${esc(c.id)}" aria-label="Изменить карточку">${PEN}</button></div>
  ${src.k || src.lo ? `${barHTML(stats(cs), true).replace(/ data-act="filt" data-k="\d"/g, '')}${view.cnt ? '' : '<p class="sm mut">Слово возвращается, пока не поставите ему 4 или 5.</p>'}` : ''}
  <div class="combo"><span>${view.combo >= 3 ? `${view.combo} ${pl(view.combo, 'ответ', 'ответа', 'ответов')} подряд!` : ''}</span></div>
  <div class="flash${view.flip ? ' flipped' : ''}" id="flash" tabindex="0" role="button" aria-label="Перевернуть карточку" data-act="flip"${kAttr(k)}>${multi && !src.k ? `<span class="src">${esc(deckOf(c).name || '')}</span>` : ''}${tag ? `<span class="tag">${tag}</span>` : ''}
    ${imgWith(c, !rev) ? `<img src="${esc(imgWith(c, !rev))}" alt="">` : ''}
    <div class="row" style="justify-content:center"><div>${big(front, 'w')}</div>${rev === swapped(c) ? say : ''}</div>
    ${view.flip ? `<hr><div class="back">${imgWith(c, rev) ? `<img src="${esc(imgWith(c, rev))}" alt="" style="margin-bottom:10px">` : ''}<div class="row" style="justify-content:center"><div>${big(backT, 'a')}</div>${rev !== swapped(c) ? say : ''}</div>${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}${c.ex ? `<p class="ex" style="margin-top:10px">${esc(c.ex)}</p>` : ''}${mn}</div>` : ''}
  </div>
  ${typing ? `<form id="sf" class="row"><input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Напишите ответ" style="flex:1;min-width:200px"><button class="btn pri">Проверить</button><button type="button" class="btn" data-act="sknow">Не помню</button></form>${rev ? accKeys(langOf(c)) : ''}<button class="link sm" data-act="flip" style="justify-self:start">Показать ответ без ввода</button>` : ''}
  ${view.flip ? `${T ? `<div class="fb ${T.ok || T.over ? 'ok' : 'no'}">${T.over ? 'Засчитано как верный ответ.' : T.ok ? 'Верно.' + (T.note ? ' ' + esc(T.note) : '') : T.given ? (T.note ? esc(T.note) + '. ' : '') + 'Неверно, ваш ответ: ' + esc(T.given) : 'Не вспомнили — ничего страшного, так слово и запоминается.'}</div>` : ''}${mnBox}
    <div><p class="sm mut${lock ? '' : ' rlab'}" style="margin-bottom:8px">${lock ? `${k ? `По правилу: ${Math.max(1, k - 1)}. ` : ''}Слово всё равно вернётся скоро.` : sug && k ? `По вашему правилу: ${sug} (было ${k}).` : 'Насколько уверенно вы это знали?'}${lock && T.given ? ' <button class="link sm" data-act="sover">Я ответил(а) верно</button>' : ''}</p><div class="rates">${[1, 2, 3, 4, 5].map(r => `<button style="--k:var(--c${r})" class="${sug === r ? 'sug' : ''}" data-act="rate" data-r="${r}"><b>${r}</b><span>${RL[r]}</span></button>`).join('')}</div></div>` : typing ? '' : `<button class="btn pri" style="min-height:58px" data-act="flip">Показать ответ</button>`}
  </div></section>`;
}
const kAttr = k => k ? ` style="--kc:var(--c${k})" data-k="${k}"` : '';
const wasChip = k => k ? `<span class="was" style="--kc:var(--c${k})"><i></i>в прошлый раз: ${k}, ${RL[k].toLowerCase()}</span>` : '';
// правило Hanna: верно → +1 к прошлой оценке, с сомнением → как было, неверно → −1
function sugOf(k, T) { if (!T) return 0; if (!k) return T.over ? 4 : T.ok ? (T.note ? 3 : 4) : 1; if (T.over || (T.ok && !T.note)) return Math.min(5, k + 1); if (T.ok) return k; return Math.max(1, k - 1); }
function pop(t) { const e = document.createElement('div'); e.className = 'pop'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 900); }
function confetti() { const C = ['#FFC93C', '#FF4D5E', '#8BD35A', '#96592A', '#2DBE7E', '#FF8A3D', '#fff']; let h = ''; for (let i = 0; i < 46; i++) { const l = Math.random() * 100, d = Math.random() * 1.2, s = 2 + Math.random() * 2.2, w = 6 + Math.random() * 7, r = Math.random() < .4; h += `<i style="left:${l}%;width:${w}px;height:${r ? w : w / 2.2}px;border-radius:${r ? '50%' : '2px'};background:${C[i % C.length]};animation-delay:${d}s;animation-duration:${s}s"></i>`; } return `<div class="conf" aria-hidden="true">${h}</div>`; }
function reward(o) {
  const k = known(o.cs), dk = Math.max(0, k - o.k0), sk = streakDays(), lv = level(xpAll());
  const W = hi().slice(1), word = W[Math.floor(Math.random() * W.length)];
  return `<section class="band"><div class="study reward">${confetti()}${beaver('joy', 'big')}
  <h2>${word}<br><span>${esc(o.title)}</span></h2>
  <div class="rtiles"><div><b style="color:#FFC93C">+${o.xp}</b>XP</div><div><b style="color:#8BD35A">${o.acc}%</b>верно</div><div><b style="color:#FF8A3D">${sk} ${pl(sk, 'день', 'дня', 'дней')}</b>серия</div></div>
  <div class="rcard"><div class="row sp"><b>${dk ? `Выучено слов: +${dk}` : o.best >= 3 ? `Лучшая серия ответов: ${o.best}` : 'Знаю слов'}</b><span class="pk">${k} / ${o.cs.length}</span></div><div class="xbar"><span style="width:${o.cs.length ? k / o.cs.length * 100 : 0}%"></span></div>
  <p class="sm mut">${lv.name}, уровень ${lv.L}. До следующего ещё ${lv.need - lv.cur} XP</p></div>
  <div class="rbtn">${o.btns}</div></div></section>`;
}
function rate(r) {
  const key = view.q[0]; if (!key) return; const [id, dir] = unkey(key), c = S.card[id]; if (!c) return;
  const T = view.typed, wrong = !!(T && !T.ok && !T.over), good = T ? !wrong : r >= 3;
  const mi = $('#mn'); if (mi && mi.value.trim() !== (c.mn || '')) c.mn = mi.value.trim();
  const first = !view.seen[key], wasNew = !stOf(c, dir), fresh = isFresh(c);
  put('card', review(c, dir, wrong ? 1 : G[r], r, !first)); logDay(good); view.log[r]++;
  if (first && wasNew) logNew(fresh);
  const g = (good ? 10 : 3) + (first && wasNew && fresh ? 5 : 0); view.xp += g; view.cnt++; if (good) { view.ok++; view.combo++; view.best = Math.max(view.best, view.combo); } else view.combo = 0;
  pop('+' + g + ' XP');
  view.seen[key] = 1; view.q.shift();
  const K = view.src.k, back = r <= 2 || wrong || ((K || view.src.lo) && r === 3);   // новое слово уходит только с оценкой 4 или 5
  if (back) view.q.splice(Math.min(r === 1 ? 3 : r === 3 && !wrong ? 10 : 6, view.q.length), 0, key); else view.done++;
  if (K && !view.q.length) { const R = kRec(K.id); put('gram', { ...R, st: { ...R.st, [kKey(K.id, K.l, K.s)]: 100 }, at: now() }); }
  view.flip = false; view.typed = null; view.mnEdit = false; render();
}
function studyCheck(v) {
  const [id, dir] = unkey(view.q[0]), c = S.card[id]; if (!c) return;
  const ans = dir === 'p' ? c.term : c.tr, g = grade(v, ans, dir === 'p' ? langOf(c) : 'ru');
  view.typed = { ok: g.ok, note: g.note, given: g.ok ? '' : v }; view.flip = true; render();
}

/* ---------- learn: Quizlet-style adaptive rounds ---------- */
function startLearn(src) {
  const cs = srcCards(src); if (cs.length < 2) { toast('Нужно хотя бы 2 карточки'); return; }
  const order = cs.slice().sort((a, b) => (a.conf || 0) - (b.conf || 0) || a.created - b.created);
  const st = {}; order.forEach(c => st[c.id] = { s: 0, miss: 0 });
  if (src.t === 'deck') touch(src.id);
  const L = { src, ids: order.map(c => c.id), st, round: [], ri: 0, rn: 0, ans: null, q: null, stage: 'run', xp: 0 };
  view = { name: 'learn', k0: known(cs), ...L }; learnRound(); window.scrollTo(0, 0); navSync();
}
function learnRound() {
  const L = view, left = L.ids.filter(id => L.st[id].s < 2 && S.card[id]);
  if (!left.length) { L.stage = 'done'; learnFinish(); render(); return; }
  const prog = left.filter(id => L.st[id].s === 1), fresh = left.filter(id => L.st[id].s === 0);
  L.round = shuffle([...prog, ...fresh].slice(0, 7)); L.ri = 0; L.rn++; L.stage = 'run'; L.rdone = 0; L.rsize = L.round.length; learnQ(); render();
}
function learnQ() {
  const L = view;
  L.round = L.round.filter(id => S.card[id]);                       // карточку могли удалить на другом устройстве
  if (L.ri >= L.round.length) { L.stage = 'between'; return; }
  const c = S.card[L.round[L.ri]]; const all = srcCards(L.src);
  const d = dirOf(c), rev = d === 'rev' || (d === 'mix' && Math.random() < .5);
  const side = x => rev ? x.term : x.tr, p = rev ? c.tr : c.term, a = rev ? c.term : c.tr;
  const others = [...new Set(shuffle(all.filter(o => o.id !== c.id).map(side)).filter(x => x && x !== a))];
  const type = L.st[c.id].s === 0 && others.length >= 3 ? 'mc' : 'write';
  L.st[c.id].dir = rev ? 'p' : 'r';
  L.q = { id: c.id, type, p, a, img: imgWith(c, !rev), rev, ansTerm: rev, lang: langOf(c), opts: type === 'mc' ? shuffle([a, ...others.slice(0, 3)]) : null };
  L.ans = null; L.pick = null;
}
function learnAnswer(ok, given, note) {
  const L = view, q = L.q, s = L.st[q.id];
  L.ans = { ok, note, given };
  if (ok) { s.s++; } else { s.miss++; if (q.type === 'write') s.s = Math.min(s.s, 1); }
  L.xp += ok ? 10 : 3; logDay(ok); if (s.s >= 2) learnCommit(q.id); render();
}
function learnOverride() { const L = view, s = L.st[L.q.id]; s.miss = Math.max(0, s.miss - 1); s.s++; L.xp += 7; const d = S.day[today()]; if (d) put('day', { ...d, ok: (d.ok || 0) + 1 }); if (s.s >= 2) learnCommit(L.q.id); L.ans = { ok: true, over: true }; render(); }
function learnNext() {
  const L = view, s = L.st[L.q.id];
  if (!L.ans.ok) L.round.push(L.q.id); else L.rdone++;
  L.ri++;
  if (L.ri >= L.round.length) { L.stage = 'between'; render(); return; }
  learnQ(); render();
}
// освоенная карточка сразу попадает в расписание повторений (не ждём конца круга: если выйти посередине, прогресс не пропадёт)
function learnCommit(id) {
  const L = view, c = S.card[id], s = L.st[id]; if (!c || !s || !s.dir || s.done) return; s.done = true;
  // без ошибок — «хорошо», с ошибками — «трудно» для нового слова и «забыл» для знакомого; не пришедшие к сроку без ошибок не трогаем
  const st = stOf(c, s.dir), fresh = isFresh(c);
  let g, r; if (!st) { g = s.miss ? 2 : 3; r = s.miss ? 2 : 4; } else if (s.miss) { g = 1; r = 2; } else if (st.due <= now()) { g = 3; r = 4; } else return;
  put('card', review(c, s.dir, g, r)); if (!st) { logNew(fresh); if (fresh) L.xp += 5; }
}
function learnFinish() { view.ids.forEach(learnCommit); }
function vLearn() {
  const L = view, src = L.src, n = L.ids.length;
  const cnt = [0, 0, 0]; L.ids.forEach(id => cnt[L.st[id].s]++);
  const stages = `<div class="lstage"><div style="--k:var(--c0)"><b>${cnt[0]}</b>не изучено</div><div style="--k:var(--c3)"><b>${cnt[1]}</b>изучается</div><div style="--k:var(--c5)"><b>${cnt[2]}</b>освоено</div></div>`;
  const head = `<div class="row sp"><button class="link" ${backAct(src)}>← ${esc(srcName(src))}</button><span class="row"><span class="sm mut">Заучивание, раунд ${L.rn}</span>${L.q && L.stage === 'run' ? `<button class="ico pen" data-act="edit" data-id="${esc(L.q.id)}" aria-label="Изменить карточку">${PEN}</button>` : ''}</span></div>`;
  if (L.stage === 'done') {
    const hard = L.ids.filter(id => L.st[id].miss > 0), miss = L.ids.reduce((s, id) => s + (L.st[id].miss || 0), 0), tot = L.ids.length * 2 + miss;
    const hardH = hard.length ? `<div class="rcard"><b>Труднее всего</b><div class="mist">${hard.sort((a, b) => L.st[b].miss - L.st[a].miss).slice(0, 8).map(id => { const c = S.card[id]; return c ? `<div><b>${esc(c.term)}</b><span>${esc(c.tr)} <span class="sm mut">ошибок: ${L.st[id].miss}</span></span></div>` : ''; }).join('')}</div></div>` : '';
    return reward({ title: `Освоено: ${cards(n)}`, xp: L.xp, acc: tot ? Math.round((tot - miss) / tot * 100) : 100, best: 0, cs: srcCards(src), k0: L.k0 == null ? known(srcCards(src)) : L.k0, btns: `<button class="btn go big-go" data-act="learnAgain">Пройти ещё раз</button><button class="btn ghost big-go" ${backAct(src)}>Готово</button>` }).replace('<div class="rbtn">', hardH + '<div class="rbtn">');
  }
  if (L.stage === 'between') {
    return `<section class="band"><div class="study">${head}<h2>Раунд ${L.rn} пройден</h2><div class="bar big"><span style="width:${cnt[2] / n * 100}%;background:var(--c5)"></span><span style="width:${cnt[1] / n * 100}%;background:var(--c3)"></span></div>${stages}
    <button class="btn pri" id="lnext" data-act="learnCont">Дальше</button></div></section>`;
  }
  const q = L.q, c = S.card[q.id];
  post = () => { const e = $('#ans'); if (e) e.focus(); else { const b = $('#tnext'); if (b) b.focus(); } };
  return `<section class="band"><div class="study">${head}
  <div class="prog"><span>${L.rdone} / ${L.rsize}</span><div class="bar"><span style="width:${L.rdone / L.rsize * 100}%;background:var(--co)"></span></div></div>
  ${qCard(q, c)}
  <div class="q">${qBody(q, L.ans, L.pick, 'lans')}${feedback(q, L.ans, 'lnext', 'Дальше', true)}</div>
  ${stages}</div></section>`;
}

/* ---------- shared question rendering ---------- */
function qCard(q, c) {
  const say = canSpeak && c ? `<button class="spk${q.type === 'listen' ? ' lg2' : ''}" data-act="say" data-id="${esc(c.id)}" aria-label="Произнести">${SPK}</button>` : '';
  if (q.type === 'img') return `<div class="flash" style="min-height:220px;cursor:default"${kAttr(c ? c.conf : 0)}><img src="${esc(q.img)}" alt="" style="max-height:260px"><p class="mut">Как это называется?</p></div>`;
  if (q.type === 'listen') return `<div class="flash" style="min-height:200px;cursor:default"${kAttr(c ? c.conf : 0)}>${say}<p class="mut">Напишите, что услышали</p></div>`;
  return `<div class="flash" style="min-height:200px;cursor:default"${kAttr(c ? c.conf : 0)}>${q.img ? `<img src="${esc(q.img)}" alt="">` : ''}<div class="row" style="justify-content:center"><div>${big(q.p, 'w')}</div>${c && q.rev === swapped(c) ? say : ''}</div>${q.type === 'tf' ? `<div class="a mut">${esc(q.shown)}</div>` : ''}</div>`;
}
function qBody(q, ans, pick, act) {
  if (q.opts) return `<div class="opts">${q.opts.map((o, i) => { let cl = ''; if (ans) { if (o === q.a) cl = 'ok'; else if (i === pick) cl = 'no'; } return `<button class="opt ${cl}" data-act="${act}" data-i="${i}" ${ans ? 'disabled' : ''}><kbd>${i + 1}</kbd>${esc(o)}</button>`; }).join('')}</div>`;
  if (q.type === 'tf') return `<div class="opts">${[['1', 'Верно'], ['0', 'Неверно']].map(([v, l], i) => { let cl = ''; if (ans) { if ((v === '1') === q.truth) cl = 'ok'; else if (String(pick) === v) cl = 'no'; } return `<button class="opt ${cl}" data-act="${act}" data-i="${v}" ${ans ? 'disabled' : ''}><kbd>${i + 1}</kbd>${l}</button>`; }).join('')}</div>`;
  if (ans) return '';
  return `<form id="wf" class="row"><input type="text" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${q.type === 'listen' ? 'Слово на изучаемом языке' : 'Ваш ответ'}" style="flex:1;min-width:200px"><button class="btn pri">Проверить</button><button type="button" class="btn" data-act="skip">Не знаю</button></form>${q.ansTerm ? accKeys(q.lang) : ''}`;
}
function feedback(q, ans, id, label, canOver) {
  if (!ans) return '';
  const right = !ans.ok ? `<b>${esc(q.a)}</b>` : '';
  const msg = ans.over ? 'Засчитано как верный ответ.' : ans.ok ? 'Верно.' + (ans.note ? ' ' + esc(ans.note) : '') : (ans.note ? esc(ans.note) + '. ' : '') + 'Неверно. Правильно: ';
  const over = canOver && !ans.ok && ans.given && !q.opts && q.type !== 'tf' ? `<button class="btn sm" data-act="override">Я ответил(а) верно</button>` : '';
  return `<div class="fb ${ans.ok ? 'ok' : 'no'}">${msg}${ans.over ? '' : right}${ans.given && !ans.ok ? `<br><span class="sm">ваш ответ: ${esc(ans.given)}</span>` : ''}</div><div class="row">${over}<button class="btn pri" id="tnext" data-act="${id}" style="flex:1">${label}</button></div>`;
}
// латынь: долготы (макроны) и j на проверку не влияют, ae и æ одно и то же
const normLa = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0304\u0306]/g, '').normalize('NFC').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/[.!?;:,"«»…—–]/g, ' ').replace(/\s+/g, ' ').trim();
const norm = (s, lang) => lang === 'la' ? normLa(s) : (lang === 'tr' || lang === 'az' ? String(s || '').toLocaleLowerCase('tr') : String(s || '').toLowerCase()).normalize('NFC').replace(/[\u0307\u200c\u200d]/g, '').replace(/ё/g, 'е').replace(/[.!?;:"«»…¿¡।]/g, ' ').replace(/\s+/g, ' ').trim();
const deacc = s => s.normalize('NFD').replace(/[\u0300-\u036f\u093c]/g, '').replace(/\u0901/g, '\u0902').replace(/ß/g, 'ss').replace(/ı/g, 'i');
const ART = /^(el|la|los|las|un|una|unos|unas|lo|le|les|l'|il|gli|der|die|das|ein|eine|the|an|a|to) /;
const REG = /\(\s*[a-zA-Zа-я]{1,3}(\s*,\s*[a-zA-Zа-я]{1,3})*\s*\)/g;
// основной ответ и варианты из скобок: «el albaricoque (el damasco (a), el chabacano (m))»
function splitAns(ans) {
  const s = String(ans || ''); let depth = 0, main = '', cur = ''; const inner = [];
  for (const ch of s) {
    if (ch === '(') { if (depth) cur += ch; else cur = ''; depth++; }
    else if (ch === ')') { depth = Math.max(0, depth - 1); if (!depth) inner.push(cur); else cur += ch; }
    else if (depth) cur += ch; else main += ch;
  }
  if (depth) inner.push(cur);
  return { main: main.replace(/\s+/g, ' ').trim(), inner };
}
function variants(ans, lang) {
  const { main, inner } = splitAns(ans);
  const parts = main.split(/[;,/]|\.\.\.|…|\s+или\s+/);
  const alts = inner.flatMap(x => x.replace(REG, ' ').split(/[;,/]/));
  // «Я не студентка / не студент»: короткая часть наследует начало первой («Я не студент»)
  const w0 = (parts[0] || '').trim().split(/\s+/), pre = [];
  parts.slice(1).forEach(q => { const w = q.trim().split(/\s+/); if (w[0] && w.length < w0.length) pre.push(w0.slice(0, w0.length - w.length).concat(w).join(' ')); });
  return [...new Set([main, ...parts, ...pre, ...alts].map(x => norm(x, lang)).filter(v => v && !/^\+/.test(v)))];
}
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 2; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
// {ok, note}: артикль обязан совпасть, если написан; без артикля и без ударения — засчитано с пометкой
function grade(inp, ans, lang) {
  const x = norm(inp, lang).replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); if (!x) return { ok: false };
  const xa = x.match(ART), xb = x.replace(ART, '');
  let best = null;
  for (const v0 of variants(ans, lang)) {
    const v = v0.replace(/,/g, ' ').replace(/\s+/g, ' ').trim(), va = v.match(ART), vb = v.replace(ART, '');
    const artBad = xa && va && xa[1] !== va[1];
    const full = v0;
    if (xb === vb || x === v) { if (artBad) { best = best || { ok: false, note: 'Неверный артикль' }; continue; } return { ok: true, note: va && !xa ? 'Полностью, с артиклем: ' + full : '' }; }
    if (deacc(xb) === deacc(vb)) { if (artBad) { best = best || { ok: false, note: 'Неверный артикль' }; continue; } if (!best || !best.ok) best = { ok: true, note: 'Обратите внимание на знаки. Вы написали: ' + inp.trim() + ' → правильно: ' + full }; continue; }
    if (lang !== 'hi' && vb.length >= 5 && !artBad && lev(deacc(vb), deacc(xb)) <= 1 && (!best || !best.ok)) best = { ok: true, note: 'Опечатка. Вы написали: ' + inp.trim() + ' → правильно: ' + full };
  }
  return best || { ok: false };
}

/* ---------- test ---------- */
function vTest() {
  const T = view, src = T.src, cs = srcCards(src);
  const head = `<div class="row sp"><button class="link" ${backAct(src)}>← ${esc(srcName(src))}</button>${T.stage === 'run' ? `<span class="sm mut">${{ mc: 'Выбор из четырёх', write: 'Напишите ответ', tf: 'Верно или неверно', listen: 'Диктант', img: 'По картинке', mq: 'Сопоставление' }[T.qs[T.i].type]}</span>` : ''}</div>`;
  if (T.stage === 'setup') {
    const n = Math.min(T.n, cs.length);
    const types = [['mc', 'Выбор из четырёх'], ['write', 'Написать ответ'], ['tf', 'Верно или неверно']]; types.push(['mq', 'Сопоставление: блок из 5 пар']); if (cs.some(c => c.img)) types.push(['img', 'По картинке: назвать слово']); if (canSpeak) types.push(['listen', 'Диктант: услышать и написать']);
    return `<section class="band"><div class="study">${head}<h2>Тест</h2>
    <div class="panel"><div><p class="sm mut" style="margin-bottom:6px">Сколько вопросов</p><div class="seg">${[5, 10, 20, cs.length].filter((v, i, a) => v <= cs.length && a.indexOf(v) === i).map(v => `<button class="${n === v ? 'on' : ''}" data-act="tset" data-f="n" data-v="${v}">${v === cs.length ? 'Все (' + v + ')' : v}</button>`).join('')}</div></div>
    <div><p class="sm mut" style="margin-bottom:6px">Спрашивать</p><div class="seg">${[['fwd', 'перевод слова'], ['rev', 'слово по переводу'], ['mix', 'вперемешку']].map(([v, l]) => `<button class="${T.dir === v ? 'on' : ''}" data-act="tset" data-f="dir" data-v="${v}">${l}</button>`).join('')}</div></div>
    <div><p class="sm mut">Типы вопросов</p>${types.map(([v, l]) => `<label class="chk"><input type="checkbox" data-tt="${v}" ${T.types.includes(v) ? 'checked' : ''}>${l}</label>`).join('')}</div>
    <label class="chk"><input type="checkbox" id="tdown" ${T.down ? 'checked' : ''}>Ошибка возвращает слово на повторение</label><p class="sm mut">Верный ответ на слово, которому пора повториться, засчитывается как повторение.</p></div>
    <button class="btn pri" data-act="tgo">Начать</button></div></section>`;
  }
  if (T.stage === 'done') {
    const ok = T.res.filter(r => r.ok).length, bad = T.res.filter(r => !r.ok);
    return `<section class="band"><div class="study">${head}<h2>Результат</h2><div class="row" style="gap:24px;align-items:flex-end"><div class="big-res">${Math.round(ok / T.res.length * 100)}%</div><p class="mut">${ok} из ${T.res.length} верно</p></div>
    ${bad.length ? `<div><h3>Ошибки</h3><div class="mist">${bad.map(r => `<div><b>${esc(r.p)}</b><span>${esc(r.a)}${r.given ? `<br><span class="sm mut">ваш ответ: ${esc(r.given)}</span>` : ''}</span></div>`).join('')}</div></div>` : '<p>Без единой ошибки.</p>'}
    <div class="row">${bad.length ? `<button class="btn pri" data-act="studyBad">Учить ошибки</button>` : ''}<button class="btn" data-act="testAgain">Новый тест</button><button class="btn" ${backAct(src)}>Готово</button></div></div></section>`;
  }
  const q = T.qs[T.i], c = S.card[q.id];
  const prog = `<div class="prog"><span>${T.i + 1} / ${T.qs.length}</span><div class="bar"><span style="width:${T.i / T.qs.length * 100}%;background:var(--co)"></span></div></div>`;
  if (q.type === 'mq') {
    const done = T.ans;
    post = () => { const n = $('#tnext'); if (n) n.focus(); };
    return `<section class="band"><div class="study">${head}${prog}
    <div class="panel" style="background:var(--card);border:1.5px solid var(--line)"><p class="mut">Подберите к каждому слову перевод</p>
    ${q.items.map((it, k) => { const pick = done ? done.picks[k] : ''; const ok = done && pick === it.a; return `<div class="mqr${done ? (ok ? ' ok' : ' no') : ''}"><b>${esc(it.p)}</b><select data-mi="${k}" ${done ? 'disabled' : ''} aria-label="Перевод для ${esc(it.p)}"><option value="">Выберите…</option>${q.choices.map(o => `<option ${pick === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${done && !ok ? `<span class="sm">Правильно: <b>${esc(it.a)}</b></span>` : ''}</div>`; }).join('')}</div>
    ${done ? `<button class="btn pri" id="tnext" data-act="tnext">${T.i + 1 < T.qs.length ? 'Дальше' : 'Результат'}</button>` : `<button class="btn pri" data-act="mqCheck">Проверить</button>`}</div></section>`;
  }
  post = () => { const e = $('#ans'); if (e) e.focus(); else { const n = $('#tnext'); if (n) n.focus(); } if (q.type === 'listen' && !T.ans && T.spoke !== T.i && c) { T.spoke = T.i; speak(fw(c), langOf(c)); } };
  return `<section class="band"><div class="study">${head}
  ${prog}
  ${qCard(q, c)}<div class="q">${qBody(q, T.ans, T.pick, 'tans')}${feedback(q, T.ans, 'tnext', T.i + 1 < T.qs.length ? 'Дальше' : 'Результат', true)}</div></div></section>`;
}
function buildTest() {
  const T = view, all = srcCards(T.src), cs = shuffle(all).slice(0, T.n);
  const ORDER = ['tf', 'mc', 'mq', 'img', 'write', 'listen'];
  const pickT = c => { let ok = T.types.filter(t => t !== 'img' || c.img); if (!ok.length) ok = ['write']; return ok[Math.floor(Math.random() * ok.length)]; };
  const one = (c, type) => {
    const rev = T.dir === 'rev' || (T.dir === 'mix' && Math.random() < .5);
    const p = rev ? c.tr : c.term, a = rev ? c.term : c.tr, side = x => rev ? x.term : x.tr;
    const others = [...new Set(shuffle(all.filter(o => o.id !== c.id).map(side)).filter(x => x && x !== a))];
    const lang = (S.deck[c.deck] || {}).lang;
    if (type === 'img') { const ts = [...new Set(shuffle(all.filter(o => o.id !== c.id).map(o => o.term)).filter(x => x && x !== c.term))]; return { id: c.id, type, p: 'По картинке', a: c.term, img: c.img, rev: true, ansTerm: true, lang, opts: ts.length >= 3 && Math.random() < .5 ? shuffle([c.term, ...ts.slice(0, 3)]) : null }; }
    if (type === 'mc' && others.length < 3) type = 'write';
    if (type === 'tf' && !others.length) type = 'write';
    if (type === 'listen') return { id: c.id, type, p: fw(c), a: fw(c), rev: false, ansTerm: true, lang };
    const q = { id: c.id, type, p, a, rev, img: imgWith(c, !rev), ansTerm: rev, lang };
    if (type === 'mc') q.opts = shuffle([a, ...others.slice(0, 3)]);
    if (type === 'tf') { q.truth = Math.random() < .5; q.shown = q.truth ? a : others[0]; }
    return q;
  };
  const typed = cs.map(c => [c, pickT(c)]);
  const mqCards = typed.filter(x => x[1] === 'mq').map(x => x[0]);
  const qs = typed.filter(x => x[1] !== 'mq').map(([c, t]) => one(c, t));
  const fallback = T.types.find(t => t !== 'mq' && t !== 'img') || 'write';
  for (let i = 0; i < mqCards.length; i += 5) {
    const grp = mqCards.slice(i, i + 5);
    if (grp.length < 3) { grp.forEach(c => qs.push(one(c, fallback))); continue; }
    const rev = T.dir === 'rev';
    const items = grp.map(c => ({ id: c.id, p: rev ? c.tr : c.term, a: rev ? c.term : c.tr }));
    qs.push({ type: 'mq', id: grp[0].id, items, choices: shuffle([...new Set(items.map(x => x.a))]) });
  }
  qs.sort((x, y) => ORDER.indexOf(x.type) - ORDER.indexOf(y.type));
  T.qs = qs; T.i = 0; T.res = []; T.ans = null; T.stage = 'run'; render();
}
// ошибка (если включено) — «забыл»; верный ответ на слово, которому пора повториться, засчитывается как повторение
function testSched(id, dir, ok) {
  const c = S.card[id]; if (!c || !dir) return null; const st = stOf(c, dir), fresh = isFresh(c);
  if (!ok && view.down) { put('card', review(c, dir, 1, 1)); if (!st) logNew(fresh); return c; }
  if (ok && st && st.due <= now()) { put('card', review(c, dir, 3, 4)); return c; }
  return null;
}
const qDir = q => q.type === 'listen' ? null : q.type === 'img' || q.rev ? 'p' : 'r';
function testAnswer(ok, given, note) {
  const T = view, q = T.qs[T.i]; T.ans = { ok, note, given };
  const prev = testSched(q.id, qDir(q), ok);
  T.res.push({ id: q.id, dir: qDir(q), p: q.type === 'listen' ? 'Диктант: ' + q.a : q.type === 'img' ? 'По картинке' : q.p, a: q.a, ok, given, prev });
  logDay(ok); render();
}
function testOverride() { const T = view, r = T.res[T.res.length - 1]; r.ok = true; T.ans = { ok: true, over: true }; if (r.prev) put('card', r.prev); r.prev = testSched(r.id, r.dir, true) || r.prev; render(); }

/* ---------- flip: swipe to sort ---------- */
function startFlip(src) { const cs = srcCards(src); if (!cs.length) { toast('Здесь пока нет карточек'); return; } const sh = !!(view.shuf); go('flip', { src, q: sh ? shuffle(cs.map(c => c.id)) : cs.map(c => c.id), know: [], learnIds: [], flip: false, shuf: sh, round: 1, rev: null }); }
function vFlip() {
  const F = view, src = F.src;
  const head = `<div class="row sp"><button class="link" ${backAct(src)}>← ${esc(srcName(src))}</button><span class="row"><span class="sm mut">Листать, круг ${F.round}</span><button class="btn sm" data-act="fshuf">${F.shuf ? 'По порядку' : 'Перемешать'}</button></span></div>`;
  if (!F.q.length) {
    return `<section class="band"><div class="study">${head}<h2>${F.learnIds.length ? 'Круг пройден' : 'Вы знаете все карточки'}</h2>
    <div class="lstage" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div style="--k:var(--c5)"><b>${F.know.length}</b>знаю</div><div style="--k:var(--c2)"><b>${F.learnIds.length}</b>ещё учу</div></div>
    <div class="row">${F.learnIds.length ? `<button class="btn pri" data-act="fagain">Повторить: ${cards(F.learnIds.length)}</button>` : ''}<button class="btn" data-act="frestart">Сначала</button><button class="btn" ${backAct(src)}>Готово</button></div></div></section>`;
  }
  const c = S.card[F.q[0]]; if (!c) { F.q.shift(); return vFlip(); }
  if (F.rev === null) { const d = dirOf(c); F.rev = d === 'rev' || (d === 'mix' && Math.random() < .5); }
  const showTerm = F.flip ? F.rev : !F.rev, img = imgWith(c, showTerm), txt = showTerm ? c.term : c.tr;
  const done = F.know.length + F.learnIds.length, tot = done + F.q.length;
  post = () => { bindSwipe(); if (setts().auto && showTerm !== swapped(c) && F.spoke !== c.id + F.flip) { F.spoke = c.id + F.flip; speak(fw(c), langOf(c)); } };
  return `<section class="band"><div class="study">${head}
  <div class="prog"><span>${done} / ${tot}</span><div class="bar"><span style="width:${done / tot * 100}%;background:var(--co)"></span></div><button class="star${c.star ? ' on' : ''}" data-act="star" data-id="${esc(c.id)}" aria-label="Избранное">${STAR}</button><button class="ico pen" data-act="edit" data-id="${esc(c.id)}" aria-label="Изменить карточку">${PEN}</button></div>
  <div class="flash swipe" id="flash" tabindex="0"${kAttr(c.conf || 0)}>
    ${img ? `<img src="${esc(img)}" alt="">` : ''}
    <div class="row" style="justify-content:center"><div>${big(txt, 'w')}</div>${showTerm !== swapped(c) && canSpeak ? `<button class="spk" data-act="say" data-id="${esc(c.id)}" aria-label="Произнести">${SPK}</button>` : ''}</div>
    ${F.flip ? `${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}${c.ex ? `<p class="ex">${esc(c.ex)}</p>` : ''}` : ''}
  </div>
  <div class="opts"><button class="opt" data-act="fno" style="justify-content:center;border-bottom:4px solid var(--c2)"><kbd>←</kbd>Ещё учу</button><button class="opt" data-act="fyes" style="justify-content:center;border-bottom:4px solid var(--c5)">Знаю<kbd>→</kbd></button></div>
  </div></section>`;
}
function fsort(know) { const F = view, id = F.q.shift(); if (!id) return; (know ? F.know : F.learnIds).push(id); logDay(know); F.flip = false; F.rev = null; render(); }
function bindSwipe() {
  const el = $('#flash.swipe'); if (!el) return; let x0 = null, dx = 0;
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; dx = 0; try { el.setPointerCapture(e.pointerId); } catch (x) {} el.style.transition = 'none'; });
  el.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; el.style.borderColor = dx > 50 ? 'var(--c5)' : dx < -50 ? 'var(--c2)' : ''; });
  const end = e => { if (x0 === null) return; const d = dx; x0 = null; el.style.transition = 'transform .18s'; if (Math.abs(d) > 90) { el.style.transform = `translateX(${d > 0 ? 700 : -700}px) rotate(${d / 15}deg)`; setTimeout(() => fsort(d > 0), 150); } else { el.style.transform = ''; el.style.borderColor = ''; if (Math.abs(d) < 8 && e.type === 'pointerup') { view.flip = !view.flip; render(); } } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}

/* ---------- bulk editor ---------- */
let lastRow = null, bulkId = null;
const bInp = (attr, f, v, ph) => `<input type="text" ${attr} data-f="${f}" value="${esc(v || '')}" ${f === 'term' ? 'autocapitalize="off"' : ''} placeholder="${ph}" aria-label="${ph}">`;
const pendRow = (i, p, n) => `<div class="br new"><span class="n">${n}</span>${bInp(`data-bn="${i}"`, 'term', p.term, 'Новое слово')}${bInp(`data-bn="${i}"`, 'tr', p.tr, 'Перевод')}${bInp(`data-bn="${i}"`, 'ex', p.ex, 'Пример')}<span class="ba"><button class="bdel" tabindex="-1" data-act="bpdel" data-bn="${i}" aria-label="Убрать строку">×</button></span></div>`;
function vBulk() {
  const d = S.deck[view.id]; if (!d) { view = { name: 'home' }; return vHome(); }
  const cs = cardsOf(d.id); view.pend = (view.pend || []).filter(p => !p.id); while (view.pend.length < (view.blank || 5)) view.pend.push({});
  const inp = bInp;
  return `<section class="band"><div class="wrap"><div class="row sp"><button class="link" data-act="open" data-id="${esc(d.id)}">← ${esc(d.name)}</button><button class="btn pri" data-act="open" data-id="${esc(d.id)}">Готово</button></div>
  <h2 style="margin:6px 0 6px">Редактор колоды</h2><p class="mut sm">Всё сохраняется сразу. Enter и Tab переводят к следующему полю, Tab в последней строке добавляет новую. Картинку можно вставить из буфера обмена, когда курсор стоит в строке.</p>
  <div class="bulk"><div class="bh sm mut"><span></span><span>Слово</span><span>Перевод</span><span>Пример</span><span>Картинка</span></div>
  ${cs.map((c, i) => `<div class="br" data-row="${esc(c.id)}"><span class="n">${i + 1}</span>${inp(`data-bid="${esc(c.id)}"`, 'term', c.term, 'Слово')}${inp(`data-bid="${esc(c.id)}"`, 'tr', c.tr, 'Перевод')}${inp(`data-bid="${esc(c.id)}"`, 'ex', c.ex, 'Пример')}<span class="ba"><button class="bimg" tabindex="-1" data-act="pickImg" data-for="bulk" data-id="${esc(c.id)}" aria-label="Картинка">${c.img ? `<img src="${esc(c.img)}" alt="">` : IMG}</button><button class="bdel" tabindex="-1" data-act="bdel" data-id="${esc(c.id)}" aria-label="Удалить">×</button></span></div>`).join('')}
  ${view.pend.map((p, i) => pendRow(i, p, cs.length + i + 1)).join('')}
  </div><div class="row" style="margin-top:14px"><button class="btn" data-act="bmore">Ещё 5 строк</button><button class="btn" data-act="import">Импорт CSV или списка</button></div></div></section>`;
}
function bulkChange(t) {
  const f = t.dataset.f, v = t.value.trim();
  if (t.dataset.bid) { const c = S.card[t.dataset.bid]; if (c && (c[f] || '') !== v) { if (f === 'term' && !v) { t.value = c.term; return; } put('card', { ...c, [f]: v }); } return; }
  const P = view.pend[+t.dataset.bn]; if (!P) return; P[f] = v;
  if (P.id) { const c = S.card[P.id]; if (c) put('card', { ...c, [f]: v }); }
  else if (P.term) { const c = newCard(view.id, { term: P.term, tr: P.tr || '', ex: P.ex || '' }); put('card', c); P.id = c.id; touch(view.id); }
}

/* ---------- CSV ---------- */
function parseCSV(txt, delim) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"') { if (txt[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"' && !f.trim()) { q = true; f = ''; }
    else if (ch === delim) { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.map(r => r.map(x => x.trim())).filter(r => r.some(Boolean));
}
const HDR = { term: /^(term|word|front|question|слово|термин|вопрос|лицевая)/i, tr: /^(translation|definition|back|answer|meaning|перевод|значение|определение|ответ|оборот)/i, ex: /^(example|sentence|пример|предложение)/i, note: /^(note|notes|comment|transcription|заметка|примечание|комментарий|транскрипция)/i };
function parseList(txt) {
  txt = String(txt || '').replace(/^﻿/, '');
  const lines = txt.split(/\r?\n/).filter(l => l.trim()); const first = lines[0] || '';
  const cnt = d => first.split(d).length - 1;
  const delim = ['\t', ';', ','].sort((a, b) => cnt(b) - cnt(a))[0];
  if (cnt(delim) && !/ [-–—] /.test(first)) {
    const rows = parseCSV(txt, delim); if (!rows.length) return [];
    const found = {}; rows[0].forEach((x, i) => { for (const k in HDR) if (found[k] == null && HDR[k].test(x)) found[k] = i; });
    let map = { term: 0, tr: 1, ex: 2, note: 3 }, body = rows;
    if (found.term != null || found.tr != null) { map = { term: found.term ?? 0, tr: found.tr ?? 1, ex: found.ex ?? -1, note: found.note ?? -1 }; body = rows.slice(1); }
    return body.map(r => ({ term: r[map.term] || '', tr: r[map.tr] || '', ex: map.ex >= 0 ? r[map.ex] || '' : '', note: map.note >= 0 ? r[map.note] || '' : '' })).filter(x => x.term);
  }
  return lines.map(l => { const m = l.split(/ - | – | — /); return { term: (m.shift() || '').trim(), tr: m.join(' — ').trim(), ex: '', note: '' }; }).filter(x => x.term);
}
function openImport(deckId) {
  view.impDeck = deckId || null;
  modal(`<h3>Импорт карточек</h3><p class="sm mut">CSV из Excel, Numbers, Google Таблиц или экспорт Quizlet. Столбцы по порядку: слово, перевод, пример, заметка; заголовки распознаются сами. Подойдёт и простой список «слово — перевод» по строке.</p>
  ${deckId ? `<p class="sm">В колоду «${esc(S.deck[deckId].name)}»</p>` : `<label class="f">Название новой колоды<input type="text" id="im-name" placeholder="Например, Unit 5"></label><label class="f">Язык слов<select id="im-lang">${LANGS.map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select></label><label class="f">Класс (необязательно)<input type="text" id="im-folder" list="fl"></label><datalist id="fl">${folders().map(f => `<option value="${esc(f)}">`).join('')}</datalist>`}
  <div class="row"><button class="btn" data-act="pickCSV">Выбрать файл…</button><span class="sm mut" id="im-file"></span></div>
  <textarea id="im" placeholder="layover;пересадка;We have a layover in Rome.&#10;luggage — багаж"></textarea><p class="sm" id="im-prev"></p>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Отмена</button><button class="btn pri" data-act="doImport">Добавить</button></div>`);
}
function impPreview() { const el = $('#im-prev'); if (!el) return; const txt = $('#im').value; if (txt.trim().startsWith('{')) { el.textContent = 'Похоже на колоду из Claude или резервную копию: добавлю как есть.'; return; } const r = parseList(txt); el.textContent = r.length ? `Найдено: ${cards(r.length)}. Первая: ${r[0].term} — ${r[0].tr || 'без перевода'}` : ''; }
async function readTextFile(file) { const buf = await file.arrayBuffer(); let t = new TextDecoder('utf-8').decode(buf); if ((t.match(/�/g) || []).length > 2) { try { t = new TextDecoder('windows-1251').decode(buf); } catch (e) {} } return t; }
async function saveFile(blob, name) {
  try { const f = new File([blob], name, { type: blob.type }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
const csvCell = v => /[",\n\r;]/.test(v = String(v ?? '')) ? '"' + v.replace(/"/g, '""') + '"' : v;
function startTest(src) { const d = S.deck[src.id] || {}; go('test', { src, stage: 'setup', n: 10, dir: d.dir || 'fwd', types: ['mc', 'write', 'tf', 'mq'], down: true }); }
function nfHTML() {
  return multiHTML().replace('<h3>Учить несколько колод</h3>', '<h3>Откуда брать новые слова</h3><p class="sm mut">Отметьте колоды, из которых план дня будет брать новые слова: например, текущий урок учебника и слова для работы. Ничего не отмечено — из всех колод по порядку.</p>').replace(/<div class="row"><button class="btn pri" data-act="mgo"[\s\S]*$/, '<div class="row"><button class="btn pri" data-act="nfSave">Сохранить</button><button class="btn" data-act="nfAll">Из всех колод</button></div>');
}
function multiHTML() {
  const ds = decks().slice().sort((a, b) => (a.created || 0) - (b.created || 0)), groups = [...folders().map(f => [f, ds.filter(d => d.folder === f)]), ['', ds.filter(d => !d.folder)]].filter(g => g[1].length);
  return `<h3>Учить несколько колод</h3><div style="display:grid;grid-auto-rows:max-content;gap:2px;max-height:50vh;overflow:auto">${groups.map(([f, list]) => `${groups.length > 1 ? `<p class="sm mut" style="margin-top:8px">${f ? esc(f) : 'Без класса'}</p>` : ''}${list.map(d => `<label class="chk"><input type="checkbox" data-md="${esc(d.id)}"><span class="chn">${esc(d.name)}<small class="mut">${cards(cardsOf(d.id).length)}</small></span></label>`).join('')}`).join('')}</div>
  <button class="link" data-act="mall" style="justify-self:start">Отметить все</button>
  <div class="row"><button class="btn pri" data-act="mgo" data-m="study">Карточки</button><button class="btn" data-act="mgo" data-m="learn">Заучивание</button><button class="btn" data-act="mgo" data-m="test">Тест</button><button class="btn" data-act="mgo" data-m="flip">Листать</button></div>`;
}

/* ---------- match ---------- */
function startMatch(id) { const cs = shuffle(cardsOf(id).filter(c => c.term && c.tr)).slice(0, 6); const tiles = shuffle(cs.flatMap(c => [{ id: c.id, t: c.term, s: 'a' }, { id: c.id, t: c.tr, s: 'b' }])).map((x, i) => ({ ...x, i })); go('match', { id, tiles, sel: null, gone: [], start: now(), pen: 0, end: 0, err: -1 }); }
const sec = t => (t / 1000).toFixed(1).replace('.', ',');
function vMatch() {
  const d = S.deck[view.id]; if (!d) return vHome(); const M = view;
  if (M.end) { const t = M.end - M.start + M.pen; return `<section class="band"><div class="study"><button class="link" data-act="open" data-id="${esc(d.id)}">← ${esc(d.name)}</button><h2>Все пары собраны</h2><div class="big-res">${sec(t)} с</div><p class="mut">${M.rec ? 'Новый рекорд колоды.' : d.best ? `Рекорд колоды: ${sec(d.best)} с.` : ''}${M.pen ? ` Штраф за ошибки: ${sec(M.pen)} с.` : ''}</p><div class="row"><button class="btn pri" data-act="match" data-id="${esc(d.id)}">Ещё раз</button><button class="btn" data-act="open" data-id="${esc(d.id)}">К колоде</button></div></div></section>`; }
  if (!timer) timer = setInterval(() => { const e = $('#mt'); if (e) e.textContent = sec(now() - M.start + M.pen) + ' с'; }, 100);
  return `<section class="band"><div class="wrap" style="max-width:880px;display:grid;gap:16px"><div class="row sp"><button class="link" data-act="open" data-id="${esc(d.id)}">← ${esc(d.name)}</button><span><b id="mt" style="font-size:22px">0,0 с</b>${d.best ? ` <span class="sm mut">рекорд ${sec(d.best)} с</span>` : ''}</span></div>
  <p class="mut">Соедините слово с переводом. Ошибка добавляет секунду.</p>
  <div class="mgrid">${M.tiles.map(x => `<button class="tile${M.sel === x.i ? ' sel' : ''}${M.gone.includes(x.i) ? ' gone' : ''}${M.err === x.i ? ' err' : ''}" data-act="mtile" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div></section>`;
}
function mtile(i) {
  const M = view, x = M.tiles[i]; M.err = -1;
  if (M.sel === null) { M.sel = i; render(); return; }
  if (M.sel === i) { M.sel = null; render(); return; }
  const y = M.tiles[M.sel];
  if (y.id === x.id && y.s !== x.s) {
    M.gone.push(i, M.sel); M.sel = null;
    if (M.gone.length === M.tiles.length) { M.end = now(); clearInterval(timer); timer = null; const t = M.end - M.start + M.pen, d = S.deck[M.id]; M.rec = !!d.best && t < d.best; if (!d.best || t < d.best) put('deck', { ...d, best: Math.round(t) }); }
  } else { M.pen += 1000; M.err = i; M.sel = null; }
  render();
}

/* ---------- трудные слова ---------- */
function vLeech() {
  const cs = srcCards({ t: 'leech' }).sort((a, b) => !!a.mn - !!b.mn || lapses(b) - lapses(a));
  return `<section class="band"><div class="wrap" style="display:grid;gap:18px;max-width:860px"><button class="link" data-act="home" style="justify-self:start">← Главная</button>
  <div><h2>Трудные слова</h2><p class="mut" style="margin-top:6px">Слова, которые вы забыли ${LEECH} раза и больше. Повторять их чаще мало что даст: нужна зацепка. Придумайте ассоциацию: созвучное русское слово, смешную картинку, связь с похожим словом. Например, <i>baş</i> — «башка», <i>ütü</i> — «утюг», <i>kara taş</i> (чёрный камень) — «карандаш». Ассоциация покажется на обороте карточки.</p></div>
  ${cs.length ? `<div class="row"><button class="btn pri" data-act="study" data-src="leech">Повторить трудные (${cs.length})</button></div>
  <div class="lch">${cs.map(c => `<div class="lc"><div><b>${esc(c.term)}</b><span class="mut">${esc(c.tr)}</span><span class="sm mut">${esc(deckOf(c).name || '')}, забыто ${lapses(c)} ${pl(lapses(c), 'раз', 'раза', 'раз')}</span></div><input type="text" data-mn="${esc(c.id)}" value="${esc(c.mn || '')}" placeholder="Ассоциация" aria-label="Ассоциация для ${esc(c.term)}"></div>`).join('')}</div>` : '<p class="mut">Пока таких нет. Они появятся, если какое-то слово будет забываться снова и снова.</p>'}
  </div></section>`;
}

/* ---------- stats ---------- */
function forecast(days) {
  const out = Array(days).fill(0), t0 = dayStartMs();
  srcCards({ t: 'all' }).forEach(c => active(c).forEach(d => { const s = stOf(c, d); if (!s) return; const i = Math.max(0, Math.floor((s.due - t0) / DAY)); if (i < days) out[i]++; }));
  return out;
}
function vStats() {
  const all = srcCards({ t: 'all' }), st = stats(all), days = [];
  for (let i = 29; i >= 0; i--) { const d = dayDate(); d.setDate(d.getDate() - i); const k = ymd(d); days.push({ k, n: (S.day[k] || {}).n || 0, d }); }
  const max = Math.max(10, ...days.map(x => x.n)), total = days.reduce((s, x) => s + x.n, 0), active = days.filter(x => x.n).length;
  const okAll = Object.values(S.day).reduce((s, x) => s + (x.ok || 0), 0), nAll = Object.values(S.day).reduce((s, x) => s + (x.n || 0), 0);
  return `<section class="band"><div class="wrap" style="display:grid;gap:32px">
  <div><h2>За 30 дней: ${cards(total)}</h2><p class="mut" style="margin-top:6px">Занимались ${active} ${pl(active, 'день', 'дня', 'дней')} из 30, серия сейчас ${streakDays()} ${pl(streakDays(), 'день', 'дня', 'дней')}.</p></div>
  <div><div class="days">${days.map(x => `<span class="${x.n ? '' : 'z'}" style="height:${Math.max(2, x.n / max * 100)}%" title="${x.d.toLocaleDateString('ru-RU')}: ${x.n}"></span>`).join('')}</div>
    <div class="row sp sm mut" style="margin-top:6px"><span>${days[0].d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span><span>сегодня</span></div></div>
  <div><h3>Повторения на 14 дней вперёд</h3>${(() => { const f = forecast(14), mx = Math.max(10, ...f); return `<div class="days fc">${f.map((n, i) => { const d = dayDate(); d.setDate(d.getDate() + i); return `<span style="height:${Math.max(2, n / mx * 100)}%" title="${d.toLocaleDateString('ru-RU')}: ${n}"><i>${n || ''}</i></span>`; }).join('')}</div><div class="row sp sm mut" style="margin-top:6px"><span>сегодня, вместе с просроченными</span><span>через 2 недели</span></div>`; })()}</div>
  <div class="kp"><div><b>${st.n}</b>карточек всего</div><div><b>${st.by[4] + st.by[5]}</b>знаете уверенно (4–5)</div><div><b>${st.m}%</b>освоено</div><div><b>${nAll ? Math.round(okAll / nAll * 100) : 0}%</b>верных ответов за всё время</div><div><b>${srcCards({ t: 'leech' }).length}</b>трудных слов</div></div>
  <div><h3>По колодам</h3><div style="margin-top:10px">${decks().map(d => { const s = stats(cardsOf(d.id)); return `<div class="drow"><button class="link" style="text-align:left;padding:0" data-act="open" data-id="${esc(d.id)}">${esc(d.name)}</button>${barHTML(s)}<span class="n">${s.m}%</span></div>`; }).join('') || '<p class="mut">Колод пока нет.</p>'}</div></div>
  </div></section>`;
}

/* ---------- settings, sync, backup ---------- */
function vSettings() {
  const s = setts();
  const acc = DEMO ? `<p class="mut">Демоверсия без входа: прогресс хранится в этом браузере.</p>` : !SYNC_ON ? `<p class="mut">Синхронизация ещё не настроена: данные хранятся только на этом устройстве.</p>`
    : sess ? `<p>Вы вошли как <b>${esc(sess.user.email)}</b>. Карточки синхронизируются между устройствами, где вы вошли.</p><div class="row"><button class="btn" data-act="syncNow">Синхронизировать сейчас</button><button class="btn" data-act="signOut">Выйти</button></div>`
    : `<p class="mut">Войдите на iPad и на телефоне под одной почтой, и карточки будут одинаковыми. Без сети всё работает, изменения отправятся, когда сеть появится.</p>
      <form id="authf" class="panel" style="background:var(--card);border:1.5px solid var(--line)"><label class="f">Почта<input type="email" id="au-email" autocomplete="username" required value="${esc(lastEmail)}"></label><label class="f">Пароль, не короче 6 символов<input type="password" id="au-pass" autocomplete="current-password" minlength="6" required></label><div class="row"><button class="btn pri">Войти</button><button type="button" class="btn" data-act="signUp">Создать аккаунт</button><button type="button" class="link sm" data-act="forgot">Забыли пароль?</button></div><p class="sm" id="au-msg" role="status"></p></form>`;
  const nm = s.name.trim();
  return `<section class="band"><div class="wrap" style="display:grid;gap:24px;max-width:1000px">
  <div class="profile"><div class="ava">${nm ? esc(nm[0].toUpperCase()) : ME}</div><div class="pf">
    <label class="f">Как к вам обращаться<input type="text" id="s-name" value="${esc(s.name)}" placeholder="Имя или ник" maxlength="40" autocomplete="nickname"></label>
    <p class="sm mut">${sess ? 'Аккаунт: ' + esc(sess.user.email) : SYNC_ON ? 'Вы не вошли: карточки хранятся только на этом устройстве' : 'Карточки хранятся на этом устройстве'}. ${cards(Object.keys(S.card).length)}, серия ${streakDays()} ${pl(streakDays(), 'день', 'дня', 'дней')}</p></div></div>
  <div class="two">
  <div style="display:grid;gap:28px">
    <div class="panel"><h3>Аккаунт и синхронизация</h3>${acc}</div>
    <div class="panel"><h3>Занятия</h3>
      <label class="f">Новых слов в день<input type="number" id="s-new" min="0" max="100" step="5" value="${s.newPerDay}" inputmode="numeric"></label>
      <label class="f">Повторений в день, не больше<input type="number" id="s-rev" min="0" max="1000" step="10" value="${revCap(s)}" inputmode="numeric"></label>
      <p class="sm mut">0 — без лимита. Самые забытые слова идут первыми, остальные переносятся на завтра: после перерыва очередь не вырастает в гору.</p>
      <div class="row sp"><span class="sm">Новые слова брать: <b>${s[NF()] && s[NF()].length ? s[NF()].length === 1 && S.deck[s[NF()][0]] ? esc(S.deck[s[NF()][0]].name) : 'из ' + s[NF()].length + ' ' + pl(s[NF()].length, 'колоды', 'колод', 'колод') : 'из всех колод по порядку'}</b></span><button class="btn sm" data-act="newFromPick">Выбрать</button></div>
      <label class="f">Писать ответ перед оценкой<select id="s-type"><option value="p" ${s.type === 'p' ? 'selected' : ''}>Когда вспоминаю слово на изучаемом языке</option><option value="all" ${s.type === 'all' ? 'selected' : ''}>Всегда</option><option value="off" ${s.type === 'off' ? 'selected' : ''}>Нет, отвечаю вслух</option></select></label>
      <label class="chk"><input type="checkbox" id="s-auto" ${s.auto ? 'checked' : ''} ${canSpeak ? '' : 'disabled'}>Произносить слово автоматически</label>
      <label class="f">Скорость озвучки<select id="s-rate">${[[0.7, 'медленно'], [0.9, 'спокойно'], [1, 'обычно']].map(([v, l]) => `<option value="${v}" ${s.rate == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${OWNL ? voiceLine(OWNL) : ''}</div>
  </div>
  <div style="display:grid;gap:28px">
    <h2 class="sh">Данные</h2><div class="panel" hidden><h3>Перенести из Claude</h3><p class="sm mut">В версии приложения в Claude откройте набор и нажмите «В приложение»: он скопируется. Вставьте его сюда. Подходит и резервная копия из этого приложения.</p>
      <textarea id="imp" placeholder="Вставьте скопированный набор из Claude"></textarea><div class="row"><button class="btn pri" data-act="doImpJSON">Добавить</button><button class="btn" data-act="pickBackup">Из файла…</button></div></div>
    <div class="panel"><h3>Резервная копия</h3><p class="sm mut">Файл со всеми классами, колодами, карточками и прогрессом. Сохраните его в «Файлы» или iCloud Drive.</p><div class="row"><button class="btn" data-act="backup">Сохранить копию</button></div></div>
    <p class="sm mut">Приложение работает без интернета.</p>${standalone() ? '' : '<button class="btn" data-act="install">Установить как приложение</button>'}
  </div></div></div></section>`;
}
function exportData(onlyDeck) {
  const ds = onlyDeck ? [S.deck[onlyDeck]] : Object.values(S.deck).filter(mineAll);
  const ids = new Set(ds.map(d => d.id));
  const strip = o => { const { k, mod, ...r } = o; return r; };
  return { app: 'leksikon', v: 1, at: new Date().toISOString(), decks: ds.map(strip), cards: Object.values(S.card).filter(c => ids.has(c.deck)).map(strip), imgs: Object.values(S.img).filter(m => S.card[m.id] && ids.has(S.card[m.id].deck)).map(strip), days: onlyDeck ? [] : Object.values(S.day).map(strip), set: onlyDeck || !S.set.main ? null : strip(S.set.main) };
}
/* импорт: из чужого файла берём только известные поля, нужных типов (иначе поле можно использовать для внедрения кода) */
const iStr = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const iNum = v => Number.isFinite(+v) && v !== null && v !== '' && typeof v !== 'boolean' ? +v : 0;
const iSt = v => v && typeof v === 'object' && !Array.isArray(v) ? { s: iNum(v.s), d: iNum(v.d), t: iNum(v.t), due: iNum(v.due), n: iNum(v.n), l: iNum(v.l) } : null;
const iImg = v => typeof v === 'string' && /^(data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+|https:\/\/[^\s"'<>]+)$/.test(v) && v.length < 2e6 ? v : '';
const iId = v => typeof v === 'string' && /^[\w.-]{1,64}$/.test(v) ? v : '';
function cleanDeck(d) {
  const id = iId(d && d.id); if (!id) return null;
  return { id, name: iStr(d.name, 200) || 'Колода', lang: iStr(d.lang, 10) || OWNL || 'en', dir: ['fwd', 'rev', 'mix'].includes(d.dir) ? d.dir : 'fwd', folder: iStr(d.folder, 200), created: iNum(d.created) || now(), used: iNum(d.used) || now(), best: iNum(d.best) };
}
function cleanCard(c) {
  const id = iId(c && c.id), deck = iId(c && c.deck); if (!id || !deck) return null;
  return { id, deck, term: iStr(c.term, 1000), tr: iStr(c.tr, 1000), ex: iStr(c.ex, 2000), note: iStr(c.note, 2000), mn: iStr(c.mn, 2000), img: iImg(c.img), star: c.star === true, conf: Math.min(5, Math.max(0, Math.round(iNum(c.conf)))), due: iNum(c.due), reps: iNum(c.reps), streak: iNum(c.streak), seen: iNum(c.seen), created: iNum(c.created) || now() + Math.random(), p: iSt(c.p), r: iSt(c.r) };
}
function cleanDay(d) { const id = iStr(d && d.id, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(id)) return null; const o = { id }; ['n', 'ok', 'nw', 'nr', 'nwh', 'nrh'].forEach(k => { if (d[k] != null) o[k] = iNum(d[k]); }); return o; }
function importData(txt) {
  let j; try { j = typeof txt === 'string' ? JSON.parse(txt.trim()) : txt; } catch (e) { throw new Error('Это не похоже на набор карточек'); }
  if (j && j.app === 'leksikon' && Array.isArray(j.books) && !j.decks) {   // теория из купленных учебников: только в личный аккаунт
    const bs = j.books.filter(b => b && /^bk:[a-z0-9-]{1,20}$/.test(b.id) && Array.isArray(b.pages)).map(b => ['gram', { id: b.id, book: iStr(b.book, 60), n: iNum(b.n), t: iStr(b.t, 200), pages: b.pages.filter(p => /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(p)) }]);
    putMany(bs); return [0, 0, bs.length];
  }
  if (!j || j.app !== 'leksikon' || !Array.isArray(j.decks)) throw new Error('Это не похоже на набор карточек');
  const items = [];
  j.decks.forEach(r => { const d = cleanDeck(r); if (d) { const ex = S.deck[d.id]; items.push(['deck', { ...(ex || {}), ...d, folder: r.folder != null ? d.folder : (ex && ex.folder) || '' }]); } });
  const nd = items.length, ok = new Set(items.map(x => x[1].id).concat(Object.keys(S.deck)));
  (j.cards || []).forEach(r => { const c = cleanCard(r); if (c && ok.has(c.deck)) { const ex = S.card[c.id]; const keep = ex && (ex.reps || 0) > (c.reps || 0); items.push(['card', keep ? { ...c, conf: ex.conf, due: ex.due, reps: ex.reps, streak: ex.streak, star: ex.star, p: ex.p || null, r: ex.r || null, mn: ex.mn || c.mn || '' } : { star: false, conf: 0, due: 0, reps: 0, streak: 0, ...c }]); } });
  const nc = items.length - nd;
  const cid = new Set(items.filter(x => x[0] === 'card').map(x => x[1].id).concat(Object.keys(S.card)));
  (j.imgs || []).forEach(r => { const id = iId(r && r.id), data = iImg(r && r.data); if (id && data && cid.has(id)) items.push(['img', { id, data }]); });
  (j.days || []).forEach(r => { const d = cleanDay(r); if (d) { const ex = S.day[d.id]; if (!ex || (d.n || 0) > (ex.n || 0)) items.push(['day', d]); } });
  if (j.set && typeof j.set === 'object' && !S.set.main) {          // настройки берём только на устройстве, где своих ещё нет
    const t = j.set, o = { id: 'main', goal: iNum(t.goal) || 20, auto: t.auto === true, rate: iNum(t.rate) || 0.9, ret: iNum(t.ret) || 0.9, newPerDay: Math.min(100, iNum(t.newPerDay)), revPerDay: t.revPerDay == null ? null : Math.min(1000, iNum(t.revPerDay)), type: /^\w{1,10}$/.test(t.type) ? t.type : 'p', name: iStr(t.name, 40), newFrom: Array.isArray(t.newFrom) ? t.newFrom.map(iId).filter(Boolean) : null };
    items.push(['set', o]);
  }
  putMany(items);
  return [nd, nc];
}
function backup() { saveFile(new Blob([JSON.stringify(exportData())], { type: 'application/json' }), APP.toLowerCase().replace('лингвобобрик', 'lingvobobrik') + '-' + today() + '.json'); }


/* ---------- готовая папка: турецкий для переговоров ---------- */
const TR_WORK = [
  ['Знакомство и встреча', [
    ['Tanıştığımıza memnun oldum.', 'Приятно познакомиться.'],
    ['Kendimi tanıtayım.', 'Позвольте представиться.'],
    ["Belarus'tan bir seyahat acentesini temsil ediyorum.", 'Я представляю туристическое агентство из Беларуси.'],
    ['seyahat acentesi', 'туристическое агентство'],
    ['tur operatörü', 'туроператор'],
    ['iş birliği', 'сотрудничество', 'Uzun vadeli bir iş birliği istiyoruz.'],
    ['Sizinle çalışmak istiyoruz.', 'Мы хотим с вами работать.'],
    ['toplantı', 'встреча (деловая), совещание'],
    ['Zaman ayırdığınız için teşekkür ederim.', 'Спасибо, что уделили время.'],
    ['müşteri', 'клиент'],
    ['kartvizit', 'визитка'],
    ['Biraz daha yavaş konuşabilir misiniz?', 'Не могли бы вы говорить чуть медленнее?'],
    ['Tekrar edebilir misiniz?', 'Не могли бы вы повторить?'],
    ['İngilizce konuşabilir miyiz?', 'Можем говорить по-английски?'],
  ]],
  ['Отели', [
    ['oda', 'номер, комната'],
    ['tek kişilik oda', 'одноместный номер'],
    ['çift kişilik oda', 'двухместный номер (одна большая кровать)'],
    ['iki yataklı oda', 'номер с двумя кроватями'],
    ['deniz manzaralı oda', 'номер с видом на море'],
    ['ilave yatak', 'дополнительная кровать'],
    ['bebek yatağı', 'детская кроватка'],
    ['konaklama', 'проживание'],
    ['her şey dahil', 'всё включено'],
    ['oda kahvaltı', 'только завтраки'],
    ['yarım pansiyon', 'полупансион'],
    ['tam pansiyon', 'полный пансион'],
    ['gecelik fiyat', 'цена за ночь'],
    ['müsaitlik', 'наличие свободных мест'],
    ['Bu tarihlerde müsait odanız var mı?', 'У вас есть свободные номера на эти даты?'],
    ['kontenjan', 'квота (блок номеров)'],
    ['giriş saati', 'время заезда'],
    ['çıkış saati', 'время выезда'],
    ['erken giriş', 'ранний заезд'],
    ['geç çıkış', 'поздний выезд'],
    ['rezervasyon yapmak', 'бронировать'],
    ['rezervasyon onayı', 'подтверждение бронирования'],
  ]],
  ['Цены и условия', [
    ['fiyat', 'цена'],
    ['fiyat listesi', 'прайс-лист'],
    ['teklif', 'предложение (коммерческое)'],
    ['net fiyat', 'нетто-цена'],
    ['komisyon', 'комиссия'],
    ['indirim', 'скидка'],
    ['grup indirimi', 'групповая скидка'],
    ['erken rezervasyon indirimi', 'скидка за раннее бронирование'],
    ['kişi başı fiyat', 'цена на человека'],
    ['dahil', 'включено'],
    ['hariç', 'не включено, кроме'],
    ['ek ücret', 'доплата'],
    ['ücretsiz', 'бесплатно'],
    ['KDV dahil', 'с НДС'],
    ['yüksek sezon', 'высокий сезон'],
    ['düşük sezon', 'низкий сезон'],
    ['Fiyata neler dahil?', 'Что входит в цену?'],
    ['En iyi teklifiniz nedir?', 'Какое ваше лучшее предложение?'],
    ['Bu fiyat bizim için biraz yüksek.', 'Эта цена для нас высоковата.'],
    ['Biraz indirim yapabilir misiniz?', 'Можете немного снизить цену?'],
  ]],
  ['Трансфер', [
    ['havalimanı transferi', 'трансфер из аэропорта'],
    ['havalimanında karşılama', 'встреча в аэропорту'],
    ['özel transfer', 'индивидуальный трансфер'],
    ['grup transferi', 'групповой трансфер'],
    ['araç', 'транспорт, машина'],
    ['minibüs', 'микроавтобус'],
    ['otobüs', 'автобус'],
    ['şoför', 'водитель'],
    ['rehber', 'гид'],
    ['Araç kaç kişilik?', 'На сколько человек машина?'],
    ['bagaj', 'багаж'],
    ['uçuş numarası', 'номер рейса'],
    ['rötar', 'задержка (рейса)', 'Uçakta iki saat rötar var.'],
    ['bekleme süresi', 'время ожидания'],
    ['isim tabelası', 'табличка с именем'],
    ['alış saati', 'время подачи (забрать туристов)'],
    ['gidiş-dönüş', 'туда и обратно'],
    ['tek yön', 'в одну сторону'],
  ]],
  ['Договор и оплата', [
    ['sözleşme', 'договор'],
    ['sözleşme imzalamak', 'подписать договор'],
    ['ödeme koşulları', 'условия оплаты'],
    ['ön ödeme', 'предоплата'],
    ['depozito', 'депозит'],
    ['fatura', 'счёт (инвойс)'],
    ['banka havalesi', 'банковский перевод'],
    ['son ödeme tarihi', 'крайний срок оплаты'],
    ['iptal koşulları', 'условия отмены'],
    ['ücretsiz iptal', 'бесплатная отмена'],
    ['iptal ücreti', 'штраф за отмену'],
    ['değişiklik', 'изменение'],
    ['teyit etmek', 'подтвердить'],
    ['Ödemeyi ne zaman yapmamız gerekiyor?', 'Когда нам нужно оплатить?'],
    ['Bunu yazılı olarak teyit edebilir misiniz?', 'Можете подтвердить это письменно?'],
    ['Kontrol edip size döneceğim.', 'Я проверю и вернусь к вам.'],
    ['Anlaştık!', 'Договорились!'],
  ]],
  ['Переписка', [
    ['Sayın …', 'Уважаемый(-ая) …'],
    ['E-postanız için teşekkür ederim.', 'Спасибо за ваше письмо.'],
    ['talep', 'запрос'],
    ['Ekte fiyat listemizi bulabilirsiniz.', 'Во вложении наш прайс-лист.'],
    ['en kısa sürede', 'в кратчайшие сроки'],
    ['Herhangi bir sorunuz olursa lütfen bize ulaşın.', 'Если будут вопросы, пожалуйста, свяжитесь с нами.'],
    ['Cevabınızı bekliyorum.', 'Жду вашего ответа.'],
    ['Şimdiden teşekkürler.', 'Заранее спасибо.'],
    ['İyi çalışmalar.', 'Хорошего рабочего дня (в конце письма).'],
    ['Saygılarımla', 'С уважением'],
  ]],
];
const TR_FOLDER = 'Türkçe · работа';
// русская сторона карточки с большой буквы (правило Hanna 17.12.2026)
const capRu = s => String(s || '').replace(/^([(«"']*)([а-яё])/, (m, a, b) => a + b.toUpperCase());
// разовая правка уже загруженных турецких карточек: фразы с большой буквы, «?» у вопросов, русская сторона с большой.
// Пары «было → стало» в data/tr-fix-1.json; карточки, которые правили руками, не совпадут и останутся как есть
let trFixing = false;
async function trFix() {
  if (OWNL || trFixing || setts().trfx >= 1 || !navigator.onLine) return;
  const trd = new Set(Object.values(S.deck).filter(d => d.lang === 'tr').map(d => d.id)); if (!trd.size) return;
  trFixing = true;
  try {
    const r = await fetch('data/tr-fix-1.json', { cache: 'no-store' }); if (!r.ok) return;
    const map = new Map((await r.json()).map(([a, b, c, d]) => [a + '\u0001' + b, [c, d]]));
    const items = [];
    Object.values(S.card).forEach(c => {
      if (!trd.has(c.deck)) return;
      const f = map.get(c.term + '\u0001' + c.tr), term = f ? f[0] : c.term, tr = capRu(f ? f[1] : c.tr);
      if (term !== c.term || tr !== c.tr) items.push(['card', { ...c, term, tr }]);
    });
    if (items.length) putMany(items);
    saveSet({ trfx: 1 });
    if (items.length && !busyView()) render();
  } catch (e) { console.warn(e); } finally { trFixing = false; }
}
function presetTR() {
  const have = decks().find(d => d.folder === TR_FOLDER); if (have) return have.id;
  let first = null; const t0 = now();
  TR_WORK.forEach(([name, rows], i) => {
    const d = put('deck', { id: uid(), name, lang: 'tr', dir: 'rev', both: 'off', folder: TR_FOLDER, created: t0 + i, used: t0, best: 0 });
    if (!first) first = d.id;
    rows.forEach(([term, tr, ex], j) => put('card', newCard(d.id, { term, tr: capRu(tr), ex: ex || '', created: t0 + i * 1000 + j })));
  });
  return first;
}

/* ---------- demo ---------- */
function demo() {
  const d = newDeck('Путешествия (пример)', 'en', 'Английский');
  const W = [['itinerary', 'маршрут поездки', 'Our itinerary includes three days in Rome.', 4], ['layover', 'пересадка (стыковка)', 'We have a two-hour layover in Rome.', 2], ['to book', 'бронировать', 'I booked a room with a sea view.', 5], ['luggage', 'багаж', 'My luggage was lost at the airport.', 5], ['sightseeing', 'осмотр достопримечательностей', 'We spent the morning sightseeing.', 3], ['boarding pass', 'посадочный талон', 'Have your boarding pass ready.', 4], ['to check in', 'заселиться; зарегистрироваться на рейс', 'We can check in after 2 p.m.', 1], ['currency exchange', 'обмен валюты', 'Is there a currency exchange nearby?', 2], ['round trip', 'поездка туда и обратно', 'A round trip ticket is cheaper.', 0], ['souvenir', 'сувенир', 'I bought a souvenir for my mum.', 0], ['delayed', 'задержанный (о рейсе)', 'Our flight was delayed by an hour.', 3], ['to get lost', 'заблудиться', 'We got lost in the old town.', 0]];
  W.forEach(([t, r, e, k], i) => { const c = newCard(d.id, { term: t, tr: r, ex: e, created: now() + i, star: i === 1 || i === 6 }); if (k) { const t = now() - LEG_S[k] * DAY; c.conf = k; c.reps = 1; c.r = { s: LEG_S[k], d: 5, t, due: k <= 2 ? now() - 1000 : t + LEG_S[k] * DAY * 2, n: 1, l: k === 1 ? LEECH : 0 }; c.due = c.r.due; } put('card', c); });
  go('deck', { id: d.id });
}

/* ---------- actions ---------- */
const srcFrom = b => { const t = b.dataset.src; return t === 'deck' ? { t, id: b.dataset.id, star: !!b.dataset.star } : t === 'folder' ? { t, f: b.dataset.f } : t === 'loose' ? { t } : t === 'star' ? { t: 'all', star: true } : { t: t || 'all' }; };
const deckSrc = b => ({ t: 'deck', id: b.dataset.id, star: !!b.dataset.star });
const A = {
  home: () => { modal(''); go('home'); }, voiceHow: b => { voiceWarned = false; noVoice(b.dataset.l); }, stats: () => go('stats'), settings: () => { modal(''); go('settings'); },
  open: b => go('deck', { id: b.dataset.id }),
  newDeck: () => modal(`<h3>Новая колода</h3><label class="f">Название<input type="text" id="nd-name" placeholder="${CASTOR ? 'Unidad 5: viajes' : FIBER ? 'Caput III' : 'Unit 5: Travel'}" autofocus></label><label class="f">Язык слов<select id="nd-lang">${LANGS.map(([c, n]) => `<option value="${c}"${kShow() && c === SP() ? ' selected' : ''}>${n}</option>`).join('')}</select></label><label class="f">Класс (необязательно)<input type="text" id="nd-folder" list="fl" placeholder="Например, Английский B2"></label><datalist id="fl">${folders().map(f => `<option value="${esc(f)}">`).join('')}</datalist><div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Отмена</button><button class="btn pri" data-act="mkDeck">Создать</button></div><div class="preset">${hasTR() ? `<p class="sm mut">Или готовый класс</p><button class="btn" data-act="preset">Турецкий для переговоров: отели, трансфер, цены, договор, переписка (${TR_WORK.reduce((n, x) => n + x[1].length, 0)} фраз)</button>` : ''}</div>`),
  mkDeck: () => { const d = newDeck($('#nd-name').value.trim(), $('#nd-lang').value, $('#nd-folder').value.trim()); modal(''); go('deck', { id: d.id, focus: true }); },
  demo, close: () => modal(''), ovClose: (b, e) => { if (e.target === b) modal(''); },
  undo: () => { if (undoFn) undoFn(); $('#toast').innerHTML = ''; },
  study: b => { const src = srcFrom(b); if (src.t === 'deck' || src.t === 'folder' || src.t === 'loose' || src.t === 'decks') studySheet(src); else startStudy(src); },
  soSet: b => { const f = b.dataset.f, v = f === 'cont' ? b.dataset.v === 'true' : b.dataset.v; const typ = $('#so-type'), st = $('#so-star'); saveSet({ so: { ...studyOpts(), [f]: v } }); const src = { ...view.sheetSrc }; if (st) src.star = st.checked; studySheet(src); const t2 = $('#so-type'); if (t2 && typ) t2.checked = typ.checked; },
  soGo: () => { const src = { ...view.sheetSrc }, st = $('#so-star'), typ = $('#so-type'); if (st) src.star = st.checked; const s = setts(); if (typ && typ.checked && s.type === 'off') saveSet({ type: 'p' }); if (typ && !typ.checked) saveSet({ type: 'off' }); modal(''); startStudy(src, studyOpts()); },
  stopStudy: () => { view.q = []; view.stopped = true; render(); },
  today: () => startStudy({ t: 'today' }),
  learnNew: () => { const P = todayPlan(); if (!P.fresh.length) { toast('Новых слов на сегодня нет'); return; } startStudy({ t: 'ids', ids: P.fresh, title: 'Новые слова', lo: true }); },
  leech: () => go('leech'),
  install: () => installApp(),
  instHide: () => { localStorage.setItem(PRE + 'instHide', '1'); render(); },
  loadIST: async b => { b.disabled = true; try { const r = await fetch('data/istanbul-a1.json', { cache: 'no-store' }); if (!r.ok) throw new Error(); const [, nc] = importData(await r.text()); modal(''); toast('Добавлен класс İstanbul A1: ' + cards(nc)); go('folder', { f: 'İstanbul A1' }); } catch (e) { b.disabled = false; toast(navigator.onLine ? 'Не получилось загрузить, попробуйте ещё раз' : 'Нужен интернет, чтобы загрузить класс'); } },
  loadHI: async b => { b.disabled = true; try { const r = await fetch('data/hindi-1.json', { cache: 'no-store' }); if (!r.ok) throw new Error(); const [, nc] = importData(await r.text()); modal(''); toast('Добавлена колода хинди: ' + cards(nc)); go('folder', { f: 'Хинди' }); } catch (e) { b.disabled = false; toast(navigator.onLine ? 'Не получилось загрузить, попробуйте ещё раз' : 'Нужен интернет, чтобы загрузить колоду'); } },
  loadHI2: async b => { b.disabled = true; try {
    const r = await fetch('data/hindi-2.json', { cache: 'no-store' }); if (!r.ok) throw new Error(); const j = await r.json();
    const have = new Set(Object.values(S.card).filter(c => S.deck[c.deck] && S.deck[c.deck].lang === 'hi').map(c => kWKey(c.term))), all = j.cards.length;   // слова, которые уже учатся, второй раз не заводим
    j.cards = j.cards.filter(c => !have.has(kWKey(c.term))); const ds = new Set(j.cards.map(c => c.deck)); j.decks = j.decks.filter(d => ds.has(d.id));
    const [, nc] = importData(j); modal(''); toast(`Добавлено: ${cards(nc)}${nc < all ? `. Ещё ${all - nc} у вас уже есть` : ''}`); go('folder', { f: 'Мои слова хинди' });
  } catch (e) { b.disabled = false; toast(navigator.onLine ? 'Не получилось загрузить, попробуйте ещё раз' : 'Нужен интернет, чтобы загрузить класс'); } },
  loadTR: async b => { b.disabled = true; try { const r = await fetch('data/turkce-a1.json', { cache: 'no-store' }); if (!r.ok) throw new Error(); const [, nc] = importData(await r.text()); modal(''); toast('Добавлен класс Türkçe A1: ' + cards(nc)); go('folder', { f: 'Türkçe A1' }); } catch (e) { b.disabled = false; toast(navigator.onLine ? 'Не получилось загрузить, попробуйте ещё раз' : 'Нужен интернет, чтобы загрузить класс'); } },
  openF: b => { modal(''); go('folder', { f: b.dataset.f || '' }); },
  newDeckIn: b => { A.newDeck(); const f = $('#nd-folder'); if (f) f.value = b.dataset.f || ''; },
  newCardM: () => { edit = newCard(view.id); modal(editHTML(edit, true)); },
  saveNext: () => { readEdit(); if (!edit.term) { $('#e-term').focus(); return; } commitEditImg(); put('card', edit); touch(edit.deck); const deck = edit.deck; edit = newCard(deck); modal(editHTML(edit, true)); toast('Сохранено'); render(); },
  selOn: () => { view.sel = []; render(); },
  selOff: () => { view.sel = null; render(); },
  selAll: () => { view.sel = cardsOf(view.id).map(c => c.id); render(); },
  selTog: b => { const id = b.dataset.id, a = view.sel; const i = a.indexOf(id); if (i < 0) a.push(id); else a.splice(i, 1); render(); },
  selDel: b => { const ids = view.sel.slice(); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Точно удалить ${cards(ids.length)}?`; return; } const back = ids.map(i => S.card[i]).filter(Boolean); back.forEach(c => del('card', c.id)); view.sel = null; render(); toast('Удалено: ' + cards(back.length), () => { back.forEach(c => put('card', c)); render(); }); },
  folderMore: () => { const f = view.f; modal(`<h3>Класс</h3><label class="f">Название<input type="text" id="fo-name" value="${esc(f)}" autofocus></label>
    <div class="row sp"><button class="btn dang" data-act="delFolder">Удалить класс</button><div class="row"><button class="btn" data-act="close">Отмена</button><button class="btn pri" data-act="saveFolder">Сохранить</button></div></div>
    <p class="sm mut">При удалении класса удаляются все его колоды и карточки. Сразу после удаления его можно вернуть кнопкой «Вернуть».</p>`); },
  saveFolder: () => { const f = view.f, n = $('#fo-name').value.trim(); if (!n || n === f) { modal(''); return; } decks().filter(d => d.folder === f).forEach(d => put('deck', { ...d, folder: n })); modal(''); go('folder', { f: n }); },
  delFolder: b => { const f = view.f, ds = decks().filter(d => d.folder === f), cs = ds.flatMap(d => cardsOf(d.id)); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Удалить ${ds.length} ${pl(ds.length, 'колоду', 'колоды', 'колод')} и ${cards(cs.length)}?`; return; } cs.forEach(c => del('card', c.id)); ds.forEach(d => del('deck', d.id)); modal(''); go('home'); toast('Класс удалён', () => { ds.forEach(d => put('deck', d)); cs.forEach(c => put('card', c)); render(); }); },
  addMenu: () => modal(`<h3>Добавить</h3><div class="menu">
    <button data-act="newDeck"><b>Новая колода</b><span class="sm mut">пустой, слова вписываете сами</span></button>
    <button data-act="import"><b>Импорт CSV или списка</b><span class="sm mut">из Excel, Numbers, Google Таблиц, Quizlet</span></button>
    <button data-act="settings"><b>Резервная копия</b><span class="sm mut">в Настройках, раздел «Данные»</span></button>
    ${S.deck.hi01 || !hasTR() || SP() !== 'hi' ? '' : `<button data-act="loadHI"><b>Хинди: вернуть забытое</b><span class="sm mut">30 карточек деванагари: слова, формы и фразы</span></button>`}
    ${S.deck.bh01 || !hasTR() || SP() !== 'hi' ? '' : `<button data-act="loadHI2"><b>Мои слова хинди из Brainscape</b><span class="sm mut">45 колод, 1380 карточек: опечатки исправлены, у существительных указан род</span></button>`}
    ${DEMO || S.deck.ist01a || !hasTR() || SP() === 'hi' ? '' : `<button data-act="loadIST"><b>Готовый набор: учебник İstanbul A1</b><span class="sm mut">50 колод по урокам 1A–6C, 2011 карточек: слова из текстов, диалогов и тетради</span></button>`}
    ${DEMO || S.deck.bs19336738 || !hasTR() || SP() === 'hi' ? '' : `<button data-act="loadTR"><b>Готовый набор: турецкий A1</b><span class="sm mut">21 колода, 967 карточек: Hitit, İstanbul, Лингуст, Duolingo, «Еда»</span></button>`}
    ${DEMO || decks().some(d => d.folder === TR_FOLDER) || !hasTR() || SP() === 'hi' ? '' : `<button data-act="preset"><b>Турецкий для переговоров</b><span class="sm mut">готовый класс: отели, трансфер, цены, договор, переписка</span></button>`}
    <button data-act="multi"><b>Учить несколько колод сразу</b><span class="sm mut">отметить нужные и учить вместе</span></button></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Закрыть</button></div>`),
  deckMore: () => { const d = S.deck[view.id], st = stats(cardsOf(d.id)), stars = cardsOf(d.id).filter(c => c.star).length; modal(`<h3>${esc(d.name)}</h3><div class="menu">
    <button data-act="starTog" ${stars || view.starOnly ? '' : 'disabled'}><b>${view.starOnly ? 'Показывать все карточки' : `Только избранные (${stars})`}</b><span class="sm mut">учить и смотреть только отмеченные звёздочкой</span></button>
    <button data-act="swapSides"><b>Поменять слово и перевод</b><span class="sm mut">если в колоде они перепутаны местами</span></button>
    <button data-act="bulk"><b>Редактор списком</b><span class="sm mut">править много карточек сразу</span></button>
    <button data-act="import"><b>Импорт</b><span class="sm mut">добавить слова из CSV или списка</span></button>
    <button data-act="csvOut"><b>Экспорт CSV</b><span class="sm mut">таблица слов</span></button>
    </div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Закрыть</button></div>`); },
  starTog: () => { modal(''); view.starOnly = !view.starOnly; render(); },
  sknow: () => { view.typed = { ok: false, given: '' }; view.flip = true; render(); },
  sover: () => { if (view.typed) view.typed.over = true; render(); },
  mnEdit: () => { view.mnEdit = true; render(); const m = $('#mn'); if (m) m.focus(); },
  newFromPick: () => { const cur = new Set(setts()[NF()] || []); modal(nfHTML()); $$('[data-md]').forEach(x => x.checked = cur.has(x.dataset.md)); },
  nfSave: () => { saveSet({ [NF()]: $$('[data-md]:checked').map(x => x.dataset.md) }); modal(''); render(); },
  nfAll: () => { saveSet({ [NF()]: null }); modal(''); render(); },
  preset: () => { const id = presetTR(); modal(''); toast('Добавлен класс «Türkçe · работа»'); go('deck', { id }); },
  nextRound: () => startStudy(view.src, view.o),
  learn: b => startLearn(deckSrc(b)),
  learnCont: () => learnRound(),
  learnAgain: () => startLearn(view.src),
  lans: b => { const L = view, q = L.q; L.pick = +b.dataset.i; const ok = q.opts[L.pick] === q.a; learnAnswer(ok, ok ? '' : q.opts[L.pick]); },
  lnext: () => learnNext(),
  test: b => startTest(b.dataset.id ? { t: 'deck', id: b.dataset.id } : view.src),
  mqCheck: () => { const T = view, q = T.qs[T.i]; const picks = q.items.map((_, k) => ($(`[data-mi="${k}"]`) || {}).value || ''); const dir = T.dir === 'rev' ? 'p' : 'r'; q.items.forEach((it, k) => { const ok = picks[k] === it.a; testSched(it.id, dir, ok); T.res.push({ id: it.id, p: it.p, a: it.a, ok, given: picks[k] }); logDay(ok); }); T.ans = { picks }; render(); },
  flipm: b => { modal(''); startFlip({ ...deckSrc(b), star: !!view.starOnly }); },
  fyes: () => fsort(true), fno: () => fsort(false),
  fagain: () => { const F = view; F.q = F.shuf ? shuffle(F.learnIds) : F.learnIds.slice(); F.learnIds = []; F.know = []; F.round++; F.flip = false; F.rev = null; render(); },
  frestart: () => startFlip(view.src),
  fshuf: () => { const F = view; F.shuf = !F.shuf; const rest = F.q.slice(1); F.q = [F.q[0], ...(F.shuf ? shuffle(rest) : rest.sort((a, b) => ((S.card[a] || {}).created || 0) - ((S.card[b] || {}).created || 0)))]; render(); },
  bulk: () => { modal(''); go('bulk', { id: view.id, blank: 5 }); },
  bpdel: b => { const i = +b.dataset.bn, P = view.pend[i]; if (!P) return; if (P.id) { const c = S.card[P.id]; if (c) { del('card', c.id); toast('Карточка удалена', () => { put('card', c); render(); }); } } view.pend.splice(i, 1); view.blank = Math.max(1, (view.blank || 5) - 1); render(); },
  bmore: () => { view.blank = (view.blank || 5) + 5; render(); },
  bdel: b => { const c = S.card[b.dataset.id]; if (!c) return; del('card', c.id); render(); toast('Карточка удалена', () => { put('card', c); render(); }); },
  multi: () => modal(multiHTML()),
  hikb: () => { const keep = $$('#ans,#kans,.kdi,#kfree').map(i => i.value); if (ownKb()) localStorage.removeItem(PRE + 'hikb'); else localStorage.setItem(PRE + 'hikb', 'own'); render(); $$('#ans,#kans,.kdi,#kfree').forEach((i, k) => { i.value = keep[k] || ''; }); },
  accDel: () => { const i = accField(); if (!i) return; const en = i.selectionEnd ?? i.value.length, st = Math.min(i.selectionStart ?? en, en), a = st < en ? st : Math.max(0, st - 1); i.value = i.value.slice(0, a) + i.value.slice(en); i.focus({ preventScroll: true }); i.setSelectionRange(a, a); },
  acc: b => { const i = accField(); if (!i) return; const st = i.selectionStart ?? i.value.length, en = i.selectionEnd ?? st; i.value = i.value.slice(0, st) + b.dataset.ch + i.value.slice(en); i.focus({ preventScroll: true }); i.setSelectionRange(st + b.dataset.ch.length, st + b.dataset.ch.length); },
  mall: () => $$('[data-md]').forEach(x => x.checked = true),
  mgo: b => { const ids = $$('[data-md]:checked').map(x => x.dataset.md); if (!ids.length) { toast('Отметьте хотя бы одну колоду'); return; } modal(''); const src = { t: 'decks', ids }; if (b.dataset.m === 'study') { studySheet(src); return; } ({ learn: startLearn, test: startTest, flip: startFlip })[b.dataset.m](src); },
  pickCSV: () => { const f = $('#fileCSV'); f.value = ''; f.click(); },
  csvOut: () => { modal(''); const d = S.deck[view.id]; const rows = [['Слово', 'Перевод', 'Пример', 'Заметка'], ...cardsOf(d.id).map(c => [c.term, c.tr, c.ex, c.note])]; saveFile(new Blob(['\uFEFF' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv' }), (d.name.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'колода') + '.csv'); },
  testAgain: () => { const T = view; go('test', { src: T.src, stage: 'setup', n: T.n, dir: T.dir, types: T.types, down: T.down }); },
  tset: b => { view[b.dataset.f] = b.dataset.f === 'n' ? +b.dataset.v : b.dataset.v; render(); },
  tgo: () => { const t = $$('[data-tt]:checked').map(x => x.dataset.tt); view.types = t.length ? t : ['mc']; view.down = $('#tdown').checked; view.n = Math.min(view.n, srcCards(view.src).length); buildTest(); },
  tans: b => { const T = view, q = T.qs[T.i]; T.pick = q.opts ? +b.dataset.i : b.dataset.i; if (q.opts) { const ok = q.opts[T.pick] === q.a; testAnswer(ok, ok ? '' : q.opts[T.pick]); } else testAnswer((b.dataset.i === '1') === q.truth, ''); },
  skip: () => view.name === 'learn' ? learnAnswer(false, '') : testAnswer(false, ''),
  override: () => view.name === 'learn' ? learnOverride() : testOverride(),
  tnext: () => { const T = view; T.i++; T.ans = null; T.pick = null; if (T.i >= T.qs.length) T.stage = 'done'; render(); },
  studyBad: () => startStudy({ t: 'ids', ids: view.res.filter(r => !r.ok).map(r => r.id) }),
  match: b => { modal(''); startMatch(b.dataset.id); }, mtile: b => mtile(+b.dataset.i),
  flip: () => { if (!view.flip) { const a = $('#ans'); if (a && a.value.trim()) { studyCheck(a.value); return; } view.flip = true; render(); } },
  rate: b => rate(+b.dataset.r),
  say: b => { const c = S.card[b.dataset.id]; if (c) speak(fw(c), langOf(c)); },
  swapSides: () => { const id = view.id, flip = () => { cardsOf(id).forEach(c => put('card', { ...c, term: c.tr, tr: c.term, p: c.r, r: c.p, imgOn: (c.imgOn || 'tr') === 'term' ? 'tr' : 'term' })); render(); }; modal(''); flip(); toast('Слово и перевод поменяны местами', flip); },
  star: b => { const c = S.card[b.dataset.id]; if (c) { put('card', { ...c, star: !c.star }); render(); } },
  filt: b => { const k = +b.dataset.k; view.k = k < 0 || view.k === k ? null : k; render(); },
  addCard,
  pickImg: b => { fileTarget = b.dataset.for; bulkId = b.dataset.id || null; if (fileTarget === 'edit') readEdit(); const f = $('#fileImg'); f.value = ''; f.click(); },
  findImg: () => { readEdit(); findTok++; modal(findHTML(pickWord(edit.tr) || pickWord(edit.term))); runFind(); },
  findGo: () => runFind(),
  findBack: () => { findTok++; modal(editHTML(edit, !S.card[edit.id])); },
  findPick: async b => { const u = b.dataset.u; if (!okImgUrl(u)) return; b.disabled = true; try { const blob = await (await fetch(u)).blob(), im = await toImg(blob); edit.img = im.th; edit._full = im.full; modal(editHTML(edit, !S.card[edit.id])); } catch (e) { b.disabled = false; toast('Эта картинка не загрузилась. Выберите другую'); } },
  rmImg: () => { readEdit(); edit.img = ''; delete edit._full; modal(editHTML(edit, !S.card[edit.id])); },
  bober: b => bobTap(b),
  xpHelp: () => xpHelp(),
  resetCard: () => { readEdit(); Object.assign(edit, { conf: 0, due: 0, reps: 0, streak: 0, p: null, r: null }); modal(editHTML(edit, false)); toast('Карточка станет новой после сохранения'); },
  edit: b => { edit = { ...S.card[b.dataset.id] }; modal(editHTML(edit, false)); },
  saveCard: () => { readEdit(); if (!edit.term) { $('#e-term').focus(); return; } commitEditImg(); put('card', edit); modal(''); if (view.name === 'learn' && view.q && view.q.id === edit.id && !view.ans) learnQ(); render(); toast('Карточка сохранена'); },
  delCard: () => { const c = S.card[edit.id]; modal(''); if (!c) return; del('card', c.id); if (view.name === 'learn') { const L = view; L.ids = L.ids.filter(x => x !== c.id); L.round = L.round.filter(x => x !== c.id); if (!L.ids.length) { go('home'); return; } if (L.ri >= L.round.length) L.stage = 'between'; else learnQ(); } render(); toast('Карточка удалена', () => { put('card', c); render(); }); },
  deckSet: () => { const d = S.deck[view.id]; modal(`<h3>Колода</h3><label class="f">Название<input type="text" id="ds-name" value="${esc(d.name)}"></label><label class="f">Класс<input type="text" id="ds-folder" list="fl" value="${esc(d.folder || '')}" placeholder="Без класса"></label><datalist id="fl">${folders().map(f => `<option value="${esc(f)}">`).join('')}</datalist><label class="f">Язык слов, для озвучки<select id="ds-lang">${LANGS.map(([c, n]) => `<option value="${c}" ${d.lang === c ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="f">Лицевая сторона карточки<select id="ds-dir"><option value="fwd" ${d.dir === 'fwd' ? 'selected' : ''}>Слово, вспоминать перевод</option><option value="rev" ${d.dir === 'rev' ? 'selected' : ''}>Перевод, вспоминать слово</option><option value="mix" ${d.dir === 'mix' ? 'selected' : ''}>Обе стороны сразу</option></select></label><label class="f">Вторая сторона<select id="ds-both"><option value="off" ${d.both !== 'on' ? 'selected' : ''}>Не спрашивать</option><option value="on" ${d.both === 'on' ? 'selected' : ''}>Тоже спрашивать</option></select></label>
    <div class="row sp"><button class="btn dang" data-act="delDeck">Удалить колоду</button><div class="row"><button class="btn" data-act="close">Отмена</button><button class="btn pri" data-act="saveDeck">Сохранить</button></div></div><button class="link" data-act="resetDeck" style="justify-self:start">Сбросить прогресс колоды</button>`); },
  saveDeck: () => { const d = S.deck[view.id]; put('deck', { ...d, name: $('#ds-name').value.trim() || d.name, folder: $('#ds-folder').value.trim(), lang: $('#ds-lang').value, dir: $('#ds-dir').value, both: $('#ds-both').value }); modal(''); render(); },
  delDeck: b => { const n = cardsOf(view.id).length; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Точно удалить вместе с ${n} ${pl(n, 'карточкой', 'карточками', 'карточками')}?`; return; }
    const d = S.deck[view.id], cs = cardsOf(view.id); cs.forEach(c => del('card', c.id)); del('deck', d.id); modal(''); if (decks().some(x => (x.folder || '') === (d.folder || ''))) go('folder', { f: d.folder || '' }); else go('home'); toast('Колода удалена', () => { put('deck', d); cs.forEach(c => put('card', c)); render(); }); },
  resetDeck: b => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Нажмите ещё раз: все карточки станут новыми'; return; } cardsOf(view.id).forEach(c => put('card', { ...c, conf: 0, due: 0, reps: 0, streak: 0, p: null, r: null })); modal(''); render(); },
  import: () => openImport(view.name === 'deck' || view.name === 'bulk' ? view.id : null),
  doImport: () => {
    const txt = $('#im').value; if (!txt.trim()) { toast('Вставьте текст или выберите файл'); return; }
    if (txt.trim().startsWith('{')) { try { const [, nc] = importData(txt); modal(''); render(); toast('Добавлено: ' + cards(nc)); } catch (e) { toast(e.message); } return; }
    const rows = parseList(txt); if (!rows.length) { toast('Не нашёл карточек в этом тексте'); return; }
    let id = view.impDeck; if (!id || !S.deck[id]) { const d = newDeck(($('#im-name') || {}).value ? $('#im-name').value.trim() : 'Импорт ' + new Date().toLocaleDateString('ru-RU'), ($('#im-lang') || {}).value || 'en', (($('#im-folder') || {}).value || '').trim()); id = d.id; }
    rows.forEach((r, i) => put('card', newCard(id, { ...r, created: now() + i }))); touch(id);
    modal(''); toast('Добавлено: ' + cards(rows.length)); if (view.name === 'bulk' && view.id === id) render(); else go('deck', { id });
  },
  doImpJSON: () => { try { const [nd, nc] = importData($('#imp').value); $('#imp').value = ''; toast(`Добавлено колод: ${nd}, карточек: ${nc}`); go('home'); } catch (e) { toast(e.message); } },
  pickBackup: () => { const f = $('#fileJSON'); f.value = ''; f.click(); },
  backup: () => backup(),
  syncNow: () => sync(),
  signOut: async b => { b.disabled = true; if (!(await signOut(b.dataset.sure === '1'))) { b.disabled = false; b.dataset.sure = '1'; b.textContent = 'Выйти и потерять неотправленное'; toast('Не всё отправлено в аккаунт. Проверьте интернет'); return; } go('home'); toast('Вы вышли. Ваши карточки сохранены в аккаунте'); },
  wipe: async b => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Нажмите ещё раз, чтобы стереть без возврата'; return; } await wipeLocal(); go('home'); toast('Данные на этом устройстве стёрты'); },
  signUp: () => auth(true),
  forgot: async b => {
    const em = $('#au-email').value.trim(), msg = $('#au-msg');
    if (!em) { msg.textContent = 'Впишите почту, на которую придёт ссылка'; $('#au-email').focus(); return; }
    b.disabled = true; msg.textContent = 'Отправляю…';
    try { await call('/auth/v1/recover?redirect_to=' + encodeURIComponent(location.origin + location.pathname), { method: 'POST', body: JSON.stringify({ email: em }) }, false); msg.textContent = 'Если такой аккаунт есть, письмо со ссылкой отправлено. Откройте ссылку на этом же устройстве.'; }
    catch (e) { msg.textContent = e.message === 'network' ? 'Нет сети. Попробуйте ещё раз' : /rate|seconds/i.test(e.message) ? 'Письмо уже отправляли, подождите минуту' : 'Не получилось отправить письмо'; }
    b.disabled = false;
  },
};
// ссылка из письма «забыли пароль» приходит с токеном в адресе: просим новый пароль
let recTok = '';
function recoveryModal() {
  modal(`<h3>Новый пароль</h3><form id="rpf"><label class="f">Новый пароль, не короче 6 символов<input type="password" id="rp-pass" autocomplete="new-password" minlength="6" required autofocus></label><button class="btn pri">Сохранить пароль</button><p class="sm" id="rp-msg" role="status"></p></form>`);
}
async function setNewPassword() {
  const pw = $('#rp-pass').value, msg = $('#rp-msg');
  if (pw.length < 6) { msg.textContent = 'Пароль не короче 6 символов'; return; }
  msg.textContent = 'Сохраняю…';
  try { const u = await call('/auth/v1/user', { method: 'PUT', headers: { Authorization: 'Bearer ' + recTok }, body: JSON.stringify({ password: pw }) }, false); recTok = ''; if (u && u.email) { lastEmail = u.email; kvSet('lastEmail', u.email); } modal(''); render(); toast('Пароль изменён. Войдите с новым паролем'); }
  catch (e) { msg.textContent = e.message === 'network' ? 'Нет сети. Попробуйте ещё раз' : /same|different/i.test(e.message) ? 'Новый пароль должен отличаться от старого' : /expired|invalid|jwt/i.test(e.message) || e.status === 401 || e.status === 403 ? 'Ссылка устарела. Запросите новую через «Забыли пароль?»' : e.message; }
}
async function auth(up) {
  const em = $('#au-email').value.trim(), pw = $('#au-pass').value, msg = $('#au-msg');
  if (!em || pw.length < 6) { msg.textContent = 'Укажите почту и пароль не короче 6 символов'; return; }
  msg.textContent = up ? 'Создаю аккаунт…' : 'Вхожу и загружаю карточки…';
  try { const r = await signIn(em, pw, up); if (r === 'confirm') { msg.textContent = 'Аккаунт создан. Подтвердите почту по ссылке из письма, затем войдите здесь.'; return; } toast('Вы вошли'); go('home'); }
  catch (e) { msg.textContent = e.message === 'other-account' ? 'Здесь есть неотправленные карточки другого аккаунта. Сначала войдите в него' : /invalid login/i.test(e.message) ? 'Неверная почта или пароль' : /already registered/i.test(e.message) ? 'Такой аккаунт уже есть, нажмите «Войти»' : /not confirmed/i.test(e.message) ? 'Сначала подтвердите почту по ссылке из письма' : !navigator.onLine ? 'Нет сети' : e.message; }
}

/* ---------- грамматика: уроки курса турецкого (de-fa.ru, по учебнику Hitit) ----------
   Тексты уроков лежат зашифрованными (data/g/*.bin): курс чужой, в открытом репозитории его не публикуем.
   Ключ вводится один раз кодом доступа и хранится в настройках аккаунта (set.main.gk), поэтому на других устройствах открывается сам. */
const GDIRS = CASTOR ? ['ges'] : ['g'], GCACHE = 'ld-gram';   // у каждого курса своя папка и свой код: турецкий — g, испанский — ges
const gDir = () => 'data/' + GDIRS[0] + '/';
const GL = () => (GR.idx && GR.idx.lang) || (CASTOR ? 'es' : 'tr');   // язык курса: проверка ответов, озвучка, подписи
const GR = { idx: null, key: null, pages: {}, busy: null, err: '', pre: false };
const b64e = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const gOn = () => !!setts().gk && GDIRS.includes(setts().gd || 'g');
const gShow = () => true;
async function gKeyOf(raw) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); }
async function gOpen(buf, key) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  const st = new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(st).text());
}
// файл курса: сначала свой кэш (имя файла меняется вместе с содержимым), потом сеть.
// index.bin — исключение: имя постоянное, поэтому сначала сеть, а кэш только без интернета
async function gBuf(name, dir) {
  const url = new URL((dir || gDir()) + name, location.href).href, fresh = name === 'index.bin';
  let c = null, hit = null; try { c = await caches.open(GCACHE); hit = await c.match(url); } catch (e) {}
  if (hit && !fresh) return hit.arrayBuffer();
  try {
    const r = await fetch(url, { cache: 'no-cache', signal: hit && AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined }); if (!r.ok) throw new Error('net');
    const b = await r.arrayBuffer(); if (c) c.put(url, new Response(b.slice(0))).catch(() => {});
    return b;
  } catch (e) { if (hit) return hit.arrayBuffer(); throw new Error('net'); }
}
async function gIndex() {
  if (GR.idx) return GR.idx;
  if (!GR.key) GR.key = await gKeyOf(b64d(setts().gk));
  GR.idx = await gOpen(await gBuf('index.bin'), GR.key);
  setTimeout(gPrefetch, 3000);
  return GR.idx;
}
async function gPage(id) {
  if (GR.pages[id]) return GR.pages[id];
  const it = gItem(id); if (!it) throw new Error('no');
  return (GR.pages[id] = await gOpen(await gBuf(it.f), GR.key));
}
// один раз скачиваем весь курс, чтобы он открывался без интернета
async function gPrefetch() {
  if (GR.pre || !GR.idx || !navigator.onLine) return; GR.pre = true;
  try {
    const u2 = n => new URL(gDir() + n, location.href).href;
    const c = await caches.open(GCACHE), want = new Set(['index.bin', ...gAll().map(x => x.f)].map(u2));
    for (const k of await c.keys()) if (!want.has(k.url)) await c.delete(k);
    // курсы со страницами книг большие: они скачиваются по урокам, когда урок открывают
    const eager = ['index.bin', ...GR.idx.courses.filter(x => !x.lazy).flatMap(x => x.items.map(i => i.f))].map(u2);
    for (const u of eager) { if (await c.match(u)) continue; try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch (e) { break; } }
  } catch (e) {}
}
const gT = t => String(t || '').replace(/(^|[\s(/])-(?=[^\s\d])/g, '$1\u2011');   // «-yor» не разрывается после дефиса
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>';
const gAll = () => GR.idx ? GR.idx.courses.flatMap(c => c.items) : [];
const gItem = id => gAll().find(x => x.id === id);
const gCourse = id => GR.idx ? GR.idx.courses.find(c => c.items.some(x => x.id === id)) : null;
const gNum = it => !it || !it.n ? '' : /^§/.test(it.n) ? it.n : 'Урок ' + it.n;    // «Урок 1A», а у Штанова просто «§ 5»
const gFolder = id => { const c = gCourse(id); return c && /^(c1|c2|ref)$/.test(c.id) ? 'Грамматика Hitit' : c && /^e/.test(c.id) ? 'Курс испанского' : c && /^k/.test(c.id) ? 'Курс турецкого' : 'Грамматика ' + (c ? c.name.replace(/\..*$/, '') : ''); };
const GOPEN = PRE + 'lb-gopen';
document.addEventListener('toggle', e => {   // какие курсы раскрыты в списке — помним на этом устройстве
  const d = e.target; if (!d.classList || !d.classList.contains('gcourse')) return;
  const op = gOpenSet(); d.open ? op.add(d.dataset.c) : op.delete(d.dataset.c);
  try { localStorage.setItem(GOPEN, JSON.stringify([...op])); } catch (er) {}
}, true);
const gOpenSet = () => { const d = [GR.idx && GR.idx.courses[0] ? GR.idx.courses[0].id : 'ka1']; try { return new Set(JSON.parse(localStorage.getItem(GOPEN) || 'null') || d); } catch (e) { return new Set(d); } };
const gEx = id => (GR.idx && GR.idx.ex && GR.idx.ex[id]) || [];
const gRec = id => S.gram[id] || { id };
async function gUnlock(code) {
  const enc = new TextEncoder(), base = await crypto.subtle.importKey('raw', enc.encode(code.trim().toLowerCase().replace(/\s+/g, '')), 'PBKDF2', false, ['deriveBits']);
  const raw = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('lingvobobrik-gram-1'), iterations: 150000 }, base, 256);
  const key = await gKeyOf(raw); let idx = null, gd = '';
  for (const d of GDIRS) { try { idx = await gOpen(await gBuf('index.bin', 'data/' + d + '/'), key); gd = d; break; } catch (e) { if (e.message === 'net') throw e; } }   // код подходит только к своему курсу
  if (!idx) throw new Error('code');
  GR.key = key; GR.idx = idx; saveSet({ gk: b64e(raw), gd }); setTimeout(gPrefetch, 1000);
}
// загрузка нужного перед показом экрана: показываем «загружаю», потом перерисовываем
function gNeed(fn) {
  if (GR.busy) return false;
  GR.busy = (async () => { try { GR.err = ''; await fn(); } catch (e) { console.warn(e); GR.err = e.message === 'net' || !navigator.onLine ? 'Нет интернета, а этот урок ещё не скачан на устройство' : 'Не получилось открыть курс'; } GR.busy = null; if (['gram', 'lesson', 'gex'].includes(view.name)) render(); })();
  return false;
}
const gWait = (back) => `<section class="band"><div class="wrap gwrap">${back || ''}${GR.err ? `<p class="fb no">${esc(GR.err)}</p><button class="btn" data-act="gRetry">Попробовать ещё раз</button>` : '<p class="mut">Открываю курс…</p>'}</div></section>`;

/* общий экран раздела */
function vGram() {
  if (!gOn()) { if (!GR.err) gNeed(() => gUnlock(CFG.gcode || '')); return gWait('<h2>Грамматика</h2>'); }
  if (!gOn()) return `<section class="band"><div class="wrap gwrap"><h2>Грамматика</h2><div class="panel glock"><p>Уроки грамматики по учебникам: правила с примерами и упражнения с проверкой.</p><p class="sm mut">Курс личный, поэтому открывается по коду доступа. Код нужно ввести один раз: потом курс откроется на всех ваших устройствах.</p>
    <form id="gkf" class="row"><input type="text" id="gk" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Код доступа" style="flex:1 1 200px"><button class="btn pri">Открыть</button></form><p class="sm" id="gk-msg" role="status"></p></div></div></section>`;
  if (!GR.idx) { if (!GR.err) gNeed(gIndex); return gWait('<h2>Грамматика</h2>'); }
  const due = gDue(), next = gNext();
  const row = it => { const r = gRec(it.id), n = gEx(it.id).length, st = r.best != null ? `<b class="${r.best >= 80 ? 'ok' : 'mid'}">${r.best}%</b>` : r.read ? '<span class="gread">прочитан</span>' : ''; return `<button class="lrow${r.read || r.best != null ? ' done' : ''}" data-act="lesson" data-id="${esc(it.id)}"><span class="ln">${it.n ? esc(it.n) : BOOK}</span><span class="lt"><b>${esc(gT(it.t))}</b>${it.s ? `<span class="sm mut">${esc(it.s)}</span>` : ''}</span><span class="ls">${st}${n && r.best == null ? `<span class="sm mut">${n} упр.</span>` : ''}</span></button>`; };
  return `<section class="band"><div class="wrap gwrap">
  <div class="ghead"><h2>Грамматика</h2>${beaver('think', 'gbob')}</div>
  <div class="gact">${next ? `<button class="gbig" data-act="lesson" data-id="${esc(next.id)}"><span class="sm">${gRec(next.id).read ? 'Продолжить' : 'Следующий урок'}</span><b>${esc(gNum(next))}. ${esc(gT(next.t))}</b></button>` : ''}
  ${due.length ? `<button class="gbig err" data-act="gReview"><span class="sm">Повторить ошибки</span><b>${due.length} ${pl(due.length, 'задание', 'задания', 'заданий')} ждут</b></button>` : ''}</div>
  ${(() => { const op = gOpenSet(); return GR.idx.courses.map(c => { const done = c.items.filter(it => { const r = gRec(it.id); return r.read || r.best != null; }).length;
    return `<details class="gcourse" data-c="${esc(c.id)}"${op.has(c.id) ? ' open' : ''}><summary><span class="gct"><b>${esc(c.name)}</b>${c.note ? `<span class="sm mut">${esc(c.note)}</span>` : ''}</span><span class="sm mut">${done ? `${done} из ${c.items.length}` : c.items.length + ' ' + pl(c.items.length, 'урок', 'урока', 'уроков')}</span></summary><div class="llist">${c.items.map(row).join('')}</div></details>`; }).join(''); })()}
  ${GR.idx.src ? `<p class="sm mut gsrc">${esc(GR.idx.src)}</p>` : CASTOR ? '' : `<p class="sm mut gsrc">Курс A1–B1 составлен по материалам: «İstanbul. Yabancılar için Türkçe A1» (учебник и рабочая тетрадь), курс de-fa.ru по учебнику Hitit, А. В. Штанов «Турецкий язык. Базовый курс» (МГИМО). В конце списка уроки de-fa целиком, для справки.</p>`}</div></section>`;
}
function gNext() { return gAll().find(it => { const r = gRec(it.id); return !(r.best != null && r.best >= 70) && !(r.read && !gEx(it.id).length); }) || null; }

/* урок */
function vLesson() {
  const it = gItem(view.id), back = '<button class="back" data-act="gram">← Грамматика</button>';
  if (!gOn()) return vGram();
  if (!GR.idx || !it) { if (!GR.idx && !GR.err) gNeed(gIndex); else if (GR.idx && !it) return `<section class="band"><div class="wrap gwrap">${back}<p>Урок не найден</p></div></section>`; return gWait(back); }
  const P = GR.pages[it.id];
  if (!P) { if (!GR.err) gNeed(() => gPage(it.id)); return gWait(back); }
  const r = gRec(it.id), ex = gEx(it.id), words = gWords(P);
  const html = gHTML(P.html, P);
  post = () => { if (view.sec) { const h = document.getElementById(view.sec); view.sec = null; if (h) h.scrollIntoView(); } };
  const idx = gAll().indexOf(it), prev = gAll()[idx - 1], nxt = gAll()[idx + 1];
  const gs = gGroups(it.id), bg = r.bg || {};
  const exBtns = gs.length > 1 ? gs.map(([g, name]) => `<button class="btn ${bg[g] == null ? 'pri' : ''}" data-act="gex" data-id="${esc(it.id)}" data-g="${g}">${name}${bg[g] != null ? ` ${bg[g]}%` : ` (${gQs(it.id, g).length})`}</button>`).join('')
    : ex.length ? `<button class="btn pri" data-act="gex" data-id="${esc(it.id)}">Упражнения${r.best != null ? ` ${r.best}%` : ` (${ex.length})`}</button>` : '';
  const tools = `<div class="ltools">${exBtns}${words.length ? `<button class="btn" data-act="gWords">Слова урока в карточки (${words.length})</button>` : ''}</div>`;
  return `<section class="band"><div class="wrap gwrap lesson">${back}
  <h2>${it.n ? `${esc(gNum(it))}. ` : ''}${esc(gT(it.t))}</h2>
  ${P.toc && P.toc.length > 1 ? `<nav class="ltoc">${P.toc.map((t, i) => `<button data-act="gSec" data-s="s${i + 1}">${esc(t.replace(/^\d+\s*\.\s*/, '').replace(/:$/, ''))}</button>`).join('')}${ex.length ? '<button class="pri" data-act="gSec" data-s="lend">Упражнения</button>' : ''}</nav>` : tools}
  <article class="ltext" lang="ru">${html}</article>
  <div class="lend" id="lend">${P.toc && P.toc.length > 1 && gs.length > 1 ? `<h3 class="lexh">Упражнения</h3><p class="sm mut">Сначала грамматика, потом слова, лексика, диалоги и&nbsp;чтение. Ошибки вернутся на повтор.</p>` : ''}${ex.length ? (() => { const nx = gs.length > 1 ? (gs.find(([g]) => bg[g] == null) || gs[0]) : null; return `<button class="btn pri big-go" data-act="gex" data-id="${esc(it.id)}"${nx ? ` data-g="${nx[0]}"` : ''}>${nx ? (bg[nx[0]] == null ? 'Упражнения: ' + nx[1].toLowerCase() : 'Ещё раз упражнения') : r.best != null ? 'Ещё раз упражнения' : 'К упражнениям'}</button>`; })() : `<button class="btn ${r.read ? '' : 'pri'}" data-act="gRead">${r.read ? 'Урок прочитан ✓' : 'Отметить урок прочитанным'}</button>`}${P.toc && P.toc.length > 1 ? tools.replace(/btn pri/g, 'btn') : ''}
  <div class="row sp">${prev ? `<button class="link" data-act="lesson" data-id="${esc(prev.id)}">← ${prev.n ? esc(gNum(prev)) : esc(gT(prev.t))}</button>` : '<span></span>'}${nxt ? `<button class="link" data-act="lesson" data-id="${esc(nxt.id)}">${nxt.n ? esc(gNum(nxt)) : esc(gT(nxt.t))} →</button>` : ''}</div></div></div></section>`;
}
function gHTML(h, P) {
  return h.replace(/<h4>([^<]+)<\/h4>(?=<p><b>\1<\/b>)/g, '').replace(/<img data-src="([^"]*)"([^>]*)>/g, (m, s, rest) => { const d = P.img && P.img[s.replace(/&amp;/g, '&')]; return d ? `<img src="${d}"${rest} loading="lazy">` : ''; })
    .replace(/<button class="aud" data-aud="([^"]*)">([\s\S]*?)<\/button>/g, (m, s, l) => P.aud && P.aud[s.replace(/&amp;/g, '&')] ? `<button class="aud" data-act="gAud" data-aud="${s}">${SPK}<span>${l}</span></button>` : `<span>${l}</span>`)
    .replace(/<a data-lesson="([^"]*)">/g, (m, id) => gItem(id) ? `<a href="#" data-act="lesson" data-id="${id}">` : '<a>');
}
// пары «турецкое слово – перевод» из урока
function gWords(P) {
  if (P._w) return P._w;
  const out = [], seen = new Set(), d = document.createElement('div');
  d.innerHTML = P.html.replace(/<img[^>]*>/g, '').replace(/<details[\s\S]*?<\/details>/g, '');
  d.querySelectorAll('p,li,td').forEach(p => {
    const lines = []; let cur = ''; p.childNodes.forEach(n => { if (n.nodeName === 'BR') { lines.push(cur); cur = ''; } else cur += n.textContent; }); lines.push(cur);
    lines.forEach(t => {
      t = t.replace(/\s+/g, ' ').trim(); const m = t.match(/^([\p{Script=Latin}'’ ()\-]{2,40}?)\s+[–—-]\s+([^\p{Script=Latin}]{2,60})$/u);
      if (!m || !/[а-яё]/i.test(m[2]) || /[а-яё]/i.test(m[1])) return;
      const term = m[1].replace(/\s+/g, ' ').trim(), tr = m[2].replace(/[.;]$/, '').trim(), k = term.toLocaleLowerCase(GL());
      if (term.split(' ').length > 4 || seen.has(k)) return; seen.add(k); out.push([term, tr]);
    });
  });
  return (P._w = out);
}
function gWordsModal() {
  const it = gItem(view.id), P = GR.pages[it.id], ws = gWords(P);
  const have = new Set(Object.values(S.card).filter(c => langOf(c) === GL()).flatMap(c => [c.term, c.tr]).map(x => norm(fw({ term: x }), GL())));
  modal(`<h3>Слова урока ${esc(it.n || '')}</h3><p class="sm mut">Отмеченные слова попадут в колоду «${esc(it.n ? 'Урок ' + it.n : it.t)}» класса «${esc(gFolder(it.id))}». Слова, которые у вас уже есть, не отмечены.</p>
  <div class="gwl">${ws.map(([t, r], i) => `<label class="chk"><input type="checkbox" data-gw="${i}" ${have.has(norm(t, GL())) ? '' : 'checked'}><span><b>${esc(t)}</b> — ${esc(r)}</span></label>`).join('')}</div>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="close">Отмена</button><button class="btn pri" data-act="gWordsAdd">Добавить</button></div>`);
}

/* упражнения */
// подходы урока: грамматика, слова, лексика, диалоги, чтение — по 10–20 заданий вместо одного длинного списка
const GNAME = { gr: 'Грамматика', dy: 'По учебнику', bk: 'Учебник', wb: 'Рабочая тетрадь', w: 'Слова', l: 'Лексика', d: 'Диалоги', p: 'Ситуации', r: 'Чтение' };
const gGrp = q => q.g || 'gr';
// длинные подходы в сборке уже разрезаны на части: gr, gr2, gr3…; порядок: грамматика, слова, ситуации
const gGroups = id => { const ks = [...new Set(gEx(id).map(gGrp))], base = k => k.replace(/\d+$/, ''), num = k => +(k.match(/\d+$/) || [1])[0];
  return ks.sort((a, b) => Object.keys(GNAME).indexOf(base(a)) - Object.keys(GNAME).indexOf(base(b)) || num(a) - num(b))
    .map(k => [k, (GNAME[base(k)] || 'Упражнения') + (ks.includes(base(k) + '2') ? ' ' + num(k) : '')]); };
function gQs(id, g) {
  if (id === 'review') return gDue().map(([lid, qi]) => ({ ...gEx(lid)[qi], lid, qi }));
  return gEx(id).map((q, qi) => ({ ...q, lid: id, qi })).filter(q => !g || gGrp(q) === g);
}
async function gStart(id, g) {
  const lids = [...new Set(gQs(id, g).filter(q => q.im).map(q => q.lid))];
  try { await Promise.all(lids.map(gPage)); } catch (e) { toast(navigator.onLine ? 'Картинки к заданиям не открылись' : 'Нужен интернет, чтобы открыть картинки'); }
  const qs = gQs(id, g).map(q => gPrep(q));
  if (!qs.length) { toast('Заданий нет'); return; }
  go('gex', { id, grp: g || '', qs: id === 'review' || /^[wl]\d*$/.test(g || '') ? shuffle(qs) : qs, i: 0, ans: null, res: [], picked: [] });
}
const gPrep = q => q.t === 'order' ? { ...q, pool: gTiles(q) } : q.t === 'seq' ? { ...q, pool: shuffle(q.o.map((w, k) => ({ w, k }))) } : q.t === 'pick' ? { ...q, opts: shuffle(q.o) } : q;
// диалог целиком: все пропуски на одном экране, {0}, {1}… — их номера
function gDlg(q, A) {
  const lines = q.txt.split('\n').map(line => {
    const who = line.match(/^([^:{}]{1,20}):\s*/), rest = who ? line.slice(who[0].length) : line;
    const body = esc(rest).replace(/\{(\d+)\}/g, (_, k) => {
      const size = Math.max(...q.a[k].map(x => x.length)), w = size > 18 ? 'l' : size > 8 ? 'm' : 's';
      if (!A) return `<input type="text" class="dgi ${w}" data-k="${k}" placeholder="${esc((q.ph || [])[k] || '')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="${GL()}" aria-label="Пропуск ${+k + 1}">`;
      const r = (A.parts || [])[k] || { ok: false, v: '' };
      return r.ok ? `<span class="dga ok">${esc(r.v || q.a[k][0])}</span>` : `${r.v ? `<s class="dga no">${esc(r.v)}</s> ` : ''}<span class="dga fix">${esc(q.a[k][0])}</span>`;
    });
    const glued = body.replace(/(<input [^>]*>)\s*([.,?!…]+)/g, '<span class="nw">$1$2</span>');
    return who ? `<p><b>${esc(who[1])}:</b> ${glued}</p>` : /\{\d/.test(rest) || /[.?!…:]/.test(rest) ? `<p>${glued}</p>` : `<h4>${body}</h4>`;
  }).join('');
  return `<div class="dlg-ex" lang="${GL()}">${lines}</div>`;
}
const gTok = s => String(s).trim().split(/\s+/);
function gTiles(q) { const a = gTok(Array.isArray(q.a) ? q.a[0] : q.a); return shuffle([...a, ...(q.x || [])].map((w, k) => ({ w, k }))); }
const gN = s => String(s || '').toLocaleLowerCase(GL()).replace(/̇/g, '').replace(/[’`]/g, "'").replace(/[.!?¡¿;:"«»…,]/g, ' ').replace(/\s+/g, ' ').trim();
const gFlat = s => gN(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
// грамматика строгая: ı/i, ü/u, ö/o — это и есть гармония гласных, поэтому «почти» не засчитываем
function gGrade(v, ans) {
  const A2 = (Array.isArray(ans) ? ans : [ans]), x = gN(v);
  if (!x) return { ok: false };
  if (A2.some(a => gN(a) === x)) return { ok: true };
  if (A2.some(a => gFlat(a) === gFlat(v))) return { ok: false, note: (GL() === 'es' ? 'Почти: проверьте ударения (á, é, í, ó, ú) и ñ' : 'Почти: проверьте буквы с точками и хвостиками (ı/i, ü/u, ö/o, ş, ç, ğ)') };
  const long = A2.find(a => gN(a).length >= 14 && lev(gFlat(a), gFlat(v)) <= 1);
  if (long) return { ok: true, note: 'Опечатка, засчитано. Правильно: ' + long };
  return { ok: false };
}
const gAns0 = q => q.t === 'dlg' ? q.a.map(x => x[0]).join(' · ').replace(/ · /g, '; ') : Array.isArray(q.a) ? q.a[0] : q.t === 'pick' ? q.o[q.a || 0] : q.a;
function vGEx() {
  const E = view;
  if (!gOn()) return vGram();
  if (!GR.idx) { if (!GR.err) gNeed(gIndex); return gWait(); }
  if (!E.qs) { view = { name: 'lesson', id: E.id }; return vLesson(); }
  const it = gItem(E.id), title = E.id === 'review' ? 'Повтор ошибок' : it ? (gNum(it) || gT(it.t)) : '';
  const back = `<button class="link" ${E.id === 'review' ? 'data-act="gram"' : `data-act="lesson" data-id="${esc(E.id)}"`}>← ${esc(title)}</button>`;
  if (E.i >= E.qs.length) {
    const ok = E.res.filter(r => r.ok).length, bad = E.res.filter(r => !r.ok), pc = Math.round(ok / E.res.length * 100);
    return `<section class="band"><div class="study">${back}<h2>${pc >= 90 ? 'Отлично!' : pc >= 70 ? 'Хорошо' : 'Есть над чем поработать'}</h2>
    <div class="row" style="gap:24px;align-items:flex-end"><div class="big-res">${pc}%</div><p class="mut">${ok} из ${E.res.length} верно${bad.length ? '. Ошибки вернутся на повтор завтра' : ''}</p></div>
    ${bad.length ? `<div><h3>Ошибки</h3><div class="mist">${bad.map(r => `<div><b>${esc(r.q)}</b><span>${esc(r.a)}${r.given ? `<br><span class="sm mut">ваш ответ: ${esc(r.given)}</span>` : ''}</span></div>`).join('')}</div></div>` : ''}
    <div class="row">${bad.length ? `<button class="btn pri" data-act="gBad">Сразу ещё раз ошибки</button>` : ''}${(() => { if (!E.grp) return ''; const bg = gRec(E.id).bg || {}, nx = gGroups(E.id).find(([g]) => g !== E.grp && bg[g] == null); return nx ? `<button class="btn pri" data-act="gex" data-id="${esc(E.id)}" data-g="${nx[0]}">Дальше: ${nx[1].toLowerCase()}</button>` : ''; })()}${E.id !== 'review' ? `<button class="btn" data-act="lesson" data-id="${esc(E.id)}">К уроку</button>` : ''}<button class="btn" data-act="gram">Все уроки</button></div></div></section>`;
  }
  const q = E.qs[E.i], A = E.ans;
  const prog = `<div class="prog"><span>${E.i + 1} / ${E.qs.length}</span><div class="bar"><span style="width:${E.i / E.qs.length * 100}%;background:var(--co)"></span></div></div>`;
  const ask = gAsk(q);
  let body = '';
  if (q.t === 'pick') body = `<div class="opts ${q.opts.every(o => String(o).length <= 3) ? 'gnum' : 'g1'}">${q.opts.map((o, k) => { const cls = A ? (o === q.o[q.a || 0] ? ' ok' : k === E.pick ? ' no' : '') : ''; return `<button class="opt${cls}" data-act="gPick" data-i="${k}" ${A ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}</div>`;
  else if (q.t === 'dlg') body = A ? gDlg(q, A) : `<form id="gfd" class="wf">${gDlg(q)}${accKeys(GL())}<div class="row"><button class="btn pri">Проверить</button><button type="button" class="btn" data-act="gGive">Не знаю</button></div></form>`;
  else if (q.t === 'seq') {
    const right = q.a.split('\n');
    body = `<div class="gseq" lang="${GL()}">${q.pool.map((t, n) => `<div class="sq${A ? (t.w === right[n] ? ' ok' : ' no') : ''}" data-k="${t.k}"><span class="sqn">${n + 1}</span><span class="sqt">${esc(t.w)}</span>${A ? '' : '<button type="button" class="sqh" aria-label="Передвинуть реплику: потяните или нажимайте стрелки вверх и вниз">≡</button>'}</div>`).join('')}</div>
    ${A ? '' : '<p class="sm mut">Перетащите реплики в нужном порядке: пальцем за значок ≡, мышью за любое место.</p><div class="row"><button class="btn pri" data-act="gOrder">Проверить</button><button class="btn" data-act="gGive">Не знаю</button></div>'}`;
  }
  else if (q.t === 'order') {
    const used = new Set(E.picked);
    body = `<div class="gline${A ? (A.ok ? ' ok' : ' no') : ''}">${E.picked.length ? E.picked.map(k => `<button class="tile" data-act="gUntile" data-k="${k}" ${A ? 'disabled' : ''}>${esc(q.pool[k].w)}</button>`).join('') : '<span class="sm mut">Нажимайте на слова по порядку</span>'}</div>
    <div class="gpool">${q.pool.map((t, k) => `<button class="tile${used.has(k) ? ' gone' : ''}" data-act="gTile" data-k="${k}" ${A || used.has(k) ? 'disabled' : ''}>${esc(t.w)}</button>`).join('')}</div>
    ${A ? '' : `<div class="row"><button class="btn pri" data-act="gOrder" ${E.picked.length ? '' : 'disabled'}>Проверить</button><button class="btn" data-act="gGive">Не знаю</button></div>`}`;
  } else {
    body = A ? `<div class="gans ${A.ok ? 'ok' : 'no'}">${esc(A.given || '—')}</div>` : `<form id="gf" class="wf"><input type="text" id="gans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="${GL()}" placeholder="${q.t === 'tr' ? (GL() === 'es' ? 'Перевод на испанский' : 'Перевод на турецкий') : 'Ответ'}">${accKeys(GL())}<div class="row"><button class="btn pri">Проверить</button><button type="button" class="btn" data-act="gGive">Не знаю</button></div></form>`;
  }
  const fb = A ? `<div class="fb ${A.ok ? 'ok' : 'no'}">${A.ok ? (A.note ? esc(A.note) : hi()[1 + (E.i % 3)] || 'Верно!') : `${q.t === 'dlg' ? 'Правильные ответы — в тексте' : q.t === 'seq' ? `Правильный порядок:<br><b>${esc(q.a).replace(/\n/g, '<br>')}</b>` : q.self ? `Образец ответа: <b>${esc(gAns0(q))}</b><br><span class="sm">Если у вас то же по смыслу, нажмите «Я ответила верно».</span>` : `Правильно: <b>${esc(gAns0(q))}</b>`}${A.note ? `<br><span class="sm">${esc(A.note)}</span>` : ''}`}${q.e ? `<br><span class="sm">${esc(q.e)}</span>` : ''}</div>
    <div class="row"><button class="btn pri" id="gnext" data-act="gNext">${E.i + 1 < E.qs.length ? 'Дальше' : 'Результат'}</button>${canSpeak && !/[а-яё]/i.test(String(gAns0(q))) && !/^\d+$/.test(String(gAns0(q))) ? `<button class="btn" data-act="gSay">${SPK} Послушать</button>` : ''}${!A.ok && q.t !== 'pick' ? '<button class="link sm" data-act="gMine">Я ответила верно</button>' : ''}</div>` : '';
  post = () => { const i = $('#gans') || $('.dgi'); if (i) i.focus({ preventScroll: true }); else { const n = $('#gnext'); if (n) n.focus(); } };
  const side = gSide(q);
  return `<section class="band"><div class="study gex${side ? ' gwide' : ''}">${back}${prog}${side ? `<div class="gsplit">${side}<div class="gmain"><div class="panel gq">${ask}${body}</div>${fb}</div></div>` : `<div class="panel gq">${ask}${body}</div>${fb}`}</div></section>`;
}
// «ev___»: можно вписать только окончание — приклеим его к началу слова
const gStem = q => { const m = String(q.q || '').match(/([A-Za-zÇĞİÖŞÜçğıöşüâáéíóúñü']+)_{2,}/); return m ? m[1] : ''; };
function gAsk(q) {
  const t = { pick: 'Выберите правильный вариант', type: gStem(q) ? 'Впишите окончание или всё слово' : 'Впишите форму', order: 'Соберите предложение', tr: GL() === 'es' ? 'Переведите на испанский' : 'Переведите на турецкий' }[q.t] || '';
  const blank = s => esc(s).replace(/_{2,}/g, '<span class="gbl">___</span>');
  // условие: по-русски, под ним оригинал из книги; текст к заданию (чтение, запись) раскрывается кнопкой и остаётся открытым до конца подхода
  const head = q.hr ? `<p class="sm mut">${esc(q.hr)}<br><span lang="${GL()}">${esc(String(q.h).replace(/^\d+\.\s*/, ''))}</span></p>` : `<p class="sm mut">${esc(q.h || t)}</p>`;
  if (q.listen && canSpeak) return `${head}<div class="row"><button type="button" class="btn sm" data-act="gListen">${SPK} Послушать запись</button></div>`;
  return `${head}${q.ctx ? `<p class="gsrc" lang="${GL()}">${esc(q.ctx)}</p>` : ''}${q.s ? `<p class="gsrc" lang="${GL()}">${esc(q.s)}</p>` : ''}${q.q ? `<p class="gqq" lang="${GL()}">${blank(q.q)}</p>` : ''}${q.self ? '<p class="sm mut">Ответьте своими словами, после проверки сверьте с образцом.</p>' : ''}${q.ru ? `<p class="gru">${esc(q.ru)}</p>` : ''}`;
}
// картинка или текст к заданию: на широком экране слева от задания, на телефоне сверху; всё видно одновременно
function gSide(q) {
  const P = GR.pages[q.lid], src = q.im && P && P.img && P.img[q.im];
  if (src) return `<div class="gside gpic"><button type="button" class="gimg" data-act="gZoom" aria-label="Открыть крупно"><img src="${src}" alt=""></button></div>`;
  if (q.tx) { const [tt, ...b] = String(q.tx).split('\n'); return `<div class="gside"><div class="gtx" lang="${GL()}"><div class="row gtxh"><b>${esc(tt)}</b>${canSpeak && /Dinleme/.test(tt) ? `<button type="button" class="btn sm" data-act="gTxSay">${SPK} Послушать</button>` : ''}</div>${b.map(x => `<p>${esc(x)}</p>`).join('')}</div></div>`; }
  return '';
}
function gAnswer(ok, given, note) {
  const E = view, q = E.qs[E.i];
  E.ans = { ok, given, note, parts: E.parts }; E.parts = null; E.res.push({ ok, q: q.q || q.ru || (q.txt && q.txt.length < 140 && q.txt.replace(/\{\d+\}/g, '___')) || String(q.h).replace(/^\d+\.\s*/, ''), a: gAns0(q), given: ok ? '' : given, lid: q.lid, qi: q.qi });
  gMark(q.lid, q.qi, ok, E.id === 'review'); logDay(ok); render();
}
// ошибки: коробки 0→1→2→3 с интервалами 1, 3, 7 дней; после трёх верных подряд задание уходит из повтора
const GBOX = [1, 3, 7];
function gMark(lid, qi, ok, rev) {
  const r = gRec(lid), miss = { ...(r.miss || {}) }, m = miss[qi];
  if (!ok) miss[qi] = { b: 0, due: dayStartMs() + DAY };
  else if (m && (rev || m.due <= now())) { if (m.b + 1 >= GBOX.length) delete miss[qi]; else miss[qi] = { b: m.b + 1, due: dayStartMs() + GBOX[m.b + 1] * DAY }; }
  put('gram', { ...r, miss });
}
function gDue() { const t = now(), out = []; Object.values(S.gram).forEach(r => Object.entries(r.miss || {}).forEach(([qi, m]) => { if (m.due <= t && gEx(r.id)[+qi]) out.push([r.id, +qi]); })); return out; }
function gFinish() {
  const E = view; if (E.id === 'review' || E.saved) return; E.saved = true;
  const ok = E.res.filter(r => r.ok).length, pc = Math.round(ok / E.res.length * 100), r = gRec(E.id);
  if (E.grp) {   // урок считается пройденным по среднему всех подходов; не пройденный подход — 0
    const bg = { ...(r.bg || {}), [E.grp]: Math.max(pc, (r.bg || {})[E.grp] || 0) }, gs = gGroups(E.id);
    const best = Math.round(gs.reduce((t, [g]) => t + (bg[g] || 0), 0) / gs.length);
    put('gram', { ...r, bg, read: r.read || now(), last: pc, best: Math.max(best, r.best || 0), runs: (r.runs || 0) + 1, at: now() }); return;
  }
  put('gram', { ...r, read: r.read || now(), last: pc, best: Math.max(pc, r.best || 0), runs: (r.runs || 0) + 1, at: now() });
}
let gAudio = null;
const GA = {
  gram: () => { modal(''); go('gram'); },
  gRetry: () => { GR.err = ''; render(); },
  lesson: (b, e) => { if (e) e.preventDefault(); modal(''); const id = b.dataset.id; if (!GR.idx || !gItem(id)) { go('lesson', { id }); return; } const r = gRec(id); if (!r.seen) put('gram', { ...r, seen: now() }); go('lesson', { id }); },
  gZoom: b => {   // страница книги во весь экран: можно листать и приближать пальцами
    const z = document.createElement('div'); z.className = 'gzoom'; z.setAttribute('role', 'dialog');
    z.innerHTML = `<button class="gzx" aria-label="Закрыть">✕</button><div class="gzs"><img src="${b.src}" alt=""></div>`;
    const close = () => { z.remove(); document.removeEventListener('keydown', esc1); };
    const esc1 = e => { if (e.key === 'Escape') close(); };
    z.querySelector('.gzx').onclick = close; document.addEventListener('keydown', esc1); document.body.appendChild(z);
  },
  gSec: b => { const h = document.getElementById(b.dataset.s); if (h) h.scrollIntoView({ behavior: 'smooth' }); },
  gRead: () => { const r = gRec(view.id); put('gram', { ...r, read: r.read ? 0 : now() }); render(); },
  gex: b => { const r = gRec(b.dataset.id); if (!r.read) put('gram', { ...r, read: now() }); gStart(b.dataset.id, b.dataset.g || ''); },
  gReview: () => gStart('review'),
  gZoom: () => { const q = view.qs[view.i], P = GR.pages[q.lid], src = P && P.img && P.img[q.im]; if (src) modal(`<button type="button" class="gzoom" data-act="close" aria-label="Закрыть"><img src="${src}" alt=""></button>`); },
  gListen: () => { const q = view.qs[view.i]; if (q && q.listen) speak(q.listen, GL()); },
  gTxSay: () => { const q = view.qs[view.i]; if (q && q.tx) speak(String(q.tx).split('\n').slice(1).join('\n'), GL()); },
  gBad: () => { const E = view, bad = E.res.filter(r => !r.ok).map(r => ({ ...gEx(r.lid)[r.qi], lid: r.lid, qi: r.qi })); go('gex', { id: E.id, qs: bad.map(gPrep), i: 0, ans: null, res: [], picked: [], saved: true }); },
  gPick: b => { const E = view, q = E.qs[E.i]; E.pick = +b.dataset.i; const v = q.opts[E.pick]; gAnswer(v === q.o[q.a || 0], v); },
  gTile: b => { view.picked.push(+b.dataset.k); render(); },
  gUntile: b => { const k = +b.dataset.k; view.picked = view.picked.filter(x => x !== k); render(); },
  gOrder: () => { const E = view, q = E.qs[E.i]; if (q.t === 'seq') { const s = q.pool.map(t => t.w).join('\n'); gAnswer(s === q.a, s); return; } const v = E.picked.map(k => q.pool[k].w).join(' '); gAnswer((Array.isArray(q.a) ? q.a : [q.a]).some(a => gN(a) === gN(v)), v); },
  gGive: () => gAnswer(false, ''),
  gMine: () => { const E = view, last = E.res[E.res.length - 1]; if (!last || last.ok) return; last.ok = true; E.ans.ok = true; E.ans.note = 'Засчитано по вашему слову'; const r = gRec(last.lid), miss = { ...(r.miss || {}) }; delete miss[last.qi]; put('gram', { ...r, miss }); render(); },
  gNext: () => { const E = view; E.i++; E.ans = null; E.pick = null; E.picked = []; if (E.i >= E.qs.length) gFinish(); render(); window.scrollTo(0, 0); },
  gSay: () => { const q = view.qs[view.i]; speak(String(gAns0(q)).replace(/_+/g, ' '), GL()); },
  gAud: async b => { const P = GR.pages[view.id], f = P && P.aud && P.aud[b.dataset.aud]; if (!f) return; try { if (gAudio) gAudio.pause(); b.disabled = true; const blob = await gOpenBin(f); gAudio = new Audio(URL.createObjectURL(blob)); gAudio.play(); } catch (e) { toast(navigator.onLine ? 'Запись не открылась' : 'Нужен интернет для записи'); } b.disabled = false; },
  gWords: () => gWordsModal(),
  gWordsAdd: () => {
    const it = gItem(view.id), ws = gWords(GR.pages[it.id]), pick = $$('[data-gw]:checked').map(x => ws[+x.dataset.gw]);
    if (!pick.length) { modal(''); return; }
    const name = it.n ? 'Урок ' + it.n : it.t, F = gFolder(it.id);
    let d = decks().find(x => x.folder === F && x.name === name); if (!d) d = put('deck', { id: uid(), name, lang: GL(), dir: 'rev', both: 'off', folder: F, created: now(), used: now(), best: 0 });
    // в колоде урока дублей не делаем; то же слово из другой колоды добавить можно
    const key = t => norm(fw({ term: t }), GL());
    const inDeck = new Set(Object.values(S.card).filter(c => c.deck === d.id).flatMap(c => [c.term, c.tr]).map(key));
    const add = pick.filter(([term]) => !inDeck.has(key(term))), skip = pick.length - add.length;
    const t0 = now(); add.forEach(([term, tr], j) => put('card', newCard(d.id, { term, tr: capRu(tr), created: t0 + j })));
    modal(''); toast(`${add.length ? `Добавлено в колоду «${name}»: ${cards(add.length)}` : `В колоде «${name}» всё это уже есть`}${add.length && skip ? `. Уже были в ней: ${skip}` : ''}`); render();
  },
};
async function gOpenBin(name) {   // аудио: зашифрованный mp3 без сжатия
  const buf = await gBuf(name), pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, GR.key, buf.slice(12));
  return new Blob([pt], { type: 'audio/mpeg' });
}
async function gSubmitKey() {
  const v = $('#gk').value, msg = $('#gk-msg'); if (!v.trim()) return;
  msg.textContent = 'Проверяю…';
  try { await gUnlock(v); toast('Курс открыт'); render(); }
  catch (e) { msg.textContent = e.message === 'net' || !navigator.onLine ? 'Нет интернета. Попробуйте позже' : 'Код не подходит'; }
}
Object.assign(A, GA);

/* ---------- курсы языков: тема → занятия → шаги ---------- */
// прогресс лежит в S.gram: «tk:<тема>» — шаги {«занятие.шаг»: процент}, «tk:sk» (турецкий) и «tk:hsk» (хинди) — последние ответы по навыкам и слова с ошибками
const KL = () => KURS.L;
function setK(l) { if (KS[l]) KURS = KS[l]; }
function setSpace(l) { if (!KS[l]) return; setK(l); if (localStorage.getItem(PRE + 'kl') !== l) localStorage.setItem(PRE + 'kl', l); }
const kSeg = () => !kShow() || OWNL ? '' : `<div class="kseg" role="group" aria-label="Язык">${Object.keys(KS).filter(l => KS[l]).map(l => `<button data-act="space" data-l="${l}" class="${l === KL() ? 'on' : ''}" aria-pressed="${l === KL()}">${l === 'tr' ? 'Турецкий' : 'Хинди'}</button>`).join('')}</div>`;
const setKT = id => { const l = Object.keys(KS).find(k => KS[k] && KS[k].themes[id]); if (l) setSpace(l); };
const kShow = () => !!KURS && (FIBER || hasTR());
setK(localStorage.getItem(PRE + 'kl'));
const kRec = id => S.gram['tk:' + id] || { id: 'tk:' + id, st: {} };
const kSk = () => S.gram[KURS.skid] || { id: KURS.skid, h: {}, bad: {} };
// у шага слов с дописанными словами (v) своя отметка: новые слова надо выучить, даже если шаг был пройден
const kKey = (id, l, s) => { const x = ((KURS.themes[id] || {}).les || [])[l]; const st = x && x.s[s]; return l + '.' + s + (st && st.v ? 'v' + st.v : ''); };
const kDone = (id, l, s) => { const v = kRec(id).st[kKey(id, l, s)]; return v == null ? null : v; };
const kTestAt = id => { const L = KURS.themes[id].les; return [L.length - 1, L[L.length - 1].s.length - 1]; };
const kPassed = id => (kDone(id, ...kTestAt(id)) || 0) >= 80;
/* следующий шаг: первый несделанный после последнего сделанного (сделала шаг 3, пропустив 1–2, — дальше шаг 4, а не шаг 1);
   после него несделанных нет — первый несделанный с начала темы */
function kNext(id) { if (kPassed(id)) return null; const T = KURS.themes[id], all = T.les.flatMap((L, l) => L.s.map((_, s) => [l, s]));
  const last = all.reduce((a, x, i) => kDone(id, x[0], x[1]) != null ? i : a, -1), todo = x => kDone(id, x[0], x[1]) == null;
  return all.slice(last + 1).find(todo) || all.find(todo) || null; }
/* «Пропустить шаг»: следующий шаг занятия или первый шаг следующего занятия; пропущенный шаг не отмечается сделанным */
const kSkipTo = E => { const T = KURS.themes[E.id]; return E.s + 1 < T.les[E.l].s.length ? [E.l, E.s + 1] : E.l + 1 < T.les.length ? [E.l + 1, 0] : null; };
const kCur = () => Object.keys(KURS.themes).find(id => kNext(id)) || null;
const capF = t => t.charAt(0).toUpperCase() + t.slice(1);
const kNum = id => 'Тема ' + (KURS.ROUTE.findIndex(x => x.id === id) + 1);
const kGo = (id, x) => `data-act="kStep" data-id="${id}" data-l="${x[0]}" data-s="${x[1]}"`;
// слова из карточек, которые уже учили: тренажёр берёт их чаще
function kKnown() { const w = new Set(KURS.pool.map(x => norm(x, KL()))), out = new Set(); decks().filter(d => d.lang === KL()).forEach(d => cardsOf(d.id).forEach(c => { const t = norm(fw(c), KL()); if (w.has(t) && !isFresh(c)) out.add(t); })); return out; }
// что читать по кнопке «Послушать» под заданием: ответ, а если ответ русский (вопросы о произношении, перевод на русский) —
// самый длинный иноязычный кусок вопроса («ae в слове Caesar» → Caesar). Русский speak() не читает, и кнопка молчала бы
const kSayTxt = q => { if (q.say && !isRu(q.say)) return q.say; const a = q.a[0] + (q.end || ''); if (!isRu(a)) return a;
  return String(q.q || '').split(/\S*[а-яё]\S*/i).map(x => x.replace(/^[\s.,:;!?—–«»"„“()\[\]-]+|[\s,:;—–«»"„“()\[\]-]+$/g, '')).filter(x => /\p{L}/u.test(x)).sort((x, y) => y.length - x.length)[0] || ''; };
const kOpts = () => { const r = kSk(); return { h: r.h, bad: r.bad, known: kKnown(), ear: canSpeak && !earOff() && !!bestVoice(speechSynthesis.getVoices(), KL()) }; };
const kWhere = (id, x) => { const L = KURS.themes[id].les[x[0]]; return `${L.s.length > 1 ? `занятие ${x[0] + 1}, ` : ''}${L.s[x[1]].t.toLowerCase()}`; };
// строка пути: одна и та же на всех экранах курса, каждая часть нажимается
const kPath = (...p) => `<nav class="kpath" aria-label="Где вы"><button class="link" data-act="kurs" data-l="${KL()}">Курс ${KURS.of}</button>${p.map(([t, act]) => `<i aria-hidden="true">›</i>${act ? `<button class="link" ${act}>${esc(t)}</button>` : `<span aria-current="page">${esc(t)}</span>`}`).join('')}</nav>`;
// с главной всегда попадаем на страницу курса, а не сразу внутрь темы
function kHome() {
  if (!kShow()) return '';
  const id = kCur();
  return `<button class="gbig khome" data-act="kurs"><span class="sm">Курс ${KURS.of}</span><b>${id ? `${kNum(id)}. ${esc(KURS.themes[id].t)}` : 'Готовые темы пройдены'}</b>${id ? `<span class="sm">Дальше: ${esc(kWhere(id, kNext(id)))}</span>` : ''}${DEMO ? `<span class="khd">${Object.keys(KURS.themes).length} тем уровня A1: слова карточками, правила, упражнения, диалоги, озвучка</span>` : ''}<span class="khgo">${id && kNext(id).join() === '0,0' && id === Object.keys(KURS.themes)[0] ? 'Начать курс' : 'Открыть курс'} →</span></button>`;
}
// что уже пройдено: виды заданий для тренировки и показанные слова
function kPast() {
  const gens = new Set(), w = new Set(); let before = [];   // before — слова всех шагов до текущего: занятие могли открыть не по порядку
  Object.keys(KURS.themes).forEach(id => { const p = kPassed(id); KURS.themes[id].les.forEach((L, l) => L.s.forEach((x, s) => { before.push(...(x.list || []).map(y => y[0])); if (!p && kDone(id, l, s) == null) return; (x.gens || []).forEach(g => gens.add(g)); before.forEach(y => w.add(y)); })); });
  return { gens: [...gens], w };
}
function kSkills() {
  const h = kSk().h, l = Object.keys(KURS.SK).filter(k => (h[k] || []).length >= 3).map(k => [k, Math.round(h[k].reduce((a, b) => a + b, 0) / h[k].length * 100)]).sort((a, b) => a[1] - b[1]);
  if (!l.length) return '';
  return `<div class="panel kskp"><h3>Что получается, а что нет</h3><p class="sm mut">По последним 12 ответам на каждое умение. Слабое тренировка даёт чаще.</p>${l.map(([k, v]) => `<div class="ksk"><span>${esc(KURS.SK[k])}</span><b>${v}%</b><div class="bar"><span style="width:${v}%;background:var(--c${v >= 85 ? 5 : v >= 65 ? 3 : 1})"></span></div></div>`).join('')}</div>`;
}
function vKurs() {
  if (!KURS) return vHome(); 
  const id = kCur(), nx = id && kNext(id), any = kPast().gens.length;
  return `<section class="band"><div class="wrap gwrap"><div class="ghead"><h2>Курс ${KURS.of}</h2>${beaver('think', 'gbob')}</div>
  ${kSeg()}
  ${id ? `<div class="gact"><button class="gbig" ${kGo(id, nx)}><span class="sm">${nx.join() === '0,0' ? 'Начать' : 'Продолжить'}</span><b>${kNum(id)}. ${esc(KURS.themes[id].t)}</b><span class="sm">${capF(kWhere(id, nx))}</span></button></div>` : ''}${any ? '<div class="gact"><button class="gbig err" data-act="kTrain"><span class="sm">Около 7 минут, только пройденное</span><b>Тренировка по слабым местам</b></button></div>' : ''}
  <div><h3>${KURS.rt}</h3>${KURS.about ? `<p>${esc(KURS.about)}</p>` : ''}</div><div class="llist">${KURS.ROUTE.map((T, i) => { const sec = KURS.SEC && KURS.SEC[i] ? `<div class="ksec"><h4>${esc(KURS.SEC[i][0])}</h4><p class="sm mut">${esc(KURS.SEC[i][1])}</p></div>` : ''; const ex = T.d ? `<span class="kd" lang="${KL()}">${esc(T.d)}</span>` : ''; if (!T.les) return `${sec}<div class="lrow ksoon"><span class="ln">${i + 1}</span><span class="lt"><b>${esc(T.t || T)}</b>${ex}</span><span class="ls sm mut">скоро</span></div>`;
    const n = T.les.reduce((a, l) => a + l.s.length, 0), d = T.les.reduce((a, l, li) => a + l.s.filter((_, si) => kDone(T.id, li, si) != null).length, 0);
    return `${sec}<button class="lrow${d === n || kPassed(T.id) ? ' done' : ''}" data-act="theme" data-id="${T.id}"><span class="ln">${i + 1}</span><span class="lt"><b>${esc(T.t)}</b>${ex}</span><span class="ls sm mut">${kPassed(T.id) ? 'пройдена' : d ? `${d} из ${n}` : (m => `${m} ${pl(m, 'занятие', 'занятия', 'занятий')} и проверка`)(T.les.length - 1)}</span></button>`; }).join('')}</div>
  ${kSkills()}</div></section>`;
}
function vTheme() {
  setKT(view.id); const T = KURS && KURS.themes[view.id]; if (!T) return vKurs();
  const nx = kNext(T.id);
  return `<section class="band"><div class="wrap gwrap">${kPath([kNum(T.id)])}<h2>${esc(T.t)}</h2>${T.d ? `<p class="kd" lang="${KL()}">${esc(T.d)}</p>` : ''}<p>${esc(T.can)}</p>
  ${nx ? `<button class="btn go big-go" ${kGo(T.id, nx)}>${nx.join() === '0,0' ? 'Начать' : 'Продолжить'}<small>${T.les[nx[0]].s.length > 1 ? `Занятие ${nx[0] + 1}, ` : ''}${esc(kLow(T.les[nx[0]].s[nx[1]].t))}</small></button>` : `<p class="fb ok">Тема пройдена</p>${kNextTheme()}`}
  ${nx && kJumpIds(T.id).length ? `<button class="btn big-go kjump" data-act="kJump" data-id="${T.id}">Перейти к этой теме<small>Одна проверка по ${kJumpIds(T.id).length === 1 ? 'теме' : 'темам'} ${kNums(kJumpIds(T.id))}: что знаете, закроется</small></button>` : ''}
  ${nx && nx.join() !== kTestAt(T.id).join() ? `<button class="link" ${kGo(T.id, kTestAt(T.id))}>Я это знаю, сразу к проверке</button>` : ''}
  ${T.les.map((L, l) => { const dn = L.s.filter((_, i) => kDone(T.id, l, i) != null).length, open = (kOpenL[T.id] || new Set()).has(l) || (nx ? nx[0] === l : l === 0);
    return `<details class="kles" data-id="${T.id}" data-l="${l}"${open ? ' open' : ''}><summary><h3>${L.s.length > 1 ? `Занятие ${l + 1}. ` : ''}${esc(L.t)}</h3><span class="sm mut">${dn === L.s.length ? 'готово' : dn ? `готово ${dn} из ${L.s.length}` : L.s.length > 1 ? `${L.s.length} ${pl(L.s.length, 'шаг', 'шага', 'шагов')}` : ''}</span></summary>${KURS.lesWords && L.s.length > 1 ? `<button class="link kwset" data-act="kLesW" data-l="${l}">Все слова занятия карточками: ${KURS.lesWords(T.id, l).length}</button>` : ''}<div class="llist">${L.s.map((s, i) => { const v = kDone(T.id, l, i); return `<button class="lrow${v != null ? ' done' : ''}" ${kGo(T.id, [l, i])}><span class="ln">${v != null ? '✓' : i + 1}</span><span class="lt"><b>${esc(s.t)}</b></span><span class="ls">${v != null && !['rule', 'free', 'words'].includes(s.k) ? `<b class="${v >= 80 ? 'ok' : 'mid'}">${v}%</b>` : ''}</span></button>`; }).join('')}</div></details>`; }).join('')}
  <div class="row"><button class="btn" data-act="kWords">Слова темы в карточки</button>${gOn() && T.gram ? `<button class="btn" data-act="lesson" data-id="${T.gram}">Подробная грамматика</button>` : ''}</div></div></section>`;
}
const kPrep = q => q.t === 'match' ? { ...q, R: shuffle(q.prs.map((_, i) => i)) } : q.t === 'order' ? { ...q, pool: gTiles(q) } : q.t === 'pick' ? { ...q, opts: q.o.slice() } : q;
// новые слова группами по 3–5: сначала показать с переводом, потом узнать, потом написать. Неверные варианты — только из уже показанных
// слова занятия учим обычными карточками: русское слово, вспомнить, оценить от 1 до 5. Лежат в колоде темы и дальше повторяются как все
const kWKey = (t, ru) => { const w = String(t).replace(/\([^)]*\)/g, '').trim(); return norm(w, KL()) + (KURS.homo && KURS.homo.has(w.normalize('NFC')) ? '|' + String(ru || '').trim().toLowerCase().slice(0, 3) : ''); };   // सोना «золото» и सोना «спать»: разные карточки
function kCards(T, list) {
  const have = new Map(); decks().filter(d => d.lang === KL()).forEach(d => cardsOf(d.id).forEach(c => { const k = swapped(c) ? kWKey(c.tr, c.term) : kWKey(c.term, c.tr); if (!have.has(k) || !isFresh(c)) have.set(k, c.id); }));
  const id = 'kurs-' + KL() + '-' + T.id, t0 = now(), out = []; let n = 0;
  list.forEach(([w, tr, alt, ex, note], j) => {
    const old = have.get(kWKey(w, tr)); if (old) { out.push(old); return; }
    if (!S.deck[id]) put('deck', { id, name: T.t, lang: KL(), dir: 'rev', both: 'off', folder: KURS.folder, created: t0, used: t0, best: 0 });
    const c = put('card', newCard(id, { term: w + (alt && alt.length ? ` (${alt.join(', ')})` : ''), tr, ex: ex || '', note: note || '', created: t0 + j })); have.set(kWKey(w, tr), c.id); out.push(c.id); n++;
  });
  return { ids: out, n };
}
function kSeedDemo() {
  if (!DEMO || (setts().dseed || 0) >= 6) return;
  const ids = Object.keys(KURS.themes), base = now(), have = new Set(), home = {};
  // v2: словарь курса почищен — лишние карточки из колод курса убираем, перенесённые слова кладём в колоду своей темы
  ids.forEach(tid => KURS.themes[tid].les.flatMap(L => L.s).flatMap(x => x.list || []).forEach(([w, tr]) => { const k = kWKey(w, tr); if (!home[k]) home[k] = 'kurs-' + KL() + '-' + tid; }));
  decks().filter(d => d.id.startsWith('kurs-' + KL() + '-')).forEach(d => cardsOf(d.id).forEach(c => {
    const k = kWKey(c.term.replace(/ \(.*$/, ''), c.tr);
    if (!home[k]) del('card', c.id); else if (home[k] !== d.id && S.deck[home[k]]) put('card', { ...c, deck: home[k] });
  }));
  decks().forEach(d => cardsOf(d.id).forEach(c => have.add(kWKey(c.term.replace(/ \(.*$/, ''), c.tr))));
  ids.forEach((tid, ti) => {
    const T = KURS.themes[tid], id = 'kurs-' + KL() + '-' + tid, t0 = base + ti * 10000;
    if (!S.deck[id]) put('deck', { id, name: T.t, lang: KL(), dir: 'rev', both: 'off', folder: KURS.folder, created: t0, used: 0, best: 0 });
    T.les.flatMap(L => L.s).flatMap(x => x.list || []).forEach(([w, tr, alt, ex, note], j) => {
      const k = kWKey(w, tr); if (have.has(k)) return; have.add(k);
      put('card', newCard(id, { term: w + (alt && alt.length ? ` (${alt.join(', ')})` : ''), tr, ex: ex || '', note: note || '', created: t0 + j }));
    });
  });
  saveSet({ dseed: 6 });
  if (!busyView()) render();
}
function kLearn(id, l, s, all) {
  const T = KURS.themes[id], ids = kCards(T, T.les[l].s[s].list).ids, todo = all ? ids : ids.filter(x => (S.card[x].conf || 0) < 4);
  if (todo.length) startStudy({ t: 'ids', ids: todo, title: T.t, k: { id, l, s } }); return todo.length;
}
/* LingvoFiber: слова курса лежат на главной колодами по занятиям (класс «Курс латыни»), чтобы их можно было повторять отдельно от курса.
   Колода занятия создаётся один раз (отметка в настройках kseed), после синхронизации; уже выученные в курсе слова переезжают в неё с прогрессом */
function kImgLa() {
  const K = KS.la; if (!FIBER || !K || !K.pics) return;
  const done = new Set(setts().kimg || []), add = [], base = t => t.split(' (')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  decks().filter(d => d.lang === 'la').forEach(d => cardsOf(d.id).forEach(c => { if (done.has(c.id) || c.img) return; const b = base(swapped(c) ? c.tr : c.term); if (!K.pics.includes(b)) return; put('card', { ...c, img: 'assets/la/w/' + b + '.webp' }); add.push(c.id); }));
  if (add.length) { saveSet({ kimg: [...done, ...add] }); if (!busyView()) render(); }
}
function kSeedLa() {
  const K = KS.la; if (!FIBER || !K) return;
  const done = new Set(setts().kseed || []), add = [], t0 = now(), ids = Object.keys(K.themes), have = new Map();
  decks().filter(d => d.lang === 'la').forEach(d => cardsOf(d.id).forEach(c => { const k = swapped(c) ? kWKey(c.tr, c.term) : kWKey(c.term, c.tr); if (!have.has(k) || !isFresh(c)) have.set(k, c); }));
  ids.forEach((tid, ti) => K.themes[tid].les.forEach((L, l) => {
    const list = L.s.flatMap(x => x.list || []), key = tid + ':' + l; if (!list.length || done.has(key)) return;
    const did = 'kurs-la-' + tid + '-' + l, old = 'kurs-la-' + tid;
    if (!S.deck[did]) put('deck', { id: did, name: `Тема ${ti + 1}, занятие ${l + 1}: ${L.t}`, lang: 'la', dir: 'rev', both: 'off', folder: K.folder, created: t0 + ti * 100 + l, used: t0, best: 0 });
    list.forEach(([w, tr, alt, ex, note], j) => {
      const k = kWKey(w, tr), c = have.get(k);
      if (c) { if (c.deck === old) put('card', { ...c, deck: did }); return; }
      have.set(k, put('card', newCard(did, { id: `kla-${tid}-${l}-${j}`, term: w + (alt && alt.length ? ` (${alt.join(', ')})` : ''), tr, ex: ex || '', note: note || '', created: t0 + l * 1000 + j })));
    });
    add.push(key);
  }));
  if (!add.length) return;
  ids.forEach(tid => { const old = 'kurs-la-' + tid; if (S.deck[old] && !cardsOf(old).length) del('deck', old); });   // колода темы из прежней версии, слова из неё разъехались по занятиям
  saveSet({ kseed: [...done, ...add] });
  if (!busyView()) render();
}
/* демо: в плане темы открыты занятие со следующим шагом, занятие, из которого вышли, и те, что открыли рукой (до перезагрузки) */
const kOpenL = {};
const kOpenSet = (id, l, on) => { const S1 = kOpenL[id] || (kOpenL[id] = new Set()); on ? S1.add(l) : S1.delete(l); };
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details.kles[data-id]')) kOpenSet(d.dataset.id, +d.dataset.l, d.open); }, true);
function kStart(id, l, s) {
  kOpenSet(id, l, true);
  setKT(id);
  const S0 = KURS.themes[id].les[l].s[s], k = S0.k, T = KURS.themes[id], all = T.words, o = kOpts(); let qs = null;
  // слова, которые курс уже показал: прошлые темы и прошлые шаги этой. Остальные в задания не берём, если их нет среди выученных карточек
  const ids = Object.keys(KURS.themes), prev = [...ids.slice(0, ids.indexOf(id)).flatMap(x => KURS.themes[x].les).flatMap(L => L.s), ...T.les.slice(0, l).flatMap(L => L.s), ...T.les[l].s.slice(0, s)].flatMap(x => x.list || []);
  o.skip = kSkip(new Set(prev.map(x => x[0])), o.known);
  if (k === 'words' && kDone(id, l, s) == null && kLearn(id, l, s, true)) return;   // все слова шага, и уже знакомые по колодам: знакомое уходит с первой оценки 4–5
  if (S0.parts) qs = S0.parts.flatMap(p => p.split ? [...KURS.make([p.gens[0]], p.split, o), ...KURS.make([p.gens[1]], p.n - p.split, o)] : KURS.make(p.gens, p.n, o));
  else if (S0.split) qs = [...KURS.make([S0.gens[0]], S0.split, o), ...KURS.make([S0.gens[1]], S0.n - S0.split, o)];
  else if (S0.gens) qs = KURS.make(S0.gens, S0.n, o);
  else if (k === 'text') qs = S0.qs.map(([q, a, o]) => o ? { t: 'pick', h: 'Ответьте по тексту', q, a, o: shuffle(o), eq: 1, sk: [], ws: [], tx: S0.tx } : { t: 'type', h: 'Ответьте на вопрос по тексту', q, a, sk: [], ws: [], tx: S0.tx });
  if (k === 'note') return go('kex', { id, l, s, step: S0, parts0: KURS.note(S0, o), bad: {}, open: false });
  if (k === 'warm') { const bad = Object.keys(o.bad), w = all.filter(x => bad.includes(x[0])).slice(0, 5); qs = [...w.map(([tr, ru]) => ({ t: 'type', h: 'Напишите ' + KURS.by2, ru, a: [tr], sk: ['w'], ws: [tr] })), ...qs]; }
  go('kex', { id, l, s, step: S0, qs: qs && qs.map(kPrep), base: qs ? qs.length : 0, i: 0, ans: null, picked: [], ok: 0, cnt: 0, miss: [], test: k === 'test' });
}
const kSkip = (seen, known) => new Set(KURS.pool.filter(w => !seen.has(w) && !known.has(norm(w, KL()))));
function kTrainGo() { const id = Object.keys(KURS.themes)[0], P = kPast(), o = kOpts(); if (!P.gens.length) return go('kurs', { lang: KL() }); o.skip = kSkip(P.w, o.known); const qs = KURS.make(P.gens, 15, o); go('kex', { id, train: true, step: { k: 'drill', t: 'Тренировка' }, qs: qs.map(kPrep), base: qs.length, i: 0, ans: null, picked: [], ok: 0, cnt: 0, miss: [] }); }
/* прыжок к теме, как в Duolingo: одна проверка по всем непройденным темам до неё. Набрали 80% — закрыты все;
   меньше — закрываются темы с начала, пока по каждой не меньше 80% */
const kJumpIds = id => { const ids = KURS.ROUTE.map(x => x.id).filter(x => KURS.themes[x]); return ids.slice(0, ids.indexOf(id)).filter(x => !kPassed(x)); };
const kNums = ids => { const n = ids.map(x => KURS.ROUTE.findIndex(y => y.id === x) + 1), out = []; n.forEach((v, i) => { if (i && v === n[i - 1] + 1 && (i + 1 >= n.length || n[i + 1] !== v + 1)) out[out.length - 1] += '–' + v; else if (!i || v !== n[i - 1] + 1) out.push(String(v)); }); return out.join(', '); };
function kJump(id) {
  const skip = kJumpIds(id); if (!skip.length) return go('theme', { id });
  const ids = KURS.ROUTE.map(x => x.id), o = kOpts(), per = skip.length <= 2 ? 8 : skip.length <= 4 ? 5 : skip.length <= 8 ? 3 : 2;
  o.skip = kSkip(new Set(ids.slice(0, ids.indexOf(id)).flatMap(x => (KURS.themes[x] || { words: [] }).words.map(w => w[0]))), o.known);
  const qs = skip.flatMap(t => { const T = KURS.themes[t], L = T.les[T.les.length - 1], st = L.s[L.s.length - 1]; return st.gens ? KURS.make(st.gens, per, o).map(q => ({ ...q, jt: t })) : []; });
  go('kex', { id, jump: skip, step: { k: 'test', t: (skip.length === 1 ? 'Проверка: тема ' : 'Проверка: темы ') + kNums(skip) }, qs: qs.map(kPrep), base: qs.length, i: 0, ans: null, picked: [], ok: 0, cnt: 0, miss: [], test: true });
}
function kJumpSave(E, pc) {
  const miss = new Set(E.miss); let open = true;
  E.jres = E.jump.map(id => { const l = E.qs.filter(q => q.jt === id), ok = l.filter(q => !miss.has(q)).length, p = l.length ? Math.round(ok / l.length * 100) : 0, pass = pc >= 80 || (open && p >= 80); if (!pass) open = false; return { id, n: l.length, ok, pass, p: pc >= 80 ? Math.max(pc, p) : p }; });
  E.jres.filter(x => x.pass).forEach(x => { const r = kRec(x.id), key = kKey(x.id, ...kTestAt(x.id)); put('gram', { ...r, st: { ...r.st, [key]: Math.max(x.p, r.st[key] || 0) }, at: now() }); });
}
function kJumpRes(E) {
  const R = E.jres || [], done = R.filter(x => x.pass), pc = E.cnt ? Math.round(E.ok / E.cnt * 100) : 100, to = kCur();
  const head = done.length === R.length ? (R.length === 1 ? `Тема ${kNums(R.map(x => x.id))} закрыта` : `Темы ${kNums(R.map(x => x.id))} закрыты`) : done.length ? `Закрыто: ${done.length === 1 ? 'тема' : 'темы'} ${kNums(done.map(x => x.id))}` : 'Пока ни одна тема не закрыта';
  return `<h2>${head}</h2><div class="row" style="gap:24px;align-items:flex-end"><div class="big-res">${pc}%</div><p class="mut">${E.ok} из ${E.cnt} с первого раза. Чтобы закрыть всё сразу, нужно 80%; иначе закрываются темы с начала, пока по каждой не меньше 80%.</p></div>
  <div class="mist">${R.map(x => `<div><b>${kNum(x.id)}. ${esc(KURS.themes[x.id].t)}</b><span>${x.ok} из ${x.n}${x.pass ? ', закрыта' : ''}</span></div>`).join('')}</div>
  ${E.miss.length ? `<h3>Ошибки</h3><div class="mist">${E.miss.map(q => `<div><b>${esc(q.ru || q.tr || q.sum || q.q)}</b><span lang="${KL()}">${esc(q.a[0])}</span></div>`).join('')}</div>` : ''}
  <div class="row">${to ? `<button class="btn pri" id="gnext" data-act="theme" data-id="${to}">${to === E.id ? 'К теме' : 'Пройти тему'} ${kNum(to).replace('Тема ', '')}: ${esc(kLow(KURS.themes[to].t))}</button>` : ''}<button class="btn" data-act="kurs">К маршруту</button></div>`;
}
function kTrainGo() { const id = Object.keys(KURS.themes)[0], P = kPast(), o = kOpts(); if (!P.gens.length) return go('kurs', { lang: KL() }); o.skip = kSkip(P.w, o.known); const qs = KURS.make(P.gens, 15, o); go('kex', { id, train: true, step: { k: 'drill', t: 'Тренировка' }, qs: qs.map(kPrep), base: qs.length, i: 0, ans: null, picked: [], ok: 0, cnt: 0, miss: [] }); }
function kSave(pc) { const E = view; if (E.jump && !E.saved) { E.saved = true; return kJumpSave(E, pc); } if (E.train || E.saved) return; E.saved = true; const r = kRec(E.id), key = kKey(E.id, E.l, E.s); put('gram', { ...r, st: { ...r.st, [key]: Math.max(pc, r.st[key] || 0) }, at: now() }); }
// ответ: верный засчитывается всем навыкам задания, ошибка — только тому, который подвёл
function kLog(ok, q, bad) {
  const r = kSk(), h = { ...r.h }, b = { ...r.bad }, add = (k, v) => { h[k] = [...(h[k] || []), v].slice(-12); };
  if (ok) { q.sk.forEach(k => add(k, 1)); q.ws.forEach(w => { if (b[w]) { b[w]--; if (!b[w]) delete b[w]; } }); }
  else { (bad.length ? bad : q.sk.slice(0, 1)).forEach(k => add(k, 0)); q.ws.slice(0, 1).forEach(w => { b[w] = 2; }); }
  put('gram', { ...r, h, bad: b });
}
function kAnswer(R, given) {
  const E = view, q = E.qs[E.i], prev = kSk();
  E.undo = { h: prev.h, bad: prev.bad }; E.ans = { ok: R.ok, note: R.note || '', given }; if (!q.again) { E.cnt++; if (R.ok) E.ok++; else E.miss.push(q); }
  kLog(R.ok, q, R.sk || []); logDay(R.ok);
  E.back = !R.ok && !E.test && (q.again || 0) < 2; if (E.back) E.qs.splice(Math.min(E.i + 4, E.qs.length), 0, kPrep({ ...q, again: (q.again || 0) + 1 }));   // ошибка возвращается через три задания
  render();
}
function kSubmit() { const v = $('#kans').value; if (v.trim()) kAnswer(KURS.check(v, view.qs[view.i]), v.trim()); }
// таблица форм, текст с пропусками, разбор по группам: поля в порядке показа
const kGap = t => { const [o, lem] = t.slice(1, -1).split(':'), a = o.split('|'); return a.length > 1 ? { a: [a[0]], o: a.slice().sort() } : { a: a[0].split('/'), lem: lem || '' }; };
const kLow = t => /^([A-Z][a-zā-ū]* [IVXL]+\b|Bölüm \d|Турци|Инди)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);   // «Caput I» в латыни остаётся с заглавной   // «день Мурата»: имена внутри заголовка остаются с заглавной
const kFields = st => st.form === 'tab' ? st.rows.flatMap(r => r.slice(1)).filter(c => c[0] === '?').map(c => ({ a: c.slice(1).split('/') })) : st.form === 'cloze' ? st.tx.flatMap(p => (p.match(/\{[^}]*\}/g) || []).map(kGap)) : st.items.map(([w, i]) => ({ a: [st.cols[i]], o: st.cols, w }));
function kFormSubmit() {
  const E = view, F = kFields(E.step), vals = $$('.kfi').map(i => i.value.trim()); if (!vals.some(Boolean)) return;
  E.parts = F.map((f, i) => ({ v: vals[i], ...(!vals[i] ? { ok: false } : f.o ? { ok: vals[i] === f.a[0] } : KURS.check(vals[i], { a: f.a, bk: 1 })) })); kSave(Math.round(E.parts.filter(p => p.ok).length / F.length * 100)); E.parts.forEach(p => logDay(p.ok)); render(); window.scrollTo(0, 0);
}
function kForm(st, P) {
  const F = kFields(st), L = KL(); let n = -1;
  const f = () => { n++; const x = F[n], p = P && P[n], al = x.w || x.lem || 'пропуск ' + (n + 1); if (p) return p.ok ? `<b class="kok">${esc(p.v)}</b>` : `${p.v ? `<s>${esc(p.v)}</s> ` : ''}<b class="kno">${esc(x.a[0])}</b>`;
    return x.o ? `<select class="kfi" aria-label="${esc(al)}"><option value="">…</option>${x.o.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<span class="kgp"><input type="text" class="kdi kfi" lang="${L}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${esc(al)}"${x.lem ? ` placeholder="${esc(x.lem)}…"` : ''}></span>`; };   // демо: исходное слово внутри поля, а не после него
  if (st.form === 'tab') return `<div class="tw"><table class="ktab${st.head.length > 3 ? ' w4' : ''}"><tr>${st.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${st.rows.map(r => `<tr><th lang="${L}">${esc(r[0])}</th>${r.slice(1).map((c, i) => `<td lang="${L}" data-h="${esc(st.head[i + 1])}">${c[0] === '?' ? f() : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  if (st.form === 'cloze') return `<div class="kcl" lang="${L}">${st.tx.map(p => /^\([^{}]*\)$/.test(p) ? `<p class="kst" lang="ru">${esc(p.slice(1, -1))}</p>` : `<p>${p.split(/(\{[^}]*\}[.,;:?!।…»]*)/).map(t => { if (t[0] !== '{') return esc(t); const z = f() + esc(t.slice(t.indexOf('}') + 1)); return P ? z : `<span class="kgp">${z}</span>`; }).join('')}</p>`).join('')}</div>`;
  return `<ul class="ksort">${st.items.map(([w]) => `<li><b lang="${L}">${esc(w)}</b><span>${f()}</span></li>`).join('')}</ul>`;
}
function kDlgSubmit() {
  const E = view, me = E.step.lines.filter(x => !x[0]), vals = $$('.kdi').map(i => i.value.trim()); if (!vals.some(Boolean)) return;
  E.parts = me.map((x, i) => ({ v: vals[i], ...(vals[i] ? KURS.check(vals[i], { a: x[2], bk: 1 }) : { ok: false }) })); kSave(Math.round(E.parts.filter(p => p.ok).length / me.length * 100)); E.parts.forEach(p => logDay(p.ok)); render();
}
const kNextTheme = () => { const ids = Object.keys(KURS.themes), at = ids.indexOf(view.id), id = ids.slice(at + 1).find(x => kNext(x)) || kCur(); return id ? `<button class="btn pri" id="gnext" data-act="theme" data-id="${id}">Следующая тема: ${esc(kLow(KURS.themes[id].t))}</button>` : ''; };
// после карточек — к правилу и упражнениям этого же занятия
function kAfterCards(K) { const nx = kNext(K.id); return `${nx ? `<button class="btn go big-go" ${kGo(K.id, nx)}>Дальше: ${esc(kLow(KURS.themes[K.id].les[nx[0]].s[nx[1]].t))}</button>` : ''}<button class="btn ghost big-go" data-act="theme" data-id="${K.id}">К плану темы</button>`; }
function kNextBtn() {
  const E = view; if (E.train) return '<button class="btn pri" id="gnext" data-act="kurs">Готово</button>';
  const nx = kNext(E.id), here = nx && nx[0] === E.l;
  return `<div class="row">${nx ? `<button class="btn pri" id="gnext" ${kGo(E.id, nx)}>${here ? 'Дальше: ' : 'Следующее занятие: '}${esc(kLow(KURS.themes[E.id].les[nx[0]].s[nx[1]].t))}</button>` : kNextTheme()}<button class="btn" data-act="theme" data-id="${E.id}">К плану темы</button></div>`;
}
// теория: сначала объяснение, под ним страницы учебника, если они загружены в аккаунт
function kBook(st) {
  const own = `<article class="ltext" lang="ru">${st.html}</article>`; if (!st.bk) return own;
  const L = st.bk.map(b => S.gram['bk:' + b]).filter(Boolean); if (!L.length) return own + '<div class="row"><button class="link sm" data-act="pickBackup">Загрузить теорию из учебника (файл)</button></div>';
  return `${own}<h3>То же в учебнике</h3><p class="sm mut">Нажмите на страницу, чтобы увеличить.</p>` + L.map(b => `<figure class="bkp"><figcaption class="sm mut">Практическая грамматика хинди, ${esc(b.book)}, урок ${b.n}</figcaption>${b.pages.map(p => `<div class="bks"><img src="${esc(p)}" alt="${esc(b.t)}" data-act="kZoom"></div>`).join('')}</figure>`).join('');
}
function vKex() {
  const E = view, st = E.step; if (!st) { view = { name: 'theme', id: E.id }; return vTheme(); }
  const isQ = E.qs && E.i < E.qs.length, L0 = !E.train && !E.jump && KURS.themes[E.id].les[E.l];
  const back = E.train ? kPath(['Тренировка']) : E.jump ? kPath([st.t]) : `<div class="kwhere">${kPath([kNum(E.id), `data-act="theme" data-id="${E.id}"`], [L0.s.length > 1 ? 'Занятие ' + (E.l + 1) : 'Проверка'])}${L0.s.length > 1 ? `<p class="sm mut">Шаг ${E.s + 1} из ${L0.s.length}, ${esc(kLow(st.t))}${st.k !== 'test' && kSkipTo(E) ? `<button class="link kskip" ${kGo(E.id, kSkipTo(E))}>Пропустить шаг</button>` : ''}</p>` : ''}</div>`;
  const pic = st.img && !(E.qs && E.i >= E.qs.length) ? `<figure class="kimg"><img src="${esc(st.img)}" alt="" data-act="kZoomImg"></figure>` : '';
  const wrap = h => `<section class="band"><div class="study gex">${back}${pic}${h}</div></section>`;
  if (st.k === 'rule') { const last = !L0 || E.s + 1 >= L0.s.length;   // правило последним шагом занятия: дальше упражнений нет, кнопка ведёт к следующему занятию
    return wrap(`<h2>${esc(st.t)}</h2>${kBook(st)}${E.shown ? kNextBtn() : `<div class="row"><button class="btn pri big-go" data-act="kRead">${esc(st.btn || (last ? 'Прочитано' : 'Понятно, к упражнениям'))}</button></div>`}`); }
  if (st.k === 'words') { if (kDone(E.id, E.l, E.s) == null) kSave(100); return wrap(`<h2>${esc(st.t)}</h2><p class="sm mut">Эти слова уже есть в ваших карточках и приходят на повторение.</p><ul class="kshow">${st.list.map(([w, ru, , , note], i) => `<li><b lang="${KL()}">${esc(w)}</b><span>${esc(ru)}${note ? `, ${esc(note)}` : ''}</span>${canSpeak ? `<button class="btn" data-act="kWordSay" data-i="${i}" aria-label="Послушать: ${esc(w)}">${SPK}</button>` : ''}</li>`).join('')}</ul><div class="row"><button class="btn" data-act="kLearnAll">Повторить карточками</button></div>${kNextBtn()}`); }
  if (st.k === 'free') return wrap(`<h2>${esc(st.t)}</h2><p>${esc(st.task)}</p><textarea id="kfree" rows="7" lang="${KL()}" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="${st.ph || KURS.ph}">${esc(kRec(E.id)[st.fk || 'free'] || '')}</textarea>${E.shown ? '' : accKeys(KL())}
    ${E.shown ? `<div class="fb ok">Образец<br><span lang="${KL()}">${esc(st.sample)}</span></div><p class="sm mut">Сам по себе такой текст приложение не проверяет. Скопируйте его и пришлите Claude: он разберёт ошибки.</p><div class="row"><button class="btn" data-act="kCopy">Скопировать для проверки</button></div>${kNextBtn()}` : '<div class="row"><button class="btn pri" data-act="kFree">Сохранить и показать образец</button></div>'}`);
  if (st.k === 'dlg') {
    let n = -1; const P = E.parts, ok = P && P.filter(p => p.ok).length;
    post = () => { const i = $('.kdi') || (P && $('#gnext')); if (i) i.focus({ preventScroll: true }); };
    const body = st.lines.map(([who, t, a]) => { if (who) return `<div class="kl"><b>${esc(who)}</b><span class="kls"><span lang="${KL()}">${esc(t)}</span>${canSpeak ? `<button type="button" class="spk" data-act="kLineSay" data-t="${esc(t)}" aria-label="Послушать реплику">${SPK}</button>` : ''}</span></div>`; n++; const p = P && P[n];
      return `<div class="kl kme"><span class="sm">${esc(t)}</span>${p ? `${p.ok ? `<b lang="${KL()}" class="kok">${esc(p.v)}</b>` : `${p.v ? `<s lang="${KL()}">${esc(p.v)}</s>` : ''}<b lang="${KL()}">${esc(a[0])}</b>${p.note ? `<span class="sm">${esc(p.note)}</span>` : ''}`}` : `<input type="text" class="kdi" lang="${KL()}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${esc(t)}">`}</div>`; }).join('');
    return wrap(`<h2>${esc(st.t)}</h2>${st.task ? `<p>${esc(st.task)}</p>` : ''}<p class="sm mut">Ваши реплики справа: напишите их ${KURS.by2}.</p><form id="kdf" class="kdlg">${body}${P ? '' : `${accKeys(KL())}<div class="row"><button class="btn pri">Проверить</button></div>`}</form>${P ? `<div class="fb ${ok === P.length ? 'ok' : 'no'}">Верно ${ok} из ${P.length}</div><div class="row">${canSpeak ? `<button class="btn" data-act="kDlgSay">${SPK} Послушать целиком</button>` : ''}<button class="btn" data-act="kDlgAgain">Ещё раз</button></div>${kNextBtn()}` : ''}`);
  }
  if (st.k === 'note') { let n = -1; const N = E.parts0, tot = N.reduce((a, p) => a + p.items.length, 0), wrong = Object.values(E.bad).filter(Boolean).length, copy = !!st.copy;
    post = () => { const b = E.done && $('#gnext'); if (b) b.focus({ preventScroll: true }); };
    return wrap(`<h2>${esc(st.t)}</h2><p>${copy ? 'Возьмите тетрадь и ручку. Пишите не спеша, проговаривая вслух.' : E.done ? `Верно ${tot - wrong} из ${tot}. Строки с ошибками вернутся в тренировке.` : E.open ? 'Сверьте с тетрадью и отметьте строки, где была ошибка.' : FIBER ? '' : 'Возьмите тетрадь и ручку. Напишите всё от руки, потом откройте ключ.'}</p>
    ${N.map(p => `<div class="knote"><h3>${esc(p.h)}</h3>${p.ear && !E.open ? `<div class="row">${NOEAR_BTN('kNoteNoEar')}</div>` : ''}<ol>${p.items.map(x => { n++; const k = n; return `<li${E.bad[k] ? ' class="bad"' : ''}>${p.ear && !E.open ? `<button class="btn" data-act="kNoteSay" data-k="${k}" aria-label="Послушать фразу ${k + 1}">${SPK} Послушать</button>` : `${x.q ? `<span class="${copy ? 'kbigw' : 'knq'}" lang="${KL()}">${esc(x.q)}</span>` : ''}${x.ru ? `<span${x.q ? ' class="mut"' : ''}>${esc(x.ru)}</span>` : ''}`}${E.open ? `<b lang="${KL()}">${esc(x.a)}</b>${x.tr ? `<span class="sm mut">${esc(x.tr)}</span>` : ''}${E.done ? '' : `<button class="link sm" data-act="kNoteBad" data-k="${k}">${E.bad[k] ? 'Всё-таки верно' : 'Здесь была ошибка'}</button>`}` : ''}</li>`; }).join('')}</ol></div>`).join('')}
    ${E.done ? `${copy ? '' : '<p class="sm mut">Можно сфотографировать страницу и прислать Claude: он разберёт почерк и ошибки.</p><div class="row"><button class="btn" data-act="kNoteNew">Другой набор фраз</button></div>'}${kNextBtn()}` : `<div class="row"><button class="btn pri big-go" data-act="${copy || E.open ? 'kNoteDone' : 'kNoteOpen'}">${copy ? 'Написано' : E.open ? 'Готово' : 'Написано, открыть ключ'}</button></div>`}`); }
  if (st.k === 'form') { const P = E.parts, ok = P && P.filter(p => p.ok).length; post = () => { const b = P && $('#gnext'); if (b) b.focus({ preventScroll: true }); };
    return wrap(`<h2>${esc(st.t)}</h2><p>${esc(st.task)}</p>${P ? `<div class="fb ${ok === P.length ? 'ok' : 'no'}">Верно ${ok} из ${P.length}</div>` : ''}<form id="kff" class="panel kform">${kForm(st, P)}${P ? '' : `${kFields(st).some(x => !x.o) ? accKeys(KL()) : ''}<div class="row"><button class="btn pri">Проверить</button></div>`}</form>${P ? `<div class="row"><button class="btn" data-act="kDlgAgain">Ещё раз</button></div>${kNextBtn()}` : ''}`); }
  if (E.i >= E.qs.length) {
    if (E.jump) { post = () => { const b = $('#gnext'); if (b) b.focus({ preventScroll: true }); }; return wrap(kJumpRes(E)); }
    const pc = E.cnt ? Math.round(E.ok / E.cnt * 100) : 100;
    post = () => { const b = $('#gnext'); if (b) b.focus({ preventScroll: true }); };
    return wrap(`<h2>${E.test ? (pc >= 80 ? 'Тема пройдена' : 'Тему стоит повторить') : esc(st.t) + ': готово'}</h2><div class="row" style="gap:24px;align-items:flex-end"><div class="big-res">${pc}%</div><p class="mut">${E.ok} из ${E.cnt} с первого раза</p></div>
    ${E.miss.length ? `<div class="mist">${E.miss.map(q => `<div><b>${esc(q.ru || q.tr || q.sum || q.q)}</b><span lang="${KL()}">${esc(q.a[0])}</span></div>`).join('')}</div>` : ''}${E.test || E.train ? kSkills() : ''}${E.test && pc < 80 ? '<div class="row"><button class="btn pri" data-act="kTrain">Тренировка по слабым местам</button></div>' : ''}${kNextBtn()}`);
  }
  const q = E.qs[E.i], A0 = E.ans, right = q.a[0] + (q.end || '');
  const bar = `<div class="prog"><span>${E.i + 1} / ${E.qs.length}</span><div class="bar"><span style="width:${E.i / E.qs.length * 100}%;background:var(--co)"></span></div></div>`;
  let body;
  if (q.t === 'pick') body = `<div class="opts">${q.opts.map((o, k) => `<button class="opt${A0 ? (o === q.a[0] ? ' ok' : o === A0.given ? ' no' : '') : ''}" data-act="kPick" data-i="${k}" lang="${KL()}" ${A0 ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  else if (q.t === 'order') { const used = new Set(E.picked); body = `<div class="gline${A0 ? (A0.ok ? ' ok' : ' no') : ''}">${E.picked.length ? E.picked.map(k => `<button class="tile" data-act="gUntile" data-k="${k}" ${A0 ? 'disabled' : ''}>${esc(q.pool[k].w)}</button>`).join('') : '<span class="sm mut">Нажимайте на слова по порядку</span>'}</div><div class="gpool">${q.pool.map((t, k) => `<button class="tile${used.has(k) ? ' gone' : ''}" data-act="gTile" data-k="${k}" ${A0 || used.has(k) ? 'disabled' : ''}>${esc(t.w)}</button>`).join('')}</div>${A0 ? '' : `<div class="row"><button class="btn pri" data-act="kOrder" ${E.picked.length === q.pool.length ? '' : 'disabled'}>Проверить</button></div>`}`; }
  else if (q.t === 'spot') body = `<div class="gpool kspot">${q.toks.map((w, k) => `<button class="tile${A0 && k === q.bad ? ' bad' : ''}" data-act="kSpot" data-k="${k}" lang="${KL()}" ${A0 ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>`;
  else if (q.t === 'match') { const m = E.m || (E.m = { sel: null, done: [], err: 0 }), t = (side, i) => `<button class="tile${m.done.includes(i) ? ' done' : m.sel && m.sel[0] === side && m.sel[1] === i ? ' sel' : ''}${m.bad && m.bad[side] === i ? ' err' : ''}" data-act="kMatch" data-s="${side}" data-k="${i}" lang="${KL()}" ${A0 || m.done.includes(i) ? 'disabled' : ''}>${esc(q.prs[i][side])}</button>`; body = `<div class="kmatch"><div>${q.prs.map((_, i) => t(0, i)).join('')}</div><div>${q.R.map(i => t(1, i)).join('')}</div></div>`; }
  else body = A0 ? `<div class="gans ${A0.ok ? 'ok' : 'no'}" lang="${KL()}">${esc(A0.given || '—')}</div>` : `<form id="kf" class="wf"><input type="text" id="kans" lang="${KL()}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${KURS.by}">${accKeys(KL())}<div class="row"><button class="btn pri">Проверить</button><button type="button" class="btn" data-act="kGive">Не знаю</button></div></form>`;
  const fb = A0 ? `<div class="fb ${A0.ok ? 'ok' : 'no'}">${q.t === 'match' ? esc(A0.note) : A0.ok ? esc(A0.note || 'Верно!') : `Правильно: <b lang="${KL()}">${esc(right)}</b>${A0.note ? `<br><span class="sm">${esc(A0.note)}</span>` : ''}`}${q.say && q.say !== q.a[0] && q.say !== q.q ? `<br><span lang="${KL()}">${esc(q.say)}</span>` : ''}${q.tr ? `<br><span class="sm">${esc(q.tr)}</span>` : ''}</div><div class="row"><button class="btn pri" id="gnext" data-act="kNext">${E.i + 1 < E.qs.length ? 'Дальше' : 'Результат'}</button>${canSpeak && q.t !== 'match' && kSayTxt(q) ? `<button class="btn" data-act="kSay">${SPK} Послушать</button>` : ''}${!A0.ok && A0.given && !['pick', 'match', 'spot'].includes(q.t) ? '<button class="link sm" data-act="kMine">Засчитать мой ответ</button>' : ''}</div>` : '';
  post = () => { const i = $('#kans') || $('#gnext'); if (i) i.focus({ preventScroll: true }); if (q.t === 'listen' && !A0 && E.said !== E.i) { E.said = E.i; speak(right, KL()); } };
  return wrap(`${bar}
  ${q.tx ? `<div class="gtx" lang="${KL()}">${q.tx.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}<div class="panel gq"><p class="sm mut">${esc(q.h)}</p>${q.t === 'listen' ? `<div class="row"><button type="button" class="btn" data-act="kSay">${SPK} Послушать ещё раз</button>${A0 ? '' : NOEAR_BTN('kNoEar')}</div>` : ''}${q.q ? `<p class="gqq" lang="${KL()}">${esc(q.q)}</p>` : ''}${q.ru ? `<p class="${q.q ? 'gru' : 'gqq'}">${esc(q.ru)}</p>` : ''}${body}</div>${fb}`);
}
// буквы ç, ğ, ı… держим под той репликой, которую сейчас пишут, а не в конце диалога
document.addEventListener('focusin', e => { const t = e.target; if (t.classList && t.classList.contains('kfi')) { lastGap = t; return; } const a = t.classList && t.classList.contains('kdi') && $('#kdf .acc'); if (a) lastGap = t; if (a && t.nextElementSibling !== a) t.after(a); });
Object.assign(A, {
  kurs: b => { modal(''); const l = b && b.dataset.l; if (l) setSpace(l); go('kurs'); },
  space: b => { modal(''); setSpace(b.dataset.l); go(view.name === 'kurs' ? 'kurs' : 'home'); },
  theme: b => { modal(''); go('theme', { id: b.dataset.id }); },
  kStep: b => kStart(b.dataset.id, +b.dataset.l, +b.dataset.s),
  kZoom: b => b.parentElement.classList.toggle('big'),
  kZoomImg: b => b.parentElement.classList.toggle('big'),
  kTrain: b => { kTrainGo(); },
  kGloss: b => b.classList.toggle('on'),   // латынь: слово с подсказкой открывает перевод прямо в тексте
  kJump: b => kJump(b.dataset.id),
  kReadSay: () => { const L = (view.step.plain || []).map(x => x.replace(/^[^:]{1,24}: /, '')), tok = ++readTok; let i = 0; const next = () => { if (tok !== readTok || i >= L.length) return; const u = speak(L[i++], KL()); if (u) u.onend = next; }; next(); },   // глава целиком, абзац за абзацем
  kReadStop: () => { readTok++; if (window.speechSynthesis) speechSynthesis.cancel(); },
  kRead: () => { const E = view; kSave(100); if (E.s + 1 < KURS.themes[E.id].les[E.l].s.length) kStart(E.id, E.l, E.s + 1); else { E.shown = true; render(); } },
  kPick: b => { const q = view.qs[view.i], v = q.opts[+b.dataset.i]; kAnswer(q.sk[0] === 'w' || q.eq ? { ok: v === q.a[0] } : KURS.check(v, q), v); },
  kNoteOpen: () => { view.open = true; render(); window.scrollTo(0, 0); },
  kNoteBad: b => { const k = b.dataset.k; view.bad[k] = !view.bad[k]; render(); },
  kNoteSay: b => { const x = view.parts0.flatMap(p => p.items)[+b.dataset.k]; speak(x.say, KL()); },
  kNoteNew: () => kStart(view.id, view.l, view.s),
  kNoteDone: () => { const E = view, l = E.parts0.flatMap(p => p.items); E.done = true; if (!E.step.copy) l.forEach((x, i) => { kLog(!E.bad[i], { sk: x.sk, ws: [x.key] }, []); logDay(!E.bad[i]); }); kSave(Math.round((l.length - Object.values(E.bad).filter(Boolean).length) / l.length * 100)); render(); window.scrollTo(0, 0); },
  kSpot: b => { const q = view.qs[view.i], k = +b.dataset.k, ok = k === q.bad; kAnswer({ ok, note: (ok ? 'Верно: ' : '') + q.fix + (q.hint ? '. ' + q.hint : '') }, q.toks[k]); },
  kMatch: b => { const E = view, q = E.qs[E.i], m = E.m, s = +b.dataset.s, k = +b.dataset.k; m.bad = null;
    if (!m.sel || m.sel[0] === s) { m.sel = [s, k]; return render(); }
    const [L, R] = s ? [m.sel[1], k] : [k, m.sel[1]]; m.sel = null;
    if (L === R) m.done.push(L); else { m.err++; m.bad = [L, R]; }
    if (m.done.length === q.prs.length) { const e = m.err; return kAnswer({ ok: e < 2, note: e ? `Готово, ошибок: ${e}` : 'Всё верно!' }, ' '); } render(); },
  kOrder: () => { const E = view, q = E.qs[E.i], v = E.picked.map(k => q.pool[k].w).join(' '); kAnswer(KURS.check(v, q), v); },
  kGive: () => kAnswer({ ok: false }, ''),
  kWordSay: b => speak(view.step.list[+b.dataset.i][0], KL()),
  kLearnAll: () => kLearn(view.id, view.l, view.s, true),
  kNext: () => { const E = view; E.i++; E.ans = null; E.m = null; E.picked = []; if (E.i >= E.qs.length) kSave(E.cnt ? Math.round(E.ok / E.cnt * 100) : 100); render(); window.scrollTo(0, 0); },
  kMine: () => { const E = view, q = E.qs[E.i]; if (!E.ans || E.ans.ok) return; E.ans = { ...E.ans, ok: true, note: 'Засчитано по вашему слову' }; if (!q.again) { E.ok++; E.miss = E.miss.filter(x => x !== q); } if (E.back) { E.qs.splice(Math.min(E.i + 4, E.qs.length - 1), 1); E.back = false; } put('gram', { ...kSk(), ...E.undo }); kLog(true, q, []); render(); },
  kSay: () => { const t = kSayTxt(view.qs[view.i]); if (t) speak(t, KL()); },
  // задания на слух с текущего и дальше убираем без ошибки; через 15 минут курс снова их даёт
  kNoEar: () => { const E = view, cut = E.qs.map((q, i) => i >= E.i && q.t === 'listen'); E.base -= cut.filter((x, i) => x && i < E.base).length; E.qs = E.qs.filter((_, i) => !cut[i]); E.ans = null; E.said = null; earPause();
    if (E.i >= E.qs.length) kSave(E.cnt ? Math.round(E.ok / E.cnt * 100) : 100); render(); },
  kNoteNoEar: () => { const E = view, was = E.parts0; E.parts0 = was.filter(p => !p.ear); E.bad = {}; earPause(() => { E.parts0 = was; render(); }); render(); },
  kLineSay: b => speak(b.dataset.t, KL()),
  kDlgSay: () => speak(view.step.lines.map(x => x[0] ? x[1] : x[2][0] + '.').join(' '), KL()),
  kDlgAgain: () => { view.parts = null; render(); },
  kFree: () => { const v = $('#kfree').value.trim(); if (!v) { $('#kfree').focus(); return; } const r = kRec(view.id); put('gram', { ...r, [view.step.fk || 'free']: v }); kSave(100); view.shown = true; render(); },
  kCopy: async () => { const t = `Проверь ${KURS.adj} (уровень A1, тема «${KURS.themes[view.id].t}»), объясни ошибки по-русски:\n\n${$('#kfree').value.trim()}`; try { await navigator.clipboard.writeText(t); toast('Скопировано'); } catch (e) { $('#kfree').select(); toast('Не получилось скопировать, текст выделен'); } },
  // все слова упражнений занятия, и из прошлых тем: перед занятием, по желанию (Hanna 21.12.2026)
  kLesW: b => { const T = KURS.themes[view.id], l = +b.dataset.l, ids = kCards(T, KURS.lesWords(T.id, l)).ids; if (ids.length) startStudy({ t: 'ids', ids, title: `${T.t}: занятие ${l + 1}` }); },
  kWords: () => {
    const T = KURS.themes[view.id], { n } = kCards(T, T.words); toast(n ? `Добавлено карточек: ${n}` : 'Все слова темы уже есть в ваших карточках'); render();
  },
});

/* ---------- events ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const f = A[b.dataset.act]; if (f) { if (b.dataset.act !== 'ovClose') e.stopPropagation(); f(b, e); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'authf') { auth(false); return; }
  if (e.target.id === 'rpf') { setNewPassword(); return; }
  if (e.target.id === 'gkf') { gSubmitKey(); return; }
  if (e.target.id === 'gfd') {
    const q = view.qs[view.i], vals = [...document.querySelectorAll('.dgi')].map(i => i.value);
    if (!vals.some(v => v.trim())) return;
    const parts = q.a.map((alts, k) => ({ v: vals[k].trim(), ok: gGrade(vals[k], alts).ok }));
    const n = parts.filter(p => p.ok).length;
    view.parts = parts; gAnswer(n === parts.length, vals.join('; '), n === parts.length ? '' : `Верно ${n} из ${parts.length}`); return;
  }
  if (e.target.id === 'gf') { const v = $('#gans').value; if (!v.trim()) return; const q = view.qs[view.i], st = gStem(q); let g = gGrade(v, q.a); if (!g.ok && st) { const g2 = gGrade(st + v.trim().replace(/^[-‑]/, ''), q.a); if (g2.ok || (g2.note && !g.note)) g = g2; } gAnswer(g.ok, v, g.note); return; }
  if (e.target.id === 'kf') { kSubmit(); return; }
  if (e.target.id === 'kdf') { kDlgSubmit(); return; }
  if (e.target.id === 'kff') { kFormSubmit(); return; }
  if (e.target.id === 'sf') { const v = $('#ans').value; if (v.trim()) studyCheck(v); return; }
  if (e.target.id === 'wf') {
    const v = $('#ans').value; if (!v.trim()) return;
    if (view.name === 'learn') { const g = grade(v, view.q.a, view.q.ansTerm ? view.q.lang : 'ru'); learnAnswer(g.ok, g.ok ? '' : v, g.note); }
    else { const q = view.qs[view.i], g = grade(v, q.a, q.ansTerm ? q.lang : 'ru'); testAnswer(g.ok, g.ok ? '' : v, g.note); }
  }
});
document.addEventListener('input', e => { const t = e.target; if (t.id === 'im') impPreview(); if (t.id === 'q') { view.q = t.value; const p = t.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(p, p); } });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset && (t.dataset.bid || t.dataset.bn != null) && view.name === 'bulk') bulkChange(t);
  if (t.id === 'fileCSV' && t.files[0]) { const f = t.files[0]; $('#im').value = await readTextFile(f); $('#im-file').textContent = f.name; const n = $('#im-name'); if (n && !n.value) n.value = f.name.replace(/\.[^.]+$/, ''); impPreview(); }
  if (t.id === 'starOnly') { view.starOnly = t.checked; render(); }
  if (t.id === 's-rev') saveSet({ revPerDay: Math.max(0, Math.min(1000, Math.round(+t.value || 0))) });
  if (t.id === 's-new') saveSet({ newPerDay: Math.max(0, Math.min(100, Math.round(+t.value || 0))) });
  if (t.id === 's-type') saveSet({ type: t.value });
  if (t.id === 's-name') { saveSet({ name: t.value.trim().slice(0, 40) }); render(); toast('Сохранено'); }
  if (t.id === 'mn' || (t.dataset && t.dataset.mn)) { const c = S.card[t.dataset.id || t.dataset.mn]; if (c && (c.mn || '') !== t.value.trim()) put('card', { ...c, mn: t.value.trim() }); }
  if (t.id === 's-goal') { const v = Math.max(5, Math.min(500, +t.value || 20)); saveSet({ goal: v }); }
  if (t.id === 's-auto') saveSet({ auto: t.checked });
  if (t.id === 's-rate') saveSet({ rate: +t.value });
  if (t.id === 'fileImg' && t.files[0]) {
    try { const u = await toImg(t.files[0]); if (fileTarget === 'bulk') { const c = S.card[bulkId]; if (c) put('card', withImg(c, u)); render(); } else if (fileTarget === 'edit') { edit.img = u.th; edit._full = u.full; modal(editHTML(edit, !S.card[edit.id])); } else { const a = $('#nt') ? $('#nt').value : '', b = $('#ntr') ? $('#ntr').value : ''; pendImg = u; render(); $('#nt').value = a; $('#ntr').value = b; } }
    catch (x) { toast('Эта картинка не открылась, попробуйте JPG или PNG'); }
  }
  if (t.id === 'fileJSON' && t.files[0]) { try { const [nd, nc, nb] = importData(await t.files[0].text()); if (nb) { toast(`Добавлено уроков теории: ${nb}`); render(); } else { toast(`Добавлено колод: ${nd}, карточек: ${nc}`); go('home'); } } catch (x) { toast(x.message); } }
});
document.addEventListener('keydown', e => {
  const tg = e.target, typing = /INPUT|TEXTAREA|SELECT/.test(tg.tagName);
  if (e.key === 'Escape' && $('#modal').innerHTML) { modal(''); return; }
  if (e.key === 'Tab' && $('#modal .dlg')) {                       // Tab не уходит из окна на страницу под ним
    const fs = $$('#modal .dlg button:not([disabled]):not([tabindex="-1"]), #modal .dlg input:not([disabled]), #modal .dlg select, #modal .dlg textarea, #modal .dlg a[href]').filter(x => x.offsetParent !== null);
    if (fs.length) { const i = fs.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); } }
  }
  if (typing) {
    if (e.key === 'Enter' && (tg.id === 'nt' || tg.id === 'ntr')) { e.preventDefault(); if (tg.id === 'nt' && !$('#ntr').value) $('#ntr').focus(); else addCard(); }
    if (e.key === 'Enter' && tg.id === 'nd-name') A.mkDeck();
    if (e.key === 'Enter' && tg.id === 'pq') { e.preventDefault(); A.findGo(); }
    if (e.key === 'Enter' && (tg.id === 'mn' || tg.dataset.mn)) { e.preventDefault(); tg.blur(); }
    if (e.key === 'Tab' && !e.shiftKey && view.name === 'bulk' && tg.closest('.bulk')) { const ins = $$('.bulk input'); if (ins[ins.length - 1] === tg) { e.preventDefault(); tg.blur(); view.pend.push({}); $('.bulk').insertAdjacentHTML('beforeend', pendRow(view.pend.length - 1, {}, $$('.bulk .br').length + 1)); const all = $$('.bulk input'); all[all.length - 3].focus(); } }
    if (e.key === 'Enter' && view.name === 'bulk' && tg.closest('.bulk')) { e.preventDefault(); const ins = $$('.bulk input'), i = ins.indexOf(tg); tg.blur(); const nx = $$('.bulk input')[i + 1]; if (nx) nx.focus(); }
    if (e.key === 'Enter' && tg.id && tg.id.startsWith('e-') && tg.tagName === 'INPUT') { e.preventDefault(); A.saveCard(); }
    return;
  }
  if ($('#modal').innerHTML) return;
  if (e.key === 'Enter' && (tg.classList.contains('deck') || tg.classList.contains('dl'))) { go('deck', { id: tg.dataset.id }); return; }
  if (view.name === 'flip' && view.q.length) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); view.flip = !view.flip; render(); } else if (e.key === 'ArrowRight') fsort(true); else if (e.key === 'ArrowLeft') fsort(false); return; }
  if (view.name === 'study' && view.q && view.q.length) { if (!view.flip && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); view.flip = true; render(); } else if (view.flip && /^[1-5]$/.test(e.key)) { e.preventDefault(); rate(+e.key); } }
  const ans = view.name === 'learn' ? view.ans : view.name === 'test' && view.stage === 'run' ? view.ans : 1;
  if (!ans && /^[1-4]$/.test(e.key)) { const b = $$('.opt')[+e.key - 1]; if (b) b.click(); }
});
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('[data-act=acc]')) e.preventDefault(); });
// расстановка реплик перетаскиванием; порядок на экране = порядок в q.pool
function sqSave(box) {
  const q = view.qs[view.i];
  q.pool = [...box.children].map(el => q.pool.find(t => t.k === +el.dataset.k));
  [...box.children].forEach((el, n) => { el.querySelector('.sqn').textContent = n + 1; });
}
document.addEventListener('pointerdown', e => {
  const row = e.target.closest && e.target.closest('.sq');
  if (!row || e.button || !row.querySelector('.sqh') || (e.pointerType !== 'mouse' && !e.target.closest('.sqh'))) return;
  e.preventDefault();
  const box = row.parentNode; row.classList.add('drag');
  const move = ev => {
    const next = [...box.children].find(el => { if (el === row) return false; const r = el.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
    if (next !== row.nextElementSibling) box.insertBefore(row, next || null);
    if (ev.clientY < 90) window.scrollBy(0, -12); else if (ev.clientY > innerHeight - 110) window.scrollBy(0, 12);
  };
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); row.classList.remove('drag'); if (box.isConnected) sqSave(box); };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => {
  const h = e.target.closest && e.target.closest('.sqh'); if (!h || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault();
  const row = h.parentNode, box = row.parentNode, to = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
  if (!to) return;
  box.insertBefore(row, e.key === 'ArrowUp' ? to : to.nextElementSibling); sqSave(box); h.focus();
});
let lastGap = null;
const accField = () => $('#ans') || $('#gans') || $('#kans') || $('#kfree') || (lastGap && lastGap.isConnected ? lastGap : $('.dgi') || $('input.kfi') || $('.kdi'));
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('dgi')) lastGap = e.target; const r = e.target.closest && e.target.closest('.br[data-row]'); if (r) lastRow = r.dataset.row; });
document.addEventListener('paste', async e => {
  const it = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.kind === 'file' && i.type.startsWith('image/')); if (!it) return;
  const file = it.getAsFile(); if (!file) return; e.preventDefault();
  try {
    const u = await toImg(file);
    if ($('#e-term')) { readEdit(); edit.img = u.th; edit._full = u.full; modal(editHTML(edit, !S.card[edit.id])); }
    else if (view.name === 'deck' && $('#nt')) { const a = $('#nt').value, b = $('#ntr').value; pendImg = u; render(); $('#nt').value = a; $('#ntr').value = b; }
    else if (view.name === 'bulk' && lastRow && S.card[lastRow]) { put('card', withImg(S.card[lastRow], u)); render(); toast('Картинка добавлена'); }
  } catch (x) { toast('Эта картинка не открылась'); }
});
window.addEventListener('online', () => sync());
window.addEventListener('offline', () => { if (sess) setSync('off'); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (syncing && Date.now() - syncStart > 30e3) syncing = false; sync(); } });
setInterval(() => { if (document.visibilityState === 'visible' && sess) sync(); }, 60e3);

/* ---------- типографика: предлоги не висят в конце строки, точки-разделители из названий показываются запятой ---------- */
const NBSP = '\u00a0';
const SHORT = /(^|[\s(«])([а-яё]{1,2}|для|при|без|под|над|или|что|как) (?=\S)/gi;
// «Hitit 1 · 02» показываем как «Hitit 1.02»; число всегда остаётся на одной строке со словом перед ним
const typoText = t => t.replace(/(\d) · (?=\d)/g, '$1.').replace(/ · (?=\d)/g, ' ').replace(/ · /g, ', ').replace(/([a-zа-яёğıışçöü]:?) (?=\d)/gi, '$1' + NBSP).replace(SHORT, '$1$2' + NBSP).replace(SHORT, '$1$2' + NBSP).replace(/(\d) (?=[а-яё]|XP)/gi, '$1' + NBSP).replace(/ —/g, NBSP + '—').replace(/ \/ (?=\S)/g, ' /' + NBSP);
function typo(node) {
  if (node.nodeType === 3) { const p = node.parentNode; if (p && !p.closest('textarea,option')) { const t = typoText(node.nodeValue); if (t !== node.nodeValue) node.nodeValue = t; } return; }
  if (node.nodeType === 1) { const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) typo(n); }
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(typo))).observe(document.body, { childList: true, subtree: true });

/* ---------- boot ---------- */
(async () => {
  try {
    idb = await openIDB();
    for (const [key, v] of await itemsAll()) {
      if (!v || !v.k || !S[v.k]) continue;
      if (v.dirty) dirty.add(key);
      if (v.del) tombs[key] = noDirty(v); else S[v.k][v.id] = noDirty(v);
    }
    sess = await kvGet('sess'); if (sess) await kvSet('owner', sess.user.id); lastEmail = (await kvGet('lastEmail')) || '';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) { console.warn(e); toast('Память устройства недоступна: изменения не сохранятся'); }
  setSync(sess ? 'busy' : 'local');
  { const h = new URLSearchParams(location.hash.replace(/^#\/?/, '')); if (h.get('type') === 'recovery' && h.get('access_token')) { recTok = h.get('access_token'); history.replaceState(null, '', location.pathname); } }
  if (!location.hash || location.hash === '#/') { try { const lp = JSON.parse(localStorage.getItem(PRE + 'lastPage') || 'null'); if (lp && Date.now() - lp.t < 3600e3) history.replaceState(null, '', lp.h); } catch (e) {} }
  const hd = hashDesc();
  NS = [{ name: 'home' }]; NI = 0; history.replaceState({ i: 0 }, '', '#/');
  if (hd.name !== 'home') { NS.push(hd); NI = 1; history.pushState({ i: 1 }, '', hashOf(hd)); view = { name: hd.name, id: hd.id, f: hd.f, ...(hd.name === 'bulk' ? { blank: 5 } : {}) }; }
  render();
  gcImgs(); setTimeout(migrateImgs, 800);
  if (recTok) recoveryModal();
  if (sess) sync(); else { kSeedLa(); kImgLa(); kSeedDemo(); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
