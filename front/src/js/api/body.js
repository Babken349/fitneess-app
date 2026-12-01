import { api } from './http.js';
import { config } from '../config.js';
import {
    mockGetWeights,
    mockCreateWeight,
    mockGetMeasurements,
    mockCreateMeasurement,
} from './body-mock.js';

const WEIGHTS = '/api/v1/body/weights';
const MEASUREMENTS = '/api/v1/body/measurements';
const PAGE_LIMIT = 100; // максимум limit в API (ТЗ 7.1)
const MAX_PAGES = 10;

/** Страница веса: ответ { items, total, skip, limit }. */
export function getWeights({ skip = 0, limit = PAGE_LIMIT } = {}) {
    if (config.USE_MOCKS) return mockGetWeights({ skip, limit });
    return api.get(WEIGHTS, { params: { skip, limit } });
}

/**
 * Все записи веса. Порядок ответа бэкенда не гарантирован, поэтому читаем страницы до total
 * (не больше 1000 записей), а сортировку делает клиент.
 */
export async function getAllWeights() {
    const items = [];
    let total = Infinity;
    for (let page = 0; page < MAX_PAGES && items.length < total; page += 1) {
        const result = await getWeights({ skip: items.length, limit: PAGE_LIMIT });
        total = Number.isFinite(result.total) ? result.total : result.items.length;
        if (result.items.length === 0) break;
        items.push(...result.items);
    }
    return { items, total: Math.max(Number.isFinite(total) ? total : 0, items.length) };
}

/** Новая запись веса. Create принимает только weight, время ставит сервер. */
export function createWeight(weight) {
    return config.USE_MOCKS ? mockCreateWeight(weight) : api.post(WEIGHTS, { weight });
}

/** Замеры: ответ простым массивом, без total. */
export function getMeasurements({ skip = 0, limit = PAGE_LIMIT } = {}) {
    if (config.USE_MOCKS) return mockGetMeasurements({ skip, limit });
    return api.get(MEASUREMENTS, { params: { skip, limit } });
}

/** Новое измерение: любые из chest, waist, hips, biceps, thigh, forearm, calf. */
export function createMeasurement(values) {
    return config.USE_MOCKS ? mockCreateMeasurement(values) : api.post(MEASUREMENTS, values);
}

/**
 * Все замеры: ответ приходит простым массивом без total (ТЗ 7.4), поэтому читаем страницы,
 * пока не придёт неполная.
 * @returns {Promise<object[]>}
 */
export async function getAllMeasurements() {
    const all = [];
    for (let page = 0; page < 20; page += 1) {
        const chunk = await getMeasurements({ skip: all.length, limit: PAGE_LIMIT });
        all.push(...chunk);
        if (chunk.length < PAGE_LIMIT) break;
    }
    return all;
}
