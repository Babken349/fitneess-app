import { api } from './http.js';
import { config } from '../config.js';
import {
  mockGetStudyEntries,
  mockCreateStudyEntry,
  mockDeleteStudyEntry,
} from './study-mock.js';

const PATH = '/api/v1/study-states';

/** История занятий. Реальный GET возвращает простой массив, не объект с items. */
export async function getStudyEntries({ skip = 0, limit = 10 } = {}) {
  if (config.USE_MOCKS) return mockGetStudyEntries({ skip, limit });
  return api.get(PATH, { params: { skip, limit } });
}

/**
 * До согласования методики нельзя отправлять concentration 1–5 в настоящий POST:
 * текущий API принимает 1–10 и требует energy, fatigue, motivation.
 */
export async function createStudyEntry(payload) {
  if (config.USE_MOCKS) return mockCreateStudyEntry(payload);
  throw new Error('Сначала согласуй с лидом шкалу концентрации и обязательные поля API.');
}

/** Удаление: API поддерживает DELETE, но не PATCH. */
export async function deleteStudyEntry(id) {
  if (config.USE_MOCKS) return mockDeleteStudyEntry(id);
  return api.delete(`${PATH}/${encodeURIComponent(id)}`);
}
