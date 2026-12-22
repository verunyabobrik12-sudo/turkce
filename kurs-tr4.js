'use strict';
/* Турецкий, темы 10–14. Формат записи описан в kurs-hi2.js; турецкое внутри русского текста выделено *звёздочками*. */
if (window.KURS) (() => {
const K = window.KURS, { theme, rule, w, tab, cloze, sort, text, dlg, free, d } = K._.E;
K.homo = new Set(['pazar']);   // «рынок» и «воскресенье»: разные карточки
const put = o => { K.ROUTE[+o.id.slice(1) - 1] = theme(o); };

/* ---------- 10. Семья ---------- */
put({
  id: 't10', t: 'Семья: мой, твой, его', can: 'Расскажете о семье, скажете, кому сколько лет и чья это вещь.',
  hint: 'Принадлежность видна по аффиксу на самом предмете: annem, annen, annesi.',
  banks: {
    big: { S: `
      Ablamın iki oğlu var ama kızı yok. = У моей старшей сестры два сына, но нет дочери.
      Arkadaşımın annesi hastanede çalışıyor, o çok iyi bir doktor. = Мама моего друга работает в больнице, она очень хороший врач.
      Dedemin evinde büyük bir bahçe ve üç köpek var. = В доме моего дедушки большой сад и три собаки.
      Kardeşin kaç yaşında ve ne iş yapıyor? = Сколько лет твоему брату и кем он работает?
      Murat'ın arabası yok, eşinin arabasıyla işe gidiyor. = У Мурата нет машины, он ездит на работу на машине жены.
      Yarın anneannemin doğum günü, ona hediye almak istiyoruz. = Завтра день рождения моей бабушки, мы хотим купить ей подарок.
      Bu kimin telefonu, senin mi, kardeşinin mi? = Чей это телефон, твой или твоего брата?` },
    a: { S: `
      Benim {annem|annen|anne:anne} öğretmen. = Моя мама учительница.
      Senin {baban|babam|babası:baba} nerede? = Где твой папа?
      Bizim {evimiz|eviniz|evim:ev} küçük ama güzel. = Наш дом маленький, но красивый.
      Sizin {arabanız|arabamız|araban:araba} yeni mi? = Ваша машина новая?
      {Kardeşim|Kardeşin|Kardeşi:kardeş} mühendis. = Мой брат инженер.
      Senin {çantan|çantam|çantası:çanta} masada. = Твоя сумка на столе.
      {Telefonum|Telefonun|Telefonu:telefon} nerede? = Где мой телефон? // Nerede telefonum?
      {Ablam|Ablan|Abla:abla} hemşire. = Моя старшая сестра медсестра.
      Bizim {oğlumuz|oğulumuz|oğlum:oğul} üç yaşında. = Нашему сыну три года.
      Onun {eşi|eşim|eş:eş} avukat. = Его жена адвокат. // Eşi avukat.
      Benim {kitabım|kitapım|kitabın:kitap} evde. = Моя книга дома.` },
    f: { hint: 'После гласной -m, -n, -sı; после согласной -ım, -ın, -ı.', T: ['Скажите «мой»', `
      anne => annem // benim annem = моя мама
      baba => babam // benim babam = мой папа
      ev => evim // benim evim = мой дом
      telefon => telefonum // benim telefonum = мой телефон
      köpek => köpeğim // benim köpeğim = моя собака
      kitap => kitabım // benim kitabım = моя книга
      oğul => oğlum // benim oğlum = мой сын
      göz => gözüm // benim gözüm = мой глаз
      isim => ismim // benim ismim = моё имя
      arkadaş => arkadaşım // benim arkadaşım = мой друг`] },
    v: { hint: '«У меня есть» = моя вещь + var; «у меня нет» = моя вещь + yok.', S: `
      İki {kardeşim|kardeş|kardeşin:kardeş} var. = У меня два брата.
      Araban {var|yok|değil} mı? = У тебя есть машина?
      Kedimiz {yok|var|değil}, köpeğimiz var. = У нас нет кошки, у нас есть собака.
      Elif'in bir {ablası|abla|ablam:abla} var. = У Элиф есть старшая сестра.
      Kaç {çocuğunuz|çocuk|çocuğumuz:çocuk} var? = Сколько у вас детей?
      Vaktim {yok|var|değil}. = У меня нет времени.
      Bugün {dersimiz|ders|dersiniz:ders} yok. = Сегодня у нас нет урока.
      Murat'ın büyük bir {bahçesi|bahçe|bahçem:bahçe} var. = У Мурата большой сад.
      Dedemin üç {torunu|torunum|torun:torun} var. = У моего дедушки трое внуков.` },
    y: { hint: 'Возраст: число + yaşında + личный аффикс.', S: `
      Kaç {yaşındasın|yaşında|yaşındayım}? = Сколько тебе лет?
      Otuz iki {yaşındayım|yaşındasın|yaşım}. = Мне тридцать два года.
      Babam altmış {yaşında|yaşındayım|yaş}. = Моему папе шестьдесят лет.
      Kızınız kaç {yaşında|yaşındasınız|yaş}? = Сколько лет вашей дочери?
      Yeğenim beş {yaşında|yaşındayım|yaşı}. = Моему племяннику пять лет.` },
    g: { hint: 'Обладатель получает -(n)ın, предмет -(s)ı: Ali’nin evi.', S: `
      {Ali'nin|Ali|Ali'yi:Ali} evi büyük. = Дом Али большой.
      Murat'ın {annesi|anne|annem:anne} doktor. = Мама Мурата врач.
      Bu {kimin|kim|kime} çantası? = Чья это сумка?
      {Çocuğun|Çocuk|Çocuğa:çocuk} ismi ne? = Как зовут ребёнка? // Çocuğun adı ne?
      Ayşe'nin {kızı|kız|kızım:kız} çok güzel. = Дочь Айше очень красивая.
      Evin {kapısı|kapı|kapım:kapı} kırmızı. = Дверь дома красная.
      {Ablamın|Ablam|Ablama:ablam} eşi aşçı. = Муж моей старшей сестры повар.
      Elif'in {doğum günü|doğum gün|gün doğumu} yarın. = У Элиф завтра день рождения. // Elif'in doğum günü yarın.
      Teyzemin {evinde|evde|evi:ev} oturuyorum. = Я живу в доме моей тёти.
      Arkadaşımın {arabasıyla|arabayla|arabası:araba} gidiyoruz. = Мы едем на машине моего друга.` },
    t: { hint: 'Перед падежом после -(s)ı появляется n: evinde, annesine.', T: ['Соедините: чей? что?', `
      Ali, ev => Ali'nin evi = дом Али
      Elif, anne => Elif'in annesi = мама Элиф
      Murat, araba => Murat'ın arabası = машина Мурата
      çocuk, kitap => çocuğun kitabı = книга ребёнка
      Ayşe, oda => Ayşe'nin odası = комната Айше
      babam, iş => babamın işi = работа моего папы
      kedi, göz => kedinin gözü = глаз кошки
      komşu, bahçe => komşunun bahçesi = сад соседа`] },
    p: { P: ['Кто это?', `
      annenin annesi = anneanne
      babanın annesi = babaanne
      annenin kız kardeşi = teyze
      babanın kız kardeşi = hala
      babanın erkek kardeşi = amca
      annenin erkek kardeşi = dayı
      annenin babası = dede`] },
    r: { R: ['Выберите ответ', `
      Kardeşin var mı? => Evet, bir ablam var. | Evet, ablam. | Evet, kardeşinde.
      Kaç yaşındasınız? => Kırk yaşındayım. | Kırk yaşım. | Kırk kişi.
      Bu kimin telefonu? => Annemin. | Annem. | Anneme.
      Annen nerede? => Teyzemin evinde. | Teyzemin evi. | Teyzem var.
      Evli misiniz? => Evet, iki çocuğumuz var. | Evet, iki yaşındayım. | Hayır, çocuk.`] },
  },
  les: [
    { t: 'Мой, твой, наш', note: 'f 6, a:tr 5, a:ear 3', s: [
      w(`aile = Семья
        baba = Папа, отец
        kardeş = Брат или сестра (младшие) ; kız kardeş, сестра
        erkek = Мужчина, мужской ; erkek kardeş, брат
        abla = Старшая сестра
        abi / ağabey = Старший брат
        oğul = Сын ; oğlum, мой сын
        eş = Супруг, супруга
        dede = Дедушка
        anneanne = Бабушка (мамина мама)
        babaanne = Бабушка (папина мама)
        teyze = Тётя (сестра мамы)
        hala = Тётя (сестра папы)
        amca = Дядя (брат папы)
        dayı = Дядя (брат мамы)
        isim = Имя ; ismim, моё имя
        yaş = Возраст ; üç yaşında, трёх лет`),
      rule('Аффиксы принадлежности', `
        Русское «мой, твой» турецкий выражает аффиксом на самом предмете. Местоимение *benim, senin, onun, bizim, sizin* добавляют для подчёркивания, и аффикс при нём сохраняется.
        | Чей | После согласной | После гласной
        | мой | *-ım*: *evim* | *-m*: *annem*
        | твой | *-ın*: *evin* | *-n*: *annen*
        | его, её | *-ı*: *evi* | *-sı*: *annesi*
        | наш | *-ımız*: *evimiz* | *-mız*: *annemiz*
        | ваш | *-ınız*: *eviniz* | *-nız*: *anneniz*
        | их | *-ları*: *evleri* | *-ları*: *anneleri*
        Гласная четырёхвариантная: *kızım, telefonum, gözüm*.
        # Изменения основы
        Перед гласным аффиксом действуют правила, известные по дативу: *kitap → kitabım, köpek → köpeğim*. У слов с беглой гласной она выпадает: *oğul → oğlum, isim → ismim, şehir → şehrim*.
        # Мой и я
        *-ım* принадлежности и *-ım* сказуемого пишутся одинаково, различает их контекст и ударение: *doktorum* «я врач» и «мой врач».
        ! Старшие и младшие
        ! Турецкий различает родственников точнее русского: по старшинству и по линии. *Abla* и *abi* говорят и чужим людям немного старше себя, *teyze* и *amca* пожилым. Продавец, назвавший вас *abla*, проявляет дружелюбие.`),
      d('Мой', 12, 'f a:gap,lem'),
      d('Чей', 14, 'a:fix,tr,ord'),
      tab('Чей дом, чья мама', 'Впишите формы.', ['Чей', 'ev', 'araba', 'köpek'], [['benim', '?evim', '?arabam', '?köpeğim'], ['senin', '?evin', '?araban', '?köpeğin'], ['onun', '?evi', '?arabası', '?köpeği'], ['bizim', '?evimiz', '?arabamız', '?köpeğimiz'], ['sizin', '?eviniz', '?arabanız', '?köpeğiniz']]),
    ] },
    { t: 'У меня есть', note: 'v:tr 5, y:tr 4, v:ear 3', s: [
      w(`torun = Внук, внучка
        yeğen = Племянник, племянница
        kuzen = Двоюродный брат или сестра
        vakit = Время ; vaktim yok, мне некогда
        sevgili = Любимый человек, парень или девушка
        kimse = Никто (с отрицанием)`),
      rule('Обладание: var и yok', `
        В турецком нет глагола «иметь». Обладание выражается предложением существования: «моя сестра есть».
        > Kardeşim var. = У меня есть брат.
        > Arabam yok. = У меня нет машины.
        > Çocuğunuz var mı? = У вас есть дети?
        Обладателя, названного именем, ставят в родительный падеж: *Elif'in ablası var*. Сам падеж разобран в следующем занятии.
        # Постоянное и временное
        Аффикс принадлежности с *var* говорит о постоянном: *param var* «у меня есть деньги». Местный падеж о том, что находится при человеке: *para bende* «деньги при мне».
        # Возраст
        Возраст выражает сочетание *yaşında*, буквально «в возрасте», с личным аффиксом сказуемого.
        > Kaç yaşındasın? = Сколько тебе лет?
        > Otuz yaşındayım. = Мне тридцать лет.
        > Babam altmış yaşında. = Папе шестьдесят.
        Дополнительного «мне» не нужно: лицо обозначает аффикс.`),
      d('Есть и нет', 14, 'v:gap,lem,fix,tr'),
      d('Сколько лет', 12, 'y:fix,tr v:ord'),
      cloze('Анкета', 'Элиф заполняет анкету о себе и своей семье. Поставьте слова в форму «мой» или выберите нужное.', `
        {İsmim:isim} Elif. Otuz {yaşındayım|yaşındasın|yaşım}. Evliyim. {Eşim:eş} mühendis. İki {çocuğum:çocuk} var. {Oğlum:oğul} altı yaşında, {kızım:kız} üç yaşında.
        Bir {ablam:abla} var ama erkek kardeşim {yok|var|değil}. {Babam:baba} emekli. {Evimiz|Eviniz|Evin} küçük, köpeğimiz {var|değil|yaşında}. Kedi yok, çünkü {vaktimiz|vaktin|vakitler} yok.`),
      dlg('Диалог: о семье', `
        Ayşe: Evli misin?
        —: Да, у меня есть дочь. = Evet, bir kızım var // Evet, kızım var // Evet, evliyim. Bir kızım var
        Ayşe: Ne güzel! Kaç yaşında?
        —: Ей семь лет. А у тебя есть дети? = Yedi yaşında. Senin çocuğun var mı // Yedi yaşında. Çocuğun var mı // Kızım yedi yaşında. Senin çocuğun var mı // O yedi yaşında. Senin çocuğun var mı
        Ayşe: Yok, bekârım. Ama üç yeğenim var.
        —: Сколько у тебя братьев и сестёр? = Kaç kardeşin var // Senin kaç kardeşin var
        Ayşe: İki. Ablam ve abim.`),
    ] },
    { t: 'Чей это?', note: 't 5, g:tr 5, big:tr 3, big:ear 2', s: [
      w(`kimin = Чей
        onun = Его, её
        doğum günü = День рождения
        düğün = Свадьба
        akraba = Родственник
        gelin = Невеста, невестка
        damat = Жених, зять
        fincan = Чашка (для кофе)
        bütün = Весь, целый ; bütün aile`),
      rule('Родительный падеж и изафет', `
        # Двухаффиксный изафет
        Отношение «дом Али» в турецком отмечено дважды. Обладатель стоит первым и получает аффикс родительного падежа *-(n)ın*, предмет следует за ним с аффиксом принадлежности третьего лица *-(s)ı*.
        > Ali'nin evi = дом Али
        > çocuğun kitabı = книга ребёнка
        > annemin arabası = машина моей мамы
        | Обладатель | Аффикс | Примеры
        | на согласную | *-ın, -in, -un, -ün* | *Murat'ın, Elif'in, çocuğun*
        | на гласную | *-nın, -nin, -nun, -nün* | *Ali'nin, Ayşe'nin, komşunun*
        # Одноаффиксный изафет
        Если первое слово не называет конкретного обладателя, а уточняет вид предмета, оно остаётся без аффикса: *doğum günü* «день рождения», *yatak odası* «спальня», *kahve fincanı* «кофейная чашка».
        # Соединительное n
        Когда к форме с *-(s)ı* добавляется падеж, между ними появляется *n*: *Ali'nin evinde* «в доме Али», *annesine* «его маме», *kapısından* «из его двери». С *ile* и *var* этого *n* нет: *arabasıyla*.
        *Kimin* «чей» само стоит в родительном падеже, поэтому предмет при нём тоже получает аффикс: *kimin çantası?*`),
      d('Соедините', 14, 't g:gap,lem'),
      d('Чей это', 14, 'g:tr,fix,ord r p'),
      d('Длинные фразы', 7, 'big:tr'),
      sort('Какой родительный?', 'Какой вид аффикса получит обладатель?', ['-ın', '-in', '-nın', '-nin'], ['kız, arkadaş, Murat', 'ev, öğretmen, Elif', 'baba, abla, amca', 'anne, dede, teyze']),
      text('Чтение: семья Мурата', `
        Murat'ın ailesi büyük. Annesi öğretmen, babası emekli. Bir ablası ve bir erkek kardeşi var. Ablasının ismi Ayşe. Ayşe evli, eşinin ismi Ali. Onların iki çocuğu var.
        Bugün Murat'ın dedesinin doğum günü. Dedesi seksen yaşında. Bütün aile dedesinin evinde. Anneannesi yemek pişiriyor, çocuklar bahçede. Murat'ın hediyesi büyük bir kahve fincanı.`, `
        Ayşe kim? => Murat'ın ablası. | Murat'ın eşi. | Murat'ın teyzesi.
        Ayşe'nin kaç çocuğu var? => İki. | Bir. | Sekiz.
        Kimin doğum günü? => Dedesinin. | Babasının. | Ali'nin.
        Aile nerede? => Dedesinin evinde. | Murat'ın evinde. | Lokantada.`),
      free('Моя семья', 'Опишите свою семью: кто есть, как зовут, сколько лет, кто чем занимается, у кого что есть. 8–10 фраз.', 'Ailem küçük. Annem ve babam emekli. Annemin ismi Olga, altmış beş yaşında. Bir ablam var, kardeşim yok. Ablam evli, eşi mühendis. Ablamın bir oğlu var. Yeğenim on yaşında ve çok komik. Yeğenimin büyük bir köpeği var. Benim kedim var. Kedimin gözleri yeşil.'),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr v:lem,tr y:fix,tr g:lem,fix,tr t p r',
});

/* ---------- 11. Страны и языки ---------- */
put({
  id: 't11', t: 'Страны и языки', can: 'Скажете, откуда вы, на каких языках говорите и зачем учите турецкий.',
  hint: 'Житель образуется через -lı, язык через -ca.',
  banks: {
    big: { S: `
      Eşim Alman, bu yüzden evde hem Almanca hem Rusça konuşuyoruz. = Мой муж немец, поэтому дома мы говорим и по-немецки, и по-русски.
      İngilizce biliyorum ama Fransızca hiç anlamıyorum. = Я знаю английский, но совсем не понимаю французский.
      Türk arkadaşlarımla konuşmak için her gün Türkçe öğreniyorum. = Чтобы разговаривать с турецкими друзьями, я каждый день учу турецкий.
      Nerelisiniz ve şimdi hangi ülkede oturuyorsunuz? = Откуда вы родом и в какой стране сейчас живёте?
      Bence bu dil zor değil, sadece çok yeni kelime var. = По-моему, этот язык не трудный, просто много новых слов.
      Bu kitap benim için değil, İtalyan komşum için. = Эта книга не для меня, а для моего соседа-итальянца.
      Neden yavaş konuşuyorsun? Çünkü o Türkçe bilmiyor. = Почему ты говоришь медленно? Потому что он не знает турецкого.` },
    c: { P: ['Соедините страну и народ', `
      Türkiye = Türk
      Rusya = Rus
      Almanya = Alman
      Fransa = Fransız
      İngiltere = İngiliz
      İtalya = İtalyan
      İspanya = İspanyol
      Belarus = Belaruslu`] },
    a: { S: `
      Siz {nerelisiniz|neredesiniz|nerelisin}? = Откуда вы родом?
      Ben {Minskliyim|Minsk'im|Minskteyim}. = Я из Минска. (родом)
      Murat {İstanbullu|İstanbul'dan|İstanbulda}. = Мурат стамбулец.
      Ben {Belarusluyum|Belaruslusun|Belarusum:Belaruslu}. = Я из Беларуси. (по гражданству)
      Eşim {Alman|Almanya|Almanca}. = Мой муж немец.
      Biz {Fransa'dan|Fransa'da|Fransız:Fransa} geliyoruz. = Мы приехали из Франции.
      Komşumuz {İtalyan|İtalya|İtalyanca}. = Наш сосед итальянец.
      Sen {Rus|Rusya|Rusça} musun? = Ты русский?
      Ankara Türkiye'nin {başkenti|ülkesi|şehirleri}. = Анкара столица Турции.
      Hangi {ülkede|ülkeden|ülke:ülke} oturuyorsunuz? = В какой стране вы живёте?` },
    f: { hint: 'После глухой согласной -ça/-çe: Türkçe, Rusça.', T: ['Народ → язык', `
      Türk => Türkçe = турецкий язык
      Rus => Rusça = русский язык
      Alman => Almanca = немецкий язык
      Fransız => Fransızca = французский язык
      İngiliz => İngilizce = английский язык
      İtalyan => İtalyanca = итальянский язык
      İspanyol => İspanyolca = испанский язык
      Çin => Çince = китайский язык`] },
    h: { T: ['Город → житель', `
      İstanbul => İstanbullu = стамбулец
      Ankara => Ankaralı = житель Анкары
      İzmir => İzmirli = житель Измира
      Minsk => Minskli = минчанин
      Paris => Parisli = парижанин
      köy => köylü = деревенский житель
      şehir => şehirli = горожанин`] },
    l: { S: `
      Biraz {Türkçe|Türk|Türkiye:Türk} konuşuyorum. = Я немного говорю по-турецки.
      İngilizce {biliyor|bilmek|biliyorum} musunuz? = Вы знаете английский?
      Rusça {anlıyor|anlamak|anlıyorum} musun? = Ты понимаешь по-русски?
      Ben Almanca {bilmiyorum|biliyorum|bilmiyorsun:bilmek}. = Я не знаю немецкого.
      Lütfen {yavaş|kolay|zor} konuşun. = Говорите, пожалуйста, медленно. // Yavaş konuşun lütfen.
      Türkçe çok zor {değil|yok|hiç}. = Турецкий не очень трудный.
      Bu kelime ne {demek|kelime|dil}? = Что значит это слово?
      Benim ana {dilim|dilin|dil:dil} Rusça. = Мой родной язык русский.
      {Anlamıyorum|Anlıyorum|Anlamıyorsun:anlamak}, tekrar eder misiniz? = Я не понимаю, повторите, пожалуйста.
      Elif Fransızca {öğreniyor|öğreniyorum|öğrenmek:öğrenmek}. = Элиф учит французский.` },
    z: { hint: 'İçin стоит после слова; с глаголом нужен инфинитив: çalışmak için.', S: `
      Türkçe {öğrenmek|öğreniyor|öğrenme:öğrenmek} için İstanbul'a gidiyorum. = Я еду в Стамбул, чтобы учить турецкий. // İstanbul'a Türkçe öğrenmek için gidiyorum.
      Bu hediye {senin|sen|sana} için. = Этот подарок для тебя.
      {Neden|Nerede|Nasıl} Türkçe öğreniyorsun? = Почему ты учишь турецкий? // Niçin Türkçe öğreniyorsun?
      {Çünkü|İçin|Ama} işim için lazım. = Потому что нужно для работы.
      Annem {için|ile|kadar} çiçek alıyorum. = Я покупаю цветы для мамы.
      Üniversitede {okumak|okuyor|oku:okumak} için sınav var. = Чтобы учиться в университете, нужен экзамен.
      Film izlemek {için|ile|sonra} İngilizce öğreniyorum. = Я учу английский, чтобы смотреть фильмы.
      Hava kötü, bu {yüzden|için|çünkü} evdeyiz. = Погода плохая, поэтому мы дома.` },
    r: { R: ['Выберите ответ', `
      Nerelisiniz? => Minskliyim. | Minsk'te. | Minsk'e.
      Hangi dilleri biliyorsunuz? => Rusça ve İngilizce. | Rusya ve İngiltere. | Rus ve İngiliz.
      Neden Türkçe öğreniyorsun? => Türkiye'de çalışmak için. | Türkiye'de çalışıyor. | Türkiye için var.
      Türkçe zor mu? => Biraz zor ama güzel. | Evet, zorum. | Türkçe değil.
      Bu kelime ne demek? => «Yavaş» demek. | Demek yok. | Kelime var.`] },
  },
  les: [
    { t: 'Откуда вы родом', note: 'h 5, a:tr 5, a:ear 3', s: [
      w(`ülke = Страна
        nereli = Откуда родом ; Nerelisiniz?
        Türkiye = Турция
        Rusya = Россия
        Belarus = Беларусь
        Almanya = Германия
        Fransa = Франция
        İngiltere = Англия
        İtalya = Италия
        İspanya = Испания
        Türk = Турок, турчанка
        Rus = Русский (о человеке)
        Alman = Немец, немка
        Fransız = Француз, француженка
        İngiliz = Англичанин, англичанка
        İtalyan = Итальянец, итальянка
        İspanyol = Испанец, испанка
        Belaruslu = Белорус, белоруска
        Çin = Китай
        başkent = Столица`),
      rule('Происхождение: -lı', `
        Аффикс *-lı/-li/-lu/-lü* с названием места образует имя жителя или уроженца: *İstanbullu, Ankaralı, Minskli*. Это словообразование, а не падеж, поэтому апостроф не ставится.
        > Nerelisiniz? = Откуда вы родом?
        > Minskliyim. = Я из Минска.
        *Nereli* состоит из *nere* «какое место» и того же *-li*, за ним идёт личный аффикс.
        # Народ и страна
        Названия многих народов самостоятельны: *Türk, Rus, Alman, Fransız*. Название страны при этом либо образовано от народа (*Rus → Rusya*), либо существует отдельно. Для остальных стран работает *-lı*: *Belaruslu, Amerikalı, Çinli*.
        Грамматического рода нет: *Alman* это и немец, и немка.
        # Родом и приехал
        *Minskliyim* говорит о происхождении, *Minsk'ten geliyorum* о том, откуда человек едет.
        ! Вопрос для своих
        ! *Nerelisin?* турки спрашивают друг у друга при первом же знакомстве и ждут в ответ не место жительства, а родной край семьи. Человек, выросший в Стамбуле, спокойно ответит *Trabzonluyum*, если оттуда родом его дед.`),
      d('Страны и жители', 14, 'c h a:gap'),
      d('Фразы', 14, 'a:fix,tr,ord'),
      cloze('Международный отель', 'Гид рассказывает о туристах в отеле. Выберите слово: страна, народ или форма с аффиксом.', `
        Otelde çok turist var. Hans {Alman|Almanya|Almanca}, Berlin'den {geliyor|gidiyor|geliyorum}. Marie {Fransız|Fransa|Fransızca} ama şimdi {İtalya'da|İtalyan|İtalya} oturuyor. Carlos {İspanyol|İspanya|İspanyolca}.
        Rehberimiz Murat {Ankaralı|Ankara'da|Ankara}, ama İstanbul'da çalışıyor. Ben {Belarusluyum|Belarus|Belaruslusun}. Siz {nerelisiniz|nereli|nerelisin}?`),
    ] },
    { t: 'На каких языках говорите', note: 'f 5, l:tr 5, l:ear 3', s: [
      w(`dil = Язык
        ana dil = Родной язык ; ana dilim
        Rusça = Русский язык
        İngilizce = Английский язык
        Almanca = Немецкий язык
        Fransızca = Французский язык
        bilmek = Знать
        anlamak = Понимать
        kelime = Слово
        kolay = Лёгкий, простой
        sadece = Только
        tabii = Конечно
        zor = Трудный
        yavaş = Медленный, медленно
        ne demek = Что значит ; Bu ne demek?
        tekrar = Снова, повтор
        tekrar eder misiniz = Повторите, пожалуйста`),
      rule('Названия языков: -ca', `
        Аффикс *-ca/-ce*, после глухой *-ça/-çe*, образует название языка от названия народа: *Alman → Almanca, Türk → Türkçe*. То же слово служит наречием: *Türkçe konuşmak* «говорить по-турецки».
        # Язык как дополнение
        При *bilmek, konuşmak, öğrenmek* название языка стоит без падежа.
        > Biraz Türkçe biliyorum. = Я немного знаю турецкий.
        > İngilizce öğreniyorum. = Я учу английский.
        # Аффикс -ca шире
        *-ca* восходит к значению «на манер, согласно»: *bence* «по-моему», *sence* «по-твоему», *yavaşça* «медленно, потихоньку».
        > Bence Türkçe kolay. = По-моему, турецкий лёгкий.
        # Просьбы собеседнику
        > Bu ne demek? = Что это значит?
        > Yavaş konuşun, lütfen. = Говорите медленнее, пожалуйста.
        > Tekrar eder misiniz? = Повторите, пожалуйста.
        *Demek* «сказать, значить» стоит в инфинитиве, как сказуемое без личного аффикса.`),
      d('Языки', 12, 'f l:gap,lem'),
      d('Говорю и понимаю', 14, 'l:tr,fix,ord'),
      sort('-ca, -ce, -ça, -çe', 'Какой вид аффикса даст название языка?', ['-ca', '-ce', '-ça', '-çe'], ['Alman, Fransız, İspanyol', 'İngiliz, Çin', 'Rus', 'Türk']),
      dlg('Диалог: в поезде', `
        Yolcu: Merhaba! Türkçe biliyor musunuz?
        —: Да, немного. Говорите, пожалуйста, медленно. = Evet, biraz. Lütfen yavaş konuşun // Evet, biraz. Yavaş konuşun lütfen // Evet, biraz biliyorum. Lütfen yavaş konuşun
        Yolcu: Tabii. Nerelisiniz?
        —: Я из Минска. Вы говорите по-русски? = Minskliyim. Rusça biliyor musunuz // Minskliyim. Rusça konuşuyor musunuz // Ben Minskliyim. Siz Rusça biliyor musunuz
        Yolcu: Hayır, maalesef. Sadece Türkçe ve Almanca.
        —: Что значит «sadece»? = «Sadece» ne demek // Sadece ne demek
        Yolcu: «Только» demek!`),
    ] },
    { t: 'Зачем и почему', note: 'z:tr 6, big:tr 3, big:ear 2', s: [
      w(`için = Для, ради, чтобы ; senin için, öğrenmek için
        niçin = Зачем, почему
        bu yüzden = Поэтому
        üniversite = Университет
        sınav = Экзамен
        yabancı = Иностранный, иностранец
        kurs = Курсы
        hava = Погода, воздух
        kötü = Плохой, плохо
        hepsi = Все (они)
        bence = По-моему`),
      rule('Причина и цель', `
        # Neden, niçin
        *Neden* это аблатив от *ne*, буквально «из чего»; *niçin* сложилось из *ne için* «для чего». В речи они почти взаимозаменяемы.
        # Çünkü и bu yüzden
        *Çünkü* «потому что» открывает предложение с причиной, *bu yüzden* «поэтому» предложение со следствием.
        > Evdeyim, çünkü hastayım. = Я дома, потому что болею.
        > Hastayım, bu yüzden evdeyim. = Я болею, поэтому я дома.
        # Послелог için
        *İçin* стоит после своего слова и указывает назначение или цель.
        | С чем | Форма | Пример
        | имя | основная | *annem için* для мамы
        | местоимение | родительный падеж | *benim için, senin için, onun için*
        | глагол | инфинитив | *öğrenmek için* чтобы учить
        Инфинитив с *için* возможен, когда деятель один: *Türkçe öğrenmek için geliyorum* «приеду, чтобы учить турецкий».`),
      d('Зачем', 14, 'z:gap,lem,fix,tr'),
      d('Вопросы и ответы', 12, 'r z:ord,tr'),
      d('Длинные фразы', 7, 'big:tr'),
      text('Чтение: на курсах', `
        Kursumuzda sekiz öğrenci var. Hepsi yabancı. Hans Alman, burada bir bankada çalışıyor. İşi için Türkçe lazım. Marie Fransız, eşi Türk. Eşinin ailesiyle konuşmak istiyor, bu yüzden Türkçe öğreniyor.
        Ben Belarusluyum. Türk müziğinden hoşlanıyorum. Bence Türkçe zor değil ama çok yeni kelime var. Öğretmenimiz İzmirli, yavaş konuşuyor. Yarın sınavımız var!`, `
        Hans neden Türkçe öğreniyor? => İşi için. | Eşi için. | Müzik için.
        Marie'nin eşi kim? => Bir Türk. | Bir Fransız. | Bir Alman.
        Öğretmen nereli? => İzmirli. | Ankaralı. | Belaruslu.
        Yarın ne var? => Sınav. | Konser. | Düğün.`),
      free('Мои языки', 'Откуда вы, какие языки знаете и насколько, зачем учите турецкий, что в нём трудно и что легко. 7–9 фраз.', 'Ben Belarusluyum, Minsk’te oturuyorum. Ana dilim Rusça. İngilizce biliyorum, biraz da Türkçe konuşuyorum. Türkiye’de gezmek ve insanlarla konuşmak için Türkçe öğreniyorum. Bence kelimeler zor ama dil çok güzel. Her gün müzik dinliyorum. Hep anlamıyorum, bu yüzden tekrar dinliyorum.'),
    ] },
  ],
  test: 'big:tr c f h a:fix,tr l:lem,fix,tr z:lem,fix,tr r',
});

/* ---------- 12. Винительный падеж ---------- */
put({
  id: 't12', t: 'Кого и что: винительный падеж', can: 'Скажете, что именно ищете, кого любите и ждёте, и поймёте простой рецепт.',
  hint: 'Определённое дополнение получает -(y)ı; неопределённое стоит без аффикса прямо перед глаголом.',
  banks: {
    big: { S: `
      Anahtarımı arıyorum, onu hep mutfakta unutuyorum. = Я ищу свой ключ, я всегда забываю его на кухне.
      Bu şarkıyı seviyorum ama kelimelerini anlamıyorum. = Я люблю эту песню, но не понимаю её слов.
      Seni çok özlüyorum, yarın bizi ziyaret etmek istiyor musun? = Я очень по тебе скучаю, хочешь завтра нас навестить?
      Annem beni bekliyor, ona yardım ediyorum, soğanı doğruyorum. = Мама меня ждёт, я ей помогаю, нарезаю лук.
      Hangi filmi izliyorsunuz? Yeni bir film izliyoruz. = Какой фильм вы смотрите? Мы смотрим новый фильм.
      Bu adamı tanımıyorum ama kardeşini tanıyorum. = Этого мужчину я не знаю, но знаю его брата.
      Pencereyi kapatalım, televizyonu açalım. = Давай закроем окно и включим телевизор.` },
    a: { S: `
      {Kapıyı|Kapı|Kapıya:kapı} açıyorum. = Я открываю дверь.
      Murat {anahtarı|anahtar|anahtara:anahtar} arıyor. = Мурат ищет ключ. (тот самый)
      {Kitabı|Kitap|Kitapı:kitap} okuyorum, çok güzel. = Я читаю эту книгу, она очень хорошая. // Bu kitabı okuyorum, çok güzel.
      Elif {pencereyi|pencere|pencereye:pencere} kapatıyor. = Элиф закрывает окно.
      Bu {şarkıyı|şarkı|şarkıya:şarkı} seviyorum. = Я люблю эту песню.
      {İstanbul'u|İstanbul|İstanbul'a:İstanbul} çok seviyoruz. = Мы очень любим Стамбул.
      Garson {hesabı|hesap|hesapı:hesap} getiriyor. = Официант приносит счёт.
      {Çocukları|Çocuklar|Çocuklara:çocuklar} okuldan alıyorum. = Я забираю детей из школы.
      Bu {adamı|adam|adama:adam} tanıyor musun? = Ты знаешь этого человека?
      {Gözlüğümü|Gözlüğüm|Gözlüğüme:gözlüğüm} arıyorum, nerede? = Ищу свои очки, где они?
      Ayşe {arabayı|araba|arabaya:araba} temizliyor. = Айше моет машину.` },
    f: { T: ['Поставьте в винительный падеж', `
      kapı => kapıyı = дверь
      ev => evi = дом
      kitap => kitabı = книгу
      süt => sütü = молоко
      telefon => telefonu = телефон
      köpek => köpeği = собаку
      gazete => gazeteyi = газету
      şarkı => şarkıyı = песню
      çocuk => çocuğu = ребёнка
      hesap => hesabı = счёт
      şehir => şehri = город`] },
    i: { hint: 'Конкретный предмет с аффиксом, «какой-нибудь» без аффикса или с bir.', S: `
      Bir {kitap|kitabı|kitaba} okuyorum. = Я читаю (какую-то) книгу. // Kitap okuyorum.
      Her sabah {kahve|kahveyi|kahveye} içiyorum. = Каждое утро я пью кофе.
      {Kahveyi|Kahve|Kahveye:kahve} içiyorum, çok sıcak! = Я пью этот кофе, он очень горячий!
      Yeni bir {ev|evi|eve} arıyoruz. = Мы ищем новую квартиру. (ещё не знаем какую) // Yeni bir daire arıyoruz.
      Bu {evi|ev|eve:ev} çok beğeniyorum. = Мне очень нравится этот дом.
      {Taksi|Taksiyi|Taksiye} bekliyor musunuz? = Вы ждёте такси? (любое)
      Hangi {filmi|film|filme:film} izliyorsunuz? = Какой фильм вы смотрите?
      Pazarda {domates|domatesi|domatese} alıyorum. = На рынке я покупаю помидоры.` },
    m: { T: ['Поставьте местоимение: кого?', `
      ben => beni = меня
      sen => seni = тебя
      o => onu = его, её
      biz => bizi = нас
      siz => sizi = вас
      onlar => onları = их
      kim => kimi = кого
      bu => bunu = это
      ne => neyi = что именно`] },
    p: { S: `
      {Seni|Sana|Sen:sen} seviyorum. = Я тебя люблю.
      {Beni|Bana|Ben:ben} bekliyor musun? = Ты меня ждёшь?
      {Kimi|Kime|Kim:kim} arıyorsunuz? = Кого вы ищете?
      {Onu|Ona|O:o} tanımıyorum. = Я его не знаю.
      Ailemi çok {özlüyorum|bekliyorum|tanıyorum:özlemek}. = Я очень скучаю по семье.
      Annem {bizi|bize|biz:biz} yemeğe davet ediyor. = Мама приглашает нас на обед.
      {Sizi|Size|Siz:siz} anlamıyorum. = Я вас не понимаю.
      Murat {arkadaşını|arkadaşı|arkadaşına:arkadaşı} arıyor. = Мурат звонит своему другу.
      {Bunu|Bu|Buna:bu} istiyorum. = Я хочу вот это.
      Elif {babasını|babası|babasına:babası} ziyaret ediyor. = Элиф навещает папу.
      Hep her şeyi {unutuyorsun|unutuyorum|hatırlıyorsun:unutmak}! = Ты всё время всё забываешь!` },
    u: { hint: 'Каждый глагол требует своего падежа: кого, что (-ı), кому (-a), от чего (-dan).', S: `
      {Seni|Sana|Senden} özlüyorum. = Я по тебе скучаю.
      {Sana|Seni|Senden} yardım ediyorum. = Я тебе помогаю.
      {Senden|Seni|Sana} korkmuyorum. = Я тебя не боюсь.
      {Köpeği|Köpeğe|Köpekten} seviyorum. = Я люблю эту собаку.
      {Köpeğe|Köpeği|Köpekten} bakıyorum. = Я смотрю на собаку.
      {Otobüsü|Otobüse|Otobüsten} bekliyoruz. = Мы ждём (наш) автобус.
      {Otobüse|Otobüsü|Otobüsten} biniyoruz. = Мы садимся в автобус.
      {Öğretmeni|Öğretmene|Öğretmenden} dinliyorlar. = Они слушают учителя.
      {Öğretmene|Öğretmeni|Öğretmende} soruyorlar. = Они спрашивают учителя.` },
    k: { P: ['Соедините продукт и действие', `
      soğanı = doğramak
      sebzeleri = yıkamak
      suyu = kaynatmak
      yumurtaları = kırmak
      tuzu = eklemek
      çorbayı = karıştırmak`] },
    r: { R: ['Выберите ответ', `
      Kimi bekliyorsun? => Ayşe'yi. | Ayşe'ye. | Ayşe.
      Ne arıyorsun? => Anahtarımı. | Anahtarıma. | Anahtarımda.
      Beni seviyor musun? => Evet, seni çok seviyorum. | Evet, sana seviyorum. | Evet, sen seviyorsun.
      Hangisini istiyorsunuz? => Kırmızıyı. | Kırmızıda. | Kırmızıya.
      Bu adamı tanıyor musunuz? => Hayır, onu tanımıyorum. | Hayır, o tanımıyorum. | Hayır, ona tanımıyorum.`] },
  },
  les: [
    { t: 'Книга или эта книга', note: 'f 6, a:tr 4, i:tr 3, a:ear 3', s: [
      w(`açmak = Открывать, включать
        kapatmak = Закрывать, выключать
        aramak = Искать; звонить (кому) ; anahtarı aramak, annemi aramak
        bulmak = Находить
        getirmek = Приносить
        sevmek = Любить
        beğenmek = Нравиться (о вещи, фильме)
        tanımak = Знать (человека)
        şarkı = Песня
        hesap = Счёт
        adam = Мужчина, человек
        sıcak = Горячий, жаркий`),
      rule('Определённое и неопределённое дополнение', `
        Винительный падеж *-(y)ı/-(y)i/-(y)u/-(y)ü* в турецком выражает определённость. Прямое дополнение получает аффикс, когда говорящий имеет в виду известный, конкретный предмет.
        | Дополнение | Пример | Что имеется в виду
        | без аффикса | *kitap okuyorum* | занят чтением
        | *bir* + имя | *bir kitap okuyorum* | какую-то книгу
        | с аффиксом | *kitabı okuyorum* | ту самую книгу
        # Всегда с аффиксом
        - имена собственные: *İstanbul'u seviyorum, Ali'yi bekliyorum*;
        - имена с *bu, şu, o* и с *hangi*: *bu evi, hangi filmi*;
        - имена с аффиксом принадлежности: *anahtarımı arıyorum*;
        - личные местоимения.
        # Форма
        После гласной вставляется *y*: *kapıyı, gazeteyi*. Перед гласной действуют озвончение и выпадение: *kitabı, köpeği, şehri*.
        # Место в предложении
        Неопределённое дополнение неотделимо от глагола и стоит прямо перед ним. Определённое подвижно: *kitabı evde okuyorum* «эту книгу я читаю дома», но *evde kitap okuyorum* «дома я читаю».`),
      d('Форма', 12, 'f a:gap,lem'),
      d('Какая-то или та самая', 14, 'i:fix,tr a:fix'),
      d('Фразы', 12, 'a:tr,ord'),
      sort('С аффиксом или без', 'Нужен ли дополнению винительный падеж?', ['с аффиксом', 'без аффикса'], ['bu kitap, İstanbul, benim telefonum, hangi film, Ayşe', 'bir kitap, yeni bir ev, iki kahve, bir şarkı']),
    ] },
    { t: 'Кого любите', note: 'm 5, p:tr 5, p:ear 3', s: [
      w(`özlemek = Скучать (по кому-то) ; seni özlüyorum
        davet etmek = Приглашать
        ziyaret etmek = Навещать, посещать
        unutmak = Забывать
        hatırlamak = Помнить, вспоминать
        herkes = Все, каждый
        her şey = Всё
        hangisi = Который из них`),
      rule('Местоимения и имена с принадлежностью', `
        # Местоимения
        | Кто | Кого | Кому
        | ben | *beni* | *bana*
        | sen | *seni* | *sana*
        | o | *onu* | *ona*
        | biz | *bizi* | *bize*
        | siz | *sizi* | *size*
        | onlar | *onları* | *onlara*
        | kim | *kimi* | *kime*
        | bu | *bunu* | *buna*
        # После аффикса принадлежности
        К форме первого и второго лица падеж добавляется прямо: *annem + i → annemi*. После третьего лица появляется *n*: *annesi + n + i → annesini* «его маму».
        > Annemi arıyorum. = Я звоню маме.
        > Murat annesini arıyor. = Мурат звонит своей маме.
        Русское «свой» отдельного слова не требует: принадлежность уже выражена аффиксом.
        # Управление, отличное от русского
        *Aramak* в значении «звонить» и *özlemek* «скучать» требуют винительного: *seni arıyorum* «я тебе звоню», *seni özlüyorum* «я по тебе скучаю».
        ! Seni seviyorum
        ! Турецкое «люблю» различает предмет и чувство тоньше, чем кажется: *sevmek* говорят и о человеке, и о еде, а о первом впечатлении от вещи или человека скажут *beğenmek*. Тем, кого любят, в семье говорят *canım*, «душа моя», и это обычное ежедневное обращение.`),
      d('Местоимения', 12, 'm p:gap,lem'),
      d('Фразы', 14, 'p:tr,fix,ord r'),
      cloze('Сообщение', 'Девушка пишет своему парню: мама зовёт его на ужин. Поставьте местоимения и имена в винительный падеж или выберите форму.', `
        Merhaba canım! {Seni:sen} çok özlüyorum. Neden {beni:ben} aramıyorsun? Annem {seni|sana|sende} yarın yemeğe davet ediyor. {Kardeşini|Kardeşine|Kardeşinde} de davet ediyor, {onu:o} tanımıyoruz!
        Bugün {gözlüğümü|gözlüğüm|gözlüğüme} arıyorum, nerede? Hep her {şeyi:şey} unutuyorum. {Doğum gününü|Doğum günün|Doğum gününe} unutmuyorum ama! Hediyen hazır.`),
    ] },
    { t: 'Глагол и падеж. Рецепт', note: 'u:tr 6, big:tr 3, big:ear 2', s: [
      w(`soğan = Лук
        biber = Перец
        sebze = Овощ
        tava = Сковорода
        yağ = Масло
        yıkamak = Мыть
        doğramak = Нарезать
        kırmak = Разбивать, ломать
        eklemek = Добавлять
        karıştırmak = Мешать, перемешивать
        kaynatmak = Кипятить
        koymak = Класть, ставить
        servis yapmak = Подавать на стол
        bazı = Некоторые`),
      rule('Падежное управление глаголов', `
        К этому моменту известны все шесть падежей турецкого имени.
        | Падеж | Вопрос | Аффикс | *ev*
        | основной | *ne? kim?* | – | *ev*
        | родительный | *kimin?* | *-(n)ın* | *evin*
        | дательный | *nereye? kime?* | *-(y)a* | *eve*
        | винительный | *neyi? kimi?* | *-(y)ı* | *evi*
        | местный | *nerede? kimde?* | *-da* | *evde*
        | исходный | *nereden? kimden?* | *-dan* | *evden*
        # Группы глаголов
        | Винительный | Дательный | Исходный
        | *sevmek, beklemek, aramak* | *bakmak, sormak, telefon etmek* | *korkmak, hoşlanmak*
        | *özlemek, dinlemek, anlamak* | *yardım etmek, başlamak, binmek* | *inmek, çıkmak*
        *Beklemek* и *dinlemek* требуют «кого, что»: *seni bekliyorum, müziği dinliyorum*.
        # Два дополнения
        При глаголах передачи предмет стоит в винительном, адресат в дательном: *kitabı Ali'ye veriyorum* «я отдаю книгу Али». Глаголы *koymak, eklemek* требуют датива места: *tuzu çorbaya ekliyorum* «добавляю соль в суп».`),
      d('Какой падеж?', 14, 'u:gap,fix,tr'),
      d('На кухне', 12, 'k u:tr,ord a:lem'),
      d('Длинные фразы', 7, 'big:tr'),
      tab('Шесть падежей', 'Впишите падежные формы.', ['Вопрос', 'kitap', 'araba'], [['чей', '?kitabın', '?arabanın'], ['кому, чему', '?kitaba', '?arabaya'], ['кого, что', '?kitabı', '?arabayı'], ['где', '?kitapta', '?arabada'], ['откуда', '?kitaptan', '?arabadan']]),
      text('Чтение: менемен', `
        Menemen bir Türk kahvaltısı. Yemek çok kolay. Önce soğanı ve biberi doğruyoruz. Tavaya yağ koyuyoruz, soğanı ve biberi ekliyoruz. Sonra domatesleri doğruyor ve tavaya koyuyoruz.
        Yumurtaları tavaya kırıyoruz, tuzu ekliyoruz ve karıştırıyoruz. Beş dakika bekliyoruz. Menemeni sıcak servis yapıyoruz. Ekmek ve çay da var. Bazı Türkler soğandan hoşlanmıyor, menemeni soğansız yapıyorlar.`, `
        Önce neyi doğruyoruz? => Soğanı ve biberi. | Yumurtaları. | Ekmeği.
        Yumurtaları nereye kırıyoruz? => Tavaya. | Bardağa. | Çorbaya.
        Kaç dakika bekliyoruz? => Beş. | On beş. | Elli.
        Bazı Türkler neyi sevmiyor? => Soğanı. | Biberi. | Yumurtayı.`),
      free('Мой рецепт', 'Опишите простое блюдо по шагам, 6–8 фраз. Следите за падежом: что режем, куда кладём, что добавляем.', 'Çorba yapıyorum. Önce sebzeleri yıkıyorum. Soğanı ve domatesi doğruyorum. Suyu kaynatıyorum. Sebzeleri suya koyuyorum. Sonra tuzu ekliyorum ve çorbayı karıştırıyorum. Çorbayı sıcak servis yapıyorum. Annem bu çorbayı çok seviyor.'),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr i:fix,tr m p:lem,fix,tr u:fix,tr k r',
});

/* ---------- 13. Часы и время ---------- */
put({
  id: 't13', t: 'Часы и время', can: 'Поймёте и назовёте время, договоритесь о встрече и разберётесь в расписании.',
  hint: 'Прошло: час в винительном + geçiyor. Осталось: час в дательном + var.',
  banks: {
    big: { S: `
      Toplantı ona çeyrek kala başlıyor, yarım saat önce buluşalım. = Совещание начинается без четверти десять, давай встретимся на полчаса раньше.
      Otobüs yediyi yirmi geçe kalkıyor, ona yetişmek için acele ediyoruz. = Автобус отправляется в двадцать минут восьмого, мы торопимся, чтобы на него успеть.
      Müze dokuzda açılıyor ve beş buçukta kapanıyor, geç kalmayalım. = Музей открывается в девять и закрывается в половине шестого, давай не опоздаем.
      Dersten sonra iki saat kitap okuyorum, sonra yemek yiyorum. = После урока я два часа читаю, потом ем.
      Film kaçta bitiyor? On bir buçukta, çünkü üç saat sürüyor. = Во сколько заканчивается фильм? В половине двенадцатого, потому что он идёт три часа.
      Saat kaç? Sekize beş var, hemen çıkalım! = Который час? Без пяти восемь, выходим немедленно!
      Sabah altıdan akşam dokuza kadar çalışıyor, bu yüzden hep yorgun. = Он работает с шести утра до девяти вечера, поэтому всегда уставший.` },
    a: { S: `
      Saat {kaç|ne|kim}? = Который час?
      Saat tam {sekiz|sekizi|sekize}. = Сейчас ровно восемь.
      Saat {beşi|beşe|beş} on geçiyor. = Десять минут шестого.
      Saat {beşe|beşi|beş} on var. = Без десяти пять.
      Saat {üçe|üçü|üçte} çeyrek var. = Без четверти три.
      Saat {dokuzu|dokuza|dokuzda} çeyrek geçiyor. = Четверть десятого.
      Saat iki {buçuk|yarım|çeyrek}. = Половина третьего.
      Saat {yarım|buçuk|çeyrek}. = Половина первого.
      Saat {dördü|dörde|dörtte} yirmi geçiyor. = Двадцать минут пятого.
      Saat {yediye|yediyi|yedide} beş var. = Без пяти семь.
      Saat altıya beş {var|geçiyor|yok}. = Без пяти шесть.
      Saat {onu|ona|onda} yirmi beş geçiyor. = Двадцать пять минут одиннадцатого.` },
    t: { hint: 'До половины час в винительном + geçiyor, после половины следующий час в дательном + var.', T: ['Запишите время словами', `
      7.00 => Saat yedi // Saat tam yedi
      7.30 => Saat yedi buçuk
      7.10 => Saat yediyi on geçiyor
      7.50 => Saat sekize on var
      3.15 => Saat üçü çeyrek geçiyor
      3.45 => Saat dörde çeyrek var
      12.30 => Saat yarım // Saat on iki buçuk
      1.20 => Saat biri yirmi geçiyor
      1.55 => Saat ikiye beş var
      9.05 => Saat dokuzu beş geçiyor
      10.40 => Saat on bire yirmi var`] },
    k: { hint: '«Во сколько»: целый час и половина в местном падеже; минуты с geçe и kala.', S: `
      Film saat {kaçta|kaç|kaçı} başlıyor? = Во сколько начинается фильм?
      Ders {dokuzda|dokuz|dokuza:dokuz} başlıyor. = Урок начинается в девять. // Ders saat dokuzda başlıyor.
      Müze altı {buçukta|buçuk|buçuğa:buçuk} kapanıyor. = Музей закрывается в половине седьмого. // Müze saat altı buçukta kapanıyor.
      Tren {beşi|beşe|beşte} on geçe kalkıyor. = Поезд отправляется в десять минут шестого. // Tren saat beşi on geçe kalkıyor.
      Uçak {üçe|üçü|üçte} çeyrek kala kalkıyor. = Самолёт вылетает без четверти три. // Uçak saat üçe çeyrek kala kalkıyor.
      Banka saat {kaçta|kaç|kaça} açılıyor? = Во сколько открывается банк?
      {Toplantı|Mola|Program} birde bitiyor. = Совещание заканчивается в час. // Toplantı saat birde bitiyor.
      Doktorla randevum {onda|on|onu:on}. = У меня приём у врача в десять. // Doktorla randevum saat onda.
      Yedide {buluşalım|buluşuyoruz|buluşmak:buluşmak} mı? = Встретимся в семь? // Saat yedide buluşalım mı?` },
    u: { S: `
      {Dokuzdan|Dokuzda|Dokuza:dokuz} altıya kadar çalışıyorum. = Я работаю с девяти до шести.
      Sabahtan {akşama|akşamda|akşamdan:akşam} kadar evdeyim. = Я дома с утра до вечера.
      Dersten {sonra|önce|kadar} kahve içelim. = Давай после урока выпьем кофе.
      {Yemekten|Yemekte|Yemeğe:yemek} önce ellerimizi yıkıyoruz. = Перед едой мы моем руки.
      Film iki saat {sürüyor|bitiyor|başlıyor:sürmek}. = Фильм идёт два часа.
      Yarım {saat|saatte|buçuk} bekliyorum. = Я жду полчаса.
      Acele {edelim|yapalım|alalım}, geç kalıyoruz! = Давай поторопимся, мы опаздываем!
      Otobüse {yetişmek|yetişiyor|geç:yetişmek} istiyorum. = Я хочу успеть на автобус.
      İşe hep geç {kalıyorsun|geliyorum|kalmak:kalmak}. = Ты всегда опаздываешь на работу.
      İki {dakika|saat|gün} bekleyelim. = Давайте подождём две минуты.` },
    p: { P: ['Соедините время и запись', `
      8.15 = sekizi çeyrek geçiyor
      7.45 = sekize çeyrek var
      8.30 = sekiz buçuk
      7.50 = sekize on var
      8.10 = sekizi on geçiyor
      12.30 = yarım`] },
    c: { T: ['Поставьте час в два падежа: «после …» и «до …»', `
      bir => biri, bire
      iki => ikiyi, ikiye
      üç => üçü, üçe
      dört => dördü, dörde
      altı => altıyı, altıya
      yedi => yediyi, yediye
      dokuz => dokuzu, dokuza
      on => onu, ona`] },
    r: { R: ['Выберите ответ', `
      Saat kaç? => Üçe beş var. | Üçte beş. | Üç saat.
      Saat kaçta buluşalım? => Yedi buçukta. | Yedi buçuk saat. | Yedi tane.
      Film kaç saat sürüyor? => İki buçuk saat. | İki buçukta. | İkiye kadar.
      Kaça kadar çalışıyorsun? => Altıya kadar. | Altıdan sonra. | Altı saat.
      Neden acele ediyorsun? => Çünkü geç kalıyorum. | Çünkü erken. | Saat kaçta?`] },
  },
  les: [
    { t: 'Который час', note: 't 6, a:tr 4, a:ear 3', s: [
      w(`dakika = Минута
        çeyrek = Четверть
        tam = Ровно, точно
        geçmek = Проходить (о времени), переходить ; beşi on geçiyor
        kala = Без (столько-то минут) ; beşe on kala
        geçe = В (столько-то минут) после ; beşi on geçe`),
      rule('Обозначение времени', `
        *Saat* значит и «часы», и «час». Вопрос «который час» звучит *saat kaç?* Ответ с целым часом и половиной строится просто: *saat sekiz, saat sekiz buçuk*. Половина отсчитывается от прошедшего часа: *sekiz buçuk* это половина девятого. Только 12.30 называется отдельно: *saat yarım*.
        # Минуты
        Для минут турецкий использует два глагольных оборота с разным управлением.
        | Время | Модель | Буквально
        | 5.10 | *saat beşi on geçiyor* | «десять проходит пять», винительный
        | 4.50 | *saat beşe on var* | «к пяти есть десять», дательный
        До половины часа ориентиром служит прошедший час, после половины наступающий.
        # Числа в падежах
        | Час | Винительный | Дательный
        | 1 | *biri* | *bire*
        | 2 | *ikiyi* | *ikiye*
        | 4 | *dördü* | *dörde*
        | 6 | *altıyı* | *altıya*
        | 9 | *dokuzu* | *dokuza*
        | 12 | *on ikiyi* | *on ikiye*
        В *dört* конечная t перед гласной озвончается. *Çeyrek* «четверть» заменяет пятнадцать минут: *üçe çeyrek var*.`),
      d('Часы и падежи', 12, 'c p a:gap'),
      d('Который час', 14, 't a:fix,tr'),
      tab('Два падежа', 'Впишите формы: «после …» и «до …».', ['Час', 'прошло после', 'осталось до'], [['üç', '?üçü', '?üçe'], ['beş', '?beşi', '?beşe'], ['yedi', '?yediyi', '?yediye'], ['sekiz', '?sekizi', '?sekize'], ['on bir', '?on biri', '?on bire']]),
    ] },
    { t: 'Во сколько', note: 'k:tr 6, k:ear 3', s: [
      w(`kaçta = Во сколько ; saat kaçta?
        bitmek = Заканчиваться
        açılmak = Открываться
        kapanmak = Закрываться
        buluşmak = Встречаться
        toplantı = Совещание, собрание
        randevu = Встреча, запись на приём
        program = Расписание, программа
        mola = Перерыв
        o zaman = Тогда, в таком случае`),
      rule('Время события', `
        На вопрос *saat kaçta?* «во сколько» целый час и половина отвечают местным падежом: *beşte, sekiz buçukta*.
        > Ders dokuzda başlıyor. = Урок начинается в девять.
        С минутами вместо *geçiyor* и *var* употребляют неизменяемые деепричастные формы *geçe* и *kala*; падеж часа остаётся прежним.
        | Который час | Во сколько
        | *beşi on geçiyor* | *beşi on geçe*
        | *beşe on var* | *beşe on kala*
        | *beş buçuk* | *beş buçukta*
        # Открывать и открываться
        Пары *açmak / açılmak, kapatmak / kapanmak* различают действие с предметом и событие без деятеля: *kapıyı açıyorum* «я открываю дверь», *müze açılıyor* «музей открывается». Аффиксы *-ıl-* и *-n-* образуют страдательный и возвратный залог.
        *Buluşmak* содержит аффикс взаимности *-ış-*: *bulmak* «находить», *buluşmak* «встречаться друг с другом».`),
      d('Во сколько', 14, 'k:gap,lem,fix'),
      d('Договариваемся', 12, 'k:tr,ord'),
      dlg('Диалог: договариваемся о встрече', `
        Elif: Yarın sinemaya gidelim mi?
        —: Давай! Во сколько начинается фильм? = Olur! Film kaçta başlıyor // Olur! Film saat kaçta başlıyor // Gidelim! Film saat kaçta başlıyor // Tamam! Film saat kaçta başlıyor
        Elif: Sekize çeyrek kala. Bir saat önce buluşalım mı?
        —: К сожалению, я работаю до половины седьмого. = Maalesef altı buçuğa kadar çalışıyorum // Maalesef saat altı buçuğa kadar çalışıyorum
        Elif: O zaman yedide buluşalım. Tamam mı?
        —: Хорошо, встретимся в семь на остановке. = Tamam, yedide durakta buluşalım // Tamam, saat yedide durakta buluşalım`),
    ] },
    { t: 'С девяти до шести', note: 'u:tr 6, big:tr 3, big:ear 2', s: [
      w(`sürmek = Длиться, продолжаться ; iki saat sürüyor
        geç kalmak = Опаздывать ; işe geç kalmak
        acele etmek = Торопиться
        yetişmek = Успевать ; trene yetişmek
        öğle = Полдень ; öğle yemeği, обед
        el = Рука (кисть)
        hemen = Сразу, немедленно
        tur = Экскурсия, тур
        yaklaşık = Приблизительно`),
      rule('Промежуток, «до» и «после»', `
        # От и до
        Начало отмечает исходный падеж, конец дательный с *kadar*: *dokuzdan altıya kadar* «с девяти до шести», *sabahtan akşama kadar* «с утра до вечера».
        # Önce и sonra
        Как послелоги *önce* «до, перед» и *sonra* «после» требуют исходного падежа.
        > dersten önce = перед уроком
        > yemekten sonra = после еды
        После обозначения срока, без падежа, *önce* значит «тому назад», *sonra* «через»: *iki saat önce* «два часа назад», *iki saat sonra* «через два часа».
        # Продолжительность
        Длительность стоит без аффикса: *iki saat bekliyorum* «жду два часа». Не путайте с моментом: *ikide* «в два часа».
        > Film ne kadar sürüyor? = Сколько идёт фильм?
        > Yaklaşık iki saat sürüyor. = Около двух часов.
        ! Время по-турецки
        ! На вопрос «когда» турок может ответить *akşamüstü*, «под вечер», и это нормальная договорённость между друзьями. На деловую встречу приходят вовремя, а вот в гости к точному часу не торопятся: десять-пятнадцать минут запаса дают хозяевам закончить приготовления.`),
      d('До, после, сколько', 14, 'u:gap,lem,fix,tr'),
      d('Фразы', 12, 'u:tr,ord r k:tr'),
      d('Длинные фразы', 7, 'big:tr'),
      cloze('День Мурата', 'Обычный рабочий день Мурата, от подъёма до сна. Поставьте часы в нужный падеж или выберите слово.', `
        Murat {yedide:yedi} kalkıyor ve evde kahvaltı ediyor. Kahvaltıdan {sonra|önce|kadar} evden çıkıyor. {Dokuzdan:dokuz} on ikiye {kadar|sonra|önce} ofiste çalışıyor. Öğle yemeği {on ikide:on iki} başlıyor ve bir {saat|saatte|buçuk} sürüyor.
        İkide toplantı var, saat üç {buçukta:buçuk} bitiyor. Altıda işten çıkıyor ve arkadaşlarıyla {buluşuyor:buluşmak}. Otobüse {yetişmek:yetişmek} için acele ediyor. Gece {on birde:on bir} yatıyor.`),
      text('Чтение: программа экскурсии', `
        Turumuz sabah dokuzda başlıyor. Saat dokuza çeyrek kala otelde buluşuyoruz. Önce müzeye gidiyoruz. Müze dokuz buçukta açılıyor. Müzede iki saat kalıyoruz, sonra yarım saat mola var.
        Öğle yemeği saat birde. Yemekten sonra gemiye biniyoruz. Gemi üçü on geçe kalkıyor, lütfen geç kalmayalım! Gemi turu bir buçuk saat sürüyor. Saat beşte otele dönüyoruz.`, `
        Saat kaçta buluşuyorlar? => Dokuza çeyrek kala. | Dokuzda. | Dokuz buçukta.
        Müzede kaç saat kalıyorlar? => İki saat. | Yarım saat. | Bir buçuk saat.
        Gemi kaçta kalkıyor? => Üçü on geçe. | Üçe on kala. | Beşte.
        Yemekten sonra ne yapıyorlar? => Gemiye biniyorlar. | Müzeye gidiyorlar. | Otele dönüyorlar.`),
    ] },
  ],
  test: 'big:tr t a:fix,tr k:lem,fix,tr u:lem,fix,tr c p r',
});

/* ---------- 14. Дни, месяцы, планы ---------- */
put({
  id: 't14', t: 'Дни, месяцы, планы', can: 'Назовёте день и дату и расскажете о планах в будущем времени.',
  hint: 'Будущее: -(y)acak/-(y)ecek; перед гласной личного аффикса k переходит в ğ.',
  banks: {
    big: { S: `
      Cuma akşamı arkadaşlarımla buluşacağım, hafta sonu evde kalacağım. = В пятницу вечером я встречусь с друзьями, а в выходные останусь дома.
      Yazın denize gitmeyeceğiz, çünkü yeni eve taşınacağız. = Летом мы не поедем на море, потому что переедем в новый дом.
      Doğum günün hangi ayda ve onu nerede kutlayacaksın? = В каком месяце у тебя день рождения и где ты будешь его праздновать?
      On beş Eylül'de dersler başlayacak, her salı Türkçe öğreneceğiz. = Пятнадцатого сентября начнутся занятия, каждый вторник мы будем учить турецкий.
      Gelecek hafta hava kötü olacak, bu yüzden müzeye gideceğiz. = На следующей неделе погода будет плохая, поэтому мы пойдём в музей.
      Kardeşim ilkbaharda evlenecek, düğüne gelecek misin? = Мой брат весной женится, ты придёшь на свадьбу?
      Yarın seni aramayacağım, çünkü bütün gün toplantım var. = Завтра я не буду тебе звонить, потому что у меня весь день совещание.` },
    g: { P: ['Соедините день и перевод', `
      pazartesi = понедельник
      salı = вторник
      çarşamba = среда
      perşembe = четверг
      cuma = пятница
      cumartesi = суббота
      pazar = воскресенье`] },
    o: { T: ['Какой день следующий?', `
      pazartesi => salı
      salı => çarşamba
      çarşamba => perşembe
      perşembe => cuma
      cuma => cumartesi
      cumartesi => pazar
      pazar => pazartesi`] },
    a: { S: `
      Bugün {günlerden|günler|günde} ne? = Какой сегодня день недели? // Bugün hangi gün?
      Cuma {günü|gün|günde} müzeye gidiyoruz. = В пятницу мы идём в музей.
      {Pazartesileri|Pazartesi günü|Pazartesiden} spor yapıyorum. = По понедельникам я занимаюсь спортом. // Her pazartesi spor yapıyorum.
      Hafta {içi|sonu|içinde} çalışıyorum. = В будни я работаю.
      Bu {hafta|haftada|hafta sonu} çok meşgulüm. = На этой неделе я очень занят.
      Gelecek {hafta|haftada|gün} İzmir'e gidiyorum. = На следующей неделе я еду в Измир. // Haftaya İzmir'e gidiyorum.
      Yarın boş {musun|mısın|musunuz}? = Ты завтра свободен?
      {Salıdan|Salıda|Salıya:salı} perşembeye kadar Ankara'dayım. = Со вторника до четверга я в Анкаре.
      Her {cumartesi|cumartesileri|cumartesinde} pazara gidiyoruz. = Каждую субботу мы ходим на рынок. // Cumartesileri pazara gidiyoruz.` },
    m: { P: ['Соедините месяц и перевод', `
      ocak = январь
      şubat = февраль
      mart = март
      nisan = апрель
      mayıs = май
      haziran = июнь
      temmuz = июль
      ağustos = август
      eylül = сентябрь
      ekim = октябрь
      kasım = ноябрь
      aralık = декабрь`] },
    s: { P: ['Соедините месяц и время года', `
      ocak = kış
      nisan = ilkbahar
      temmuz = yaz
      ekim = sonbahar`] },
    e: { hint: 'Месяц, год и дата в местном падеже: mayısta, 2027’de. Времена года: yazın, kışın, ilkbaharda, sonbaharda.', S: `
      Doğum günüm {ağustosta|ağustos|ağustosda:ağustos}. = У меня день рождения в августе.
      {Yazın|Yazda|Yaz:yaz} denize gidiyoruz. = Летом мы ездим на море.
      {Kışın|Kışta|Kış:kış} burada çok kar var. = Зимой здесь много снега.
      Okul {eylülde|eylül|eylüle:eylül} başlıyor. = Школа начинается в сентябре.
      Bugün ayın {kaçı|kaç|kaçta}? = Какое сегодня число?
      Bugün on beş {Mart|Mart'ta|Mart'ın}. = Сегодня пятнадцатое марта.
      Uçak yedi {Haziran'da|Haziran|Haziran'a:Haziran} kalkıyor. = Самолёт вылетает седьмого июня.
      {İlkbaharda|İlkbahar|İlkbahara:ilkbahar} çiçekler açıyor. = Весной распускаются цветы.
      {Bayramda|Bayram|Bayramı:bayram} ailemizi ziyaret ediyoruz. = В праздник мы навещаем родных.
      Aralıktan {marta|martta|marttan:mart} kadar kış. = С декабря по март зима.` },
    f: { hint: 'Основа + -(y)acak + личный аффикс: alacağım, gideceğim.', T: ['Поставьте в будущее время, форма «я»', `
      almak => alacağım = куплю, возьму
      gelmek => geleceğim = приду
      gitmek => gideceğim = поеду
      çalışmak => çalışacağım = буду работать
      görmek => göreceğim = увижу
      başlamak => başlayacağım = начну
      beklemek => bekleyeceğim = подожду
      yemek => yiyeceğim = съем
      yapmak => yapacağım = сделаю
      kalmak => kalacağım = останусь`] },
    b: { S: `
      Yarın müzeye {gideceğim|gidecek|gidecem:gitmek}. = Завтра я пойду в музей.
      Yazın {seyahat|telefon|yardım} edeceğiz. = Летом мы будем путешествовать.
      Elif gelecek ay {evlenecek|evleniyorum|evleneceğim:evlenmek}. = Элиф в следующем месяце выйдет замуж.
      Ne {yapacaksın|yapacak|yapacağım:yapmak}? = Что ты будешь делать?
      Biz otelde {kalmayacağız|kalacağız|kalmayacak:kalmak}. = Мы не будем жить в отеле.
      Murat bize yardım {edecek|etecek|edeceğiz:etmek}. = Мурат нам поможет.
      Hava güzel {olacak|var|olacağım:olmak}. = Погода будет хорошая.
      Yarın toplantı {olmayacak|yok olacak|olacak:olmak}. = Завтра совещания не будет.
      Yarın gelecek {misiniz|mısınız|misin}? = Вы завтра придёте?
      Yeni eve ne zaman {taşınacaksınız|taşınacak|taşınacağız:taşınmak}? = Когда вы переедете в новый дом?
      Sana her şeyi {anlatacağım|anlatacaksın|anlatmayacağım:anlatmak}. = Я тебе всё расскажу.` },
    x: { T: ['Скажите то же о будущем', `
      Çalışıyorum. => Çalışacağım. = Я буду работать.
      Gidiyoruz. => Gideceğiz. = Мы поедем.
      Geliyor musun? => Gelecek misin? = Ты придёшь?
      Yemiyor. => Yemeyecek. = Он не будет есть.
      Bekliyorlar. => Bekleyecekler. // Bekleyecek. = Они будут ждать.
      Uyumuyorum. => Uyumayacağım. = Я не буду спать.
      Ne yapıyorsunuz? => Ne yapacaksınız? = Что вы будете делать?`] },
    r: { R: ['Выберите ответ', `
      Bugün günlerden ne? => Çarşamba. | Çarşambada. | Ayın üçü.
      Bugün ayın kaçı? => Ayın on ikisi. | On iki gün. | Salı.
      Doğum günün ne zaman? => Dört Nisan'da. | Dört nisan var. | Nisana kadar.
      Hafta sonu ne yapacaksın? => Evde dinleneceğim. | Evde dinlenmek. | Evde dinleniyor.
      Yarın gelecek misin? => Evet, geleceğim. | Evet, gelecek. | Evet, geleceksin.`] },
  },
  les: [
    { t: 'Дни недели', note: 'a:tr 6, o 3, a:ear 3', s: [
      w(`pazartesi = Понедельник
        salı = Вторник
        çarşamba = Среда
        perşembe = Четверг
        cuma = Пятница
        cumartesi = Суббота
        pazar = Воскресенье
        hafta = Неделя
        hafta içi = Будни, в будни
        gelecek hafta = На следующей неделе ; gelecek, будущий
        boş = Свободный, пустой
        ne zaman = Когда
        plan = План`),
      rule('Дни недели как обстоятельство', `
        «В пятницу» по-турецки передаётся без падежа: *cuma günü* «в день пятницы» или просто *cuma*. Это одноаффиксный изафет, как *doğum günü*.
        | Значение | Форма
        | в пятницу | *cuma günü*
        | в пятницу вечером | *cuma akşamı*
        | по пятницам | *cumaları, her cuma*
        | с пятницы до вторника | *cumadan salıya kadar*
        | на этой неделе | *bu hafta*
        | на следующей неделе | *gelecek hafta, haftaya*
        | в выходные, в будни | *hafta sonu, hafta içi*
        Местный падеж с днями и неделями в этом значении не употребляется.
        > Bugün günlerden ne? = Какой сегодня день недели?
        Со строчной буквы дни пишутся, если не входят в конкретную дату.
        ! Откуда названия
        ! Половина названий пришла из персидского, где дни считали от субботы: *çarşamba* «четвёртый», *perşembe* «пятый». *Pazar* тоже персидское слово, это и воскресенье, и рынок, а *pazartesi* буквально «после воскресенья», *cumartesi* «после пятницы».`),
      d('Дни', 12, 'g o a:gap'),
      d('Планы на неделю', 14, 'a:tr,fix,ord'),
      cloze('Неделя Элиф', 'Неделя Элиф: работа, спорт, концерт и поездка к морю. Выберите слово.', `
        Bugün {günlerden|günde|günler} pazartesi. Elif pazartesiden cumaya kadar, yani hafta {içi|sonu|günü} çalışıyor. Salı {günü|gün|günde} toplantı var. {Çarşambaları|Çarşambaya|Çarşambadan} spor yapıyor. Perşembe {akşamı|akşamda|akşama} konsere gidiyor.
        Cuma akşamı İzmir'e gidiyor ve {pazara|pazarda|pazardan} kadar orada kalıyor, çünkü {hafta sonu|hafta içi|haftada} boş. {Gelecek|Geç|Geçe} hafta tatili başlıyor!`),
    ] },
    { t: 'Месяцы и даты', note: 'e:tr 6, e:ear 3', s: [
      w(`ay = Месяц
        yıl = Год
        ocak = Январь
        şubat = Февраль
        mart = Март
        nisan = Апрель
        mayıs = Май
        haziran = Июнь
        temmuz = Июль
        ağustos = Август
        eylül = Сентябрь
        ekim = Октябрь
        kasım = Ноябрь
        aralık = Декабрь
        ilkbahar = Весна
        yaz = Лето ; yazın, летом
        sonbahar = Осень
        kış = Зима ; kışın, зимой
        kar = Снег
        mevsim = Время года
        bayram = Праздник
        tarih = Дата; история`),
      rule('Месяц, дата, год', `
        # Когда
        Месяц, год и дата стоят в местном падеже: *mayısta, 2027'de, 5 Mayıs'ta*. Число в дате читается как обычное, не порядковое: *beş Mayıs*.
        > Bugün ayın kaçı? = Какое сегодня число?
        > Ayın on ikisi. = Двенадцатое.
        > Beş Mayıs'ta geliyorum. = Я приеду пятого мая.
        В полной дате название месяца пишется с прописной буквы и с апострофом перед падежом, само по себе со строчной: *mayısta*.
        # Времена года
        *Yaz* и *kış* сохранили древний творительный падеж на *-ın*: *yazın* «летом», *kışın* «зимой». *İlkbahar* и *sonbahar* употребляются с местным: *ilkbaharda, sonbaharda*.
        # Год
        Год читается как единое число: 2027 это *iki bin yirmi yedi*.
        ! Праздники, которые сдвигаются
        ! Два главных религиозных праздника, *Ramazan Bayramı* и *Kurban Bayramı*, живут по лунному календарю и каждый год наступают примерно на одиннадцать дней раньше. В первый день младшие целуют руку старшим и прикладывают её ко лбу, а детям дают конфеты и деньги.`),
      d('Месяцы и сезоны', 12, 'm s e:gap'),
      d('Когда', 14, 'e:lem,fix,tr,ord'),
      sort('Когда это?', 'К какому времени года относится месяц?', ['kış', 'ilkbahar', 'yaz', 'sonbahar'], ['aralık, ocak, şubat', 'mart, nisan, mayıs', 'haziran, temmuz, ağustos', 'eylül, ekim, kasım']),
    ] },
    { t: 'Будущее время', note: 'f 5, x 4, b:tr 4, big:tr 3, big:ear 2', s: [
      w(`olmak = Быть, становиться
        evlenmek = Жениться, выходить замуж
        taşınmak = Переезжать
        kutlamak = Праздновать, поздравлять
        rezervasyon yapmak = Бронировать
        bavul = Чемодан
        hazırlamak = Готовить, собирать ; bavul hazırlamak
        umarım = Надеюсь
        mutlaka = Обязательно`),
      rule('Будущее время на -(y)acak', `
        | Лицо | *almak* | *gitmek*
        | ben | *alacağım* | *gideceğim*
        | sen | *alacaksın* | *gideceksin*
        | o | *alacak* | *gidecek*
        | biz | *alacağız* | *gideceğiz*
        | siz | *alacaksınız* | *gideceksiniz*
        | onlar | *alacak(lar)* | *gidecek(ler)*
        # Чередования
        Аффикс двухвариантный, *-acak* или *-ecek*. Перед гласным личным аффиксом *k* переходит в *ğ*. После гласной основы вставляется *y*: *bekleyeceğim*. У *yemek* основа меняется: *yiyeceğim*.
        # Отрицание и вопрос
        > Gelmeyeceğim. = Я не приду.
        > Gelecek misin? = Ты придёшь?
        # Будущее или настоящее
        Настоящее *yarın gidiyorum* говорит о решённом и близком, *gideceğim* о намерении, прогнозе или обещании.
        # Olmak
        У связки «быть» в настоящем нет глагола, а в будущем нужен *olmak*: *hava güzel* «погода хорошая», *hava güzel olacak* «погода будет хорошая»; *toplantı var* → *toplantı olacak*.
        Само *gelecek* значит «будущий» и «будущее»: *gelecek yıl* «в будущем году».`),
      d('Формы', 12, 'f b:gap,lem'),
      d('Фразы', 14, 'x b:fix,tr,ord'),
      d('Длинные фразы', 7, 'big:tr'),
      tab('Спряжение', 'Впишите формы.', ['Кто', 'yapmak', 'gelmek (не)'], [['ben', '?yapacağım', '?gelmeyeceğim'], ['sen', '?yapacaksın', '?gelmeyeceksin'], ['o', '?yapacak', '?gelmeyecek'], ['biz', '?yapacağız', '?gelmeyeceğiz'], ['siz', '?yapacaksınız', '?gelmeyeceksiniz']]),
      text('Чтение: планы на лето', `
        Bu yaz çok plan var. Haziranda Ayşe ve Ali evlenecek. Düğün on dört Haziran'da İzmir'de olacak. Ben de gideceğim, otelde iki gün kalacağım. Temmuzda çalışacağım, tatil yok.
        Ağustosta ailemle denize gideceğiz. Annem otelde kalmak istemiyor, bu yüzden bir ev bulacağız. Orada her gün yüzeceğim ve kitap okuyacağım. Eylülde yeni bir eve taşınacağım. Umarım her şey güzel olacak!`, `
        Düğün ne zaman? => On dört Haziran'da. | Dört Temmuz'da. | Ağustosta.
        Temmuzda ne yapacak? => Çalışacak. | Evlenecek. | Yüzecek.
        Ağustosta nerede kalacaklar? => Bir evde. | Otelde. | İzmir'de.
        Eylülde ne olacak? => Yeni eve taşınacak. | Tatile gidecek. | Düğün olacak.`),
      free('Мои планы', 'Что вы будете делать на этой неделе, в выходные и летом? 7–9 фраз, не меньше пяти в будущем времени.', 'Bu hafta çok çalışacağım. Cuma akşamı arkadaşlarımla buluşacağım, birlikte yemek yiyeceğiz. Hafta sonu evde dinleneceğim ve Türkçe öğreneceğim. Pazar günü annemi ziyaret edeceğim. Yazın Türkiye’ye gideceğim. İstanbul’da bir hafta kalacağım, müze gezeceğim. Umarım hava güzel olacak.'),
    ] },
  ],
  test: 'big:tr o a:fix,tr m e:lem,fix,tr f b:lem,fix,tr x r',
});
})();
