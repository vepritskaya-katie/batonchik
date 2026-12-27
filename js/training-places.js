// Контексты проверены по шагам каждой карточки из каталога. Ключи home, yard и street
// сохраняют прежние отметки там, где их смысл подходит. Новые места отмечаются отдельно.
const HOME = ['home', '🏠', 'Дома'];
const YARD = ['yard', '🌳', 'Во дворе'];
const STREET = ['street', '🏙️', 'Среди отвлечений'];
const GUEST = ['guest', '🏡', 'В гостях'];
const CLINIC = ['clinic', '🩺', 'У ветеринара'];
const GROOMER = ['groomer', '✂️', 'У грумера'];
const WALK = ['walk', '🐾', 'На прогулке'];
const PARK = ['park', '🌳', 'В парке'];
const TRAM_STOP = ['tram-stop', '🚏', 'На остановке'];
const ROAD = ['road', '🚦', 'У дороги'];
const GENERAL = [HOME, YARD, STREET];
const OUTDOORS = [YARD, WALK];

const BY_CARD = {
  // Команды и послушание
  'batonchik-da': GENERAL,
  'ko-mne': GENERAL,
  poydem: GENERAL,
  prohodim: [HOME, ['entrance', '🛗', 'В подъезде и лифте'], ['public-door', '🚪', 'У других дверей и калиток']],
  stoy: GENERAL,
  ryadom: GENERAL,
  'provisshiy-povodok': GENERAL,
  oglyadki: GENERAL,
  menyaemsya: GENERAL,
  ostav: GENERAL,
  nelzya: GENERAL,
  'nyuhay-i-beri': GENERAL,
  mozhno: [HOME, GUEST],
  bup: GENERAL,
  berezhno: GENERAL,
  finish: [HOME, GUEST, YARD],
  'protokol-rasslableniya': GENERAL,
  'spokoyno-poka-my-edim': [HOME, GUEST],
  sidet: GENERAL,
  lezhat: GENERAL,
  zhdat: GENERAL,
  doroga: [HOME, YARD, ROAD],
  perehod: [['practice', '📍', 'На учебной площадке'], ['crossing', '🚦', 'На пешеходном переходе']],
  // Привыкание, уход и жизнь
  'posmotri-na-eto': [HOME, TRAM_STOP],
  'spokoynoe-nablyudenie-za-golubyami': OUTDOORS,
  'spokoynaya-reakciya-na-koshek': OUTDOORS,
  'tramvay-tesnye-mesta-ostanovka-i-poezdka': [TRAM_STOP, ['tram', '🚋', 'В трамвае']],
  'poezda-mcd-elektrichki-i-mck': [['station', '🚉', 'На станции'], ['train', '🚆', 'В поезде']],
  ischi: [HOME, YARD, PARK],
  'kletka-svobodno': [HOME, GUEST],
  'vyhod-iz-podezda-i-lifta': [
    ['home', '🏢', 'В своём подъезде и лифте'],
    ['guest', '🛗', 'В другом подъезде и лифте'],
  ],
  'vyhod-iz-mashiny-po-signalu': [['car', '🚗', 'На знакомой парковке'], ['new-parking', '🅿️', 'На другой парковке']],
  'tualet-ot-pelenki-k-ulice': OUTDOORS,
  'ohrana-resursov': [HOME],
  'dobavka-u-miski': [HOME],
  derzhalka: [HOME],
  'ruki-u-mordy-i-uhod': [HOME, CLINIC],
  'day-posmotryu': [HOME, CLINIC, GROOMER],
  'chetyre-lapy-na-polu': GENERAL,
  'na-ruchki': GENERAL,
  'korzinochnyy-namordnik': GENERAL,
  'ostavatsya-odnomu': [HOME],
  'lapy-posle-progulki-i-reagenty': [HOME, GUEST],
  myte: [HOME, GROOMER],
  vychesyvanie: [HOME, GROOMER],
  kogti: [HOME, GROOMER],
  'chistka-zubov-i-smena-zubov': [HOME],
  'salyuty-i-novyy-god': [HOME, GUEST],
  'odezhda-dozhdevik-i-kombinezon': [HOME, YARD, WALK],
  'botinki-i-noski': [HOME, YARD, WALK],
  // Общение с другими собаками
  'podbor-sposobov-uspokoitsya': [HOME, YARD, WALK],
  'test-na-soglasie': [YARD, PARK],
  'parallelnye-progulki': [YARD, WALK, PARK],
  'vezhlivoe-znakomstvo-i-vyhod-iz-kontakta': [YARD, WALK, PARK],
  'upravlyaemye-pauzy-v-igre': [YARD, PARK],
  'neytralnost-k-drugim-sobakam': [YARD, WALK, STREET],
  'spokoynye-vstrechi-s-sobakami': [YARD, WALK, PARK],
  'pattern-igra-1-2-3': [HOME, YARD, WALK],
  'vosstanovlenie-posle-vozbuzhdeniya': [YARD, WALK, PARK],
  'samostoyatelnoe-prekraschenie-kontakta': [YARD, PARK],
  'stop-igra': [HOME, YARD],
  // Спокойствие и саморегуляция
  'spokoystvie-na-lezhanke': [HOME, GUEST],
  'spokoynaya-reakciya-na-obyatiya': [HOME, GUEST],
  'privykanie-k-neobychnym-dvizheniyam': [HOME, GUEST],
  'spokoynoe-nablyudenie-za-bytovymi-delami': [HOME, GUEST],
  'pooschrenie-samostoyatelnogo-otdyha': [HOME, GUEST],
};

export function trainingPlaces(cardId) {
  return Object.hasOwn(BY_CARD, cardId) ? BY_CARD[cardId] : GENERAL;
}
