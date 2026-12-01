/** Валидация формы результатов тестов (локальная модель, не контракт API). */

function parseDecimal(value) {
  const text = String(value ?? '').trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(text)) return null;
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

/** Проверяет ввод без предположений об именах полей будущего API. */
export function validateTestInput(input, { integerScores = false } = {}) {
  const errors = {};
  const examType = String(input.examType ?? '').trim();
  const subject = String(input.subject ?? '').trim();
  const score = parseDecimal(input.score);
  const maximum = parseDecimal(input.maximum);
  const durationText = String(input.duration ?? '').trim();
  const durationMinutes = durationText === '' ? null : Number(durationText);
  const note = String(input.note ?? '').trim();

  if (examType.length < 1 || examType.length > 20) {
    errors.examType = 'Укажи тип экзамена (от 1 до 20 символов).';
  }
  if (subject.length < 1 || subject.length > 100) {
    errors.subject = 'Выбери предмет.';
  }
  if (score === null || score < 0) {
    errors.score = 'Введи результат не меньше нуля.';
  }
  if (maximum === null || maximum <= 0) {
    errors.maximum = 'Введи положительный максимум.';
  }
  // Бэкенд (StudyTestResultCreate) принимает score и max_score только целыми.
  if (integerScores && score !== null && !Number.isInteger(score)) {
    errors.score = 'Введи целое число баллов.';
  }
  if (integerScores && maximum !== null && !Number.isInteger(maximum)) {
    errors.maximum = 'Максимум должен быть целым числом.';
  }
  if (!errors.score && score !== null && maximum !== null && score > maximum) {
    errors.score = 'Результат не может превышать максимум.';
  }
  if (durationText !== '' && (!Number.isSafeInteger(durationMinutes) || durationMinutes <= 0)) {
    errors.duration = 'Введи положительную продолжительность в минутах.';
  }
  if (note.length > 1000) {
    errors.note = 'Заметка должна содержать не более 1000 символов.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { examType, subject, score, maximum, durationMinutes, note },
  };
}

/** Процент для графика: позволяет сопоставлять тесты с разным максимумом. */
export function scorePercent(record) {
  const score = Number(record?.score);
  const max = Number(record?.maximum);
  if (!Number.isFinite(score) || !Number.isFinite(max) || max <= 0) return null;
  return Math.max(0, Math.min(100, (score / max) * 100));
}

/** Сравнение только с предыдущим результатом того же типа, предмета и максимума. */
export function comparableDelta(records, current) {
  const prior = records.find((other) =>
    other.id !== current.id &&
    other.subject === current.subject &&
    other.examType === current.examType &&
    Number(other.maximum) === Number(current.maximum) &&
    Date.parse(other.createdAt) < Date.parse(current.createdAt)
  );
  return prior ? Number(current.score) - Number(prior.score) : null;
}

/** Нейтральное отображение числа по правилам локали. */
export function formatResultNumber(value) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value);
}

/** Дата создания: бэкенд может отдать ISO без часового пояса (временно считаем UTC). */
export function normalizeInstant(value) {
  if (typeof value !== 'string' || !value) return null;
  const iso = /(Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`;
  const date = new Date(iso);
  return Number.isNaN(date.valueOf()) ? null : date;
}
