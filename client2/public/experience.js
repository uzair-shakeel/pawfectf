(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const faqAnimations = new Map();
  const hero = document.querySelector('.hero-visual');
  const blinkActors = [
    {element: hero?.querySelector('.hero-blink-dog'), duration: 200, first: 1800, interval: [3800, 6200]},
    {element: hero?.querySelector('.hero-blink-cat'), duration: 340, first: 3400, interval: [4800, 7600]}
  ].filter(actor => actor.element);
  let heroVisible = false;
  let blinkReady = false;
  const canBlink = () => blinkReady && heroVisible && !document.hidden && !reducedMotion.matches;
  const scheduleBlink = (actor, delay) => {
    actor.timer = window.setTimeout(() => {
      if (!canBlink()) return;
      actor.animation = actor.element.animate([
        {opacity: 0, offset: 0},
        {opacity: 1, offset: .32},
        {opacity: 1, offset: .56},
        {opacity: 0, offset: 1}
      ], {duration: actor.duration, easing: 'ease-in-out'});
      actor.animation.onfinish = () => {actor.animation = null;};
      scheduleBlink(actor, actor.interval[0] + Math.random() * (actor.interval[1] - actor.interval[0]));
    }, delay);
  };
  const syncBlinks = () => {
    blinkActors.forEach(actor => {
      window.clearTimeout(actor.timer);
      actor.animation?.cancel();
      actor.animation = null;
      if (canBlink()) scheduleBlink(actor, actor.first);
    });
  };
  if (hero && blinkActors.length && typeof hero.animate === 'function') {
    const frame = new Image();
    frame.src = 'assets/hero-companions-blink.png';
    frame.decode().then(() => {blinkReady = true;syncBlinks();}).catch(() => {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        heroVisible = entries[0].isIntersecting;
        syncBlinks();
      }, {threshold: .15}).observe(hero);
    } else {
      heroVisible = true;
    }
    document.addEventListener('visibilitychange', syncBlinks);
    reducedMotion.addEventListener('change', syncBlinks);
  }
  let revealObserver;
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, {threshold: 0.06, rootMargin: '0px 0px -24px 0px'});
    document.querySelectorAll('main .section-heading, .pet-card, .adoption-layout, .steps-grid article, .people-grid>button, .community-grid>article, .guide-card, .faq-list details, .seller-cta').forEach((element, index) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.classList.add('reveal-pending');
      element.style.setProperty('--reveal-delay', `${index % 3 * 35}ms`);
      revealObserver.observe(element);
    });
  }
  const finishFaq = (details, opening) => {
    details.open = opening;
    details.style.overflow = '';
    delete details.dataset.expanded;
    faqAnimations.delete(details);
  };
  document.querySelectorAll('.faq-list details').forEach(details => {
    details.querySelector('summary').addEventListener('click', event => {
      if (reducedMotion.matches || typeof details.animate !== 'function') return;
      event.preventDefault();
      const previous = faqAnimations.get(details);
      const opening = previous ? !previous.opening : !details.open;
      const startHeight = details.getBoundingClientRect().height;
      previous?.animation.cancel();
      details.style.overflow = 'hidden';
      details.open = true;
      const expandedHeight = details.getBoundingClientRect().height;
      details.open = false;
      const collapsedHeight = details.getBoundingClientRect().height;
      details.open = true;
      details.dataset.expanded = String(opening);
      const animation = details.animate({height: [`${startHeight}px`, `${opening ? expandedHeight : collapsedHeight}px`]}, {duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)'});
      faqAnimations.set(details, {animation, opening});
      animation.onfinish = () => finishFaq(details, opening);
    });
  });
  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    revealObserver?.disconnect();
    document.querySelectorAll('.reveal-pending').forEach(element => element.classList.add('is-visible'));
    faqAnimations.forEach(({animation, opening}, details) => {
      animation.cancel();
      finishFaq(details, opening);
    });
  });
})();
