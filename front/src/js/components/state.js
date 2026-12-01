/**
 * Состояния экрана (ТЗ 4.4, 6.1): загрузка, пусто, ошибка.
 * Весь текст выводится через textContent, данные API сюда не попадают.
 */

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

/**
 * Skeleton той же формы, что карточка. Спиннеров на весь экран нет.
 * @param {HTMLElement} el - контейнер, его содержимое заменяется
 * @param {{rows?: number}} [options]
 */
export function renderSkeleton(el, { rows = 3 } = {}) {
    el.replaceChildren();
    el.setAttribute('aria-busy', 'true');
    el.append(make('p', 'visually-hidden', 'Загружаем данные…'));
    for (let i = 0; i < rows; i += 1) {
        const row = make('div', 'glass-card state-skeleton');
        row.setAttribute('aria-hidden', 'true');
        el.append(row);
    }
}

/**
 * Пустое состояние: короткая фраза и кнопка действия.
 * @param {HTMLElement} el
 * @param {{title: string, text?: string, actionLabel?: string, onAction?: Function}} options
 */
export function renderEmpty(el, { title, text = '', actionLabel = '', onAction = null }) {
    el.replaceChildren();
    el.removeAttribute('aria-busy');
    const card = make('div', 'glass-card state-card');
    card.append(make('h2', 'state-card__title', title));
    if (text) card.append(make('p', 'state-card__text', text));
    if (actionLabel && onAction) {
        const button = make('button', 'btn--primary state-card__action', actionLabel);
        button.type = 'button';
        button.addEventListener('click', onAction);
        card.append(button);
    }
    el.append(card);
}

/**
 * Ошибка загрузки с кнопкой «Повторить».
 * @param {HTMLElement} el
 * @param {{title?: string, text?: string, onRetry?: Function, inline?: boolean}} [options]
 */
export function renderError(
    el,
    {
        title = 'Не удалось загрузить данные',
        text = 'Проверь подключение и попробуй ещё раз.',
        onRetry = null,
        inline = false,
    } = {}
) {
    el.replaceChildren();
    el.removeAttribute('aria-busy');
    // inline: ошибка внутри уже существующей карточки, без второй рамки
    const card = make(
        'div',
        inline
            ? 'state-card state-card--error state-card--inline'
            : 'glass-card state-card state-card--error'
    );
    card.setAttribute('role', 'alert');
    card.append(make('h2', 'state-card__title', title));
    if (text) card.append(make('p', 'state-card__text', text));
    if (onRetry) {
        const button = make('button', 'btn--secondary state-card__action', 'Повторить');
        button.type = 'button';
        button.addEventListener('click', onRetry);
        // Макет Figma (экраны Dev 4, .glass-shell): «Повторить» под карточкой ошибки.
        // На остальных экранах и в inline-режиме кнопка остаётся внутри карточки, как и было.
        if (inline || !el.closest('.glass-shell')) card.append(button);
        else {
            button.classList.add('state-retry');
            el.append(card, button);
            return;
        }
    }
    el.append(card);
}
