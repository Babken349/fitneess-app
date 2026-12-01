/**
 * Dev 3 · экран «Тренировки» (ТЗ 11): выбор тренировки, активная тренировка C6, итог.
 *
 * Правила: данные выводим только через textContent (ТЗ 5.1), все запросы идут
 * через api/http.js, состояния экрана — по ТЗ 6.1, тексты ошибок — по ТЗ 6.2.
 */
import { config } from '../config.js';
import { guard } from '../api/auth.js';
import { mountShell } from '../components/shell.js';
import { showToast } from '../components/toast.js';
import { formatDate, formatMinutes } from '../utils/format.js';
import { todayLocal } from '../utils/dates.js';
import * as workouts from '../api/workouts.js';
import { setDemoFailure } from '../api/workouts-mock.js';
import { renderSkeleton, renderError } from './workout-states.js';
import { defaultTarget, setLimits, workoutConfig } from './workout-config.js';
import {
    apiMessage,
    buildSetRows,
    exerciseLabel,
    exerciseStatus,
    exerciseTargetText,
    findCurrentIndex,
    findExerciseByName,
    normalizeExerciseName,
    parseServerDateTime,
    pluralize,
    progressText,
    sessionDurationMinutes,
    suggestValues,
    validateSetInput,
} from './workout-utils.js';

const DRAFT_KEY = 'vyra.dev3.workout.draft.v1';

const refs = {
    brand: document.getElementById('workout-brand'),
    sidebarBrand: document.getElementById('workout-sidebar-brand'),
    date: document.getElementById('workout-date'),
    demoShort: document.getElementById('workout-demo-short'),
    demoLong: document.getElementById('workout-demo-long'),
    main: document.getElementById('workout-main'),
    boot: document.getElementById('workout-boot'),
    viewStart: document.getElementById('view-start'),
    viewActive: document.getElementById('view-active'),
    viewSummary: document.getElementById('view-summary'),
    programSelect: document.getElementById('start-program'),
    daySelect: document.getElementById('start-day'),
    startError: document.getElementById('start-error'),
    startProgramButton: document.getElementById('start-program-button'),
    startFreeButton: document.getElementById('start-free-button'),
    historyList: document.getElementById('history-list'),
    title: document.getElementById('workout-title'),
    progress: document.getElementById('workout-progress'),
    exerciseLabel: document.getElementById('exercise-label'),
    exerciseName: document.getElementById('exercise-name'),
    exerciseTarget: document.getElementById('exercise-target'),
    setsBody: document.getElementById('sets-body'),
    repsError: document.getElementById('set-reps-error'),
    weightError: document.getElementById('set-weight-error'),
    status: document.getElementById('set-status'),
    markSet: document.getElementById('mark-set'),
    nextExercise: document.getElementById('next-exercise'),
    finishWorkout: document.getElementById('finish-workout'),
    finishConfirm: document.getElementById('finish-confirm'),
    finishYes: document.getElementById('finish-yes'),
    finishNo: document.getElementById('finish-no'),
    freeAdd: document.getElementById('free-add'),
    freeExercise: document.getElementById('free-exercise'),
    freeAddButton: document.getElementById('free-add-button'),
    freeCustomName: document.getElementById('free-custom-name'),
    freeCustomButton: document.getElementById('free-custom-button'),
    freeCustomError: document.getElementById('free-custom-error'),
    dayList: document.getElementById('day-list'),
    summarySubtitle: document.getElementById('summary-subtitle'),
    summaryExercises: document.getElementById('summary-exercises'),
    summarySets: document.getElementById('summary-sets'),
    summaryDuration: document.getElementById('summary-duration'),
    summaryNew: document.getElementById('summary-new'),
};

const state = {
    session: null,
    isFree: false,
    programName: null,
    dayName: 'Тренировка',
    /** @type {Array<{exerciseId: number, order: number, name: string, target: {sets: number, reps: number, weight: number|null}}>} */
    plan: [],
    logIdByExercise: new Map(),
    setsByExercise: new Map(),
    currentIndex: 0,
    currentSetNumber: 1,
    editingSetId: null,
    busy: false,
    inputs: { reps: null, weight: null },
};

/* ---------- Черновик ввода ---------- */

function readDrafts() {
    try {
        const value = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? '{}');
        return value && typeof value === 'object' ? value : {};
    } catch {
        // В приватном режиме браузера черновик просто не сохраняется.
        return {};
    }
}

function writeDrafts(drafts) {
    try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
    } catch {
        // Черновик не критичен: состояние экрана берётся с сервера (ТЗ 11.2).
    }
}

function draftKey(exerciseId) {
    return `${state.session?.id ?? 'none'}:${exerciseId}`;
}

function getDraft(exerciseId) {
    return readDrafts()[draftKey(exerciseId)] ?? null;
}

function saveDraft(exerciseId, values) {
    const drafts = readDrafts();
    drafts[draftKey(exerciseId)] = values;
    writeDrafts(drafts);
}

function clearDraft(exerciseId) {
    const drafts = readDrafts();
    delete drafts[draftKey(exerciseId)];
    writeDrafts(drafts);
}

function clearAllDrafts() {
    writeDrafts({});
}

/* ---------- Вспомогательное ---------- */

function showView(name) {
    refs.boot.replaceChildren();
    refs.viewStart.hidden = name !== 'start';
    refs.viewActive.hidden = name !== 'active';
    refs.viewSummary.hidden = name !== 'summary';
    refs.main.setAttribute('aria-busy', 'false');
}

function hideViews() {
    refs.viewStart.hidden = true;
    refs.viewActive.hidden = true;
    refs.viewSummary.hidden = true;
    refs.main.setAttribute('aria-busy', 'true');
}

function setStatus(message = '', kind = '') {
    refs.status.textContent = message;
    refs.status.dataset.kind = kind;
}

function setBusy(value) {
    state.busy = value;
    refs.markSet.disabled = value || !state.plan.length;
    refs.nextExercise.disabled = value;
    refs.finishYes.disabled = value;
    refs.freeAddButton.disabled = value;
    refs.freeCustomButton.disabled = value;
    for (const button of refs.setsBody.querySelectorAll('button')) button.disabled = value;
}

function showFieldErrors(fieldErrors = {}) {
    refs.repsError.textContent = fieldErrors.reps ?? '';
    refs.weightError.textContent = fieldErrors.weight ?? '';
    const pairs = [
        [state.inputs.reps, fieldErrors.reps],
        [state.inputs.weight, fieldErrors.weight],
    ];
    for (const [input, message] of pairs) {
        if (!input) continue;
        input.classList.toggle('set-row__input--error', Boolean(message));
        input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    // Кнопка «Сохранить» неактивна, пока есть ошибка валидации (ТЗ 6.1).
    const hasError = Boolean(fieldErrors.reps || fieldErrors.weight);
    refs.markSet.disabled = state.busy || hasError || !state.plan.length;
}

function setsOf(exerciseId) {
    return state.setsByExercise.get(exerciseId) ?? [];
}

function currentExercise() {
    return state.plan[state.currentIndex] ?? null;
}

/* ---------- Загрузка ---------- */

async function load() {
    hideViews();
    renderSkeleton(refs.boot, { rows: 4 });
    try {
        // ТЗ 11.2: 200 с телом null означает «активной сессии нет», это не 404.
        const session = await workouts.getActiveSession();
        if (!session) {
            await renderStartView();
            return;
        }
        await openSession(session);
    } catch (error) {
        renderError(refs.boot, { text: apiMessage(error), onRetry: () => void load() });
    }
}

async function renderStartView() {
    const programs = await workouts.getActivePrograms();
    refs.startError.textContent = '';
    refs.programSelect.replaceChildren();
    refs.daySelect.replaceChildren();

    if (!programs.length) {
        // Программы создаёт seed-скрипт на бэкенде (ТЗ 11.2), в интерфейсе их не делаем.
        refs.programSelect.disabled = true;
        refs.daySelect.disabled = true;
        refs.startProgramButton.disabled = true;
        refs.startError.textContent = 'Программы пока нет. Можно начать свободную тренировку.';
    } else {
        refs.programSelect.disabled = false;
        refs.daySelect.disabled = false;
        refs.startProgramButton.disabled = false;
        for (const program of programs) {
            const option = document.createElement('option');
            option.value = String(program.id);
            option.textContent = program.name;
            refs.programSelect.appendChild(option);
        }
        await loadDays(Number(refs.programSelect.value));
    }

    showView('start');
    void loadHistory();
}

async function loadDays(programId) {
    refs.daySelect.replaceChildren();
    try {
        const days = await workouts.getProgramDays(programId);
        if (!days.length) {
            refs.startProgramButton.disabled = true;
            refs.startError.textContent = 'У программы нет активных дней.';
            return;
        }
        for (const day of [...days].sort((a, b) => a.day_order - b.day_order)) {
            const option = document.createElement('option');
            option.value = String(day.id);
            option.textContent = day.name;
            refs.daySelect.appendChild(option);
        }
        refs.startProgramButton.disabled = false;
        refs.startError.textContent = '';
    } catch (error) {
        refs.startProgramButton.disabled = true;
        refs.startError.textContent = apiMessage(error);
    }
}

async function loadHistory() {
    refs.historyList.replaceChildren();
    try {
        const sessions = await workouts.getSessionHistory({ limit: workoutConfig.HISTORY_LIMIT });
        if (!sessions.length) {
            const empty = document.createElement('p');
            empty.className = 'workout-history__empty';
            empty.textContent = 'История ещё впереди. Начни первую тренировку.';
            refs.historyList.appendChild(empty);
            return;
        }
        for (const session of sessions) {
            const row = document.createElement('p');
            row.className = 'workout-history__item';

            const date = document.createElement('span');
            date.className = 'workout-history__date';
            const started = parseServerDateTime(session.started_at);
            date.textContent = started ? formatDate(started.toISOString()) : '—';
            row.appendChild(date);

            const value = document.createElement('span');
            value.className = 'workout-history__value';
            const minutes = sessionDurationMinutes(session.started_at, session.finished_at);
            value.textContent = minutes === null ? '—' : formatMinutes(minutes);
            row.appendChild(value);

            refs.historyList.appendChild(row);
        }
    } catch (error) {
        // Список истории второстепенный: показываем короткое сообщение, экран остаётся рабочим.
        const message = document.createElement('p');
        message.className = 'workout-history__empty';
        message.textContent = apiMessage(error);
        refs.historyList.appendChild(message);
    }
}

/* ---------- Старт тренировки ---------- */

/** Отдельный флаг: state.busy относится к запросам активного экрана. */
let isStarting = false;

async function startWorkout(input, button) {
    if (isStarting) return;
    isStarting = true;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = 'Начинаем…';
    refs.startError.textContent = '';
    try {
        const session = await workouts.startSession(input);
        await openSession(session);
    } catch (error) {
        if (error?.status === 409) {
            // Повторный старт: загружаем активную сессию и продолжаем (ТЗ 11.2).
            const active = await workouts.getActiveSession().catch(() => null);
            if (active) {
                await openSession(active);
                return;
            }
        }
        refs.startError.textContent = apiMessage(error);
    } finally {
        isStarting = false;
        button.disabled = false;
        button.textContent = label;
    }
}

/* ---------- Активная тренировка ---------- */

async function buildPlan(dayExercises) {
    const ordered = [...dayExercises].sort((a, b) => a.exercise_order - b.exercise_order);
    return Promise.all(
        ordered.map(async (item, index) => {
            const exercise = await workouts.getExercise(item.exercise_id);
            return {
                exerciseId: item.exercise_id,
                order: index + 1,
                name: exercise?.name ?? `Упражнение №${item.exercise_id}`,
                // MOCK: нет эндпоинта целей по упражнению (ТЗ 8.3), значения из workout-config.js.
                target: { ...defaultTarget },
            };
        })
    );
}

async function loadDayPlan(dayId) {
    const programs = await workouts.getActivePrograms().catch(() => []);
    let programName = null;
    let dayName = null;
    for (const program of programs) {
        const days = await workouts.getProgramDays(program.id).catch(() => []);
        const day = days.find((item) => item.id === dayId);
        if (day) {
            programName = program.name;
            dayName = day.name;
            break;
        }
    }
    const dayExercises = await workouts.getDayExercises(dayId);
    return {
        programName,
        dayName: dayName ?? 'Тренировка',
        plan: await buildPlan(dayExercises),
    };
}

async function openSession(session) {
    state.session = session;
    state.isFree = session.workout_day_id === null || session.workout_day_id === undefined;
    state.plan = [];
    state.logIdByExercise = new Map();
    state.setsByExercise = new Map();
    state.editingSetId = null;

    if (state.isFree) {
        state.programName = null;
        state.dayName = 'Свободная тренировка';
    } else {
        const day = await loadDayPlan(session.workout_day_id);
        state.programName = day.programName;
        state.dayName = day.dayName;
        state.plan = day.plan;
    }

    // Состояние берём с сервера (ТЗ 11.2): журнал упражнений, затем подходы параллельно.
    const logs = await workouts.getSessionExercises(session.id);
    for (const log of logs) {
        state.logIdByExercise.set(log.exercise_id, log.id ?? log.exercise_log_id);
    }
    if (state.isFree) {
        state.plan = await buildPlan(
            logs.map((log) => ({
                exercise_id: log.exercise_id,
                exercise_order: log.exercise_order,
            }))
        );
    }

    const entries = await Promise.all(
        [...state.logIdByExercise.entries()].map(async ([exerciseId, logId]) => [
            exerciseId,
            await workouts.getSets(logId),
        ])
    );
    for (const [exerciseId, sets] of entries) state.setsByExercise.set(exerciseId, sets);

    state.currentIndex = findCurrentIndex(state.plan, state.setsByExercise);
    if (state.isFree) await fillFreeExercises();
    renderActiveView();
}

function renderActiveView() {
    refs.title.textContent = state.dayName;
    refs.progress.textContent = progressText({
        programName: state.programName,
        currentIndex: state.currentIndex,
        total: state.plan.length,
    });
    refs.finishConfirm.hidden = true;
    refs.freeAdd.hidden = !state.isFree;

    const exercise = currentExercise();
    if (!exercise) {
        refs.exerciseLabel.textContent = '';
        refs.exerciseName.textContent = 'Упражнений пока нет';
        refs.exerciseTarget.textContent = state.isFree
            ? 'Добавь упражнение, чтобы отмечать подходы.'
            : 'В дне программы нет упражнений. Напиши лиду.';
        refs.setsBody.replaceChildren();
        refs.markSet.disabled = true;
        refs.nextExercise.hidden = true;
        renderDayList();
        showView('active');
        return;
    }

    refs.exerciseLabel.textContent = exerciseLabel(exercise.order, exercise.name);
    refs.exerciseName.textContent = exercise.name;
    refs.exerciseTarget.textContent = exerciseTargetText(exercise.target);
    refs.nextExercise.hidden = state.currentIndex >= state.plan.length - 1;
    renderSetsTable();
    renderDayList();
    showView('active');
}

function renderSetsTable() {
    const exercise = currentExercise();
    if (!exercise) return;
    const sets = setsOf(exercise.exerciseId);
    const rows = buildSetRows({
        sets,
        targetSets: exercise.target.sets,
        allowExtraSets: workoutConfig.ALLOW_EXTRA_SETS,
    });

    state.inputs = { reps: null, weight: null };
    refs.setsBody.replaceChildren();
    for (const row of rows) {
        if (row.kind === 'current') state.currentSetNumber = row.setNumber;
        refs.setsBody.appendChild(createRow(row, exercise, sets));
    }
    refs.markSet.disabled = state.busy || !rows.some((row) => row.kind === 'current');
}

function createNumberCell(row) {
    const cell = document.createElement('th');
    cell.scope = 'row';
    cell.className = 'set-row__number';
    const kindText = { done: 'выполнен', current: 'текущий', next: 'далее' };
    cell.textContent = `${row.setNumber} · ${kindText[row.kind]}`;
    return cell;
}

function createValueCell(text, extraClass = '') {
    const cell = document.createElement('td');
    const value = document.createElement('span');
    value.className = `set-row__value ${extraClass}`.trim();
    value.textContent = text;
    cell.appendChild(value);
    return cell;
}

function createInput({ id, label, value, kind, setNumber }) {
    const cell = document.createElement('td');
    const fieldLabel = document.createElement('label');
    fieldLabel.className = 'workout-visually-hidden';
    fieldLabel.htmlFor = id;
    fieldLabel.textContent = `${label} в подходе ${setNumber}`;
    cell.appendChild(fieldLabel);

    const input = document.createElement('input');
    input.id = id;
    input.className = 'set-row__input';
    input.value = value;
    input.setAttribute('aria-describedby', kind === 'reps' ? 'set-reps-error' : 'set-weight-error');
    if (kind === 'reps') {
        input.type = 'number';
        input.inputMode = 'numeric';
        input.min = String(setLimits.repsMin);
        input.max = String(setLimits.repsMax);
        input.step = '1';
    } else {
        // Вес принимает запятую и точку, на сервер уходит точка (ТЗ 7.4).
        input.type = 'text';
        input.inputMode = 'decimal';
        input.autocomplete = 'off';
        // Пустое поле = 0 кг (собственный вес): подтягивания, брусья, скручивания.
        input.placeholder = '0';
    }
    cell.appendChild(input);
    return { cell, input };
}

function createActionButton(text, onClick, ariaLabel) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'set-row__action';
    button.textContent = text;
    if (ariaLabel) button.setAttribute('aria-label', ariaLabel);
    button.addEventListener('click', onClick);
    return button;
}

function createRow(row, exercise, sets) {
    const tr = document.createElement('tr');
    tr.className = `set-row set-row--${row.kind}`;
    if (row.pending) tr.classList.add('set-row--pending');
    tr.appendChild(createNumberCell(row));

    if (row.kind === 'next') {
        tr.appendChild(createValueCell('—'));
        tr.appendChild(createValueCell('—'));
        tr.appendChild(document.createElement('td'));
        return tr;
    }

    if (row.kind === 'current') {
        const draft = getDraft(exercise.exerciseId);
        const suggested = suggestValues({ sets, target: exercise.target });
        const reps = createInput({
            id: `set-reps-${row.setNumber}`,
            label: 'Повторы',
            value: draft?.reps ?? suggested.reps,
            kind: 'reps',
            setNumber: row.setNumber,
        });
        const weight = createInput({
            id: `set-weight-${row.setNumber}`,
            label: 'Вес в килограммах, пусто означает собственный вес',
            value: draft?.weight ?? suggested.weight,
            kind: 'weight',
            setNumber: row.setNumber,
        });
        state.inputs = { reps: reps.input, weight: weight.input };
        const onInput = () => {
            saveDraft(exercise.exerciseId, {
                reps: reps.input.value,
                weight: weight.input.value,
            });
            showFieldErrors({});
            setStatus('');
        };
        reps.input.addEventListener('input', onInput);
        weight.input.addEventListener('input', onInput);
        tr.appendChild(reps.cell);
        tr.appendChild(weight.cell);
        tr.appendChild(document.createElement('td'));
        return tr;
    }

    // row.kind === 'done'
    if (state.editingSetId !== null && state.editingSetId === row.id) {
        const reps = createInput({
            id: `edit-reps-${row.setNumber}`,
            label: 'Повторы',
            value: String(row.reps ?? ''),
            kind: 'reps',
            setNumber: row.setNumber,
        });
        const weight = createInput({
            id: `edit-weight-${row.setNumber}`,
            label: 'Вес в килограммах',
            value: String(row.weight ?? '').replace('.', ','),
            kind: 'weight',
            setNumber: row.setNumber,
        });
        tr.appendChild(reps.cell);
        tr.appendChild(weight.cell);

        const actions = document.createElement('td');
        const group = document.createElement('div');
        group.className = 'set-row__actions';
        group.appendChild(
            createActionButton('Сохранить', () =>
                saveEditedSet(exercise, row, reps.input.value, weight.input.value)
            )
        );
        group.appendChild(
            createActionButton('Отмена', () => {
                state.editingSetId = null;
                showFieldErrors({});
                renderSetsTable();
            })
        );
        actions.appendChild(group);
        tr.appendChild(actions);
        return tr;
    }

    tr.appendChild(createValueCell(String(row.reps ?? '—')));

    const weightCell = document.createElement('td');
    const weightValue = document.createElement('span');
    weightValue.className = 'set-row__value';
    weightValue.textContent = String(row.weight ?? '—').replace('.', ',');
    weightCell.appendChild(weightValue);
    const check = document.createElement('span');
    check.className = 'set-row__check';
    check.textContent = '✓';
    check.setAttribute('role', 'img');
    check.setAttribute('aria-label', 'подход выполнен');
    weightCell.appendChild(check);
    tr.appendChild(weightCell);

    const actions = document.createElement('td');
    if (!row.pending && row.id !== null) {
        const group = document.createElement('div');
        group.className = 'set-row__actions';
        group.appendChild(
            createActionButton(
                'Изменить',
                () => {
                    state.editingSetId = row.id;
                    showFieldErrors({});
                    renderSetsTable();
                },
                `Изменить подход ${row.setNumber}`
            )
        );
        group.appendChild(
            createActionButton(
                'Удалить',
                () => void deleteDoneSet(exercise, row),
                `Удалить подход ${row.setNumber}`
            )
        );
        actions.appendChild(group);
    }
    tr.appendChild(actions);
    return tr;
}

function renderDayList() {
    refs.dayList.replaceChildren();
    const visible = state.plan.slice(0, state.currentIndex + 3);
    visible.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = 'workout-day-item';
        if (index === state.currentIndex) li.classList.add('workout-day-item--current');

        const name = document.createElement('span');
        name.className = 'workout-day-item__name';
        name.textContent = `${String(item.order).padStart(2, '0')} · ${item.name}`;
        li.appendChild(name);

        const status = document.createElement('span');
        status.className = 'workout-day-item__status';
        status.textContent = exerciseStatus(index, state.currentIndex);
        li.appendChild(status);

        refs.dayList.appendChild(li);
    });

    const rest = state.plan.length - visible.length;
    if (rest > 0) {
        const li = document.createElement('li');
        li.className = 'workout-day-item';
        const name = document.createElement('span');
        name.className = 'workout-day-item__name';
        name.textContent = `Ещё ${rest} ${pluralize(rest, ['упражнение', 'упражнения', 'упражнений'])}`;
        li.appendChild(name);
        const status = document.createElement('span');
        status.className = 'workout-day-item__status';
        status.textContent = 'В программе';
        li.appendChild(status);
        refs.dayList.appendChild(li);
    }
}

/* ---------- Действия с подходами ---------- */

async function ensureExerciseLog(index) {
    const item = state.plan[index];
    const existing = state.logIdByExercise.get(item.exerciseId);
    if (existing) return existing;
    // ТЗ 11.2: при переходе к упражнению создаём запись упражнения сессии.
    const log = await workouts.addSessionExercise(state.session.id, {
        exerciseId: item.exerciseId,
        exerciseOrder: item.order,
    });
    const logId = log.id ?? log.exercise_log_id;
    state.logIdByExercise.set(item.exerciseId, logId);
    return logId;
}

async function markSet() {
    if (state.busy) return;
    const exercise = currentExercise();
    if (!exercise) return;

    const result = validateSetInput(
        { reps: state.inputs.reps?.value, weight: state.inputs.weight?.value },
        setLimits
    );
    showFieldErrors(result.fieldErrors);
    if (!result.valid) {
        state.inputs.reps?.focus();
        return;
    }

    const setNumber = state.currentSetNumber;
    const temporaryId = `temp-${Date.now()}`;
    const before = setsOf(exercise.exerciseId);
    // Оптимистичное обновление: строка сразу становится выполненной (ТЗ 11.2).
    state.setsByExercise.set(exercise.exerciseId, [
        ...before,
        {
            id: temporaryId,
            exercise_log_id: null,
            set_number: setNumber,
            actual_reps: result.reps,
            actual_weight: result.weight,
            rir: null,
            completed: true,
            pending: true,
        },
    ]);

    setBusy(true);
    refs.markSet.textContent = 'Отмечаем подход…';
    setStatus('Отмечаем подход…');
    renderSetsTable();

    try {
        const logId = await ensureExerciseLog(state.currentIndex);
        const created = await workouts.createSet(logId, {
            setNumber,
            reps: result.reps,
            weight: result.weight,
        });
        state.setsByExercise.set(exercise.exerciseId, [
            ...setsOf(exercise.exerciseId).filter((set) => set.id !== temporaryId),
            created,
        ]);
        clearDraft(exercise.exerciseId);
        setStatus('Подход отмечен');
        showToast('Подход отмечен');
    } catch (error) {
        // Откат оптимистичного обновления, значения остаются в полях.
        state.setsByExercise.set(
            exercise.exerciseId,
            setsOf(exercise.exerciseId).filter((set) => set.id !== temporaryId)
        );
        setStatus(apiMessage(error), 'error');
    } finally {
        refs.markSet.textContent = 'Отметить подход';
        setBusy(false);
        renderActiveView();
    }
}

async function saveEditedSet(exercise, row, repsValue, weightValue) {
    if (state.busy) return;
    const result = validateSetInput({ reps: repsValue, weight: weightValue }, setLimits);
    showFieldErrors(result.fieldErrors);
    if (!result.valid) return;

    const before = setsOf(exercise.exerciseId);
    const updated = before.map((set) =>
        set.id === row.id ? { ...set, actual_reps: result.reps, actual_weight: result.weight } : set
    );
    state.setsByExercise.set(exercise.exerciseId, updated);
    state.editingSetId = null;
    setBusy(true);
    setStatus('Сохраняем подход…');
    renderSetsTable();

    try {
        const saved = await workouts.updateSet(row.id, {
            reps: result.reps,
            weight: result.weight,
        });
        state.setsByExercise.set(
            exercise.exerciseId,
            setsOf(exercise.exerciseId).map((set) => (set.id === row.id ? saved : set))
        );
        setStatus('Подход изменён');
        showToast('Подход изменён');
    } catch (error) {
        state.setsByExercise.set(exercise.exerciseId, before);
        setStatus(apiMessage(error), 'error');
    } finally {
        setBusy(false);
        renderSetsTable();
    }
}

async function deleteDoneSet(exercise, row) {
    if (state.busy) return;
    const before = setsOf(exercise.exerciseId);
    // Подтверждение не нужно: запись можно ввести заново (ТЗ 11.2).
    state.setsByExercise.set(
        exercise.exerciseId,
        before.filter((set) => set.id !== row.id)
    );
    setBusy(true);
    setStatus('Удаляем подход…');
    renderSetsTable();

    try {
        await workouts.deleteSet(row.id);
        setStatus('Подход удалён');
        showToast('Подход удалён');
    } catch (error) {
        state.setsByExercise.set(exercise.exerciseId, before);
        setStatus(apiMessage(error), 'error');
    } finally {
        setBusy(false);
        renderActiveView();
    }
}

async function goToNextExercise() {
    if (state.busy) return;
    if (state.currentIndex >= state.plan.length - 1) return;
    setBusy(true);
    setStatus('');
    showFieldErrors({});
    const previousIndex = state.currentIndex;
    state.currentIndex += 1;
    try {
        const logId = await ensureExerciseLog(state.currentIndex);
        const exercise = currentExercise();
        if (!state.setsByExercise.has(exercise.exerciseId)) {
            state.setsByExercise.set(exercise.exerciseId, await workouts.getSets(logId));
        }
    } catch (error) {
        state.currentIndex = previousIndex;
        setStatus(apiMessage(error), 'error');
    } finally {
        setBusy(false);
        renderActiveView();
    }
}

/* ---------- Свободная тренировка ---------- */

async function fillFreeExercises() {
    if (refs.freeExercise.options.length) return;
    try {
        const exercises = await workouts.getExercises({ limit: workoutConfig.EXERCISES_LIMIT });
        for (const exercise of exercises) {
            const option = document.createElement('option');
            option.value = String(exercise.id);
            option.textContent = exercise.name;
            refs.freeExercise.appendChild(option);
        }
        refs.freeAddButton.disabled = exercises.length === 0;
    } catch (error) {
        refs.freeAddButton.disabled = true;
        setStatus(apiMessage(error), 'error');
    }
}

async function addFreeExercise() {
    await addExerciseToWorkout(Number(refs.freeExercise.value));
}

/** Добавляет в выпадающий список упражнение, которого там ещё нет. */
function ensureExerciseOption(exercise) {
    const value = String(exercise.id);
    if (![...refs.freeExercise.options].some((option) => option.value === value)) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = exercise.name;
        refs.freeExercise.appendChild(option);
    }
    refs.freeExercise.value = value;
}

/**
 * Своё упражнение: введённое название ищем среди имеющихся (без учёта регистра),
 * иначе создаём в справочнике (POST /api/v1/exercises) и добавляем в тренировку.
 */
async function addCustomExercise() {
    if (state.busy) return;
    const { name, error } = normalizeExerciseName(refs.freeCustomName.value);
    refs.freeCustomError.textContent = error;
    if (error) {
        refs.freeCustomName.focus();
        return;
    }
    setBusy(true);
    setStatus('Добавляем упражнение…');
    let exercise = null;
    try {
        const options = [...refs.freeExercise.options].map((option) => ({
            id: Number(option.value),
            name: option.textContent,
        }));
        exercise = findExerciseByName(options, name);
        if (!exercise) {
            exercise = findExerciseByName(await workouts.searchExercises(name), name);
        }
        if (!exercise) exercise = await workouts.createExercise({ name });
    } catch (err) {
        refs.freeCustomError.textContent =
            err?.status === 403
                ? 'Создавать новые упражнения может только администратор. Выбери упражнение из списка.'
                : err?.status === 409
                  ? 'Упражнение с таким названием уже есть (возможно, в архиве).'
                  : apiMessage(err);
        setStatus('');
        setBusy(false);
        return;
    }
    setBusy(false);
    ensureExerciseOption(exercise);
    const added = await addExerciseToWorkout(Number(exercise.id));
    if (added) {
        refs.freeCustomName.value = '';
        refs.freeCustomError.textContent = '';
    }
}

/** Добавляет упражнение в текущую тренировку. Возвращает true, если добавлено. */
async function addExerciseToWorkout(exerciseId) {
    if (state.busy) return false;
    if (!exerciseId) return false;
    if (state.plan.some((item) => item.exerciseId === exerciseId)) {
        setStatus('Это упражнение уже в тренировке.', 'error');
        return false;
    }
    setBusy(true);
    setStatus('Добавляем упражнение…');
    try {
        const order = state.plan.length + 1;
        const log = await workouts.addSessionExercise(state.session.id, {
            exerciseId,
            exerciseOrder: order,
        });
        state.logIdByExercise.set(exerciseId, log.id ?? log.exercise_log_id);
        const exercise = await workouts.getExercise(exerciseId);
        state.plan = [
            ...state.plan,
            {
                exerciseId,
                order,
                name: exercise?.name ?? `Упражнение №${exerciseId}`,
                target: { ...defaultTarget },
            },
        ];
        state.setsByExercise.set(exerciseId, []);
        state.currentIndex = state.plan.length - 1;
        setStatus('Упражнение добавлено');
        return true;
    } catch (error) {
        setStatus(apiMessage(error), 'error');
        return false;
    } finally {
        setBusy(false);
        renderActiveView();
    }
}

/* ---------- Завершение ---------- */

function currentTotals() {
    let sets = 0;
    let exercises = 0;
    for (const item of state.plan) {
        const count = setsOf(item.exerciseId).filter((set) => !set.pending).length;
        if (count > 0) exercises += 1;
        sets += count;
    }
    return { exercises, sets };
}

async function finishWorkout() {
    if (state.busy) return;
    setBusy(true);
    refs.finishYes.textContent = 'Завершаем…';
    const totals = currentTotals();
    try {
        const finished = await workouts.finishSession(state.session.id);
        showToast('Тренировка завершена');
        clearAllDrafts();
        renderSummary(finished, totals);
    } catch (error) {
        setStatus(apiMessage(error), 'error');
        refs.finishConfirm.hidden = true;
    } finally {
        refs.finishYes.textContent = 'Завершить';
        setBusy(false);
    }
}

function renderSummary(session, totals) {
    const started = parseServerDateTime(session.started_at);
    refs.summarySubtitle.textContent = started
        ? `${state.dayName} · ${formatDate(started.toISOString())}`
        : state.dayName;
    refs.summaryExercises.textContent = String(totals.exercises);
    refs.summarySets.textContent = String(totals.sets);
    const minutes = sessionDurationMinutes(session.started_at, session.finished_at);
    refs.summaryDuration.textContent = minutes === null ? '—' : formatMinutes(minutes);
    state.session = null;
    showView('summary');
}

/* ---------- Инициализация ---------- */

function applyDemoFailureFromUrl() {
    if (!config.USE_MOCKS) return;
    const kind = new URLSearchParams(window.location.search).get('demoError');
    if (kind) setDemoFailure(kind);
}

function bindEvents() {
    refs.programSelect.addEventListener('change', () => {
        void loadDays(Number(refs.programSelect.value));
    });
    refs.startProgramButton.addEventListener('click', () => {
        const dayId = Number(refs.daySelect.value);
        if (!dayId) {
            refs.startError.textContent = 'Выбери день программы.';
            return;
        }
        void startWorkout({ workoutDayId: dayId }, refs.startProgramButton);
    });
    refs.startFreeButton.addEventListener('click', () => {
        void startWorkout({}, refs.startFreeButton);
    });
    refs.markSet.addEventListener('click', () => void markSet());
    refs.nextExercise.addEventListener('click', () => void goToNextExercise());
    refs.freeAddButton.addEventListener('click', () => void addFreeExercise());
    refs.freeCustomButton.addEventListener('click', () => void addCustomExercise());
    refs.freeCustomName.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            void addCustomExercise();
        }
    });
    refs.freeCustomName.addEventListener('input', () => {
        refs.freeCustomError.textContent = '';
    });
    refs.finishWorkout.addEventListener('click', () => {
        refs.finishConfirm.hidden = false;
        refs.finishYes.focus();
    });
    refs.finishNo.addEventListener('click', () => {
        refs.finishConfirm.hidden = true;
        refs.finishWorkout.focus();
    });
    refs.finishYes.addEventListener('click', () => void finishWorkout());
    refs.summaryNew.addEventListener('click', () => void load());
}

function init() {
    guard();
    refs.brand.textContent = config.BRAND_NAME;
    refs.sidebarBrand.textContent = config.BRAND_NAME;
    refs.date.textContent = formatDate(todayLocal());
    const isDemo = config.DEMO_MODE === true;
    refs.demoShort.hidden = !isDemo;
    refs.demoLong.hidden = !isDemo;
    // Текущий shell.js Dev 1 только подсвечивает активный пункт в готовой разметке.
    // TODO Dev 1: заменить на mountShell({ active: 'workouts' }) по контракту ТЗ 4.4.
    mountShell('workouts');
    applyDemoFailureFromUrl();
    bindEvents();
    void load();
}

init();
