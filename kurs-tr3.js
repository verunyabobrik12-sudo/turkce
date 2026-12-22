'use strict';
/* Турецкий, темы 5–9. Формат записи описан в kurs-hi2.js; турецкое внутри русского текста выделено *звёздочками*. */
if (window.KURS) (() => {
const K = window.KURS, { theme, rule, w, tab, cloze, sort, text, dlg, free, d } = K._.E;
const put = o => { K.ROUTE[+o.id.slice(1) - 1] = theme(o); };

/* ---------- 5. Числа и цены ---------- */
put({
  id: 't05', t: 'Числа и цены', can: 'Посчитаете, спросите цену, купите что-то на рынке и назовёте этаж.',
  hint: 'После числа имя остаётся в единственном числе.',
  banks: {
    big: { S: `
      Yedinci katta dört oda ve iki büyük dolap var. = На седьмом этаже четыре комнаты и два больших шкафа.
      Bu eski lamba bin beş yüz lira, çok pahalı! = Эта старая лампа стоит тысячу пятьсот лир, очень дорого!
      İki şişe su ve yarım kilo peynir, lütfen, toplam ne kadar? = Две бутылки воды и полкило сыра, пожалуйста, сколько всего?
      Binada asansör yok ama daire altıncı katta. = В здании нет лифта, а квартира на шестом этаже.
      Üçüncü sınıfta kaç öğrenci var? Yirmi sekiz. = Сколько студентов в третьей аудитории? Двадцать восемь.
      Son sokakta küçük bir kafe var, kahve orada altmış lira. = На последней улице есть маленькое кафе, кофе там шестьдесят лир.
      Bu kaçıncı ders? On birinci ders. = Который это урок? Одиннадцатый урок.` },
    n: { T: ['Напишите ответ словом', `
      5 + 2 => yedi
      4 + 4 => sekiz
      10 - 1 => dokuz
      2 + 1 => üç
      8 - 4 => dört
      6 + 4 => on
      1 + 1 => iki
      3 + 3 => altı
      7 - 7 => sıfır
      9 - 4 => beş`] },
    s: { S: `
      Masada üç {kitap|kitaplar|kitapta} var. = На столе три книги. // Masada üç tane kitap var.
      Odada iki {yatak|yataklar|yatakta} var. = В комнате две кровати. // Odada iki tane yatak var.
      Sınıfta sekiz {öğrenci|öğrenciler|öğretmen} var. = В аудитории восемь студентов.
      Otelde {kaç|ne|kim} oda var? = Сколько в отеле комнат? // Otelde kaç tane oda var?
      Dolapta dört {bardak|bardaklar|tabak} var. = В шкафу четыре стакана. // Dolapta dört tane bardak var.
      Ofiste yedi {kişi|kişiler|kaç} var. = В офисе семь человек.
      Çantada üç {tane|taneler|kişi} elma var. = В сумке три яблока. // Çantada üç elma var.
      Mutfakta {dokuz|sekiz|on} sandalye var. = На кухне девять стульев. // Mutfakta dokuz tane sandalye var.
      Evde kaç {kişi|kişiler|tane} var? = Сколько человек дома?
      Burada {on|sıfır|altı} araba var. = Здесь десять машин. // Burada on tane araba var.` },
    p: { P: ['Соедините число и слово', `
      20 = yirmi
      30 = otuz
      40 = kırk
      50 = elli
      60 = altmış
      70 = yetmiş
      80 = seksen
      90 = doksan
      100 = yüz
      1000 = bin`] },
    m: { hint: 'Слова идут от большего к меньшему и пишутся раздельно; перед yüz и bin слово bir не ставят.', T: ['Запишите число словами', `
      24 => yirmi dört
      57 => elli yedi
      68 => altmış sekiz
      39 => otuz dokuz
      71 => yetmiş bir
      86 => seksen altı
      93 => doksan üç
      45 => kırk beş
      110 => yüz on
      250 => iki yüz elli
      1500 => bin beş yüz
      2027 => iki bin yirmi yedi`] },
    c: { hint: 'kilo о весе, şişe о бутылках; yarım одна половина, buçuk половина сверх целого.', S: `
      Bu çanta {yüz|bin|kırk} lira. = Эта сумка стоит сто лир.
      Elma {kaç|kim|nerede} lira? = Сколько лир стоят яблоки?
      Bir {kilo|şişe|kişi} peynir, lütfen. = Килограмм сыра, пожалуйста.
      İki {şişe|kilo|kişi} su, lütfen. = Две бутылки воды, пожалуйста.
      Kahve {seksen|sekiz|doksan} lira. = Кофе стоит восемьдесят лир.
      Bu telefon yirmi {bin|yüz|lira} lira. = Этот телефон стоит двадцать тысяч лир.
      {Yarım|Buçuk|Yüz} kilo et, lütfen. = Полкило мяса, пожалуйста.
      İki {buçuk|yarım|bir} kilo elma, lütfen. = Два с половиной кило яблок, пожалуйста.
      Bu gözlük ne {kadar|kaç|lira}? = Сколько стоят эти очки? // Bu gözlük kaç lira?
      {Toplam|Yarım|Kilo} ne kadar? = Сколько всего? // Ne kadar toplam?
      Çok pahalı, {indirim|toplam|pazar} var mı? = Очень дорого, скидка есть?` },
    o: { hint: 'Гласная окончания -(ı)ncı зависит от последней гласной числа: birinci, altıncı, dokuzuncu, üçüncü.', T: ['Который по счёту?', `
      3, kat => üçüncü kat = третий этаж
      5, kat => beşinci kat = пятый этаж
      1, gün => birinci gün // ilk gün = первый день
      2, sokak => ikinci sokak = вторая улица
      4, ders => dördüncü ders = четвёртый урок
      6, sayfa => altıncı sayfa = шестая страница
      9, kat => dokuzuncu kat = девятый этаж
      10, sayfa => onuncu sayfa = десятая страница
      7, sıra => yedinci sıra = седьмой ряд`] },
    r: { hint: 'Число считает (iki kat), порядковое указывает место (ikinci kat).', S: `
      Ofis {üçüncü|üç|üçte} katta. = Офис на третьем этаже.
      Binada {beş|beşinci|beşte} kat var. = В здании пять этажей.
      Bu {ilk|son|bir} ders. = Это первый урок. // Bu birinci ders.
      {Son|İlk|Yarım} sayfa nerede? = Где последняя страница?
      Elif {ikinci|iki|ikide} sırada. = Элиф во втором ряду.
      Daire {dokuzuncu|dokuz|dokuzda} katta. = Квартира на девятом этаже.
      Banka {birinci|bir|birde} sokakta. = Банк на первой улице.
      Asansör {yok|var|değil}, daire altıncı katta. = Лифта нет, а квартира на шестом этаже.` },
    q: { R: ['Выберите ответ', `
      Bu kaç lira? => Kırk beş lira. | Kırk beşinci lira. | Beş kişi.
      Ofis kaçıncı katta? => Dördüncü katta. | Dört katta. | Dört kat var.
      Evde kaç kişi var? => Üç kişi. | Üçüncü kişi. | Üç lira.
      Toplam ne kadar? => Yüz elli lira. | Bir buçuk kilo. | İkinci sokakta.
      Kaç kilo elma? => İki buçuk kilo. | İkinci kilo. | İki lira.`] },
  },
  les: [
    { t: 'Считаем до десяти', note: 's:tr 5, n 6, s:ear 3', s: [
      w(`sıfır = Ноль
        iki = Два
        üç = Три
        dört = Четыре
        yedi = Семь
        sekiz = Восемь
        dokuz = Девять
        on = Десять
        kaç = Сколько (штук, человек) ; kaç kitap
        kişi = Человек (при счёте) ; üç kişi
        tane = Штука ; iki tane elma`),
      rule('Имя после числа', `
        Числительное и слово *kaç* «сколько» ставятся перед именем, а имя остаётся в единственном числе. Аффикс *-lar/-ler* выражает множественность сам по себе, поэтому при точном количестве он избыточен.
        > üç kitap = три книги
        > Masada kaç kitap var? = Сколько книг на столе?
        # Счётные слова
        Между числом и предметом можно вставить *tane* «штука»: на смысл это не влияет, но в разговоре очень обычно. Людей считают словом *kişi*, у которого тоже нет множественного числа.
        > üç tane elma = три яблока
        > yedi kişi = семь человек
        # Вопрос о количестве
        *Kaç* спрашивает о том, что считают поштучно, и всегда стоит перед именем. Частица *mı* в таком вопросе не нужна: вопросительное слово уже есть.`),
      d('Счёт', 10, 'n'),
      d('Сколько чего', 14, 's:fix,ord,tr'),
      cloze('Что в комнате', 'Учитель описывает класс перед уроком. Впишите число словом или выберите форму.', `
        Bu sınıf büyük. Sınıfta {sekiz:8} masa ve {dokuz:9} {sandalye|sandalyeler|sandalyede} var. Şimdi sınıfta {yedi:7} {kişi|kişiler|tane} var. Masada {dört:4} {tane|kişi|kaç} defter var. Duvarda {iki:2} {harita|haritalar|haritada} var.`),
    ] },
    { t: 'Сколько стоит?', note: 'm 6, c:tr 5, c:ear 3', s: [
      w(`yirmi = Двадцать
        otuz = Тридцать
        kırk = Сорок
        elli = Пятьдесят
        altmış = Шестьдесят
        yetmiş = Семьдесят
        seksen = Восемьдесят
        doksan = Девяносто
        yüz = Сто
        bin = Тысяча
        lira = Лира
        ne kadar = Сколько (о цене и количестве) ; Bu ne kadar?
        toplam = Всего, итого
        kilo = Килограмм ; bir kilo elma
        şişe = Бутылка ; iki şişe su
        yarım = Половина, пол- ; yarım kilo
        buçuk = С половиной ; iki buçuk kilo
        indirim = Скидка
        pazar = Рынок ; pazarda
        tamam = Хорошо, ладно`),
      rule('Составные числительные и цена', `
        Составное число читается слева направо, от большего разряда к меньшему, без союза «и». Каждое слово пишется отдельно.
        > yirmi dört = 24
        > iki yüz elli = 250
        > bin beş yüz = 1500
        Перед *yüz* и *bin* слово *bir* не ставят: 100 это просто *yüz*, 1000 просто *bin*. А миллион уже требует его: *bir milyon*.
        # Половина
        | Слово | Когда | Пример
        | *yarım* | одна половина, без целого числа | *yarım kilo*, полкило
        | *buçuk* | половина после целого числа | *iki buçuk kilo*, два с половиной кило
        # Цена
        Глагола «стоить» в таком вопросе нет: цена служит сказуемым и стоит в конце.
        > Bu çanta kaç lira? = Сколько лир стоит эта сумка?
        > Bu ne kadar? = Сколько это стоит?
        > Kırk beş lira. = Сорок пять лир.
        ! Торг на рынке
        ! На рынке и в сувенирных лавках о скидке спрашивают спокойно: *indirim var mı?* Продавец ждёт этого вопроса и часто округляет сумму вниз. В супермаркете, аптеке и кафе цена твёрдая.`),
      d('Десятки и составные числа', 14, 'p m'),
      d('Цены', 14, 'c:fix,ord,tr'),
      tab('Число словами', 'Впишите числа словами.', ['Цифры', 'Словами', 'На десять больше'], [['25', '?yirmi beş', '?otuz beş'], ['47', '?kırk yedi', '?elli yedi'], ['62', '?altmış iki', '?yetmiş iki'], ['80', '?seksen', '?doksan'], ['100', '?yüz', '?yüz on']]),
      dlg('Диалог: на рынке', `
        Satıcı: Buyurun!
        —: Здравствуйте. Сколько стоят яблоки? = Merhaba. Elma kaç lira // Merhaba. Elma ne kadar // İyi günler. Elma kaç lira // İyi günler. Elma ne kadar
        Satıcı: Bir kilo elma altmış lira.
        —: Полтора кило яблок, пожалуйста. = Bir buçuk kilo elma, lütfen // Lütfen bir buçuk kilo elma
        Satıcı: Tamam. Peynir de var, çok güzel!
        —: Полкило сыра, пожалуйста. Сколько всего? = Yarım kilo peynir, lütfen. Toplam ne kadar // Yarım kilo peynir, lütfen. Toplam kaç lira
        Satıcı: Toplam üç yüz lira.
        —: Очень дорого! Скидка есть? = Çok pahalı! İndirim var mı
        Satıcı: Tamam, iki yüz seksen lira.`),
    ] },
    { t: 'Который по счёту', note: 'o 5, r:tr 5, big:tr 3, big:ear 2', s: [
      w(`kat = Этаж ; ikinci kat
        kaçıncı = Который по счёту ; kaçıncı kat?
        ilk = Первый, самый первый ; ilk gün
        son = Последний ; son sayfa
        sıra = Ряд, очередь
        sokak = Улица
        daire = Квартира
        asansör = Лифт
        ders = Урок
        sayfa = Страница`),
      rule('Порядковые числительные', `
        Порядковое числительное образует аффикс *-(ı)ncı*. Гласная в нём четырёхвариантная, как в *-lı/-li/-lu/-lü*, и повторяется дважды. Если число кончается на гласную, первая гласная аффикса выпадает.
        | После | Аффикс | Примеры
        | e, i | *-inci / -nci* | *birinci, ikinci, beşinci, yedinci, sekizinci*
        | a, ı | *-ıncı / -ncı* | *altıncı, kırkıncı*
        | o, u | *-uncu* | *dokuzuncu, onuncu*
        | ö, ü | *-üncü* | *üçüncü, dördüncü*
        В *dördüncü* конечная t озвончается между гласными: *dört → dördüncü*.
        # Составные и сокращения
        В составном числе аффикс получает только последнее слово: *yirmi birinci*. На письме порядковое число обозначают точкой: *3. kat* читается *üçüncü kat*.
        # İlk и birinci
        *Birinci* называет номер в ряду, *ilk* означает «самый первый, начальный»: *birinci kat*, но *ilk gün* о первом дне в новом месте.
        > Ofis kaçıncı katta? = На каком этаже офис?
        > Üçüncü katta. = На третьем.`),
      d('Порядковые', 10, 'o'),
      d('Число или порядковое', 14, 'r:fix,ord,tr q'),
      d('Длинные фразы', 7, 'big:tr'),
      sort('Какая гласная в -ıncı?', 'Какой вид аффикса примет число?', ['-ıncı', '-inci', '-uncu', '-üncü'], ['altı, kırk', 'bir, beş, yedi, sekiz', 'on, dokuz, otuz', 'üç, dört, yüz']),
      text('Чтение: новый офис', `
        Bu büyük bir bina. Binada on iki kat ve iki asansör var. Yeni ofis yedinci katta. Ofiste beş oda, on dört masa ve yirmi kişi var.
        Kafe birinci katta, kantin ikinci katta. Kafede bir kahve yetmiş beş lira. Çok pahalı! Ama ofiste çay var.`, `
        Yeni ofis kaçıncı katta? => Yedinci katta. | On ikinci katta. | İkinci katta.
        Binada kaç asansör var? => İki. | On iki. | Beş.
        Ofiste kaç kişi var? => Yirmi. | On dört. | Yedi.
        Bir kahve kaç lira? => Yetmiş beş lira. | Yirmi beş lira. | Elli yedi lira.`),
    ] },
  ],
  test: 'big:tr n p m c:fix,tr s:fix o r:fix,tr q',
});

/* ---------- 6. Кто я и какой ---------- */
put({
  id: 't06', t: 'Кто я и какой', can: 'Скажете, кто вы по профессии, как себя чувствуете, и опишете человека.',
  hint: 'Личный аффикс стоит на сказуемом и повторяет лицо подлежащего.',
  banks: {
    big: { S: `
      Ben mühendis değilim, gazeteciyim, Elif de avukat. = Я не инженер, а журналист, а Элиф адвокат.
      Yorgun musunuz? Hayır, yorgun değiliz ama çok açız. = Вы устали? Нет, мы не устали, но очень голодны.
      Komşu kısa boylu, sarışın ve çok neşeli bir insan. = Сосед невысокий, светловолосый и очень весёлый человек.
      Bugün evdeyim, çünkü hastayım. = Сегодня я дома, потому что болею.
      Sen tembel değilsin, biraz yorgunsun. = Ты не ленивый, ты немного устал.
      Genç ve çalışkanız ama bugün hazır değiliz. = Мы молодые и трудолюбивые, но сегодня не готовы.
      Hem uzun boylu hem uzun saçlı, o kim? = И высокая, и с длинными волосами, кто она?` },
    a: { S: `
      Ben {öğretmenim|öğretmensin|öğretmen:öğretmen}. = Я учитель.
      Biz {öğrenciyiz|öğrenciyim|öğrenciler:öğrenci}. = Мы студенты.
      Sen {doktorsun|doktorum|doktorsunuz:doktor}. = Ты врач.
      Siz {avukatsınız|avukatsın|avukatız:avukat}. = Вы адвокат.
      Ben {hemşireyim|hemşirem|hemşiresin:hemşire}. = Я медсестра.
      Onlar {memur|memuruz|memursunuz}. = Они служащие. // Onlar memurlar.
      Ben {aşçıyım|aşçım|aşçısın:aşçı}. = Я повар.
      Biz {mühendisiz|mühendisim|mühendissin:mühendis}. = Мы инженеры.
      Sen {gazetecisin|gazeteciyim|gazeteci:gazeteci}. = Ты журналист.
      Ben {rehberim|rehbersin|rehberiz:rehber}. = Я гид.
      Siz {müdürsünüz|müdürüz|müdürsün:müdür}. = Вы директор.` },
    t: { hint: 'Гласная аффикса зависит от последней гласной слова; после гласной в первом лице вставляется y.', T: ['Скажите это о себе', `
      Sen turistsin. => Ben turistim. = Я турист.
      Murat şoför. => Ben şoförüm. = Я водитель.
      Elif öğrenci. => Ben öğrenciyim. = Я студентка.
      Sen memursun. => Ben memurum. = Я служащий.
      Siz emeklisiniz. => Ben emekliyim. = Я на пенсии.
      Ali aşçı. => Ben aşçıyım. = Я повар.
      Ayşe avukat. => Ben avukatım. = Я адвокат.`] },
    n: { hint: 'В отрицании личный аффикс получает değil: iyi değilim.', S: `
      Ben mutlu {değilim|değil|değilsin}. = Я не счастлив.
      Biz hazır {değiliz|değilim|yok}. = Мы не готовы.
      Ben aç {değilim|değilsin|yok}, tokum. = Я не голоден, я сыт.
      Sen yaşlı {değilsin|değil|değilim}. = Ты не старый.
      Murat evli {değil|değilsin|yok}, bekâr. = Мурат не женат, он холост.
      Siz hasta {değilsiniz|değilsin|değiliz}. = Вы не больны.
      Onlar meşgul {değil|değiliz|değilim}. = Они не заняты. // Onlar meşgul değiller.
      Ben {üzgünüm|üzgünsün|üzgün:üzgün}. = Мне грустно. // Ben çok üzgünüm.` },
    m: { hint: 'Аффикс лица переходит на вопросительную частицу: yorgun musun?', S: `
      Yorgun {musun|misin|musunuz}? = Ты устал?
      Hazır {mısınız|misiniz|mısın}? = Вы готовы?
      Aç {mısın|misin|mısınız}? = Ты голоден?
      Evli {misiniz|mısınız|misin}? = Вы женаты?
      Mutlu {musun|müsün|mısın}? = Ты счастлив?
      Hasta {mısın|musun|mısınız}? = Ты болеешь?
      Siz doktor {musunuz|musun|mısınız}? = Вы врач?
      Meşgul {müsün|musun|müsünüz}? = Ты занят?
      Elif evli {mi|misin|mı}? = Элиф замужем?` },
    q: { T: ['Ответьте «нет» полной формой', `
      Yorgun musun? => Hayır, yorgun değilim. = Нет, я не устал.
      Evli misiniz? => Hayır, evli değilim. = Нет, я не женат.
      Aç mısın? => Hayır, aç değilim. = Нет, я не голоден.
      Murat hasta mı? => Hayır, hasta değil. // Hayır, Murat hasta değil. = Нет, он не болен.
      Öğrenci misin? => Hayır, öğrenci değilim. = Нет, я не студент.
      Hazır mıyız? => Hayır, hazır değiliz. = Нет, мы не готовы.`] },
    o: { P: ['Найдите противоположности', `
      uzun = kısa
      genç = yaşlı
      zayıf = şişman
      çalışkan = tembel
      evli = bekâr
      aç = tok
      mutlu = üzgün
      sarışın = esmer`] },
    d: { hint: 'Biri «некто» с прилагательным называет тип человека: kibar biri.', S: `
      Ayşe {nasıl|kim|ne} biri? = Какой человек Айше?
      Murat uzun {boylu|biri|saçlı}. = Мурат высокого роста.
      Elif çok {çalışkan|tembel|kibar}. = Элиф очень трудолюбивая.
      Ali kibar {biri|bir|kişi}. = Али вежливый человек. // Ali kibar bir insan.
      Ayşe uzun {saçlı|boylu|gözlü}, esmer. = У Айше длинные волосы, она смуглая.
      Kedi hem {tembel|çalışkan|sessiz} hem komik. = Кошка и ленивая, и смешная.
      Ben biraz {tembelim|tembelsin|tembel:tembel}. = Я немного ленивый.
      Murat şişman değil, {zayıf|kısa|genç}. = Мурат не толстый, а худой.
      Komşu sessiz bir {insan|boylu|saçlı}. = Сосед тихий человек. // Komşu sessiz biri.` },
    r: { R: ['Выберите ответ', `
      Mesleğiniz ne? => Mühendisim. | Yorgunum. | Uzun boyluyum.
      Aç mısınız? => Hayır, tokum. | Hayır, bekârım. | Evet, avukatım.
      Ayşe nasıl biri? => Neşeli ve kibar. | Ofiste. | Evet, Ayşe.
      Evli misin? => Hayır, bekârım. | Hayır, tokum. | Hayır, yok.
      Nasılsın? => Biraz yorgunum. | Uzun boyluyum. | Şoförüm.`] },
  },
  les: [
    { t: 'Кто вы по профессии', note: 'a:tr 5, t 4, a:ear 3', s: [
      w(`biz = Мы
        onlar = Они
        iş = Работа ; İşte. На работе
        meslek = Профессия ; Mesleğiniz ne? Кто вы по профессии?
        mühendis = Инженер
        avukat = Адвокат
        hemşire = Медсестра
        aşçı = Повар
        şoför = Водитель
        memur = Служащий, чиновник
        gazeteci = Журналист
        rehber = Гид
        müdür = Директор
        emekli = На пенсии, пенсионер`),
      rule('Личные аффиксы сказуемого', `
        В русском настоящем времени связка «есть» опускается: «я врач». В турецком её роль исполняет личный аффикс, который присоединяется к именному сказуемому. Лицо видно по форме, поэтому местоимение нужно только для противопоставления или подчёркивания.
        | Лицо | Вид | *doktor* | *öğrenci*
        | ben | *-(y)ım* | *doktorum* | *öğrenciyim*
        | sen | *-sın* | *doktorsun* | *öğrencisin*
        | o | – | *doktor* | *öğrenci*
        | biz | *-(y)ız* | *doktoruz* | *öğrenciyiz*
        | siz | *-sınız* | *doktorsunuz* | *öğrencisiniz*
        | onlar | *(-lar)* | *doktor(lar)* | *öğrenci(ler)*
        # Гармония и соединительное y
        Гласная аффикса четырёхвариантная: *avukatım, öğretmenim, doktorum, şoförüm*. Турецкий избегает стечения двух гласных, поэтому после гласной в первом лице появляется *y*: *aşçıyım, hemşireyiz*. Перед *-sın* оно не нужно.
        # Форма, которую вы уже знаете
        *İyiyim* и *yorgunum* построены по той же схеме: *iyi + y + im, yorgun + um*.
        Ударение на личный аффикс не падает: öğret-MEN-im «я учитель», но öğretmen-İM «мой учитель».
        ! Обращение по профессии
        ! В Турции к человеку часто обращаются по роду занятий с аффиксом «мой»: *hocam* «мой учитель» говорят и преподавателю, и незнакомому образованному человеку, а водителя автобуса окликают *kaptan* «капитан».`),
      d('Личные аффиксы', 14, 'a:gap,lem,fix t'),
      tab('Спряжение имени', 'Впишите формы.', ['Кто', 'Повар', 'Водитель'], [['ben', '?aşçıyım', '?şoförüm'], ['sen', '?aşçısın', '?şoförsün'], ['o', '?aşçı', '?şoför'], ['biz', '?aşçıyız', '?şoförüz'], ['siz', '?aşçısınız', '?şoförsünüz']]),
      d('Фразы о работе', 12, 'a:tr,ord,fix'),
      dlg('Диалог: на конференции', `
        Elif: Merhaba! Ben Elif. Avukatım. Siz?
        —: Меня зовут Анна. Я инженер. = Adım Anna. Mühendisim // Ben Anna. Mühendisim // Adım Anna. Ben mühendisim // Ben Anna. Ben mühendisim
        Elif: Memnun oldum. Murat da mühendis mi?
        —: Нет, он журналист. = Hayır, o gazeteci // Hayır, gazeteci // Hayır, Murat gazeteci
        Elif: Çok güzel! Ofis burada mı?
        —: Да, мы на третьем этаже. = Evet, üçüncü kattayız // Evet, biz üçüncü kattayız`),
    ] },
    { t: 'Устал, голоден, готов', note: 'n:tr 4, q 4, m:tr 4, m:ear 3', s: [
      w(`mutlu = Счастливый
        üzgün = Грустный, расстроенный
        hasta = Больной
        aç = Голодный
        tok = Сытый
        hazır = Готовый
        yorgun = Усталый
        meşgul = Занятый
        evli = Женат, замужем
        bekâr = Холост, не замужем
        genç = Молодой
        yaşlı = Старый (о человеке)
        bugün = Сегодня`),
      rule('Отрицание и вопрос с личным аффиксом', `
        Личный аффикс присоединяется к последнему слову именного сказуемого. Когда за именем следует *değil* или вопросительная частица, аффикс переходит на них, а само имя остаётся в словарной форме.
        | Лицо | Утверждение | Отрицание | Вопрос
        | ben | *hazırım* | *hazır değilim* | *hazır mıyım?*
        | sen | *hazırsın* | *hazır değilsin* | *hazır mısın?*
        | o | *hazır* | *hazır değil* | *hazır mı?*
        | biz | *hazırız* | *hazır değiliz* | *hazır mıyız?*
        | siz | *hazırsınız* | *hazır değilsiniz* | *hazır mısınız?*
        Частица пишется отдельно от имени, но слитно со своим аффиксом: *yorgun musun?* Гласная частицы зависит от имени, гласная аффикса от частицы.
        # Состояние без «мне»
        Русское «мне грустно, я голоден» по-турецки строится одинаково: признак приписывается самому человеку.
        > Üzgünüm. = Мне грустно. Также «сожалею».
        > Açım. = Я голоден.
        *Hasta* значит и «больной», и «пациент»: *hastayım* «я болею».`),
      d('Не я и не ты', 12, 'n:gap,fix,tr'),
      d('Вопросы', 14, 'm:fix,tr q'),
      tab('Три формы', 'Впишите формы от «yorgun».', ['Кто', 'Нет', 'Вопрос'], [['ben', '?yorgun değilim', '?yorgun muyum'], ['sen', '?yorgun değilsin', '?yorgun musun'], ['biz', '?yorgun değiliz', '?yorgun muyuz'], ['siz', '?yorgun değilsiniz', '?yorgun musunuz']]),
      cloze('Две подруги', 'Айше заходит к подруге Элиф, у которой сегодня выходной. Выберите форму.', `
        Ayşe: Merhaba Elif! {Nasılsın|Nasılım|Nasıl}? Hasta {mısın|mı|mısınız}?
        Elif: Hayır, hasta {değilim|değil|yok}. Biraz {yorgunum|yorgunsun|yorgun}. Sen {nasılsın|nasılım|nasılız}?
        Ayşe: Çok {mutluyum|mutlusun|mutluyuz}! Bugün evdeyim. Aç {mısın|misin|musun}?
        Elif: Evet, çok {açım|açsın|aç}!`),
    ] },
    { t: 'Какой он человек', note: 'd:tr 6, a:tr 3, big:tr 3, big:ear 2', s: [
      w(`nasıl = Какой, как
        biri = Кто-то, некто ; kibar biri
        insan = Человек ; iyi bir insan
        boy = Рост ; uzun boylu, высокий
        saç = Волосы ; uzun saçlı, с длинными волосами
        uzun = Длинный
        kısa = Короткий
        zayıf = Худой, слабый
        şişman = Толстый
        sarışın = Блондин, светловолосый
        esmer = Смуглый, темноволосый
        çalışkan = Трудолюбивый
        tembel = Ленивый
        kibar = Вежливый
        neşeli = Весёлый
        sessiz = Тихий
        komik = Смешной
        komşu = Сосед
        hem … hem = И … и ; hem genç hem çalışkan`),
      rule('Описание человека', `
        Вопрос *nasıl* перед именем означает «какой», при глаголе «как». О характере спрашивают *nasıl biri?*, буквально «какой некто».
        > Murat nasıl biri? = Что Мурат за человек?
        > Kibar biri. = Вежливый человек.
        # Внешность через -lı
        Аффикс *-lı/-li/-lu/-lü* уже встречался в *sütlü kahve*. С названием части тела или свойства он образует определение, и перед ним может стоять прилагательное: *uzun boylu* «высокого роста», *kısa saçlı* «с короткими волосами», *büyük gözlü* «большеглазый».
        Рост человека описывают именно так; слово *yüksek* «высокий» относится к зданиям и горам.
        # Аффикс -sız
        Противоположное значение, «без», даёт *-sız/-siz/-suz/-süz*: *ses* «голос, звук» → *sessiz* «тихий», *şekersiz* «без сахара», *evsiz* «бездомный».
        # Однородные сказуемые
        При перечислении личный аффикс ставят один раз, на последнем слове: *genç ve çalışkanım* «я молодой и трудолюбивый».`),
      d('Противоположности и описания', 14, 'o d:gap,fix,ord'),
      d('Скажите сами', 12, 'd:tr r'),
      d('Длинные фразы', 7, 'big:tr'),
      text('Чтение: соседи', `
        Ben Murat. Mühendisim. Uzun boylu ve zayıfım. Biraz tembelim ama iyi bir insanım. Bekârım, bir kedi var. Kedi hem şişman hem tembel.
        Komşu Ayşe Hanım emekli. Yaşlı ama çok neşeli biri. Komşu Ali garson. O genç, esmer ve sessiz. Bugün Ali işte değil, evde, çünkü hasta.`, `
        Murat nasıl biri? => Uzun boylu ve zayıf. | Kısa boylu ve şişman. | Yaşlı ve neşeli.
        Kim emekli? => Ayşe Hanım. | Ali. | Murat.
        Ali neden evde? => Çünkü hasta. | Çünkü emekli. | Çünkü tembel.
        Murat evli mi? => Hayır, bekâr. | Evet, evli. | Hayır, hasta.`),
      free('Портрет', 'Опишите себя и ещё одного человека: профессия, внешность, характер, самочувствие сегодня. 6–8 фраз.', 'Ben Anna. Rehberim. Kısa boylu ve sarışınım. Çalışkanım ama bugün biraz yorgunum. Komşu Elif doktor. O uzun boylu ve çok kibar biri. Evli değil, bekâr. Elif hem neşeli hem komik.'),
    ] },
  ],
  test: 'big:tr a:lem,fix,tr t n:fix,tr m:fix,tr q d:fix,tr r',
});

/* ---------- 7. Настоящее время ---------- */
put({
  id: 't07', t: 'Мой день: настоящее время', can: 'Расскажете, что делаете сейчас и каждый день, и спросите об этом другого.',
  hint: 'Основа + -ıyor + личный аффикс; конечная a или e основы перед -ıyor сужается.',
  banks: {
    big: { S: `
      Her sabah erken kalkıyorum, duş alıyorum ve kahvaltı ediyorum. = Каждое утро я рано встаю, принимаю душ и завтракаю. // Her sabah erken kalkıyorum, duş alıyorum ve kahvaltı yapıyorum.
      Bugün çalışmıyoruz, evde film izliyor ve çay içiyoruz. = Сегодня мы не работаем, дома смотрим фильм и пьём чай. // Bugün çalışmıyoruz, evde film izliyoruz ve çay içiyoruz.
      Neden uyumuyorsun? Çünkü kitap okuyorum. = Почему ты не спишь? Потому что читаю книгу.
      Elif'le konuşmuyor musun? Hayır, Murat'la konuşuyorum. = Ты не с Элиф разговариваешь? Нет, я разговариваю с Муратом.
      Akşam genellikle yemek pişirmiyorum, lokantada yiyorum. = Вечером я обычно не готовлю, а ем в ресторане. // Akşam genellikle yemek yapmıyorum, lokantada yiyorum.
      Çocuklar okulda ne yapıyor? Müzik dinliyor ve dans ediyorlar. = Что дети делают в школе? Слушают музыку и танцуют. // Çocuklar okulda ne yapıyorlar? Müzik dinliyor ve dans ediyorlar. // Çocuklar okulda ne yapıyor? Müzik dinliyorlar ve dans ediyorlar.
      Hiç televizyon izlemiyorlar ama her gün spor yapıyorlar. = Они совсем не смотрят телевизор, но каждый день занимаются спортом.` },
    a: { S: `
      Ben şimdi {çalışıyorum|çalışıyorsun|çalışmak:çalışmak}. = Я сейчас работаю.
      Elif kitap {okuyor|okuyorum|okumak:okumak}. = Элиф читает книгу.
      Biz çay {içiyoruz|içiyorlar|içmek:içmek}. = Мы пьём чай.
      Çocuk {uyuyor|uyuyorsun|uyumak:uyumak}. = Ребёнок спит.
      Sen ne {yapıyorsun|yapıyor|yapmak:yapmak}? = Что ты делаешь?
      Murat televizyon {izliyor|izleyor|izliyorum:izlemek}. = Мурат смотрит телевизор.
      Siz çok güzel {konuşuyorsunuz|konuşuyoruz|konuşuyorsun:konuşmak}. = Вы очень хорошо говорите.
      Ben {geliyorum|gelıyorum|geliyorsun:gelmek}! = Я иду!
      Ayşe ekmek {yiyor|yeyor|yiyorum:yemek}. = Айше ест хлеб.
      Onlar {gidiyor|gitiyor|gidiyoruz:gitmek}. = Они уходят. // Onlar gidiyorlar.
      Biz {bekliyoruz|bekleyoruz|bekliyor:beklemek}. = Мы ждём.` },
    f: { hint: 'После сужения или выпадения гласная -ıyor зависит от оставшейся последней гласной.', T: ['Поставьте глагол в форму «я»', `
      çalışmak => çalışıyorum = работаю
      okumak => okuyorum = читаю
      gelmek => geliyorum = прихожу
      gitmek => gidiyorum = ухожу, иду
      yazmak => yazıyorum = пишу
      dinlemek => dinliyorum = слушаю
      yemek => yiyorum = ем
      beklemek => bekliyorum = жду
      görmek => görüyorum = вижу
      başlamak => başlıyorum = начинаю
      konuşmak => konuşuyorum = говорю`] },
    n: { hint: 'Отрицание -mı- стоит между основой и -yor: çalışmıyorum.', S: `
      Ben bugün {çalışmıyorum|çalışıyorum|çalışmıyorsun:çalışmak}. = Я сегодня не работаю.
      Murat et {yemiyor|yiyor|yemiyorum:yemek}. = Мурат не ест мясо.
      Biz televizyon {izlemiyoruz|izlemiyor|izliyoruz:izlemek}. = Мы не смотрим телевизор.
      Çocuk {uyumuyor|uyumıyor|uyuyor:uyumak}. = Ребёнок не спит.
      Sen {dinlemiyorsun|dinliyorsun|dinlemiyor:dinlemek}! = Ты не слушаешь!
      Ben hiç kahve {içmiyorum|içiyorum|içmiyoruz:içmek}. = Я совсем не пью кофе.
      Onlar {gelmiyor|geliyor|gelmiyoruz:gelmek}. = Они не придут. // Onlar gelmiyorlar.` },
    q: { hint: 'Вопрос: -ıyor + mu + личный аффикс, частица отдельно.', S: `
      Çalışıyor {musun|mısın|mu}? = Ты работаешь?
      Müzik dinliyor {musunuz|musun|mısınız}? = Вы слушаете музыку?
      Elif geliyor {mu|mı|musun}? = Элиф придёт?
      Her gün spor yapıyor {musun|muyum|misin}? = Ты каждый день занимаешься спортом?
      Sabah kahvaltı ediyor {musunuz|musun|muyuz}? = Вы завтракаете по утрам? // Sabahları kahvaltı ediyor musunuz? // Sabah kahvaltı yapıyor musunuz?
      Ne {içiyorsunuz|içiyoruz|içmek:içmek}? = Что вы пьёте?
      {Neden|Ne|Kim} gülüyorsun? = Почему ты смеёшься?` },
    x: { T: ['Скажите наоборот: «нет, не …»', `
      Çalışıyorum. => Çalışmıyorum. = Я не работаю.
      Geliyoruz. => Gelmiyoruz. = Мы не придём.
      Kahve içiyor. => Kahve içmiyor. = Он не пьёт кофе.
      Uyuyorsun. => Uyumuyorsun. = Ты не спишь.
      Et yiyorum. => Et yemiyorum. = Я не ем мясо.
      Televizyon izliyorlar. => Televizyon izlemiyorlar. = Они не смотрят телевизор.`] },
    c: { P: ['Соедините части выражения', `
      kahvaltı = etmek
      duş = almak
      spor = yapmak
      müzik = dinlemek
      film = izlemek
      kitap = okumak
      mektup = yazmak
      çay = içmek`] },
    i: { hint: 'ile «с, на, при помощи» обычно пишется слитно: -la, -le, после гласной -yla, -yle.', S: `
      {Arkadaşlarla|Arkadaşlarda|Arkadaşlar:arkadaşlar} film izliyoruz. = Мы смотрим фильм с друзьями. // Arkadaşlar ile film izliyoruz.
      {Kalemle|Kalemde|Kalem:kalem} yazıyorum. = Я пишу ручкой. // Kalem ile yazıyorum.
      Ben {Elif'le|Elif'te|Elif:Elif} çalışıyorum. = Я работаю с Элиф. // Ben Elif ile çalışıyorum.
      Murat {arabayla|arabada|arabala:araba} geliyor. = Мурат едет на машине. // Murat araba ile geliyor.
      Önce duş {alıyorum|yapıyorum|ediyorum}, sonra kahvaltı ediyorum. = Сначала я принимаю душ, потом завтракаю. // Önce duş alıyorum, sonra kahvaltı yapıyorum.
      Akşam yemek {pişiriyoruz|içiyoruz|yazıyoruz}. = Вечером мы готовим еду. // Akşam yemek yapıyoruz.
      Ayşe {genellikle|bazen|hiç} evde çalışıyor. = Айше обычно работает дома. // Genellikle Ayşe evde çalışıyor.
      {Bazen|Hep|Hiç} geç yatıyorum. = Иногда я ложусь поздно.
      Her sabah erken {kalkıyorum|yatıyorum|uyuyorum:kalkmak}. = Каждое утро я встаю рано.` },
    r: { R: ['Выберите ответ', `
      Ne yapıyorsun? => Kitap okuyorum. | Kitap masada. | Evet, okuyorum.
      Çalışıyor musunuz? => Hayır, dinleniyoruz. | Hayır, değil. | Evet, çalışıyor.
      Elif nerede? => Evde, uyuyor. | Evet, Elif. | Uyuyorum.
      Neden yemiyorsun? => Çünkü tokum. | Çünkü açım. | Evet, yemiyorum.
      Kahve içiyor musun? => Hayır, hiç içmiyorum. | Hayır, yok. | Kahve pahalı mı?`] },
  },
  les: [
    { t: 'Что я делаю сейчас', note: 'f 5, a:tr 5, a:ear 3', s: [
      w(`yapmak = Делать
        çalışmak = Работать, заниматься
        okumak = Читать ; kitap okumak
        yazmak = Писать
        içmek = Пить ; çay içmek
        yemek = Есть (кушать); еда ; yemek yemek
        izlemek = Смотреть (фильм, телевизор)
        dinlemek = Слушать ; müzik dinlemek
        konuşmak = Говорить, разговаривать
        görmek = Видеть
        gelmek = Приходить, приезжать
        gitmek = Идти, ехать, уходить
        beklemek = Ждать
        başlamak = Начинать, начинаться
        uyumak = Спать
        müzik = Музыка`),
      rule('Настоящее время на -ıyor', `
        Инфинитив турецкого глагола оканчивается на *-mak/-mek*; без этого показателя остаётся основа: *çalış-, gel-*. Настоящее время образует аффикс *-ıyor*, за ним следуют уже знакомые личные аффиксы.
        | Лицо | *çalışmak* | *gelmek*
        | ben | *çalışıyorum* | *geliyorum*
        | sen | *çalışıyorsun* | *geliyorsun*
        | o | *çalışıyor* | *geliyor*
        | biz | *çalışıyoruz* | *geliyoruz*
        | siz | *çalışıyorsunuz* | *geliyorsunuz*
        | onlar | *çalışıyor(lar)* | *geliyor(lar)*
        # Гармония
        Первая гласная аффикса меняется по четырём вариантам: *yazıyor, içiyor, okuyor, görüyor*. Часть *-yor* неизменна, она восходит к самостоятельному глаголу и гармонии не подчиняется. Поэтому личные аффиксы после неё всегда с *u*: *-yorum, -yorsun*.
        # Основа на гласную
        Своя гласная у аффикса здесь не нужна. Узкая гласная основы сохраняется: *oku- → okuyor*. Широкие *a* и *e* сужаются: *başla- → başlıyor, bekle- → bekliyor, dinle- → dinliyor*.
        # Особые основы
        - *gitmek → gidiyor*: t озвончается между гласными. Так же ведёт себя *etmek → ediyor*.
        - *yemek → yiyor, demek → diyor*: в односложных основах *ye-* и *de-* гласная сужается до *i*: *yiyorum* «я ем», *ne diyorsun?* «что ты говоришь?».
        # Значение
        Форма описывает происходящее сейчас, привычное действие и ближайшее будущее: *geliyorum* это «я иду», «я прихожу» и «приду». Глагол стоит в конце предложения, дополнение перед ним.`),
      d('Формы', 14, 'f a:gap,lem'),
      tab('Спряжение', 'Впишите формы.', ['Кто', 'okumak', 'beklemek', 'gitmek'], [['ben', '?okuyorum', '?bekliyorum', '?gidiyorum'], ['sen', '?okuyorsun', '?bekliyorsun', '?gidiyorsun'], ['o', '?okuyor', '?bekliyor', '?gidiyor'], ['biz', '?okuyoruz', '?bekliyoruz', '?gidiyoruz'], ['siz', '?okuyorsunuz', '?bekliyorsunuz', '?gidiyorsunuz']]),
      d('Фразы', 14, 'a:fix,ord,tr'),
    ] },
    { t: 'Не работаю. А ты?', note: 'x 4, n:tr 4, q:tr 4, q:ear 3', s: [
      w(`her gün = Каждый день
        sabah = Утро, утром
        akşam = Вечер, вечером
        gece = Ночь, ночью
        hiç = Совсем, никогда (с отрицанием)
        neden = Почему
        kahvaltı = Завтрак
        kahvaltı etmek / kahvaltı yapmak = Завтракать
        spor yapmak = Заниматься спортом
        film = Фильм
        gülmek = Смеяться
        dinlenmek = Отдыхать`),
      rule('Отрицание и вопрос в настоящем времени', `
        # Отрицание
        Глаголы отрицаются аффиксом *-ma/-me*, который стоит сразу после основы. Перед *-yor* его гласная сужается, как любая *a* или *e* в этом положении, и согласуется с основой: *-mı-, -mi-, -mu-, -mü-*.
        | Основа | Утверждение | Отрицание
        | çalış- | *çalışıyorum* | *çalışmıyorum*
        | gel- | *geliyorum* | *gelmiyorum*
        | oku- | *okuyorum* | *okumuyorum*
        | gör- | *görüyorum* | *görmüyorum*
        Ударение падает на слог перед *-mı-*: ça-LIŞ-mı-yo-rum. У *gitmek* и *yemek* основа перед согласной не меняется: *gitmiyorum, yemiyorum*.
        *Değil* относится только к именам: *doktor değilim*, но *çalışmıyorum*.
        # Вопрос
        Частица всегда *mu*, потому что последняя гласная в *-yor* это o. Личный аффикс переходит на неё.
        > Çalışıyor musun? = Ты работаешь?
        > Çalışmıyor musunuz? = Вы не работаете?
        > Elif geliyor mu? = Элиф придёт?
        При вопросительном слове частица не нужна: *ne yapıyorsun?*
        # Hiç
        *Hiç* усиливает отрицание, и глагол при нём остаётся отрицательным: *hiç içmiyorum* «совсем не пью».`),
      d('Отрицание', 14, 'x n:gap,lem,fix,tr'),
      d('Вопросы', 14, 'q:fix,ord,tr r'),
      cloze('Звонок', 'Айше звонит Мурату и зовёт его в гости. Поставьте глаголы в настоящее время.', `
        Ayşe: Merhaba Murat! Ne {yapıyorsun:yapmak}?
        Murat: Televizyon {izliyorum:izlemek}. Sen {çalışıyor|çalışıyorum|çalışmak} musun?
        Ayşe: Hayır, bugün {çalışmıyorum|çalışmıyorsun|çalışıyorum}. Elif'le çay {içiyoruz:içmek}. Ali de {geliyor:gelmek}.
        Murat: Çocuk {uyuyor:uyumak} mu?
        Ayşe: Hayır, {uyumuyor|uyuyor|uyumuyorum}, kitap {okuyor:okumak}. Sen {geliyor|gelmek|geliyorum} musun?
        Murat: Evet, {geliyorum:gelmek}!`),
    ] },
    { t: 'Обычный день', note: 'i:tr 5, f 3, big:tr 3, big:ear 2', s: [
      w(`kalkmak = Вставать
        yatmak = Ложиться спать
        duş almak = Принимать душ
        yemek pişirmek / yemek yapmak = Готовить еду
        temizlemek = Убирать, чистить
        alışveriş yapmak = Делать покупки
        dans etmek = Танцевать
        yürümek = Идти пешком, гулять
        mektup = Письмо
        erken = Рано
        geç = Поздно
        önce = Сначала
        sonra = Потом
        genellikle = Обычно
        bazen = Иногда
        hep = Всегда, всё время
        ile = С, вместе с; на (транспорте) ; Elif'le, arabayla`),
      rule('Составные глаголы и послелог ile', `
        # Имя + etmek, yapmak, almak
        Множество глаголов состоит из имени и вспомогательного глагола: *kahvaltı etmek, dans etmek, spor yapmak, duş almak*. Спрягается только вторая часть. *Etmek* чаще соединяется с заимствованными именами, *yapmak* с названиями занятий.
        > Her sabah duş alıyorum. = Каждое утро я принимаю душ.
        # Неопределённое дополнение
        Имя при *okumak, içmek, izlemek* стоит здесь без аффикса, прямо перед глаголом: *kitap okuyorum* «читаю книгу», то есть занят чтением. О конкретной книге скажут иначе, это тема 12.
        # Послелог ile
        *Ile* выражает совместность и орудие: «с кем» и «чем, на чём». Обычно он сливается с именем и подчиняется гармонии.
        | После | Вид | Пример
        | согласной | *-la / -le* | *arkadaşla* с другом, *kalemle* ручкой
        | гласной | *-yla / -yle* | *arabayla* на машине, *kediyle* с кошкой
        После имени собственного ставится апостроф: *Elif'le, Ayşe'yle*.
        # Место обстоятельства времени
        Слово времени обычно открывает предложение или стоит сразу после подлежащего: *genellikle evde çalışıyorum*.`),
      d('Выражения', 14, 'c i:gap,lem,fix'),
      d('Мой день', 12, 'i:tr,ord'),
      d('Длинные фразы', 7, 'big:tr'),
      sort('-la или -yla?', 'Какой вид примет послелог ile?', ['-la', '-le', '-yla', '-yle'], ['arkadaş, çocuk, kitap', 'kalem, defter, köpek', 'araba, para', 'kedi, gazete']),
      text('Чтение: день Элиф', `
        Elif doktor. Her sabah erken kalkıyor. Önce duş alıyor, sonra kahvaltı ediyor. Genellikle peynir ve yumurta yiyor, çay içiyor. Sonra arabayla işe gidiyor.
        Akşam eve geliyor. Bazen yemek pişiriyor, bazen lokantada arkadaşlarla yemek yiyor. Hiç televizyon izlemiyor, kitap okuyor. Gece erken yatıyor, çünkü çok yorgun.`, `
        Elif sabah önce ne yapıyor? => Duş alıyor. | Kahvaltı ediyor. | Kitap okuyor.
        Elif ne içiyor? => Çay. | Kahve. | Süt.
        Elif televizyon izliyor mu? => Hayır, hiç izlemiyor. | Evet, her akşam. | Bazen izliyor.
        Neden erken yatıyor? => Çünkü yorgun. | Çünkü hasta. | Çünkü aç.`),
      free('Мой день', 'Опишите свой обычный день: 7–9 фраз. Используйте önce, sonra, genellikle, bazen, hiç.', 'Her gün erken kalkıyorum. Önce duş alıyorum, sonra kahve içiyorum. Sabah hiç yemek yemiyorum. Ofiste çalışıyorum. Bazen arkadaşlarla yemek yiyorum. Akşam genellikle film izliyorum ve müzik dinliyorum. Gece geç yatıyorum.'),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr n:lem,tr x q:fix,tr i:lem,tr r',
});

/* ---------- 8. Куда и откуда ---------- */
put({
  id: 't08', t: 'Куда и откуда', can: 'Скажете, куда едете, откуда вернулись, на чём, кому звоните и кому помогаете.',
  hint: 'Куда: -(y)a/-(y)e. Откуда: -dan/-den, после глухой -tan/-ten.',
  banks: {
    big: { S: `
      Evden erken çıkıyorum, metroya biniyorum ve son durakta iniyorum. = Я рано выхожу из дома, сажусь в метро и выхожу на последней остановке.
      Murat işten eve dönmüyor, arkadaşlarla denize gidiyor. = Мурат не возвращается с работы домой, он едет с друзьями на море.
      Sana bir şey soruyorum, neden bana bakmıyorsun? = Я тебя кое о чём спрашиваю, почему ты на меня не смотришь?
      Havalimanından şehre kadar taksiyle gidiyoruz, çünkü otobüs yok. = Мы едем из аэропорта до города на такси, потому что автобуса нет.
      Elif köpeklerden korkuyor, bu parka hiç gelmiyor. = Элиф боится собак, она никогда не приходит в этот парк.
      Marketten ekmek alıyorum, sonra anneme telefon ediyorum. = Я покупаю в магазине хлеб, потом звоню маме.
      Yarın İzmir'den İstanbul'a trenle mi dönüyorsunuz? = Вы завтра возвращаетесь из Измира в Стамбул на поезде?` },
    a: { hint: 'Датив -(y)a/-(y)e: после гласной вставляется y, конечные k, p, ç, t часто озвончаются.', S: `
      {Eve|Evde|Eva:ev} gidiyorum. = Я иду домой.
      Elif {işe|işte|işa:iş} gidiyor. = Элиф едет на работу.
      Biz {pazara|pazarda|pazare:pazar} gidiyoruz. = Мы идём на рынок.
      Murat {İstanbul'a|İstanbul'da|İstanbul'e:İstanbul} dönüyor. = Мурат возвращается в Стамбул.
      Çocuk {okula|okulda|okule:okul} gitmiyor. = Ребёнок не идёт в школу.
      {Nereye|Nerede|Neye} gidiyorsun? = Куда ты идёшь?
      Kedi {yatağa|yatakta|yataka:yatak} yatıyor. = Кошка ложится на кровать.
      Turistler {otobüse|otobüste|otobüsa:otobüs} biniyor. = Туристы садятся в автобус.
      Ali {bahçeye|bahçede|bahçee:bahçe} çıkıyor. = Али выходит в сад.
      {Buraya|Burada|Bura} geliyor musunuz? = Вы идёте сюда?
      Elif {aynaya|aynada|aynaa:ayna} bakıyor. = Элиф смотрит в зеркало.` },
    f: { T: ['Поставьте в форму «куда»', `
      okul => okula = в школу
      deniz => denize = к морю, на море
      banka => bankaya = в банк
      köy => köye = в деревню
      şehir => şehre = в город
      mutfak => mutfağa = на кухню
      sokak => sokağa = на улицу
      dolap => dolaba = в шкаф
      ağaç => ağaca = на дерево
      bahçe => bahçeye = в сад
      hastane => hastaneye = в больницу`] },
    b: { hint: 'Аблатив -dan/-den: согласная и гласная выбираются как в -da/-de.', S: `
      Ben {evden|evde|evdan:ev} geliyorum. = Я иду из дома.
      Murat {işten|işden|işte:iş} çıkıyor. = Мурат уходит с работы.
      {Nereden|Nerede|Nereye} geliyorsunuz? = Откуда вы приехали?
      Elif {metrodan|metroda|metroden:metro} iniyor. = Элиф выходит из метро.
      Ayşe {köpekten|köpekden|köpeğe:köpek} korkuyor. = Айше боится собаки.
      Biz {İzmir'den|İzmir'dan|İzmir'e:İzmir} dönüyoruz. = Мы возвращаемся из Измира.
      {Marketten|Markette|Marketden:market} süt alıyorum. = Я покупаю молоко в магазине.
      Uçak {buradan|burada|buraya} kalkıyor. = Самолёт вылетает отсюда.
      {Evden|Eve|Evde:ev} işe kadar yürüyorum. = Я иду пешком от дома до работы. // Evden işe yürüyorum.
      Çocuk {ağaçtan|ağaçdan|ağaca:ağaç} iniyor. = Ребёнок слезает с дерева.` },
    v: { P: ['Соедините глагол и вопрос к нему', `
      binmek = neye?
      korkmak = kimden?
      gitmek = nereye?
      çıkmak (выходить) = nereden?
      yardım etmek = kime?
      oturmak (жить) = nerede?`] },
    g: { hint: 'Глагол управляет падежом: başlamak, bakmak, yardım etmek требуют -a; korkmak, hoşlanmak, inmek требуют -dan.', S: `
      {Anneme|Annemden|Annemde} telefon ediyorum. = Я звоню маме.
      Murat {bana|beni|bende} bakıyor. = Мурат смотрит на меня.
      Elif {sana|sen|sende} yardım ediyor. = Элиф тебе помогает.
      {Bize|Biz|Bizde} hediye veriyorlar. = Нам дарят подарок.
      Kahveden {hoşlanmıyorum|korkuyorum|bakıyorum}. = Я не люблю кофе.
      Öğretmene soru {soruyoruz|veriyoruz|bakıyoruz}. = Мы задаём вопрос учителю.
      Derse {başlıyoruz|hoşlanıyoruz|iniyoruz}. = Мы начинаем урок.
      Ayşe {ona|onu|onda} mektup yazıyor. = Айше пишет ему письмо.
      {Size|Siz|Sizde} bir şey söylüyorum. = Я вам кое-что говорю.
      Çocuk {karanlıktan|karanlığa|karanlıkta:karanlık} korkuyor. = Ребёнок боится темноты.` },
    p: { T: ['Поставьте местоимение: кому?', `
      ben => bana = мне
      sen => sana = тебе
      o => ona = ему, ей
      biz => bize = нам
      siz => size = вам
      onlar => onlara = им
      kim => kime = кому`] },
    t: { T: ['Был «туда», станет «оттуда»', `
      Eve gidiyorum. => Evden geliyorum. = Я иду из дома.
      Okula gidiyor. => Okuldan geliyor. = Он идёт из школы.
      Otobüse biniyoruz. => Otobüsten iniyoruz. = Мы выходим из автобуса.
      İstanbul'a gidiyorlar. => İstanbul'dan geliyorlar. = Они едут из Стамбула.
      Bahçeye gidiyorsun. => Bahçeden geliyorsun. = Ты идёшь из сада.
      Markete gidiyorum. => Marketten geliyorum. = Я иду из магазина.`] },
    r: { R: ['Выберите ответ', `
      Nereye gidiyorsun? => Denize. | Denizde. | Denizden.
      Nereden geliyorsunuz? => İzmir'den. | İzmir'e. | İzmir'de.
      Elif nerede? => Köyde. | Köye. | Köyden.
      İşe nasıl gidiyorsun? => Metroyla. | Metrodan. | Metroda.
      Kime telefon ediyorsun? => Ayşe'ye. | Ayşe'den. | Ayşe'de.`] },
  },
  les: [
    { t: 'Куда', note: 'f 6, a:tr 5, a:ear 3', s: [
      w(`nereye = Куда
        buraya = Сюда
        oraya = Туда
        dönmek = Возвращаться, поворачивать
        binmek = Садиться (в транспорт) ; otobüse binmek
        girmek = Входить ; odaya girmek
        bakmak = Смотреть (на что-то) ; aynaya bakmak
        çıkmak = Выходить, подниматься
        otobüs = Автобус
        market = Магазин продуктов
        park = Парк
        deniz = Море
        köy = Деревня
        şehir = Город ; şehre, в город
        hastane = Больница
        bahçe = Сад, двор
        yarın = Завтра`),
      rule('Дательно-направительный падеж', `
        Датив отвечает на вопросы *nereye?* «куда», *neye?* «к чему, на что» и *kime?* «кому». В русском эти значения распределены между винительным с предлогом («в город»), дательным («другу») и родительным («до дома»), в турецком всё выражает один аффикс *-(y)a/-(y)e*.
        | Основа | Аффикс | Пример
        | на согласную | *-a / -e* | *okula, eve*
        | на гласную | *-ya / -ye* | *bankaya, bahçeye*
        | имя собственное | через апостроф | *Ankara'ya, İzmir'e*
        # Озвончение конечной согласной
        Глухая согласная в конце многосложного слова между гласными становится звонкой: *k → ğ, p → b, ç → c, t → d*.
        > mutfak → mutfağa = на кухню
        > dolap → dolaba = в шкаф
        > ağaç → ağaca = на дерево
        Односложные слова обычно не меняются: *top → topa*. Заимствования тоже часто сохраняют согласную: *market → markete*. В имени собственном чередование слышно, но на письме не отражается.
        # Беглая гласная
        У небольшой группы двусложных слов узкая гласная второго слога перед гласным аффиксом выпадает: *şehir → şehre*.
        # Местный и дательный
        *Evdeyim* «я дома» описывает положение, *eve gidiyorum* «я иду домой» движение. *Oturmak, yatmak, binmek* по-турецки направлены: садятся «на стул», *sandalyeye*.`),
      d('Форма «куда»', 14, 'f a:gap,lem'),
      d('Кто куда', 14, 'a:fix,ord,tr'),
      tab('Где и куда', 'Впишите обе формы.', ['Слово', 'Где', 'Куда'], [['park', '?parkta', '?parka'], ['köy', '?köyde', '?köye'], ['mutfak', '?mutfakta', '?mutfağa'], ['hastane', '?hastanede', '?hastaneye'], ['şehir', '?şehirde', '?şehre'], ['Ankara', "?Ankara'da", "?Ankara'ya"]]),
    ] },
    { t: 'Откуда и на чём', note: 't 4, b:tr 5, b:ear 3', s: [
      w(`nereden = Откуда
        buradan = Отсюда
        inmek = Выходить (из транспорта), спускаться ; otobüsten inmek
        almak = Брать, покупать
        korkmak = Бояться ; köpekten korkmak
        hoşlanmak = Нравиться, любить (что-то) ; müzikten hoşlanmak
        tren = Поезд
        uçak = Самолёт
        gemi = Корабль
        metro = Метро
        taksi = Такси
        istasyon = Станция, вокзал
        durak = Остановка
        havalimanı = Аэропорт
        kadar = До (с дательным) ; eve kadar`),
      rule('Исходный падеж', `
        Аблатив *-dan/-den/-tan/-ten* отвечает на вопросы *nereden?* «откуда» и *kimden?* «от кого». Согласную и гласную выбирают так же, как в местном падеже; добавляется только *n*.
        | Где | Откуда | Куда
        | *evde* | *evden* | *eve*
        | *işte* | *işten* | *işe*
        | *İzmir'de* | *İzmir'den* | *İzmir'e*
        # От и до
        Начальную точку обозначает аблатив, конечную датив с послелогом *kadar*.
        > Evden işe kadar yürüyorum. = Я иду пешком от дома до работы.
        # Источник и причина
        Место покупки в турецком мыслится как источник: *marketten süt alıyorum* «покупаю молоко в магазине», буквально «беру из магазина». Чувства *korkmak* и *hoşlanmak* тоже исходят от предмета: *köpekten korkuyorum, müzikten hoşlanıyorum*.
        # На чём
        Транспорт выражает *ile*: *trenle, uçakla, metroyla, taksiyle*. С глаголами посадки и высадки нужен падеж: *trene binmek, trenden inmek*.
        ! Переправа между континентами
        ! В Стамбуле многие каждый день ездят на работу из Азии в Европу. Паром через Босфор идёт около двадцати минут, и за это время принято выпить чай из маленького стакана и бросить чайкам кусочек симита.`),
      d('Форма «откуда»', 14, 'b:gap,lem,fix t'),
      sort('-dan, -den, -tan, -ten', 'Какой вид аблатива примет слово?', ['-dan', '-den', '-tan', '-ten'], ['okul, masa, banka', 'ev, deniz, tren', 'park, durak, uçak', 'iş, otobüs, market']),
      d('Скажите по-турецки', 12, 'b:tr,ord r'),
      dlg('Диалог: в автобусе', `
        Ayşe: Merhaba! Nereden geliyorsun?
        —: Я еду из аэропорта. А ты куда? = Havalimanından geliyorum. Sen nereye gidiyorsun // Havalimanından geliyorum. Ya sen // Havalimanından geliyorum. Ya sen nereye gidiyorsun
        Ayşe: İşe gidiyorum. Hep otobüsle gidiyorum.
        —: Я обычно езжу на метро. = Genellikle metroyla gidiyorum // Ben genellikle metroyla gidiyorum // Ben genellikle metro ile gidiyorum
        Ayşe: Nerede iniyorsun?
        —: Я выхожу на последней остановке. = Son durakta iniyorum // Ben son durakta iniyorum`),
    ] },
    { t: 'Кому и от кого', note: 'p 4, g:tr 5, big:tr 3, big:ear 2', s: [
      w(`vermek = Давать ; hediye vermek
        sormak = Спрашивать ; öğretmene sormak
        söylemek = Сказать, говорить
        anlatmak = Рассказывать, объяснять
        telefon etmek = Звонить ; Ayşe'ye telefon etmek
        yardım etmek = Помогать ; bana yardım ediyor
        oturmak = Сидеть; жить (где-то)
        anne = Мама ; anneme, моей маме
        soru = Вопрос
        hediye = Подарок
        bir şey = Что-то, кое-что
        karanlık = Темнота, тёмный`),
      rule('Управление глаголов и местоимения', `
        # Падежи личных местоимений
        | Кто | Кому, к кому | У кого | От кого
        | ben | *bana* | *bende* | *benden*
        | sen | *sana* | *sende* | *senden*
        | o | *ona* | *onda* | *ondan*
        | biz | *bize* | *bizde* | *bizden*
        | siz | *size* | *sizde* | *sizden*
        | onlar | *onlara* | *onlarda* | *onlardan*
        *Bana* и *sana* единственные формы, где меняется гласная корня. В *ona, onda, ondan* между основой и аффиксом появляется *n*.
        # Глагол требует падежа
        Падеж дополнения закреплён за глаголом, и с русским он совпадает не всегда. Учить глагол стоит вместе с вопросом.
        | Датив | Аблатив
        | *başlamak*: *derse başlamak* начать урок | *korkmak*: *senden korkmak* бояться тебя
        | *bakmak*: *bana bakmak* смотреть на меня | *hoşlanmak*: *kahveden hoşlanmak* любить кофе
        | *yardım etmek*: *anneme yardım etmek* помогать маме | *inmek*: *trenden inmek* выйти из поезда
        | *telefon etmek*: *sana telefon etmek* звонить тебе | *çıkmak*: *evden çıkmak* выйти из дома
        *Sormak* «спрашивать» тоже требует датива: по-турецки спрашивают «кому», *sana soruyorum*.`),
      d('Местоимения и глаголы', 14, 'p g:gap'),
      d('Фразы', 14, 'g:fix,tr,ord v'),
      d('Длинные фразы', 7, 'big:tr'),
      cloze('Письмо подруге', 'Элиф переехала в деревню у моря и пишет Айше о своей жизни. Выберите форму по управлению глагола.', `
        Merhaba Ayşe! {Sana|Seni|Sende} bir şey anlatıyorum. Şimdi {köyde|köye|köyden} oturuyorum, ama şehirde çalışıyorum. Her sabah {denize|denizde|denizden} gidiyorum. Akşam {şehirden|şehre|şehirde} köye otobüsle dönüyorum.
        Bazen {komşulara|komşular|komşularda} yardım ediyorum. Onlar {bana|ben|bende} peynir ve yumurta veriyor. Kedi {köpekten|köpeğe|köpekte} korkuyor, {ağaca|ağaçta|ağaçtan} çıkıyor. {Buraya|Burada|Buradan} geliyor musun?`),
      text('Чтение: выходной', `
        Bugün Murat işe gitmiyor. Sabah evden çıkıyor, parka gidiyor ve parkta yürüyor. Sonra marketten ekmek, peynir ve elma alıyor, eve dönüyor.
        Akşam Elif'e telefon ediyor. Elif şimdi trende, İzmir'den İstanbul'a dönüyor. Murat istasyona gidiyor, çünkü Elif'e yardım ediyor. Elif ona bir hediye veriyor.`, `
        Murat sabah nereye gidiyor? => Parka. | İşe. | İzmir'e.
        Peynir nereden? => Marketten. | Pazardan. | İzmir'den.
        Elif nereden dönüyor? => İzmir'den. | İstanbul'dan. | Parktan.
        Kim hediye veriyor? => Elif. | Murat. | Komşu.`),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr b:lem,fix,tr t g:fix,tr p r',
});

/* ---------- 9. Желания и покупки ---------- */
put({
  id: 't09', t: 'Желания и покупки', can: 'Скажете, чего хотите, купите одежду нужного цвета и размера, позовёте друга в кино.',
  hint: 'Инфинитив стоит перед istemek: almak istiyorum.',
  banks: {
    big: { S: `
      Tatilde otelde kalmak istemiyorum, köye gitmek istiyorum. = В отпуске я не хочу жить в отеле, я хочу поехать в деревню.
      Bana siyah bir pantolon lazım ama bu çok pahalı, daha ucuz var mı? = Мне нужны чёрные брюки, но эти очень дорогие, есть подешевле?
      Hafta sonu evde oturmayalım, birlikte müzeye gidelim! = Давай в выходные не будем сидеть дома, пойдём вместе в музей! // Hafta sonu evde oturmayalım, beraber müzeye gidelim!
      Hangi elbise daha güzel, kırmızı mı, mavi mi? = Какое платье красивее, красное или синее?
      Ne yemek istiyorsun? Hadi pazardan peynir ve domates alalım! = Что ты хочешь съесть? Давай купим на рынке сыр и помидоры!
      Türkçe konuşmak istiyorum ama biraz korkuyorum. = Я хочу говорить по-турецки, но немного боюсь.
      Ben çay yapayım, sonra birlikte parka gidelim. = Давай я сделаю чай, а потом пойдём вместе в парк. // Ben çay yapayım, sonra beraber parka gidelim.` },
    a: { S: `
      Çay {içmek|içiyor|iç:içmek} istiyorum. = Я хочу выпить чаю.
      Biz denize {gitmek|gidiyor|gitme:gitmek} istiyoruz. = Мы хотим поехать на море.
      Ne yapmak {istiyorsun|istiyorum|istemek:istemek}? = Что ты хочешь делать?
      Elif Türkçe {öğrenmek|öğreniyor|öğretmen:öğrenmek} istiyor. = Элиф хочет учить турецкий.
      Bugün çalışmak {istemiyorum|istiyorum|istemiyor}. = Сегодня я не хочу работать.
      Bir şey yemek istiyor {musunuz|musun|muyuz}? = Вы хотите что-нибудь съесть?
      Murat müze {gezmek|geziyor|gez:gezmek} istiyor. = Мурат хочет ходить по музеям.
      Otelde {kalmak|kalıyor|kal:kalmak} istemiyoruz. = Мы не хотим жить в отеле.
      Çocuk denizde {yüzmek|yüzüyor|yüz:yüzmek} istiyor. = Ребёнок хочет плавать в море.
      Bir kahve {istiyorum|istiyor|istiyorsun:istemek}, lütfen. = Я хочу кофе, пожалуйста.
      Tatilde seyahat {etmek|yapmak|ediyor:etmek} istiyorum. = В отпуске я хочу путешествовать.` },
    t: { T: ['Перестройте: «делаю» в «хочу делать»', `
      Çay içiyorum. => Çay içmek istiyorum. = Я хочу пить чай.
      Eve gidiyoruz. => Eve gitmek istiyoruz. = Мы хотим поехать домой.
      Uyuyor. => Uyumak istiyor. = Он хочет спать.
      Film izliyorsun. => Film izlemek istiyorsun. = Ты хочешь смотреть фильм.
      Çalışmıyorum. => Çalışmak istemiyorum. = Я не хочу работать.
      Türkçe konuşuyorlar. => Türkçe konuşmak istiyorlar. = Они хотят говорить по-турецки.`] },
    c: { P: ['Соедините цвет и предмет', `
      beyaz = süt
      siyah = gece
      sarı = limon
      mavi = deniz
      yeşil = ağaç
      kırmızı = domates`] },
    m: { hint: 'Прилагательное стоит перед bir, предмет после: mavi bir gömlek.', S: `
      {Mavi|Yeşil|Sarı} bir gömlek istiyorum. = Я хочу синюю рубашку.
      Bu ayakkabı {kaç|hangi|ne} numara? = Какой размер у этой обуви?
      {Hangi|Kaç|Nerede} renk istiyorsunuz? = Какой цвет вы хотите?
      Bana siyah bir pantolon {lazım|istiyorum|hoşlanıyorum}. = Мне нужны чёрные брюки.
      Bu ceket bana {büyük|küçük|uzun}. = Этот пиджак мне велик.
      Daha {ucuz|pahalı|kısa} bir elbise var mı? = Есть платье подешевле?
      {Başka|Hangi|Hiç} renk var mı? = Есть другой цвет?
      Kaç {beden|numara|kilo} giyiyorsunuz? = Какой размер одежды вы носите?
      Kırmızı {etek|kazak|şapka} çok güzel. = Красная юбка очень красивая.
      {Bana|Ben|Bende} beyaz bir kazak lazım. = Мне нужен белый свитер.
      Elif yeşil bir elbise {giyiyor|yiyor|içiyor}. = На Элиф зелёное платье.` },
    p: { hint: 'Предложение «давай» даёт -(y)alım, вопрос о согласии -(y)alım mı, «давай я» -(y)ayım.', S: `
      Sinemaya {gidelim|gidiyoruz|gitmek:gitmek} mi? = Пойдём в кино?
      Hadi çay {içelim|içiyoruz|içmek:içmek}! = Давай выпьем чаю!
      Burada {oturalım|oturayım|oturmak:oturmak}. = Давайте сядем здесь.
      Akşam birlikte yemek {yiyelim|yeyelim|yiyoruz:yemek}. = Давай вечером поедим вместе. // Akşam beraber yemek yiyelim.
      Bir taksi {alalım|alayım|almak:almak} mı? = Возьмём такси?
      Ben kahve {yapayım|yapalım|yapmak:yapmak}. = Давай я сделаю кофе.
      Yarın müzeye {gitmeyelim|gidelim|gitmiyor}. = Давай завтра не пойдём в музей.
      Ben sana {yardım|hediye|soru} edeyim. = Давай я тебе помогу.
      Parkta {yürüyelim|yürüyeyim|yürümek:yürümek} mi? = Погуляем в парке?` },
    f: { T: ['Предложите сделать это вместе', `
      gitmek => gidelim = пойдём
      içmek => içelim = выпьем
      almak => alalım = возьмём
      oturmak => oturalım = сядем
      beklemek => bekleyelim = подождём
      yürümek => yürüyelim = пройдёмся
      dinlemek => dinleyelim = послушаем
      yapmak => yapalım = сделаем
      yemek => yiyelim = поедим`] },
    r: { R: ['Выберите ответ', `
      Sinemaya gidelim mi? => Olur, gidelim! | Olur, gidiyor. | Sinemada.
      Kaç beden giyiyorsunuz? => Otuz sekiz. | Kırmızı. | İki tane.
      Hangi renk istiyorsunuz? => Mavi, lütfen. | Büyük, lütfen. | İki, lütfen.
      Yarın gidelim mi? => Maalesef yarın meşgulüm. | Maalesef yarın pazar. | Evet, geliyor.
      Çay mı, kahve mi? => Çay, lütfen. | Evet. | Hayır, yok.`] },
  },
  les: [
    { t: 'Чего вы хотите', note: 't 5, a:tr 5, a:ear 3', s: [
      w(`istemek = Хотеть, просить ; çay istiyorum
        öğrenmek = Учить, узнавать
        seyahat etmek = Путешествовать
        gezmek = Гулять, осматривать ; müze gezmek
        kalmak = Оставаться, жить (в отеле) ; otelde kalmak
        yüzmek = Плавать
        tatil = Отпуск, каникулы
        hafta sonu = Выходные
        müze = Музей
        Türkçe = Турецкий язык, по-турецки`),
      rule('Инфинитив с глаголом istemek', `
        Желание выражает глагол *istemek*. Действие, которого хотят, стоит перед ним в инфинитиве на *-mak/-mek* и не изменяется; лицо, отрицание и вопрос берёт на себя *istemek*.
        | Значение | Форма
        | хочу пойти | *gitmek istiyorum*
        | не хочу идти | *gitmek istemiyorum*
        | хочешь пойти? | *gitmek istiyor musun?*
        | не хочешь пойти? | *gitmek istemiyor musun?*
        # Порядок слов
        Всё, что относится к инфинитиву, стоит перед ним: *hafta sonu denize gitmek istiyorum*, буквально «выходные на море ехать хочу».
        # Желаемый предмет
        *İstemek* может иметь и обычное дополнение: *bir çay istiyorum*. В кафе это нейтральный заказ, и вместе с *lütfen* он звучит вежливо.
        # Разные подлежащие
        Инфинитив годится, только когда желает и действует одно лицо. «Хочу, чтобы ты пришёл» строится иначе, и на этом уровне такая конструкция не нужна.`),
      d('Хочу и не хочу', 14, 'a:gap,lem,fix t'),
      d('Фразы', 12, 'a:tr,ord'),
      cloze('Планы на отпуск', 'Элиф и Али выбирают, куда поехать летом. Поставьте глагол в нужную форму: инфинитив или настоящее время от istemek.', `
        Elif: Tatilde ne {yapmak:yapmak} istiyorsun?
        Ali: Denize {gitmek:gitmek} istiyorum. Her gün {yüzmek:yüzmek} ve uyumak {istiyorum:istemek}.
        Elif: Ben denizden hoşlanmıyorum. Şehir gezmek {istiyorum:istemek}. Ayşe de {seyahat|deniz|otel} etmek istiyor.
        Ali: Otelde mi {kalmak:kalmak} istiyorsunuz?
        Elif: Hayır, otelde kalmak {istemiyoruz|istiyoruz|istemiyor}, çünkü çok pahalı.`),
    ] },
    { t: 'В магазине одежды', note: 'm:tr 6, m:ear 3', s: [
      w(`renk = Цвет
        beyaz = Белый
        siyah = Чёрный
        kırmızı = Красный
        mavi = Синий, голубой
        yeşil = Зелёный
        sarı = Жёлтый
        elbise = Платье
        gömlek = Рубашка
        pantolon = Брюки
        kazak = Свитер
        etek = Юбка
        ceket = Пиджак, куртка
        ayakkabı = Обувь, ботинки
        şapka = Шапка, шляпа
        giymek = Носить, надевать
        beden = Размер (одежды) ; Kaç beden?
        numara = Номер; размер (обуви)
        hangi = Какой, который (из нескольких)
        başka = Другой, ещё
        daha = Ещё, более ; daha ucuz, дешевле
        lazım = Нужно, нужен ; bana lazım
        domates = Помидор`),
      rule('Выбор вещи: hangi, daha, lazım', `
        # Ne, nasıl, hangi
        Русскому «какой» соответствуют разные слова. *Hangi* предполагает выбор из известного набора, *nasıl* спрашивает о свойстве, *ne renk* о цвете, *kaç beden* и *kaç numara* о размере одежды и обуви.
        > Hangi gömlek? = Которая рубашка?
        > Nasıl bir gömlek istiyorsunuz? = Какую рубашку вы хотите?
        # Место bir
        Неопределённое *bir* стоит между прилагательным и именем: *mavi bir gömlek*. Если *bir* вынести вперёд, оно читается как число: *bir mavi gömlek* «одна синяя рубашка».
        # Lazım
        *Lazım* «нужен» служит именным сказуемым. Нужный предмет стоит в основной форме, а тот, кому нужно, в дативе: *bana kazak lazım*. Отрицание с *değil*: *bana şapka lazım değil*.
        # Мне велико
        По той же модели: *bu ceket bana büyük*, «этот пиджак мне велик».
        # Daha
        Перед прилагательным *daha* образует сравнительную степень: *daha ucuz* «дешевле», *daha büyük* «больше».`),
      d('Цвета и размеры', 14, 'c m:gap,fix'),
      d('В магазине', 12, 'm:tr,ord'),
      dlg('Диалог: магазин', `
        Satıcı: Hoş geldiniz! Nasıl yardım edeyim?
        —: Здравствуйте. Мне нужна белая рубашка. = Merhaba. Bana beyaz bir gömlek lazım // İyi günler. Bana beyaz bir gömlek lazım // Merhaba. Beyaz bir gömlek istiyorum // Merhaba. Bana beyaz gömlek lazım
        Satıcı: Kaç beden giyiyorsunuz?
        —: Сорок. Есть другой цвет? = Kırk. Başka renk var mı // Kırk beden. Başka renk var mı // Kırk. Başka bir renk var mı
        Satıcı: Evet, mavi ve sarı var.
        —: Синяя очень красивая. Сколько стоит? = Mavi çok güzel. Ne kadar // Mavi çok güzel. Kaç lira // Mavi gömlek çok güzel. Ne kadar // Mavi gömlek çok güzel. Kaç lira
        Satıcı: Dokuz yüz lira.
        —: Есть подешевле? = Daha ucuz var mı // Daha ucuz bir gömlek var mı // Daha ucuz gömlek var mı`),
    ] },
    { t: 'Давай сходим', note: 'f 5, p:tr 5, big:tr 3, big:ear 2', s: [
      w(`hadi = Давай, ну же
        birlikte / beraber = Вместе
        sinema = Кино, кинотеатр
        tiyatro = Театр
        konser = Концерт
        maç = Матч
        olur = Хорошо, давай (согласие)
        olmaz = Нет, так не пойдёт
        maalesef = К сожалению
        belki = Может быть
        istersen = Если хочешь
        hiçbir şey = Ничего (с отрицанием)`),
      rule('Желательное наклонение: -(y)alım и -(y)ayım', `
        Форма первого лица выражает предложение или намерение говорящего.
        | Кто | Аффикс | *almak* | *gitmek* | *beklemek*
        | я | *-(y)ayım / -(y)eyim* | *alayım* | *gideyim* | *bekleyeyim*
        | мы | *-(y)alım / -(y)elim* | *alalım* | *gidelim* | *bekleyelim*
        *Gidelim* это «пойдём», приглашение к общему действию. *Alayım* «давай я возьму» предлагает собственное действие. У *gitmek* и *etmek* основа на *-d*: *gidelim, edelim*; *yemek* даёт *yiyelim*.
        # С вопросом
        Частица *mı/mi* превращает предложение в вопрос о согласии и делает его мягче.
        > Sinemaya gidelim mi? = Пойдём в кино?
        > Kahve yapayım mı? = Сделать кофе?
        # Отрицание
        Аффикс *-ma/-me* стоит перед *y*: *gitmeyelim* «давай не пойдём».
        # Ответ
        Соглашаются словами *olur* или *tamam*, отказываются через *maalesef*: прямое *hayır* в ответ на приглашение звучит резко.
        ! Кто платит
        ! Пригласивший обычно платит за всех, и спор у кассы, где каждый пытается расплатиться первым, входит в ритуал. Делить счёт поровну называется *Alman usulü*, «по-немецки».`),
      d('Форма «давай»', 14, 'f p:gap,lem'),
      d('Приглашения', 14, 'p:tr,fix,ord r'),
      d('Длинные фразы', 7, 'big:tr'),
      tab('Давай я, давай мы', 'Впишите формы.', ['Глагол', 'давай я', 'давай мы'], [['yapmak', '?yapayım', '?yapalım'], ['içmek', '?içeyim', '?içelim'], ['gitmek', '?gideyim', '?gidelim'], ['beklemek', '?bekleyeyim', '?bekleyelim'], ['sormak', '?sorayım', '?soralım']]),
      dlg('Диалог: планы на вечер', `
        Murat: Merhaba! Bugün ne yapıyorsun?
        —: Ничего не хочу делать, я устал. = Hiçbir şey yapmak istemiyorum, yorgunum // Hiçbir şey yapmak istemiyorum, ben yorgunum // Bir şey yapmak istemiyorum, yorgunum // Bir şey yapmak istemiyorum, çünkü yorgunum // Hiçbir şey yapmak istemiyorum, çünkü yorgunum
        Murat: Hadi sinemaya gidelim! Çok güzel bir film var.
        —: К сожалению, я не люблю кино. Пойдём на концерт? = Maalesef sinemadan hoşlanmıyorum. Konsere gidelim mi // Maalesef ben sinemadan hoşlanmıyorum. Konsere gidelim mi
        Murat: Olur! Metroyla mı gidelim?
        —: Нет, давай возьмём такси. = Hayır, taksi alalım // Hayır, bir taksi alalım // Hayır, taksiyle gidelim // Hayır, taksiye binelim`),
      free('Планы', 'Напишите другу сообщение: куда хотите пойти в выходные, что вам нужно купить, предложите два занятия вместе. 6–8 фраз.', 'Merhaba Elif! Hafta sonu ne yapıyorsun? Ben evde kalmak istemiyorum. Bana yeni bir ceket lazım, pazara gidelim mi? Sonra parkta yürüyelim ve çay içelim. Akşam belki sinemaya gidiyoruz. İstersen birlikte gidelim. Görüşürüz!'),
    ] },
  ],
  test: 'big:tr a:lem,fix,tr t c m:fix,tr f p:lem,fix,tr r',
});
})();
