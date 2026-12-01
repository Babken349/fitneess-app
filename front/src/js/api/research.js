import { api } from './http.js';
import { getAccessToken } from './auth.js';
import { config } from '../config.js';
import {
    mockDailyAverages,
    mockOverviewCards,
    mockParticipants,
    mockComparisons,
    mockQuality,
    mockExportInfo,
} from './research-mock.js';

const SLEEP_ANALYTICS = '/api/v1/research/analytics/sleep';

/**
 * Роль из claim `role` access-токена (бэкенд кладёт её в токен: create_access_token(user_id, role)).
 * Значение приводим к нижнему регистру: значения UserRole в отчёте бэкенда не перечислены.
 * null, если токен не прочитать. Реальный доступ всё равно решает бэкенд (403 на эндпоинте).
 */
export function getRole() {
    if (config.USE_MOCKS) return 'researcher';
    try {
        const part = (getAccessToken() ?? '').split('.')[1];
        if (!part) return null;
        const bytes = Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (ch) =>
            ch.charCodeAt(0)
        );
        const role = JSON.parse(new TextDecoder().decode(bytes)).role;
        return typeof role === 'string' ? role.toLowerCase() : null;
    } catch {
        return null;
    }
}

/**
 * Аналитика сна: реальный GET /research/analytics/sleep (обе даты обязательны).
 * Ответ: sleep_entries, participants_with_sleep, average_sleep_minutes (или null),
 * concentration_pairs, test_score_pairs, sleep_concentration и sleep_test_score { sample_size, rho, p_value }.
 */
export function getSleepAnalytics({ from, to }) {
    if (config.USE_MOCKS) {
        return Promise.resolve({
            date_from: from,
            date_to: to,
            sleep_entries: 96,
            participants_with_sleep: 18,
            average_sleep_minutes: 438,
            concentration_pairs: 52,
            sleep_concentration: { sample_size: 52, rho: 0.21, p_value: 0.13 },
            test_score_pairs: 2,
            sleep_test_score: { sample_size: 2, rho: null, p_value: null },
        });
    }
    return api.get(SLEEP_ANALYTICS, { params: { date_from: from, date_to: to } });
}

/**
 * Для этих разделов в бэкенде нет эндпоинтов (в отчёте есть только /research/analytics/sleep).
 * В демо-режиме отдаём моки, в реальном режиме честно сообщаем об ошибке, чтобы выдуманные
 * числа не выглядели как данные исследования.
 */
function unavailable(name) {
    return Promise.reject(
        Object.assign(new Error(`Эндпоинт для раздела «${name}» в бэкенде отсутствует.`), {
            status: 501,
            fieldErrors: {},
        })
    );
}
const mockOrUnavailable = (name, mockFn) => (...args) =>
    config.USE_MOCKS ? mockFn(...args) : unavailable(name);

// MOCK: нет эндпоинта /api/v1/research/analytics/overview (карточки «Активность», «Подготовка»)
export const getOverviewCards = mockOrUnavailable('обзор', mockOverviewCards);
// MOCK: нет эндпоинта /api/v1/research/analytics/daily
export const getDailyAverages = mockOrUnavailable('средние по дням', mockDailyAverages);
// MOCK: нет эндпоинта /api/v1/research/participants
export const getParticipants = mockOrUnavailable('участники', mockParticipants);
// MOCK: нет эндпоинта /api/v1/research/analytics/comparisons
export const getComparisons = mockOrUnavailable('сравнения', mockComparisons);
// MOCK: нет эндпоинта /api/v1/research/analytics/quality
export const getQuality = mockOrUnavailable('качество данных', mockQuality);
// MOCK: нет эндпоинта /api/v1/research/export
export const getExportInfo = mockOrUnavailable('экспорт', mockExportInfo);
