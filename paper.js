(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const tabs = [...document.querySelectorAll('.tab')];
  const ids = panels.map(p => p.id);

  function show(id, push = true) {
    if (!ids.includes(id)) id = ids[0];
    panels.forEach(p => {
      const on = p.id === id;
      p.classList.toggle('active', on);
      p.toggleAttribute('inert', !on);
      p.setAttribute('aria-hidden', String(!on));
      if (on) p.scrollTop = 0;
    });
    tabs.forEach(t => {
      const on = t.dataset.target === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (push && location.hash.slice(1) !== id) history.replaceState(null, '', id === ids[0] ? location.pathname : `#${id}`);
  }

  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.target)));

  // In-page links like href="#contact" switch panels instead of scrolling.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (ids.includes(id)) { e.preventDefault(); show(id); }
  });

  // Keyboard: 1–5 jump; arrows cycle when focus is on the tabs or nowhere in particular.
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const cur = ids.indexOf(document.querySelector('.panel.active')?.id);
    if (/^[1-9]$/.test(e.key) && ids[+e.key - 1]) { show(ids[+e.key - 1]); return; }
    if (!(e.target === document.body || e.target.closest('.tabs'))) return;
    const step = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    show(ids[(cur + step + ids.length) % ids.length]);
    if (e.target.closest('.tabs')) document.querySelector('.tab[aria-selected="true"]')?.focus();
  });

  window.addEventListener('hashchange', () => show(location.hash.slice(1), false));
  show(location.hash.slice(1), false);

  // Theme
  const toggle = document.querySelector('#theme-toggle');
  const icon = toggle?.querySelector('.bi');
  function paintTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    if (icon) icon.className = `bi ${dark ? 'bi-sun-fill' : 'bi-moon-fill'}`;
    toggle?.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#202023' : '#fff9f5');
  }
  toggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const rect = toggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('phcodesage-theme', next); } catch {}
    paintTheme();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wave = document.createElement('span');
    wave.className = 'theme-wave';
    wave.style.setProperty('--theme-wave-x', `${x}px`);
    wave.style.setProperty('--theme-wave-y', `${y}px`);
    wave.style.setProperty('--theme-wave-size', `${radius * 2}px`);
    wave.style.background = next === 'dark' ? '#202023' : '#fff9f5';
    document.body.append(wave);
    wave.addEventListener('animationend', () => wave.remove(), { once: true });
  });
  paintTheme();

  const avatarWrap = document.querySelector('.avatar-wrap');
  if (avatarWrap) {
    setTimeout(() => {
      avatarWrap.classList.add('waving');
      setTimeout(() => avatarWrap.classList.remove('waving'), 3400);
    }, 3000);
  }

  // Featured work carousel
  const viewer = document.querySelector('.work-viewer');
  const carousel = document.querySelector('.work-carousel');
  const track = carousel?.querySelector('.work-track');
  const slides = [...(carousel?.querySelectorAll('.project-card') ?? [])];
  const viewButtons = [...(viewer?.querySelectorAll('[data-work-view]') ?? [])];
  const dots = carousel?.querySelector('.work-dots');
  const status = carousel?.querySelector('.work-status');
  const previous = carousel?.querySelector('[data-work-prev]');
  const next = carousel?.querySelector('[data-work-next]');
  const miniImage = document.querySelector('.work-mini-media img');
  const miniTitle = document.querySelector('.work-mini-title');
  const miniDescription = document.querySelector('.work-mini-description');
  const miniLink = document.querySelector('.work-mini-link');
  const miniAside = document.querySelector('.work-mini');
  const miniList = document.querySelector('.work-mini-list');
  let current = 0;
  let scrollTimer;
  let scrollResetTimer;
  let programmaticScroll = false;

  function updateMini(slide) {
    if (!slide) return;
    const image = slide.querySelector('img');
    const title = slide.querySelector('b')?.textContent || '';
    const description = slide.querySelector('small')?.textContent || '';
    if (miniImage && image) {
      miniImage.src = image.src;
      miniImage.alt = image.alt;
    }
    if (miniTitle) miniTitle.textContent = title;
    if (miniDescription) miniDescription.textContent = description;
    if (miniLink) {
      miniLink.href = slide.href;
      if (slide.target) miniLink.target = slide.target;
      else miniLink.removeAttribute('target');
      if (slide.rel) miniLink.rel = slide.rel;
      else miniLink.removeAttribute('rel');
    }
  }

  function renderUpNext(index) {
    if (!miniList) return;
    miniList.replaceChildren();
    for (let offset = 1; offset < slides.length; offset += 1) {
      const slide = slides[(index + offset) % slides.length];
      const image = slide.querySelector('img');
      const item = document.createElement('a');
      const copy = document.createElement('span');
      const title = document.createElement('b');
      const description = document.createElement('small');
      item.className = 'work-mini-item';
      item.href = slide.href;
      if (slide.target) item.target = slide.target;
      if (slide.rel) item.rel = slide.rel;
      if (image) {
        const thumbnail = document.createElement('img');
        thumbnail.src = image.src;
        thumbnail.alt = '';
        item.append(thumbnail);
      }
      copy.className = 'work-mini-item-copy';
      title.textContent = slide.querySelector('b')?.textContent || '';
      description.textContent = slide.querySelector('small')?.textContent || '';
      copy.append(title, description);
      item.append(copy);
      miniList.append(item);
    }
  }

  function selectSlide(slide) {
    if (!slide) return;
    const index = slides.indexOf(slide);
    slides.forEach(item => item.classList.toggle('selected', item === slide));
    if (viewer?.dataset.view === 'carousel') {
      renderUpNext(index);
      miniAside?.setAttribute('aria-label', 'Up next projects');
    } else {
      updateMini(slide);
      miniAside?.setAttribute('aria-label', 'Selected project preview');
    }
  }

  function goTo(index, announce = true, instant = false) {
    if (!track || !slides.length) return;
    current = ((index % slides.length) + slides.length) % slides.length;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const instantScroll = instant || reduceMotion;
    const centeredLeft = slides[current].offsetLeft - (track.clientWidth - slides[current].clientWidth) / 2;
    clearTimeout(scrollTimer);
    clearTimeout(scrollResetTimer);
    programmaticScroll = true;
    track.scrollTo({ left: centeredLeft, behavior: instantScroll ? 'auto' : 'smooth' });
    scrollResetTimer = setTimeout(() => {
      programmaticScroll = false;
    }, instantScroll ? 120 : 650);
    selectSlide(slides[current]);
    dots?.querySelectorAll('.work-dot').forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
    if (previous) previous.disabled = false;
    if (next) next.disabled = false;
    if (announce && status) status.textContent = `Project ${current + 1} of ${slides.length}: ${slides[current].querySelector('b')?.textContent}`;
  }

  if (carousel && track && slides.length && dots) {
    slides.forEach((slide, i) => {
      slide.addEventListener('pointerenter', () => selectSlide(slide));
      slide.addEventListener('focus', () => selectSlide(slide));
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'work-dot';
      dot.setAttribute('aria-label', `Show project ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dots.append(dot);
    });
    previous?.addEventListener('click', () => goTo(current - 1));
    next?.addEventListener('click', () => goTo(current + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(current + (e.key === 'ArrowRight' ? 1 : -1));
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        goTo(e.key === 'Home' ? 0 : slides.length - 1);
      }
    });
    track.addEventListener('scroll', () => {
      if (programmaticScroll) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const nearest = slides.reduce((best, slide, i) => {
          const target = slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
          const bestTarget = slides[best].offsetLeft - (track.clientWidth - slides[best].clientWidth) / 2;
          return Math.abs(target - track.scrollLeft) < Math.abs(bestTarget - track.scrollLeft) ? i : best;
        }, 0);
        if (nearest !== current) goTo(nearest, false, true);
      }, 80);
    }, { passive: true });
    goTo(0, false, true);
  }

  viewButtons.forEach(button => button.addEventListener('click', () => {
    if (!viewer) return;
    const view = button.dataset.workView;
    viewer.dataset.view = view;
    viewButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    slides.forEach((slide, i) => {
      if (view === 'carousel') {
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
      } else {
        slide.removeAttribute('aria-roledescription');
        slide.setAttribute('aria-label', slide.querySelector('b')?.textContent || '');
      }
    });
    if (track) {
      track.setAttribute('aria-label', view === 'carousel' ? 'Project slides' : `${view} project view`);
      track.tabIndex = view === 'carousel' ? 0 : -1;
    }
    if (carousel) {
      if (view === 'carousel') carousel.setAttribute('aria-roledescription', 'carousel');
      else carousel.removeAttribute('aria-roledescription');
    }
    if (view === 'carousel') goTo(current, false, true);
    else {
      if (track) track.scrollLeft = 0;
      selectSlide(slides[current]);
    }
  }));

  // Toast
  const bar = document.querySelector('#snackbar');
  let barTimer;
  function snack(msg) {
    if (!bar) return;
    bar.textContent = msg;
    bar.classList.add('show');
    clearTimeout(barTimer);
    barTimer = setTimeout(() => bar.classList.remove('show'), 2600);
  }

  // Copy email
  document.querySelector('#copy-email')?.addEventListener('click', async e => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); snack('Email copied'); }
    catch { location.href = `mailto:${email}`; }
  });

  // Contact form → FormSubmit AJAX
  const form = document.querySelector('#contact-form');
  const submit = document.querySelector('#contact-submit');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity() || submit.disabled) return;
    submit.disabled = true;
    const label = submit.innerHTML;
    submit.textContent = 'Sending…';
    try {
      const res = await fetch('https://formsubmit.co/ajax/rechceltoledo@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      if (!res.ok) throw new Error();
      form.reset();
      snack('Sent — I’ll reply within 24h');
      document.dispatchEvent(new CustomEvent('portfolio:inquiry-sent'));
    } catch {
      snack('Couldn’t send. Email me instead.');
    } finally {
      submit.disabled = false;
      submit.innerHTML = label;
    }
  });
})();
