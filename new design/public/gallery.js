(() => {
  const initialized = new WeakSet();
  let viewer;
  let activeGallery;
  let returnFocus;
  const swipe = (element, change) => {
    let pointer;
    let suppressClick = false;
    element.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      pointer = {id:event.pointerId,x:event.clientX,y:event.clientY};
      element.setPointerCapture(event.pointerId);
    });
    element.addEventListener('pointerup', event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        suppressClick = true;
        change(dx < 0 ? 1 : -1);
      }
      pointer = null;
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    });
    element.addEventListener('pointercancel', () => {pointer = null;});
    element.addEventListener('click', event => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClick = false;
    }, true);
  };
  const refreshViewer = () => {
    if (!activeGallery) return;
    const {slides, current} = activeGallery;
    const original = slides[current].querySelector('img');
    const image = viewer.querySelector('.lightbox-image');
    image.src = original.currentSrc || original.src;
    image.alt = original.alt;
    viewer.querySelector('.lightbox-current').textContent = String(current + 1).padStart(2,'0');
    viewer.querySelector('.lightbox-total').textContent = String(slides.length).padStart(2,'0');
    viewer.querySelector('.lightbox-counter').setAttribute('aria-label', `Zdjęcie ${current + 1} z ${slides.length}`);
    viewer.querySelectorAll('[data-lightbox-index]').forEach((button,index) => button.setAttribute('aria-pressed', String(index === current)));
  };
  const createViewer = () => {
    if (viewer) return;
    viewer = document.createElement('dialog');
    viewer.className = 'photo-lightbox';
    viewer.id = 'photo-lightbox';
    viewer.setAttribute('aria-labelledby','lightbox-title');
    viewer.innerHTML = `<div class="lightbox-shell"><header class="lightbox-header"><div class="lightbox-heading"><h2 id="lightbox-title"></h2><p class="lightbox-subtitle"></p></div><div class="lightbox-toolbar"><span class="lightbox-counter" aria-live="polite" aria-atomic="true"><i data-lucide="images"></i><strong class="lightbox-current"></strong><span class="lightbox-divider">/</span><span class="lightbox-total"></span></span><button type="button" class="lightbox-control lightbox-close" aria-label="Zamknij galerię" autofocus><i data-lucide="x"></i></button></div></header><div class="lightbox-body"><button type="button" class="lightbox-control lightbox-prev" aria-label="Poprzednie zdjęcie"><i data-lucide="arrow-left"></i></button><div class="lightbox-stage"><img class="lightbox-image" alt="" draggable="false"></div><button type="button" class="lightbox-control lightbox-next" aria-label="Następne zdjęcie"><i data-lucide="arrow-right"></i></button></div><footer class="lightbox-footer"><div class="lightbox-thumbnails" role="group" aria-label="Wybierz zdjęcie"></div></footer></div>`;
    document.body.append(viewer);
    viewer.querySelector('.lightbox-close').addEventListener('click', () => viewer.close());
    viewer.querySelector('.lightbox-prev').addEventListener('click', () => activeGallery.show(activeGallery.current - 1));
    viewer.querySelector('.lightbox-next').addEventListener('click', () => activeGallery.show(activeGallery.current + 1));
    viewer.addEventListener('keydown', event => {
      if (!activeGallery || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      activeGallery.show(event.key === 'Home' ? 0 : event.key === 'End' ? activeGallery.slides.length - 1 : activeGallery.current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    viewer.addEventListener('close', () => {
      document.documentElement.classList.remove('photo-viewer-open');
      activeGallery = null;
      if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    });
    swipe(viewer.querySelector('.lightbox-stage'), step => activeGallery.show(activeGallery.current + step));
    window.lucide?.createIcons({attrs:{'aria-hidden':'true'}});
  };
  const openViewer = (gallery, state, trigger) => {
    createViewer();
    activeGallery = state;
    returnFocus = trigger;
    viewer.querySelector('#lightbox-title').textContent = gallery.dataset.galleryName || 'Zdjęcia zwierzaka';
    const profile = gallery.closest('.profile-hero');
    const breed = profile?.querySelector('.profile-breed')?.textContent;
    const city = profile?.querySelector('.profile-location strong')?.textContent;
    viewer.querySelector('.lightbox-subtitle').textContent = [breed, city].filter(Boolean).join(' · ');
    const thumbnails = viewer.querySelector('.lightbox-thumbnails');
    thumbnails.replaceChildren();
    state.slides.forEach((slide,index) => {
      const original = slide.querySelector('img');
      const button = document.createElement('button');
      const image = document.createElement('img');
      button.type = 'button';
      button.dataset.lightboxIndex = String(index);
      button.setAttribute('aria-label',`Pokaż zdjęcie ${index + 1}`);
      image.src = original.currentSrc || original.src;
      image.alt = '';
      image.draggable = false;
      button.append(image);
      button.addEventListener('click', () => state.show(index));
      thumbnails.append(button);
    });
    refreshViewer();
    document.documentElement.classList.add('photo-viewer-open');
    viewer.showModal();
  };
  const init = () => {
    document.querySelectorAll('[data-gallery]').forEach(gallery => {
      if (initialized.has(gallery)) return;
      initialized.add(gallery);
      const track = gallery.querySelector('.gallery-track');
      const viewport = gallery.querySelector('.gallery-viewport');
      const slides = Array.from(track.children);
      const thumbnails = Array.from(gallery.querySelectorAll('[data-gallery-index]'));
      const counter = gallery.querySelector('.gallery-counter');
      const state = {slides,current:0,show:null};
      const show = index => {
        state.current = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${state.current * 100}%)`;
        gallery.dataset.galleryCurrent = String(state.current);
        slides.forEach((slide, slideIndex) => slide.setAttribute('aria-hidden', String(slideIndex !== state.current)));
        thumbnails.forEach((thumbnail, thumbnailIndex) => thumbnail.setAttribute('aria-pressed', String(thumbnailIndex === state.current)));
        if (counter) counter.textContent = `${state.current + 1} / ${slides.length}`;
        const image = slides[state.current].querySelector('img');
        if (image) image.loading = 'eager';
        if (activeGallery === state) refreshViewer();
      };
      state.show = show;
      if (gallery.classList.contains('profile-gallery')) slides.forEach(slide => slide.style.setProperty('--gallery-background',`url(${JSON.stringify(slide.querySelector('img').src)})`));
      gallery.querySelectorAll('[data-gallery-step]').forEach(button => {
        button.addEventListener('click', () => show(state.current + Number(button.dataset.galleryStep)));
      });
      thumbnails.forEach(button => button.addEventListener('click', () => show(Number(button.dataset.galleryIndex))));
      swipe(viewport, step => show(state.current + step));
      if (viewport.hasAttribute('data-gallery-open')) viewport.addEventListener('click', () => openViewer(gallery,state,viewport));
      viewport.addEventListener('keydown', event => {
        const key = event.key;
        if (viewport.hasAttribute('data-gallery-open') && ['Enter',' '].includes(key)) {
          event.preventDefault();
          openViewer(gallery,state,viewport);
          return;
        }
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(key)) return;
        event.preventDefault();
        show(key === 'Home' ? 0 : key === 'End' ? slides.length - 1 : state.current + (key === 'ArrowRight' ? 1 : -1));
      });
      show(0);
    });
  };
  window.RafrafGallery = {init};
})();
