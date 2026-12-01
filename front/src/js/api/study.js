import { api } from './http.js';
import { config } from '../config.js';
import { parseApiDateTime } from '../utils/dates.js';
import {
  mockGetStudyEntries,
  mockCreateStudyEntry,
  mockDeleteStudyEntry,
} from './study-mock.js';

const PATH = '/api/v1/study-states';
// Максимальный limit у GET /study-states (Query le=100).
const SERVER_PAGE_LIMIT = 100;

/**
 * Приводит запись бэкенда (StudyStateResponse) к виду, который ждёт интерфейс:
 * время записи бэкенд отдаёт как recorded_at, а карточки читают created_at.
 */
function normalizeStudyEntry(item) {
  return { ...item, created_at: item.recorded_at ?? item.created_at };
}

const timeOf = (item) => {
  const time = parseApiDateTime(item.created_at).getTime();
  return Number.isNaN(time) ? 0 : time;
};

/**
 * История занятий. GET /study-states отвечает простым массивом, порядок в схеме не указан,
 * поэтому берём максимальную страницу, сортируем новые сверху и режем skip/limit на клиенте.
 */
export async function getStudyEntries({ skip = 0, limit = 10 } = {}) {
  if (config.USE_MOCKS) return mockGetStudyEntries({ skip, limit });
  const items = await api.get(PATH, { params: { skip: 0, limit: SERVER_PAGE_LIMIT } });
  if (!Array.isArray(items)) return items;
  return items.map(normalizeStudyEntry).sort((a, b) => timeOf(b) - timeOf(a)).slice(skip, skip + limit);
}

/**
 * Новое занятие: POST /study-states.
 * Поля бэкенда (StudyStateCreate): concentration 1–5 (обязательно), subject (до 100 символов),
 * duration_minutes 1–720, notes (до 1000); energy, fatigue и motivation необязательны и здесь не отправляются.
 */
export async function createStudyEntry(payload) {
  if (config.USE_MOCKS) return mockCreateStudyEntry(payload);
  const body = {
    concentration: payload.concentration,
    subject: payload.subject ?? '',
    duration_minutes: payload.duration_minutes ?? null,
    notes: payload.notes ? payload.notes : null,
  };
  return normalizeStudyEntry(await api.post(PATH, body));
}

/** Удаление: API поддерживает DELETE, но не PATCH. */
export async function deleteStudyEntry(id) {
  if (config.USE_MOCKS) return mockDeleteStudyEntry(id);
  return api.delete(`${PATH}/${encodeURIComponent(id)}`);
}
