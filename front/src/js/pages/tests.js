import { config } from '../config.js';
import { mountShell } from '../components/shell.js';
import { showToast } from '../components/toast.js';
import { formatDate, formatMinutes } from '../utils/format.js';
import { todayLocal } from '../utils/dates.js';
import { subjects } from './study-subjects.js';
import { createTestResult, getTestResults, deleteTestResult } from '../api/tests.js';
import { guard } from '../api/auth.js';
import {
  validateTestInput, scorePercent, comparableDelta, formatResultNumber, normalizeInstant,
} from './tests-utils.js';

const form = document.getElementById('tests-form');
const fields = {
  examType: document.getElementById('tests-exam-type'),
  subject: document.getElementById('tests-subject'),
  score: document.getElementById('tests-score'),
  maximum: document.getElementById('tests-maximum'),
  duration: document.getElementById('tests-duration'),
  note: document.getElementById('tests-note'),
};
const submit = document.getElementById('tests-submit');
const formStatus = document.getElementById('tests-form-status');
const list = document.getElementById('tests-history-list');
const historyStatus = document.getElementById('tests-history-status');
const retry = document.getElementById('tests-retry');
const chartSection = document.getElementById('tests-chart-section');
const chartContainer = document.getElementById('tests-chart');
const chartDescription = document.getElementById('tests-chart-description');
const fieldErrors = Object.fromEntries(Object.keys(fields).map((key) =>
  [key, document.getElementById(`tests-${key === 'examType' ? 'exam-type' : key}-error`)]
));
let attempted = false;
let submitting = false;
let loading = false;
let didShowDemoError = false;

function getValues() {
  return Object.fromEntries(Object.entries(fields).map(([key, element]) => [key, element.value]));
}

function setStatus(element, message = '', kind = '') {
  element.textContent = message;
  element.dataset.kind = kind;
}

function validate(showErrors = false) {
  const result = validateTestInput(getValues(), { integerScores: !config.USE_MOCKS });
  if (showErrors) {
    for (const [key, input] of Object.entries(fields)) {
      const message = result.errors[key] ?? '';
      fieldErrors[key].textContent = message;
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }
  submit.disabled = submitting || (attempted && !result.valid);
  return result;
}

function setSubmitting(state) {
  submitting = state;
  submit.textContent = state ? 'Сохраняем…' : 'Сохранить результат';
  validate(attempted);
}

function friendlyError(error) {
  if (error?.status === 0) return 'Нет подключения. Проверь сеть и попробуй ещё раз.';
  if (error?.status === 401) return 'Сессия закончилась. Войди снова.';
  if (error?.status === 403) return 'Нет доступа к этому разделу.';
  if (error?.status === 404) return 'Не нашли такую запись. Вернись на главную.';
  if (error?.status === 429) return 'Слишком много попыток. Подожди немного и попробуй ещё раз.';
  if (error?.status >= 500) return 'Не удалось выполнить действие. Попробуй ещё раз позже.';
  return 'Не удалось выполнить действие. Попробуй ещё раз.';
}

async function save() {
  if (submitting) return;
  attempted = true;
  const result = validate(true);
  if (!result.valid) return;
  setSubmitting(true);
  setStatus(formStatus);
  try {
    await createTestResult(result.value);
    showToast('Результат сохранён');
    document.getElementById('toast-container')?.setAttribute('aria-live', 'polite');
    form.reset();
    attempted = false;
    for (const [key, input] of Object.entries(fields)) {
      input.removeAttribute('aria-invalid');
      fieldErrors[key].textContent = '';
    }
    setStatus(formStatus, config.USE_MOCKS ? 'Демо: запись сохранена в этой вкладке, не на сервере.' : '');
    await loadResults();
  } catch (error) {
    setStatus(formStatus, friendlyError(error), 'error');
  } finally {
    setSubmitting(false);
  }
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function formatChange(delta) {
  if (delta === null) return '';
  const number = formatResultNumber(Math.abs(delta));
  const prefix = delta > 0 ? '+' : delta < 0 ? '−' : '';
  return `${prefix}${number} к предыдущему результату`;
}

function createHistoryCard(record, allRecords) {
  const card = element('article', 'glass-card tests-history-card');
  const head = element('div', 'tests-history-card__head');
  const main = element('div', '');
  main.appendChild(element('h3', 'tests-history-card__title', `${record.subject} · ${record.examType}`));
  const createdAt = normalizeInstant(record.createdAt);
  main.appendChild(element('p', 'tests-history-card__date', createdAt ? formatDate(createdAt.toISOString()) : 'Дата не указана'));
  head.appendChild(main);
  head.appendChild(element('p', 'tests-history-card__score', `${formatResultNumber(record.score)} из ${formatResultNumber(record.maximum)}`));
  card.appendChild(head);

  if (record.durationMinutes != null) {
    card.appendChild(element('p', 'tests-history-card__meta', `Продолжительность · ${formatMinutes(record.durationMinutes)}`));
  }
  if (record.note) card.appendChild(element('p', 'tests-history-card__meta', record.note));
  const delta = comparableDelta(allRecords, record);
  if (delta !== null) card.appendChild(element('p', 'tests-history-card__delta', formatChange(delta)));

  const actions = element('div', 'tests-history-card__actions');
  const remove = element('button', 'btn--secondary tests-history-card__delete', 'Удалить');
  remove.type = 'button';
  remove.setAttribute('aria-label', `Удалить результат: ${record.subject}, ${formatResultNumber(record.score)} из ${formatResultNumber(record.maximum)}`);
  remove.addEventListener('click', async () => {
    if (remove.disabled) return;
    remove.disabled = true;
    setStatus(historyStatus, 'Удаляем запись…');
    try {
      await deleteTestResult(record.id);
      showToast('Результат удалён');
      document.getElementById('toast-container')?.setAttribute('aria-live', 'polite');
      setStatus(historyStatus);
      await loadResults();
    } catch (error) {
      setStatus(historyStatus, friendlyError(error), 'error');
      retry.hidden = false;
    } finally {
      remove.disabled = false;
    }
  });
  actions.appendChild(remove);
  card.appendChild(actions);
  return card;
}

function appendSvg(svg, tag, attrs, value) {
  const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, content] of Object.entries(attrs)) item.setAttribute(name, String(content));
  if (value !== undefined) item.textContent = value;
  svg.appendChild(item);
  return item;
}

function drawChart(records) {
  chartContainer.replaceChildren();
  const recent = [...records].reverse().slice(-7).filter((row) => scorePercent(row) !== null);
  if (recent.length < 3) {
    chartSection.hidden = true;
    return;
  }
  chartSection.hidden = false;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 640 200');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Динамика доли результата от максимума в процентах');
  const top = 18, bottom = 158, left = 46, right = 612;
  for (const label of [0, 50, 100]) {
    const y = bottom - (label / 100) * (bottom - top);
    appendSvg(svg, 'line', { x1: left, y1: y, x2: right, y2: y, class: 'tests-chart__grid' });
    appendSvg(svg, 'text', { x: 5, y: y + 4 }, `${label}%`);
  }
  const points = recent.map((record, index) => {
    const x = left + (index / (recent.length - 1)) * (right - left);
    const y = bottom - (scorePercent(record) / 100) * (bottom - top);
    return { x, y, record };
  });
  appendSvg(svg, 'path', {
    d: points.map(({ x, y }, index) => `${index ? 'L' : 'M'} ${x} ${y}`).join(' '),
    class: 'tests-chart__line',
  });
  for (const { x, y, record } of points) {
    const circle = appendSvg(svg, 'circle', { cx: x, cy: y, r: 5, class: 'tests-chart__point' });
    const tooltip = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    tooltip.textContent = `${record.subject}: ${formatResultNumber(record.score)} из ${formatResultNumber(record.maximum)}`;
    circle.appendChild(tooltip);
    const time = normalizeInstant(record.createdAt);
    const dateText = time ? new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(time) : '—';
    appendSvg(svg, 'text', { x, y: 183, 'text-anchor': 'middle' }, dateText);
  }
  chartContainer.appendChild(svg);
  chartDescription.textContent = `Последние ${recent.length} записей показаны в процентах от максимума; записи с разными максимумами сопоставляются по доле.`;
}

function showHistory(records) {
  list.replaceChildren();
  if (!records.length) {
    const empty = element('div', 'glass-card tests-history-empty');
    empty.appendChild(element('p', '', 'Результатов пока нет'));
    const action = element('button', 'btn--secondary', 'Добавить результат');
    action.type = 'button';
    action.addEventListener('click', () => { fields.examType.focus(); });
    empty.appendChild(action);
    list.appendChild(empty);
  } else {
    for (const record of records) list.appendChild(createHistoryCard(record, records));
    if (records.length === 1) {
      list.appendChild(element('p', 'tests-muted', 'Пока один результат. Добавь ещё записи, чтобы увидеть динамику.'));
    } else if (records.length === 2) {
      list.appendChild(element('p', 'tests-muted', 'Добавь ещё одну запись, чтобы увидеть динамику.'));
    }
  }
  drawChart(records);
}

async function loadResults() {
  if (loading) return;
  loading = true;
  list.setAttribute('aria-busy', 'true');
  retry.hidden = true;
  setStatus(historyStatus);
  if (!list.children.length) {
    list.appendChild(element('div', 'glass-card tests-skeleton', 'Загружаем результаты…'));
  }
  try {
    // Только в демонстрационном режиме: ?demoError=load проверяет состояние ошибки.
    if (config.USE_MOCKS && !didShowDemoError && new URLSearchParams(location.search).get('demoError') === 'load') {
      didShowDemoError = true;
      throw Object.assign(new Error('Проверка состояния ошибки'), { status: 0 });
    }
    const records = await getTestResults();
    if (!Array.isArray(records)) throw new Error('Некорректный формат данных');
    showHistory(records);
  } catch {
    // Уже показанные данные не стираем при ошибке загрузки.
    if (!list.querySelector('.tests-history-card') && !list.querySelector('.tests-history-empty')) {
      const card = element('div', 'glass-card tests-history-empty');
      card.appendChild(element('p', '', 'Не удалось загрузить данные'));
      card.appendChild(element('p', 'tests-muted', 'Проверь подключение и попробуй ещё раз.'));
      list.replaceChildren(card);
    }
    setStatus(historyStatus, 'Не удалось загрузить данные. Проверь подключение и попробуй ещё раз.', 'error');
    retry.hidden = false;
  } finally {
    loading = false;
    list.setAttribute('aria-busy', 'false');
  }
}

function init() {
  document.getElementById('tests-brand').textContent = config.BRAND_NAME;
  document.getElementById('tests-sidebar-brand').textContent = config.BRAND_NAME;
  document.getElementById('tests-demo').hidden = config.DEMO_MODE !== true;
  document.getElementById('tests-history-mode').hidden = config.USE_MOCKS !== true;
  document.getElementById('tests-desktop-date').textContent = formatDate(todayLocal());
  // TODO Dev 1: перейти на mountShell({ active: 'study' }), когда контракт готов.
  mountShell('study');
  for (const subject of subjects) {
    const option = document.createElement('option');
    option.value = subject;
    option.textContent = subject;
    fields.subject.appendChild(option);
  }
  for (const input of Object.values(fields)) {
    input.addEventListener('input', () => { setStatus(formStatus); validate(attempted); });
    input.addEventListener('change', () => { setStatus(formStatus); validate(attempted); });
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); void save(); });
  retry.addEventListener('click', () => { void loadResults(); });
  validate();
  void loadResults();
}
if (guard()) init();
