import { config } from '../config.js';
import { guard } from '../api/auth.js';
import { createSleepEntry, findSleepEntryByDate, getSleepEntry, getSleepEntries, updateSleepEntry } from '../api/sleep.js';
import { showToast } from '../components/toast.js';
import { todayLocal } from '../utils/dates.js';
import { formatMinutes } from '../utils/format.js';
import { calculateSleep, sleepDateLabel, sleepFullDateLabel } from './sleep-utils.js';

const byId = (id) => document.getElementById(id);
const form = byId('sleep-form');
const dateInput = byId('sleep-date');
const bedtimeInput = byId('sleep-bedtime');
const wakeInput = byId('sleep-wake-time');
const noteInput = byId('sleep-note');
const durationOutput = byId('sleep-duration');
const durationDetail = byId('sleep-duration-detail');
const bedtimeLabel = byId('sleep-bedtime-label');
const wakeLabel = byId('sleep-wake-label');
const dateShown = byId('sleep-date-shown');
const bedtimeShown = byId('sleep-bedtime-shown');
const wakeShown = byId('sleep-wake-shown');
const dateError = byId('sleep-date-error');
const timeError = byId('sleep-time-error');
const noteError = byId('sleep-note-error');
const status = byId('sleep-status');
const submitButton = byId('sleep-submit');
const editButton = byId('sleep-edit-existing');
const retryButton = byId('sleep-retry');
const historyList = byId('sleep-history-list');
const historyStatus = byId('sleep-history-status');
const historyRetry = byId('sleep-history-retry');

let editingId = null;
let isSubmitting = false;
let lastFailedAction = null;
let isLoadingHistory = false;

function errorMessage(error) {
  if (error?.status === 0) return 'Нет подключения. Проверь сеть и попробуй ещё раз.';
  if (error?.status === 401) return 'Сессия закончилась. Войди снова.';
  if (error?.status === 403) return 'Нет доступа к этому разделу.';
  if (error?.status === 404) return 'Не нашли такую запись. Вернись на главную.';
  if (error?.status === 429) return 'Слишком много попыток. Подожди немного и попробуй ещё раз.';
  if (error?.status >= 500) return 'Что-то пошло не так на нашей стороне. Попробуй ещё раз.';
  return 'Не удалось выполнить действие. Попробуй ещё раз.';
}

function clearFormActions() {
  editButton.hidden = true;
  retryButton.hidden = true;
  lastFailedAction = null;
}

function resetErrors() {
  dateError.textContent = '';
  timeError.textContent = '';
  noteError.textContent = '';
  for (const input of [dateInput, bedtimeInput, wakeInput, noteInput]) input.removeAttribute('aria-invalid');
}

function preview() {
  resetErrors();
  const date = dateInput.value;
  const result = calculateSleep(bedtimeInput.value, wakeInput.value);
  dateShown.textContent = sleepFullDateLabel(date);
  bedtimeShown.textContent = bedtimeInput.value || '—';
  wakeShown.textContent = wakeInput.value || '—';
  bedtimeLabel.textContent = `Заснул(а) · ${sleepDateLabel(date, result?.crossedMidnight ?? false)}`;
  wakeLabel.textContent = `Проснулся(ась) · ${sleepDateLabel(date)}`;

  let valid = true;
  if (!date) {
    dateError.textContent = 'Выбери дату пробуждения.';
    dateInput.setAttribute('aria-invalid', 'true');
    valid = false;
  }
  if (!result || result.minutes < 1) {
    timeError.textContent = 'Введи положительную продолжительность.';
    valid = false;
  } else if (result.minutes > 1080) {
    timeError.textContent = 'Введи продолжительность до 18 часов.';
    valid = false;
  }
  if (timeError.textContent) {
    bedtimeInput.setAttribute('aria-invalid', 'true');
    wakeInput.setAttribute('aria-invalid', 'true');
  }
  if (noteInput.value.length > 500) {
    noteError.textContent = 'Заметка не должна превышать 500 символов.';
    noteInput.setAttribute('aria-invalid', 'true');
    valid = false;
  }
  durationOutput.textContent = result ? formatMinutes(result.minutes) : '—';
  durationDetail.textContent = result?.crossedMidnight ? 'Рассчитана с переходом через полночь' : '';
  submitButton.disabled = !valid || isSubmitting;
  return valid;
}

function setSubmitting(loading) {
  isSubmitting = loading;
  submitButton.textContent = loading ? 'Сохраняем…' : 'Сохранить сон';
  preview();
}

function makePayload() {
  return {
    sleep_date: dateInput.value,
    bedtime: `${bedtimeInput.value}:00`,
    wake_time: `${wakeInput.value}:00`,
    note: noteInput.value.trim(),
  };
}

function resetForm() {
  editingId = null;
  dateInput.disabled = false;
  dateInput.value = todayLocal();
  bedtimeInput.value = '23:30';
  wakeInput.value = '07:00';
  noteInput.value = '';
  status.textContent = '';
  clearFormActions();
  preview();
}

function element(tag, cls, content) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}

function renderLoading() {
  const card = element('div', 'glass-card sleep-history__skeleton');
  card.setAttribute('role', 'status');
  card.setAttribute('aria-label', 'Загружаем историю сна');
  card.append(element('div', 'sleep-history__skeleton-line'));
  card.append(element('div', 'sleep-history__skeleton-line sleep-history__skeleton-line--short'));
  historyList.replaceChildren(card);
}

function renderEmpty() {
  const card = element('div', 'glass-card sleep-history__empty');
  card.append(element('p', '', 'История ещё впереди. Добавь первую запись сна.'));
  const button = element('button', 'btn--secondary', 'Добавить первую запись');
  button.type = 'button';
  button.addEventListener('click', () => { resetForm(); dateInput.focus(); });
  card.append(button);
  historyList.replaceChildren(card);
}

function createHistoryCard(entry) {
  const card = element('article', 'glass-card sleep-history__item');
  const top = element('div', 'sleep-history__item-head');
  top.append(element('span', 'sleep-history__item-date', sleepFullDateLabel(entry.sleep_date)));
  top.append(element('span', 'sleep-history__item-duration', formatMinutes(entry.duration_minutes)));
  card.append(top);
  card.append(element('p', 'sleep-history__item-time', `${String(entry.bedtime).slice(0, 5)} — ${String(entry.wake_time).slice(0, 5)}`));
  if (entry.note) card.append(element('p', 'sleep-history__item-note', entry.note));
  const button = element('button', 'btn--secondary sleep-history__edit', 'Изменить');
  button.type = 'button';
  button.addEventListener('click', () => { void loadIntoForm(() => getSleepEntry(entry.id)); });
  card.append(button);
  return card;
}

/** Подгрузить список. Если запрос упал, ранее загруженные карточки остаются. */
async function loadHistory({ initial = false } = {}) {
  if (isLoadingHistory) return;
  isLoadingHistory = true;
  historyList.setAttribute('aria-busy', 'true');
  historyRetry.hidden = true;
  historyStatus.textContent = '';
  if (initial) renderLoading();
  try {
    const data = await getSleepEntries({ skip: 0, limit: 30 });
    if (!Array.isArray(data?.items)) throw new Error('Неверный формат списка сна');
    if (data.items.length === 0) renderEmpty();
    else historyList.replaceChildren(...data.items.map(createHistoryCard));
  } catch (error) {
    historyStatus.textContent = `Не удалось загрузить данные. ${error?.status === 0 ? 'Проверь подключение и попробуй ещё раз.' : 'Попробуй ещё раз.'}`;
    historyRetry.hidden = false;
  } finally {
    historyList.setAttribute('aria-busy', 'false');
    isLoadingHistory = false;
  }
}

async function save() {
  if (isSubmitting || !preview()) return;
  clearFormActions();
  status.textContent = '';
  setSubmitting(true);
  try {
    const payload = makePayload();
    if (editingId !== null) {
      const { bedtime, wake_time, note } = payload;
      await updateSleepEntry(editingId, { bedtime, wake_time, note });
    } else await createSleepEntry(payload);
    showToast('Сон сохранён');
    resetForm();
    await loadHistory();
  } catch (error) {
    if (error?.status === 409) {
      status.textContent = 'Запись за эту дату уже есть.';
      editButton.hidden = false;
    } else {
      status.textContent = errorMessage(error);
      lastFailedAction = save;
      retryButton.hidden = false;
    }
  } finally { setSubmitting(false); }
}

async function loadIntoForm(getEntry) {
  clearFormActions();
  status.textContent = 'Загружаем запись…';
  submitButton.disabled = true;
  try {
    const entry = await getEntry();
    if (!entry?.id) throw new Error('Запись не найдена');
    editingId = entry.id;
    dateInput.value = entry.sleep_date;
    dateInput.disabled = true; // PATCH не изменяет дату сна.
    bedtimeInput.value = String(entry.bedtime).slice(0, 5);
    wakeInput.value = String(entry.wake_time).slice(0, 5);
    noteInput.value = entry.note ?? '';
    status.textContent = '';
    preview();
    form.scrollIntoView({ behavior: 'auto', block: 'start' });
    bedtimeInput.focus();
  } catch (error) {
    status.textContent = errorMessage(error);
    lastFailedAction = () => loadIntoForm(getEntry);
    retryButton.hidden = false;
    preview();
  }
}

function init() {
  byId('sleep-brand').textContent = config.BRAND_NAME;
  byId('sleep-demo').hidden = config.DEMO_MODE !== true;
  byId('sleep-history-mode').hidden = config.USE_MOCKS !== true;
  dateInput.value = todayLocal();

  for (const input of [dateInput, bedtimeInput, wakeInput, noteInput]) {
    input.addEventListener('input', () => { status.textContent = ''; clearFormActions(); preview(); });
    input.addEventListener('change', () => { status.textContent = ''; clearFormActions(); preview(); });
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); void save(); });
  byId('sleep-cancel').addEventListener('click', () => {
    if (editingId !== null) resetForm();
    else if (window.history.length > 1) window.history.back();
    else window.location.assign('home.html');
  });
  editButton.addEventListener('click', () => { void loadIntoForm(() => findSleepEntryByDate(dateInput.value)); });
  retryButton.addEventListener('click', () => { if (lastFailedAction) void lastFailedAction(); });
  historyRetry.addEventListener('click', () => { void loadHistory(); });
  preview();
  const editId = new URLSearchParams(window.location.search).get('edit');
  if (editId) void loadIntoForm(() => getSleepEntry(editId));
  void loadHistory({ initial: true });
  // Dev 1 позднее подключит guard, mountShell и state.js. Общие модули не изменены.
}

if (guard()) init();
