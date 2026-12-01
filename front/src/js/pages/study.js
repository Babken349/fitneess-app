import { config } from '../config.js';
import { mountShell } from '../components/shell.js';
import { showToast } from '../components/toast.js';
import { formatDate, formatMinutes } from '../utils/format.js';
import { todayLocal } from '../utils/dates.js';
import { subjects } from './study-subjects.js';
import { createRecordCard } from '../components/record-card.js';
import { getStudyEntries, createStudyEntry, deleteStudyEntry } from '../api/study.js';
import { guard } from '../api/auth.js';
import { getLastSleep } from '../api/stats.js';
import { validateStudyInput } from './study-utils.js';

const form = document.getElementById('study-form');
const dateInput = document.getElementById('study-date');
const subjectInput = document.getElementById('study-subject');
const durationInput = document.getElementById('study-duration');
const notesInput = document.getElementById('study-notes');
const radios = [...document.querySelectorAll('input[name="concentration"]')];
const submit = document.getElementById('study-submit');
const formStatus = document.getElementById('study-form-status');
const list = document.getElementById('study-records');
const listStatus = document.getElementById('study-records-feedback');
const retry = document.getElementById('study-retry');
const errors = {
  subject: document.getElementById('study-subject-error'),
  duration: document.getElementById('study-duration-error'),
  concentration: document.getElementById('study-concentration-error'),
  notes: document.getElementById('study-notes-error'),
};
let isSubmitting = false;
let hasSubmitted = false;
let isLoading = false;

function formValues() {
  return {
    subject: subjectInput.value,
    duration: durationInput.value,
    concentration: radios.find((r) => r.checked)?.value ?? null,
    notes: notesInput.value,
  };
}

function markError(input, message) {
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validate(showErrors = false) {
  const result = validateStudyInput(formValues());
  if (showErrors) {
    for (const [key, errorElement] of Object.entries(errors)) {
      errorElement.textContent = result.fieldErrors[key] ?? '';
    }
    markError(subjectInput, result.fieldErrors.subject);
    markError(durationInput, result.fieldErrors.duration);
    markError(notesInput, result.fieldErrors.notes);
    for (const radio of radios) markError(radio, result.fieldErrors.concentration);
  }
  submit.disabled = isSubmitting || (hasSubmitted && !result.valid);
  return result;
}

function setFormStatus(message = '', kind = '') {
  formStatus.textContent = message;
  formStatus.dataset.kind = kind;
}

function setSubmitting(value) {
  isSubmitting = value;
  submit.textContent = value ? 'Сохраняем…' : 'Сохранить занятие';
  validate(hasSubmitted);
}

function displayError(error) {
  if (error?.status === 0) return 'Нет подключения. Проверь сеть и попробуй ещё раз.';
  if (error?.status === 401) return 'Сессия закончилась. Войди снова.';
  if (error?.status === 403) return 'Нет доступа к этому разделу.';
  if (error?.status === 429) return 'Слишком много попыток. Подожди немного и попробуй ещё раз.';
  if (error?.status >= 500) return 'Что-то пошло не так на нашей стороне. Попробуй ещё раз.';
  return error?.message || 'Не удалось сохранить данные. Попробуй ещё раз.';
}

async function saveStudy() {
  if (isSubmitting) return;
  hasSubmitted = true;
  const result = validate(true);
  if (!result.valid) return;

  setSubmitting(true);
  setFormStatus();
  const values = formValues();
  try {
    // POST /api/v1/study-states: concentration 1–5, энергия/усталость/мотивация не обязательны.
    await createStudyEntry({
      subject: values.subject,
      duration_minutes: result.durationMinutes,
      concentration: Number(values.concentration),
      notes: values.notes.trim(),
    });
    showToast('Занятие сохранено');
    document.getElementById('toast-container')?.setAttribute('aria-live', 'polite');
    form.reset();
    hasSubmitted = false;
    for (const error of Object.values(errors)) error.textContent = '';
    for (const element of [subjectInput, durationInput, notesInput, ...radios]) element.removeAttribute('aria-invalid');
    dateInput.value = formatDate(todayLocal());
    setFormStatus(config.USE_MOCKS ? 'Демо: запись сохранена в этой вкладке, не на сервере.' : '');
    await loadRecords();
  } catch (error) {
    setFormStatus(displayError(error), 'error');
  } finally {
    setSubmitting(false);
  }
}

async function deleteRecord(record) {
  if (isLoading) return;
  listStatus.textContent = 'Удаляем запись…';
  try {
    await deleteStudyEntry(record.id);
    listStatus.textContent = '';
    showToast('Запись удалена');
    document.getElementById('toast-container')?.setAttribute('aria-live', 'polite');
    await loadRecords();
  } catch (error) {
    listStatus.textContent = displayError(error);
    retry.hidden = false;
  }
}

async function loadRecords() {
  if (isLoading) return;
  isLoading = true;
  list.setAttribute('aria-busy', 'true');
  retry.hidden = true;
  listStatus.textContent = '';
  try {
    const records = await getStudyEntries({ skip: 0, limit: 5 });
    if (!Array.isArray(records)) throw new Error('Неожиданный формат списка записей.');
    list.replaceChildren();
    if (!records.length) {
      const empty = document.createElement('p');
      empty.className = 'study-load-message';
      empty.textContent = 'История ещё впереди. Добавь первую запись.';
      list.appendChild(empty);
      const action = document.createElement('button');
      action.className = 'btn--secondary';
      action.type = 'button';
      action.textContent = 'Добавить первую запись';
      action.addEventListener('click', () => durationInput.focus());
      list.appendChild(action);
    } else {
      for (const record of records) {
        list.appendChild(createRecordCard(record, {
          concentrationMax: 5,
          onDelete: deleteRecord,
        }));
      }
    }
  } catch {
    listStatus.textContent = 'Не удалось загрузить данные. Проверь подключение и попробуй ещё раз.';
    retry.hidden = false;
    // При ошибке оставляем предыдущие карточки на экране.
  } finally {
    list.setAttribute('aria-busy', 'false');
    isLoading = false;
  }
}

function fillDemoSubjects() {
  for (const value of subjects) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    subjectInput.appendChild(option);
  }
}

/** Карточка «Сон · последняя ночь»: GET /sleep/ за последние 14 дней, берём самую позднюю дату. */
async function loadLastSleep() {
  const target = document.getElementById('study-last-sleep');
  try {
    const last = await getLastSleep();
    target.textContent = last ? formatMinutes(last.duration_minutes) : '—';
  } catch {
    // Карточка второстепенная: при ошибке остаётся «—», форма работает без неё.
    target.textContent = '—';
  }
}

function init() {
  document.getElementById('study-brand').textContent = config.BRAND_NAME;
  document.getElementById('study-sidebar-brand').textContent = config.BRAND_NAME;
  document.getElementById('study-demo').hidden = config.DEMO_MODE !== true;
  document.getElementById('study-demo-scale-note').hidden = config.DEMO_MODE !== true;
  dateInput.value = formatDate(todayLocal());
  document.getElementById('study-desktop-date').textContent = formatDate(todayLocal());
  // Текущий shell.js Dev 1 только выделяет активный пункт в готовой разметке.
  // TODO Dev 1: заменить навигацию на полноценный mountShell({ active: 'study' }).
  mountShell('study');
  fillDemoSubjects();
  if (config.DEMO_MODE) {
    // Значения из скриншота Figma — только заполненный демонстрационный пример.
    subjectInput.value = 'Математика';
    durationInput.value = '45';
    document.getElementById('study-focus-4').checked = true;
    notesInput.value = 'Решал(а) задачи по планиметрии';
    document.getElementById('study-last-sleep').textContent = '7 ч 30 мин'; // MOCK: только демо-режим.
  } else {
    void loadLastSleep();
  }
  for (const field of [subjectInput, durationInput, notesInput, ...radios]) {
    field.addEventListener('input', () => { setFormStatus(); validate(hasSubmitted); });
    field.addEventListener('change', () => { setFormStatus(); validate(hasSubmitted); });
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); void saveStudy(); });
  retry.addEventListener('click', () => { void loadRecords(); });
  validate();
  void loadRecords();
}
if (guard()) init();
