import { parseApiDateTime } from './dates.js';

/**
 * Форматирование данных.
 * Все числа и даты в проекте проходят только через эти функции.
 */

export function formatMinutes(minutes) {
    if (minutes < 60) return `${minutes} мин`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m === 0 ? `${h} ч` : `${h} ч ${m} мин`;
}

export function formatKg(kg) {
    return `${kg.toString().replace('.', ',')} кг`;
}

export function formatSigned(value, unit) {
    const sign = value > 0 ? '+' : value < 0 ? '\u2212' : ''; // U+2212
    const absVal = Math.abs(value).toString().replace('.', ',');
    return `${sign}${absVal} ${unit}`;
}

export function formatDate(value) {
    // Превращает '2026-10-16' в '16 октября 2026' (ТЗ 6.4: без суффикса «г.»).
    // Строка с одной датой разбирается как локальный день, без сдвига на часовой пояс;
    // время без пояса считается UTC (ТЗ 7.4).
    const d = parseApiDateTime(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
        .replace(/\s*г\.$/, '');
}
/** Форматирует дату без сдвига календарного дня. */
export function formatDayMonth(value) {
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}
/** Форматирует дату с названием дня недели без UTC-сдвига. */
export function formatLongDate(value) {
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Число с запятой: 8.5 даёт «8,5». */
export function formatNumber(value) {
  return String(value).replace('.', ',');
}

/** Часы с запятой: formatHours(7.5) даёт «7,5 ч». */
export function formatHours(hours) {
  return `${formatNumber(Math.round(hours * 10) / 10)} ч`;
}

/** «5 окт»: короткая подпись дня для оси X в режиме «Месяц». */
export function formatDayMonthShort(value) {
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
}

/** «12–18 октября» или «28 сентября – 4 октября»: период по двум датам YYYY-MM-DD. */
export function formatPeriodRange(from, to) {
  const [fy, fm, fd] = String(from).slice(0, 10).split('-').map(Number);
  const [ty, tm] = String(to).slice(0, 10).split('-').map(Number);
  if (fy === ty && fm === tm) return `${fd}–${formatDayMonth(to)}`;
  return `${formatDayMonth(from)} – ${formatDayMonth(to)}`;
}

/** Первая буква заглавная: «пятница, 16 октября» даёт «Пятница, 16 октября». */
export function capitalize(text) {
  const value = String(text ?? '');
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Активность и подготовка показываются только в минутах: «90 мин» (сон остаётся «7 ч 30 мин»). */
export function formatMinutesOnly(minutes) {
    return `${Math.round(minutes)} мин`;
}
