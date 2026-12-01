import { formatDate, formatMinutes } from '../utils/format.js';
import { concentrationLabel } from '../pages/study-utils.js';

/**
 * Создаёт переиспользуемую карточку занятия без HTML-вставки пользовательских данных.
 * @param {object} record - запись с полями subject, duration_minutes, concentration, created_at.
 * @param {object} options - { concentrationMax?: number, onDelete?: Function }.
 * @returns {HTMLElement}
 */
export function createRecordCard(record, { concentrationMax = 5, onDelete = null } = {}) {
  const card = document.createElement('article');
  card.className = 'glass-card record-card';
  const title = document.createElement('h3');
  title.className = 'record-card__title';
  title.textContent = `${record.subject || 'Без предмета'} · подготовка`;
  card.appendChild(title);

  const details = document.createElement('p');
  details.className = 'record-card__details';
  const duration = record.duration_minutes == null ? '—' : formatMinutes(record.duration_minutes);
  details.textContent = `${duration} · концентрация ${concentrationLabel(record.concentration, concentrationMax)}`;
  card.appendChild(details);

  if (record.created_at) {
    const date = document.createElement('p');
    date.className = 'record-card__date';
    date.textContent = formatDate(record.created_at);
    card.appendChild(date);
  }

  if (typeof onDelete === 'function') {
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'record-card__delete';
    deleteButton.textContent = 'Удалить запись';
    deleteButton.setAttribute('aria-label', `Удалить запись: ${record.subject || 'Без предмета'}`);
    deleteButton.addEventListener('click', () => onDelete(record));
    card.appendChild(deleteButton);
  }
  return card;
}
