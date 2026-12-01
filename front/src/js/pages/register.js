import { register, login } from '../api/auth.js';
import { config } from '../config.js';
import { showToast } from '../components/toast.js';

/**
 * Экран регистрации: POST /api/v1/users/register, затем автоматический вход
 * (POST /api/v1/auth/login) и переход на экран согласия.
 * Ошибки бэкенда показываем рядом с полем или уведомлением, текст сервера не выводим.
 */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('register-form');
    const submitBtn = document.getElementById('btn-submit');

    const fields = {
        login: {
            input: document.getElementById('login'),
            wrapper: document.getElementById('field-login'),
            error: document.getElementById('error-login'),
        },
        email: {
            input: document.getElementById('email'),
            wrapper: document.getElementById('field-email'),
            error: document.getElementById('error-email'),
        },
        password: {
            input: document.getElementById('password'),
            wrapper: document.getElementById('field-password'),
            error: document.getElementById('error-password'),
        },
        age: {
            input: document.getElementById('age'),
            wrapper: document.getElementById('field-age'),
            error: document.getElementById('error-age'),
        },
    };

    // Бэкенд требует логин длиной 4–50 символов (UserCreate.login).
    const LOGIN_MIN = 4;
    const LOGIN_MAX = 50;
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors();

        const values = {
            login: fields.login.input.value.trim(),
            email: fields.email.input.value.trim(),
            password: fields.password.input.value,
        };

        if (!validate(values)) return;

        submitBtn.disabled = true;
        submitBtn.textContent = 'Создаём аккаунт...';

        try {
            await register(values);
            // Регистрация отвечает 201 без токенов: сразу входим теми же данными.
            await login(values.login, values.password);
            showToast('Аккаунт создан');
            window.location.replace('./consent.html');
        } catch (error) {
            handleError(error, values);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Зарегистрироваться';
        }
    });

    /** @param {{login: string, email: string, password: string}} values */
    function validate(values) {
        let valid = true;

        if (!values.login) {
            setFieldError('login', 'Введи логин');
            valid = false;
        } else if (values.login.length < LOGIN_MIN || values.login.length > LOGIN_MAX) {
            setFieldError('login', `Логин: от ${LOGIN_MIN} до ${LOGIN_MAX} символов`);
            valid = false;
        }

        if (!values.email) {
            setFieldError('email', 'Введи email');
            valid = false;
        } else if (!EMAIL_PATTERN.test(values.email)) {
            setFieldError('email', 'Похоже, в адресе опечатка');
            valid = false;
        }

        if (!values.password) {
            setFieldError('password', 'Введи пароль');
            valid = false;
        } else if (values.password.length < config.MIN_PASSWORD_LENGTH) {
            setFieldError('password', `Пароль не короче ${config.MIN_PASSWORD_LENGTH} символов`);
            valid = false;
        } else if (values.password.length > config.MAX_PASSWORD_LENGTH) {
            setFieldError('password', `Пароль не длиннее ${config.MAX_PASSWORD_LENGTH} символов`);
            valid = false;
        }

        if (!fields.age.input.checked) {
            setFieldError('age', 'Нужно подтвердить возраст');
            valid = false;
        }

        return valid;
    }

    /**
     * @param {Error & {status?: number, fieldErrors?: Record<string, string>}} error
     * @param {{login: string, email: string, password: string}} values
     */
    function handleError(error, values) {
        const status = error?.status ?? 0;

        if (status === 0) {
            showToast('Нет подключения. Проверь сеть и попробуй ещё раз.', 'error');
            return;
        }

        if (status === 409) {
            // Бэкенд отвечает 409 и на занятый email, и на занятый логин.
            const detail = String(error.message || '').toLowerCase();
            if (detail.includes('email') || detail.includes('почт')) {
                setFieldError('email', 'Этот email уже занят');
            } else if (detail.includes('логин') || detail.includes('login')) {
                setFieldError('login', 'Этот логин уже занят');
            } else {
                showToast('Такой аккаунт уже есть. Попробуй войти.', 'error');
            }
            return;
        }

        if (status === 422) {
            // Pydantic отдаёт {detail: [{loc, msg}]}: http.js раскладывает это в fieldErrors.
            const fieldErrors = error.fieldErrors || {};
            let shown = false;
            for (const [field, message] of Object.entries(fieldErrors)) {
                if (fields[field]) {
                    setFieldError(field, fieldText(field, message));
                    shown = true;
                }
            }
            if (!shown) showToast('Проверь заполнение полей.', 'error');
            return;
        }

        if (status === 400) {
            showToast('Проверь заполнение полей.', 'error');
            return;
        }

        if (status === 401) {
            // Аккаунт создан, но автоматический вход не удался.
            showToast('Аккаунт создан, но войти не удалось. Войди вручную.', 'error');
            window.location.replace(`./login.html?identifier=${encodeURIComponent(values.login)}`);
            return;
        }

        showToast('Что-то пошло не так на нашей стороне. Попробуй ещё раз.', 'error');
    }

    /** Понятный текст вместо сообщения валидатора Pydantic. */
    function fieldText(field, message) {
        const ru = {
            login: 'Логин: от 4 до 50 символов',
            email: 'Проверь адрес email',
            password: `Пароль не короче ${config.MIN_PASSWORD_LENGTH} символов`,
        };
        return ru[field] || message || 'Проверь это поле.';
    }

    function setFieldError(name, message) {
        const field = fields[name];
        if (!field) return;
        field.wrapper.classList.add('field--has-error');
        field.input.classList.add('field__input--error');
        field.error.textContent = message;
    }

    function clearErrors() {
        for (const field of Object.values(fields)) {
            field.wrapper.classList.remove('field--has-error');
            field.input.classList.remove('field__input--error');
            field.error.textContent = '';
        }
    }
});
