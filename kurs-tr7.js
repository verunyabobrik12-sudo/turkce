'use strict';
/* Демо: разминки, укрупнённые занятия, короче тренажёры темы 1.
   1. Разминки: первое занятие темы начинается с заданий прошлой темы, второе и третье — с заданий прошлого занятия.
      Где разминка уже есть (темы 1–4), её не трогаем.
   2. Занятие собирается в 5–9 шагов вместо 7–14: все слова занятия — один шаг в начале; тренажёры после правила —
      «Отработка правила»; остальные тренажёры («Длинные фразы», «Новые слова в деле» и др.) — «Фразы и новые слова»
      перед тетрадью. Задания те же: у каждого тренажёра своё число заданий (parts, см. kStart в app.js).
      Таблицы форм, диалоги, тексты и письмо остаются отдельными шагами в прежнем порядке. */
if (window.KURS) (() => {
const K = window.KURS, ids = Object.keys(K.themes);
const core = L => [...new Set(L.s.filter(s => (s.k === 'drill' && s.gens) || s.parts).flatMap(s => s.parts ? s.parts.flatMap(p => p.gens) : s.gens).filter(g => !/\.(ist|iph)\d/.test(g)))];
const isTest = L => L.s.some(s => s.k === 'test');

ids.forEach((id, ti) => K.themes[id].les.forEach((L, l) => {
  if (isTest(L) || L.s.some(s => s.k === 'warm') || id === 't01') return;   // в теме 1 фраз вежливости мало: лишняя разминка — те же формулы ещё раз
  const src = l === 0 ? (ti ? K.themes[ids[ti - 1]].les.filter(x => !isTest(x)) : []) : [K.themes[id].les[l - 1]];
  const gens = [...new Set(src.flatMap(core))]; if (!gens.length) return;
  L.s.unshift({ k: 'warm', t: l === 0 ? 'Разминка: прошлая тема' : 'Разминка', n: 8, gens });
}));

const merge = (ds, t) => ds.length === 1 ? ds[0] : {
  k: 'drill', t, n: ds.reduce((a, d) => a + d.n, 0), gens: [...new Set(ds.flatMap(d => d.gens))],
  parts: ds.map(d => ({ gens: d.gens, n: d.n, split: d.split })),
};
ids.forEach(id => K.themes[id].les.forEach(L => {
  if (isTest(L)) return;
  const S = L.s, firstTalk = S.findIndex(s => ['dlg', 'text', 'free'].includes(s.k));
  const words = S.filter(s => s.k === 'words'), drills = S.map((s, i) => [s, i]).filter(([s]) => s.k === 'drill' && s.gens);
  const isNew = s => /\.(ist|iph)\d/.test(s.gens.join(' '));
  const A = drills.filter(([s, i]) => !isNew(s) && (firstTalk < 0 || i < firstTalk)).map(([s]) => s);
  const B = drills.map(([s]) => s).filter(s => !A.includes(s));
  const mA = A.length ? merge(A, 'Отработка правила') : null, mB = B.length ? merge(B, 'Фразы и новые слова') : null, forms = S.filter(x => x.k === 'form'), out = [];
  S.forEach(s => {
    if (s.k === 'words') { if (s === words[0]) out.push(words.length === 1 ? s : { ...s, t: 'Новые слова', list: words.flatMap(w => w.list) }); return; }
    if ((s.k === 'drill' && s.gens) || s.k === 'form') return;
    if (s.k === 'note' && mB) out.push(mB);
    out.push(s);
    if (s.k === 'rule') out.push(...forms, ...(mA ? [mA] : []));
  });
  if (!S.some(x => x.k === 'rule')) out.splice(out.findIndex(x => x.k !== 'warm' && x.k !== 'words') >>> 0, 0, ...forms, ...(mA ? [mA] : []));
  if (mB && !out.includes(mB)) out.push(mB);
  L.s = out;
}));
/* 3. Тема 1: закрытый набор формул вежливости, поэтому в занятии 1 все тренажёры, а дальше блоки фраз вдвое короче (было 71 ответ на занятие, одна и та же фраза до 6 раз) */
K.themes.t01.les.forEach((L, l) => { if (isTest(L)) return; L.s.forEach(s => {
  if (l > 0 && !/Фразы и новые слова|Новые слова в деле/.test(s.t)) return;   // тренажёры грамматики (ad, nasıl) не трогаем
  if (s.parts) { s.parts.forEach(p => { p.n = Math.max(5, Math.ceil(p.n / 2)); if (p.split) p.split = Math.min(p.split, p.n - 1); }); s.n = s.parts.reduce((a, p) => a + p.n, 0); }
  else if (s.k === 'drill' && s.gens) { s.n = Math.max(5, Math.ceil(s.n / 2)); if (s.split) s.split = Math.min(s.split, s.n - 1); }
}); });
})();

/* 4. Словарь демо (22.12, замечание Hanna «зачем это в карточках, почему „мы“ в теме 6»).
   а) Из карточек убраны термины («гласная буква», «слог», «прилагательное», «местоимение»), целое предложение
      «Türkçede 29 harf vardır», формы множественного числа отдельными словами и редкие слова-примеры на буквы
      (жираф, жетон, вагон…). Для чтения и диктанта они остаются в упражнениях «Какая это буква?» и «Запишите на слух».
   б) Все шесть личных местоимений вводятся вместе в теме 1 (biz и onlar раньше впервые появлялись в теме 6). */
(() => {
  const K = window.KURS; if (!K) return;
  const DROP = new Set(['Türkçede 29 harf vardır', 'ünlü harf', 'ünsüz harf', 'yumuşak ge', 'hece', 'kalın ünlü', 'ince ünlü',
    'sembol', 'rol', 'alkol', 'petrol', 'ideal', 'saatler', 'çocuklar', 'balina', 'kaplumbağa', 'tavşan', 'tüy',
    'jilet', 'jeton', 'vagon', 'zürafa', 'uçurtma', 'ütü', 'vazo', 'lale', 'inek', 'ördek', 'fare', 'sıfat', 'zamir', 'biz', 'onlar']);
  Object.values(K.themes).forEach(T => T.les.forEach(L => {
    L.s.forEach(s => { if (s.list) s.list = s.list.filter(x => !DROP.has(x[0])); if (s.t === 'Новые слова: на все буквы') s.t = 'Новые слова'; });
    L.s = L.s.filter(s => s.k !== 'words' || s.list.length);
  }));
  const L2 = K.themes.t01.les[1], w = L2.s.find(s => s.t === 'Новые слова: кто'), i = w.list.findIndex(x => x[0] === 'o');
  w.list.splice(i + 1, 0, ['biz', 'Мы'], ['onlar', 'Они']);
  const r = L2.s.find(s => s.k === 'rule');
  r.html = r.html.replace('<p>«Меня зовут»', `<h3>Личные местоимения</h3>
        ${'<div class="tw"><table><tr><th colspan="2">Один</th><th colspan="2">Много</th></tr>' + [['ben', 'я', 'biz', 'мы'], ['sen', 'ты', 'siz', 'вы; вежливое «Вы»'], ['o', 'он, она, оно', 'onlar', 'они']].map(a => `<tr><td><b lang="tr">${a[0]}</b></td><td>${a[1]}</td><td><b lang="tr">${a[2]}</b></td><td>${a[3]}</td></tr>`).join('') + '</table></div>'}
        <p>Рода в турецком нет: <b lang="tr">o</b> значит и «он», и «она», и «оно». Местоимения часто опускают, потому что лицо видно по окончанию; это будет в теме 6.</p>
        <h3>Как сказать «меня зовут»</h3>
        <p>«Меня зовут»`);
})();
