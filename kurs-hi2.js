'use strict';
/* Общий для хинди и турецкого движок: банк фраз. Одна записанная фраза даёт много видов заданий; темы лежат в kurs-hi3.js … kurs-hi7.js.
   Запись фразы:  मैं रोज़ चाय {पीती|पीता|पीते:पीना} हूँ। = Я каждый день пью чай. // ещё один верный перевод
   в скобках: верное|неверные:словарная форма. */
window.KENGINE = (K, C) => {
const X = K._, BANK = X.BANK = {};
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nfc = s => String(s).normalize('NFC').trim(), uniq = a => [...new Set(a)];
const bare = s => s.replace(/[।?!,;:«»"…]/g, ' ').replace(/\s+/g, ' ').trim();
const GAP = /\{([^}]*)\}/g;
const lines = s => s.split('\n').map(nfc).filter(Boolean);
const two = (l, d) => { const i = l.indexOf(d); if (i < 0) throw new Error('нет «' + d.trim() + '»: ' + l); return [l.slice(0, i).trim(), l.slice(i + d.length).trim()]; };
const parse = {
  S: s => lines(s).map(l => { const [hi, r] = two(l, ' = '), [ru, ...alt] = r.split(' // ').map(nfc), g = [...hi.matchAll(GAP)].map(m => { const [o, lem] = m[1].split(':'); return { o: o.split('|').map(nfc), lem: lem && nfc(lem) }; }); let k = 0;
    const fill = (n, v) => { let i = -1; return hi.replace(GAP, () => { i++; return i === n ? v : g[i].o[0]; }); }; return { full: fill(-1), ru, alt, g, fill, key: k + hi }; }),
  T: ([h, s]) => lines(s).map(l => { const [q, r] = two(l, ' => '), i = r.indexOf(' = '), [ru, ...more] = i < 0 ? [''] : r.slice(i + 3).split(' // ').map(nfc), a = (i < 0 ? r : r.slice(0, i)).split(' // ').map(nfc); return { h, q, a: [...a, ...more], ru, key: q }; }),
  R: ([h, s]) => lines(s).map(l => { const [q, r] = two(l, ' => '), o = r.split('|').map(nfc); return { h, q, o, key: q }; }),
  P: ([h, s]) => lines(s).map(l => { const [a, b] = two(l, ' = '); return { h, a, b, key: a }; }),
};
/* виды заданий */
const MK = {
  gap: x => { const n = x.g.findIndex(g => g.o.length > 1); if (n < 0) return null; const ks = x.g.map((g, i) => g.o.length > 1 ? i : -1).filter(i => i >= 0), i = rnd(ks), g = x.g[i]; return { t: 'pick', h: 'Вставьте подходящее', q: x.fill(i, '…'), ru: x.ru, a: [g.o[0]], o: shuf(uniq(g.o)), say: x.full }; },
  lem: x => { const ks = x.g.map((g, i) => g.lem ? i : -1).filter(i => i >= 0); if (!ks.length) return null; const i = rnd(ks), g = x.g[i]; return { t: 'type', h: `Поставьте в нужную форму: ${g.lem}`, q: x.fill(i, '…'), ru: x.ru, a: [g.o[0]], say: x.full }; },
  tr: x => ({ t: 'type', h: 'Скажите ' + K.by2, ru: x.ru, a: [x.full, ...x.alt] }),
  ord: x => { const a = bare(x.full); return a.split(' ').length < 3 || a.split(' ').length > 10 ? null : { t: 'order', h: 'Соберите фразу', ru: x.ru, a: [a, ...x.alt.map(bare)], say: x.full }; },
  ear: x => ({ t: 'listen', h: 'Послушайте и запишите', ru: '', tr: x.ru, a: [x.full] }),
  spot: x => { const c = x.g.flatMap((g, i) => g.o.slice(1).map(w => x.fill(i, w))), R = x.full.split(' '), l = c.map(s => s.split(' ')).map(t => [t, t.length === R.length ? t.map((w, i) => w !== R[i] ? i : -1).filter(i => i >= 0) : []]).filter(([, d]) => d.length === 1); if (!l.length) return null;
    const [t, [bad]] = rnd(l); return { t: 'spot', h: 'В одном слове ошибка. Нажмите на него', toks: t, bad, ru: x.ru, a: [x.full], fix: `${bare(t[bad])} → ${bare(R[bad])}` }; },
  fix: x => { const c = x.g.flatMap((g, i) => g.o.slice(1).map(w => x.fill(i, w))); return c.length ? { t: 'type', h: 'Найдите ошибку и напишите фразу верно', q: rnd(c), ru: x.ru, a: [x.full, ...x.alt], say: x.full } : null; },
  mean: (x, all) => { const e = s => s.slice(-1), o = shuf(all.filter(y => y.ru !== x.ru)).sort((p, q) => (e(q.ru) === e(x.ru)) - (e(p.ru) === e(x.ru))).slice(0, 3).map(y => y.ru); return { t: 'pick', h: 'Что это значит?', q: x.full, a: [x.ru], o: shuf([x.ru, ...uniq(o)]), eq: 1, say: x.full }; },
  T: x => ({ t: 'type', h: x.h, q: x.q, ru: x.ru, a: x.a }),
  R: x => ({ t: 'pick', h: x.h, q: x.q, a: [x.o[0]], o: shuf(x.o), eq: 1, say: x.o[0] }),
};
const isB = g => g.includes('.');
function one(gen, o, used) {
  const [id, name, kind] = gen.split('.'), G = BANK[id][name], bad = (o || {}).bad || {}, free = G.l.filter(x => !used.has(x.key)), pool = free.length ? free : G.l.filter(x => !used.has(x.key + '/' + kind));   // фразы кончились: та же фраза в другом виде
  if (kind === 'P') { if (used.has(gen) || G.l.length < 3) return null; const n = 5, l = shuf(G.l), out = []; for (const x of l) if (out.length < n && !out.some(y => y.a === x.a || y.b === x.b)) out.push(x); used.add(gen);
    return { t: 'match', h: G.l[0].h, prs: out.map(x => [x.a, x.b]), q: '', ru: '', a: [out.map(x => `${x.a} ${x.b}`).join('; ')], sum: G.l[0].h, sk: [id], ws: [], bk: 1, g: gen }; }
  const hot = pool.filter(x => bad['§' + x.key]);
  for (const x of [...(hot.length && Math.random() < .7 ? shuf(hot) : []), ...shuf(pool)]) { const q = MK[kind](x, G.l); if (q) { used.add(x.key); used.add(x.key + '/' + kind); return { ...q, sk: [id], ws: ['§' + x.key], bk: 1, hint: G.hint, g: gen }; } }
  return null;
}
function makeB(gens, n, o) {
  const H = (o || {}).h || {}, acc = id => { const h = H[id]; return !h || h.length < 3 ? .6 : h.reduce((a, b) => a + b, 0) / h.length; }, out = [], used = new Set();
  gens = gens.filter(g => (o || {}).ear || !g.endsWith('.ear'));
  let bag = []; const ids = uniq(gens.map(g => g.split('.')[0]));
  for (let i = 0; out.length < n && i < n * 12; i++) {
    if (!bag.length) bag = shuf(ids.length > 1 ? shuf(gens).map(g => [g, Math.random() * (2 - acc(g.split('.')[0]))]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(6, n)).map(x => x[0]) : gens);
    const last = out.length && out[out.length - 1].g.split('.')[2]; let k = bag.findIndex(g => g.split('.')[2] !== last); if (k < 0) k = 0;   // два одинаковых вида подряд не даём
    const q = one(bag.splice(k, 1)[0], o, used); if (q) out.push(q);
  }
  return out;
}
const make0 = K.make, check0 = K.check;
/* тетрадь: письменная работа с ключом. note: 'a:tr 6, t 5, a:lem 5, a:ear 4' */
const NH = { tr: 'Переведите письменно', lem: 'Перепишите, поставив слово в скобках в нужную форму', ear: 'Диктант: слушайте и записывайте' };
K.note = (st, o) => { if (st.copy) return [{ h: st.h, copy: 1, items: st.copy.map(([q, ru]) => ({ q, ru, a: '' })) }];
  const used = new Set(); return st.note.split(',').map(p => { const [g, n] = p.trim().split(/\s+/);
    if (g.startsWith('!')) { const l = make0(g.slice(1).split('+'), +n, { ...o, ear: false }); return { h: l.length && l.every(q => q.q) ? l[0].h : NH.tr, items: l.map(q => ({ q: q.q || '', ru: q.ru, a: q.a[0] + (q.end || ''), key: q.ws[0], sk: q.sk })) }; }
    const [id, nm, kind] = g.includes('.') ? g.split('.') : [st.gid, ...g.split(':')], G = BANK[id][nm], items = [];
    if (kind === 'ear' && !o.ear) return null;
    for (const x of shuf(G.l)) { if (items.length >= +n) break; if (used.has(x.key)) continue; const it = { key: '§' + x.key, sk: [id] };
      if (G.k === 'T') Object.assign(it, { q: x.q, ru: '', a: x.a[0], tr: x.ru });
      else if (kind === 'lem') { const i = x.g.findIndex(y => y.lem); if (i < 0) continue; Object.assign(it, { q: x.fill(i, `(${x.g[i].lem})`), ru: '', a: x.full, tr: x.ru }); }
      else if (kind === 'ear') Object.assign(it, { say: x.full, a: x.full, tr: x.ru });
      else Object.assign(it, { ru: x.ru, a: x.full });
      used.add(x.key); items.push(it); }
    return { h: G.nh || (G.k === 'T' ? G.l[0].h : NH[kind || 'tr']), ear: kind === 'ear', items }; }).filter(p => p && p.items.length); };
/* тетрадь трудной темы добирается до K.noteGoal письменных предложений (без диктанта): сперва банки упражнений этого занятия, потом прошлых
   занятий темы, потом прошлой темы. Банки берутся только из упражнений, уже пройденных к этой тетради, поэтому незнакомых слов в добавке нет.
   Трудная тема: из списка K.hard (Hanna 22.12: «сложности с глаголами в хинди и с аффиксами в турецком») или та, где у ученика меньше 70% верных */
K.noteGoal = 28;
K.hard = new Set(['t02', 't03', 't4', 't06', 't07', 't08', 't10', 't12', 't15', 't17',   // турецкий: аффиксы
  'obyk', 'pov', 'mogu', 'prod', 'sov', 'erg', 'sosl', 'dolg', 'lag', 'mod', 'sgl', 'kauz']);   // хинди: глагол
const noteHard = (st, o) => { if (K.hard.has(st.gid)) return true; const h = ((o || {}).h || {})[st.gid]; return !!h && h.length >= 6 && h.reduce((a, b) => a + b, 0) / h.length < .7; };
const note0 = K.note;
function notePool(st) {
  const ids = K.ROUTE.filter(t => t.les).map(t => t.id); let T = null, l = -1, si = -1;
  for (const id of ids) { const t = K.themes[id]; if (!t) continue; t.les.forEach((L, li) => { const i = L.s.indexOf(st); if (i >= 0) { T = t; l = li; si = i; } }); if (T) break; }
  if (!T) return [];
  const g = [], add = s => { if (s.k === 'drill' && Array.isArray(s.gens)) g.push(...s.gens); };
  let stop = false; T.les[l].s.forEach((s, i) => { if (i > si && s.k === 'words') stop = true; if (i < si || (i > si && !stop)) add(s); });   // шаги после тетради — только до следующих новых слов
  for (let j = l - 1; j >= 0; j--) T.les[j].s.forEach(add);
  const cur = g.splice(0), pi = ids.indexOf(T.id) - 1; if (pi >= 0 && K.themes[ids[pi]]) K.themes[ids[pi]].les.forEach(L => L.s.forEach(add));
  const banks = list => uniq(list.map(x => x.split('.').slice(0, 2).join('.'))).filter(b => { const [id, n] = b.split('.'), G = BANK[id] && BANK[id][n]; return G && (G.k === 'S' || G.k === 'T'); });
  return [[banks(cur), ''], [banks(g), 'Повторение прошлой темы']];
}
K.note = (st, o) => {
  const parts = note0(st, o); if (st.copy || !noteHard(st, o)) return parts;
  const n0 = () => parts.filter(p => !p.ear).reduce((a, p) => a + p.items.length, 0); if (n0() >= K.noteGoal) return parts;
  const used = new Set(parts.flatMap(p => p.items.map(x => x.key)));
  for (const [list, title] of notePool(st)) {
    const S = { h: title ? title + ': переведите письменно' : 'Ещё перевод: переведите письменно', items: [] }, Tp = {};
    const av = list.map(b => { const [id, n] = b.split('.'), G = BANK[id][n]; return { id, n, G, l: shuf(G.l).filter(x => !used.has('§' + x.key) && (G.k === 'T' || (x.full && bare(x.full).split(' ').length >= 2))) }; });   // в перевод — предложения, не отдельные слова
    for (let pass = 0; n0() + S.items.length + Object.values(Tp).reduce((a, p) => a + p.items.length, 0) < K.noteGoal && av.some(b => b.l.length); pass++)
      for (const b of av) { for (let k = 0; k < 3 && b.l.length; k++) {
        if (n0() + S.items.length + Object.values(Tp).reduce((a, p) => a + p.items.length, 0) >= K.noteGoal) break;
        const x = b.l.shift(), key = '§' + x.key; if (used.has(key)) continue; used.add(key);
        if (b.G.k === 'S') S.items.push({ key, sk: [b.id], ru: x.ru, a: x.full });
        else (Tp[b.id + b.n] = Tp[b.id + b.n] || { h: (title ? title + ': ' : '') + (b.G.nh || x.h), items: [] }).items.push({ key, sk: [b.id], q: x.q, ru: '', a: x.a[0], tr: x.ru });
      } }
    if (S.items.length) parts.push(S);
    Object.values(Tp).filter(p => p.items.length).forEach(p => { const same = parts.find(q => q.h === p.h && !q.ear); if (same) same.items.push(...p.items); else parts.push(p); });   // тот же банк, что уже в тетради: дописываем в его часть
    if (n0() >= K.noteGoal) break;
  }
  return parts;
};
const make1 = (gens, n, o) => { const b = gens.filter(isB), r = gens.filter(g => !isB(g)); if (!b.length) return make0(r, n, o); if (!r.length) return makeB(b, n, o); const k = Math.max(1, Math.round(n * Math.min(.75, b.length / gens.length))); return shuf([...makeB(b, k, o), ...make0(r, n - k, o)]); };
/* одна фраза — один раз за упражнение: если фраз мало, упражнение короче, а не та же фраза в другом виде (Hanna 22.12) */
const qKey = q => q.t === 'match' ? null : String(q.ru || q.tr || q.q || q.a[0]).trim().toLowerCase();
/* одна модель — один раз: фраза, которая отличается от уже данной только именем персонажа (и в вопросе, и в ответе), — повтор.
   Если вместе с именем меняется что-то, что учится (Ali'de / Murat'ta, «в саду» / «на кухне»), задание остаётся */
const NAME_RU = /(?<![а-яёА-ЯЁ])(Элиф|Мурат|Али|Айше|Анит|Радж|Рам|Сит|Дав|Пулли|Квинт|Флакк)[а-яё]*/g;
const NAME_TG = /(?<![\p{L}])(Elif|Murat|Ali|Ayşe|Dāv|Dav|Pulli|Quīnt|Quint|Flacc)\p{Ll}*/gu;
const qModel = q => q.t === 'match' ? null : String(q.ru || q.tr || q.q || '').replace(NAME_RU, '@').trim().toLowerCase() + ' => ' + String(q.a[0]).replace(NAME_TG, '@').trim().toLowerCase();
K.make = (gens, n, o) => { const seen = new Set(), mod = new Set(); return make1(gens, n, o).filter(q => { const k = qKey(q); if (k === null) return true; if (seen.has(k)) return false; const m = qModel(q); if (m !== k + ' => ' && mod.has(m)) return false; seen.add(k); mod.add(m); return true; }); };
const { nrm, soft } = C;
K.check = (v, q) => {
  if (!q.bk) return check0(v, q);
  if (C.check) return C.check(v, q, check0);
  const x = nrm(v); if (!x) return { ok: false, sk: [], note: '' };
  if (q.a.some(a => nrm(a) === x)) return { ok: true };
  if (q.t === 'pick' || q.t === 'order') return { ok: false, sk: [], note: q.t === 'order' ? 'Слова верные, порядок другой.' : q.hint || '' };
  const s = soft(v), near = q.a.find(a => soft(a) === s); if (near) return { ok: true, note: 'Верно. Обратите внимание на написание: ' + near };
  const V = s.split(' '), W = x.split(' '); let best = null;
  for (const a of q.a) { const A = soft(a).split(' '), B = nrm(a).split(' ');
    if (A.length === V.length && A.slice().sort().join() === V.slice().sort().join()) return { ok: false, sk: [], note: 'Слова верные, порядок другой.' };
    const miss = B.filter((_, i) => !V.includes(A[i])), extra = W.filter((_, i) => !A.includes(V[i])), n = miss.length + extra.length; if (!best || n < best.n) best = { n, miss, extra }; }
  const { miss, extra } = best, note = miss.length === 1 && extra.length === 1 ? `Вместо ${extra[0]} нужно ${miss[0]}.` : miss.length && !extra.length ? `Не хватает: ${miss.join(', ')}.` : !miss.length && extra.length ? `Лишнее: ${extra.join(', ')}.` : '';
  return { ok: false, sk: [], note: [note, q.hint].filter(Boolean).join(' ') };
};
/* сборка темы */
const E = X.E = {};
E.ex = l => `<ul class="kx">${l.map(([t, r]) => `<li><b lang="${K.L}">${t}</b><span>${r}</span></li>`).join('')}</ul>`;
E.hi = C.mark;
/* правило: абзацы простым текстом, # заголовок, - пункт, > хинди = перевод, | таблица, ! выноска; деванагари выделяется сама */
E.md = s => { const out = []; let ul = [], ex = [], tb = [], box = [];
  const flush = () => { if (ul.length) out.push(`<ul>${ul.map(x => `<li>${E.hi(x)}</li>`).join('')}</ul>`); if (ex.length) out.push(E.ex(ex)); if (tb.length) out.push(`<div class="tw"><table>${tb.map((r, i) => `<tr>${r.map(c => i ? `<td>${E.hi(c)}</td>` : `<th>${E.hi(c)}</th>`).join('')}</tr>`).join('')}</table></div>`); if (box.length) out.push(`<div class="spr"><h3>${E.hi(box[0])}</h3>${box.slice(1).map(p => `<p>${E.hi(p)}</p>`).join('')}</div>`); ul = []; ex = []; tb = []; box = []; };
  let was = ''; for (const l of lines(s)) { const c = '#->|!@'.includes(l[0]) && l[1] === ' ' ? l[0] : 'p', b = l.slice(2).trim(); if (c !== was) flush(); was = c;
    if (c === '#') out.push(`<h3>${E.hi(b)}</h3>`); else if (c === '-') ul.push(b); else if (c === '>') ex.push(two(b, ' = ')); else if (c === '|') tb.push(b.split('|').map(x => x.trim())); else if (c === '!') box.push(b); else if (c === '@') { const [src, cap = ''] = b.split(' | '), [txt, by = ''] = cap.split(' © '); out.push(`<figure class="kimg kphoto"><img src="${src}" alt="" loading="lazy" data-act="kZoomImg">${cap ? `<figcaption>${E.hi(txt)}${by ? `<small>Фото: ${by}</small>` : ''}</figcaption>` : ''}</figure>`); } else out.push(`<p>${E.hi(l)}</p>`); }
  flush(); return out.join('\n').replace(/([Пп]о)-русски/g, '$1\u2011русски'); };
E.words = s => lines(s).map(l => { const [a, r] = two(l, ' = '), [ru, ex, note] = r.split(' ; ').map(nfc), [w, ...alt] = a.split(' / ').map(nfc); return [w, ru, alt.length ? alt : undefined, ex || '', note === 'm' ? 'мужской род' : note === 'f' ? 'женский род' : note || '']; });
E.rule = (t, s, bk) => ({ k: 'rule', t, bk, html: E.md(s) });
E.w = (s, t) => ({ k: 'words', t: t || 'Слова карточками', list: E.words(s) });
E.tab = (t, task, head, rows) => ({ k: 'form', form: 'tab', t, task, head, rows });
E.cloze = (t, task, tx) => ({ k: 'form', form: 'cloze', t, task, tx: lines(tx) });
E.sort = (t, task, cols, items) => ({ k: 'form', form: 'sort', t, task, cols, items: shuf(cols.flatMap((_, i) => nfc(items[i]).split(/\s*,\s*/).map(w => [w, i]))) });
E.text = (t, tx, qs) => ({ k: 'text', t, tx: lines(tx), qs: lines(qs).map(l => { const [q, r] = two(l, ' => '), o = r.split('|').map(nfc); return [q, [o[0]], o]; }) });
E.dlg = (t, s) => ({ k: 'dlg', t, lines: lines(s).map(l => { const [a, b] = two(l, ': '); if (a !== '—') return [a, b]; const [ru, hi] = two(b, ' = '); return ['', ru, hi.split(' // ').map(nfc)]; }) });
E.free = (t, task, sample) => ({ k: 'free', t, task, sample: nfc(sample) });
/* глава для чтения (сюжетные курсы): строки — абзацы; [слово|подсказка] — перевод по нажатию; строка в скобках — ремарка по-русски;
   «Имя: реплика» — имя жирным; после строки --- идёт перевод. Кнопка «Послушать» читает текст голосом устройства (kReadSay в app.js) */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), unG = s => s.replace(/\[([^\]|]+)\|[^\]]+\]/g, '$1');
E.read = (t, src) => {
  const [txt, ru = ''] = src.split(/\n\s*---\s*\n/), word = p => esc(p).replace(/\[([^\]|]+)\|([^\]]+)\]/g, (_, w, g) => `<span class="lgw" data-act="kGloss" data-g="${g.trim()}">${w}</span>`);
  const line = p => /^\(.*\)$/.test(p) ? `<p class="kst" lang="ru">${esc(p.slice(1, -1))}</p>` : (m => m ? `<p><b>${esc(m[1])}:</b> ${word(m[2])}</p>` : `<p>${word(p)}</p>`)(p.match(/^([^:[(]{2,24}): (.*)$/));
  const html = `<p class="sm mut">Слова с точечным подчёркиванием можно нажать: появится перевод. Остальное вы уже знаете.</p><div class="row"><button class="btn" data-act="kReadSay">Послушать</button><button class="btn ghost" data-act="kReadStop">Стоп</button></div><div class="lread kcl" lang="${K.L}">${lines(txt).map(line).join('')}</div>`
    + (ru ? `<details class="ltr"><summary>Перевод</summary>${lines(ru).map(p => `<p>${esc(p)}</p>`).join('')}</details>` : '');
  return { k: 'rule', t, btn: 'Прочитано, дальше', html, plain: lines(txt).filter(p => !/^\(.*\)$/.test(p)).map(unG) };
};
/* вопросы к главе: «вопрос => верный | неверный | …» — выбор; «вопрос => ответ // другой верный» — ответ вписывают */
E.qs = (t, R, src) => { const T = E.text(t, R.plain.join('\n'), ''); T.qs = lines(src).map(l => { const i = l.indexOf(' => '), q = l.slice(0, i).trim(), r = l.slice(i + 4); return r.includes(' | ') ? [q, [r.split(' | ')[0].trim()], r.split(' | ').map(nfc)] : [q, r.split(' // ').map(nfc)]; }); return T; };
E.culture = (t, s) => ({ ...E.rule(t, s), btn: 'Дальше' });
const KIND = { S: null, T: 'T', R: 'R', P: 'P' };
E.bank = (id, hint, banks) => { const B = BANK[id] = BANK[id] || {}; Object.entries(banks).forEach(([n, b]) => { const k = Object.keys(b).find(x => x !== 'hint' && x !== 'nh'); B[n] = { k, l: parse[k](b[k]), hint: b.hint || hint, nh: b.nh }; }); };
/* 'a:gap,spot p' → ['id.a.gap', 'id.a.spot', 'id.p.P'] */
E.gens = (id, s) => s.split(/\s+/).flatMap(x => { const [n, t] = x.split(':'), b = BANK[id][n]; if (!b) throw new Error(id + ' нет банка ' + n); return (KIND[b.k] ? [KIND[b.k]] : t.split(',')).map(k => `${id}.${n}.${k}`); });
E.note = (note, t) => ({ k: 'note', t: t || 'В тетрадь', note });
E.copy = (t, h, copy) => ({ k: 'note', t, h, copy });
E.d = (t, n, g) => ({ k: 'drill', t, n, gens: g });
E.theme = o => {
  E.bank(o.id, o.hint, o.banks); K.SK[o.id] = o.sk || o.t;
  const les = o.les.map(L => ({ t: L.t, s: [...L.s, ...(L.note ? [E.note(L.note)] : [])].map(s => typeof s.gens === 'string' ? { ...s, gens: E.gens(o.id, s.gens) } : s.note ? { ...s, gid: o.id } : s) }));
  les.push({ t: 'Проверка темы', s: [{ k: 'test', t: 'Проверка темы', n: 20, gens: E.gens(o.id, o.test) }] });
  const T = { id: o.id, t: o.t, d: o.d, can: o.can, words: les.flatMap(L => L.s).flatMap(s => s.list || []), les };
  K.themes[o.id] = T; return T;
};
/* добавить шаги в конец занятия готовой темы: отметки о пройденном не сдвигаются */
E.more = (id, l, ...steps) => { const T = K.themes[id]; steps.forEach(s => { const x = typeof s.gens === 'string' ? { ...s, gens: E.gens(id, s.gens) } : s.note ? { ...s, gid: id } : s; T.les[l].s.push(x); if (x.list) T.words = T.words.concat(x.list); }); };
};
if (window.KURSHI) {
const K = window.KURSHI, nfc = s => s.normalize('NFC').trim();
/* равнозначные слова: принимаем любое из пары */
const SYN = Object.entries({ पुस्तक: 'किताब', महिला: 'औरत', मित्र: 'दोस्त', वक़्त: 'समय', प्रतीक्षा: 'इंतज़ार', मुश्किल: 'कठिन', सहायता: 'मदद', कृपया: '', ज़रा: '', मुझको: 'मुझे', तुझको: 'तुझे', हमको: 'हमें', तुमको: 'तुम्हें', इसको: 'इसे', उसको: 'उसे', इनको: 'इन्हें', उनको: 'उन्हें', किसको: 'किसे', हिन्दी: 'हिंदी', गयी: 'गई', गयीं: 'गईं', गये: 'गए', आये: 'आए', आयी: 'आई', आयीं: 'आईं', छः: 'छह', छे: 'छह', रुपए: 'रुपये', चाहिये: 'चाहिए', लिये: 'लिए', कीजिये: 'कीजिए', दीजिये: 'दीजिए', लीजिये: 'लीजिए', सप्ताह: 'हफ़्ता', ट्रेन: 'गाड़ी', रेलगाड़ी: 'गाड़ी' }).map(([a, b]) => [nfc(a), nfc(b)]);
const SY = new Map(SYN), nrm = s => K.clean(s).split(' ').map(w => SY.has(w) ? SY.get(w) : w).filter(Boolean).join(' ');
const soft = s => nrm(s).normalize('NFD').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902').replace(/[नमङञण]\u094d(?=[क-म])/g, '\u0902');
const lat = /([\u0900-\u097F\u200c\u200d](?:[\u0900-\u097F\u200c\u200d …,-]*[\u0900-\u097F\u200c\u200d])?[।?]?)/g;
window.KENGINE(K, { nrm, soft, mark: s => s.replace(lat, '<b lang="hi">$1</b>') });
}
