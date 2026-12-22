'use strict';
/* Турецкий, темы 15–18. Формат записи описан в kurs-hi2.js; турецкое внутри русского текста выделено *звёздочками*. */
if (window.KURS) (() => {
const K = window.KURS, { theme, rule, w, tab, cloze, sort, text, dlg, free, d } = K._.E;
const put = o => { K.ROUTE[+o.id.slice(1) - 1] = theme(o); };

/* ---------- 15. Прошедшее время ---------- */
put({
  id: 't15', t: 'Что было вчера: прошедшее время', can: 'Расскажете, что делали вчера, как прошёл отпуск и какой была погода.',
  hint: 'Основа + -dı + личный аффикс: -m, -n, –, -k, -nız, -lar.',
  banks: {
    big: { S: `
      Dün çok yorgundum, bu yüzden erken yattım. = Вчера я очень устал, поэтому рано лёг.
      Tatilde her gün yağmur yağdı ama otelimiz harikaydı. = В отпуске каждый день шёл дождь, но наш отель был чудесный.
      Seni iki saat önce aradım, neden telefonu açmadın? = Я звонил тебе два часа назад, почему ты не взял трубку?
      Geçen yıl İzmir'e gittik, orada arkadaşlarımızın evinde kaldık. = В прошлом году мы ездили в Измир и жили там в доме наших друзей.
      Film sıkıcıydı, erken çıktık ve kahve içtik. = Фильм был скучный, мы рано вышли и выпили кофе.
      Param yoktu ama çok mutluydum. = У меня не было денег, но я был очень счастлив.
      Kitabını okudum, çok beğendim ve kardeşime verdim. = Я прочитал твою книгу, она мне очень понравилась, и я отдал её брату.` },
    f: { hint: 'Согласная t после глухой, гласная из четырёх: çalıştım, geldim, okudum, gördüm.', T: ['Поставьте в прошедшее время, форма «я»', `
      gelmek => geldim = пришёл
      almak => aldım = взял, купил
      okumak => okudum = прочитал
      görmek => gördüm = увидел
      gitmek => gittim = поехал
      çalışmak => çalıştım = работал
      içmek => içtim = выпил
      yapmak => yaptım = сделал
      yemek => yedim = поел
      konuşmak => konuştum = поговорил
      beklemek => bekledim = подождал
      uyumak => uyudum = поспал`] },
    a: { S: `
      Dün sinemaya {gittik|gitdik|gittim:gitmek}. = Вчера мы ходили в кино.
      Elif yeni bir araba {aldı|aldım|alacak:almak}. = Элиф купила новую машину.
      Bu kitabı {okudun|okudum|okuyorsun:okumak} mu? = Ты читал эту книгу?
      Sabah kahvaltı {ettim|etdim|etti:etmek}. = Утром я позавтракал. // Sabah kahvaltı yaptım.
      Geçen hafta Ankara'dan {döndük|döndüm|dönduk:dönmek}. = На прошлой неделе мы вернулись из Анкары.
      Ne {yaptınız|yaptın|yaptık:yapmak}? = Что вы делали?
      Ben Minsk'te {doğdum|doğdu|doğtum:doğmak}. = Я родился в Минске.
      Murat bana çiçek {verdi|verdim|verdı:vermek}. = Мурат подарил мне цветы.
      Çocuk bardağı {kırdı|kırdım|kırıyor:kırmak}. = Ребёнок разбил стакан.
      İki yıl {önce|sonra|kadar} evlendik. = Мы поженились два года назад.
      Dersten sonra eve {geldiler|geldik|gelecekler:gelmek}. = После урока они пришли домой.` },
    p: { T: ['Перенесите во вчерашний день', `
      Çay içiyorum. => Çay içtim. = Я выпил чаю.
      Eve gidiyoruz. => Eve gittik. = Мы поехали домой.
      Film izliyorsun. => Film izledin. = Ты посмотрел фильм.
      Ayşe geliyor. => Ayşe geldi. = Айше пришла.
      Ne yapıyorsunuz? => Ne yaptınız? = Что вы делали?
      Çalışıyorlar. => Çalıştılar. = Они работали.
      Seni bekliyorum. => Seni bekledim. = Я тебя ждал.`] },
    n: { hint: 'Отрицание -ma/-me перед -dı: gelmedim. Вопрос: частица после личного аффикса.', S: `
      Dün işe {gitmedim|gittim|gitmedi:gitmek}. = Вчера я не ходил на работу.
      Hiçbir şey {anlamadık|anladık|anlamadım:anlamak}. = Мы ничего не поняли.
      Elif seni {aramadı|aradı|aramadım:aramak} mı? = Элиф тебе не звонила?
      Yemek yedin {mi|mı|misin}? = Ты поел?
      İyi uyudunuz {mu|mı|musunuz}? = Вы хорошо спали?
      Hiç Türkiye'ye {gittin|gitti|gidiyor:gitmek} mi? = Ты когда-нибудь был в Турции?
      Tatilde yağmur {yağmadı|yağdı|yağıyor:yağmak}. = В отпуске дождя не было.
      Anahtarını {buldun|bulduk|bul:bulmak} mu? = Ты нашёл свой ключ?
      Bu filmi {beğenmedim|beğendim|beğenmedik:beğenmek}. = Мне не понравился этот фильм.` },
    x: { T: ['Ответьте «нет» полной формой', `
      Geldin mi? => Hayır, gelmedim. = Нет, я не пришёл.
      Yemek yediniz mi? => Hayır, yemedim. // Hayır, yemedik. // Hayır, yemek yemedim. // Hayır, yemek yemedik. = Нет, мы не ели.
      Murat aradı mı? => Hayır, aramadı. // Hayır, Murat aramadı. = Нет, он не звонил.
      Filmi izledin mi? => Hayır, izlemedim. // Hayır, filmi izlemedim. = Нет, я его не смотрел.
      Yağmur yağdı mı? => Hayır, yağmadı. // Hayır, yağmur yağmadı. = Нет, дождя не было.
      Uyudun mu? => Hayır, uyumadım. = Нет, я не спал.`] },
    i: { hint: 'Именное прошедшее: -(y)dı + личный аффикс; var → vardı, yok → yoktu, değil → değildi.', S: `
      Dün {evdeydim|evdeyim|evdeydi:evdeyim}. = Вчера я был дома.
      Film çok {güzeldi|güzel|güzeldim:güzel}. = Фильм был очень хороший.
      Biz çok {yorgunduk|yorgunuz|yorgundum:yorgunuz}. = Мы очень устали. (были уставшими)
      Hava {soğuktu|soğuk|soğukdu:soğuk}. = Погода была холодная.
      Otelde klima {yoktu|yok|vardı:yok}. = В отеле не было кондиционера.
      Plajda çok insan {vardı|var|yoktu:var}. = На пляже было много людей.
      Geçen hafta {hastaydım|hastayım|hastaydın:hastayım}. = На прошлой неделе я болел.
      Tatil {nasıldı|nasıl|neydi:nasıl}? = Как прошёл отпуск?
      Neredeydin? Evde {değildin|değilsin|yoktun:değilsin}. = Где ты был? Тебя не было дома.
      Yemekler {lezzetliydi|lezzetli|lezzetlidi:lezzetli}. = Еда была вкусная.` },
    s: { T: ['Скажите то же о прошлом', `
      Hava güzel. => Hava güzeldi. = Погода была хорошая.
      Yorgunum. => Yorgundum. = Я был уставшим.
      Evdeyiz. => Evdeydik. = Мы были дома.
      Param yok. => Param yoktu. = У меня не было денег.
      Otelde lokanta var. => Otelde lokanta vardı. = В отеле был ресторан.
      Hasta değilim. => Hasta değildim. = Я не был болен.
      Neredesin? => Neredeydin? = Где ты был?`] },
    v: { P: ['Найдите противоположности', `
      sıcak = soğuk
      eğlenceli = sıkıcı
      harika = berbat
      kalabalık = boş
      dün = yarın
      vardı = yoktu`] },
    r: { R: ['Выберите ответ', `
      Dün ne yaptın? => Evde dinlendim. | Evde dinleneceğim. | Evde dinleniyor.
      Tatil nasıldı? => Harikaydı! | Harikayım! | Harika olacak!
      Dün neredeydiniz? => Müzedeydik. | Müzeye gidiyoruz. | Müzedeyiz.
      Ne zaman geldiniz? => Üç gün önce. | Üç gün sonra. | Üç gün için.
      Nerede doğdun? => İzmir'de. | İzmir'e. | İzmir'den.`] },
  },
  les: [
    { t: 'Что я сделал', note: 'f 6, a:tr 5, a:ear 3', s: [
      w(`dün = Вчера
        geçen = Прошлый ; geçen hafta, на прошлой неделе
        doğmak = Родиться
        ölmek = Умереть
        bitirmek = Заканчивать (что-то)
        kaybetmek = Терять, проигрывать
        kazanmak = Выигрывать, зарабатывать
        düşmek = Падать
        satmak = Продавать`),
      rule('Прошедшее время на -dı', `
        Форма на *-dı* сообщает о законченном действии, которое говорящий видел сам или считает достоверным.
        | Лицо | *gelmek* | *çalışmak* | *görmek*
        | ben | *geldim* | *çalıştım* | *gördüm*
        | sen | *geldin* | *çalıştın* | *gördün*
        | o | *geldi* | *çalıştı* | *gördü*
        | biz | *geldik* | *çalıştık* | *gördük*
        | siz | *geldiniz* | *çalıştınız* | *gördünüz*
        | onlar | *geldi(ler)* | *çalıştı(lar)* | *gördü(ler)*
        # Восемь видов аффикса
        Гласная выбирается из четырёх, согласная из двух: после глухих *f, s, t, k, ç, ş, h, p* стоит *t*. Поэтому *gitmek → gitti*, здесь основа не озвончается: аффикс начинается с согласной.
        # Другой ряд личных аффиксов
        В настоящем и будущем были *-ım, -sın, -ız, -sınız*. Прошедшее пользуется вторым рядом: *-m, -n, –, -k, -nız*. Он похож на аффиксы принадлежности, и только «мы» с его *-k* стоит особняком.
        # Время
        > dün akşam = вчера вечером
        > geçen yıl = в прошлом году
        > iki gün önce = два дня назад
        ! Очевидец и пересказчик
        ! В турецком есть и второе прошедшее, на *-mış*, для того, о чём знают с чужих слов или по следам. *Kar yağdı* говорит тот, кто видел снегопад, *kar yağmış* тот, кто утром выглянул в окно. Сказки начинаются именно с него: *bir varmış, bir yokmuş*, «то ли было, то ли не было».`),
      d('Формы', 14, 'f a:gap,lem'),
      d('Вчера', 14, 'p a:fix,tr,ord'),
      tab('Спряжение', 'Впишите формы.', ['Кто', 'almak', 'içmek', 'okumak'], [['ben', '?aldım', '?içtim', '?okudum'], ['sen', '?aldın', '?içtin', '?okudun'], ['o', '?aldı', '?içti', '?okudu'], ['biz', '?aldık', '?içtik', '?okuduk'], ['siz', '?aldınız', '?içtiniz', '?okudunuz']]),
      sort('d или t?', 'Какая согласная будет в прошедшем времени?', ['-d-', '-t-'], ['gelmek, okumak, görmek, beklemek, almak', 'gitmek, içmek, çalışmak, yapmak, bakmak']),
    ] },
    { t: 'Не пришёл. А ты был?', note: 'x 4, n:tr 5, n:ear 3', s: [
      w(`yağmur = Дождь
        yağmak = Идти (о дожде, снеге) ; yağmur yağıyor
        güneş = Солнце
        rüzgâr = Ветер
        plaj = Пляж
        manzara = Вид, пейзаж
        fotoğraf çekmek = Фотографировать
        daha önce = Раньше, до этого`),
      rule('Отрицание и вопрос в прошедшем времени', `
        # Отрицание
        *-ma/-me* стоит между основой и *-dı* и сохраняет широкую гласную: *gelmedim, almadın, okumadık*. Сужения, как перед *-yor*, здесь нет.
        # Вопрос
        Частица следует после личного аффикса, отдельным словом. В этом отличие от настоящего и будущего, где аффикс переходит на частицу.
        | Время | Вопрос «ты»
        | настоящее | *geliyor musun?*
        | будущее | *gelecek misin?*
        | прошедшее | *geldin mi?*
        # Hiç в вопросе
        В утвердительном вопросе *hiç* значит «когда-нибудь»: *hiç İzmir'e gittin mi?* «ты когда-нибудь был в Измире?»
        # Ещё не
        «Ещё не сделал» передаёт *daha* или *henüz* с отрицанием: *daha gelmedi* «он ещё не пришёл».
        О поездках спрашивают глаголом *gitmek*, а не «быть»: *Türkiye'ye gittin mi?*`),
      d('Отрицание и вопрос', 14, 'n:gap,lem,fix x'),
      d('Фразы', 14, 'n:tr,ord p'),
      cloze('После отпуска', 'Мурат вернулся из отпуска, Айше расспрашивает его. Поставьте глаголы в прошедшее время.', `
        Ayşe: Tatilde nereye {gittiniz:gitmek}?
        Murat: İzmir'e {gittik:gitmek}. Bir hafta {kaldık:kalmak}. Her gün denizde {yüzdük:yüzmek}.
        Ayşe: Yağmur {yağdı:yağmak} mı?
        Murat: Hayır, hiç {yağmadı|yağdı|yağmadım}. Hep güneş vardı. Sen ne {yaptın:yapmak}?
        Ayşe: Ben tatile {gitmedim|gittim|gitmedi}. Evde {kaldım:kalmak}, kitap {okudum:okumak}. Fotoğraf {çektin:çekmek} mi?
        Murat: Çok {çektim:çekmek}! Sana da vereceğim.`),
    ] },
    { t: 'Как это было', note: 's 4, i:tr 5, big:tr 3, big:ear 2', s: [
      w(`soğuk = Холодный, холодно
        güneşli = Солнечный
        yağmurlu = Дождливый
        kalabalık = Многолюдный, толпа
        eğlenceli = Весёлый (о событии)
        sıkıcı = Скучный
        harika = Чудесный, замечательно
        berbat = Ужасный
        lezzetli = Вкусный
        göndermek = Отправлять
        gökyüzü = Небо
        balon = Воздушный шар`),
      rule('Именное сказуемое в прошедшем: -(y)dı', `
        Русскому «был» соответствует не отдельный глагол, а аффикс *-(y)dı*, который присоединяется к имени. Исторически это прошедшее время недостаточного глагола *i-* «быть», и в книгах встречается раздельное *güzel idi*.
        | Настоящее | Прошедшее
        | *yorgunum* я устал | *yorgundum* я был уставшим
        | *evdeyiz* мы дома | *evdeydik* мы были дома
        | *hava güzel* | *hava güzeldi*
        | *değilim* | *değildim*
        | *var, yok* | *vardı, yoktu*
        После гласной вставляется *y*: *hastaydım, neredeydin*. После глухой аффикс начинается с *t*: *soğuktu, yoktu*. Личные аффиксы те же, что у глаголов.
        # Вопрос
        Частица *mı* стоит перед аффиксом и принимает его: *yorgun muydun?* «ты был уставшим?», *hava güzel miydi?* «погода была хорошая?»
        # Описание и событие
        В рассказе именные формы создают фон, глагольные двигают действие: *Hava soğuktu. Eve gittik.*`),
      d('Был, была, было', 14, 'i:gap,lem,fix s'),
      d('Впечатления', 14, 'v i:tr,ord r'),
      d('Длинные фразы', 7, 'big:tr'),
      text('Чтение: поездка в Каппадокию', `
        Geçen ay Kapadokya'ya gittik. Sabah çok erken kalktık, hava soğuktu ama gökyüzünde yüz balon vardı. Manzara harikaydı! Çok fotoğraf çektim.
        Otelimiz küçüktü, ama odamız çok güzeldi. Akşam bir lokantada yemek yedik. Yemekler lezzetliydi, müzik de vardı. Son gün yağmur yağdı, bu yüzden müzede kaldık. Müze kalabalık ve biraz sıkıcıydı. Pazar günü uçakla döndük.`, `
        Sabah hava nasıldı? => Soğuktu. | Sıcaktı. | Yağmurluydu.
        Gökyüzünde ne vardı? => Balonlar. | Uçaklar. | Kuşlar.
        Neden müzede kaldılar? => Çünkü yağmur yağdı. | Çünkü müze harikaydı. | Çünkü yorgundular.
        Nasıl döndüler? => Uçakla. | Trenle. | Arabayla.`),
      free('Моя поездка', 'Расскажите о поездке или прошлых выходных: куда ездили, какая была погода, что делали, что понравилось и что нет. 8–10 фраз.', 'Geçen yaz İstanbul’a gittim. Orada beş gün kaldım. Hava çok sıcaktı ama deniz güzeldi. Müzeleri gezdim, gemiye bindim ve çok fotoğraf çektim. Otelim küçüktü, klima yoktu. Bir akşam arkadaşlarımla balık yedik, çok lezzetliydi. Pazar çok kalabalıktı, onu beğenmedim. Son gün hediye aldım. Harika bir tatildi!'),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr p n:lem,fix,tr x i:lem,fix,tr s r',
});

/* ---------- 16. Как пройти ---------- */
put({
  id: 't16', t: 'Как пройти', can: 'Спросите дорогу, поймёте объяснение и сами объясните, где что находится.',
  hint: 'Место: обладатель в родительном падеже + yanında, karşısında, önünde.',
  banks: {
    big: { S: `
      Köprüyü geçin, trafik ışığından sola dönün, eczane bankanın karşısında. = Перейдите мост, на светофоре поверните налево, аптека напротив банка.
      Taksiye binme, müze çok yakın, yürüyerek gidelim. = Не садись в такси, музей очень близко, пойдём пешком.
      Evimizin arkasında eski bir cami, önünde küçük bir park var. = За нашим домом старая мечеть, а перед ним маленький парк.
      Buradan düz gidip köşeden sağa dönün, otel solda. = Идите отсюда прямо и поверните на углу направо, отель слева.
      Affedersiniz, bu tramvay meydandan geçiyor mu? = Извините, этот трамвай проходит через площадь?
      Beni caminin önünde bekle, on dakika sonra geleceğim. = Жди меня перед мечетью, я приду через десять минут.
      Vapurdan inip postanenin yanında arkadaşımızı bekledik. = Мы сошли с парома и ждали нашего друга рядом с почтой.` },
    a: { S: `
      Eczane {bankanın|banka|bankaya:banka} yanında. = Аптека рядом с банком.
      Otel müzenin {karşısında|karşı|karşıda:karşı}. = Отель напротив музея.
      Durak okulun {önünde|önde|ön:ön}. = Остановка перед школой.
      Park caminin {arkasında|arkada|arka:arka}. = Парк за мечетью.
      Kedi masanın {altında|üstünde|içinde}. = Кошка под столом.
      Telefon kitabın {üstünde|altında|içinde}. = Телефон на книге.
      Anahtar çantanın {içinde|üstünde|yanında}. = Ключ в сумке. (внутри)
      Postane bankayla eczanenin {arasında|yanında|karşısında}. = Почта между банком и аптекой. // Postane banka ile eczanenin arasında.
      Evimizin {yakınında|yakında|uzak:yakın} bir park var. = Рядом с нашим домом есть парк.
      {Benim|Ben|Bana:ben} yanımda otur. = Садись рядом со мной. // Yanıma otur.` },
    t: { hint: 'Первое слово в родительном, второе с -(s)ı и -nda.', T: ['Соедините: где это?', `
      banka, yan => bankanın yanında = рядом с банком
      otel, karşı => otelin karşısında = напротив отеля
      okul, arka => okulun arkasında = за школой
      ev, ön => evin önünde = перед домом
      masa, üst => masanın üstünde = на столе
      kutu, iç => kutunun içinde = в коробке
      ağaç, alt => ağacın altında = под деревом
      köprü, yan => köprünün yanında = рядом с мостом`] },
    v: { P: ['Найдите противоположности', `
      sağ = sol
      uzak = yakın
      ön = arka
      üst = alt
      ileri = geri
      git! = gel!`] },
    m: { hint: 'К одному «ты» обращаются голой основой: git. На «вы» -(y)ın: gidin. Запрет -ma: gitme, gitmeyin.', S: `
      Sağa {dönün|dönüyor|dönmek:dönmek}. = Поверните направо. // Sağa dön.
      Bu caddeden düz {gidin|gitin|gidiyor:gitmek}. = Идите прямо по этому проспекту.
      Köprüyü {geçin|geçiyor|geçti:geçmek}, sonra sola dönün. = Перейдите мост, потом поверните налево.
      Buraya {gel|gelin|geliyor:gelmek}, Ali! = Али, иди сюда!
      Lütfen burada {bekleyin|bekle|bekliyor:beklemek}. = Подождите здесь, пожалуйста.
      Kapıyı {açma|aç|açmak:açmak}, hava çok soğuk! = Не открывай дверь, очень холодно!
      Son durakta {inin|binin|gidin}. = Выходите на последней остановке.
      Lütfen fotoğraf {çekmeyin|çekin|çekme:çekmek}. = Пожалуйста, не фотографируйте.
      Trafik ışığından {sonra|önce|kadar} sağa dönün. = После светофора поверните направо.
      Köşede {durun|dur|duruyor:durmak}, lütfen. = Остановитесь на углу, пожалуйста.` },
    f: { T: ['Скажите это незнакомому человеку на «вы»', `
      gel => gelin // geliniz = приходите
      git => gidin // gidiniz = идите
      bekle => bekleyin // bekleyiniz = подождите
      otur => oturun // oturunuz = садитесь
      dön => dönün // dönünüz = поверните
      oku => okuyun // okuyunuz = прочитайте
      yapma => yapmayın // yapmayınız = не делайте
      bak => bakın // bakınız = посмотрите`] },
    n: { S: `
      Affedersiniz, istasyon {nerede|nereye|nereden}? = Извините, где вокзал?
      Müzeye {nasıl|ne|kim} gidebilirim? = Как мне пройти к музею?
      Buradan {uzak|yakın|sağ} mı? = Это далеко отсюда?
      Hayır, {yürüyerek|arabayla|otobüsle} beş dakika. = Нет, пять минут пешком.
      Köşeden {dönüp|dönüyor|dönmek:dönmek} düz gidin. = Поверните за угол и идите прямо.
      Önce metroya {binip|binmek|bindi:binmek} Taksim'de inin. = Сядьте в метро и выйдите на Таксиме.
      İskelede vapura {binin|inin|dönün}. = На пристани садитесь на паром.
      Bu {tramvay|vapur|taksi} meydana gidiyor mu? = Этот трамвай идёт до площади?
      Hangi {durakta|durağa|durak:durak} inmem lazım? = На какой остановке мне выходить?
      Burada {eczane|köprü|kule} var mı? = Здесь есть аптека?` },
    r: { R: ['Выберите ответ', `
      Eczane nerede? => Bankanın karşısında. | Bankanın karşısı. | Bankaya karşı.
      Uzak mı? => Hayır, çok yakın. | Hayır, sağda. | Evet, yakın.
      Meydana nasıl gidebilirim? => Düz gidip sola dönün. | Meydandayım. | Dün gittim.
      Bu otobüs havalimanına gidiyor mu? => Hayır, metroya binin. | Hayır, meydanda. | Evet, indim.
      Nerede ineceğim? => Son durakta. | Son durağa. | Son duraktan.`] },
  },
  les: [
    { t: 'Рядом, напротив, за', note: 't 5, a:tr 5, a:ear 3', s: [
      w(`yan = Бок, сторона ; yanında, рядом
        karşı = Противоположная сторона ; karşısında, напротив
        ön = Перед ; önünde, перед ним
        arka = Задняя сторона ; arkasında, позади
        üst = Верх ; üstünde, на нём
        alt = Низ ; altında, под ним
        iç = Внутренность ; içinde, внутри
        ara = Промежуток ; arasında, между
        yakın = Близкий, близко
        uzak = Далёкий, далеко
        eczane = Аптека
        postane = Почта
        cami = Мечеть
        köprü = Мост
        meydan = Площадь
        kule = Башня
        kutu = Коробка`),
      rule('Служебные имена места', `
        Русским предлогам «под, за, перед» в турецком соответствуют имена: *alt* «низ», *arka* «задняя сторона», *ön* «передняя сторона». Они входят в уже знакомый двухаффиксный изафет и ставятся в нужный падеж. «За школой» буквально «на задней стороне школы».
        > okul-un arka-sı-n-da → okulun arkasında = за школой
        | Где | Куда | Откуда
        | *evin önünde* перед домом | *evin önüne* к дому, вперёд | *evin önünden* мимо дома
        | *masanın altında* под столом | *masanın altına* под стол | *masanın altından* из-под стола
        Соединительное *n* перед падежом обязательно, потому что форма заканчивается аффиксом принадлежности.
        # С местоимениями
        Аффикс меняется по лицам: *yanımda* «рядом со мной», *yanında* «рядом с тобой» или «с ним», *karşımızda* «напротив нас».
        # Между
        Первое имя соединяют через *ile* или *ve*, родительный падеж получает второе: *bankayla eczanenin arasında*.
        # На столе
        *Masada* и *masanın üstünde* взаимозаменяемы; вторая форма уточняет положение.`),
      d('Соедините', 14, 't a:gap'),
      d('Где это', 14, 'a:lem,fix,tr'),
      cloze('Наш район', 'Айше объясняет новому соседу, что есть рядом с домом. Выберите слово по смыслу или поставьте первое слово в родительный падеж.', `
        Evimiz sessiz bir {sokakta|sokağa|sokaktan}. {Evin:ev} önünde bir otobüs durağı var. Eczane {evin|eve|evde} yanında, market eczanenin {karşısında|karşı|karşıya}.
        {Marketin:market} arkasında küçük bir park var. Parkın {içinde|içine|içi} bir kafe var. Banka da yakın, {postaneyle|postaneye|postanede} caminin {arasında|arası|arasına}.`),
    ] },
    { t: 'Поверните направо', note: 'f 5, m:tr 5, m:ear 3', s: [
      w(`sağ = Правый ; sağa, направо
        sol = Левый ; sola, налево
        düz = Прямо
        köşe = Угол
        cadde = Проспект, большая улица
        trafik ışığı = Светофор
        ileri = Вперёд
        geri = Назад
        durmak = Останавливаться, стоять
        dikkat = Внимание, осторожно`),
      rule('Повелительное наклонение', `
        | Кому | Утверждение | Запрет
        | ты | *git, bekle, dön* | *gitme, bekleme, dönme*
        | вы | *gidin, bekleyin, dönün* | *gitmeyin, beklemeyin, dönmeyin*
        | официально, вывески | *gidiniz, bekleyiniz* | *gitmeyiniz*
        Форма «ты» совпадает с основой глагола. Для «вы» добавляется *-(y)ın* с четырёхвариантной гласной. У *gitmek* и *etmek* перед гласной появляется *d*: *gidin, yardım edin*.
        # Тон
        Повелительная форма на *-ın* в объяснении дороги звучит нейтрально. Просьбу смягчают *lütfen* или вопросительная форма, о ней тема 18.
        # Направление
        «Направо» и «налево» это датив: *sağa, sola dönün*. «Справа» и «слева» местный падеж: *sağda, solda*. Движение вдоль улицы выражает исходный: *bu caddeden gidin* «идите по этой улице».
        ! Дорогу покажут всегда
        ! Турки редко отвечают на вопрос о дороге «не знаю»: неловко оставить гостя без помощи, и человек может уверенно указать наугад. Стоит спросить двоих. Зато нередко предлагают проводить до места, и это обычная любезность.`),
      d('Формы', 12, 'f m:gap,lem'),
      d('Команды в пути', 14, 'v m:fix,tr,ord'),
      tab('Ты и вы, да и нет', 'Впишите формы.', ['Глагол', 'ты', 'вы', 'вы, запрет'], [['dönmek', '?dön', '?dönün', '?dönmeyin'], ['gitmek', '?git', '?gidin', '?gitmeyin'], ['beklemek', '?bekle', '?bekleyin', '?beklemeyin'], ['açmak', '?aç', '?açın', '?açmayın']]),
      sort('Куда или где?', 'На какой вопрос отвечает слово?', ['nereye?', 'nerede?'], ['sağa, sola, meydana, köprüye', 'sağda, solda, meydanda, köşede']),
    ] },
    { t: 'Спросите дорогу', note: 'n:tr 6, m:tr 2, big:tr 3, big:ear 2', s: [
      w(`affedersiniz = Извините (обращение)
        yürüyerek = Пешком
        tramvay = Трамвай
        vapur = Паром, пароход
        iskele = Пристань
        nasıl gidebilirim = Как мне пройти, проехать
        inmem lazım = Мне нужно выйти ; Hangi durakta inmem lazım?`),
      rule('Деепричастие на -(y)ıp', `
        Когда одно лицо выполняет два действия подряд, первый глагол ставят в форму на *-(y)ıp*, а время и лицо выражает только последний.
        > Sağa dönüp düz gidin. = Поверните направо и идите прямо.
        > Metroya binip Taksim'de iniyorum. = Я сажусь в метро и выхожу на Таксиме.
        | Основа | Форма
        | на согласную | *dönüp, alıp, gelip, gidip*
        | на гласную | *bekleyip, yürüyüp*
        Гласная четырёхвариантная. Союз *ve* при этом не нужен.
        # Деепричастие на -(y)arak
        Форма *-arak/-erek* отвечает на вопрос «как, каким образом»: *yürüyerek* «пешком», буквально «шагая».
        # Вопрос о дороге
        > Affedersiniz, müzeye nasıl gidebilirim? = Извините, как пройти к музею?
        > Bu otobüs meydana gidiyor mu? = Этот автобус идёт до площади?
        Место назначения стоит в дативе. *Gidebilirim* «могу пойти» форма возможности, она разобрана в теме 18.`),
      d('На улице', 14, 'n:gap,lem,fix,tr'),
      d('Вопросы и ответы', 12, 'r n:ord,tr'),
      d('Длинные фразы', 7, 'big:tr'),
      dlg('Диалог: где музей?', `
        Yolcu: Buyurun, yardım edeyim mi?
        —: Да, спасибо. Как мне пройти к музею? = Evet, teşekkürler. Müzeye nasıl gidebilirim // Evet, teşekkür ederim. Müzeye nasıl gidebilirim // Evet, teşekkürler. Müze nerede
        Yolcu: Bu caddeden düz gidin, köşeden sola dönün. Müze caminin karşısında.
        —: Это далеко? = Uzak mı // Müze uzak mı // Buradan uzak mı
        Yolcu: Hayır, yürüyerek on dakika. Tramvayla iki durak.
        —: На какой остановке выходить? = Hangi durakta inmem lazım // Hangi durakta ineceğim // Nerede inmem lazım // Hangi durakta iniyorum
        Yolcu: İkinci durakta inin.`),
      text('Чтение: как доехать до нас', `
        Merhaba! Evimiz havalimanından uzak ama yol kolay. Havalimanından metroya binip son durakta in. Oradan iskeleye yürü, beş dakika sürüyor. Vapura bin, vapur yirmi dakikada karşıya geçiyor.
        İskeleden çıkıp sağa dön, düz git. Köşede bir eczane var, eczaneden sonra ilk sokağa gir. Bizim bina caminin arkasında. Kapı yeşil, biz üçüncü kattayız. Taksiye binme, çok pahalı!`, `
        Önce neye binecek? => Metroya. | Vapura. | Taksiye.
        Vapur ne kadar sürüyor? => Yirmi dakika. | Beş dakika. | On dakika.
        Bina nerede? => Caminin arkasında. | Caminin önünde. | İskelenin yanında.
        Neden taksiye binmeyecek? => Çünkü pahalı. | Çünkü uzak. | Çünkü yok.`),
      free('Как пройти ко мне', 'Объясните другу дорогу от станции или остановки до вашего дома: транспорт, повороты, ориентиры. 6–8 фраз.', 'İstasyondan otobüse bin ve üçüncü durakta in. Marketin önünden geç, köşeden sağa dön. Düz git, solda bir park var. Bizim bina parkın karşısında. Binanın yanında bir eczane var. Biz beşinci kattayız. İstersen beni ara, durağa geleyim.'),
    ] },
  ],
  test: 'big:tr t a:lem,fix,tr m:lem,fix,tr f n:lem,fix,tr v r',
});

/* ---------- 17. Здоровье и сравнение ---------- */
put({
  id: 't17', t: 'Здоровье и сравнение', can: 'Объясните врачу и аптекарю, что болит, поймёте совет и сравните вещи и людей.',
  hint: 'Болит часть тела с аффиксом принадлежности: başım ağrıyor.',
  banks: {
    big: { S: `
      Üç gündür başım ağrıyor, doktora gitmem lazım. = У меня уже три дня болит голова, мне нужно к врачу. // Üç gündür başım ağrıyor, doktora gitmeliyim.
      Bu ilaç daha pahalı ama ondan daha iyi değil. = Это лекарство дороже, но не лучше того.
      Kardeşim benden iki yaş küçük ama benim kadar uzun boylu. = Мой брат на два года младше меня, но такого же роста, как я.
      Dün ateşim vardı, bugün daha iyiyim ama çok öksürüyorum. = Вчера у меня была температура, сегодня мне лучше, но я сильно кашляю.
      Sigara içmemelisin ve her gün bir saat yürümelisin. = Тебе нельзя курить, и надо каждый день ходить пешком один час.
      Türkiye'nin en güzel şehri hangisi? Bence İzmir. = Какой город Турции самый красивый? По-моему, Измир.
      Karnı ağrıyor, çünkü çok tatlı yedi. = У него болит живот, потому что он съел много сладкого.` },
    b: { P: ['Соедините часть тела и действие', `
      göz = görmek
      kulak = duymak
      ayak = yürümek
      diş = yemek yemek
      el = yazmak`] },
    a: { S: `
      {Başım|Baş|Başın:baş} ağrıyor. = У меня болит голова.
      {Karnım|Karın|Karınım:karın} ağrıyor. = У меня болит живот.
      Çocuğun {dişi|diş|dişim:diş} ağrıyor. = У ребёнка болит зуб.
      Ateşim {var|yok|değil}. = У меня температура.
      Dünden beri {öksürüyorum|öksürüyor|öksürdüm:öksürmek}. = Я кашляю со вчерашнего дня.
      Kendimi iyi {hissetmiyorum|hissediyorum|hissetmiyor:hissetmek}. = Я плохо себя чувствую.
      {Boğazın|Boğazım|Boğaz:boğaz} mı ağrıyor? = У тебя горло болит?
      Annemin {sırtı|sırt|sırtım:sırt} çok ağrıyor. = У мамы сильно болит спина.
      Murat grip {oldu|etti|yaptı}. = Мурат заболел гриппом.
      {Geçmiş|Hoş|Afiyet} olsun! = Выздоравливайте!
      Nereniz {ağrıyor|ağrıyorum|ağrıyorsunuz}? = Что у вас болит?` },
    f: { T: ['Скажите, что у вас болит', `
      baş => Başım ağrıyor = болит голова
      diş => Dişim ağrıyor = болит зуб
      karın => Karnım ağrıyor = болит живот
      boğaz => Boğazım ağrıyor = болит горло
      sırt => Sırtım ağrıyor = болит спина
      kulak => Kulağım ağrıyor = болит ухо
      ayak => Ayağım ağrıyor = болит нога (стопа)
      diz => Dizim ağrıyor = болит колено`] },
    m: { hint: 'Долженствование: основа + -malı/-meli + личный аффикс.', S: `
      Doktora {gitmelisin|gitmeli|gitmeliyim:gitmek}. = Тебе надо пойти к врачу. // Doktora gitmen lazım.
      Bu ilacı günde iki kez {içmelisiniz|içmeliyiz|içmeli:içmek}. = Это лекарство нужно пить два раза в день. // Bu ilacı günde iki kez içmeniz lazım.
      Çok su {içmeliyim|içmelisin|içmeli:içmek}. = Мне надо пить много воды. // Çok su içmem lazım.
      Bugün {dinlenmelisin|dinlenmeli|dinlenmeliyiz:dinlenmek}. = Сегодня тебе надо отдохнуть. // Bugün dinlenmen lazım.
      Sigara {içmemelisin|içmelisin|içmemeli:içmek}. = Тебе нельзя курить.
      Soğuk su {içmemelisiniz|içmelisiniz|içmemeliyim:içmek}. = Вам не следует пить холодную воду.
      Murat bugün evde {kalmalı|kalmalıyım|kalmalısın:kalmak}. = Мурату сегодня надо остаться дома. // Murat'ın bugün evde kalması lazım.
      Ne {yapmalıyım|yapmalısın|yapmalı:yapmak}? = Что мне делать?
      İlacı yemekten {sonra|önce|kadar} içmelisiniz. = Лекарство нужно принимать после еды.` },
    c: { hint: 'Чем: исходный падеж + daha. Самый: en. Такой же: kadar. Похож на: gibi.', S: `
      İstanbul {Ankara'dan|Ankara'da|Ankara'ya:Ankara} daha büyük. = Стамбул больше Анкары.
      Bu ilaç {daha|en|gibi} iyi. = Это лекарство лучше.
      Türkiye'nin {en|daha|çok} büyük şehri İstanbul. = Самый большой город Турции Стамбул.
      Elif {ablası|ablasından|ablasını} kadar uzun boylu. = Элиф такого же роста, как её сестра.
      Tren otobüsten daha {hızlı|yavaş|ağır}. = Поезд быстрее автобуса.
      Kahve çaydan {daha|en|kadar} pahalı. = Кофе дороже чая.
      Sen {benden|bana|benim:ben} daha gençsin. = Ты моложе меня.
      Bugün {dünkünden|dünden|düne} daha iyiyim. = Сегодня мне лучше, чем вчера. // Dünden daha iyiyim.
      En {lezzetli|tatlı|ucuz} yemek hangisi? = Какое блюдо самое вкусное? // Hangi yemek en lezzetli?
      Deniz bugün ayna {gibi|kadar|daha}. = Море сегодня как зеркало.
      Bu bavul {seninkinden|senden|seninki} daha ağır. = Этот чемодан тяжелее твоего.` },
    k: { T: ['Сравните: первое больше, второе меньше', `
      tren, otobüs, hızlı => Tren otobüsten daha hızlı = поезд быстрее автобуса
      kahve, çay, pahalı => Kahve çaydan daha pahalı = кофе дороже чая
      Elif, Ayşe, genç => Elif Ayşe'den daha genç = Элиф моложе Айше
      yaz, ilkbahar, sıcak => Yaz ilkbahardan daha sıcak = лето жарче весны
      İzmir, Ankara, güzel => İzmir Ankara'dan daha güzel = Измир красивее Анкары
      ev, otel, ucuz => Ev otelden daha ucuz = квартира дешевле отеля`] },
    v: { P: ['Найдите противоположности', `
      hızlı = yavaş
      ağır = hafif
      sağlıklı = hasta
      tatlı = acı
      az = çok
      en iyi = en kötü`] },
    r: { R: ['Выберите ответ', `
      Neyiniz var? => Başım ağrıyor. | Kedim var. | Başım var.
      Geçmiş olsun! => Teşekkürler. | Hoş bulduk. | Geçti mi?
      Bu ilacı ne zaman içmeliyim? => Yemekten sonra. | Yemekte sonra. | Eczanede.
      Hangisi daha ucuz? => Mavi olan. | En ucuzdan. | Daha.
      Ateşin var mı? => Evet, otuz sekiz. | Evet, sıcak. | Hayır, ateş.`] },
  },
  les: [
    { t: 'Что болит', note: 'f 5, a:tr 5, a:ear 3', s: [
      w(`vücut = Тело
        baş = Голова
        kulak = Ухо
        burun = Нос ; burnum, мой нос
        ağız = Рот ; ağzım, мой рот
        diş = Зуб
        boğaz = Горло; пролив ; Boğaz, Босфор
        karın = Живот ; karnım, мой живот
        sırt = Спина
        kol = Рука (от плеча)
        bacak = Нога (целиком)
        ayak = Стопа, нога
        diz = Колено
        duymak = Слышать
        ağrımak = Болеть (о части тела) ; başım ağrıyor
        ateş = Температура, жар; огонь ; ateşim var
        grip = Грипп ; grip olmak
        öksürmek = Кашлять
        hissetmek = Чувствовать ; kendimi iyi hissediyorum
        geçmiş olsun = Выздоравливайте (пожелание)
        beri = С (какого-то времени) ; dünden beri`),
      rule('Описание самочувствия', `
        Подлежащим при *ağrımak* служит часть тела с аффиксом принадлежности; отдельного «у меня» не нужно.
        > Başım ağrıyor. = У меня болит голова.
        > Murat'ın dişi ağrıyor. = У Мурата болит зуб.
        # Беглая гласная
        Названия частей тела часто теряют гласную второго слога: *burun → burnum, ağız → ağzım, karın → karnım*. В *boğaz* и *kulak* она сохраняется: *boğazım, kulağım*.
        # Симптом и болезнь
        | Модель | Пример
        | принадлежность + *var* | *ateşim var* температура
        | болезнь + *olmak* | *grip oldum* я заболел гриппом
        | *kendimi … hissetmek* | *kendimi kötü hissediyorum* я плохо себя чувствую
        # С каких пор
        *Beri* требует исходного падежа: *dünden beri* «со вчерашнего дня», *pazartesiden beri*. Срок без аффикса сочетается с *-dır*: *üç gündür* «уже три дня». Глагол стоит в настоящем времени, потому что состояние продолжается.
        ! Geçmiş olsun
        ! «Пусть будет прошедшим» говорят больному, но не только. Фраза уместна после экзамена, аварии, развода, потери багажа, любой неприятности, которая позади или скоро будет позади. Промолчать в таком случае невежливо.`),
      d('Что болит', 14, 'f b a:gap,lem'),
      d('Фразы', 12, 'a:tr,fix,ord'),
      tab('Моё, твоё, его', 'Впишите формы.', ['Часть тела', 'мой', 'твой', 'его'], [['baş', '?başım', '?başın', '?başı'], ['burun', '?burnum', '?burnun', '?burnu'], ['karın', '?karnım', '?karnın', '?karnı'], ['kulak', '?kulağım', '?kulağın', '?kulağı'], ['göz', '?gözüm', '?gözün', '?gözü']]),
    ] },
    { t: 'У врача и в аптеке', note: 'm:tr 6, m:ear 3', s: [
      w(`ilaç = Лекарство ; ilacı içmek
        hap = Таблетка
        şurup = Сироп
        reçete = Рецепт (от врача)
        muayene = Осмотр
        kez = Раз ; günde iki kez
        sigara = Сигарета ; sigara içmek
        yasak = Запрещено
        dikkat etmek = Быть осторожным, следить за
        gerek = Нужно, необходимо`),
      rule('Долженствование: -malı, lazım, gerek', `
        # Аффикс -malı/-meli
        Присоединяется к основе, за ним идёт личный аффикс сказуемого, в первом лице через *y*.
        | Лицо | Нужно | Не следует
        | ben | *gitmeliyim* | *gitmemeliyim*
        | sen | *gitmelisin* | *gitmemelisin*
        | o | *gitmeli* | *gitmemeli*
        | biz | *gitmeliyiz* | *gitmemeliyiz*
        | siz | *gitmelisiniz* | *gitmemelisiniz*
        Форма выражает совет, внутренний долг или предписание врача.
        # Lazım и gerek
        Внешнюю необходимость чаще передают словами *lazım* или *gerek*. Глагол стоит в сокращённом инфинитиве на *-ma/-me* с аффиксом принадлежности.
        > Gitmem lazım. = Мне нужно идти. Буквально «моё уходить нужно».
        > Dinlenmen lazım. = Тебе нужно отдохнуть.
        Если лицо не названо, хватает инфинитива: *beklemek lazım* «надо подождать».
        # Пить лекарство
        *İlaç içmek* или *almak*, *sigara içmek*: «курить» и «пить» по-турецки один глагол. Частота обозначается местным падежом: *günde üç kez* «три раза в день».`),
      d('Надо и нельзя', 14, 'm:gap,lem,fix,tr'),
      d('Советы', 12, 'm:tr,ord r'),
      dlg('Диалог: в аптеке', `
        Eczacı: Buyurun, nasıl yardım edeyim?
        —: Здравствуйте. У меня болит горло, и я кашляю. = Merhaba. Boğazım ağrıyor ve öksürüyorum // İyi günler. Boğazım ağrıyor ve öksürüyorum
        Eczacı: Geçmiş olsun. Ateşiniz var mı?
        —: Нет, температуры нет. = Hayır, ateşim yok // Hayır, yok // Ateşim yok
        Eczacı: Bu şurup çok iyi. Günde üç kez içmelisiniz.
        —: До еды или после еды? = Yemekten önce mi, yemekten sonra mı // Yemekten önce mi sonra mı
        Eczacı: Yemekten sonra. Çok su için, dinlenin.
        —: Спасибо. Сколько это стоит? = Teşekkürler. Bu ne kadar // Teşekkürler. Ne kadar // Teşekkür ederim. Ne kadar // Teşekkürler. Bu kaç lira`),
      cloze('Совет другу', 'Мурат заболел, Элиф пишет ему сообщение. Поставьте глагол в форму «тебе нужно» или выберите слово.', `
        Merhaba Murat! {Geçmiş|Hoş|Afiyet} olsun! Bugün evde {kalmalısın:kalmak}. Çok su {içmelisin:içmek} ve erken {yatmalısın:yatmak}. Sigara {içmemelisin|içmelisin|içmeli}!
        Ateşin var, {doktora|doktorda|doktordan} {gitmelisin:gitmek}. Doktor reçete yazıyor, ilacı {eczaneden|eczanede|eczaneye} alıyorsun. İlacı günde iki {kez|kişi|yaş} içmelisin. Yarın seni arayacağım!`),
    ] },
    { t: 'Больше, лучше, самый', note: 'k 4, c:tr 5, big:tr 3, big:ear 2', s: [
      w(`en = Самый ; en iyi
        gibi = Как, похоже на ; ayna gibi
        hızlı = Быстрый, быстро
        ağır = Тяжёлый
        hafif = Лёгкий (по весу)
        sağlıklı = Здоровый, полезный
        tatlı = Сладкий, милый; десерт
        acı = Острый, горький
        az = Мало
        meyve = Фрукт
        benimki = Мой (без названия предмета) ; seninki, твой`),
      rule('Степени сравнения', `
        Прилагательное в турецком не изменяется. Степень выражают отдельные слова, а предмет сравнения стоит в исходном падеже: он мыслится как точка отсчёта.
        | Степень | Модель | Пример
        | сравнительная | *-dan (daha)* | *Tren otobüsten daha hızlı*
        | превосходная | *en* | *en hızlı tren*
        | равенство | *kadar* | *otobüs kadar hızlı*
        | уподобление | *gibi* | *çocuk gibi*
        Если предмет сравнения назван, *daha* можно опустить: *benden uzun* «выше меня».
        # Самый из
        Круг предметов ставят в родительный или исходный падеж: *Türkiye'nin en büyük şehri* «самый большой город Турции».
        # Kadar и gibi с местоимениями
        Имя при них стоит в основной форме, местоимение в родительном: *benim kadar* «как я, в такой же мере», *senin gibi* «такой, как ты».
        # Мой и твой без имени
        *-ki* заменяет уже названный предмет: *benimki* «мой», *seninkinden daha ağır* «тяжелее твоего».
        Меньшую степень передаёт *daha az*: *daha az pahalı* «менее дорогой».`),
      d('Сравниваем', 14, 'v k c:gap'),
      d('Фразы', 14, 'c:tr,fix,ord'),
      d('Длинные фразы', 7, 'big:tr'),
      text('Чтение: у врача', `
        Murat üç gündür hasta. Başı ve sırtı ağrıyor, ateşi var. Dün bütün gün yattı ama bugün daha kötü. Eşi ona: «Doktora gitmelisin!» dedi. Öğleden sonra hastaneye gittiler.
        Doktor onu muayene etti. «Grip oldunuz. Bu yılın en kötü gribi! Çok su içmeli, meyve yemeli ve dinlenmelisiniz», dedi ve reçete yazdı. İlaçlar pahalıydı ama çok iyiydi. Bugün Murat dünden daha iyi.`, `
        Murat kaç gündür hasta? => Üç. | İki. | On üç.
        Neresi ağrıyor? => Başı ve sırtı. | Karnı ve dişi. | Boğazı.
        Doktor ne dedi? => Dinlenmelisiniz. | Çalışmalısınız. | Sigara içmelisiniz.
        İlaçlar nasıldı? => Pahalı ama iyiydi. | Ucuz ama kötüydü. | Tatlıydı.`),
      free('Сравните', 'Сравните два города, где вы бывали, или два времени года: 7–9 фраз с daha, en, kadar, gibi.', 'İstanbul ve İzmir Türkiye’nin en büyük şehirlerinden. İstanbul İzmir’den daha kalabalık ve daha pahalı. İzmir daha sessiz, insanlar daha az acele ediyor. İzmir’in denizi daha güzel ama İstanbul’un müzeleri daha büyük. Yazın İzmir İstanbul kadar sıcak. Bence en güzel mevsim ilkbahar.'),
    ] },
  ],
  test: 'big:tr f a:lem,fix,tr m:lem,fix,tr c:fix,tr k v r',
});

/* ---------- 18. Поездка ---------- */
put({
  id: 't18', t: 'Поездка: отель, трансфер, кафе', can: 'Заселитесь в отель, закажете еду, решите проблему с багажом и вежливо попросите о помощи.',
  hint: 'Возможность: -(y)abil- + -ir + личный аффикс; просьба: … alabilir miyim?',
  banks: {
    big: { S: `
      Odamızda klima çalışmıyor, bize başka bir oda verebilir misiniz? = В нашем номере не работает кондиционер, вы можете дать нам другой номер?
      Bavulumu bulamıyorum, uçağım iki saat önce geldi. = Я не могу найти свой чемодан, мой самолёт прилетел два часа назад.
      Pencere kenarında bir masa istiyoruz, dört kişiyiz. = Мы хотим столик у окна, нас четверо.
      Ben et yemiyorum, etsiz bir yemek var mı? = Я не ем мясо, есть какое-нибудь блюдо без мяса?
      Dün rezervasyon yaptım ama adımı bulamıyorlar. = Я вчера забронировал, но они не могут найти моё имя.
      Yarın sabah altıda havalimanına gitmemiz lazım, bize taksi bulabilir misiniz? = Завтра в шесть утра нам нужно в аэропорт, вы можете найти нам такси?
      Yemek çok lezzetliydi, ellerinize sağlık, hesabı alabilir miyiz? = Еда была очень вкусная, спасибо повару, можно нам счёт?` },
    a: { S: `
      Pasaportunuzu {alabilir|alıyor|almak:almak} miyim? = Можно ваш паспорт?
      Burada fotoğraf {çekebilir|çekiyor|çekmek:çekmek} miyim? = Можно здесь фотографировать?
      Bana yardım {edebilir|ediyor|etebilir:etmek} misiniz? = Вы можете мне помочь?
      Hesabı alabilir {miyim|misiniz|mi}, lütfen? = Можно счёт, пожалуйста?
      Bavulu odaya {getirebilir|getiriyor|getirmek:getirmek} misiniz? = Можете принести чемодан в номер?
      Bir havlu daha alabilir {miyim|misin|mısın}? = Можно ещё одно полотенце?
      Kartla {ödeyebilir|ödüyor|ödeyecek:ödemek} miyim? = Можно оплатить картой?
      Biraz yavaş {konuşabilir|konuşuyor|konuşmak:konuşmak} misiniz? = Вы можете говорить чуть медленнее?
      Bu akşam geç {gelebilirim|gelebilirsin|geliyorum:gelmek}. = Сегодня вечером я могу прийти поздно.
      Kahvaltıyı kaçta {yapabiliriz|yapabilirim|yapıyoruz:yapmak}? = Во сколько мы можем позавтракать?` },
    n: { hint: 'Невозможность: -(y)amı-/-(y)emi- перед -yor.', S: `
      Odayı {bulamıyorum|bulmuyorum|bulamıyor:bulmak}. = Не могу найти номер.
      Kapıyı {açamıyorum|açmıyorum|açamıyoruz:açmak}. = Я не могу открыть дверь.
      İnternete {bağlanamıyoruz|bağlanmıyoruz|bağlanamıyorum:bağlanmak}. = Мы не можем подключиться к интернету.
      Bu gece {uyuyamıyorum|uyumuyorum|uyuyamıyor:uyumak}. = Этой ночью я не могу уснуть.
      Sizi {duyamıyorum|duymuyorum|duyamıyor:duymak}. = Я вас не слышу. (не могу расслышать)
      Klima {çalışmıyor|çalışamıyorum|çalışıyor:çalışmak}. = Кондиционер не работает.
      Bavulum {kayıp|bozuk|temiz}. = Мой чемодан потерялся. // Bavulum yok.
      Duş {bozuk|kayıp|hazır}, su yok. = Душ сломан, воды нет.
      Yarın {gelemiyorum|gelmiyorum|gelemiyor:gelmek}. = Завтра я не смогу прийти.` },
    t: { hint: 'Основа + -(y)abilir miyim? Гласные зависят от основы: alabilir, gidebilir.', T: ['Попросите разрешения: «можно мне …?»', `
      girmek => Girebilir miyim? = Можно войти?
      oturmak => Oturabilir miyim? = Можно сесть?
      almak => Alabilir miyim? = Можно взять?
      bakmak => Bakabilir miyim? = Можно посмотреть?
      sormak => Sorabilir miyim? = Можно спросить?
      denemek => Deneyebilir miyim? = Можно примерить?
      ödemek => Ödeyebilir miyim? = Можно заплатить?
      beklemek => Bekleyebilir miyim? = Можно подождать?`] },
    g: { hint: 'Аорист: ne alırsınız? alırım. Вопрос-предложение: ister misiniz?', S: `
      Ne {alırsınız|alırım|alırlar:almak}? = Что будете заказывать?
      Ben balık ve salata {alırım|alırsın|alır:almak}. = Я возьму рыбу и салат.
      Çay {ister|istiyor|istemek:istemek} misiniz? = Хотите чаю?
      Kahvenizi nasıl {içersiniz|içerim|içiyor:içmek}? = Какой кофе вы пьёте?
      {Hesap|Menü|Bahşiş} lütfen! = Счёт, пожалуйста!
      Yemekte et var {mı|mi|mu}? Ben et yemiyorum. = В блюде есть мясо? Я не ем мясо.
      Bir {çatal|kaşık|bıçak} daha, lütfen. = Ещё одну вилку, пожалуйста.
      Pencere {kenarında|kenarı|kenara} bir masa var mı? = Есть столик у окна?
      Tatlı {istemem|isterim|istemez:istemek}, teşekkürler. = Десерт не буду, спасибо. // Tatlı istemiyorum, teşekkürler.
      Ellerinize {sağlık|olsun|afiyet}! = Спасибо повару! (букв. «здоровья вашим рукам»)` },
    o: { S: `
      İki kişilik bir {oda|kapı|anahtar} istiyorum. = Я хочу двухместный номер.
      {Rezervasyonum|Rezervasyon|Rezervasyonun:rezervasyon} var. = У меня есть бронь.
      Kahvaltı {dahil|temiz|kaçta} mi? = Завтрак включён?
      Oda {deniz|denizi|denizin} manzaralı mı? = Номер с видом на море?
      Üç gece {kalacağız|kalacak|kaldık:kalmak}. = Мы останемся на три ночи.
      İnternet {şifresi|şifre|şifrem:şifre} ne? = Какой пароль от интернета? // İnternetin şifresi ne?
      Çıkış saat {kaçta|kaç|kaçı}? = Во сколько выезд?
      Resepsiyon {birinci|bir|birde} katta. = Стойка регистрации на первом этаже.
      Odamız {temiz|dahil|hazır} değil. = Наш номер не убран.` },
    e: { S: `
      Uçağımız iki saat {gecikti|gecikecek|geciktik:gecikmek}. = Наш самолёт задержался на два часа.
      {Transfer|Bagaj|Bilet} için bekliyoruz, şoför nerede? = Мы ждём трансфер, где водитель?
      Bizi {havalimanından|havalimanında|havalimanına:havalimanı} kim alacak? = Кто заберёт нас из аэропорта?
      Odamızı {değiştirebilir|değiştiriyor|değiştirmek:değiştirmek} misiniz? = Вы можете поменять нам номер?
      Bagajımı {kaybettim|kazandım|kaybetti:kaybetmek}. = Я потерял свой багаж.
      Bir {sorun|sipariş|uçuş} var, yardım edebilir misiniz? = Есть проблема, вы можете помочь?
      Uçuşumuz {kaçta|kaç|kaça}? = Во сколько наш рейс? // Uçuşumuz saat kaçta?
      Polisi {arayabilir|arıyor|aramak:aramak} misiniz? = Вы можете позвонить в полицию?` },
    p: { P: ['Соедините просьбу и место', `
      Reçetem var. = eczane
      Hesap, lütfen. = lokanta
      Rezervasyonum var. = otel
      Bavulum kayıp. = havalimanı
      Kaç beden giyiyorsunuz? = mağaza
      Sağa dönün, lütfen. = taksi`] },
    r: { R: ['Выберите ответ', `
      Ne alırsınız? => Mercimek çorbası, lütfen. | Hesabı aldım. | Lokantadayım.
      Çay ister misiniz? => Hayır, teşekkür ederim. | Hayır, değilim. | Çay istersiniz.
      Pasaportunuzu alabilir miyim? => Tabii, buyurun. | Hayır, alamadım. | Pasaport kaç lira?
      Kaç gece kalacaksınız? => Dört gece. | Dördüncü gece. | Dörtte.
      Klima çalışmıyor. => Hemen bakıyoruz. | Afiyet olsun. | Klima ister misiniz?`] },
  },
  les: [
    { t: 'В отеле', note: 't 4, a:tr 4, o:tr 4, a:ear 3', s: [
      w(`pasaport = Паспорт
        rezervasyon = Бронь ; Rezervasyonum var
        iki kişilik = Двухместный, на двоих
        tek kişilik = Одноместный
        dahil = Включён, входит ; kahvaltı dahil
        havlu = Полотенце
        şifre = Пароль
        internet = Интернет
        giriş = Вход, заезд
        çıkış = Выход, выезд
        kart = Карта (банковская)
        ödemek = Платить
        temiz = Чистый, убранный
        resepsiyon = Стойка регистрации
        denemek = Примерять, пробовать`),
      rule('Возможность и вежливая просьба: -(y)abilmek', `
        Аффикс *-(y)abil-/-(y)ebil-* значит «мочь». Он образовался из глагола *bilmek*, поэтому вторая его часть не подчиняется гармонии: *alabil-, gidebil-*. Для просьб к нему добавляют показатель широкого времени *-ir*.
        | Значение | Модель | Пример
        | могу | *-(y)abilirim* | *gelebilirim*
        | можно мне? | *-(y)abilir miyim?* | *alabilir miyim?*
        | можете ли вы? | *-(y)abilir misiniz?* | *yardım edebilir misiniz?*
        > Hesabı alabilir miyim? = Можно счёт?
        > Tekrar edebilir misiniz? = Вы можете повторить?
        Это основная форма вежливой просьбы в гостинице, кафе и на улице. Повелительное с *lütfen* звучит прямее.
        # Основа
        После гласной вставляется *y*: *ödeyebilir, bekleyebilir*. У *gitmek, etmek* появляется *d*: *gidebilir, edebilir*.
        # Аффикс -lık
        *İki kişilik oda* «номер на двоих», *üç günlük tur* «трёхдневный тур»: *-lık/-lik/-luk/-lük* с числом обозначает рассчитанность на количество.`),
      d('Можно?', 14, 't a:gap,lem'),
      d('У стойки', 14, 'o:fix,tr a:tr,ord'),
      dlg('Диалог: заселение', `
        Resepsiyonist: Hoş geldiniz! Nasıl yardım edebilirim?
        —: Здравствуйте. У меня есть бронь. = Merhaba. Rezervasyonum var // Hoş bulduk. Rezervasyonum var // İyi günler. Rezervasyonum var
        Resepsiyonist: Pasaportunuzu alabilir miyim?
        —: Конечно, пожалуйста. Завтрак включён? = Tabii, buyurun. Kahvaltı dahil mi // Buyurun. Kahvaltı dahil mi
        Resepsiyonist: Evet, dahil. Sekizden ona kadar.
        —: Какой пароль от интернета? = İnternet şifresi ne // İnternetin şifresi ne
        Resepsiyonist: Kartınızda yazıyor. Odanız dördüncü katta.
        —: Можно ещё одно полотенце? = Bir havlu daha alabilir miyim // Bir havlu daha alabilir miyim lütfen`),
    ] },
    { t: 'В кафе и ресторане', note: 'g:tr 6, g:ear 3', s: [
      w(`menü = Меню
        sipariş = Заказ ; sipariş vermek
        içecek = Напиток
        salata = Салат
        balık = Рыба
        tavuk = Курица
        pilav = Плов, рис
        mercimek = Чечевица ; mercimek çorbası
        çatal = Вилка
        kaşık = Ложка
        bıçak = Нож
        kenar = Край ; pencere kenarı, у окна
        bahşiş = Чаевые
        ellerinize sağlık = Спасибо повару (букв. «здоровья вашим рукам»)`),
      rule('Широкое время в разговоре', `
        Широкое время, или аорист, образуют аффиксы *-r, -ar/-er* и *-ır*. Оно обозначает общее свойство, готовность и предложение. На этом уровне важны формы, которые звучат за столом.
        | Глагол | Я | Вы | Вопрос
        | *almak* | *alırım* | *alırsınız* | *ne alırsınız?*
        | *istemek* | *isterim* | *istersiniz* | *ister misiniz?*
        | *içmek* | *içerim* | *içersiniz* | *ne içersiniz?*
        Официант спрашивает *ne alırsınız?*, гость отвечает *… alırım*. *Çay ister misiniz?* это предложение, *çay istiyor musunuz?* вопрос о желании в данную минуту.
        # Отрицание
        Отрицательный аорист особый: *-mam, -mazsın, -maz*: *istemem* «не хочу, не стану», *olmaz* «не пойдёт, нельзя».
        # Знакомые формы
        *Teşekkür ederim, rica ederim, görüşürüz, olur* всё это тоже широкое время.
        ! Кофе и сорок лет
        ! О турецком кофе говорят: *bir fincan kahvenin kırk yıl hatırı vardır*, «у чашки кофе сорок лет памяти». Угощение обязывает помнить добро. Сахар кладут при варке, поэтому официант спросит заранее: *sade* «без сахара», *orta* «средне» или *şekerli* «сладкий».`),
      d('За столом', 14, 'g:gap,lem,fix,tr'),
      d('Заказ', 12, 'g:tr,ord r a:gap'),
      cloze('В рыбном ресторане', 'Элиф и Мурат ужинают в рыбном ресторане. Выберите слово или поставьте глагол в нужную форму.', `
        Garson: Hoş geldiniz! Buyurun, {menü|hesap|bahşiş}. Ne {alırsınız:almak}?
        Elif: Ben bir mercimek çorbası ve balık {alırım|alırsınız|alıyor}.
        Murat: Ben balık yemiyorum. Tavuk var {mı|mi|mu}?
        Garson: Tabii. Tavuk ve {pilav|çatal|havlu} çok güzel. Ne {içersiniz|içerim|içtim}?
        Elif: İki su, {lütfen|buyurun|afiyet}. Bir {kaşık|bavul|kart} daha alabilir {miyim|misiniz|mi}?
        Garson: Hemen {getiriyorum:getirmek}. {Afiyet|Geçmiş|Ellerinize} olsun!`),
    ] },
    { t: 'Когда что-то пошло не так', note: 'n:tr 4, e:tr 4, big:tr 3, big:ear 2', s: [
      w(`bagaj = Багаж
        transfer = Трансфер
        uçuş = Рейс
        gecikmek = Задерживаться, опаздывать
        kayıp = Потерянный, пропал
        bozuk = Сломанный
        sorun = Проблема
        değiştirmek = Менять, заменить
        balkon = Балкон
        bağlanmak = Подключаться
        polis = Полиция, полицейский
        yolculuk = Путешествие, поездка
        özür dilerim = Прошу прощения
        mağaza = Магазин (одежды, техники)`),
      rule('Невозможность и обзор времён', `
        # Не могу
        Отрицание возможности образует особый аффикс *-(y)ama-/-(y)eme-*, части *bil* в нём нет. Перед *-yor* гласная сужается, как в обычном отрицании.
        | Не делаю | Не могу
        | *bulmuyorum* не нахожу | *bulamıyorum* не могу найти
        | *açmıyorum* не открываю | *açamıyorum* не могу открыть
        | *gelmiyorum* не прихожу | *gelemiyorum* не могу прийти
        Прошедшее строится так же: *bulamadım* «я не смог найти».
        # Глагольная система курса
        | Форма | Аффикс | *gelmek*, «я»
        | настоящее | *-ıyor* | *geliyorum*
        | будущее | *-(y)acak* | *geleceğim*
        | прошедшее | *-dı* | *geldim*
        | широкое | *-r* | *gelirim*
        | желательное | *-(y)ayım* | *geleyim*
        | долженствование | *-malı* | *gelmeliyim*
        | возможность | *-(y)abil* | *gelebilirim*
        Порядок аффиксов постоянен: основа, отрицание или возможность, время, лицо. По нему можно разобрать любую форму: *gel-e-me-di-k* «мы не смогли прийти».`),
      d('Не могу', 14, 'n:gap,lem,fix,tr'),
      d('Проблемы в пути', 14, 'e:lem,fix,tr p r n:ord'),
      d('Длинные фразы', 7, 'big:tr'),
      tab('Одна основа, пять форм', 'Впишите форму «я».', ['Форма', 'yapmak', 'gitmek'], [['делаю, иду', '?yapıyorum', '?gidiyorum'], ['буду', '?yapacağım', '?gideceğim'], ['сделал, пошёл', '?yaptım', '?gittim'], ['могу', '?yapabilirim', '?gidebilirim'], ['не могу', '?yapamıyorum', '?gidemiyorum']]),
      dlg('Диалог: где мой чемодан', `
        Görevli: Buyurun, bir sorun mu var?
        —: Да, я не могу найти свой чемодан. = Evet, bavulumu bulamıyorum // Evet, ben bavulumu bulamıyorum
        Görevli: Hangi uçuşla geldiniz?
        —: Я прилетел из Минска, самолёт задержался. = Minsk'ten geldim, uçak gecikti // Minsk'ten geldim. Uçak gecikti // Minsk uçağıyla geldim, uçak gecikti
        Görevli: Bavulunuz nasıl?
        —: Большой и синий. Вы можете мне помочь? = Büyük ve mavi. Bana yardım edebilir misiniz // Büyük ve mavi. Yardım edebilir misiniz
        Görevli: Tabii. Telefon numaranızı alabilir miyim?`),
      text('Чтение: первый день в Анталье', `
        Dün Antalya'ya geldik. Uçağımız iki saat gecikti, ama transfer şoförü bizi bekledi. Kırk dakikada otele geldik. Rezervasyonumuzda deniz manzaralı bir oda vardı, ama bize küçük bir oda verdiler. Klima da bozuktu!
        «Affedersiniz, odamızı değiştirebilir misiniz?» dedim. Resepsiyonist özür diledi ve bize daha büyük bir oda verdi. Şimdi balkonda oturuyoruz, çay içiyoruz. Yarın eski şehri gezeceğiz, akşam balık yiyeceğiz. Tatil çok güzel başladı!`, `
        Uçak ne kadar gecikti? => İki saat. | Kırk dakika. | İki gün.
        İlk odada ne sorun vardı? => Klima bozuktu. | Su yoktu. | Kapı bozuktu.
        Resepsiyonist ne yaptı? => Daha büyük bir oda verdi. | Klima getirdi. | Polisi aradı.
        Yarın ne yapacaklar? => Eski şehri gezecekler. | Eve dönecekler. | Denizde yüzecekler.`),
      free('Большой рассказ', 'Последнее задание курса: расскажите о поездке целиком. Кто вы и откуда, как доехали, какой был отель, что ели, что пошло не так, что будете делать дальше. 12–15 фраз, используйте прошедшее, настоящее и будущее время.', 'Ben Anna, Minskliyim. Geçen hafta uçakla Türkiye’ye geldim. Havalimanından otobüse bindim. Otelim küçük ama çok temiz. Odam üçüncü katta, deniz manzaralı. İlk gün bavulumu bulamadım ama polis bana yardım etti. Her sabah peynir ve yumurta yiyorum, çay içiyorum. Dün müzeyi gezdim, çok kalabalıktı. Akşam lokantada balık yedim, harikaydı. Garsonla Türkçe konuştum! Bugün biraz yorgunum, başım ağrıyor. Yarın dinleneceğim ve hediye alacağım. Cuma günü eve döneceğim. Gelecek yıl tekrar gelmek istiyorum.'),
    ] },
  ],
  test: 'big:tr t a:lem,fix,tr n:lem,fix,tr g:lem,fix,tr o:lem,fix,tr e:fix,tr p r',
});
})();
