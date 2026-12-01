import { api } from './http.js';
import { config } from '../config.js';
import {
  mockGetSleepEntries, mockCreateSleepEntry, mockGetSleepEntry,
  mockUpdateSleepEntry, mockDeleteSleepEntry,
} from './sleep-mock.js';

const PATH = '/api/v1/sleep/'; // ВАЖНО: у сна путь заканчивается на /.

/** Список сна; на бэкенде ответ { items, total, skip, limit }. */
export function getSleepEntries(params = {}) {
  if (config.USE_MOCKS) return mockGetSleepEntries(params);
  // Поддержка GET params зависит от обновления общего http.js Dev 1.
  return api.get(PATH, { params });
}

/** Добавить запись сна. */
export function createSleepEntry(payload) {
  return config.USE_MOCKS ? mockCreateSleepEntry(payload) : api.post(PATH, payload);
}

/** Получить запись сна по ID. */
export function getSleepEntry(id) {
  return config.USE_MOCKS ? mockGetSleepEntry(id) : api.get(`${PATH}${encodeURIComponent(id)}`);
}

/** PATCH меняет только время и заметку, но не дату. */
export function updateSleepEntry(id, payload) {
  return config.USE_MOCKS ? mockUpdateSleepEntry(id, payload) : api.patch(`${PATH}${encodeURIComponent(id)}`, payload);
}

/** Удалить запись сна. */
export function deleteSleepEntry(id) {
  return config.USE_MOCKS ? mockDeleteSleepEntry(id) : api.delete(`${PATH}${encodeURIComponent(id)}`);
}

/** Найти запись за дату для обработки 409. */
export async function findSleepEntryByDate(isoDate) {
  const result = await getSleepEntries({ date_from: isoDate, date_to: isoDate, skip: 0, limit: 100 });
  return result.items.find((entry) => entry.sleep_date === isoDate) ?? null;
}
