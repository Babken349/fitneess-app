/**
 * Подсвечивает активный пункт меню в готовой разметке страницы (ТЗ 4.4).
 * Принимает и { active }, и строку: старые страницы вызывают mountShell('home').
 * @param {{active?: string}|string} [options] - home, workouts, progress, study, profile
 * @returns {HTMLElement|null} элемент main страницы
 */
export function mountShell(options = 'home') {
  const active = typeof options === 'string' ? options : options?.active ?? 'home';
  const links = document.querySelectorAll('.sidebar__link, .nav-mobile__item');
  links.forEach((link) => {
    const isActive = link.dataset.target === active;
    link.classList.toggle('sidebar__link--active', isActive && link.classList.contains('sidebar__link'));
    link.classList.toggle('nav-mobile__item--active', isActive && link.classList.contains('nav-mobile__item'));
    if (isActive) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  return document.querySelector('main');
}
