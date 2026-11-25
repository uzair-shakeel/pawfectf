(() => {
  const palettes = ['coconut','coast','forest'];
  const modes = ['light','dark'];
  let saved = {};
  try {saved = JSON.parse(localStorage.getItem('rafraf-appearance-v1')) || {};} catch {}
  const query = new URLSearchParams(location.search);
  const root = document.documentElement;
  const palette = query.get('palette') || saved.palette;
  const mode = query.get('mode') || saved.mode;
  root.dataset.palette = palettes.includes(palette) ? palette : 'coconut';
  root.dataset.mode = modes.includes(mode) ? mode : 'light';
  const sync = () => {
    document.querySelectorAll('[data-palette-option]').forEach(button=>button.setAttribute('aria-pressed', String(button.dataset.paletteOption === root.dataset.palette)));
    document.querySelectorAll('[data-mode-option]').forEach(button=>button.setAttribute('aria-pressed', String(button.dataset.modeOption === root.dataset.mode)));
    const toggle = document.querySelector('#theme-toggle');
    const dark = root.dataset.mode === 'dark';
    toggle.innerHTML = `<i data-lucide="${dark ? 'sun' : 'moon'}"></i>`;
    toggle.setAttribute('aria-label',dark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny');
    toggle.title = toggle.getAttribute('aria-label');
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--page').trim();
    if (window.lucide) window.lucide.createIcons({attrs:{'aria-hidden':'true'}});
  };
  const save = () => {
    try {localStorage.setItem('rafraf-appearance-v1',JSON.stringify({palette:root.dataset.palette,mode:root.dataset.mode}));} catch {}
    const url = new URL(location.href);
    url.searchParams.set('palette',root.dataset.palette);
    url.searchParams.set('mode',root.dataset.mode);
    history.replaceState(null,'',url);
    sync();
  };
  const initialize = () => {
    const trigger = document.querySelector('#appearance-trigger');
    const panel = document.querySelector('#appearance-panel');
    const close = (focus = false) => {panel.hidden = true;trigger.setAttribute('aria-expanded','false');if(focus) trigger.focus();};
    trigger.addEventListener('click',()=>{panel.hidden = !panel.hidden;trigger.setAttribute('aria-expanded',String(!panel.hidden));});
    document.querySelector('#appearance-close').addEventListener('click',()=>close(true));
    document.addEventListener('click',event=>{if(!event.target.closest('.appearance-control')) close();});
    document.addEventListener('keydown',event=>{if(event.key === 'Escape' && !panel.hidden) close(true);});
    document.addEventListener('focusin',event=>{if(!event.target.closest('.appearance-control')) close();});
    document.querySelector('#theme-toggle').addEventListener('click',()=>{root.dataset.mode = root.dataset.mode === 'dark' ? 'light' : 'dark';save();});
    document.querySelectorAll('[data-palette-option],[data-mode-option]').forEach(button=>button.addEventListener('click',()=>{
      if(button.dataset.paletteOption) root.dataset.palette = button.dataset.paletteOption;
      if(button.dataset.modeOption) root.dataset.mode = button.dataset.modeOption;
      save();
    }));
    sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, {once:true});
  else initialize();
})();
