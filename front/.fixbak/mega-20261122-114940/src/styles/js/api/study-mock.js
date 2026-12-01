// MOCK Dev 2: локальные демо-записи учебной подготовки, не база исследования.
// sessionStorage сохраняет историю между обновлениями страницы в одной вкладке.
const STORAGE_KEY = 'vyra.dev2.study.mock.v1';
let fallbackRecords = null;

function initialRecords() {
  const now = Date.now();
  return [
    { id: 'demo-study-2', subject: 'Математика', duration_minutes: 45, concentration: 4, notes: '', created_at: new Date(now).toISOString() },
    { id: 'demo-study-1', subject: 'Физика', duration_minutes: 30, concentration: 3, notes: '', created_at: new Date(now - 86400000).toISOString() },
  ];
}

function readRecords() {
  try {
    const serialized = sessionStorage.getItem(STORAGE_KEY);
    if (serialized === null) {
      const records = fallbackRecords ?? initialRecords();
      writeRecords(records);
      return records.map((item) => ({ ...item }));
    }
    const value = JSON.parse(serialized);
    if (Array.isArray(value)) return value.map((item) => ({ ...item }));
    throw new Error('Некорректные демонстрационные данные');
  } catch {
    if (fallbackRecords === null) fallbackRecords = initialRecords();
    return fallbackRecords.map((item) => ({ ...item }));
  }
}

function writeRecords(records) {
  fallbackRecords = records.map((item) => ({ ...item }));
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Для приватного режима браузера остаётся оперативная память страницы.
  }
}

function createError(status, message) {
  return Object.assign(new Error(message), { status, fieldErrors: {} });
}

/** Получить список демонстрационных занятий: новый результат сначала. */
export async function mockGetStudyEntries({ skip = 0, limit = 10 } = {}) {
  const records = readRecords().sort((a, b) => b.created_at.localeCompare(a.created_at));
  return records.slice(skip, skip + limit);
}

/** Создать демонстрационное занятие. */
export async function mockCreateStudyEntry(payload) {
  const records = readRecords();
  const entry = {
    ...payload,
    id: `demo-study-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    created_at: new Date().toISOString(),
  };
  writeRecords([entry, ...records]);
  return { ...entry };
}

/** Удалить демонстрационное занятие. PATCH для этого API отсутствует. */
export async function mockDeleteStudyEntry(id) {
  const records = readRecords();
  const remaining = records.filter((record) => String(record.id) !== String(id));
  if (remaining.length === records.length) throw createError(404, 'Запись не найдена.');
  writeRecords(remaining);
  return null;
}
