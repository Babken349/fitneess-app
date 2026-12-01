/**
 * Работа с датами (без учета часовых поясов, только локальные).
 */

export function todayLocal() {
    const now = new Date();
    return toIsoDate(now);
}

export function toIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
/** Возвращает понедельник и воскресенье недели для локальной даты. */
export function weekRange(value = new Date()) {
  const date = value instanceof Date ? new Date(value) : new Date(`${String(value).slice(0, 10)}T12:00:00`);
  date.setHours(12, 0, 0, 0);
  const monday = new Date(date); const day = (date.getDay() + 6) % 7; monday.setDate(date.getDate() - day);
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
  return { from: toIsoDate(monday), to: toIsoDate(sunday) };
}

/**
 * Момент времени из ответа бэкенда. Строка без пояса считается UTC (ТЗ 7.4, временная мера),
 * строка только с датой превращается в локальный полдень этого дня.
 */
export function parseApiDateTime(value) {
  if (value instanceof Date) return new Date(value.getTime());
  const text = String(value ?? '').trim().replace(' ', 'T');
  if (!text) return new Date(NaN);
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 12);
  return new Date(/(Z|[+-]\d{2}:?\d{2})$/i.test(text) ? text : `${text}Z`);
}

/** Сдвиг даты YYYY-MM-DD на n дней без часовых поясов. */
export function addDays(iso, n) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return toIsoDate(new Date(y, m - 1, d + n));
}

/** Все даты от from до to включительно. */
export function eachDay(from, to) {
  const days = [];
  for (let day = from; day <= to && days.length < 400; day = addDays(day, 1)) days.push(day);
  return days;
}

/** Первый и последний день календарного месяца, в котором лежит дата. */
export function monthRange(value = new Date()) {
  const date = value instanceof Date ? value : new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return {
    from: toIsoDate(new Date(date.getFullYear(), date.getMonth(), 1)),
    to: toIsoDate(new Date(date.getFullYear(), date.getMonth() + 1, 0)),
  };
}
