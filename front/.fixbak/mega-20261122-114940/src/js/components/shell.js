export function mountShell(active = 'home') {
    // Этот скрипт просто подсвечивает активную вкладку
    const links = document.querySelectorAll('.sidebar__link, .nav-mobile__item');
    
    links.forEach(link => {
        // Убираем активный класс у всех
        link.classList.remove('sidebar__link--active', 'nav-mobile__item--active');
        
        // Если это нужная ссылка, добавляем класс
        if (link.dataset.target === active) {
            if (link.classList.contains('sidebar__link')) {
                link.classList.add('sidebar__link--active');
            } else {
                link.classList.add('nav-mobile__item--active');
            }
        }
    });
}