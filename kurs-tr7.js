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
/* сюжет (kurs-story.js): глава, вопросы к ней, заметка и задания по картинкам и пословицам остаются отдельными шагами на своих местах */
const story = s => !!s.plain || /^(Турецкие заметки|Bölüm|Вопросы к главе)/.test(s.t);
const keep = s => !!s.img || /^Как говорят/.test(s.t);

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
  const S = L.s, firstTalk = S.findIndex(s => ['dlg', 'text', 'free'].includes(s.k) && !story(s)), gram = S.find(s => s.k === 'rule' && !story(s));
  const words = S.filter(s => s.k === 'words'), drills = S.map((s, i) => [s, i]).filter(([s]) => s.k === 'drill' && s.gens && !keep(s));
  const isNew = s => /\.(ist|iph)\d/.test(s.gens.join(' '));
  const A = drills.filter(([s, i]) => !isNew(s) && (firstTalk < 0 || i < firstTalk)).map(([s]) => s);
  const B = drills.map(([s]) => s).filter(s => !A.includes(s));
  const mA = A.length ? merge(A, 'Отработка правила') : null, mB = B.length ? merge(B, 'Фразы и новые слова') : null, forms = S.filter(x => x.k === 'form'), out = [];
  S.forEach(s => {
    if (s.k === 'words') { if (s === words[0]) out.push(words.length === 1 ? s : { ...s, t: 'Новые слова', list: words.flatMap(w => w.list) }); return; }
    if ((s.k === 'drill' && s.gens && !keep(s)) || s.k === 'form') return;
    if (s.k === 'note' && mB) out.push(mB);
    out.push(s);
    if (s === gram) out.push(...forms, ...(mA ? [mA] : []));
  });
  if (!gram) out.splice(out.findIndex(x => x.k !== 'warm' && x.k !== 'words') >>> 0, 0, ...forms, ...(mA ? [mA] : []));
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
      (жираф, жетон, вагон…); «çocuklar» оставлено: «дети» — отдельное слово. Для чтения и диктанта они остаются в упражнениях «Какая это буква?» и «Запишите на слух».
   б) Все шесть личных местоимений вводятся вместе в теме 1 (biz и onlar раньше впервые появлялись в теме 6; там они тоже остаются, к личным окончаниям). */
(() => {
  const K = window.KURS; if (!K) return;
  // в) ревизия словаря по темам (22.12): из слов учебника убраны примеры падежных форм, лексика не уровня A1, дубли написания и формы одним словом
  //    после темы своего аффикса (словосочетания с формами остаются; правило Hanna 22.12). Список — REV.
  //    Культура — турецкая и других стран (праздники, обычаи, места, страны) — остаётся (Hanna, 22.12).
  const REV = ["öğretmenim", "adı", "hâl", "cetvel", "pergel", "basketbolcu", "piyanist", "nesne", "nere", "büro", "projektör", "yazı tahtası", "mp3 çalar", "artı", "eksi", "çarpı", "bölü", "birer", "bir milyar", "miktar", "katlı", "bahçeli", "işadamı", "makine mühendisi", "inşaat mühendisi", "zam", "manken", "genç görünmek", "çaresiz", "sevinç", "üzüntü", "kaba", "güçsüz", "korkak", "kıskanç", "canlı", "cömert", "düşünceli", "dinç", "kızıl", "yaramaz", "becerikli", "hassas", "cimri", "geveze", "davranmak", "özellik", "fiziksel", "sıcakkanlı", "dikkatsiz", "yardımsever", "seyretmek", "etmek", "örmek", "ütülemek", "uzanmak", "iş bölümü", "daima", "tırmanmak", "çiftlik", "hastanede", "kamyon", "ulaşım aracı", "yem", "tire", "alt tire", "hayal", "tarihî yerler", "nefes almak", "boyatmak", "pedikür", "golf", "dans kursu", "pardösü", "manto", "maddi", "çeşitli", "buğday", "tür", "dans gösterisi", "biletçi", "karı", "birliktelik", "arkadaşlık", "mektup arkadaşı", "küçük amca", "büyük amca", "baldız", "kayınbirader", "sahiplik", "akrabalık", "portre", "araba markası", "basketbol topu", "klasik müzik konseri", "millet", "devlet", "sınıf dili", "diye", "Tahtaya yazabilir misiniz?", "Cevap verebilir miyim?", "rahatça", "misal", "bu nedenle", "böylece", "hukuk", "yurt", "kampüs", "öğrenci işleri", "yemekhane", "anaokulu", "ilkokul", "ortaokul", "hukuk fakültesi", "iktisat fakültesi", "öğrenci bilgi formu", "lisans", "yüksek lisans", "ilköğretim okulu", "siyaset", "din", "ise", "bahsetmek", "belirtme hali", "ajanda", "konferans", "tenefüs", "teneffüs", "başvuru", "son başvuru tarihi", "kurum", "resmî kurum", "çoşku", "hareket", "mezuniyet günü", "saygıdeğer", "biricik", "değerini anlamak", "dağıtmak", "yollamak", "doğum günü kızı", "tenha", "tozlu", "Mavi Balina", "salıncak", "sallanmak", "dış", "çevre", "Taksim 7. Cadde", "endüstri", "tarım", "hayvancılık", "zeytincilik", "dağlık", "yağışlı", "ılık", "karlı", "ormanlık", "kıta", "kuzeydoğu", "kuzeybatı", "güneydoğu", "güneybatı", "çevre yolu", "-dır / -dir", "-dan beri", "ciğer", "ten", "terli", "yabancı gibi hissetmek", "madde", "tartılmak", "narin", "eğri", "dik", "akıl", "yaygın", "yolda", "uzakta", "karşıda", "Türküm", "İstiyorum", "İstemiyorum", "Gecikiyoruz", "geçiyor", "Öksürüyorum", "benziyor", "anahtarlarınız"];
  const DROP = new Set(['Türkçede 29 harf vardır', 'ünlü harf', 'ünsüz harf', 'yumuşak ge', 'hece', 'kalın ünlü', 'ince ünlü',
    'sembol', 'rol', 'alkol', 'petrol', 'ideal', 'saatler', 'balina', 'kaplumbağa', 'tavşan', 'tüy',
    'jilet', 'jeton', 'vagon', 'zürafa', 'uçurtma', 'ütü', 'vazo', 'lale', 'inek', 'ördek', 'fare', 'sıfat', 'zamir', ...REV]);
  // переводы синонимов, различимые с русской стороны карточки, — как в ЛингвоБобрике v77 (22.12)
  const FIX = {"Teşekkür ederim": "Спасибо (полностью: «благодарю»)", "adı": "Его, её имя", "veya": "Или (книжнее)", "meşhur": "Знаменитый (книжнее)", "ünlü": "Знаменитый, известный", "orası": "То место, там (Orası güzel. — Там красиво.)", "sonuncu": "Последний (по счёту)", "daima": "Всегда (книжнее)", "ütü yapmak": "Гладить (бельё), разг.", "beraber": "Вместе (разг.)", "ağabey": "Старший брат (полная форма)", "anadili": "Родной язык (с окончанием: Anadiliniz ne?)", "yalnızca": "Только (книжнее)", "elbette": "Конечно (твёрже, книжнее)", "Tekrar edebilir misiniz?": "Не могли бы вы повторить?", "bunun için": "Поэтому; для этого", "ilköğretim okulu": "Начальная школа (официальное название)", "rezervasyon yaptırmak": "Забронировать (заказать бронь как клиент)", "önünde": "Перед (чем-то), впереди", "karşısında": "Напротив (чего-то): okulun karşısında", "Ege": "Эгейское (море, регион)", "kırık": "Сломанный, разбитый", "problem": "Проблема (разг.)", "karı": "Жена (разг., грубовато; вежливо eş, hanım)", "teşekkürler": "Спасибо (коротко)", "ön": "Перёд, передняя часть", "bozuk": "Неисправный, сломанный (о технике)"};
  ['bir kilo', 'hem … hem'].forEach(w => DROP.add(w));
  Object.values(K.themes).forEach(T => T.les.forEach(L => L.s.forEach(st => { if (st.list) st.list = st.list.filter(x => !DROP.has(x[0])).map(x => FIX[x[0]] ? [x[0], FIX[x[0]], ...x.slice(2)] : x); })));
  // упражнения «Новые слова в деле» берут слова из своих банков: убранные слова не спрашиваем и там
  const B = (K._ || {}).BANK || {};
  Object.values(B).forEach(bk => Object.entries(bk).forEach(([k, v]) => { if (/^ist\d/.test(k) && v && v.l) v.l = v.l.filter(q => !DROP.has(q.full)); }));
  // фразы учебника, которые держатся на убранном слове (не на падежной форме), из упражнений тоже убираем
  const FORMS = new Set(['sınıfta', 'masada', 'bankta', 'kantinde', 'mutfakta', 'odada', 'okulda', 'ofiste', 'bahçede', 'evden', 'sınıftan', 'okula', 'ağaca',
    'hastanede', 'kızımız', 'oğlumuz', 'oğlu', 'kızı', 'rengi', 'kapısı', 'şehri', 'boynu', 'sayfaları', 'adı', 'nere', 'etmek', 'öğretmenim', 'karı', 'ten', 'dik', 'ip', 'din', 'ise', 'tür']);
  const low = x => x.toLocaleLowerCase('tr'), esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RX = [...DROP].filter(w => !FORMS.has(w) && !/^-/.test(w)).map(w => new RegExp('(^|[^a-zçğıöşüâîû])' + esc(low(w).replace(/[?.]$/, '')) + '(?![a-zçğıöşüâîû])'));
  Object.values(B).forEach(bk => Object.entries(bk).forEach(([k, v]) => {
    if (!/^iph\d/.test(k) || !v || !v.l) return;
    const keep = v.l.filter(q => !RX.some(r => r.test(low(q.full || ''))));
    if (keep.length >= 2) v.l = keep;
  }));
  Object.values(K.themes).forEach(T => T.les.forEach(L => {
    L.s.forEach(s => { if (s.list) s.list = s.list.filter(x => !DROP.has(x[0])); if (s.t === 'Новые слова: на все буквы') s.t = 'Новые слова'; });
    L.s = L.s.filter(s => s.k !== 'words' || s.list.length);
  }));
  // г) слово может стоять в нескольких темах, если нужно по теме: anne есть в «Куда и откуда» и нужна в «Семье»,
  //    beş и altı есть в «Где что находится» и нужны среди чисел (Hanna, 22.12)
  const COPY = { 'anne': ['t10', 0, 'baba'], 'bir': ['t05', 0, 'sıfır'], 'beş': ['t05', 0, 'dört'], 'altı': ['t05', 0, 'beş'] };
  Object.entries(COPY).forEach(([word, [tid, l, after]]) => {
    let item = null;
    Object.values(K.themes).forEach(T => T.les.forEach(L => L.s.forEach(st => { if (!item && st.list) item = st.list.find(x => x[0] === word) || null; })));
    const st = K.themes[tid].les[l].s.find(x => x.k === 'words'); if (!item || !st) return;
    const j = st.list.findIndex(x => x[0] === after); st.list.splice(j >= 0 ? j + 1 : st.list.length, 0, item);
  });
  const L2 = K.themes.t01.les[1], w = L2.s.find(s => s.t === 'Новые слова: кто'), i = w.list.findIndex(x => x[0] === 'o');
  if (!w.list.some(x => x[0] === 'biz')) w.list.splice(i + 1, 0, ['biz', 'Мы'], ['onlar', 'Они']);
  const r = L2.s.find(s => s.k === 'rule');
  if (!r.html.includes('Личные местоимения')) r.html = r.html.replace('<p>«Меня зовут»', `<h3>Личные местоимения</h3>
        ${'<div class="tw"><table><tr><th colspan="2">Один</th><th colspan="2">Много</th></tr>' + [['ben', 'я', 'biz', 'мы'], ['sen', 'ты', 'siz', 'вы; вежливое «Вы»'], ['o', 'он, она, оно', 'onlar', 'они']].map(a => `<tr><td><b lang="tr">${a[0]}</b></td><td>${a[1]}</td><td><b lang="tr">${a[2]}</b></td><td>${a[3]}</td></tr>`).join('') + '</table></div>'}
        <p>Рода в турецком нет: <b lang="tr">o</b> значит и «он», и «она», и «оно». Местоимения часто опускают, потому что лицо видно по окончанию; это будет в теме 6.</p>
        <h3>Как сказать «меня зовут»</h3>
        <p>«Меня зовут»`);
})();
