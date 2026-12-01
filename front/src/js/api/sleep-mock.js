import { calculateSleep } from '../pages/sleep-utils.js';

// MOCK (Dev 2): только тестовые записи, не данные исследования.
// sessionStorage сохраняет историю после обновления страницы внутри этой вкладки.
const STORAGE_KEY = 'vyra.dev2.sleep.mock.v1';
let memoryRecords = [];

function readRecords() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return memoryRecords;
  }
}

function writeRecords(records) {
  memoryRecords = records;
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records)); } catch { /* sessionStorage может быть недоступен */ }
}

function error(status, message) {
  return Object.assign(new Error(message), { status, fieldErrors: {} });
}

function durationFrom(payload) {
  const result = calculateSleep(String(payload.bedtime || '').slice(0, 5), String(payload.wake_time || '').slice(0, 5));
  if (!result || result.minutes < 1 || result.minutes > 1080) throw error(422, 'Проверь время сна.');
  return result.minutes;
}

/** Получить историю сна в формате GET /api/v1/sleep/. */
export async function mockGetSleepEntries({ date_from, date_to, skip = 0, limit = 30 } = {}) {
  const items = readRecords()
    .filter((entry) => (!date_from || entry.sleep_date >= date_from) && (!date_to || entry.sleep_date <= date_to))
    .sort((a, b) => b.sleep_date.localeCompare(a.sleep_date) || String(b.created_at).localeCompare(String(a.created_at)));
  return { items: items.slice(skip, skip + limit).map((entry) => ({ ...entry })), total: items.length, skip, limit };
}

/** Создать демонстрационную запись. Дубли за дату запрещены. */
export async function mockCreateSleepEntry(payload) {
  const records = readRecords();
  if (records.some((item) => item.sleep_date === payload.sleep_date)) throw error(409, 'Запись за эту дату уже есть.');
  const entry = {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sleep_date: payload.sleep_date,
    bedtime: payload.bedtime,
    wake_time: payload.wake_time,
    note: payload.note ?? '',
    duration_minutes: durationFrom(payload),
    created_at: new Date().toISOString(),
  };
  writeRecords([entry, ...records]);
  return { ...entry };
}

/** Получить демонстрационную запись по ID. */
export async function mockGetSleepEntry(id) {
  const entry = readRecords().find((item) => String(item.id) === String(id));
  if (!entry) throw error(404, 'Запись не найдена.');
  return { ...entry };
}

/** Изменить время и заметку без изменения даты. */
export async function mockUpdateSleepEntry(id, payload) {
  const records = readRecords();
  const index = records.findIndex((item) => String(item.id) === String(id));
  if (index < 0) throw error(404, 'Запись не найдена.');
  const entry = { ...records[index], ...payload };
  delete entry.sleep_date;
  entry.sleep_date = records[index].sleep_date;
  entry.duration_minutes = durationFrom(entry);
  records[index] = entry;
  writeRecords(records);
  return { ...entry };
}

/** Удалить демонстрационную запись. */
export async function mockDeleteSleepEntry(id) {
  const records = readRecords();
  const filtered = records.filter((item) => String(item.id) !== String(id));
  if (filtered.length === records.length) throw error(404, 'Запись не найдена.');
  writeRecords(filtered);
  return null;
}
