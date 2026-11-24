(() => {
  const controls = new Map();
  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  let active = null;
  let sequence = 0;
  let typed = '';
  let typedAt = 0;
  const close = () => {
    if (!active) return;
    active.list.hidden = true;
    active.wrapper.append(active.list);
    active.button.setAttribute('aria-expanded', 'false');
    active.button.removeAttribute('aria-activedescendant');
    active = null;
  };
  const sync = () => controls.forEach((control, select) => {
    if (!select.isConnected) {
      if (active === control) close();
      controls.delete(select);
      return;
    }
    control.value.textContent = select.selectedOptions[0]?.textContent || '';
    control.button.disabled = select.disabled;
    control.options.forEach((option, index) => option.setAttribute('aria-selected', String(index === select.selectedIndex)));
    if (select.validity.valid) control.button.removeAttribute('aria-invalid');
  });
  const highlight = (control, index) => {
    control.index = Math.max(0, Math.min(index, control.options.length - 1));
    control.options.forEach((option, i) => option.classList.toggle('is-active', i === control.index));
    const option = control.options[control.index];
    if (option) {
      control.button.setAttribute('aria-activedescendant', option.id);
      const top = option.offsetTop;
      const bottom = top + option.offsetHeight;
      if (top < control.list.scrollTop) control.list.scrollTop = top;
      else if (bottom > control.list.scrollTop + control.list.clientHeight) control.list.scrollTop = bottom - control.list.clientHeight;
    }
  };
  const open = control => {
    close();
    sync();
    const rect = control.button.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const width = Math.min(rect.width, viewportWidth - 24);
    const above = rect.top - 18;
    const below = viewportHeight - rect.bottom - 18;
    const root = control.button.closest('dialog') || document.body;
    root.append(control.list);
    control.list.style.width = `${width}px`;
    control.list.style.left = `${Math.max(12, Math.min(rect.left, viewportWidth - width - 12))}px`;
    control.list.style.maxHeight = '256px';
    control.list.style.top = `${rect.bottom + 6}px`;
    control.list.style.bottom = 'auto';
    control.list.hidden = false;
    const upwards = below < control.list.getBoundingClientRect().height && above > below;
    control.list.style.maxHeight = `${Math.max(72, Math.min(256, upwards ? above : below))}px`;
    control.list.style.top = upwards ? 'auto' : `${rect.bottom + 6}px`;
    control.list.style.bottom = upwards ? `${viewportHeight - rect.top + 6}px` : 'auto';
    control.button.setAttribute('aria-expanded', 'true');
    active = control;
    highlight(control, control.select.selectedIndex);
  };
  const choose = (control, index) => {
    if (control.select.options[index]?.disabled) return;
    control.select.selectedIndex = index;
    close();
    sync();
    control.button.focus({preventScroll:true});
    control.select.dispatchEvent(new Event('change', {bubbles:true}));
  };
  const init = (root = document) => {
    sync();
    root.querySelectorAll('select:not([data-native-state])').forEach(select => {
      if (controls.has(select)) return;
      const id = select.id || `custom-select-${++sequence}`;
      const label = select.getAttribute('aria-label') || select.labels?.[0]?.childNodes[0]?.textContent?.trim() || 'Wybierz opcję';
      const wrapper = document.createElement('span');
      wrapper.className = 'custom-select';
      const button = document.createElement('button');
      button.type = 'button';
      button.id = `${id}-trigger`;
      button.className = 'select-trigger';
      button.setAttribute('role', 'combobox');
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-haspopup', 'listbox');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', `${id}-listbox`);
      if (select.required) button.setAttribute('aria-required', 'true');
      const value = document.createElement('span');
      value.className = 'select-value';
      button.append(value);
      button.insertAdjacentHTML('beforeend', chevron);
      const list = document.createElement('span');
      list.id = `${id}-listbox`;
      list.className = 'select-listbox';
      list.hidden = true;
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', label);
      const options = Array.from(select.options, (option, index) => {
        const item = document.createElement('span');
        item.className = 'select-option';
        item.id = `${id}-option-${index}`;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(option.selected));
        if (option.disabled) item.setAttribute('aria-disabled', 'true');
        const text = document.createElement('span');
        text.textContent = option.textContent;
        item.append(text);
        item.insertAdjacentHTML('beforeend', check);
        list.append(item);
        return item;
      });
      select.before(wrapper);
      wrapper.append(select, button, list);
      select.hidden = true;
      select.tabIndex = -1;
      select.setAttribute('aria-hidden', 'true');
      const control = {select, wrapper, button, value, list, options, index:select.selectedIndex};
      controls.set(select, control);
      button.addEventListener('click', () => active === control ? close() : open(control));
      list.addEventListener('pointerdown', event => event.preventDefault());
      options.forEach((option, index) => {
        option.addEventListener('click', event => {event.preventDefault();choose(control, index);});
        option.addEventListener('pointermove', () => {
          control.index = index;
          options.forEach((item, i) => item.classList.toggle('is-active', i === index));
          button.setAttribute('aria-activedescendant', option.id);
        });
      });
      button.addEventListener('keydown', event => {
        const key = event.key;
        if (key === 'Escape' && active === control) {
          event.preventDefault();event.stopPropagation();close();return;
        }
        if (key === 'Tab') {close();return;}
        if (['ArrowDown','ArrowUp','Home','End'].includes(key)) {
          event.preventDefault();
          const wasOpen = active === control;
          if (!wasOpen) open(control);
          if (key === 'Home') highlight(control, 0);
          else if (key === 'End') highlight(control, options.length - 1);
          else if (wasOpen) highlight(control, control.index + (key === 'ArrowDown' ? 1 : -1));
        } else if (key === 'Enter' || key === ' ') {
          event.preventDefault();
          active === control ? choose(control, control.index) : open(control);
        } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          typed = Date.now() - typedAt > 600 ? key : typed + key;
          typedAt = Date.now();
          if (active !== control) open(control);
          const index = Array.from(select.options).findIndex(option => option.textContent.toLocaleLowerCase('pl').startsWith(typed.toLocaleLowerCase('pl')));
          if (index >= 0) highlight(control, index);
        }
      });
      select.addEventListener('change', sync);
      select.addEventListener('invalid', event => {
        event.preventDefault();
        button.setAttribute('aria-invalid', 'true');
        if (!active) {button.focus();open(control);}
      });
      select.form?.addEventListener('reset', () => queueMicrotask(sync));
    });
    sync();
  };
  document.addEventListener('pointerdown', event => {if (active && !active.wrapper.contains(event.target) && !active.list.contains(event.target)) close();});
  document.addEventListener('focusin', event => {if (active && !active.wrapper.contains(event.target) && !active.list.contains(event.target)) close();});
  document.addEventListener('scroll', event => {if (active && event.target !== active.list && !active.list.contains(event.target)) close();}, true);
  window.addEventListener('resize', close);
  document.querySelector('#modal')?.addEventListener('close', close);
  window.RafrafSelects = {init, sync, close};
  init();
})();
