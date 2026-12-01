import { login } from '../api/auth.js';
import { showToast } from '../components/toast.js';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const identifierInput = document.getElementById('identifier');
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('toggle-password');
    const submitBtn = document.getElementById('btn-submit');
    
    // Поля для вывода ошибок
    const fieldIdentifier = document.getElementById('field-identifier');
    const fieldPassword = document.getElementById('field-password');
    const errorIdentifier = document.getElementById('error-identifier');
    const errorPassword = document.getElementById('error-password');

    // После регистрации сюда приходит ?identifier=<логин>: подставляем его в поле.
    const prefilled = new URLSearchParams(window.location.search).get('identifier');
    if (prefilled) {
        identifierInput.value = prefilled;
        passwordInput.focus();
    }

    // 1. Логика кнопки "Показать/Скрыть" пароль
    toggleBtn.addEventListener('click', () => {        const isPassword = passwordInput.type === 'password';
        
        // Меняем тип поля
        passwordInput.type = isPassword ? 'text' : 'password';
        
        // Меняем текст кнопки
        toggleBtn.textContent = isPassword ? 'Скрыть' : 'Показать';
        
        // Меняем aria-pressed для скринридеров
        toggleBtn.setAttribute('aria-pressed', isPassword ? 'true' : 'false');
    });

    // 2. Обработка отправки формы
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Останавливаем перезагрузку страницы

        // Сброс старых ошибок
        clearErrors();

        // Валидация
        let isValid = true;
        
        if (!identifierInput.value.trim()) {
            showFieldError(fieldIdentifier, errorIdentifier, 'Введи email или логин');
            isValid = false;
        }
        
        if (!passwordInput.value) {
            showFieldError(fieldPassword, errorPassword, 'Введи пароль');
            isValid = false;
        }

        if (!isValid) return; // Если есть ошибки, дальше не идем

        // Блокируем кнопку на время запроса
        submitBtn.disabled = true;
        submitBtn.textContent = 'Загрузка...';

        try {
            // Отправляем реальный запрос на бэкенд
            await login(identifierInput.value.trim(), passwordInput.value);
            
            // Если успех — переходим на главную
            window.location.replace('./home.html');

        } catch (error) {
            // Если бэкенд вернул ошибку
            if (error.status === 401) {
                // ТЗ 6.2: "Неверный email, логин или пароль."
                showFieldError(fieldPassword, errorPassword, 'Неверный email, логин или пароль.');
            } else {
                // Остальные ошибки показываем как тост (уведомление)
                showToast(error.message, 'error');
            }
        } finally {
            // Возвращаем кнопку в исходное состояние
            submitBtn.disabled = false;
            submitBtn.textContent = 'Войти';
        }
    });

    // Вспомогательные функции
    function showFieldError(fieldWrapper, errorSpan, message) {
        fieldWrapper.classList.add('field--has-error');
        errorSpan.textContent = message;
    }

    function clearErrors() {
        fieldIdentifier.classList.remove('field--has-error');
        fieldPassword.classList.remove('field--has-error');
        errorIdentifier.textContent = '';
        errorPassword.textContent = '';
    }
});