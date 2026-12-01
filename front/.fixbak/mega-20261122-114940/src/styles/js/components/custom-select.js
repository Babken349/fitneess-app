/**
 * Кастомный select. Улучшает <select data-custom-select>:
 * нативный элемент остаётся в форме (скрытый), поэтому id, name, required,
 * .value, FormData, событие 'change' и динамическое добавление <option> работают как раньше.
 */

const NATIVE_VALUE = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
const NATIVE_INDEX = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');

const MAX_HEIGHT = 280;
const MIN_HEIGHT = 120;
const GAP = 6;
const EDGE = 12;
const TYPEAHEAD_MS = 600;

let uid = 0;

export class CustomSelect {
  constructor(select) {
    this.select = select;
    this.baseId = select.id || `custom-select-${++uid}`;
    this.items = [];
    this.activeIndex = -1;
    this.isOpen = false;
    this.query = '';
    this.queryTimer = 0;

    this.build();
    this.bind();
    this.render();
    this.mirrorAttributes();
  }

  build() {
    const { select, baseId } = this;

    this.root = document.createElement('div');
    this.root.className = 'custom-select';

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.id = `${baseId}-button`;
    this.button.className = 'custom-select__button';
    this.button.setAttribute('role', 'combobox');
    this.button.setAttribute('aria-haspopup', 'listbox');
    this.button.setAttribute('aria-expanded', 'false');
    this.button.setAttribute('aria-controls', `${baseId}-listbox`);
    this.button.innerHTML =
      `<span class="custom-select__value" id="${baseId}-value"></span>` +
      '<svg class="custom-select__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>';
    this.valueEl = this.button.firstElementChild;

    this.list = document.createElement('ul');
    this.list.id = `${baseId}-listbox`;
    this.list.className = 'custom-select__list';
    this.list.setAttribute('role', 'listbox');
    this.list.tabIndex = -1;

    const label = select.id ? document.querySelector(`label[for="${select.id}"]`) : null;
    if (label) {
      if (!label.id) label.id = `${baseId}-label`;
      this.button.setAttribute('aria-labelledby', `${label.id} ${baseId}-value`);
      this.list.setAttribute('aria-labelledby', label.id);
    }

    select.parentNode.insertBefore(this.root, select);
    this.root.append(select, this.button, this.list);
    select.classList.add('custom-select__native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    // Программная установка select.value / selectedIndex обновляет кнопку
    Object.defineProperty(select, 'value', {
      configurable: true,
      get() { return NATIVE_VALUE.get.call(this); },
      set: (v) => { NATIVE_VALUE.set.call(select, v); this.syncSelected(); },
    });
    Object.defineProperty(select, 'selectedIndex', {
      configurable: true,
      get() { return NATIVE_INDEX.get.call(this); },
      set: (v) => { NATIVE_INDEX.set.call(select, v); this.syncSelected(); },
    });
  }

  bind() {
    const { select, button, list } = this;

    button.addEventListener('click', () => (this.isOpen ? this.close() : this.open()));
    button.addEventListener('keydown', (e) => this.onKeydown(e));
    button.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); });
    button.addEventListener('blur', (e) => {
      if (this.isOpen && !this.root.contains(e.relatedTarget)) this.close();
    });

    list.addEventListener('mousedown', (e) => e.preventDefault()); // фокус остаётся на кнопке
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('[role="option"]');
      if (li) this.setActive(Number(li.dataset.index), false);
    });
    list.addEventListener('click', (e) => {
      const li = e.target.closest('[role="option"]');
      if (!li || li.getAttribute('aria-disabled') === 'true') return;
      this.commit(Number(li.dataset.index));
      this.close({ focus: true });
    });

    // label[for] и select.focus() из валидации переводят фокус на кнопку
    select.addEventListener('focus', () => button.focus());
    select.form?.addEventListener('reset', () => setTimeout(() => this.syncSelected()));

    this.onOutside = (e) => { if (!this.root.contains(e.target)) this.close(); };
    this.onReposition = (e) => {
      if (e && e.target instanceof Node && this.list.contains(e.target)) return;
      this.position();
    };

    new MutationObserver((records) => {
      if (records.some((r) => r.type !== 'attributes')) this.render();
      else { this.mirrorAttributes(); this.syncSelected(); }
    }).observe(select, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['selected', 'disabled', 'aria-invalid', 'aria-describedby', 'required', 'label'],
    });
  }

  /* ---------- Отрисовка ---------- */

  render() {
    this.list.replaceChildren();
    this.items = [...this.select.options].map((opt, i) => {
      const li = document.createElement('li');
      li.id = `${this.baseId}-option-${i}`;
      li.className = 'custom-select__option';
      li.setAttribute('role', 'option');
      li.dataset.index = String(i);
      li.textContent = opt.textContent.trim();
      if (opt.value === '') li.classList.add('custom-select__option--empty');
      if (opt.disabled) li.setAttribute('aria-disabled', 'true');
      this.list.append(li);
      return li;
    });
    this.syncSelected();
  }

  syncSelected() {
    const idx = this.select.selectedIndex;
    this.items.forEach((li, i) => li.setAttribute('aria-selected', i === idx ? 'true' : 'false'));
    const opt = this.select.options[idx];
    this.valueEl.textContent = opt ? opt.textContent.trim() : (this.select.dataset.placeholder || '');
    this.button.dataset.empty = !opt || opt.value === '' ? 'true' : 'false';
  }

  mirrorAttributes() {
    const { select, button } = this;
    for (const attr of ['aria-describedby', 'aria-invalid']) {
      const v = select.getAttribute(attr);
      if (v === null) button.removeAttribute(attr);
      else button.setAttribute(attr, v);
    }
    button.disabled = select.disabled;
    button.setAttribute('aria-required', select.required ? 'true' : 'false');
  }

  /* ---------- Открытие / закрытие ---------- */

  open() {
    if (this.isOpen || this.select.disabled || !this.items.length) return;
    this.position();
    this.isOpen = true;
    this.root.classList.add('is-open');
    this.button.setAttribute('aria-expanded', 'true');

    const sel = this.select.selectedIndex;
    this.setActive(sel >= 0 ? sel : this.firstEnabled());

    document.addEventListener('pointerdown', this.onOutside, true);
    window.addEventListener('resize', this.onReposition);
    window.addEventListener('scroll', this.onReposition, true);
  }

  close({ focus = false } = {}) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove('is-open');
    this.button.setAttribute('aria-expanded', 'false');
    this.button.removeAttribute('aria-activedescendant');
    this.items.forEach((li) => li.classList.remove('is-active'));
    this.activeIndex = -1;

    document.removeEventListener('pointerdown', this.onOutside, true);
    window.removeEventListener('resize', this.onReposition);
    window.removeEventListener('scroll', this.onReposition, true);
    if (focus) this.button.focus();
  }

  // Открывается вверх, если снизу мало места (с учётом нижней мобильной навигации)
  position() {
    const rect = this.button.getBoundingClientRect();
    let limit = window.innerHeight;
    const nav = document.querySelector('.nav-mobile');
    if (nav && getComputedStyle(nav).display !== 'none') {
      limit = Math.min(limit, nav.getBoundingClientRect().top);
    }
    const below = limit - rect.bottom - GAP - EDGE;
    const above = rect.top - GAP - EDGE;
    const wanted = Math.min(MAX_HEIGHT, this.items.length * 46 + 12);
    const up = below < wanted && above > below;

    this.root.classList.toggle('is-up', up);
    this.list.style.maxHeight = `${Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, up ? above : below))}px`;
  }

  /* ---------- Выбор и навигация ---------- */

  commit(index) {
    const opt = this.select.options[index];
    if (!opt || opt.disabled) return;
    const changed = this.select.selectedIndex !== index;
    this.select.selectedIndex = index; // обновляет кнопку через переопределённый сеттер
    if (changed) {
      this.select.dispatchEvent(new Event('input', { bubbles: true }));
      this.select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  isEnabled(i) {
    return this.items[i] && this.items[i].getAttribute('aria-disabled') !== 'true';
  }

  firstEnabled() {
    return this.items.findIndex((_, i) => this.isEnabled(i));
  }

  lastEnabled() {
    for (let i = this.items.length - 1; i >= 0; i--) if (this.isEnabled(i)) return i;
    return -1;
  }

  setActive(index, scroll = true) {
    if (index < 0 || index >= this.items.length) return;
    this.items[this.activeIndex]?.classList.remove('is-active');
    this.activeIndex = index;
    const li = this.items[index];
    li.classList.add('is-active');
    this.button.setAttribute('aria-activedescendant', li.id);
    if (scroll) li.scrollIntoView({ block: 'nearest' });
  }

  move(step) {
    let i = this.activeIndex;
    for (let n = 0; n < this.items.length; n++) {
      i += step;
      if (i < 0 || i >= this.items.length) return;
      if (this.isEnabled(i)) return this.setActive(i);
    }
  }

  typeahead(ch) {
    clearTimeout(this.queryTimer);
    this.query += ch.toLowerCase();
    this.queryTimer = setTimeout(() => { this.query = ''; }, TYPEAHEAD_MS);

    const repeated = this.query.length > 1 && [...this.query].every((c) => c === this.query[0]);
    const needle = repeated ? this.query[0] : this.query;
    const from = this.query.length === 1 || repeated ? this.activeIndex + 1 : Math.max(this.activeIndex, 0);

    for (let n = 0; n < this.items.length; n++) {
      const i = (from + n) % this.items.length;
      if (this.isEnabled(i) && this.items[i].textContent.trim().toLowerCase().startsWith(needle)) {
        if (!this.isOpen) this.open();
        this.setActive(i);
        return;
      }
    }
  }

  onKeydown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (this.isOpen) this.move(1); else this.open();
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (this.isOpen) this.move(-1); else this.open();
        break;
      case 'Home':
        e.preventDefault();
        if (!this.isOpen) this.open();
        this.setActive(this.firstEnabled());
        break;
      case 'End':
        e.preventDefault();
        if (!this.isOpen) this.open();
        this.setActive(this.lastEnabled());
        break;
      case 'Enter':
      case ' ':
        if (e.key === ' ' && this.query) { e.preventDefault(); this.typeahead(' '); break; }
        e.preventDefault();
        if (!this.isOpen) { this.open(); break; }
        this.commit(this.activeIndex);
        this.close({ focus: true });
        break;
      case 'Escape':
        if (this.isOpen) { e.preventDefault(); this.close({ focus: true }); }
        break;
      case 'Tab':
        this.close();
        break;
      default:
        if (e.key.length === 1) this.typeahead(e.key);
    }
  }
}

export function initCustomSelects(root = document) {
  root.querySelectorAll('select[data-custom-select]').forEach((select) => {
    if (!select.customSelect) select.customSelect = new CustomSelect(select);
  });
}

initCustomSelects();