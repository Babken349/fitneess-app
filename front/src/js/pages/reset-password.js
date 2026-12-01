import { resetPassword } from '../api/auth.js';
import { config } from '../config.js';
import { showToast } from '../components/toast.js';

/**
 * Новый пароль: POST /api/v1/password-reset/reset-password { token, new_password }.
 * Токен берётся из адреса страницы (?token=...), куда ведёт ссылка из письма.
 */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('reset-form');
    const input = document.getElementById('password');
    const wrapper = document.getElementById('field-password');
    const errorNode = document.getElementById('error-password');
    const status = document.getElementById('form-status');
    const submit = document.getElementById('btn-submit');
    const newRequest = document.getElementById('link-new-request');
    const token = new URLSearchParams(window.location.search).get('token');

    const setError = (text) => {
        wrapper.classList.toggle('field--has-error', Boolean(text));
        errorNode.textContent = text;
    };
    const showStatus = (text) => {
        status.textContent = text;
        status.hidden = !text;
    };
    let linkInvalid = false;
    const invalidLink = () => {
        linkInvalid = true;
        showStatus('Ссылка недействительна или устарела. Запроси новую.');
        newRequest.hidden = false;
        submit.disabled = true;
    };

    if (!token) invalidLink();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        setError('');
        showStatus('');
        if (!token) return invalidLink();
        const password = input.value;
        if (!password) return setError('Введи пароль');
        if (password.length < config.MIN_PASSWORD_LENGTH)
            return setError(`Пароль не короче ${config.MIN_PASSWORD_LENGTH} символов`);
        if (password.length > config.MAX_PASSWORD_LENGTH)
            return setError(`Пароль не длиннее ${config.MAX_PASSWORD_LENGTH} символов`);

        submit.disabled = true;
        submit.textContent = 'Сохраняем...';
        try {
            await resetPassword(token, password);
            showToast('Пароль изменён. Войди снова.');
            window.location.replace('./login.html');
        } catch (error) {
            if (error?.status === 422) setError(`Пароль не короче ${config.MIN_PASSWORD_LENGTH} символов`);
            else if (error?.status >= 400 && error.status < 500) invalidLink();
            else showToast(error?.message || 'Не удалось сохранить пароль. Попробуй ещё раз.', 'error');
        } finally {
            if (!linkInvalid) {
                submit.disabled = false;
                submit.textContent = 'Сохранить пароль';
            }
        }
    });
});
