'use strict';
/* Связный курс турецкого: содержание тем и генератор заданий. Без интерфейса (он в app.js, раздел «курс»).
   Формы слов строятся по правилам, поэтому задания собираются из любых слов словаря N. */
(() => {
const BACK = 'aıou', FRONT = 'eiöü', VOW = BACK + FRONT, HARD = 'fstkçşhp';
const low = s => String(s).toLocaleLowerCase('tr');
const lastV = w => [...low(w)].reverse().find(c => VOW.includes(c)) || 'e';
const isBack = w => BACK.includes(lastV(w));
const isHard = w => HARD.includes(low(w).slice(-1));
const isName = w => /^[A-ZÇĞİÖŞÜ]/.test(w);
const loc = w => w + (isName(w) ? "'" : '') + (isHard(w) ? 't' : 'd') + (isBack(w) ? 'a' : 'e');
const miOf = w => ({ a: 'mı', ı: 'mı', e: 'mi', i: 'mi', o: 'mu', u: 'mu', ö: 'mü', ü: 'mü' })[lastV(w)];
const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
const capR = s => s.charAt(0).toUpperCase() + s.slice(1);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* места: слово → «где» по-русски */
const P = { ev: 'дома', okul: 'в школе', sınıf: 'в классе', ofis: 'в офисе', oda: 'в комнате', mutfak: 'на кухне', bahçe: 'в саду', hastane: 'в больнице', koridor: 'в коридоре', kantin: 'в столовой', masa: 'на столе', sandalye: 'на стуле', dolap: 'в шкафу', raf: 'на полке', çanta: 'в сумке', kutu: 'в коробке', duvar: 'на стене', yatak: 'на кровати', otobüs: 'в автобусе', tramvay: 'в трамвае', uçak: 'в самолёте', park: 'в парке', otel: 'в отеле', sokak: 'на улице', kafe: 'в кафе', market: 'в магазине', banka: 'в банке', eczane: 'в аптеке', köy: 'в деревне', araba: 'в машине', kütüphane: 'в библиотеке', lokanta: 'в ресторане', bavul: 'в чемодане', gemi: 'на корабле', tren: 'в поезде', durak: 'на остановке', İstanbul: 'в Стамбуле', Ankara: 'в Анкаре', Türkiye: 'в Турции', Moskova: 'в Москве', Londra: 'в Лондоне', Paris: 'в Париже' };
/* предметы: слово → [есть что, нет чего] */
const N = { kitap: ['книга', 'книги'], defter: ['тетрадь', 'тетради'], kalem: ['ручка', 'ручки'], anahtar: ['ключ', 'ключа'], telefon: ['телефон', 'телефона'], bilgisayar: ['компьютер', 'компьютера'], gazete: ['газета', 'газеты'], gözlük: ['очки', 'очков'], bardak: ['стакан', 'стакана'], tabak: ['тарелка', 'тарелки'], şemsiye: ['зонт', 'зонта'], para: ['деньги', 'денег'], çiçek: ['цветок', 'цветка'], harita: ['карта', 'карты'], ayna: ['зеркало', 'зеркала'], saat: ['часы', 'часов'], resim: ['картина', 'картины'], kedi: ['кошка', 'кошки'], bilet: ['билет', 'билета'], yastık: ['подушка', 'подушки'], çanta: ['сумка', 'сумки'], televizyon: ['телевизор', 'телевизора'], klima: ['кондиционер', 'кондиционера'], projektör: ['проектор', 'проектора'], kahve: ['кофе', 'кофе'], çay: ['чай', 'чая'] };
/* что где бывает, чтобы фразы были осмысленными */
const PN = { masa: 'kitap defter kalem bilgisayar gazete çiçek bardak telefon', çanta: 'anahtar kitap telefon para şemsiye bilet gözlük kalem', dolap: 'tabak bardak şemsiye çanta', raf: 'kitap saat çiçek gazete gözlük', duvar: 'resim harita saat ayna', yatak: 'yastık kedi kitap telefon', oda: 'bilgisayar ayna televizyon klima', mutfak: 'tabak bardak çay kahve', sandalye: 'kedi gazete çanta', sınıf: 'harita projektör klima bilgisayar', kutu: 'kalem anahtar para gözlük', bavul: 'şemsiye kitap gözlük', ofis: 'bilgisayar telefon klima kahve', araba: 'şemsiye telefon harita çanta' };
const pairs = Object.entries(PN).flatMap(([p, l]) => l.split(' ').map(n => [p, n]));
const WHO = [['bende', 'у меня'], ['sende', 'у тебя'], ['onda', 'у него'], ['bizde', 'у нас'], ['sizde', 'у вас'], ['onlarda', 'у них'], ["Ali'de", 'у Али'], ["Ayşe'de", 'у Айше'], ["Murat'ta", 'у Мурата'], ["Elif'te", 'у Элиф']];
const CARRY = ['anahtar', 'telefon', 'kitap', 'şemsiye', 'bilet', 'para', 'çanta', 'gözlük'];

const SK = {
  ae: '-da или -de', dt: '-da или -ta', ord: 'Книга на столе или на столе есть книга', var: 'Есть и нет: var, yok',
  mi: 'Вопрос с mı, mi, mu', neg: 'Не там: değil', per: 'У кого: bende, sende, onda', w: 'Слова',
  sit: 'Приветствия и вежливость', nm: 'Имена: adım, adın', how: 'Как дела', let: 'Буквы и звуки', pl: 'Много: -lar или -ler', li: 'С чем: -lı, -li, -lu, -lü', dem: 'Это: bu, şu, bunlar', adj: 'Какой: место прилагательного',
};

/* одно задание: {t:'type|pick|order|listen', h, q, ru, a:[верные], sk:[навыки], ws:[слова]} */
const wl = (...w) => w;
const G = {
  loc: ([p]) => ({ t: 'type', h: 'Поставьте слово в нужную форму', q: p, ru: P[p], a: [loc(p)], sk: ['ae', 'dt'], ws: [p] }),
  locPick: ([p]) => { const s = p + (isName(p) ? "'" : ''); return { t: 'pick', h: 'Какая форма верная?', q: p, ru: P[p], a: [loc(p)], o: ['da', 'de', 'ta', 'te'].map(x => s + x), sk: ['ae', 'dt'], ws: [p] }; },
  is: ([p, n]) => ({ t: 'type', h: 'Скажите по-турецки', ru: `${capR(N[n][0])} ${P[p]}.`, a: [`${cap(n)} ${loc(p)}`], sk: ['ord', 'ae', 'dt'], ws: [p, n] }),
  va: ([p, n]) => ({ t: 'type', h: 'Скажите по-турецки', ru: `${capR(P[p])} есть ${N[n][0]}.`, a: [`${cap(loc(p))} ${n} var`, `${cap(loc(p))} bir ${n} var`], sk: ['var', 'ord', 'ae', 'dt'], ws: [p, n] }),
  yo: ([p, n]) => ({ t: 'type', h: 'Скажите по-турецки', ru: `${capR(P[p])} нет ${N[n][1]}.`, a: [`${cap(loc(p))} ${n} yok`], sk: ['var', 'ord', 'ae', 'dt'], ws: [p, n] }),
  qva: ([p, n]) => ({ t: 'type', h: 'Спросите по-турецки', ru: `${capR(P[p])} есть ${N[n][0]}?`, a: [`${cap(loc(p))} ${n} var mı`, `${cap(loc(p))} bir ${n} var mı`], end: '?', sk: ['mi', 'var', 'ae', 'dt'], ws: [p, n] }),
  qis: ([p, n]) => ({ t: 'type', h: 'Спросите по-турецки', ru: `${capR(N[n][0])} ${P[p]}?`, a: [`${cap(n)} ${loc(p)} ${miOf(loc(p))}`], end: '?', sk: ['mi', 'ord', 'ae', 'dt'], ws: [p, n] }),
  qwh: ([, n]) => ({ t: 'type', h: 'Спросите по-турецки', ru: `Где ${N[n][0]}?`, a: [`${cap(n)} nerede`, `Nerede ${n}`], end: '?', sk: ['ord'], ws: [n] }),
  neg: ([p, n]) => ({ t: 'type', h: 'Скажите по-турецки', ru: `${capR(N[n][0])} не ${P[p]}.`, a: [`${cap(n)} ${loc(p)} değil`], sk: ['neg', 'ae', 'dt'], ws: [p, n] }),
  but: ([p, n]) => { const p2 = rnd(pairs.filter(x => x[1] === n && x[0] !== p).map(x => x[0])); if (!p2) return G.neg([p, n]); return { t: 'type', h: 'Скажите по-турецки', ru: `${capR(N[n][0])} не ${P[p]}, а ${P[p2]}.`, a: [`${cap(n)} ${loc(p)} değil, ${loc(p2)}`], sk: ['neg', 'ae', 'dt'], ws: [p, p2, n] }; },
  ans: ([p, n]) => ({ t: 'type', h: `Ответьте: ${P[p]}`, q: `${cap(n)} nerede?`, a: [`${cap(loc(p))}`, `${cap(n)} ${loc(p)}`], sk: ['ae', 'dt'], ws: [p, n] }),
  ansNo: ([p, n]) => ({ t: 'type', h: 'Ответьте полной фразой: нет, нету', q: `${cap(loc(p))} ${n} var mı?`, a: [`Hayır, ${loc(p)} ${n} yok`, `${cap(loc(p))} ${n} yok`, 'Hayır, yok'], sk: ['var', 'ae', 'dt'], ws: [p, n] }),
  toQ: ([p, n], only) => { const v = only || Math.random() < .5, s = v ? `${cap(loc(p))} ${n} var` : `${cap(n)} ${loc(p)}`; return { t: 'type', h: 'Превратите в вопрос', q: s + '.', a: [`${s} ${v ? 'mı' : miOf(loc(p))}`], end: '?', sk: ['mi'], ws: [p, n] }; },
  toQv: x => G.toQ(x, true),
  toNo: ([p, n]) => { const v = Math.random() < .5, s = `${cap(v ? loc(p) : n)} ${v ? n : loc(p)}`; return { t: 'type', h: 'Скажите наоборот: нет или не там', q: v ? s + ' var.' : s + '.', a: [v ? s + ' yok' : s + ' değil'], sk: ['neg', 'var'], ws: [p, n] }; },
  err: ([p, n]) => { const ok = `${cap(n)} ${loc(p)}`, f = loc(p), hardBad = Math.random() < .5; const bad = hardBad ? f.slice(0, -2) + (f.slice(-2, -1) === 'd' ? 't' : 'd') + f.slice(-1) : f.slice(0, -1) + (f.slice(-1) === 'a' ? 'e' : 'a'); return { t: 'type', h: 'Здесь одна ошибка. Напишите фразу правильно', q: `${cap(n)} ${bad}.`, a: [ok], sk: [hardBad ? 'dt' : 'ae'], ws: [p, n] }; },
  ord: ([p, n]) => { const k = rnd(['va', 'qva', 'is']), g = G[k]([p, n]); return { ...g, t: 'order', h: 'Соберите фразу', a: g.a.map(x => x.replace(',', '')) }; },
  ear: ([p, n]) => { const g = G[rnd(['is', 'va', 'yo', 'qva'])]([p, n]); return { ...g, t: 'listen', h: 'Послушайте и запишите', ru: '', tr: g.ru, a: [g.a[0]] }; },
  per: ([, n]) => { const [w, r] = rnd(WHO); return { t: 'type', h: 'Скажите по-турецки', ru: `${capR(N[n][0])} ${r}.`, a: [`${cap(n)} ${w}`], sk: ['per'], ws: [n] }; },
  perQ: ([, n]) => { if (Math.random() < .4) return { t: 'type', h: 'Спросите по-турецки', ru: `У кого ${N[n][0]}?`, a: [`${cap(n)} kimde`, `Kimde ${n}`], end: '?', sk: ['per'], ws: [n] }; const [w, r] = rnd(WHO); return { t: 'type', h: 'Спросите по-турецки', ru: `${capR(N[n][0])} ${r}?`, a: [`${cap(n)} ${w} ${miOf(w)}`], end: '?', sk: ['per', 'mi'], ws: [n] }; },
  perN: ([, n]) => { const [w, r] = rnd(WHO); let x = rnd(WHO); if (x[0] === w) x = WHO.find(y => y[0] !== w); return { t: 'type', h: 'Скажите по-турецки', ru: `${capR(N[n][0])} не ${r}, а ${x[1]}.`, a: [`${cap(n)} ${w} değil, ${x[0]}`], sk: ['per', 'neg'], ws: [n] }; },
};
const PER = ['per', 'perQ', 'perN'];
/* какие задания тренируют навык */
const BY = { ae: ['loc', 'ans', 'err'], dt: ['loc', 'ans', 'err'], ord: ['is', 'va', 'ord', 'qwh'], var: ['va', 'yo', 'ansNo', 'toNo'], mi: ['qva', 'qis', 'toQ', 'toQv'], neg: ['neg', 'but', 'toNo'], per: PER };

/* доля верных среди последних ответов; мало данных — считаем средним */
const acc = h => !h || h.length < 3 ? .6 : h.reduce((s, x) => s + x, 0) / h.length;
/* gens — разрешённые виды; o: {h: история навыков, bad: слова с ошибками, known: слова из карточек, ear: есть озвучка} */
function make(gens, n, o) {
  o = o || {}; const H = o.h || {}, bad = o.bad || {}, known = o.known || new Set(), out = [], used = new Set(); let last = '';
  gens = gens.filter(g => !/^ear/.test(g) || o.ear);
  const skip = o.skip || new Set(), prs = pairs.filter(x => !skip.has(x[0]) && !skip.has(x[1])), carry = CARRY.filter(w => !skip.has(w));
  const wG = g => { const s = Object.keys(BY).filter(k => BY[k].includes(g)); return 1 + (s.length ? 4 * Math.max(...s.map(k => 1 - acc(H[k]))) : 1); };
  const wP = w => (bad[w] ? 5 : 1) + (known.has(low(w)) ? 2 : 0);
  const pick = (a, w) => { const ws = a.map(w), t = ws.reduce((x, y) => x + y, 0); let r = Math.random() * t; for (let i = 0; i < a.length; i++) { r -= ws[i]; if (r <= 0) return a[i]; } return a[a.length - 1]; };
  for (let i = 0; out.length < n && i < n * 40; i++) {
    const pool = gens.length > 1 ? gens.filter(g => g !== last) : gens, g = pick(pool, wG);
    let arg;
    if (SRC[g]) { const l = SRC[g].filter(x => !srcW(g, x).some(w => skip.has(w))); if (!l.length) continue; arg = pick(l, x => srcW(g, x).reduce((a, w) => a + wP(w), 1)); }
    else if (/^loc/.test(g)) { const all = Object.keys(P), hard = i % 2 === 0; arg = [pick(all.filter(w => isHard(w) === hard), wP)]; }
    else if (PER.includes(g)) { if (!carry.length) continue; arg = ['', pick(carry, wP)]; }
    else if (!prs.length) continue;
    else arg = pick(prs, x => wP(x[0]) + wP(x[1]));
    const q = G[g](arg, undefined, skip), key = (q.t === 'order' ? 'o' : '') + (q.ru || q.q) + q.a[0];
    if (used.has(key) || (out.length && q.ws.length && out[out.length - 1].ws[0] === q.ws[0])) continue;
    if (!/^loc/.test(g) && q.ws.some(w => skip.has(w))) continue;
    used.add(key); last = g; out.push({ ...q, g });
  }
  return out;
}
/* проверка ответа: строгая, с объяснением причины. sk — какой навык подвёл */
const clean = s => low(s).replace(/̇/g, '').replace(/[’`´‘]/g, "'").replace(/[.!?;:"«»…,]/g, ' ').replace(/\s+/g, ' ').trim();
const flat = s => clean(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const ON = { ben: 1, sen: 1, on: 1, biz: 1, siz: 1, onlar: 1 };
function why(g, e) {
  if (g === e) return null;
  if (/^m[ıiuü]$/.test(e)) return ['mi', `Нужна частица «${e}»: она подстраивается под последнюю гласную предыдущего слова.`];
  if (/^(var|yok)$/.test(e)) return ['var', 'var — есть, yok — нет.'];
  if (e === 'değil' && flat(g) !== flat(e)) return ['neg', '«Не» здесь — это değil, оно стоит после слова, которое отрицаем.'];
  const m = e.match(/^(.+?)('?)([dt])([ae])$/);
  if (m) {
    const stem = m[1], x = g.replace("'", '').match(/^(.+)([dt])([ae])$/);
    if (e === 'onda' && g !== e) return ['per', 'o + da даёт onda: появляется n.'];
    if (g.replace("'", '') === stem) return [ON[stem] ? 'per' : 'ae', `Не хватает окончания: ${e}.`];
    if (x && x[1] === stem) {
      if (x[3] !== m[4]) return ['ae', `Последняя гласная в «${stem}» — ${lastV(stem)}, поэтому -${m[3]}${m[4]}.`];
      if (x[2] !== m[3]) return ['dt', m[3] === 't' ? `«${stem}» кончается на глухую ${stem.slice(-1)}, поэтому -t${m[4]}.` : `«${stem}» кончается не на глухую согласную, поэтому -d${m[4]}.`];
    }
  }
  const z = e.match(/^(.+)(l[ae]r)$/), y = e.match(/^(.+)l([ıiuü])$/);
  if (z && PLR[z[1]] && g !== z[1] + z[2]) { if (g === z[1]) return ['pl', `Не хватает окончания: ${e}.`]; if (/l[ae]r$/.test(g) && g.slice(0, -3) === z[1]) return ['pl', `Последняя гласная в «${z[1]}» — ${lastV(z[1])}, поэтому -${z[2]}.`]; }
  if (y && LIR[y[1]]) { if (g === y[1]) return ['li', `«С чем-то» требует окончания: ${e}.`]; if (g.slice(0, -1) === y[1] + 'l') return ['li', `Последняя гласная в «${y[1]}» — ${lastV(y[1])}, а ${NOTE[y[2]]} нужно -l${y[2]}.`]; }
  if (flat(g) === flat(e)) return ['w', `Проверьте буквы: ${e}.`];
  return ['w', ''];
}
function check(v, q) {
  const x = clean(v); if (!x) return { ok: false, sk: [], note: '' };
  if (q.a.some(a => clean(a) === x)) return { ok: true };
  if (q.a.some(a => clean(a).replace(/'/g, '') === x.replace(/'/g, ''))) return { ok: true, note: 'Верно. У имён и названий перед окончанием ставится апостроф: ' + q.a[0] };
  let best = null;
  for (const a of q.a) {
    const E = clean(a).split(' '), X = x.split(' ');
    if (E.length === X.length && E.slice().sort().join() === X.slice().sort().join()) { best = { n: 0, sk: [/^(adj|sit|nm|how|dem|li)$/.test((q.sk || [])[0]) ? q.sk[0] : 'ord'], note: /\b(var|yok)\b/.test(E.join(' ')) || E.some(w => /[dt][ae]$/.test(w)) ? 'Слова верные, порядок другой. Место в начале и var в конце: «на столе есть книга». Предмет в начале: «книга на столе».' : 'Слова верные, порядок другой: ' + a + '.' }; break; }
    if (E.length === X.length) {
      const d = E.map((e, i) => why(X[i], e)).filter(Boolean), r = { n: d.length, sk: [...new Set(d.map(y => y[0]))], note: d.map(y => y[1]).filter(Boolean).join(' ') };
      if (!best || r.n < best.n) best = r;
    } else if (!best) {
      const miss = E.filter(e => !X.includes(e)), k = miss.find(e => /^m[ıiuü]$/.test(e)) ? ['mi', 'В вопросе не хватает частицы mı, mi, mu или mü.'] : miss.find(e => /^(var|yok)$/.test(e)) ? ['var', 'В конце нужно var или yok.'] : miss.includes('değil') ? ['neg', 'Не хватает değil: оно стоит после слова, которое отрицаем.'] : null;
      best = { n: 9, sk: k ? [k[0]] : [], note: k ? k[1] : '' };
    }
  }
  return { ok: false, sk: best.sk, note: best.note };
}

/* ---------- темы 1–3: материал и задания ---------- */
const pick3 = (right, all) => shuf([right, ...shuf([...new Set(all)].filter(x => x !== right)).slice(0, 3)]);
/* ситуации: [что происходит, верные ответы, слова] */
const SIT = [
  ['Утро. Вы спустились на завтрак в отеле. Поздоровайтесь.', ['Günaydın'], 'günaydın'], ['День. Вы вошли в аптеку. Поздоровайтесь вежливо.', ['İyi günler', 'Merhaba'], 'iyi günler'],
  ['Вечер. Вы пришли в ресторан. Поздоровайтесь.', ['İyi akşamlar', 'Merhaba'], 'iyi akşamlar'], ['Поздний вечер. Все идут спать. Что скажете?', ['İyi geceler'], 'iyi geceler'],
  ['Вы встретили знакомого. Скажите «привет».', ['Merhaba', 'Selam'], 'merhaba'], ['Вы уходите, а друг остаётся. Попрощайтесь.', ['Hoşça kal', 'Görüşürüz', 'Hoşça kalın'], 'hoşça kal'],
  ['Гость уходит, вы остаётесь дома. Попрощайтесь.', ['Güle güle', 'Görüşürüz'], 'güle güle'], ['Завтра вы снова встретитесь. Скажите «увидимся».', ['Görüşürüz'], 'görüşürüz'],
  ['Вам подали чай. Поблагодарите.', ['Teşekkürler', 'Teşekkür ederim', 'Sağ olun', 'Sağ ol'], 'teşekkürler'], ['Вам сказали «Teşekkürler». Что ответите?', ['Rica ederim'], 'rica ederim'],
  ['Вы случайно задели прохожего. Извинитесь.', ['Pardon', 'Özür dilerim'], 'pardon'], ['Вы просите счёт и хотите добавить «пожалуйста».', ['Lütfen'], 'lütfen'],
  ['Гости вошли к вам в дом. Что скажет хозяин?', ['Hoş geldiniz'], 'hoş geldiniz'], ['Вам сказали «Hoş geldiniz». Что ответите?', ['Hoş bulduk'], 'hoş bulduk'],
  ['Вы пропускаете человека вперёд или подаёте ему чай.', ['Buyurun'], 'buyurun'],
];
const NAMES = ['Ali', 'Murat', 'Ayşe', 'Elif'];
/* имена: [по-русски, ответы, вопрос ли, слова] */
const NM = [
  // каждая модель один раз: Hanna 22.12 «зачем десяток предложений „меня зовут“, где отличается только имя»
  ['Меня зовут Али.', ['Adım Ali', 'Benim adım Ali'], 0], ['Я Айше.', ['Ben Ayşe'], 0], ['Её зовут Элиф.', ['Adı Elif', 'Onun adı Elif'], 0],
  ['Привет! Я Мурат. А тебя как зовут?', ['Merhaba! Ben Murat. Adın ne', 'Merhaba! Ben Murat. Senin adın ne'], 1],
  ['Здравствуйте! Меня зовут Элиф. Приятно познакомиться.', ['Merhaba! Adım Elif. Memnun oldum', 'Merhaba! Benim adım Elif. Memnun oldum'], 0],
  ['Меня зовут Айше. А вас?', ['Adım Ayşe. Ya siz', 'Adım Ayşe. Sizin adınız ne', 'Adım Ayşe. Adınız ne', 'Benim adım Ayşe. Ya siz'], 1],
  ['Мурат, приятно познакомиться!', ['Memnun oldum, Murat', 'Murat, memnun oldum'], 0],
  ['Как тебя зовут?', ['Adın ne', 'Senin adın ne'], 1], ['Как вас зовут?', ['Adınız ne', 'Sizin adınız ne'], 1], ['Как его зовут?', ['Adı ne', 'Onun adı ne'], 1], ['Приятно познакомиться.', ['Memnun oldum'], 0], ['Мне тоже приятно.', ['Ben de memnun oldum', 'Ben de'], 0],
];
const HOW = [
  ['Как дела? (другу)', ['Nasılsın'], 1], ['Как у вас дела?', ['Nasılsınız'], 1], ['У меня всё хорошо.', ['İyiyim', 'Ben iyiyim'], 0], ['У меня всё очень хорошо.', ['Çok iyiyim', 'Ben çok iyiyim'], 0], ['Неплохо.', ['Fena değil'], 0],
  ['Спасибо, хорошо.', ['Teşekkürler, iyiyim', 'İyiyim, teşekkürler', 'Teşekkür ederim, iyiyim', 'İyiyim, teşekkür ederim'], 0], ['Хорошо. А у тебя?', ['İyiyim. Ya sen', 'İyiyim. Sen nasılsın'], 1], ['Хорошо. А у вас?', ['İyiyim. Ya siz', 'İyiyim. Siz nasılsınız'], 1],
  ['Неплохо. А у вас?', ['Fena değil. Ya siz', 'Fena değil. Siz nasılsınız'], 1], ['Я немного устал.', ['Biraz yorgunum', 'Ben biraz yorgunum'], 0], ['Я очень устал.', ['Çok yorgunum', 'Ben çok yorgunum'], 0], ['Мурат, как дела?', ['Murat, nasılsın', 'Nasılsın Murat'], 1],
];
/* звуки: [слово, как звучит, перевод] */
const SND = [['cam', 'джам', 'стекло'], ['çay', 'чай', 'чай'], ['şeker', 'шекер', 'сахар'], ['ışık', 'ышык', 'свет'], ['dağ', 'даа', 'гора'], ['göz', 'гёз', 'глаз'], ['süt', 'сют', 'молоко'], ['çocuk', 'чоджук', 'ребёнок'], ['kız', 'кыз', 'девочка'], ['yol', 'йол', 'дорога'], ['ağaç', 'аач', 'дерево'], ['köpek', 'кёпек', 'собака'], ['kuş', 'куш', 'птица'], ['ekmek', 'экмек', 'хлеб'], ['su', 'су', 'вода']];
const LET = [['дж', 'c', 'ç j ş'], ['ч', 'ç', 'c ş j'], ['ш', 'ş', 's ç j'], ['ж', 'j', 'c ş y'], ['ы', 'ı', 'i u ü'], ['и', 'i', 'ı ü e'], ['й', 'y', 'j i ğ'], ['ё в слове «мёд»', 'ö', 'o ü e'], ['ю в слове «люк»', 'ü', 'u ö i']];
const PLR = { ev: 'дома', masa: 'столы', kitap: 'книги', kalem: 'ручки', defter: 'тетради', araba: 'машины', kedi: 'кошки', elma: 'яблоки', arkadaş: 'друзья', gün: 'дни', çocuk: 'дети', kız: 'девочки', yol: 'дороги', ağaç: 'деревья', köpek: 'собаки', kuş: 'птицы', dağ: 'горы', göz: 'глаза' };
const plOf = w => w + (isBack(w) ? 'lar' : 'ler');
const v4 = w => ({ a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' })[lastV(w)];
const liOf = w => w + 'l' + v4(w);
const LIR = { şeker: 'с сахаром', limon: 'с лимоном', süt: 'с молоком', bal: 'с мёдом', peynir: 'с сыром', yumurta: 'с яйцом', et: 'с мясом', tuz: 'с солью' };
const FOOD = { çay: ['чай', 'şeker limon süt bal'], kahve: ['кофе', 'süt şeker'], çorba: ['суп', 'et yumurta'], ekmek: ['хлеб', 'peynir yumurta bal'] };
const foods = Object.entries(FOOD).flatMap(([f, [, l]]) => l.split(' ').map(x => [x, f]));
/* предметы и люди: [перевод, род: 0 м, 1 ж, 2 ср, 3 только мн., мн. число] */
const TH = { kitap: ['книга', 1, 'книги'], defter: ['тетрадь', 1, 'тетради'], kalem: ['ручка', 1, 'ручки'], çanta: ['сумка', 1, 'сумки'], telefon: ['телефон', 0, 'телефоны'], anahtar: ['ключ', 0, 'ключи'], bilgisayar: ['компьютер', 0, 'компьютеры'], ev: ['дом', 0, 'дома'], araba: ['машина', 1, 'машины'], masa: ['стол', 0, 'столы'], kapı: ['дверь', 1, 'двери'], pencere: ['окно', 2, 'окна'], lamba: ['лампа', 1, 'лампы'], fotoğraf: ['фотография', 1, 'фотографии'] };
const JOB = { doktor: 'врач', öğretmen: 'учитель', öğrenci: 'студент', garson: 'официант', turist: 'турист' };
const MEN = [['Ali', 'Али'], ['Murat', 'Мурат']];
const ADJ = { yeni: 'новый новая новое', eski: 'старый старая старое', büyük: 'большой большая большое', küçük: 'маленький маленькая маленькое', güzel: 'красивый красивая красивое', pahalı: 'дорогой дорогая дорогое', ucuz: 'дешёвый дешёвая дешёвое' };
const adjR = (a, n) => ADJ[a].split(' ')[TH[n][1]], thisR = n => ['Этот', 'Эта', 'Это'][TH[n][1]];
const AN = Object.keys(TH).flatMap(n => Object.keys(ADJ).map(a => [a, n]));
const say = (ru, a, sk, ws, x) => ({ t: 'type', h: x && x.end ? 'Спросите по-турецки' : 'Скажите по-турецки', ru, a, sk, ws, ...x });
const other = (o, w, skip) => rnd(Object.keys(o).filter(x => x !== w && !(skip && skip.has(x))));
Object.assign(G, {
  sit: ([ru, a, w]) => ({ t: 'type', h: 'Что вы скажете?', ru, a, sk: ['sit'], ws: [w] }),
  sitPick: ([ru, a, w], _, skip) => ({ t: 'pick', h: 'Что вы скажете?', ru, a, o: pick3(a[0], SIT.filter(x => !skip.has(x[2]) && !a.includes(x[1][0])).map(x => x[1][0])), sk: ['sit'], ws: [w] }),
  nm: ([ru, a, e]) => say(ru, a, ['nm'], [], e ? { end: '?' } : {}),
  how: ([ru, a, e]) => say(ru, a, ['how'], [], e ? { end: '?' } : {}),
  let: ([r, a, o]) => ({ t: 'pick', h: 'Какая это буква?', ru: `Звук «${r.split(' ')[0]}»${r.includes(' ') ? r.slice(r.indexOf(' ')) : ''}`, a: [a], o: shuf([a, ...o.split(' ')]), sk: ['let'], ws: [] }),
  snd: ([w, s, r]) => ({ t: 'type', h: 'Напишите турецкими буквами', ru: `«${s}», ${r}`, a: [w], sk: ['let'], ws: [w] }),
  earW: ([w, , r]) => ({ t: 'listen', h: 'Послушайте и запишите слово', ru: '', tr: capR(r), a: [w], sk: ['let'], ws: [w] }),
  pl: ([w]) => ({ t: 'type', h: 'Скажите во множественном числе', q: w, ru: PLR[w], a: [plOf(w)], sk: ['pl'], ws: [w] }),
  plPick: ([w]) => ({ t: 'pick', h: 'Какая форма верная?', q: w, ru: PLR[w], a: [plOf(w)], o: [w + 'lar', w + 'ler'], sk: ['pl'], ws: [w] }),
  li: ([w]) => ({ t: 'type', h: 'Поставьте слово в нужную форму', q: w, ru: LIR[w], a: [liOf(w)], sk: ['li'], ws: [w] }),
  liPick: ([w]) => ({ t: 'pick', h: 'Какая форма верная?', q: w, ru: LIR[w], a: [liOf(w)], o: ['lı', 'li', 'lu', 'lü'].map(x => w + x), sk: ['li'], ws: [w] }),
  liN: ([x, f]) => say(`${capR(FOOD[f][0])} ${LIR[x]}`, [`${cap(liOf(x))} ${f}`, `${cap(liOf(x))} bir ${f}`], ['li'], [x, f]),
  liO: ([x, f]) => ({ ...say(`${capR(FOOD[f][0])} ${LIR[x]}, пожалуйста.`, [`Bir ${liOf(x)} ${f} lütfen`, `${cap(liOf(x))} ${f} lütfen`, `${cap(liOf(x))} bir ${f} lütfen`], ['li'], [x, f]), h: 'Закажите в кафе' }),
  liQ: ([x]) => ({ ...say(`${capR(LIR[x])}?`, [`${cap(liOf(x))} ${miOf(liOf(x))}`], ['mi', 'li'], [x], { end: '?' }), h: 'Переспросите, как официант' }),
  bu: ([n]) => { const f = Math.random() < .3; return { ...say(`Это ${TH[n][0]}.`, [`${f ? 'Şu' : 'Bu'} ${n}`], ['dem'], [n]), h: f ? 'Вещь чуть дальше, вы на неё показываете' : 'Вещь рядом с вами' }; },
  buW: ([ru, a]) => say(ru, a, ['dem'], [], { end: '?' }),
  job: ([j]) => { const [t, r] = rnd(MEN); return say(`${r} ${JOB[j]}.`, [`${t} ${j}`], ['dem'], [j]); },
  jobW: ([j]) => say(`Кто ${JOB[j]}?`, [`Kim ${j}`, `${cap(j)} kim`], ['dem'], [j], { end: '?' }),
  buQ: ([n]) => say(`Это ${TH[n][0]}?`, [`Bu ${n} ${miOf(n)}`], ['mi'], [n], { end: '?' }),
  jobQ: ([j]) => { const [t, r] = rnd(MEN); return say(`${r} ${JOB[j]}?`, [`${t} ${j} ${miOf(j)}`], ['mi'], [j], { end: '?' }); },
  buN: ([n]) => say(`Это не ${TH[n][0]}.`, [`Bu ${n} değil`], ['neg'], [n]),
  buB: ([n], _, skip) => { const m = other(TH, n, skip); return say(`Это не ${TH[n][0]}, а ${TH[m][0]}.`, [`Bu ${n} değil, ${m}`], ['neg'], [n, m]); },
  jobB: ([j], _, skip) => { const [t, r] = rnd(MEN), m = other(JOB, j, skip); return say(`${r} не ${JOB[j]}, а ${JOB[m]}.`, [`${t} ${j} değil, ${m}`], ['neg'], [j, m]); },
  buP: ([n]) => say(`Это ${TH[n][2]}.`, [`Bunlar ${n}`], ['dem'], [n]),
  adj: ([a, n]) => say(`${capR(adjR(a, n))} ${TH[n][0]}`, [`${cap(a)} ${n}`, `${cap(a)} bir ${n}`], ['adj'], [a, n]),
  adjIs: ([a, n]) => say(`${thisR(n)} ${TH[n][0]} ${adjR(a, n)}.`, [`Bu ${n} ${a}`], ['adj'], [a, n]),
  adjA: ([a, n]) => say(`Это ${adjR(a, n)} ${TH[n][0]}.`, [`Bu ${a} bir ${n}`], ['adj'], [a, n]),
  adjQ: ([a, n]) => say(`${thisR(n)} ${TH[n][0]} ${adjR(a, n)}?`, [`Bu ${n} ${a} ${miOf(a)}`], ['mi', 'adj'], [a, n], { end: '?' }),
  adjO: x => ({ ...G[rnd(['adjIs', 'adjA', 'adjQ'])](x), t: 'order', h: 'Соберите фразу' }),
});
const one = o => Object.keys(o).map(w => [w]);
/* откуда брать материал: вид задания → [набор, слова набора] */
const SRC = { sit: SIT, sitPick: SIT, nm: NM, how: HOW, let: LET, snd: SND, earW: SND, pl: one(PLR), plPick: one(PLR), li: one(LIR), liPick: one(LIR), liQ: one(LIR), liN: foods, liO: foods, bu: one(TH), buQ: one(TH), buN: one(TH), buB: one(TH), buP: one(TH), buW: [['Что это?', ['Bu ne']], ['Кто это?', ['Bu kim']], ['Что вон там?', ['Şu ne', 'O ne']], ['Кто вон тот человек?', ['Şu kim', 'O kim']]], job: one(JOB), jobW: one(JOB), jobQ: one(JOB), jobB: one(JOB), adj: AN, adjIs: AN, adjA: AN, adjQ: AN, adjO: AN };
const srcW = (g, x) => /^sit/.test(g) ? [x[2]] : /^(snd|earW)$/.test(g) ? [x[0]] : /^(nm|how|let|buW)$/.test(g) ? [] : x;
const NOTE = { ü: 'после ö, ü', u: 'после o, u', i: 'после e, i', ı: 'после a, ı' };
Object.assign(BY, { sit: ['sit', 'sitPick'], nm: ['nm'], how: ['how'], let: ['let', 'snd', 'earW'], pl: ['pl', 'plPick'], li: ['li', 'liPick', 'liN', 'liO'], dem: ['bu', 'buW', 'buP', 'job', 'jobW'], adj: ['adj', 'adjIs', 'adjA', 'adjO'] });
BY.mi.push('liQ', 'buQ', 'jobQ', 'adjQ'); BY.neg.push('buN', 'buB', 'jobB');

const kx = l => `<ul class="kx">${l.map(([t, r]) => `<li><b lang="tr">${t}</b><span>${r}</span></li>`).join('')}</ul>`;
const tab = rows => `<div class="tw"><table>${rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table></div>`;

const T01 = {
  id: 't01', t: 'Знакомство и приветствия', can: 'Поздороваетесь и попрощаетесь в любое время дня, назовёте себя, спросите имя и как дела.',
  les: [
    { t: 'Здравствуйте и до свидания', s: [
      { k: 'words', t: 'Новые слова: приветствия', list: [['merhaba', 'Здравствуйте, привет'], ['günaydın', 'Доброе утро'], ['iyi günler', 'Добрый день'], ['iyi akşamlar', 'Добрый вечер'], ['iyi geceler', 'Спокойной ночи'], ['hoşça kal', 'Пока (говорит тот, кто уходит)'], ['güle güle', 'Пока (говорит тот, кто остаётся)'], ['görüşürüz', 'Увидимся']] },
      { k: 'rule', t: 'Когда что говорить', html: `
        <p><b lang="tr">Merhaba</b> подходит всегда: и другу, и продавцу, утром и вечером. Остальные приветствия привязаны ко времени дня.</p>
        ${tab([['Когда', 'Приветствие'], ['утром', '<b lang="tr">Günaydın</b>'], ['днём', '<b lang="tr">İyi günler</b>'], ['вечером', '<b lang="tr">İyi akşamlar</b>'], ['перед сном', '<b lang="tr">İyi geceler</b>']])}
        <h3>Два разных «пока»</h3>
        <p>По-турецки прощание зависит от того, кто уходит. Уходящий говорит <b lang="tr">hoşça kal</b> («оставайся с добром»), а тот, кто остаётся, отвечает <b lang="tr">güle güle</b> («иди с улыбкой»).</p>
        ${kx([['Hoşça kal!', 'Пока! (я ухожу)'], ['Güle güle!', 'Пока! (ты уходишь)'], ['Görüşürüz!', 'Увидимся! (могут сказать оба)']])}
        <h3>Нюансы</h3>
        <ul><li><b lang="tr">İyi günler</b> и <b lang="tr">iyi akşamlar</b> говорят и при встрече, и на прощание, например выходя из магазина.</li><li><b lang="tr">İyi geceler</b> только прощание. Входить с ним в ресторан нельзя.</li></ul>` },
      { k: 'drill', t: 'Что сказать?', n: 8, gens: ['sitPick'] },
      { k: 'words', t: 'Новые слова: вежливость', list: [['teşekkürler', 'Спасибо (коротко)', ['teşekkür ederim', 'sağ ol', 'sağ olun']], ['rica ederim', 'Не за что'], ['lütfen', 'Пожалуйста (просьба)'], ['pardon', 'Извините'], ['evet', 'Да'], ['hayır', 'Нет (ответ на вопрос)'], ['hoş geldiniz', 'Добро пожаловать'], ['hoş bulduk', 'Ответ на «добро пожаловать»'], ['buyurun', 'Прошу (когда подают или приглашают)']] },
      { k: 'drill', t: 'Ситуации', n: 12, gens: ['sit'] },
      { k: 'dlg', t: 'Диалог: утро после приезда', task: 'Вы — Мурат. Утром вы спускаетесь к завтраку, Хасан-бей накрывает на стол. Потом вы уходите в город.', lines: [
        ['Hasan', 'Günaydın!'], ['', 'Доброе утро!', ['Günaydın']], ['Hasan', 'Buyurun!'], ['', 'Спасибо!', ['Teşekkürler', 'Teşekkür ederim', 'Sağ olun', 'Sağ ol', 'Çok teşekkürler']],
        ['Hasan', 'Rica ederim.'], ['', 'Вы уходите: попрощайтесь.', ['Hoşça kal', 'Hoşça kalın', 'Görüşürüz', 'İyi günler', 'Görüşmek üzere']], ['Hasan', 'Güle güle!']] },
    ] },
    { t: 'Как вас зовут?', s: [
      { k: 'words', t: 'Новые слова: кто', list: [['ben', 'Я'], ['sen', 'Ты'], ['siz', 'Вы'], ['o', 'Он, она, оно'], ['biz', 'Мы'], ['onlar', 'Они'], ['ad', 'Имя', ['isim']], ['ne', 'Что'], ['kim', 'Кто'], ['ben de', 'Я тоже'], ['memnun oldum', 'Приятно познакомиться']] },
      { k: 'rule', t: 'Правило: adım, adın, adınız', html: `
        <h3>Личные местоимения</h3>
        <div class="tw"><table><tr><th colspan="2">Один</th><th colspan="2">Много</th></tr><tr><td><b lang="tr">ben</b></td><td>я</td><td><b lang="tr">biz</b></td><td>мы</td></tr><tr><td><b lang="tr">sen</b></td><td>ты</td><td><b lang="tr">siz</b></td><td>вы; вежливое «Вы»</td></tr><tr><td><b lang="tr">o</b></td><td>он, она, оно</td><td><b lang="tr">onlar</b></td><td>они</td></tr></table></div>
        <p>Рода в турецком нет: <b lang="tr">o</b> значит и «он», и «она», и «оно». Местоимения часто опускают, потому что лицо видно по окончанию; это будет в теме 6.</p>
        <h3>Как сказать «меня зовут»</h3>
        <p>«Меня зовут» по-турецки звучит как «моё имя». Слово <b lang="tr">ad</b> (имя) получает окончание, и оно показывает, чьё это имя. Отдельное слово «мой» не нужно.</p>
        ${tab([['Чьё', 'Форма', 'Пример'], ['моё', '<b lang="tr">adım</b>', '<span lang="tr">Adım Ali.</span> Меня зовут Али.'], ['твоё', '<b lang="tr">adın</b>', '<span lang="tr">Adın ne?</span> Как тебя зовут?'], ['его, её', '<b lang="tr">adı</b>', '<span lang="tr">Adı Elif.</span> Её зовут Элиф.'], ['ваше', '<b lang="tr">adınız</b>', '<span lang="tr">Adınız ne?</span> Как вас зовут?']])}
        <p>Дословно вопрос значит «имя твоё что?». Вопросительное слово стоит в конце.</p>
        <h3>Короткий вариант</h3>
        <p>Глагола «есть» в таких фразах нет, как и по-русски.</p>
        ${kx([['Ben Murat.', 'Я Мурат.'], ['Memnun oldum.', 'Приятно познакомиться.'], ['Ben de.', 'Мне тоже.']])}
        <h3>Нюансы</h3>
        <ul><li><b lang="tr">Sen</b> говорят друзьям, детям и родным, <b lang="tr">siz</b> незнакомым, старшим и нескольким людям сразу.</li><li>В турецком нет рода: <b lang="tr">o</b> это и он, и она.</li><li>Пока запомните четыре формы целиком. Само правило будет в теме про семью.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: имена', n: 10, gens: ['nm'] },
      { k: 'dlg', t: 'Диалог: вечер в гостиной', task: 'Вы — Седа-ханым из Анкары, гостья пансиона. Вечером в гостиной к вам подходит другой гость.', lines: [
        ['Murat', 'Merhaba! Ben Murat. Adınız ne?'], ['', 'Меня зовут Седа.', ['Adım Seda', 'Benim adım Seda', 'Ben Seda']], ['Murat', 'Memnun oldum.'], ['', 'Мне тоже приятно.', ['Ben de memnun oldum', 'Ben de']],
        ['Murat', 'İyi günler, görüşürüz!'], ['', 'Увидимся!', ['Görüşürüz', 'İyi günler, görüşürüz']]] },
    ] },
    { t: 'Как дела?', s: [
      { k: 'warm', t: 'Разминка', n: 8, gens: ['sit', 'nm'] },
      { k: 'words', t: 'Новые слова: как дела', list: [['nasılsın', 'Как дела? (на «ты»)'], ['nasılsınız', 'Как дела? (на «вы»)'], ['iyi', 'Хороший, хорошо'], ['iyiyim', 'У меня всё хорошо'], ['fena değil', 'Неплохо'], ['yorgunum', 'Я устал, устала'], ['çok', 'Очень'], ['biraz', 'Немного'], ['ya sen', 'А ты?'], ['ya siz', 'А вы?']] },
      { k: 'rule', t: 'Правило: вопрос и ответ', html: `
        <p>В слове <b lang="tr">nasılsın</b> уже спрятано «ты»: <b lang="tr">nasıl</b> (как) + <b lang="tr">sın</b> (ты). Для «вы» окончание длиннее: <b lang="tr">nasılsınız</b>. В ответе «я» тоже стоит в конце слова.</p>
        ${kx([['Nasılsın?', 'Как дела? (другу)'], ['Nasılsınız?', 'Как у вас дела?'], ['İyiyim, teşekkürler. Ya siz?', 'Хорошо, спасибо. А у вас?'], ['Biraz yorgunum.', 'Я немного устал.']])}
        <p><b lang="tr">Çok</b> (очень) и <b lang="tr">biraz</b> (немного) стоят перед словом, к которому относятся: <b lang="tr">çok iyiyim</b>.</p>
        <h3>Нюансы</h3>
        <ul><li>После ответа принято спросить в ответ: <b lang="tr">Ya sen?</b> или <b lang="tr">Ya siz?</b></li><li><b lang="tr">Ya</b> здесь значит «а», как в «а ты?».</li><li>Окончания «я, ты, вы» подробно разберём в теме 6.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: как дела', n: 11, gens: ['how'] },
      { k: 'dlg', t: 'Диалог: встреча у двери', task: 'Вы — Орхан-бей, муж Седы-ханым. Утром у двери пансиона вы встречаете молодую женщину, вы ещё не знакомы.', lines: [
        ['Elif', 'Günaydın! Nasılsınız?'], ['', 'Спасибо, хорошо. А у вас?', ['Teşekkürler, iyiyim. Ya siz', 'İyiyim, teşekkürler. Ya siz', 'Teşekkür ederim, iyiyim. Ya siz', 'İyiyim, teşekkür ederim. Ya siz', 'Teşekkürler, iyiyim. Siz nasılsınız', 'İyiyim, teşekkürler. Siz nasılsınız']],
        ['Elif', 'Ben de iyiyim. Adınız ne?'], ['', 'Меня зовут Орхан. А вас?', ['Adım Orhan. Ya siz', 'Adım Orhan. Sizin adınız ne', 'Adım Orhan. Adınız ne', 'Ben Orhan. Ya siz', 'Benim adım Orhan. Ya siz', 'Benim adım Orhan. Sizin adınız ne']], ['Elif', 'Ben Elif. Memnun oldum.'], ['', 'Мне тоже приятно.', ['Ben de memnun oldum', 'Ben de']]] },
      { k: 'free', t: 'Свой диалог', ph: 'Merhaba!…', task: 'Напишите диалог из 6–8 реплик: два человека здороваются, знакомятся, спрашивают, как дела, и прощаются. Потом прочитайте вслух за обоих.', sample: 'Merhaba! Adım Elif. Adınız ne? Ben Murat. Memnun oldum. Ben de. Nasılsınız? Teşekkürler, çok iyiyim. Ya siz? Biraz yorgunum. İyi akşamlar, hoşça kal! Güle güle!' },
    ] },
    { t: 'Проверка темы', s: [{ k: 'test', t: 'Проверка темы', n: 18, gens: ['sit', 'nm', 'how'] }] },
  ],
};
const T02 = {
  id: 't02', t: 'Звуки и гармония гласных', can: 'Прочитаете любое турецкое слово, поймёте, почему окончания меняются, и закажете чай с лимоном.',
  les: [
    { t: 'Буквы и звуки', s: [
      { k: 'rule', t: 'Как читать по-турецки', html: `
        <p>Турецкий читается почти как пишется: одна буква, один звук. Большинство букв знакомы, запомнить нужно эти.</p>
        ${tab([['Буква', 'Звук', 'Пример'], ['<b lang="tr">c</b>', 'дж', '<b lang="tr">cam</b> «джам», стекло'], ['<b lang="tr">ç</b>', 'ч', '<b lang="tr">çay</b> «чай», чай'], ['<b lang="tr">ş</b>', 'ш', '<b lang="tr">şeker</b> «шекер», сахар'], ['<b lang="tr">j</b>', 'ж', 'только в заимствованных словах'], ['<b lang="tr">y</b>', 'й', '<b lang="tr">yol</b> «йол», дорога'], ['<b lang="tr">ı</b> без точки', 'ы', '<b lang="tr">kız</b> «кыз», девочка'], ['<b lang="tr">i</b> с точкой', 'и', '<b lang="tr">iyi</b> «ийи», хороший'], ['<b lang="tr">ö</b>', 'как ё в «мёд»', '<b lang="tr">göz</b> «гёз», глаз'], ['<b lang="tr">ü</b>', 'как ю в «люк»', '<b lang="tr">süt</b> «сют», молоко'], ['<b lang="tr">ğ</b>', 'не звучит, тянет гласную', '<b lang="tr">dağ</b> «даа», гора']])}
        <h3>Нюансы</h3>
        <ul><li>Различие <b lang="tr">ı</b> и <b lang="tr">i</b> сохраняется и в заглавных: <b lang="tr">I</b> это «ы», <b lang="tr">İ</b> это «и».</li><li>С <b lang="tr">ğ</b> слова не начинаются.</li><li>Гласные не проглатываются: безударная <b lang="tr">o</b> остаётся «о», не «а».</li><li>Ударение чаще всего на последнем слоге.</li></ul>` },
      { k: 'drill', t: 'Какая это буква?', n: 9, gens: ['let'] },
      { k: 'words', t: 'Новые слова: на все буквы', list: SND.map(([w, , r]) => [w, capR(r)]) },
      { k: 'drill', t: 'Запишите на слух', n: 12, gens: ['snd', 'earW'] },
    ] },
    { t: 'Гармония: -lar или -ler', s: [
      { k: 'words', t: 'Новые слова: вокруг нас', list: [['ev', 'Дом'], ['masa', 'Стол'], ['kitap', 'Книга'], ['kalem', 'Ручка'], ['defter', 'Тетрадь'], ['araba', 'Машина', ['otomobil']], ['kedi', 'Кошка'], ['elma', 'Яблоко'], ['arkadaş', 'Друг, подруга'], ['gün', 'День']] },
      { k: 'rule', t: 'Правило: гармония гласных', html: `
        <p>Окончание в турецком подстраивается под слово. Это называется <b>гармония гласных</b>: язык уже стоит в нужном положении, и окончание произносится так, чтобы его не менять.</p>
        <p>Гласные делятся на две группы.</p>
        ${tab([['Группа', 'Гласные', 'Окончание с'], ['твёрдые', '<b lang="tr">a, ı, o, u</b>', '<b>a</b>'], ['мягкие', '<b lang="tr">e, i, ö, ü</b>', '<b>e</b>']])}
        <p>Смотрим только на <b>последнюю</b> гласную слова.</p>
        <h3>Множественное число</h3>
        <p>Окончание множественного числа как раз такое: <b lang="tr">-lar</b> или <b lang="tr">-ler</b>.</p>
        ${kx([['masa → masa<b class="cr">lar</b>', 'столы'], ['çocuk → çocuk<b class="cr">lar</b>', 'дети'], ['ev → ev<b class="cb">ler</b>', 'дома'], ['gün → gün<b class="cb">ler</b>', 'дни']])}
        <h3>Нюансы</h3>
        <ul><li>В <b lang="tr">kitap</b> две гласные, i и a. Последняя a, поэтому <b lang="tr">kitaplar</b>.</li><li>Вы уже видели это окончание: <b lang="tr">iyi günler, iyi akşamlar</b>, дословно «хороших дней, вечеров».</li><li>После числа окончание не нужно: «пять книг» будет дословно «пять книга».</li></ul>` },
      { k: 'drill', t: 'Тренажёр: много предметов', n: 16, gens: ['plPick', 'pl'], split: 5 },
    ] },
    { t: 'Четыре варианта: чай с лимоном', s: [
      { k: 'warm', t: 'Разминка', n: 8, gens: ['snd', 'pl'] },
      { k: 'words', t: 'Новые слова: в кафе', list: [['kahve', 'Кофе'], ['çorba', 'Суп'], ['limon', 'Лимон'], ['bal', 'Мёд'], ['tuz', 'Соль'], ['peynir', 'Сыр'], ['yumurta', 'Яйцо'], ['et', 'Мясо'], ['bir', 'Один'], ['afiyet olsun', 'Приятного аппетита']] },
      { k: 'rule', t: 'Правило: -lı, -li, -lu, -lü', html: `
        <p>У части окончаний не два варианта, а четыре: <b lang="tr">ı, i, u, ü</b>. Выбор снова зависит от последней гласной.</p>
        ${tab([['Последняя гласная', 'Ставим', 'Пример'], ['a, ı', '<b>ı</b>', '<span lang="tr">bal → bal<b>lı</b></span>, с мёдом'], ['e, i', '<b>i</b>', '<span lang="tr">şeker → şeker<b>li</b></span>, с сахаром'], ['o, u', '<b>u</b>', '<span lang="tr">limon → limon<b>lu</b></span>, с лимоном'], ['ö, ü', '<b>ü</b>', '<span lang="tr">süt → süt<b>lü</b></span>, с молоком']])}
        <p>Окончание <b lang="tr">-lı</b> значит «с чем-то» и отвечает на вопрос «какой?». Такое слово ставится <b>перед</b> предметом.</p>
        ${kx([['limonlu çay', 'чай с лимоном'], ['Bir sütlü kahve, lütfen.', 'Кофе с молоком, пожалуйста.']])}
        <h3>Вопрос</h3>
        <p>Вопросительная частица устроена так же: <b lang="tr">mı, mi, mu, mü</b>. Она пишется отдельно, после слова, о котором спрашивают.</p>
        ${kx([['Şekerli mi?', 'С сахаром?'], ['Sütlü mü?', 'С молоком?'], ['Limonlu mu?', 'С лимоном?']])}
        <h3>Нюансы</h3>
        <ul><li><b lang="tr">Bir</b> при заказе значит «один»: одна порция, одна чашка.</li><li>Вариант с двумя гласными, a и e, и вариант с четырьмя не смешиваются: у каждого окончания свой тип.</li></ul>` },
      { k: 'drill', t: 'Тренажёр форм', n: 12, gens: ['liPick', 'li'], split: 5 },
      { k: 'drill', t: 'Заказы и вопросы', n: 12, gens: ['liN', 'liO', 'liQ'] },
      { k: 'dlg', t: 'Диалог: кофе для Мурата', task: 'Вы — Мурат. На следующее утро вы хотите кофе, а не чай. Хасан-бей вздыхает, но наливает.', lines: [
        ['Hasan', 'Günaydın, Murat Bey! Buyurun, kahvaltı. Çay?'], ['', 'Доброе утро. Нет, кофе, пожалуйста.', ['Günaydın. Hayır, bir kahve lütfen', 'Günaydın. Hayır, kahve lütfen', 'Günaydın, Hasan Bey. Hayır, bir kahve lütfen', 'Hayır, bir kahve lütfen', 'Hayır, kahve lütfen']],
        ['Hasan', 'Kahve mi? Sütlü mü?'], ['', 'Да, с молоком.', ['Evet, sütlü', 'Evet, sütlü lütfen']], ['Hasan', 'Şekerli mi?'], ['', 'Нет, спасибо.', ['Hayır, teşekkürler', 'Hayır, teşekkür ederim', 'Hayır, sağ olun', 'Hayır, sağ ol']],
        ['Hasan', 'Buyurun, sütlü kahve. Afiyet olsun!'], ['', 'Спасибо!', ['Teşekkürler', 'Teşekkür ederim', 'Sağ olun', 'Sağ ol', 'Çok teşekkürler']]] },
    ] },
    { t: 'Проверка темы', s: [{ k: 'test', t: 'Проверка темы', n: 20, gens: ['snd', 'earW', 'pl', 'li', 'liN', 'liO', 'liQ'] }] },
  ],
};
const T03 = {
  id: 't03', t: 'Это что и кто', can: 'Спросите, что это и кто это, поправите ошибку и опишете вещь: новая, старая, дорогая.',
  les: [
    { t: 'Что это? Кто это?', s: [
      { k: 'words', t: 'Новые слова: вещи и люди', list: [['bu', 'Это (рядом)'], ['şu', 'То, вон то (показываю)'], ['çanta', 'Сумка'], ['telefon', 'Телефон'], ['anahtar', 'Ключ'], ['bilgisayar', 'Компьютер'], ['doktor', 'Врач'], ['öğretmen', 'Учитель'], ['öğrenci', 'Студент, ученик'], ['garson', 'Официант']] },
      { k: 'rule', t: 'Правило: bu, şu, o', html: `
        <p>Фраза «это книга» строится так же, как по-русски: указательное слово и предмет. Глагола нет.</p>
        ${kx([['Bu kitap.', 'Это книга.'], ['Bu ne?', 'Что это?'], ['Bu kim?', 'Кто это?'], ['Murat doktor.', 'Мурат врач.']])}
        <h3>Три расстояния</h3>
        ${tab([['Слово', 'Когда'], ['<b lang="tr">bu</b>', 'рядом со мной'], ['<b lang="tr">şu</b>', 'чуть дальше, показываю рукой или взглядом'], ['<b lang="tr">o</b>', 'далеко или уже упоминали; это же слово значит «он, она»']])}
        <h3>Где стоит вопросительное слово</h3>
        <p>На том же месте, где в ответе будет ответ: <b lang="tr">Bu ne? Bu çanta.</b> Порядок слов не меняется.</p>
        <h3>Нюансы</h3>
        <ul><li>О людях спрашивают <b lang="tr">kim</b>, о вещах и животных <b lang="tr">ne</b>. По-русски о кошке спросят «кто это?», по-турецки <b lang="tr">Bu ne?</b></li><li>Профессии не меняются по роду: <b lang="tr">öğretmen</b> это и учитель, и учительница.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: это', n: 14, gens: ['bu', 'buW', 'job', 'jobW'] },
      { k: 'dlg', t: 'Диалог: Али проверяет Мурата', task: 'Вы — Мурат. Али показывает вам вещи в холле и проверяет, выучили ли вы турецкий.', lines: [
        ['Ali', 'Bu ne?'], ['', 'Это сумка.', ['Bu çanta', 'Bu bir çanta', 'Çanta']], ['Ali', 'Şu ne?'], ['', 'Это телефон.', ['O telefon', 'Bu telefon', 'Şu telefon', 'Telefon', 'O bir telefon', 'Bu bir telefon']], ['Ali', 'Bu kim?'], ['', 'Это Нермин. Нермин учительница.', ['Bu Nermin. Nermin öğretmen', 'O Nermin. Nermin öğretmen', 'Bu Nermin. O öğretmen', 'Bu Nermin. O bir öğretmen', 'Bu Nermin. Nermin bir öğretmen', 'Bu Nermin Hanım. O öğretmen']]] },
    ] },
    { t: 'Это не ключ, а ручка', s: [
      { k: 'warm', t: 'Разминка', n: 8, gens: ['bu', 'buW', 'job'] },
      { k: 'words', t: 'Новые слова: да или нет', list: [['değil', 'Не (отрицание места или признака)'], ['doğru', 'Верно, правильно'], ['yanlış', 'Неверно, неправильно'], ['kapı', 'Дверь'], ['pencere', 'Окно'], ['lamba', 'Лампа'], ['fotoğraf', 'Фотография'], ['turist', 'Турист']] },
      { k: 'rule', t: 'Правило: değil и mı', html: `
        <p>Русское «не» стоит перед словом, турецкое <b lang="tr">değil</b> после него.</p>
        ${kx([['Bu anahtar değil.', 'Это не ключ.'], ['Bu anahtar değil, kalem.', 'Это не ключ, а ручка.']])}
        <p>Отдельного слова «а» не нужно, достаточно запятой.</p>
        <h3>Вопрос «да или нет»</h3>
        <p>По-русски хватает интонации, по-турецки обязательна частица <b lang="tr">mı, mi, mu, mü</b>. Вы видели её в кафе: <b lang="tr">Sütlü mü?</b></p>
        ${kx([['Bu kapı mı?', 'Это дверь?'], ['Bu pencere mi?', 'Это окно?'], ['Ali doktor mu?', 'Али врач?']])}
        <p>Отвечают так: <b lang="tr">Evet, kapı.</b> или <b lang="tr">Hayır, kapı değil.</b></p>
        <h3>Нюансы</h3>
        <ul><li>Если есть <b lang="tr">ne</b> или <b lang="tr">kim</b>, частица не нужна: <b lang="tr">Bu ne?</b></li><li>Хотите переспросить, верно ли: <b lang="tr">Doğru mu?</b></li></ul>` },
      { k: 'drill', t: 'Тренажёр: не и вопрос', n: 16, gens: ['buQ', 'buN', 'buB', 'jobQ', 'jobB'] },
      { k: 'dlg', t: 'Диалог: старые фото', task: 'Вы — Мурат. Элиф показывает старые фотографии пансиона и проверяет, угадаете ли вы.', lines: [
        ['Elif', 'Bu fotoğraf. Bu kapı mı?'], ['', 'Нет, это не дверь, а окно.', ['Hayır, bu kapı değil, pencere', 'Hayır, kapı değil, pencere', 'Hayır, o kapı değil, pencere']], ['Elif', 'Bu kim? Garson mu?'], ['', 'Нет, не официант. Он турист.', ['Hayır, garson değil. O turist', 'Hayır, garson değil. Turist', 'Hayır, garson değil. O bir turist', 'Hayır, o garson değil. O turist']], ['Elif', 'Doğru mu?'], ['', 'Да, верно.', ['Evet, doğru']]] },
    ] },
    { t: 'Какой: новый, старый, дорогой', s: [
      { k: 'warm', t: 'Разминка', n: 8, gens: ['buQ', 'buB', 'jobQ', 'bu'] },
      { k: 'words', t: 'Новые слова: какой', list: [['yeni', 'Новый'], ['eski', 'Старый (о вещах)'], ['büyük', 'Большой'], ['küçük', 'Маленький'], ['güzel', 'Красивый'], ['pahalı', 'Дорогой (о цене)'], ['ucuz', 'Дешёвый'], ['bunlar', 'Это (о нескольких)'], ['ama', 'Но'], ['ve', 'И']] },
      { k: 'rule', t: 'Правило: место прилагательного', html: `
        <p>Прилагательное не меняется ни по роду, ни по числу. Зато от его места зависит смысл.</p>
        ${tab([['Порядок', 'Пример', 'Перевод'], ['bu + предмет + какой', '<b lang="tr">Bu ev yeni.</b>', 'Этот дом новый.'], ['bu + какой + bir + предмет', '<b lang="tr">Bu yeni bir ev.</b>', 'Это новый дом.']])}
        <p>Слово <b lang="tr">bir</b> здесь значит «какой-то, один» и стоит между прилагательным и предметом. Без него <b lang="tr">bu yeni ev</b> означает «этот новый дом», и фраза не закончена.</p>
        <h3>Несколько предметов</h3>
        <p>«Это» о нескольких вещах будет <b lang="tr">bunlar</b>. Сам предмет при этом остаётся без <b lang="tr">-lar</b>.</p>
        ${kx([['Bunlar kitap.', 'Это книги.'], ['Bu araba pahalı mı?', 'Эта машина дорогая?'], ['Bu çanta güzel ama pahalı.', 'Эта сумка красивая, но дорогая.']])}
        <h3>Нюансы</h3>
        <ul><li>Перед предметом говорят только <b lang="tr">bu</b>, даже если предметов много: <b lang="tr">bu kitaplar</b>, «эти книги».</li><li><b lang="tr">Eski</b> говорят о вещах. Про возраст человека будет другое слово.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: какой', n: 14, gens: ['adj', 'adjIs', 'adjA', 'adjO'] },
      { k: 'drill', t: 'Всё вместе', n: 12, gens: ['adjQ', 'buP', 'adjA', 'buB', 'adjIs'] },
      { k: 'text', t: 'Чтение: альбом Али', tx: ['Bu Nermin. Nermin öğretmen. Bu Hasan. Hasan öğretmen değil, kaptan.', 'Bu büyük bir ev. Ev eski ama çok güzel. Bu araba yeni ve pahalı. Bunlar kitap. Kitaplar eski.', 'Bu küçük kedi çok güzel. Bu köpek değil!'], qs: [
        ['Nermin doktor mu?', ['Hayır, öğretmen', 'Hayır, doktor değil', 'Hayır, doktor değil, öğretmen', 'Hayır, Nermin öğretmen', 'Hayır, Nermin doktor değil', 'Hayır, Nermin doktor değil, öğretmen', 'Hayır, o öğretmen']], ['Kim kaptan?', ['Hasan', 'Hasan kaptan']], ['Ev yeni mi?', ['Hayır, eski', 'Hayır, ev eski', 'Hayır, yeni değil', 'Hayır, yeni değil, eski', 'Hayır, ev yeni değil', 'Hayır, ev yeni değil, eski']], ['Araba ucuz mu?', ['Hayır, pahalı', 'Hayır, araba pahalı', 'Hayır, ucuz değil', 'Hayır, ucuz değil, pahalı', 'Hayır, araba ucuz değil', 'Hayır, araba ucuz değil, pahalı']], ['Kedi büyük mü?', ['Hayır, küçük', 'Hayır, kedi küçük', 'Hayır, büyük değil', 'Hayır, büyük değil, küçük', 'Hayır, kedi büyük değil']]] },
      { k: 'free', t: 'Свой рассказ', ph: 'Bu…', task: 'Опишите 5–7 вещей вокруг вас: что это, какое оно и чем не является. Потом прочитайте вслух.', sample: 'Bu masa. Masa büyük ve eski. Bu yeni bir bilgisayar. Bilgisayar pahalı. Bunlar kitap. Bu kalem değil, anahtar. Bu çanta küçük ama çok güzel.' },
    ] },
    { t: 'Проверка темы', s: [{ k: 'test', t: 'Проверка темы', n: 20, gens: ['bu', 'buW', 'job', 'jobW', 'buQ', 'jobQ', 'buB', 'jobB', 'buP', 'adj', 'adjIs', 'adjA', 'adjQ'] }] },
  ],
};

/* ---------- тема 4 ---------- */
const W1 = [['okul', 'Школа'], ['sınıf', 'Класс, аудитория'], ['ofis', 'Офис'], ['oda', 'Комната, номер в отеле'], ['mutfak', 'Кухня'], ['sandalye', 'Стул'], ['dolap', 'Шкаф'], ['raf', 'Полка'], ['duvar', 'Стена']];
const W1b = [['nerede', 'Где'], ['dosya', 'Папка с документами'], ['para', 'Деньги'], ['gazete', 'Газета'], ['gözlük', 'Очки'], ['şemsiye', 'Зонт']];
const W2 = [['var', 'Есть, имеется'], ['yok', 'Нет, отсутствует'], ['ayna', 'Зеркало'], ['saat', 'Часы'], ['çiçek', 'Цветок'], ['bardak', 'Стакан'], ['tabak', 'Тарелка'], ['harita', 'Карта'], ['yatak', 'Кровать'], ['yastık', 'Подушка']];
const W2b = [['otel', 'Отель'], ['klima', 'Кондиционер'], ['televizyon', 'Телевизор'], ['lokanta', 'Ресторан', ['restoran']], ['kafe', 'Кафе'], ['burada', 'Здесь'], ['alt kat', 'Нижний этаж'], ['üst kat', 'Верхний этаж']];
const W3 = [['kimde', 'У кого'], ['orada', 'Там'], ['şimdi', 'Сейчас'], ['bilet', 'Билет']];
const W3b = [['çünkü', 'Потому что'], ['bina', 'Здание'], ['kantin', 'Столовая'], ['banka', 'Банк'], ['yiyecek', 'Еда, продукты'], ['beş', 'Пять'], ['altı', 'Шесть']];
const ALLW = [...W1, ...W1b, ...W2, ...W2b, ...W3, ...W3b];
const ex = l => `<ul class="kx">${l.map(([t, r]) => `<li><b lang="tr">${t}</b><span>${r}</span></li>`).join('')}</ul>`;
const T04 = {
  id: 't4', t: 'Где что находится', can: 'Скажете, где вещь или человек, спросите, есть ли что-то в номере или в офисе, и поймёте ответ.', gram: 'k04', words: ALLW,
  les: [
    { t: 'Где это?', s: [
      { k: 'words', t: 'Новые слова: места', list: W1 },
      { k: 'rule', t: 'Правило: окончание «где»', html: `
        <p>По-русски место показывают предлог и окончание: <em>в шкафу, на столе</em>. В турецком предлога нет, всё делает одно окончание в конце слова. Оно отвечает на вопросы <b>nerede?</b> (где?) и <b>kimde?</b> (у кого?) и называется местным падежом.</p>
        <p>У окончания четыре вида. Выбирают в два шага.</p>
        <h3>Шаг 1. Гласная: a или e</h3>
        <p>Смотрим на последнюю гласную слова. После <b>a, ı, o, u</b> будет <b>a</b>, после <b>e, i, ö, ü</b> будет <b>e</b>.</p>
        ${ex([['okul → okul<b class="cr">da</b>', 'в школе'], ['ev → ev<b class="cb">de</b>', 'дома']])}
        <h3>Шаг 2. Согласная: d или t</h3>
        <p>Если слово кончается на глухую <b>f, s, t, k, ç, ş, h, p</b>, вместо d пишем и произносим <b>t</b>. Во всех остальных случаях остаётся d.</p>
        <div class="tw"><table><tr><th></th><th>a, ı, o, u</th><th>e, i, ö, ü</th></tr><tr><th>обычно</th><td>-da: masa<b>da</b>, duvar<b>da</b></td><td>-de: ev<b>de</b>, sandalye<b>de</b></td></tr><tr><th>после глухой</th><td>-ta: dolap<b>ta</b>, raf<b>ta</b></td><td>-te: ofis<b>te</b>, Paris'<b>te</b></td></tr></table></div>
        <h3>Фраза целиком</h3>
        <p>Глагола «находится» нет: сначала предмет, потом место.</p>
        ${ex([['Çanta masada.', 'Сумка на столе.'], ['Çanta nerede?', 'Где сумка?']])}
        <h3>Нюансы</h3>
        <ul><li>«В», «на» и «у» не различаются: <b lang="tr">masada</b> это «на столе», <b lang="tr">dolapta</b> это «в шкафу». Подсказывает смысл.</li><li>После имён и названий ставится апостроф: <b lang="tr">İstanbul'da, Paris'te</b>.</li><li>Исключение: <b lang="tr">saat</b> (часы) <b lang="tr">→ saatte</b>, хотя последняя гласная a.</li></ul>` },
      { k: 'drill', t: 'Тренажёр форм', n: 16, gens: ['locPick', 'loc'], split: 4 },
      { k: 'words', t: 'Новые слова: вещи', list: W1b },
      { k: 'drill', t: 'Фразы', n: 12, gens: ['is', 'qwh', 'ans', 'err'] },
      { k: 'dlg', t: 'Диалог: кого и что ищут в офисе', lines: [
        ['Elif', 'Merhaba! Murat nerede?'], ['', 'Он на кухне.', ['Mutfakta', 'O mutfakta', 'Murat mutfakta']],
        ['Elif', 'Dosya nerede?'], ['', 'Папка в шкафу.', ['Dosya dolapta', 'Dolapta']],
        ['Elif', 'Anahtar nerede?'], ['', 'Ключ на столе. А где Айше?', ['Anahtar masada. Ayşe nerede', 'Masada. Ayşe nerede', 'Anahtar masada. Peki Ayşe nerede', 'Masada. Peki Ayşe nerede']],
        ['Elif', 'Ayşe evde.'], ['', 'Спасибо!', ['Teşekkürler', 'Teşekkür ederim', 'Sağ ol', 'Sağol', 'Çok teşekkürler', 'Çok teşekkür ederim']]] },
    ] },
    { t: 'Есть и нет', s: [
      { k: 'warm', t: 'Разминка', n: 8, gens: ['loc', 'is', 'ans', 'err'] },
      { k: 'words', t: 'Новые слова: что есть в доме', list: W2 },
      { k: 'rule', t: 'Правило: var и yok', html: `
        <p><b>Var</b> значит «есть, имеется», <b>yok</b> значит «нет, отсутствует». Они стоят в самом конце фразы и не меняются.</p>
        ${ex([['Odada ayna var.', 'В комнате есть зеркало.'], ['Odada ayna yok.', 'В комнате нет зеркала.']])}
        <h3>Что поставить первым</h3>
        <p>Порядок слов меняет смысл. Когда сообщаем, <em>что</em> есть в каком-то месте, начинаем с места и заканчиваем var. Когда говорим, <em>где</em> уже известная вещь, начинаем с вещи, и var не нужно.</p>
        <div class="tw"><table><tr><th>О чём речь</th><th>Порядок</th><th>Пример</th></tr><tr><td>Что там есть?</td><td>место + предмет + var</td><td lang="tr">Masada kitap <b>var</b>.<br>На столе есть книга.</td></tr><tr><td>Где эта вещь?</td><td>предмет + место</td><td lang="tr">Kitap masada.<br>Книга на столе.</td></tr></table></div>
        <h3>Вопрос</h3>
        <p>После var ставится <b>mı</b>, после yok ставится <b>mu</b>. Пишутся отдельно.</p>
        ${ex([['Mutfakta saat var mı?', 'На кухне есть часы?'], ['Evet, var. / Hayır, yok.', 'Да, есть. / Нет.']])}
        <h3>Нюансы</h3>
        <ul><li>Падеж предмета не меняется: по-русски «нет ключ<em>а</em>», по-турецки просто <b lang="tr">anahtar yok</b>.</li><li>Можно добавить <b lang="tr">bir</b>, «один, какой-то»: <b lang="tr">Masada bir kitap var.</b></li><li>На вопрос с var не отвечают одним hayır: добавляют <b lang="tr">yok</b>.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: есть и нет', n: 14, gens: ['va', 'yo', 'is', 'ord'] },
      { k: 'drill', t: 'Вопросы и ответы', n: 12, gens: ['qva', 'ansNo', 'toQv', 'ear', 'ord'] },
      { k: 'words', t: 'Новые слова: в отеле', list: W2b },
      { k: 'dlg', t: 'Диалог: заселяемся в отель', lines: [
        ['Resepsiyonist', 'Hoş geldiniz!'], ['', 'Ответьте на приветствие.', ['Hoş bulduk']],
        ['Resepsiyonist', 'Buyurun, anahtar burada.'], ['', 'Спасибо. В номере есть кондиционер?', ['Teşekkürler. Odada klima var mı', 'Teşekkür ederim. Odada klima var mı', 'Sağ olun. Odada klima var mı', 'Odada klima var mı']],
        ['Resepsiyonist', 'Evet, var. Televizyon da var.'], ['', 'В отеле есть ресторан?', ['Otelde lokanta var mı', 'Otelde restoran var mı', 'Otelde bir lokanta var mı', 'Otelde bir restoran var mı']],
        ['Resepsiyonist', 'Hayır, lokanta yok ama kafe var.'], ['', 'Где кафе?', ['Kafe nerede', 'Nerede kafe']],
        ['Resepsiyonist', 'Alt katta.']] },
    ] },
    { t: 'Не там и у кого', s: [
      { k: 'warm', t: 'Разминка', n: 10, gens: ['loc', 'va', 'yo', 'qva', 'is', 'err'] },
      { k: 'words', t: 'Новые слова: где и у кого', list: W3 },
      { k: 'rule', t: 'Правило: değil, mı и bende', html: `
        <h3>Не там</h3>
        <p><b>Değil</b> отрицает место и стоит сразу после него. Сравните: yok говорит, что вещи нет вообще, değil говорит, что она в другом месте.</p>
        ${ex([['Kitap masada değil, çantada.', 'Книга не на столе, а в сумке.'], ['Masada kitap yok.', 'На столе нет книги.']])}
        <h3>Там ли?</h3>
        <p>В вопросе «да или нет» частица ставится после места. После -da и -ta это <b>mı</b>, после -de и -te это <b>mi</b>.</p>
        ${ex([['Kitap masada mı?', 'Книга на столе?'], ['Murat evde mi?', 'Мурат дома?']])}
        <h3>У кого</h3>
        <p>То же окончание с местоимением значит «у меня, у тебя»: вещь сейчас при этом человеке.</p>
        <div class="tw"><table><tr><td lang="tr"><b>bende</b></td><td>у меня</td><td lang="tr"><b>bizde</b></td><td>у нас</td></tr><tr><td lang="tr"><b>sende</b></td><td>у тебя</td><td lang="tr"><b>sizde</b></td><td>у вас</td></tr><tr><td lang="tr"><b>onda</b></td><td>у него, у неё</td><td lang="tr"><b>onlarda</b></td><td>у них</td></tr></table></div>
        ${ex([['Anahtar kimde?', 'У кого ключ?'], ["Anahtar Ayşe'de.", 'Ключ у Айше.']])}
        <h3>Нюансы</h3>
        <ul><li>В форме <b lang="tr">onda</b> появляется n: o + n + da.</li><li>Bende говорит о том, что при себе. Постоянное «у меня есть брат, машина» строится иначе, через принадлежность, это будет в теме про семью.</li></ul>` },
      { k: 'drill', t: 'Тренажёр: не там и у кого', n: 16, gens: ['neg', 'but', 'qis', 'per', 'perQ', 'perN', 'toNo'] },
      { k: 'words', t: 'Новые слова: к тексту про офис', list: W3b },
      { k: 'text', t: 'Чтение: офис', tx: ['Ofis büyük bir binada. Binada altı kat var. Ofis üst katta, kantin alt katta. Ofiste beş masa ve büyük bir dolap var. Duvarda harita ve saat var.', 'Mutfakta çay ve kahve var ama yiyecek yok. Murat şimdi ofiste değil, bankada. Anahtar onda. Elif ofiste, çünkü bilgisayar orada.'], qs: [
        ['Kantin nerede?', ['Alt katta', 'Kantin alt katta']], ['Duvarda ne var?', ['Duvarda harita ve saat var', 'Harita ve saat var', 'Harita ve saat', 'Saat ve harita var', 'Saat ve harita', 'Duvarda saat ve harita var']], ['Mutfakta yiyecek var mı?', ['Hayır, yok', 'Yok', 'Hayır, mutfakta yiyecek yok', 'Mutfakta yiyecek yok', 'Hayır, yiyecek yok', 'Yiyecek yok']], ['Murat ofiste mi?', ['Hayır, bankada', 'Hayır, ofiste değil', 'Hayır, ofiste değil, bankada', 'Ofiste değil', 'Ofiste değil, bankada', 'Hayır, Murat ofiste değil, bankada', 'Murat ofiste değil, bankada', 'Hayır, Murat ofiste değil', 'Murat ofiste değil', 'Hayır, Murat bankada', 'Hayır, değil']], ['Anahtar kimde?', ["Murat'ta", "Anahtar Murat'ta", 'Onda', 'Anahtar onda']]] },
      { k: 'dlg', t: 'Диалог: где ключ', lines: [
        ['Murat', 'Anahtar sende mi?'], ['', 'Нет, не у меня. Ключ у Айше.', ["Hayır, bende değil. Anahtar Ayşe'de", "Hayır, bende değil. Ayşe'de", "Hayır, anahtar bende değil. Ayşe'de", "Bende değil. Anahtar Ayşe'de"]],
        ['Murat', 'Ayşe nerede? Evde mi?'], ['', 'Она не дома, а в офисе.', ['Evde değil, ofiste', 'O evde değil, ofiste', 'Ayşe evde değil, ofiste', 'Hayır, evde değil, ofiste', 'Hayır, o evde değil, ofiste', 'Hayır, Ayşe evde değil, ofiste']],
        ['Murat', 'Çantada ne var?'], ['', 'В сумке есть телефон и деньги.', ['Çantada telefon ve para var', 'Telefon ve para var', 'Çantada para ve telefon var', 'Para ve telefon var']],
        ['Murat', 'Şemsiye kimde?'], ['', 'Зонт у меня.', ['Şemsiye bende', 'Bende']]] },
      { k: 'free', t: 'Свой рассказ', task: 'Опишите свою комнату или рабочее место: 5–7 фраз. Что есть, чего нет, что где лежит, что у вас с собой. Потом прочитайте вслух.', sample: 'Odada bir masa ve bir dolap var. Masada bilgisayar ve kitap var. Duvarda ayna var. Odada televizyon yok. Kedi yatakta değil, sandalyede. Telefon bende, anahtar çantada.' },
    ] },
    { t: 'Проверка темы', s: [{ k: 'test', t: 'Проверка темы', n: 20, gens: ['loc', 'is', 'va', 'yo', 'qva', 'qis', 'but', 'per', 'perQ', 'ear', 'toNo', 'ansNo'] }] },
  ],
};
/* маршрут A1: строка — тема ещё не написана */
[T01, T02, T03].forEach(T => { T.words = T.les.flatMap(L => L.s).flatMap(x => x.list || []); });
const ROUTE = [T01, T02, T03, T04, 'Числа и цены', 'Кто я и какой', 'Мой день: настоящее время', 'Куда и откуда', 'Желания и покупки', 'Семья: мой, твой, его', 'Страны и языки', 'Кого и что: винительный падеж', 'Часы и время', 'Дни, месяцы, планы', 'Что было вчера: прошедшее время', 'Как пройти', 'Здоровье и сравнение', 'Поездка: отель, трансфер, кафе'];
const MIX = ['loc', 'is', 'va', 'yo', 'qva', 'qis', 'but', 'per', 'perQ', 'err', 'ord', 'ear', 'toNo', 'ansNo', 'toQ'];
window.KURS = { L: 'tr', of: 'турецкого', by: 'По-турецки', by2: 'по-турецки', adj: 'мой турецкий текст', ph: 'Odada…', folder: 'Курс турецкого', rt: 'Маршрут A1', skid: 'tk:sk', SK, make, check, clean, loc, ROUTE, MIX, themes: { t01: T01, t02: T02, t03: T03, t4: T04 }, pool: [...new Set([...Object.keys(P), ...Object.keys(N), ...[T01, T02, T03, T04].flatMap(T => T.words.map(x => x[0]))])], _: { G, pairs, P, N } };
})();
