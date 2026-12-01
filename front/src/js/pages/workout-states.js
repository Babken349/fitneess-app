/**
 * Dev 3. Состояния экрана: skeleton, пусто, ошибка (ТЗ 6.1).
 *
 * По ТЗ 4.4 это общий модуль components/state.js и он принадлежит Dev 1,
 * но в архиве его пока нет. Чтобы не править чужие файлы (ТЗ 4.3), держу
 * локальную реализацию с теми же сигнатурами.
 *
 * TODO Dev 1: когда появится components/state.js, заменить импорт в workout.js
 * на общий модуль и удалить этот файл. Разметку не менять: классы те же.
 */

/**
 * Скелет той же формы, что карточка. Спиннеров на весь экран нет (ТЗ 6.1).
 * @param {HTMLElement} element
 * @param {{rows?: number}} options
 */
export function renderSkeleton(element, { rows = 3 } = {}) {
    element.replaceChildren();
    element.setAttribute('aria-busy', 'true');
    const wrapper = document.createElement('div');
    wrapper.className = 'state-skeleton';
    for (let index = 0; index < rows; index += 1) {
        const row = document.createElement('div');
        row.className = 'state-skeleton__row';
        wrapper.appendChild(row);
    }
    const hint = document.createElement('p');
    hint.className = 'state-skeleton__hint';
    hint.textContent = 'Загружаем данные…';
    wrapper.appendChild(hint);
    element.appendChild(wrapper);
}

/**
 * Пустое состояние: короткая фраза и кнопка действия (ТЗ 6.1).
 * @param {HTMLElement} element
 * @param {{title: string, text?: string, actionLabel?: string, onAction?: Function}} options
 */
export function renderEmpty(element, { title, text = '', actionLabel = '', onAction = null } = {}) {
    element.replaceChildren();
    element.setAttribute('aria-busy', 'false');
    const card = document.createElement('section');
    card.className = 'glass-card state-card';

    const heading = document.createElement('h2');
    heading.className = 'state-card__title';
    heading.textContent = title;
    card.appendChild(heading);

    if (text) {
        const description = document.createElement('p');
        description.className = 'state-card__text';
        description.textContent = text;
        card.appendChild(description);
    }

    if (actionLabel && typeof onAction === 'function') {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn--primary state-card__action';
        button.textContent = actionLabel;
        button.addEventListener('click', () => onAction());
        card.appendChild(button);
    }

    element.appendChild(card);
}

/**
 * Ошибка загрузки с кнопкой «Повторить» (ТЗ 6.1).
 * Данные, которые уже были на экране, вызывающий код не стирает.
 * @param {HTMLElement} element
 * @param {{title?: string, text?: string, onRetry?: Function}} options
 */
export function renderError(
    element,
    {
        title = 'Не удалось загрузить данные',
        text = 'Проверь подключение и попробуй ещё раз.',
        onRetry = null,
    } = {}
) {
    element.replaceChildren();
    element.setAttribute('aria-busy', 'false');
    const card = document.createElement('section');
    card.className = 'glass-card state-card state-card--error';
    card.setAttribute('role', 'alert');

    const heading = document.createElement('h2');
    heading.className = 'state-card__title';
    heading.textContent = title;
    card.appendChild(heading);

    const description = document.createElement('p');
    description.className = 'state-card__text';
    description.textContent = text;
    card.appendChild(description);

    if (typeof onRetry === 'function') {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn--secondary state-card__action';
        button.textContent = 'Повторить';
        button.addEventListener('click', () => onRetry());
        card.appendChild(button);
    }

    element.appendChild(card);
}
