import { addDays, mondayOf } from './diary.js';

export const WEEK_MIN = 3;
export const WEEK_MAX = 5;
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export function weekOffset(day) {
  return WEEKDAYS.findIndex((_, i) => addDays(mondayOf(day), i) === day);
}

export function cleanWeekdays(days) {
  return Array.isArray(days) ? [...new Set(days.filter((n) => Number.isInteger(n) && n >= 0 && n < 7))].sort() : [];
}

// Собираем расписание из частоты занятий. Сначала распределяем карточки с большей частотой.
export function planWeek(rows, start = 0) {
  const available = WEEKDAYS.map((_, i) => i).slice(start);
  // При полной неделе оставляем воскресенье свободным. В неполной неделе остаются свободные дни, когда позволяет нагрузка.
  if (!start) available.pop();
  const load = Array(7).fill(0);
  const picks = rows.map(() => []);
  const ordered = rows.map((row, i) => ({ i, sessions: Math.min(available.length, row.sessions) }));
  let total = ordered.reduce((sum, row) => sum + row.sessions, 0);
  while (total > available.length * 2) {
    ordered.sort((a, b) => b.sessions - a.sessions || b.i - a.i);
    ordered[0].sessions--;
    total--;
  }
  ordered.sort((a, b) => b.sessions - a.sessions || a.i - b.i);
  for (const { i, sessions } of ordered) {
    const days = picks[i];
    while (days.length < sessions) {
      // При равной нагрузке берём день подальше от уже назначенных подходов этой карточки.
      const distance = (day) => Math.min(7, ...days.map((other) => Math.abs(day - other)));
      const options = available.filter((day) => !days.includes(day));
      options.sort((a, b) => load[a] - load[b] || distance(b) - distance(a) || a - b);
      days.push(options[0]);
      load[options[0]]++;
    }
  }
  return rows.map((row, i) => ({ ...row, days: picks[i].sort() }));
}
