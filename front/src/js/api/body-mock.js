import { toIsoDate } from '../utils/dates.js';
import { validateWeight, validateMeasurements } from '../pages/progress-utils.js';

// MOCK (Dev 4): тестовые записи, не данные исследования. Живут в sessionStorage одной вкладки.
const WEIGHTS_KEY = 'vyra.dev4.weights.mock.v1';
const MEASUREMENTS_KEY = 'vyra.dev4.measurements.mock.v1';
const memory = { [WEIGHTS_KEY]: null, [MEASUREMENTS_KEY]: null };

function read(key, seed) {
    try {
        const raw = sessionStorage.getItem(key);
        if (raw) return JSON.parse(raw);
    } catch {
        if (memory[key]) return memory[key];
    }
    const records = seed();
    write(key, records);
    return records;
}

function write(key, records) {
    memory[key] = records;
    try {
        sessionStorage.setItem(key, JSON.stringify(records));
    } catch {
        /* хранилище недоступно */
    }
}

function dayOffset(offset) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return toIsoDate(date);
}

/** Как у бэкенда: время без пояса (UTC). */
function nowUtcNaive() {
    return new Date().toISOString().slice(0, 19);
}

function validationError(fieldErrors) {
    return Object.assign(new Error('Проверь заполнение полей.'), { status: 422, fieldErrors });
}

const seedWeights = () =>
    [68.7, 68.5, 68.6, 68.4].map((weight, i) => ({
        id: i + 1,
        user_id: 0,
        weight,
        recorded_at: `${dayOffset(i - 4)}T08:00:00`, // последняя демо-запись вчера, чтобы новая всегда была новее
    }));

const seedMeasurements = () => [
    {
        id: 1,
        user_id: 0,
        chest: 98,
        waist: 82,
        hips: 96,
        biceps: 34,
        thigh: 56,
        forearm: 28,
        calf: 38,
        recorded_at: `${dayOffset(-6)}T08:00:00`,
    },
];

export async function mockGetWeights({ skip = 0, limit = 100 } = {}) {
    const all = read(WEIGHTS_KEY, seedWeights);
    return { items: all.slice(skip, skip + limit), total: all.length, skip, limit };
}

export async function mockCreateWeight(weight) {
    const check = validateWeight(String(weight));
    if (check.error) throw validationError({ weight: check.error });
    const all = read(WEIGHTS_KEY, seedWeights);
    const record = {
        id: Math.max(0, ...all.map((r) => r.id)) + 1,
        user_id: 0,
        weight: check.value,
        recorded_at: nowUtcNaive(),
    };
    write(WEIGHTS_KEY, [...all, record]);
    return record;
}

export async function mockGetMeasurements({ skip = 0, limit = 100 } = {}) {
    return read(MEASUREMENTS_KEY, seedMeasurements).slice(skip, skip + limit);
}

export async function mockCreateMeasurement(values) {
    const { payload, errors, formError } = validateMeasurements(
        Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)]))
    );
    if (formError || Object.keys(errors).length) throw validationError(errors);
    const all = read(MEASUREMENTS_KEY, seedMeasurements);
    const record = {
        id: Math.max(0, ...all.map((r) => r.id)) + 1,
        user_id: 0,
        ...payload,
        recorded_at: nowUtcNaive(),
    };
    write(MEASUREMENTS_KEY, [...all, record]);
    return record;
}
