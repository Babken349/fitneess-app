/**
 * Список записей дня на карточках record-card (стили Dev 2: styles/components/record-card.css).
 * Текст выводится только через textContent.
 * @param {HTMLElement} list - элемент ul, его содержимое заменяется
 * @param {{id: string|number, title: string, details?: string}[]} records
 */
export function renderTodayRecords(list, records) {
    list.replaceChildren();
    for (const record of records) {
        const item = document.createElement('li');
        item.className = 'glass-card record-card';
        const title = document.createElement('h3');
        title.className = 'record-card__title';
        title.textContent = record.title;
        item.append(title);
        if (record.details) {
            const details = document.createElement('p');
            details.className = 'record-card__details';
            details.textContent = record.details;
            item.append(details);
        }
        list.append(item);
    }
}
