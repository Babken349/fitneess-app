import { config } from '../config.js';
import { api } from './http.js';
import { parseApiDateTime } from '../utils/dates.js';
import { mockGetTestResults, mockCreateTestResult, mockDeleteTestResult } from './tests-mock.js';

const PATH = '/api/v1/study-test-results';
// Максимальный limit у GET /study-test-results (Query le=100).
const SERVER_PAGE_LIMIT = 100;

/**
 * Запись бэкенда (StudyTestResultResponse) -> модель страницы «Тесты».
 * exam_type -> examType, max_score -> maximum, duration_minutes -> durationMinutes,
 * notes -> note, tested_at -> createdAt.
 */
function fromServer(item) {
  return {
    id: item.id,
    examType: item.exam_type,
    subject: item.subject,
    score: item.score,
    maximum: item.max_score,
    durationMinutes: item.duration_minutes ?? null,
    note: item.notes ?? '',
    createdAt: item.tested_at,
  };
}

/** Модель формы -> тело POST (StudyTestResultCreate). */
function toServer({ examType, subject, score, maximum, durationMinutes, note }) {
  return {
    exam_type: examType,
    subject,
    score,
    max_score: maximum,
    duration_minutes: durationMinutes ?? null,
    notes: note ? note : null,
  };
}

const timeOf = (item) => {
  const time = parseApiDateTime(item.createdAt).getTime();
  return Number.isNaN(time) ? 0 : time;
};

/**
 * История результатов, новые сверху. GET /study-test-results отвечает простым массивом
 * без указанного порядка, поэтому берём максимальную страницу и сортируем на клиенте.
 */
export async function getTestResults() {
  if (config.USE_MOCKS) return mockGetTestResults();
  const items = await api.get(PATH, { params: { skip: 0, limit: SERVER_PAGE_LIMIT } });
  if (!Array.isArray(items)) return items;
  return items.map(fromServer).sort((a, b) => timeOf(b) - timeOf(a));
}

/** Новый результат: POST /study-test-results. score и max_score на бэкенде целые числа. */
export async function createTestResult(values) {
  if (config.USE_MOCKS) return mockCreateTestResult(values);
  return fromServer(await api.post(PATH, toServer(values)));
}

/** Реальный API поддерживает DELETE, но не PATCH. */
export async function deleteTestResult(id) {
  if (config.USE_MOCKS) return mockDeleteTestResult(id);
  return api.delete(`${PATH}/${encodeURIComponent(id)}`);
}
