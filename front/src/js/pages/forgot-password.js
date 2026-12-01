import { requestPasswordReset } from '../api/auth.js';
import { showToast } from '../components/toast.js';

/**
 * Восстановление пароля: POST /api/v1/password-reset/forgot-password { email }.
 * Ответ одинаков для любого адреса (не раскрываем, есть ли такой аккаунт).
 */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('forgot-form');
    const input = document.getElementById('email');
    const wrapper = document.getElementById('field-email');
    const errorNode = document.getElementById('error-email');
    const status = document.getElementById('form-status');
    const submit = document.getElementById('btn-submit');
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const setError = (text) => {
        wrapper.classList.toggle('field--has-error', Boolean(text));
        errorNode.textContent = text;
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        setError('');
        status.hidden = true;
        const email = input.value.trim();
        if (!email) return setError('Введи email');
        if (!EMAIL_PATTERN.test(email)) return setError('Похоже, в адресе опечатка');

        submit.disabled = true;
        submit.textContent = 'Отправляем...';
        try {
            await requestPasswordReset(email);
            showSent();
        } catch (error) {
            // 404 на незнакомый адрес показываем так же, как успех: аккаунты не раскрываем.
            if (error?.status === 404) showSent();
            else if (error?.status === 422) setError('Проверь адрес email');
            else showToast(error?.message || 'Не удалось отправить ссылку. Попробуй ещё раз.', 'error');
        } finally {
            submit.disabled = false;
            submit.textContent = 'Отправить ссылку';
        }
    });

    function showSent() {
        status.textContent = 'Если такой адрес есть, мы отправили ссылку.';
        status.hidden = false;
    }
});
