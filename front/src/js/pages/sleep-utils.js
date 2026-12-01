/**
 * Рассчитать длительность сна, учитывая возможный переход через полночь.
 * @param {string} bedtime - HH:MM
 * @param {string} wakeTime - HH:MM
 * @returns {{minutes:number, crossedMidnight:boolean}|null}
 */
export function calculateSleep(bedtime, wakeTime) {
  function toMinutes(value) {
    if (!/^\d{2}:\d{2}$/.test(value)) return null;
    const [h, m] = value.split(':').map(Number);
    if (h > 23 || m > 59) return null;
    return h * 60 + m;
  }

  const start = toMinutes(bedtime);
  const end = toMinutes(wakeTime);
  if (start === null || end === null) return null;
  const crossedMidnight = start > end;
  return { minutes: crossedMidnight ? 1440 - start + end : end - start, crossedMidnight };
}

/**
 * Только дата без часового пояса. Не используем new Date('YYYY-MM-DD').
 * После появления formatDayMonth в общем format.js заменить локальную функцию.
 */
export function sleepDateLabel(iso, previousDay = false) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!parts) return '—';
  const d = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), 12);
  if (Number.isNaN(d.valueOf())) return '—';
  if (previousDay) d.setDate(d.getDate() - 1);
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(d);
}

/** Дата для отображения в поле, без сдвигов по часовому поясу. */
export function sleepFullDateLabel(iso) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!parts) return '—';
  const d = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), 12);
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}
