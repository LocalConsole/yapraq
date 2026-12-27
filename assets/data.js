// Narxlar so'mda. d = donaga, o = optom. `oq: 1` = optom narx namuna (kanalda e'lon qilinmagan), do'kon egasi tasdiqlashi kerak.
const CONFIG = {
  tg: 'yaprak_homee', tgDeliv: 'yaprak_1414', ch: 'yaprak_home', ig: 'yaprak_home_',
  optomMin: 5, // namuna: nechta tovardan optom narx boshlanadi
  phones: [['Doniyor', '+998 99 085 05 00'], ['Hojimurod', '+998 95 805 25 25'], ['Zarina', '+998 95 805 14 14'], ['', '+998 95 805 13 13'], ['', '+998 95 805 18 18']],
  shops: [['Ippodrom, Qo‘qon bozori', '19/9-do‘kon', 'Ипподром, рынок Коканд', 'магазин 19/9'], ['Qoratosh', '5B', 'Караташ', '5B'], ['Chig‘atoy', 'Nurafshon 7', 'Чигатай', 'Нурафшон 7']],
};

const CATS = [
  ['all', 'Hammasi', 'Все'], ['pastel', 'Pastel', 'Постельное'], ['korpa', 'Ko‘rpa', 'Одеяла'],
  ['adyol', 'Adyol', 'Пледы'], ['gilam', 'Gilam', 'Ковры'], ['yostiq', 'Yostiq', 'Подушки'],
];

// v = ranglar: [uz, ru, mato rangi]. Surat: assets/img/<id>-<tartib>.webp. s = o'lcham variantlari.
const PRODUCTS = [
  { id: 'momiq', c: 'pastel', n: ['Qishki momiq pastel', 'Зимний мягкий комплект'], s: [['2 kishilik', '2-спальный', 280000, 260000]],
    spec: [['Choyshab', 'Простыня', '250 × 250'], ['Ko‘rpa jildi', 'Пододеяльник', '200 × 230'], ['Yostiq jildi, 2 ta', 'Наволочки, 2 шт.', '50 × 70']],
    v: [['Feruza gul', 'Бирюза с цветами', '#0d5763'], ['Ko‘k daraxt', 'Синий лес', '#16256e'], ['Yashil daraxt', 'Зелёный лес', '#0c4a30'], ['Zebra', 'Зебра', '#2b2522'], ['Qora naqsh', 'Чёрный узор', '#15172f'], ['Qizil yurak', 'Красные сердца', '#9c101b'], ['Oq-qora', 'Чёрно-белый', '#4a3f42']] },
  { id: 'velvet', c: 'korpa', oq: 1, n: ['Velvet premium ko‘rpa', 'Одеяло Velvet Premium'], s: [['2 kishilik', '2-спальное', 185000, 170000]],
    spec: [['O‘lchami', 'Размер', '200 × 230'], ['Ustki matosi', 'Верх', 'velvet', 'велюр'], ['Ichi', 'Наполнитель', 'sintepon', 'синтепон']],
    v: [['To‘q ko‘k', 'Тёмно-синий', '#1b2c5e'], ['Xantal', 'Горчичный', '#8d5f22'], ['Zaytun', 'Оливковый', '#4f6630'], ['Kulrang', 'Серый', '#4d4c50'], ['Sut rang', 'Молочный', '#6d675b'], ['Qora', 'Чёрный', '#26262a']] },
  { id: 'shuba', c: 'korpa', oq: 1, n: ['Shuba ko‘rpa', 'Одеяло «Шуба»'], s: [['2 kishilik', '2-спальное', 150000, 138000]], spec: [],
    v: [['Yashil tosh', 'Зелёный камень', '#3f6256'], ['Pushti tosh', 'Розовый камень', '#8a4350'], ['Qoplon', 'Леопард', '#6b4420'], ['Qum rang', 'Песочный', '#75583c'], ['Olcha dog‘', 'Вишнёвые пятна', '#7d3a4c'], ['Oq-kulrang', 'Бело-серый', '#5b5652']] },
  { id: 'adyol', c: 'adyol', oq: 1, n: ['Ikki qavatli qalin adyol', 'Двухслойный толстый плед'], s: [['2 kishilik', '2-спальный', 240000, 225000]],
    spec: [['O‘lchami', 'Размер', '200 × 230'], ['Qavati', 'Слои', '2']],
    v: [['Zumrad', 'Изумруд', '#0c4a48'], ['G‘isht rang', 'Кирпичный', '#7c2f16'], ['Binafsha', 'Фиолетовый', '#43256b'], ['Ko‘k', 'Синий', '#153a86'], ['Shokolad', 'Шоколад', '#4b2b22'], ['Kofe', 'Кофейный', '#6a5140']] },
  { id: 'turk', c: 'korpa', oq: 1, n: ['Mex ko‘rpa, Turkiya modeli', 'Меховое одеяло, турецкая модель'], s: [['2 kishilik', '2-спальное', 175000, 160000]],
    spec: [['O‘lchami', 'Размер', '200 × 230'], ['Matosi', 'Материал', 'mex', 'мех'], ['Ichi', 'Наполнитель', 'sintepon', 'синтепон']],
    v: [['Qizil', 'Красный', '#a3131f'], ['Jigarrang', 'Коричневый', '#3c2620'], ['Kulrang', 'Серый', '#55565c'], ['Krem rang', 'Кремовый', '#7a6a4b']] },
  { id: 'satin', c: 'pastel', oq: 1, n: ['Volanli satin pastel', 'Сатиновый комплект с воланами'], s: [['2 kishilik', '2-спальный', 265000, 245000]],
    spec: [['Matosi', 'Ткань', 'XB satin', 'х/б сатин']],
    v: [['Havorang', 'Голубой', '#416a85'], ['Yalpiz', 'Мятный', '#4f7258'], ['Siren', 'Сиреневый', '#6a5688'], ['Kulrang', 'Серый', '#595961'], ['Sariq', 'Жёлтый', '#84703a']] },
  { id: 'bulut', c: 'korpa', oq: 1, n: ['Bulut ko‘rpa', 'Одеяло «Облако»'], s: [['2 kishilik', '2-спальное', 185000, 170000]], spec: [],
    v: [['Jigarrang', 'Коричневый', '#4a3428'], ['Tutun', 'Дымчатый', '#464b5c'], ['Qaymoq', 'Сливочный', '#6f6653']] },
  { id: 'gilam', c: 'gilam', n: ['Gilam', 'Ковёр'],
    s: [['1 × 3 m', '1 × 3 м', 280000, 280000], ['1 × 4 m', '1 × 4 м', 290000, 290000], ['2 × 3 m', '2 × 3 м', 300000, 300000], ['2,4 × 3,5 m', '2,4 × 3,5 м', 635000, 635000], ['3 × 4 m', '3 × 4 м', 715000, 715000]], spec: [],
    v: [['Ko‘k medalyon', 'Синий медальон', '#1f3f6e'], ['Moviy gul', 'Голубые цветы', '#3a5d86'], ['Olcha medalyon', 'Вишнёвый медальон', '#4b1f2e'], ['Qora-oq', 'Чёрно-белый', '#33323a'], ['Oltin', 'Золотой', '#7c6230'], ['To‘q olcha', 'Тёмная вишня', '#472130']] },
  { id: 'depistap', c: 'pastel', oq: 1, n: ['Depistap pastel', 'Комплект Depistap'], s: [['1 kishilik', '1-спальный', 115000, 105000], ['2 kishilik', '2-спальный', 150000, 140000]], spec: [],
    v: [['Moviy', 'Голубой', '#3f6890'], ['Kofe gul', 'Кофейный с цветами', '#6b5548'], ['Siren gul', 'Сиреневый с цветами', '#665a80'], ['Yalpiz gul', 'Мятный с цветами', '#5b7069'], ['Zaytun gul', 'Оливковый с цветами', '#6f6b2c'], ['Ko‘k gul', 'Синий с цветами', '#3a5378']] },
  { id: 'muslin', c: 'pastel', oq: 1, n: ['Muslin pastel, krujevali', 'Комплект из муслина с кружевом'], s: [['1 kishilik', '1-спальный', 170000, 158000], ['2 kishilik', '2-спальный', 240000, 225000]], spec: [['Matosi', 'Ткань', 'muslin', 'муслин']],
    v: [['Kulrang gul', 'Серый с цветами', '#4a5360'], ['Zaytun gul', 'Оливковый с цветами', '#6b6a50'], ['Jigarrang gul', 'Коричневый с цветами', '#5a473c'], ['Qizil gul', 'Красный с цветами', '#8c2230'], ['Pushti gul', 'Розовый с цветами', '#8a5a5c']] },
  { id: 'gul', c: 'pastel', oq: 1, n: ['Kashta gulli to‘plam', 'Комплект с вышитым цветком'], s: [['2 kishilik', '2-спальный', 550000, 515000]], spec: [],
    v: [['Binafsha', 'Фиолетовый', '#6335a0']] },
  { id: 'yevro', c: 'pastel', oq: 1, old: 750000, n: ['Yevro satin, sovg‘a qutida', 'Комплект из евросатина в подарочной коробке'], s: [['2 kishilik', '2-спальный', 399000, 375000]], spec: [['Matosi', 'Ткань', 'yevro satin', 'евросатин']],
    v: [['Siren', 'Сиреневый', '#7a4a78'], ['Shaftoli', 'Персиковый', '#a0563a'], ['Oq', 'Белый', '#5d5a63'], ['Vanil', 'Ванильный', '#856a3c']] },
  { id: 'kelin', c: 'pastel', oq: 1, n: ['Kelinlar uchun pokrivalo to‘plami', 'Комплект с покрывалом для невесты'], s: [['2 kishilik', '2-спальный', 580000, 545000]], spec: [],
    v: [['Fil suyagi', 'Слоновая кость', '#6b6a4a']] },
  { id: 'barashka', c: 'adyol', oq: 1, n: ['Barashka adyol', 'Плед «Барашек»'], s: [['1 kishilik', '1-спальный', 190000, 175000], ['2 kishilik', '2-спальный', 230000, 215000]], spec: [],
    v: [['Aralash ranglar', 'Разные цвета', '#48607f']] },
  { id: 'yostiq', c: 'yostiq', oq: 1, n: ['Xollofayber yostiq, 1 juft', 'Подушки из холлофайбера, пара'], s: [['70 × 70', '70 × 70', 85000, 78000]], spec: [['Usti', 'Чехол', 'satin', 'сатин'], ['Ichi', 'Наполнитель', 'xollofayber', 'холлофайбер']],
    v: [['Oq', 'Белый', '#1f3d6b']] },
];

const REGIONS = [['Toshkent shahri', 'Ташкент'], ['Toshkent viloyati', 'Ташкентская область'], ['Andijon', 'Андижан'], ['Buxoro', 'Бухара'], ['Farg‘ona', 'Фергана'], ['Jizzax', 'Джизак'], ['Namangan', 'Наманган'], ['Navoiy', 'Навои'], ['Qashqadaryo', 'Кашкадарья'], ['Samarqand', 'Самарканд'], ['Sirdaryo', 'Сырдарья'], ['Surxondaryo', 'Сурхандарья'], ['Xorazm', 'Хорезм'], ['Qoraqalpog‘iston', 'Каракалпакстан']];

// [o'zbekcha, ruscha]. Kirillcha lotinchadan o'zi yasaladi (toCyr).
const T = {
  h1: ['Pastel, ko‘rpa va gilam. Optom va donaga', 'Постельное бельё, одеяла и ковры. Оптом и в розницу'],
  pick: ['Rangini tanlang', 'Выберите цвет'], add: ['Savatga', 'В корзину'], dona: ['Dona', 'Розница'], optom: ['Optom', 'Опт'],
  catalog: ['Katalog', 'Каталог'], shops: ['Do‘konlar', 'Магазины'], cart: ['Savat', 'Корзина'],
  modeD: ['Narxlar donaga', 'Розничные цены'], modeO: ['{n} tadan boshlab optom', 'Опт от {n} шт.'],
  search: ['Qidirish', 'Поиск'], none: ['Bunday tovar topilmadi. Boshqa so‘z bilan qidirib ko‘ring.', 'Ничего не нашлось. Попробуйте другое слово.'],
  colors: ['{n} xil', 'расцветок: {n}'], size: ['O‘lchami', 'Размер'], close: ['Yopish', 'Закрыть'], less: ['Kamaytirish', 'Меньше'], more: ['Ko‘paytirish', 'Больше'],
  empty: ['Savat hozircha bo‘sh', 'Корзина пока пуста'], toCat: ['Katalogga o‘tish', 'Перейти в каталог'],
  till: ['Yana {n} ta qo‘shsangiz, hammasi optom narxda', 'Добавьте ещё {n} шт., и всё будет по оптовой цене'], isOpt: ['Optom narx yoqildi. {s} tejadingiz', 'Действует оптовая цена. Вы экономите {s}'], isOpt0: ['Optom narx yoqildi', 'Действует оптовая цена'],
  total: ['Jami', 'Итого'], sum: ['so‘m', 'сум'], pcs: ['ta', 'шт.'],
  name: ['Ismingiz', 'Ваше имя'], phone: ['Telefon raqamingiz', 'Номер телефона'], region: ['Qayerga yetkazamiz', 'Куда доставить'],
  eName: ['Ismingizni yozing', 'Укажите имя'], ePhone: ['Raqamni to‘liq yozing: 90 123 45 67', 'Введите номер полностью: 90 123 45 67'],
  order: ['Buyurtmani tayyorlash', 'Оформить заказ'], ready: ['Buyurtmani yuboring', 'Отправьте заказ'], readyP: ['Tugmani bossangiz, Telegram ochiladi. Do‘konga shu xabar boradi.', 'Нажмите кнопку, и откроется Telegram. Магазин получит это сообщение.'],
  send: ['Telegram orqali yuborish', 'Отправить в Telegram'], back: ['O‘zgartirish', 'Изменить'], newOrder: ['Yangi buyurtma', 'Новый заказ'],
  visit: ['Do‘konga keling, matoni ushlab ko‘ring', 'Приходите и потрогайте ткань'], hours: ['Har kuni 09:00–22:00, dam olish kunlarisiz', 'Каждый день 09:00–22:00, без выходных'],
  deliv: ['O‘zbekiston bo‘ylab yetkazib beramiz', 'Доставляем по всему Узбекистану'], map: ['Xaritada ochish', 'Открыть на карте'], call: ['Qo‘ng‘iroq qiling', 'Позвоните'],
  demo: ['Web Build tayyorlagan namuna. Suratlar va narxlar @yaprak_home kanalidan, optom narxlarning aksariyati taxminiy.', 'Демо от Web Build. Фото и цены из канала @yaprak_home, большинство оптовых цен примерные.'],
  added: ['{x} savatga solindi', '{x}: добавлено в корзину'], lang: ['Til', 'Язык'], menu: ['Menyu', 'Меню'],
  title: ['Yaprak Home: pastel, ko‘rpa va gilam, optom va donaga', 'Yaprak Home: постельное бельё, одеяла и ковры, оптом и в розницу'],
};

const MAP = { sh: 'ш', ch: 'ч', yo: 'ё', yu: 'ю', ya: 'я', ye: 'е', 'o‘': 'ў', 'g‘': 'ғ', a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', '’': 'ъ', c: 'к', w: 'в' };
const SOFT = { pastel: 'пастель', medalyon: 'медальон', siren: 'сирень', vanil: 'ваниль' }; // yumshoq belgili so'zlar
const toCyr = (s) => s.split(/(@\w+|Yaprak Home|Web Build|Depistap|5B|\{\w\})/).map((part, i) => i % 2 ? part :
  part.replace(/pastel|medalyon|siren|vanil/gi, (m) => { const r = SOFT[m.toLowerCase()]; return m[0] === m[0].toLowerCase() ? r : r[0].toUpperCase() + r.slice(1); })
    .replace(/(^|[^\p{L}‘’])([eE])/gu, (_, p, e) => p + (e === 'e' ? 'э' : 'Э'))
    .replace(/o‘|g‘|yo(?!‘)|sh|ch|yu|ya|ye|[a-z’]/gi, (m) => {
      const r = MAP[m.toLowerCase()]; return r ? (m[0] !== m[0].toLowerCase() ? r.toUpperCase() : r) : m;
    })).join('');

// Inglizcha: kalit o'zbekcha matnning o'zi. Yangi o'zbekcha matn qo'shilsa, shu yerga ham qo'shiladi (sinov.test.mjs tekshiradi).
const EN = {
  // rukn, tovar, o'lcham
  'Hammasi': 'All', 'Pastel': 'Bedding', 'Ko‘rpa': 'Duvets', 'Adyol': 'Blankets', 'Gilam': 'Rugs', 'Yostiq': 'Pillows',
  'Qishki momiq pastel': 'Soft winter bedding set', 'Velvet premium ko‘rpa': 'Velvet Premium duvet', 'Mex ko‘rpa, Turkiya modeli': 'Faux fur duvet, Turkish style', 'Volanli satin pastel': 'Sateen bedding set with ruffles', 'Bulut ko‘rpa': 'Cloud duvet', 'Shuba ko‘rpa': 'Faux fur duvet', 'Ikki qavatli qalin adyol': 'Thick two-layer blanket', 'Depistap pastel': 'Depistap bedding set', 'Muslin pastel, krujevali': 'Muslin bedding set with lace', 'Kashta gulli to‘plam': 'Embroidered flower bedding set', 'Yevro satin, sovg‘a qutida': 'Euro sateen bedding set in a gift box', 'Kelinlar uchun pokrivalo to‘plami': 'Bridal bedspread set', 'Barashka adyol': 'Sherpa blanket', 'Xollofayber yostiq, 1 juft': 'Hollow fibre pillows, pair',
  '1 kishilik': 'Single', '2 kishilik': 'Double',
  // tafsilot
  'Choyshab': 'Sheet', 'Ko‘rpa jildi': 'Duvet cover', 'Yostiq jildi, 2 ta': 'Pillowcases, 2 pcs', 'O‘lchami': 'Size', 'Ustki matosi': 'Outer fabric', 'Ichi': 'Filling', 'Matosi': 'Fabric', 'Usti': 'Cover', 'Qavati': 'Layers',
  'velvet': 'velvet', 'sintepon': 'polyester fibre', 'mex': 'faux fur', 'XB satin': 'cotton sateen', 'muslin': 'muslin', 'yevro satin': 'Euro sateen', 'satin': 'sateen', 'xollofayber': 'hollow fibre',
  // rang
  'Feruza gul': 'Turquoise floral', 'Ko‘k daraxt': 'Blue forest', 'Yashil daraxt': 'Green forest', 'Zebra': 'Zebra', 'Qora naqsh': 'Black pattern', 'Qizil yurak': 'Red hearts', 'Oq-qora': 'Black and white', 'Qora-oq': 'Black and white',
  'To‘q ko‘k': 'Navy', 'Xantal': 'Mustard', 'Zaytun': 'Olive', 'Kulrang': 'Gray', 'Sut rang': 'Milk', 'Qora': 'Black', 'Zumrad': 'Emerald', 'G‘isht rang': 'Brick', 'Binafsha': 'Purple', 'Ko‘k': 'Blue', 'Shokolad': 'Chocolate', 'Kofe': 'Coffee', 'Qizil': 'Red', 'Jigarrang': 'Brown', 'Krem rang': 'Cream', 'Havorang': 'Sky blue', 'Moviy': 'Light blue', 'Yalpiz': 'Mint', 'Siren': 'Lilac', 'Sariq': 'Yellow', 'Tutun': 'Smoke', 'Qaymoq': 'Cream', 'Ko‘k medalyon': 'Blue medallion', 'Moviy gul': 'Light blue floral', 'Olcha medalyon': 'Cherry medallion', 'Oltin': 'Gold', 'To‘q olcha': 'Dark cherry', 'Kofe gul': 'Coffee floral', 'Siren gul': 'Lilac floral', 'Yalpiz gul': 'Mint floral', 'Zaytun gul': 'Olive floral', 'Ko‘k gul': 'Blue floral', 'Kulrang gul': 'Gray floral', 'Jigarrang gul': 'Brown floral', 'Qizil gul': 'Red floral', 'Pushti gul': 'Pink floral', 'Shaftoli': 'Peach', 'Oq': 'White', 'Vanil': 'Vanilla', 'Fil suyagi': 'Ivory', 'Yashil tosh': 'Green stone', 'Pushti tosh': 'Pink stone', 'Qoplon': 'Leopard', 'Qum rang': 'Sand', 'Olcha dog‘': 'Cherry spots', 'Oq-kulrang': 'White and gray', 'Aralash ranglar': 'Assorted colors',
  // manzil
  'Ippodrom, Qo‘qon bozori': 'Ippodrom, Kokand market', '19/9-do‘kon': 'shop 19/9', 'Qoratosh': 'Qoratosh', '5B': '5B', 'Chig‘atoy': 'Chigatoy', 'Nurafshon 7': 'Nurafshon 7',
  'Toshkent shahri': 'Tashkent city', 'Toshkent viloyati': 'Tashkent region', 'Andijon': 'Andijan', 'Buxoro': 'Bukhara', 'Farg‘ona': 'Fergana', 'Jizzax': 'Jizzakh', 'Namangan': 'Namangan', 'Navoiy': 'Navoi', 'Qashqadaryo': 'Kashkadarya', 'Samarqand': 'Samarkand', 'Sirdaryo': 'Syrdarya', 'Surxondaryo': 'Surkhandarya', 'Xorazm': 'Khorezm', 'Qoraqalpog‘iston': 'Karakalpakstan',
  // sahifa matni
  'Pastel, ko‘rpa va gilam. Optom va donaga': 'Bedding, duvets and rugs. Wholesale and retail',
  'Rangini tanlang': 'Choose a color', 'Savatga': 'Add to cart', 'Dona': 'Retail', 'Optom': 'Wholesale', 'Katalog': 'Catalog', 'Do‘konlar': 'Shops', 'Savat': 'Cart',
  'Narxlar donaga': 'Retail prices', '{n} tadan boshlab optom': 'Wholesale from {n} items', 'Qidirish': 'Search', 'Bunday tovar topilmadi. Boshqa so‘z bilan qidirib ko‘ring.': 'Nothing found. Try another word.',
  '{n} xil': '{n} colors', 'Yopish': 'Close', 'Kamaytirish': 'Decrease', 'Ko‘paytirish': 'Increase', 'Savat hozircha bo‘sh': 'Your cart is empty', 'Katalogga o‘tish': 'Go to catalog',
  'Yana {n} ta qo‘shsangiz, hammasi optom narxda': 'Add {n} more to get wholesale prices on everything', 'Optom narx yoqildi. {s} tejadingiz': 'Wholesale price is on. You save {s}', 'Optom narx yoqildi': 'Wholesale price is on',
  'Jami': 'Total', 'so‘m': 'UZS', 'ta': 'pcs', 'Ismingiz': 'Your name', 'Telefon raqamingiz': 'Phone number', 'Qayerga yetkazamiz': 'Deliver to',
  'Ismingizni yozing': 'Enter your name', 'Raqamni to‘liq yozing: 90 123 45 67': 'Enter the full number: 90 123 45 67', 'Buyurtmani tayyorlash': 'Review order', 'Buyurtmani yuboring': 'Send your order',
  'Tugmani bossangiz, Telegram ochiladi. Do‘konga shu xabar boradi.': 'Tap the button to open Telegram. The shop will get this message.', 'Telegram orqali yuborish': 'Send via Telegram', 'O‘zgartirish': 'Edit', 'Yangi buyurtma': 'New order',
  'Do‘konga keling, matoni ushlab ko‘ring': 'Visit us and feel the fabric', 'Har kuni 09:00–22:00, dam olish kunlarisiz': 'Open every day, 09:00–22:00', 'O‘zbekiston bo‘ylab yetkazib beramiz': 'We deliver across Uzbekistan', 'Xaritada ochish': 'Open on the map', 'Qo‘ng‘iroq qiling': 'Call us',
  'Web Build tayyorlagan namuna. Suratlar va narxlar @yaprak_home kanalidan, optom narxlarning aksariyati taxminiy.': 'Demo by Web Build. Photos and prices are from the @yaprak_home channel, most wholesale prices are approximate.',
  '{x} savatga solindi': '{x} added to cart', 'Til': 'Language', 'Menyu': 'Menu', 'Yaprak Home: pastel, ko‘rpa va gilam, optom va donaga': 'Yaprak Home: bedding, duvets and rugs, wholesale and retail',
};

// Savat hisobi: jami dona soni chegaraga yetsa, hamma tovar optom narxda.
function totals(items, min = CONFIG.optomMin) {
  const count = items.reduce((a, i) => a + i.q, 0), optom = count >= min;
  let sum = 0, full = 0;
  for (const i of items) { const s = PRODUCTS.find((p) => p.id === i.id).s[i.s]; sum += s[optom ? 3 : 2] * i.q; full += s[2] * i.q; }
  return { count, optom, sum, saved: full - sum, left: Math.max(0, min - count) };
}
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const phoneOk = (s) => { const d = s.replace(/\D/g, '').replace(/^998(?=\d{9}$)/, ''); return /^[1-9]\d{8}$/.test(d) ? '+998 ' + d.replace(/(..)(...)(..)(..)/, '$1 $2 $3 $4') : ''; };
if (typeof module !== 'undefined') module.exports = { EN, CONFIG, CATS, PRODUCTS, REGIONS, T, toCyr, totals, fmt, phoneOk }; // faqat sinov uchun
