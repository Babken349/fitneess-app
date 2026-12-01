/**
 * Показывает всплывающее уведомление.
 * @param {string} text - Текст уведомления
 * @param {string} type - 'success' или 'error'
 */
export function showToast(text, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = text;
    
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}