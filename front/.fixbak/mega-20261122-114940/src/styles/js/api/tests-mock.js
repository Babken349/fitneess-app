// MOCK Dev 2. Демо-история тестов: не реальные записи исследования и не схема API.
const STORAGE_KEY = 'vyra.dev2.tests.mock.v1';
let memoryRecords = null;

function seed() {
  return [
    {
      id: 'test-demo-2', examType: 'Пробный экзамен', subject: 'Математика',
      score: 72, maximum: 100, durationMinutes: 90, note: '',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'test-demo-1', examType: 'Пробный экзамен', subject: 'Математика',
      score: 69, maximum: 100, durationMinutes: 90, note: '',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];
}

function clone(value) {
  return value.map((item) => ({ ...item }));
}

function save(records) {
  memoryRecords = clone(records);
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records)); }
  catch { /* Сохраняем локально в памяти, если хранилище недоступно. */ }
}

function read() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return clone(parsed);
    }
  } catch { /* Используем локальное резервное состояние. */ }
  if (memoryRecords) return clone(memoryRecords);
  const initial = seed();
  save(initial);
  return clone(initial);
}

/** История результатов: новая запись выше. */
export async function mockGetTestResults() {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Создаёт запись с сервероподобной датой без выбора даты в форме. */
export async function mockCreateTestResult(values) {
  const entry = {
    ...values,
    id: `test-demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  save([entry, ...read()]);
  return { ...entry };
}

/** Удаление — без PATCH: для исправления нужно создать новую запись. */
export async function mockDeleteTestResult(id) {
  const before = read();
  const after = before.filter((entry) => String(entry.id) !== String(id));
  if (before.length === after.length) {
    throw Object.assign(new Error('Не нашли такую запись. Вернись на главную.'), { status: 404 });
  }
  save(after);
  return null;
}
