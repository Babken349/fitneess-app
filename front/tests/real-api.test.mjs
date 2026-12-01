import test from 'node:test';
import assert from 'node:assert/strict';

// Реальный режим (USE_MOCKS=false): fetch подменён, проверяем URL, метод, заголовки и тело запросов
// против схем бэкенда из frontend-api-docs (StudyStateCreate, StudyTestResultCreate и т.д.).
const store = new Map([['vyra.access', 'ACCESS'], ['vyra.refresh', 'REFRESH']]);
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const calls = [];
let routes = {};
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url, 'http://localhost');
  calls.push({ path: u.pathname, search: u.search, method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : undefined });
  const handler = routes[`${init.method} ${u.pathname}`];
  if (handler === undefined) return new Response(JSON.stringify({ detail: 'nope' }), { status: 404 });
  const result = typeof handler === 'function' ? handler(u) : handler;
  if (result === null) return new Response(null, { status: 204 });
  return new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } });
};
const reset = (r) => { calls.length = 0; routes = r; };

const { config } = await import('../src/js/config.js');
const study = await import('../src/js/api/study.js');
const tests = await import('../src/js/api/tests.js');
const stats = await import('../src/js/api/stats.js');
const research = await import('../src/js/api/research.js');
const workoutsApi = await import('../src/js/api/workouts.js');
const { validateTestInput } = await import('../src/js/pages/tests-utils.js');

test('по умолчанию включён реальный режим', () => {
  assert.equal(config.USE_MOCKS, false);
  assert.equal(config.DEMO_MODE, false);
});

test('study: POST /api/v1/study-states с полями StudyStateCreate и Bearer', async () => {
  reset({ 'POST /api/v1/study-states': { id: 1, concentration: 4, subject: 'Физика', duration_minutes: 45, notes: null, recorded_at: '2026-11-29T10:00:00' } });
  const created = await study.createStudyEntry({ subject: 'Физика', duration_minutes: 45, concentration: 4, notes: '' });
  assert.equal(calls[0].headers.Authorization, 'Bearer ACCESS');
  assert.deepEqual(calls[0].body, { concentration: 4, subject: 'Физика', duration_minutes: 45, notes: null });
  assert.equal(created.created_at, '2026-11-29T10:00:00');
});

test('study: список сортируется по recorded_at, новые сверху, и режется на клиенте', async () => {
  reset({ 'GET /api/v1/study-states': [
    { id: 1, recorded_at: '2026-11-01T10:00:00', concentration: 3 },
    { id: 3, recorded_at: '2026-11-29T10:00:00', concentration: 5 },
    { id: 2, recorded_at: '2026-11-15T10:00:00', concentration: 4 },
  ] });
  const items = await study.getStudyEntries({ skip: 0, limit: 2 });
  assert.deepEqual(items.map((i) => i.id), [3, 2]);
  assert.equal(calls[0].search, '?skip=0&limit=100');
});

test('tests: поля формы превращаются в exam_type/max_score/notes и обратно', async () => {
  reset({
    'POST /api/v1/study-test-results': { id: 7, exam_type: 'ЕГЭ', subject: 'Математика', score: 72, max_score: 100, duration_minutes: null, notes: null, tested_at: '2026-11-29T10:00:00' },
    'GET /api/v1/study-test-results': [
      { id: 1, exam_type: 'ЕГЭ', subject: 'Математика', score: 60, max_score: 100, duration_minutes: 90, notes: 'ок', tested_at: '2026-11-01T10:00:00' },
      { id: 2, exam_type: 'ЕГЭ', subject: 'Математика', score: 72, max_score: 100, duration_minutes: null, notes: null, tested_at: '2026-11-20T10:00:00' },
    ],
  });
  const saved = await tests.createTestResult({ examType: 'ЕГЭ', subject: 'Математика', score: 72, maximum: 100, durationMinutes: null, note: '' });
  assert.deepEqual(calls[0].body, { exam_type: 'ЕГЭ', subject: 'Математика', score: 72, max_score: 100, duration_minutes: null, notes: null });
  assert.equal(saved.maximum, 100);
  const list = await tests.getTestResults();
  assert.deepEqual(list.map((r) => r.id), [2, 1]);
  assert.equal(list[1].note, 'ок');
  assert.equal(list[0].note, '');
});

test('tests: DELETE /api/v1/study-test-results/{id}', async () => {
  reset({ 'DELETE /api/v1/study-test-results/5': null });
  assert.equal(await tests.deleteTestResult(5), null);
  assert.equal(calls[0].method, 'DELETE');
});

test('tests: в реальном режиме баллы только целые (бэкенд принимает int)', () => {
  const valid = { examType: 'ЕГЭ', subject: 'Математика', score: '72,5', maximum: '100', duration: '', note: '' };
  assert.equal(validateTestInput(valid).valid, true);
  const strict = validateTestInput(valid, { integerScores: true });
  assert.equal(strict.valid, false);
  assert.ok(strict.errors.score);
  assert.equal(validateTestInput({ ...valid, score: '72' }, { integerScores: true }).valid, true);
});

test('stats: сводка дня собирается из реальных эндпоинтов', async () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const at = (h, m) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).toISOString();
  reset({
    'GET /api/v1/workout-sessions/me': [
      { id: 10, started_at: at(8, 0), finished_at: at(8, 40) },
      { id: 11, started_at: at(18, 0), finished_at: null },
    ],
    'GET /api/v1/study-states': [
      { id: 1, recorded_at: at(9, 0), subject: 'Физика', concentration: 3, duration_minutes: 30 },
      { id: 2, recorded_at: at(12, 0), subject: '', concentration: 5, duration_minutes: 45 },
    ],
    'GET /api/v1/study-test-results': [{ id: 1, score: 72, max_score: 100, tested_at: at(7, 0) }],
    'GET /api/v1/sleep/': { items: [{ id: 3, sleep_date: today, bedtime: '23:30:00', wake_time: '07:00:00', duration_minutes: 450 }], total: 1, skip: 0, limit: 100 },
  });
  const d = await stats.getDashboardToday();
  assert.equal(d.activity_minutes, 40);
  assert.equal(d.study_minutes, 75);
  assert.equal(d.concentration, 5);
  assert.equal(d.concentration_max, 5);
  assert.deepEqual(d.last_test, { score: 72, max_score: 100, date: today });
  assert.deepEqual(d.sleep, { minutes: 450, date: today, crossed_midnight: true });
  assert.equal(d.records.length, 5); // 2 занятия + 2 тренировки + сон
  assert.ok(d.records.some((r) => r.details === 'идёт сейчас'));
});

test('stats: пустой день даёт null, а не нули', async () => {
  reset({
    'GET /api/v1/workout-sessions/me': [],
    'GET /api/v1/study-states': [],
    'GET /api/v1/study-test-results': [],
    'GET /api/v1/sleep/': { items: [], total: 0, skip: 0, limit: 100 },
  });
  const d = await stats.getDashboardToday();
  assert.equal(d.activity_minutes, null);
  assert.equal(d.study_minutes, null);
  assert.equal(d.concentration, null);
  assert.equal(d.last_test, null);
  assert.equal(d.sleep, null);
  assert.deepEqual(d.records, []);
});

test('stats: активность по дням суммирует завершённые тренировки, пустые дни null', async () => {
  reset({ 'GET /api/v1/workout-sessions/me': [
    { id: 1, started_at: '2026-11-10T10:00:00+00:00', finished_at: '2026-11-10T10:30:00+00:00' },
    { id: 2, started_at: '2026-11-10T10:45:00+00:00', finished_at: '2026-11-10T11:00:00+00:00' },
  ] });
  const r = await stats.getActivityRange({ from: '2026-11-09', to: '2026-11-11' });
  assert.deepEqual(r.items.map((i) => i.minutes), [null, 45, null]);
});

test('research: разделы без эндпоинта в реальном режиме отвечают ошибкой, а не моком', async () => {
  await assert.rejects(() => research.getQuality(), (e) => e.status === 501);
  reset({ 'GET /api/v1/research/analytics/sleep': { sleep_entries: 1 } });
  await research.getSleepAnalytics({ from: '2026-11-01', to: '2026-11-30' });
  assert.equal(calls[0].search, '?date_from=2026-11-01&date_to=2026-11-30');
});

test('research: роль из токена приводится к нижнему регистру', () => {
  const payload = Buffer.from(JSON.stringify({ role: 'Researcher' })).toString('base64url');
  store.set('vyra.access', `h.${payload}.s`);
  assert.equal(research.getRole(), 'researcher');
});

test('workouts: своё упражнение создаётся POST /api/v1/exercises { name }', async () => {
  reset({ 'POST /api/v1/exercises': { id: 55, name: 'Планка', is_archived: false } });
  const created = await workoutsApi.createExercise({ name: 'Планка' });
  assert.deepEqual(calls[0].body, { name: 'Планка' });
  assert.equal(created.id, 55);
});

test('workouts: поиск по названию GET /api/v1/exercises/search/name', async () => {
  reset({ 'GET /api/v1/exercises/search/name': [{ id: 1, name: 'Планка' }] });
  const found = await workoutsApi.searchExercises('Планка');
  assert.equal(calls[0].search, '?name=%D0%9F%D0%BB%D0%B0%D0%BD%D0%BA%D0%B0&skip=0&limit=20');
  assert.equal(found[0].id, 1);
});
