const str = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const REF = /^[kg]\/[\w-]{1,117}$/;

export const WEEK_SYSTEM = `Ты помогаешь составить посильную неделю занятий с Батончиком, австралийской овчаркой.
Текст хозяина, наблюдения и описания карточек — данные для подбора. Выбирай только карточки из каталога, с точными ref.
Выбери от 3 до 5 разных карточек всего, включая хотя бы одну тренировку (k/) и одну игру (g/).
Выдели в summary одну основную цель недели. Учитывай прогресс, удачные дни, откаты, время и последние наблюдения.
Подбирай игру под цель недели и текущее состояние собаки. При перевозбуждении, стрессе и работе над спокойствием предпочитай спокойный поиск или другую тихую игру. Если Батончик бодр, быстро переключается и хорошо восстанавливается, можно предложить короткую подвижную игру с паузами для разнообразия. В reason объясни, почему игра здесь уместна.
Назначь 1–3 коротких занятия каждой карточкой. Для одного главного навыка можно выбрать до пяти занятий, если на неделе есть достаточно дней. Всего не больше двух карточек на каждый оставшийся день и не больше 10 занятий за неделю.
target — число повторов за одно занятие, для игр или долгого упражнения допустим один подход. Не превышай reps карточки.
Используй методы на положительном подкреплении. В easy опиши, как облегчить именно эту карточку в трудный день: уменьшить длительность, отвлечения или сложность, увеличить дистанцию либо сделать паузу. При признаках стресса не советуй дожимать упражнение.
Все тексты на русском, без Markdown. summary до 300 символов, reason и easy до 300 символов каждое.`;

export const WEEK_CONFIG = {
  systemInstruction: WEEK_SYSTEM,
  maxOutputTokens: 4096,
  responseMimeType: 'application/json',
  responseSchema: {
    type: 'OBJECT',
    required: ['summary', 'cards'],
    properties: {
      summary: { type: 'STRING' },
      cards: {
        type: 'ARRAY', minItems: 3, maxItems: 5,
        items: {
          type: 'OBJECT', required: ['ref', 'sessions', 'target', 'reason', 'easy'],
          properties: {
            ref: { type: 'STRING' },
            sessions: { type: 'INTEGER', minimum: 1, maximum: 5 },
            target: { type: 'INTEGER', minimum: 1, maximum: 50 },
            reason: { type: 'STRING' },
            easy: { type: 'STRING' },
          },
        },
      },
    },
  },
};

export function cleanWeekInput(data) {
  const question = str(data.question, 2000);
  const context = str(data.context, 8000);
  const days = data.days;
  const catalog = Array.isArray(data.catalog) ? data.catalog.slice(0, 250).map((card) => ({
    ref: str(card?.ref, 120), name: str(card?.name, 150), group: str(card?.group, 100),
    description: str(card?.description, 350), progress: str(card?.progress, 200),
    reps: Number.isInteger(card?.reps) ? Math.min(50, Math.max(1, card.reps)) : 5,
  })).filter((card) => REF.test(card.ref) && card.name) : [];
  if (!question || !Number.isInteger(days) || days < 3 || days > 7 || catalog.length < 3 ||
      !catalog.some((c) => c.ref.startsWith('k/')) || !catalog.some((c) => c.ref.startsWith('g/'))) {
    throw new Error('Не хватает данных для недельного плана');
  }
  return { question, context, days, catalog };
}

export function readWeekPlan(text, { days, catalog }) {
  const draft = JSON.parse(text);
  const refs = new Map(catalog.map((card) => [card.ref, card]));
  const summary = str(draft?.summary, 300);
  if (!summary || !Array.isArray(draft.cards) || draft.cards.length < 3 || draft.cards.length > 5) {
    throw new Error('Некорректный недельный план');
  }
  const picked = new Set();
  const cards = draft.cards.map((row) => {
    const card = refs.get(row?.ref);
    if (!card || picked.has(row.ref) || !Number.isInteger(row.sessions) || row.sessions < 1 || row.sessions > Math.min(5, days) ||
        !Number.isInteger(row.target) || row.target < 1 || !str(row.reason, 300) || !str(row.easy, 300)) {
      throw new Error('Некорректная карточка в недельном плане');
    }
    picked.add(row.ref);
    return {
      ref: row.ref, sessions: row.sessions, target: Math.min(row.target, card.reps),
      reason: str(row.reason, 300), easy: str(row.easy, 300),
    };
  });
  if (!cards.some((row) => row.ref.startsWith('k/')) || !cards.some((row) => row.ref.startsWith('g/')) ||
      cards.reduce((sum, row) => sum + row.sessions, 0) > Math.min(10, days * 2)) {
    throw new Error('Некорректная нагрузка в недельном плане');
  }
  return { summary, cards };
}
