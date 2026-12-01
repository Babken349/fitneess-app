/** Проверка пользовательского ввода для учебного занятия E3. */
export function validateStudyInput({ subject = '', duration = '', concentration = null, notes = '' }) {
  const fieldErrors = {};
  const durationString = String(duration).trim();
  const parsedDuration = Number(durationString);
  if (!/^[0-9]+$/.test(durationString) || !Number.isSafeInteger(parsedDuration) || parsedDuration <= 0) {
    fieldErrors.duration = 'Введи положительную продолжительность.';
  } else if (parsedDuration > 720) {
    fieldErrors.duration = 'Продолжительность не должна превышать 720 минут.';
  }
  if (subject.length > 100) fieldErrors.subject = 'Название предмета не должно превышать 100 символов.';
  if (!Number.isInteger(Number(concentration)) || Number(concentration) < 1 || Number(concentration) > 5) {
    fieldErrors.concentration = 'Выбери значение концентрации от 1 до 5.';
  }
  if (notes.length > 1000) fieldErrors.notes = 'Заметка не должна превышать 1000 символов.';
  return { valid: Object.keys(fieldErrors).length === 0, fieldErrors, durationMinutes: parsedDuration };
}

/** Формирует нейтральное обозначение концентрации без оценки результата. */
export function concentrationLabel(value, max = 5) {
  return Number.isFinite(Number(value)) && value !== null && value !== '' ? `${value} из ${max}` : '—';
}
