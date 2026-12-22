// Уход (когти, зубы, вычёсывание, уши, купание) и чистота (миски, игрушки, лежанка, амуниция),
// социализация («Новое для Батончика»)
// и «Если потерялся» — списки, подсчёты и картинка-объявление.

import { escapeHtml } from './md.js';
import { dayTitle, plural } from './diary.js';
import { daysBetween } from './passport.js';

// ---------- Уход ----------

// every — раз в сколько дней напоминать по умолчанию (0 — не напоминать); card — тренировка с подробностями,
// tip — совет «Практики». home — чистота дома и вещей: в паспорте отдельной карточкой «Чистота», в сводку для ветеринара не идёт.
// id не меняем: по ним хранятся отметки (и они перечислены в firestore.rules)
const CLEAN_TIP = 'chistota-miski-igrushki-lezhanka';
export const CARE_ITEMS = [
  { id: 'nails', icon: '✂️', name: 'Когти', every: 14, what: 'подстричь или подпилить', card: 'kogti' },
  { id: 'teeth', icon: '🪥', name: 'Зубы', every: 2, what: 'почистить', card: 'chistka-zubov-i-smena-zubov' },
  { id: 'brush', icon: '🖌️', name: 'Вычёсывание', every: 3, what: 'вычесать: у аусси густой подшёрсток, колтуны — за ушами, на штанах и под мышками', card: 'vychesyvanie' },
  { id: 'ears', icon: '👂', name: 'Уши', every: 7, what: 'осмотреть: чистые, без запаха и покраснения', card: 'day-posmotryu' },
  { id: 'bath', icon: '🛁', name: 'Купание', every: 0, what: 'только когда испачкался: частое мытьё сушит кожу', card: 'myte' },
  { id: 'bowls', icon: '🥣', name: 'Миски', every: 1, home: true, tip: CLEAN_TIP,
    what: 'вымыть горячей водой с моющим средством и вытереть насухо: миску для еды — после каждого кормления, для воды — каждый день, и налить свежей воды, а не доливать' },
  { id: 'bowls-deep', icon: '♨️', name: 'Миски: дезинфекция', every: 7, home: true, tip: CLEAN_TIP,
    what: 'посудомоечная машина на горячей программе или, после мытья, облить кипятком (стальную и керамическую миску). Миску с трещинами или глубокими царапинами — заменить' },
  { id: 'toys', icon: '🧸', name: 'Игрушки', every: 7, home: true, tip: CLEAN_TIP,
    what: 'резиновые и пластиковые — горячей водой с моющим средством или в посудомойке, мягкие — в стиральной машине. Порванные и разгрызенные на куски — выбросить' },
  { id: 'bed', icon: '🛏️', name: 'Лежанка и пледы', every: 7, home: true, tip: CLEAN_TIP,
    what: 'постирать чехол лежанки и пледы на горячей программе (если позволяет ярлык), пропылесосить место, где он спит, и клетку' },
  { id: 'gear', icon: '🦮', name: 'Поводок и шлейка', every: 30, home: true, tip: CLEAN_TIP,
    what: 'постирать в тёплой воде с мылом и высушить: на них уличная грязь, реагенты и слюна. Зимой — чаще' },
  { id: 'food-box', icon: '🫙', name: 'Контейнер для корма', every: 30, home: true, tip: CLEAN_TIP,
    what: 'перед новой пачкой вымыть и высушить. Корм удобнее держать прямо в пакете внутри контейнера: на пакете срок годности и номер партии' },
];
export const EVERY_OPTIONS = [0, 1, 2, 3, 7, 10, 14, 21, 30, 60, 90];
export const everyText = (n) => (!n ? 'не напоминать' : n === 1 ? 'каждый день' : `раз в ${n} ${plural(n, 'день', 'дня', 'дней')}`);

// Состояние пункта: когда делали в последний раз, сколько дней прошло, пора ли
export function careState(item, data, today) {
  const log = (data && data.log) || [];
  const every = data && data.every != null ? data.every : item.every;
  const last = log.filter((d) => d <= today).pop() || '';
  const days = last ? daysBetween(last, today) : null;
  const due = !!every && (days == null || days >= every);
  return { last, days, every, due, log };
}

export const daysAgoText = (days) => (days == null ? 'ещё не отмечали' : days === 0 ? 'сегодня'
  : days === 1 ? 'вчера' : `${days} ${plural(days, 'день', 'дня', 'дней')} назад`);

// Что пора сделать — для главной: просроченное, начиная с самого давнего
export function careDue(care, today) {
  return CARE_ITEMS.map((item) => ({ item, st: careState(item, care[item.id], today) }))
    .filter(({ st }) => st.due && st.last)
    .sort((a, b) => b.st.days / b.st.every - a.st.days / a.st.every);
}

// ---------- Социализация ----------

export const REACTIONS = {
  calm: { icon: '😌', label: 'Спокойно' },
  alert: { icon: '👀', label: 'Насторожился' },
  scared: { icon: '😟', label: 'Испугался' },
};

// Список нового для щенка в городе. id не меняем: по ним хранятся отметки.
// Пункты чек-листа социализации Екатерины Усовой (заметки в «Практике») — те же пункты: отметка общая
export const SOCIAL_GROUPS = [
  { title: 'Люди', items: [
    ['beard', 'Мужчина с бородой'], ['hood', 'Люди в капюшонах и шапках'], ['glasses', 'Тёмные очки, маска на лице'],
    ['toddlers', 'Малыши'], ['schoolkids', 'Школьники с рюкзаками'], ['elderly', 'Пожилой человек с палочкой'],
    ['uniform', 'Люди в форме и ярких жилетах'], ['umbrella', 'Раскрытый зонт'], ['runners', 'Бегуны'],
    ['suitcase', 'Чемодан на колёсиках'], ['guests', 'Гости дома'],
    ['babies', 'Младенцы'], ['kids', 'Дети'], ['teens', 'Подростки'], ['adults', 'Взрослые'], ['women', 'Женщины'], ['men', 'Мужчины'],
    ['hats', 'В шляпах, кепках'], ['masks', 'В масках'], ['costumes', 'В костюмах'], ['raincoats', 'В дождевиках'],
    ['bags', 'С пакетом или большой сумкой в руках'], ['crutches', 'На костылях'], ['walker', 'С ходунками'],
    ['wheelchair', 'В инвалидном кресле'], ['cyclist', 'Велосипедист, скейтер'], ['skier', 'Лыжник'],
  ] },
  { title: 'Транспорт и техника', items: [
    ['tram', 'Трамвай рядом'], ['bus', 'Автобус на остановке'], ['car', 'Поездка на машине'],
    ['scooter', 'Самокаты и велосипеды'], ['skateboard', 'Скейтборд и ролики'], ['stroller', 'Детская коляска'],
    ['truck', 'Мусоровоз и грузовик'], ['snowplow', 'Снегоуборочная техника'], ['motorcycle', 'Мотоцикл'], ['lift', 'Лифт'],
    ['car-watch', 'Автомобиль: наблюдать со стороны'], ['boat', 'Лодка'], ['train', 'Поезд'], ['tractor', 'Трактор'], ['cart', 'Тележка'],
    ['bicycle', 'Велосипед'], ['ride-ground', 'Поездка на наземном транспорте'], ['metro', 'Метро'], ['escalator', 'Эскалатор'],
  ] },
  { title: 'Звуки', items: [
    ['construction', 'Стройка и перфоратор'], ['siren', 'Сирена скорой и полиции'], ['thunder', 'Гроза'],
    ['fireworks', 'Салют и петарды', 'salyuty-i-novyy-god'], ['vacuum', 'Пылесос'], ['hairdryer', 'Фен'],
    ['doorbell', 'Домофон и звонок в дверь'], ['bark-door', 'Лай собаки за дверью'], ['bang', 'Грохот: упала кастрюля, хлопнула дверь'],
    ['rain', 'Дождь'], ['wind', 'Ветер'], ['music', 'Громкая музыка'], ['kids-noise', 'Крики играющих детей'],
  ] },
  { title: 'Дома: бытовые приборы', items: [
    ['phone', 'Телефон'], ['alarm', 'Будильник'], ['washer', 'Стиральная машина'], ['kitchen', 'Кухонные приборы'],
  ] },
  { title: 'Места и поверхности', items: [
    ['grates', 'Решётки и люки'], ['tiles', 'Скользкий пол: плитка, кафель'], ['stairs', 'Открытые ступеньки'],
    ['underpass', 'Подземный переход'], ['puddles', 'Лужи и мокрый асфальт'], ['snow', 'Снег'],
    ['crowd', 'Многолюдная улица'], ['park', 'Парк в выходной'], ['pet-shop', 'Зоомагазин'], ['cafe', 'Кафе, куда пускают с собаками'],
    ['training-center', 'Учебный центр'], ['groomer', 'Грумерский салон'], ['mall', 'Торговый центр, магазин'],
    ['friends-home', 'Квартира родственников, друзей'], ['dog-park', 'Собачья площадка'], ['countryside', 'Пригород: лес, поле'],
    ['city', 'Городская инфраструктура: мосты, тротуары, улицы'], ['grass', 'Трава сухая и мокрая'], ['ground', 'Грунт утоптанный и мягкий'],
    ['sand', 'Песок'], ['water', 'Вода'], ['pebbles', 'Галька'], ['ice', 'Лёд'], ['wood', 'Дерево'], ['rubber', 'Резина'],
  ] },
  { title: 'Животные', items: [
    ['calm-dog', 'Спокойная взрослая собака'], ['puppy', 'Другой щенок'], ['small-dog', 'Маленькая лающая собака'],
    ['cat', 'Кошка'], ['birds', 'Голуби и вороны'],
    ['dog-sizes', 'Собаки крупнее и мельче щенка'], ['fluffy-dogs', 'Лохматые собаки (шпицы, самоеды)'],
    ['flat-dogs', 'Собаки с плоскими мордами (мопсы, бульдоги)'], ['parrots', 'Попугаи'], ['ducks', 'Утки, гуси'],
    ['small-pets', 'Хомяки, крысы, кролики'], ['horses', 'Лошади'], ['farm', 'Коровы, овцы'],
  ] },
  { title: 'Уход и врач', items: [
    ['vet-visit', 'Ветклиника: зайти просто так'], ['scale', 'Весы в клинике'], ['exam', 'Осмотр ушей, зубов и лап', 'day-posmotryu'],
    ['muzzle', 'Намордник', 'korzinochnyy-namordnik'], ['paws', 'Мытьё лап и полотенце', 'lapy-posle-progulki-i-reagenty'], ['bath', 'Ванна и душ'],
    ['grooming', 'Груминг: расчёсывание, мытьё'], ['nails-trim', 'Стрижка когтей'], ['injection', 'Уколы'],
    ['vet-table', 'Осмотр на столе в ветклинике'], ['thermometer', 'Измерение температуры'], ['gear', 'Амуниция: ошейник, шлейка, поводок'],
  ] },
].map((g) => ({ title: g.title, items: g.items.map(([id, name, card]) => ({ id, name, card: card || '' })) }));

export const SOCIAL_ITEMS = SOCIAL_GROUPS.flatMap((g) => g.items);

// Строка чек-листа социализации («- [ ] Парк») → пункт списка. Совпадает название — тот же пункт;
// иначе — по этой таблице. «Автомобиль» встречается дважды: сначала «наблюдать», потом «ездить»
const CHECKLIST = {
  'ветеринарная клиника': 'vet-visit', 'зоомагазин': 'pet-shop', 'ресторан, кафе': 'cafe', 'парк': 'park',
  'оживлённые места: метро, вокзал, площади': 'crowd', 'мытьё лап': 'paws', 'осмотр пасти и ушей': 'exam', 'намордник': 'muzzle',
  'гроза': 'thunder', 'транспорт: сирены, запуск двигателя': 'siren', 'строительный шум': 'construction', 'фейерверк': 'fireworks',
  'пожилые люди': 'elderly', 'в униформе': 'uniform', 'в солнцезащитных очках': 'glasses', 'в куртке с капюшоном': 'hood',
  'бегун': 'runners', 'щенки': 'puppy', 'взрослые собаки': 'calm-dog', 'котята и взрослые кошки': 'cat',
  'автомобиль': ['car-watch', 'car'], 'автобус': 'bus', 'мопед, мотоцикл': 'motorcycle', 'мусоровоз': 'truck', 'электросамокат': 'scooter',
  'скейтборд': 'skateboard', 'наземный транспорт': 'ride-ground', 'лестничные пролёты': 'stairs', 'лифты': 'lift',
  'асфальт сухой и мокрый': 'puddles', 'снег': 'snow', 'металлическая решётка': 'grates', 'напольные покрытия': 'tiles',
  'фен': 'hairdryer', 'пылесос, швабра': 'vacuum', 'дверной звонок': 'doorbell',
  'лохматые собаки (шпицы, самоеды)': 'fluffy-dogs', 'собаки с плоскими мордами (мопсы, бульдоги)': 'flat-dogs',
};
const normName = (x) => String(x).toLowerCase().replace(/\s+/g, ' ').trim();
// Каждой заметке — свой счётчик повторов (для «Автомобиля»)
export function checklistMapper() {
  const seen = {};
  return (label) => {
    const key = normName(label);
    const hit = CHECKLIST[key];
    if (Array.isArray(hit)) { const n = seen[key] || 0; seen[key] = n + 1; return hit[Math.min(n, hit.length - 1)]; }
    if (hit) return hit;
    const item = SOCIAL_ITEMS.find((x) => normName(x.name) === key);
    return item ? item.id : '';
  };
}

// Свои пункты: id начинается с «my-», название хранится в базе
export const isOwnSocial = (id) => id.startsWith('my-');

export function socialState(data) {
  const log = ((data && data.log) || []).slice().sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const last = log[log.length - 1] || null;
  return { log, last, count: log.length, again: !!last && last.r !== 'calm' };
}

// Отметка за день: одна на пункт, повторное нажатие в тот же день меняет реакцию
export function addReaction(log, day, r) {
  return [...(log || []).filter((x) => x.d !== day), { d: day, r }].sort((a, b) => (a.d < b.d ? -1 : 1));
}

// Сводка: сколько пунктов уже встречали, сколько стоит повторить
export function socialSummary(social) {
  const own = Object.keys(social).filter(isOwnSocial);
  const all = [...SOCIAL_ITEMS.map((x) => x.id), ...own];
  let met = 0;
  let again = 0;
  all.forEach((id) => {
    const st = socialState(social[id]);
    if (st.count) met++;
    if (st.again) again++;
  });
  return { met, again, total: all.length };
}

export function reactionLine(st) {
  if (!st.count) return 'ещё не встречали';
  const r = REACTIONS[st.last.r];
  return `${r.label.toLowerCase()}, ${dayTitle(st.last.d, { day: 'numeric', month: 'long' })}${st.count > 1 ? ` · ${st.count} ${plural(st.count, 'раз', 'раза', 'раз')}` : ''}`;
}

// ---------- Если потерялся ----------

// Шаги на первые часы — коротко, чтобы прочитать на бегу
export const LOST_STEPS = [
  'Не бегите за ним и не кричите: присядьте, позовите спокойно знакомым словом, пошуршите пакетом с лакомством. Испуганная собака от погони убегает дальше.',
  'Один человек остаётся там, где он потерялся, или у подъезда: собаки часто возвращаются на знакомое место.',
  'Отправьте объявление в районные чаты, группы «Потеряшки» вашего района и соседям по дому.',
  'Позвоните в ветклиники и приюты поблизости: туда приносят найденных собак и проверяют чип.',
  'Распечатайте объявления и расклейте в радиусе 1–2 км: у остановок, магазинов, ветклиник, на детских площадках.',
  'Если есть чип — сообщите в базу, где он зарегистрирован, что собака потерялась.',
];

const phonesOf = (lost) => [[lost.name1, lost.phone1], [lost.name2, lost.phone2]]
  .filter(([, p]) => (p || '').trim()).map(([n, p]) => ({ name: (n || '').trim(), phone: p.trim() }));
export const hasLostPhones = (lost) => !!lost && phonesOf(lost).length > 0;

// Строки объявления: заголовок, описание, приметы, телефоны
export function lostLines(pet, lost, age) {
  const p = pet || {};
  const l = lost || {};
  const sex = /сук|девоч/i.test(p.sex || '') ? 'девочка' : /кобел|мальч/i.test(p.sex || '') ? 'мальчик' : '';
  const about = [p.breed, sex, age].filter(Boolean).join(', ');
  return {
    title: 'Потерялась собака',
    name: p.name || 'Батончик',
    about,
    signs: (l.signs || '').trim(),
    chip: (p.chip || '').trim(),
    note: (l.note || '').trim(),
    phones: phonesOf(l),
  };
}

export function lostText(lines) {
  return [
    `${lines.title.toUpperCase()}`,
    `${lines.name} — откликается на кличку.`,
    lines.about,
    lines.signs && `Приметы: ${lines.signs}`,
    lines.chip && `Чип: ${lines.chip}`,
    lines.note,
    lines.phones.length ? `Звоните: ${lines.phones.map((x) => `${x.phone}${x.name ? ` (${x.name})` : ''}`).join(', ')}` : '',
  ].filter(Boolean).join('\n');
}

export function lostPosterHtml(lines, photo) {
  return `<div class="poster">
    <p class="poster-title">${escapeHtml(lines.title)}</p>
    ${photo ? `<img class="poster-photo" src="${escapeHtml(photo)}" alt="">` : '<div class="poster-photo empty">Добавьте фото в паспорте</div>'}
    <p class="poster-name">${escapeHtml(lines.name)} <span>— откликается на кличку</span></p>
    ${lines.about ? `<p class="poster-about">${escapeHtml(lines.about)}</p>` : ''}
    ${lines.signs ? `<p class="poster-signs"><b>Приметы:</b> ${escapeHtml(lines.signs)}</p>` : ''}
    ${lines.chip ? `<p class="poster-chip">Чип: ${escapeHtml(lines.chip)}</p>` : ''}
    ${lines.note ? `<p class="poster-note">${escapeHtml(lines.note)}</p>` : ''}
    <div class="poster-phones">${lines.phones.length ? lines.phones.map((x) => `<p><b>${escapeHtml(x.phone)}</b>${x.name ? ` ${escapeHtml(x.name)}` : ''}</p>`).join('')
      : '<p class="poster-empty">Добавьте телефоны</p>'}</div>
  </div>`;
}

// Картинка-объявление (JPEG): фото сверху, крупно кличка и телефоны — чтобы читалось и в чате, и на столбе
export async function lostPosterImage(lines, photo) {
  const W = 1200;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = (w, px) => `${w} ${px}px "Manrope", "Helvetica Neue", Arial, sans-serif`;
  const picture = photo ? await new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = photo;
  }) : null;
  // Сохраняем весь кадр. Для очень высоких снимков ограничиваем размер холста.
  const scale = picture ? Math.min(W / picture.naturalWidth, 2500 / picture.naturalHeight) : 1;
  const photoWidth = picture ? picture.naturalWidth * scale : W;
  const photoHeight = picture ? picture.naturalHeight * scale : W * 9 / 16;
  const photoTop = 170;

  const X = 50;
  const textLines = [];
  const wrap = (text, f, lh, color = '#111111', maxLines = 3) => {
    g.font = f;
    const addLine = (text) => textLines.push({ text, font: f, height: lh, color });
    const words = String(text).split(/\s+/);
    let line = '';
    let n = 0;
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (g.measureText(t).width > W - 2 * X && line) {
        if (++n >= maxLines) { addLine(`${line}…`); return; }
        addLine(line);
        line = w;
      } else line = t;
    }
    if (line) addLine(line);
  };
  wrap(`${lines.name} — откликается на кличку`, font(800, 64), 76, '#111111', 2);
  if (lines.about) wrap(lines.about, font(600, 40), 52, '#333333', 2);
  if (lines.signs) wrap(`Приметы: ${lines.signs}`, font(500, 36), 48, '#333333', 3);
  if (lines.chip) wrap(`Чип: ${lines.chip}`, font(500, 34), 46, '#555555', 1);
  if (lines.note) wrap(lines.note, font(600, 36), 48, '#c62f24', 2);
  const phones = lines.phones.length ? lines.phones : [{ phone: '', name: '' }];
  let y = photoTop + photoHeight + 70;
  const top = y + textLines.reduce((height, line) => height + line.height, 0) + 10;
  const H = Math.ceil(top + 154 + phones.length * 92);
  c.width = W;
  c.height = H;
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#c62f24';
  g.fillRect(0, 0, W, photoTop);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = font(800, 84);
  g.fillText(lines.title.toUpperCase(), W / 2, 88);
  if (picture) {
    g.drawImage(picture, (W - photoWidth) / 2, photoTop, photoWidth, photoHeight);
  } else {
    g.fillStyle = '#eeeeee';
    g.fillRect(0, photoTop, W, photoHeight);
  }
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  for (const line of textLines) {
    g.font = line.font;
    g.fillStyle = line.color;
    g.fillText(line.text, X, y, W - 2 * X);
    y += line.height;
  }

  // Телефоны — внизу, крупно
  g.fillStyle = '#fff4d6';
  g.fillRect(0, top, W, H - top);
  let py = top + 70;
  g.fillStyle = '#111111';
  g.font = font(700, 38);
  g.fillText('Видели? Позвоните:', X, py);
  py += 84;
  phones.forEach((x) => {
    g.font = font(800, 72);
    g.fillText(x.phone || '—', X, py);
    if (x.name) {
      const w = g.measureText(x.phone || '—').width;
      g.font = font(600, 44);
      g.fillText(x.name, X + w + 28, py);
    }
    py += 92;
  });
  return new Promise((resolve) => c.toBlob((b) => resolve(b), 'image/jpeg', 0.88));
}
