'use strict';
/* Турецкий: разнообразные задания, работа в тетради и справки о языке и быте. Шаги дописаны в конец занятий, отметки о пройденном не сдвигаются.
   Формат записи описан в kurs-hi2.js; турецкое внутри русского текста выделено *звёздочками*. */
if (window.KURS) (() => {
const K = window.KURS, up = s => K.clean(s);
/* темы 5–18: местоимение при глаголе и bir можно опустить, слово времени стоит свободно; в остальном строго, с указанием на ошибку */
const TIME = new Set('şimdi bugün yarın dün sabah akşam bazen genellikle hep'.split(' ').map(up));
const drop = (s, ru) => { let w = s.split(' ');
  w = w.filter((x, i) => i === w.length - 1 || !(['ben', 'sen', 'biz', 'siz', 'benim', 'senin', 'bizim', 'sizin'].includes(x) && !['de', 'da', 'değil', 'mi', 'için', 'gibi', 'kadar', 've'].includes(w[i + 1])));
  if (/^(Он|Она|Они) /.test(ru) && ['o', 'onlar'].includes(w[0]) && w.length > 1) w = w.slice(1);
  if (!/(^|[^а-яё])од(ин|на|но|ну|ного|ной)([^а-яё]|$)|\d/i.test(ru)) w = w.filter((x, i) => x !== 'bir' || i === w.length - 1 || ['şey', 'az', 'kaç', 'gün', 'buçuk'].includes(w[i + 1]) || (i && /^(yüz|bin|on|yirmi|otuz|kırk|elli)$/.test(w[i - 1])));
  w = w.filter((x, i) => !(x === 'daha' && i && /[dt][ae]n$/.test(w[i - 1])));   // benden (daha) uzun
  return w.join(' '); };
const low = s => s.replace(/[aeıioöuü]/g, '');
function free(v, q) {
  const x = up(v), ru = q.ru || '', X = drop(x, ru), hint = q.hint || '';
  if (q.a.some(a => drop(up(a), ru) === X)) return { ok: true };
  if (q.a.some(a => up(a).replace(/[ ']/g, '') === x.replace(/[ ']/g, ''))) return { ok: true, note: 'Верно. Пишется так: ' + q.a[0] };
  const sort = s => s.split(' ').sort().join(' '), core = s => s.split(' ').filter(w => !TIME.has(w)).join(' ');
  let best = null;
  for (const a of q.a) { const A = drop(up(a), ru);
    if (sort(A) === sort(X)) { if (core(A) === core(X) && A.split(' ').pop() === X.split(' ').pop()) return { ok: true, note: 'Верно. Обычный порядок: ' + a }; return { ok: false, sk: [], note: 'Слова верные, порядок другой.' }; }
    const W = X.split(' '), B = A.split(' '), miss = B.filter(w => !W.includes(w)), extra = W.filter(w => !B.includes(w)), n = miss.length + extra.length; if (!best || n < best.n) best = { n, miss, extra }; }
  const { miss, extra } = best, [m, e] = [miss[0], extra[0]];
  const note = miss.length === 1 && extra.length === 1 ? (low(m) === low(e) ? `Проверьте гласные: не ${e}, а ${m}.` : `Вместо ${e} нужно ${m}.`) : miss.length && !extra.length ? `Не хватает: ${miss.join(', ')}.` : !miss.length && extra.length ? `Лишнее: ${extra.join(', ')}.` : '';
  return { ok: false, sk: [], note: [note, hint].filter(Boolean).join(' ') };
}
window.KENGINE(K, { nrm: up, soft: up, mark: s => s.replace(/\*([^*]+)\*/g, '<b lang="tr">$1</b>'),
  check: (v, q, check0) => {
    if (!up(v)) return { ok: false, sk: [], note: '' };
    if (q.a.some(a => up(a) === up(v))) return { ok: true };
    if (q.t === 'pick') return { ok: false, sk: [], note: q.hint || '' };
    if (/^t(0[5-9]|1\d)$/.test((q.sk || [])[0])) return free(v, q);
    if (q.t === 'order') return { ok: false, sk: [], note: 'Слова верные, порядок другой.' };
    const r = check0(v, { ...q, bk: 0, sk: q.sk || [] }); return { ...r, note: r.note || (r.ok ? '' : q.hint || '') };
  } });
const { more, bank, tab, cloze, sort, text, d, note, md } = K._.E, T = K.themes;
/* короткая справка в конце правила */
const spr = (id, l, s, t) => { T[id].les[l].s[s].html += '\n' + md(t); };

/* ---------- 1. Знакомство и приветствия ---------- */
bank('t01', 'Вспомните, кто говорит и в какое время дня.', {
  p: { P: ['Соедините случай и слова', `
    утром в пекарне = Günaydın!
    вечером в ресторане = İyi akşamlar!
    перед сном = İyi geceler!
    вы уходите = Hoşça kal!
    гость уходит = Güle güle!
    гость пришёл = Hoş geldiniz!
    подаёте чай = Buyurun!
    задели прохожего = Pardon!`] },
  r: { R: ['Что ответить?', `
    Hoş geldiniz! => Hoş bulduk! | Güle güle! | Rica ederim.
    Teşekkürler! => Rica ederim. | Hoş bulduk! | Pardon!
    Hoşça kal! => Güle güle! | Günaydın! | Buyurun!
    Görüşürüz! => Görüşürüz! | Hoş geldiniz! | Lütfen!
    Günaydın! => Günaydın! | İyi geceler! | Güle güle!
    Buyurun! => Teşekkürler! | Hoş geldiniz! | Rica ederim.`] },
  z: { S: `
    {Hoşça|Hoş|İyi} kal! = Пока! (вы уходите)
    Güle {güle|kal|günler}! = Пока! (вы остаётесь)
    İyi {akşamlar|geldiniz|kal}! = Добрый вечер!
    Hoş {geldiniz|bulduk|kal}! = Добро пожаловать!
    Hoş {bulduk|geldiniz|ederim}! = Ответ гостя на «добро пожаловать»
    Rica {ederim|bulduk|lütfen}. = Не за что.
    {Evet|Hayır|Pardon}, lütfen. = Да, пожалуйста.
    {Hayır|Evet|Lütfen}, teşekkürler. = Нет, спасибо.` },
  n: { hint: 'Окончание показывает, чьё имя: adım моё, adın твоё, adı его или её, adınız ваше.', S: `
    {Adım|Adın|Adınız} Murat. = Меня зовут Мурат. // Benim adım Murat.
    {Adın|Adım|Adı} ne? = Как тебя зовут? // Senin adın ne?
    {Adınız|Adın|Adım} ne? = Как вас зовут? // Sizin adınız ne?
    {Adı|Adım|Adınız} Elif. = Её зовут Элиф. // Onun adı Elif.
    Ben {de|ne|kim} memnun oldum. = Мне тоже приятно познакомиться.
    Merhaba, {ben|sen|o} Ayşe. = Здравствуйте, я Айше.
    O {kim|de|ad}? = Кто он?
    {Adı|Adın|Adım} ne? = Как его зовут? // Onun adı ne?` },
  h: { hint: 'Кого спрашивают: одного друга или кого-то на «вы»?', S: `
    {Nasılsın|Nasılsınız|İyiyim}, Ali? = Как дела, Али? (на «ты»)
    İyi akşamlar, {nasılsınız|nasılsın|iyiyim}? = Добрый вечер, как у вас дела?
    Çok {iyiyim|yorgunum|nasılsın}, teşekkürler. = У меня всё очень хорошо, спасибо.
    {Biraz|Çok|Fena} yorgunum. = Я немного устал. // Ben biraz yorgunum.
    Fena {değil|oldum|kal}, ya sen? = Неплохо, а ты?
    İyiyim, ya {siz|sen|ben}? = Хорошо, а вы?
    Ben {de|ya|ne} iyiyim. = У меня тоже всё хорошо.` },
  q: { P: ['Соедините реплику и ответ', `
    Nasılsın? = İyiyim, ya sen?
    Adınız ne? = Adım Murat.
    Teşekkürler! = Rica ederim.
    Hoş geldiniz! = Hoş bulduk!
    Hoşça kal! = Güle güle!
    Memnun oldum. = Ben de.`] },
  v: { T: ['Обратитесь на «вы»', `
    Nasılsın? => Nasılsınız? = Как у вас дела?
    Adın ne? => Adınız ne? = Как вас зовут?
    İyiyim, ya sen? => İyiyim, ya siz? = Хорошо, а вы?
    Merhaba, nasılsın? => Merhaba, nasılsınız? = Здравствуйте, как у вас дела?
    Günaydın! Adın ne? => Günaydın! Adınız ne? = Доброе утро! Как вас зовут?`] },
});
K.SK.t01 = 'Приветствия во фразах';
more('t01', 0,
  d('Реплика к реплике', 12, 'p r z:gap,fix'),
  cloze('Гости из Анкары', 'Вечером в пансион приезжают новые гости, пожилая пара из Анкары. Утром уезжает немецкий турист Ханс. Выберите, что говорят Айше и гости.', `
    (Восемь вечера. Звонок в дверь, Айше открывает.)
    Ayşe: {İyi akşamlar|Günaydın|İyi geceler}! {Hoş geldiniz|Hoş bulduk|Hoşça kal}!
    Orhan Bey: {Hoş bulduk|Hoş geldiniz|Rica ederim}!
    (Айше ставит перед гостями чай.)
    Ayşe: {Buyurun|Pardon|Görüşürüz}!
    Seda Hanım: {Teşekkürler|Rica ederim|Günaydın}!
    Ayşe: {Rica ederim|Hoş bulduk|Teşekkürler}.
    (Утро. Ханс с рюкзаком идёт к двери.)
    Hans: {Hoşça kal|Güle güle|Hoş geldiniz}, Ayşe! {Teşekkür ederim|Rica ederim|Hoş bulduk}!
    Ayşe: {Güle güle|Hoşça kal|Hoş bulduk}! {İyi yolculuklar|İyi geceler|Hoş geldin}!`),
  note('z:tr 6, z:ear 3'));
more('t01', 1,
  tab('Чьё имя', 'Впишите форму слова «ad», потом фразу «… зовут Али».', ['Кто', 'Имя', 'Фраза'], [['ben', '?adım', '?Adım Ali'], ['sen', '?adın', '?Adın Ali'], ['o', '?adı', '?Adı Ali'], ['siz', '?adınız', '?Adınız Ali']]),
  d('Фразы о знакомстве', 12, 'n:gap,fix,ord,tr'),
  cloze('Али и гости', 'Завтрак в пансионе. Али подсаживается к гостям из Анкары. Поставьте «ad» в нужную форму или выберите слово.', `
    (Али садится за стол к пожилому гостю.)
    Ali: Merhaba! {Adım:ad} Ali. {Adınız:ad} ne?
    Orhan Bey: Ben Orhan. Memnun {oldum|bulduk|ederim}.
    Ali: Ben {de|ne|kim} memnun oldum. O {kim|ne|de}?
    (Али показывает на соседний стол: там Мурат что-то пишет в блокноте. Седа-ханым познакомилась с ним ещё вчера.)
    Seda Hanım: O Murat Bey.
    (Под столом мяукает белая кошка. Седа-ханым показывает на неё.)
    Seda Hanım: {Adı:ad} ne?
    Ali: {Adı:ad} Pamuk!`),
  note('n:tr 6, n:ear 3'));
more('t01', 2,
  d('Как дела: разное', 12, 'q h:gap,fix,tr v'),
  cloze('Утро Элиф', 'Элиф спешит на работу и по дороге встречает двоих: племянника Али и гостя пансиона Мурата. Выберите подходящее.', `
    (На лестнице Элиф видит Али с портфелем.)
    Elif: Günaydın, Ali! {Nasılsın|Nasılsınız|Yorgunum}?
    Ali: İyiyim! Ya {sen|siz|ben}?
    Elif: Biraz {yorgunum|adım|siz}. {Görüşürüz|Hoş geldiniz|Buyurun}!
    (У двери стоит Мурат. С гостем Элиф пока на «вы».)
    Elif: Günaydın, Murat Bey! {Nasılsınız|Nasılsın|Adın}?
    Murat: Teşekkürler, çok {iyiyim|değil|biraz}. Siz nasılsınız, Elif Hanım?
    Elif: Ben {de|ya|ne} iyiyim, teşekkürler.`),
  note('h:tr 4, v 4, n:tr 2, h:ear 3'));
spr('t01', 0, 1, `
  ! У двери
  ! Гостю говорят *hoş geldiniz* ещё на пороге и часто предлагают *kolonya*: лимонный одеколон, которым протирают руки. Его же разносят в междугородних автобусах. Достаточно подставить ладони.`);
spr('t01', 1, 1, `
  ! Госпожа Элиф и господин Мурат
  ! В вежливой речи к имени, а не к фамилии, добавляют *Hanım* или *Bey*: *Elif Hanım, Murat Bey*. Привычка старше фамилий: закон о них приняли только в 1934 году, и тогда же Мустафа Кемаль получил фамилию Ататюрк, «отец турок».`);

/* ---------- 2. Звуки и гармония гласных ---------- */
bank('t02', 'Смотрите на последнюю гласную слова.', {
  r: { hint: 'Проверьте точки и хвостики.', R: ['Где слово написано верно?', `
    сахар => şeker | seker | çeker
    дерево => ağaç | agaç | ağac
    свет => ışık | işık | isik
    ребёнок => çocuk | cocuk | çoçuk
    птица => kuş | kus | küş
    глаз => göz | goz | gös
    гора => dağ | dag | daş
    собака => köpek | kopek | köpeg
    молоко => süt | sut | şüt
    девочка => kız | kiz | kıs`] },
  u: { hint: 'I без точки это ı, İ с точкой это i.', T: ['Перепишите строчными буквами', `
    IŞIK => ışık = свет
    KIZ => kız = девочка
    İYİ => iyi = хороший
    ÇAY => çay = чай
    KUŞ => kuş = птица
    AĞAÇ => ağaç = дерево
    SÜT => süt = молоко
    KÖPEK => köpek = собака`] },
  p: { P: ['Соедините слово и перевод', `
    cam = стекло
    çay = чай
    ışık = свет
    dağ = гора
    göz = глаз
    yol = дорога
    kuş = птица
    su = вода
    ekmek = хлеб
    ağaç = дерево`] },
  f: { T: ['Окончание не то. Исправьте', `
    evlar => evler = дома
    kitapler => kitaplar = книги
    günlar => günler = дни
    çocukler => çocuklar = дети
    gözlar => gözler = глаза
    masaler => masalar = столы
    kuşler => kuşlar = птицы
    kedilar => kediler = кошки
    yoller => yollar = дороги`] },
  o: { T: ['Верните единственное число', `
    arabalar => araba = машина
    köpekler => köpek = собака
    ağaçlar => ağaç = дерево
    elmalar => elma = яблоко
    defterler => defter = тетрадь
    kızlar => kız = девочка
    arkadaşlar => arkadaş = друг`] },
  c: { hint: 'После a, ı ставим ı; после e, i ставим i; после o, u ставим u; после ö, ü ставим ü.', S: `
    Bir {sütlü|sütlu|sütli:süt} kahve, lütfen. = Кофе с молоком, пожалуйста. // Sütlü kahve, lütfen.
    Bir {limonlu|limonlı|limonlü:limon} çay, lütfen. = Чай с лимоном, пожалуйста. // Limonlu çay, lütfen.
    Bir {etli|etlı|etlu:et} çorba, lütfen. = Суп с мясом, пожалуйста. // Etli çorba, lütfen.
    Bir {peynirli|peynirlı|peynirlu:peynir} ekmek, lütfen. = Хлеб с сыром, пожалуйста. // Peynirli ekmek, lütfen.
    Şekerli {mi|mı|mu}? = С сахаром?
    Ballı {mı|mi|mu}? = С мёдом?
    Limonlu {mu|mü|mı}? = С лимоном?
    Sütlü {mü|mu|mi}? = С молоком?
    Yumurtalı {mı|mi|mu}? = С яйцом?` },
});
K.SK.t02 = 'Буквы и гармония в деле';
more('t02', 0,
  d('Точки и хвостики', 12, 'r u p'));
more('t02', 1,
  sort('Какая группа?', 'Какое окончание множественного числа примет слово?', ['-lar', '-ler'], ['araba, kitap, çocuk, yol, kız', 'ev, defter, gün, göz, köpek, kedi']),
  tab('Таблица форм', 'Впишите множественное число, а в последних строках единственное.', ['Одно', 'Много'], [['ev', '?evler'], ['masa', '?masalar'], ['göz', '?gözler'], ['kuş', '?kuşlar'], ['kalem', '?kalemler'], ['ağaç', '?ağaçlar'], ['?çocuk', 'çocuklar'], ['?gün', 'günler']]),
  d('Найдите ошибку', 12, 'f o'),
  note('f 5, o 4, u 3'));
more('t02', 2,
  sort('Четыре варианта', 'Какое окончание «с чем-то» примет слово?', ['-lı', '-li', '-lu', '-lü'], ['bal, yumurta', 'şeker, et, peynir', 'limon, tuz', 'süt, göz']),
  tab('С чем и вопрос', 'Впишите форму «с чем-то», потом вопрос с частицей.', ['Слово', 'С чем', 'Вопрос'], [['süt', '?sütlü', '?sütlü mü'], ['bal', '?ballı', '?ballı mı'], ['limon', '?limonlu', '?limonlu mu'], ['peynir', '?peynirli', '?peynirli mi'], ['tuz', '?tuzlu', '?tuzlu mu']]),
  d('Заказ без ошибок', 12, 'c:gap,lem,fix,ord'),
  cloze('Завтрак в кафе', 'Элиф завтракает в кафе, garson это официант. Поставьте слова в форму «с чем-то» и выберите частицу.', `
    Garson: Günaydın! Hoş geldiniz!
    Elif: Hoş bulduk! Bir {limonlu:limon} çay, lütfen.
    Garson: Şekerli {mi|mı|mu}?
    Elif: Hayır, {ballı:bal} çay, lütfen. Bir {peynirli:peynir} ekmek, lütfen.
    Garson: Yumurtalı {mı|mi|mü}?
    Elif: Evet, {yumurtalı:yumurta}. Teşekkürler!
    Garson: {Afiyet olsun|Hoş bulduk|İyi geceler}!`),
  note('c:tr 6, c:ear 3'));
spr('t02', 0, 0, `
  ! Алфавиту меньше ста лет
  ! До 1928 года по-турецки писали арабскими буквами. Для восьми турецких гласных в этом письме не хватало знаков, и многие слова приходилось угадывать. Новый алфавит на латинской основе ввели законом 1 ноября 1928 года, а газеты перешли на него за считаные недели.`);
spr('t02', 2, 2, `
  ! Чай моложе кофе
  ! Кофе в Стамбуле пьют с XVI века, и след остался в слове *kahvaltı* «завтрак»: *kahve* + *altı*, то, что едят до кофе. А чай стал народным напитком только в XX веке, когда его начали выращивать у Чёрного моря, в Ризе. Сейчас его подают повсюду, в маленьких стаканах без ручки и обычно без молока.`);

/* ---------- 3. Это что и кто ---------- */
bank('t03', 'Посмотрите, где стоит слово: порядок в турецком строгий.', {
  big: { S: `
      Bu yeni bir telefon değil, eski ama çok güzel. = Это не новый телефон, он старый, но очень красивый.
      Bu araba büyük ve pahalı, şu araba küçük ve ucuz. = Эта машина большая и дорогая, а та маленькая и дешёвая.
      Bu kim? Bu Murat, o doktor değil, öğretmen. = Кто это? Это Мурат, он не врач, а учитель.
      Bu çanta güzel mi? Evet, ama çok pahalı. = Эта сумка красивая? Да, но очень дорогая.
      Şu pencere değil, büyük bir kapı. = Вон то не окно, а большая дверь.` },
  a: { hint: 'О вещах и животных спрашивают ne, о людях kim.', S: `
    Bu {ne|kim|o}? = Что это?
    Bu {kim|ne|şu}? = Кто это?
    {Şu|Kim|Ne} telefon. = Вон то телефон. // O telefon.
    Bu {anahtar|çanta|telefon}. = Это ключ.
    Murat {garson|doktor|öğrenci}. = Мурат официант.
    Ayşe {öğrenci|öğretmen|garson}. = Айше студентка.
    Bu {bilgisayar|telefon|defter}. = Это компьютер.
    {Kim|Ne|Bu} öğretmen? = Кто учитель? // Öğretmen kim?` },
  q: { T: ['Задайте вопрос к ответу: что это или кто это?', `
    Bu çanta. => Bu ne? = Что это?
    Bu Murat. => Bu kim? = Кто это?
    Şu telefon. => Şu ne? // O ne? = Что вон там?
    Bu kedi. => Bu ne? = Кто это? (о животном)
    Bu öğretmen. => Bu kim? = Кто это?
    O garson. => O kim? = Кто он?`] },
  p: { P: ['Соедините вопрос и ответ', `
    Bu ne? = Bu çanta.
    Bu kim? = Bu Elif.
    Adınız ne? = Adım Ali.
    Nasılsınız? = Çok iyiyim.
    Kim doktor? = Murat doktor.
    Çay sütlü mü? = Hayır, limonlu.`] },
  d: { hint: 'değil стоит после слова, которое отрицаем; частица вопроса подстраивается под последнюю гласную.', S: `
    Bu kapı {değil|yanlış|hayır}, pencere. = Это не дверь, а окно.
    Bu lamba {mı|mi|mu}? = Это лампа?
    Ali turist {mi|mı|mu}? = Али турист?
    Murat doktor {mu|mü|mı}? = Мурат врач?
    Doğru {mu|mü|mı}? = Верно?
    {Hayır|Evet|Değil}, bu fotoğraf değil. = Нет, это не фотография.
    Elif garson {değil|yanlış|mi}, öğretmen. = Элиф не официантка, а учительница.` },
  x: { T: ['Ответьте «нет» и поправьте, слово в скобках', `
    Bu kapı mı? (pencere) => Hayır, kapı değil, pencere. // Hayır, bu kapı değil, pencere. = Нет, не дверь, а окно.
    Bu kalem mi? (anahtar) => Hayır, kalem değil, anahtar. // Hayır, bu kalem değil, anahtar. = Нет, не ручка, а ключ.
    Ali doktor mu? (turist) => Hayır, doktor değil, turist. // Hayır, Ali doktor değil, turist. = Нет, не врач, а турист.
    Elif garson mu? (öğrenci) => Hayır, garson değil, öğrenci. // Hayır, Elif garson değil, öğrenci. = Нет, не официантка, а студентка.
    Bu köpek mi? (kedi) => Hayır, köpek değil, kedi. // Hayır, bu köpek değil, kedi. = Нет, не собака, а кошка.`] },
  m: { T: ['Превратите в вопрос', `
    Bu anahtar. => Bu anahtar mı? = Это ключ?
    Elif öğretmen. => Elif öğretmen mi? = Элиф учительница?
    Ali doktor. => Ali doktor mu? = Али врач?
    Bu telefon. => Bu telefon mu? = Это телефон?
    Bu çanta. => Bu çanta mı? = Это сумка?
    Murat turist. => Murat turist mi? = Мурат турист?`] },
  e: { hint: 'Bu ev yeni «этот дом новый», bu yeni bir ev «это новый дом».', S: `
    Bu {yeni bir|bir yeni|yeni ve} ev. = Это новый дом.
    {Bunlar|Ne|Kim} kitap. = Это книги.
    Bu araba çok {pahalı|ucuz|eski}. = Эта машина очень дорогая.
    Bu çanta güzel {ama|ve|bir} pahalı. = Эта сумка красивая, но дорогая.
    Bu {eski|yeni|büyük} bir bilgisayar. = Это старый компьютер.
    Bu telefon yeni {mi|mı|mu}? = Этот телефон новый?
    Bu pencere {küçük|büyük|güzel} değil. = Это окно не маленькое.
    Ev büyük {ve|ama|değil} güzel. = Дом большой и красивый.` },
  g: { P: ['Найдите противоположности', `
    yeni = eski
    büyük = küçük
    pahalı = ucuz
    doğru = yanlış
    evet = hayır`] },
  s: { T: ['Перестройте: из «этот … какой» в «это какой …»', `
    Bu ev yeni. => Bu yeni bir ev. = Это новый дом.
    Bu çanta güzel. => Bu güzel bir çanta. = Это красивая сумка.
    Bu araba eski. => Bu eski bir araba. = Это старая машина.
    Bu telefon pahalı. => Bu pahalı bir telefon. = Это дорогой телефон.
    Bu pencere büyük. => Bu büyük bir pencere. = Это большое окно.
    Bu lamba küçük. => Bu küçük bir lamba. = Это маленькая лампа.`] },
  o: { T: ['Скажите противоположное', `
    Bu çanta pahalı. => Bu çanta ucuz. = Эта сумка дешёвая.
    Bu ev büyük. => Bu ev küçük. = Этот дом маленький.
    Bu telefon yeni. => Bu telefon eski. = Этот телефон старый.
    Bu doğru. => Bu yanlış. = Это неверно.
    Bu küçük bir kapı. => Bu büyük bir kapı. = Это большая дверь.`] },
});
K.SK.t03 = 'Это что и кто: во фразах';
more('t03', 0,
  sort('Ne или kim?', 'Каким словом спросят об этом по-турецки?', ['ne', 'kim'], ['kedi, anahtar, köpek, bilgisayar, kuş', 'garson, Elif, çocuk, doktor, öğrenci']),
  d('Вопрос и ответ', 12, 'q p a:gap,fix,tr'),
  note('a:tr 5, q 4, a:ear 3'));
more('t03', 1,
  d('Опровергните', 14, 'x m d:gap,fix,ord'),
  cloze('Альбом', 'Элиф листает фотоальбом Али и спрашивает, что и кто на снимках. Выберите частицу или слово.', `
    Elif: Bu ne? Bu ev {mi|mı|mu}?
    Ali: Hayır, ev {değil|yanlış|evet}. Bu kapı.
    Elif: Bu {kim|ne|mi}? Doktor {mu|mü|mı}?
    Ali: Hayır, doktor değil, {öğretmen|kapı|lamba}.
    Elif: Şu köpek {mi|mı|mu}?
    Ali: {Hayır|Evet|Değil}, köpek değil, kedi!
    Elif: Bu Murat. {Doğru|Turist|Pencere} mu?
    Ali: {Evet|Hayır|Yanlış}, doğru.`),
  note('x 4, m 3, d:tr 4, d:ear 3'));
more('t03', 2,
  d('Какой: разное', 14, 'g s o e:gap,fix,ord'),
  cloze('Две сумки', 'Элиф выбирает в магазине сумку и книгу. Выберите слово по смыслу.', `
    Bu {yeni|kim|değil} bir çanta. Bu çanta çok {güzel|bir|ne} {ama|mi|bunlar} pahalı. Şu çanta {pahalı|kapı|doktor} değil, ucuz. {Ama|Ne|Kim} şu çanta eski.
    {Bunlar|Kim|Doğru} kitap. Bu kitap büyük, şu kitap {küçük|garson|mı}. Bu {güzel bir|bir güzel|güzel ve} kitap!`),
  d('Длинные фразы', 5, 'big:tr'),
  note('e:tr 4, s 4, o 3, e:ear 3'));
spr('t03', 1, 2, `
  ! «Нет» без слов
  ! Турки часто говорят «нет» одним движением: поднимают брови или слегка откидывают голову назад, иногда цокая языком. Это не раздражение, а обычный ответ. Покачать головой из стороны в сторону тоже можно, но это могут понять как «не понял».`);

/* ---------- 4. Где что находится ---------- */
bank('t4', 'Гласная a или e по последней гласной слова, согласная t после глухой.', {
  big: { S: `
      Masada bir bardak var ama tabak yok, tabak mutfakta. = На столе есть стакан, но нет тарелки, тарелка на кухне.
      Anahtar bende değil, Elif'te, Elif şimdi ofiste. = Ключ не у меня, а у Элиф, Элиф сейчас в офисе.
      Büyük bir odada iki yatak ve küçük bir masa var. = В большой комнате две кровати и маленький стол.
      Otelde klima var mı? Hayır, yok, ama televizyon var. = В отеле есть кондиционер? Нет, но есть телевизор.
      Üst katta kafe yok, kafe alt katta. = На верхнем этаже нет кафе, кафе на нижнем.` },
  l: { S: `
    Çanta {masada|masade|masata:masa}. = Сумка на столе.
    Dosya {dolapta|dolapda|dolapte:dolap}. = Папка в шкафу.
    Murat {ofiste|ofisde|ofista:ofis}. = Мурат в офисе.
    Öğrenci {sınıfta|sınıfda|sınıfte:sınıf}. = Студент в аудитории.
    Anahtar {nerede|ne|kim}? = Где ключ? // Nerede anahtar?
    Elif {okulda|okulde|okulta:okul}. = Элиф в школе.
    Gazete {sandalyede|sandalyeda|sandalyete:sandalye}. = Газета на стуле.
    Gözlük {rafta|rafda|rafte:raf}. = Очки на полке.
    Kedi {mutfakta|mutfakda|mutfakte:mutfak}. = Кошка на кухне.
    Şemsiye {evde|evda|evte:ev}. = Зонт дома.
    Ali {İstanbul'da|İstanbul'de|İstanbul'ta:İstanbul}. = Али в Стамбуле.
    Ayşe {Paris'te|Paris'de|Paris'ta:Paris}. = Айше в Париже.` },
  p: { P: ['Соедините вещь и место, где она обычно', `
    ekmek = mutfakta
    kitap = rafta
    öğrenci = sınıfta
    para = çantada
    araba = yolda
    kuş = ağaçta`] },
  v: { hint: 'var есть, yok нет; değil отрицает место или признак.', S: `
    Odada ayna {var|yok|değil}. = В комнате есть зеркало. // Odada bir ayna var.
    Masada bardak {yok|var|değil}. = На столе нет стакана.
    Mutfakta tabak var {mı|mi|mu}? = На кухне есть тарелка?
    Otelde lokanta yok {mu|mı|mü}? = В отеле нет ресторана?
    {Burada|Nerede|Ne} klima var. = Здесь есть кондиционер.
    Alt {katta|katda|katte:kat} kafe var. = На нижнем этаже есть кафе. // Alt katta bir kafe var.
    Duvarda {saat|yastık|çiçek} yok. = На стене нет часов.
    Yatakta bir {yastık|harita|klima} var. = На кровати одна подушка.` },
  w: { hint: 'Было «что есть в этом месте», стало «где эта вещь»: предмет вперёд, var не нужно.', T: ['Перестройте: из «на столе есть книга» в «книга на столе»', `
    Masada kitap var. => Kitap masada. = Книга на столе.
    Duvarda harita var. => Harita duvarda. = Карта на стене.
    Dolapta bardak var. => Bardak dolapta. = Стакан в шкафу.
    Çantada para var. => Para çantada. = Деньги в сумке.
    Sandalyede kedi var. => Kedi sandalyede. = Кошка на стуле.
    Rafta dosya var. => Dosya rafta. = Папка на полке.`] },
  y: { T: ['Скажите, что этого нет', `
    Odada televizyon var. => Odada televizyon yok. = В комнате нет телевизора.
    Burada kafe var. => Burada kafe yok. = Здесь нет кафе.
    Otelde klima var. => Otelde klima yok. = В отеле нет кондиционера.
    Masada çiçek var. => Masada çiçek yok. = На столе нет цветка.
    Mutfakta tabak var. => Mutfakta tabak yok. = На кухне нет тарелки.`] },
  k: { hint: 'У кого: bende, sende, onda, bizde, sizde, onlarda. С именем через апостроф.', S: `
    Anahtar {bende|benda|bente:ben}. = Ключ у меня.
    Bilet {kimde|nerede|kim}? = У кого билет? // Kimde bilet?
    Gözlük {onda|oda|onde:o}. = Очки у него.
    Kitap masada {değil|yok|var}, çantada. = Книга не на столе, а в сумке.
    Murat evde {mi|mı|mu}? = Мурат дома?
    Telefon {sende|senda|sente:sen} mi? = Телефон у тебя?
    Para {onlarda|onlarde|onlarta:onlar} değil. = Деньги не у них.
    Elif şimdi {orada|nerede|kimde}. = Элиф сейчас там. // Şimdi Elif orada.
    Dosya {Ayşe'de|Ayşe'da|Ayşe'te:Ayşe}. = Папка у Айше.` },
  x: { T: ['Ответьте «нет» и скажите, где это на самом деле', `
    Kitap masada mı? (çanta) => Hayır, masada değil, çantada. // Hayır, kitap masada değil, çantada. = Нет, не на столе, а в сумке.
    Murat evde mi? (ofis) => Hayır, evde değil, ofiste. // Hayır, Murat evde değil, ofiste. = Нет, не дома, а в офисе.
    Anahtar sende mi? (Elif) => Hayır, bende değil, Elif'te. // Hayır, anahtar bende değil, Elif'te. = Нет, не у меня, а у Элиф.
    Saat duvarda mı? (raf) => Hayır, duvarda değil, rafta. // Hayır, saat duvarda değil, rafta. = Нет, не на стене, а на полке.
    Bilet dolapta mı? (dosya) => Hayır, dolapta değil, dosyada. // Hayır, bilet dolapta değil, dosyada. = Нет, не в шкафу, а в папке.`] },
  r: { R: ['Выберите ответ', `
    Anahtar kimde? => Ayşe'de. | Dolapta. | Evet, var.
    Çantada ne var? => Para ve bilet. | Çanta masada. | Hayır, değil.
    Murat nerede? => Şimdi bankada. | Murat kim? | Evet, Murat.
    Evde kahve var mı? => Hayır, yok. | Hayır, değil. | Kahve nerede?
    Kedi yatakta mı? => Hayır, yatakta değil. | Hayır, yok mu? | Yatak burada.`] },
});
K.SK.t4 = 'Где что находится: во фразах';
more('t4', 0,
  sort('Четыре вида одного окончания', 'Какое окончание «где» примет слово?', ['-da', '-de', '-ta', '-te'], ['masa, okul, oda, duvar', 'ev, sandalye, defter', 'dolap, raf, mutfak, sınıf', 'ofis, Paris']),
  tab('Таблица форм', 'Впишите форму «где», потом фразу «Элиф там».', ['Слово', 'Где', 'Фраза «Элиф …»'], [['okul', '?okulda', '?Elif okulda'], ['ofis', '?ofiste', '?Elif ofiste'], ['ev', '?evde', '?Elif evde'], ['mutfak', '?mutfakta', '?Elif mutfakta'], ['İzmir', "?İzmir'de", "?Elif İzmir'de"]]),
  d('Где это: разное', 12, 'p l:gap,lem,fix'),
  cloze('Утро в офисе', 'Утро: кто где и где что лежит. Поставьте слова в форму «где».', `
    Murat {ofiste:ofis}. Dosya {rafta:raf}, kalem {masada:masa}. Anahtar nerede? Anahtar {çantada:çanta}. Çanta {sandalyede:sandalye}.
    Elif {okulda:okul}. Çocuklar {sınıfta:sınıf}. Ali {evde:ev}. Ali {mutfakta:mutfak}: çay ve kahve {dolapta:dolap}.`),
  note('l:lem 4, l:tr 5, l:ear 3'));
more('t4', 1,
  d('Есть, нет, где', 14, 'w y v:gap,fix,ord'),
  cloze('Номер в отеле', 'Элиф заселилась в отель и описывает его подруге. Выберите слово, а где дано слово, поставьте его в форму «где».', `
    Bu otel büyük. Alt {katta:kat} lokanta {var|değil|ne}. Üst katta oda var. {Odada:oda} yatak ve dolap var.
    Televizyon var {mı|mi|mu}? Evet, var. Klima var mı? Hayır, klima {yok|değil|var}. Ayna {duvarda:duvar}. Çiçek {masada:masa}. Oda küçük {ama|mı|yok} güzel.`),
  note('v:tr 5, w 4, y 3, v:ear 3'));
more('t4', 2,
  tab('У кого', 'Впишите «у меня, у тебя…», потом «не у меня, не у тебя…».', ['Кто', 'У кого', 'Не у кого'], [['ben', '?bende', '?bende değil'], ['sen', '?sende', '?sende değil'], ['o', '?onda', '?onda değil'], ['biz', '?bizde', '?bizde değil'], ['siz', '?sizde', '?sizde değil'], ['onlar', '?onlarda', '?onlarda değil']]),
  d('Не там и не у того', 14, 'x r k:gap,lem,fix,ord'),
  text('Чтение: где очки?', `
    Gözlük nerede? Murat şimdi evde, ama gözlük yok. Masada gazete ve bardak var, gözlük yok. Dolapta kitaplar var. Rafta saat var. Gözlük orada değil.
    Çantada ne var? Çantada telefon, para ve anahtar var. «Elif, gözlük sende mi?» «Hayır, bende değil. Ayna nerede, Murat?» «Ayna duvarda.» Aynada Murat var. Gözlük de orada!`, `
    Murat nerede? => Evde. | Ofiste. | Okulda.
    Masada ne var? => Gazete ve bardak. | Gözlük ve saat. | Kitaplar.
    Gözlük Elif'te mi? => Hayır, Elif'te değil. | Evet, Elif'te. | Elif ofiste.
    Ayna nerede? => Duvarda. | Çantada. | Masada.`),
  d('Длинные фразы', 5, 'big:tr'),
  note('x 4, k:tr 5, k:ear 3'));
spr('t4', 1, 2, `
  ! Этажи и тапочки
  ! Счёт этажей начинается со второго: внизу *zemin kat*, а *birinci kat* «первый этаж» это по-нашему второй. Входя в дом, снимают обувь у двери, и гостю дают *terlik*, тапочки. Проходить в уличной обуви невежливо, даже если хозяева уговаривают.`);

/* проверка темы берёт и новые виды заданий */
Object.entries({ t01: 'z:gap,fix n:gap,fix h:gap,fix v r', t02: 'r u f c:gap,fix', t03: 'big:tr a:fix q x d:fix s e:fix', t4: 'big:tr l:fix v:fix w x k:fix' }).forEach(([id, g]) => { const L = T[id].les, s = L[L.length - 1].s[0]; s.gens = s.gens.concat(K._.E.gens(id, g)); });
})();
