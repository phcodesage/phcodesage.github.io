(() => {
  const trigger = document.querySelector('#profile-story-trigger');
  const story = document.querySelector('#profile-story');
  const close = document.querySelector('#story-close');
  const image = document.querySelector('#story-image');
  const caption = document.querySelector('#story-caption');
  const counter = document.querySelector('#story-counter');
  const progress = document.querySelector('.story-progress');
  const previous = document.querySelector('.story-nav.previous');
  const next = document.querySelector('.story-nav.next');
  const reactionButtons = [...document.querySelectorAll('[data-story-reaction]')];
  const reactionBurst = document.querySelector('.story-reaction-burst');
  const reactionStatus = document.querySelector('.story-reaction-status');

  const stories = [
    { src: 'assets/about/rechcel-at-a-restaurant-640.webp', alt: 'Rechcel at a restaurant', caption: 'A quiet moment at a restaurant.' },
    { src: 'assets/about/rechcel-at-the-desk-640.webp', alt: 'Rechcel at his desk', caption: 'Building, testing, and improving.' },
    { src: 'assets/about/rechcel-cafe-640.webp', alt: 'Rechcel at a cafe', caption: 'Coffee and a little time to think.' },
    { src: 'assets/about/rechcel-harbour-city.webp', alt: 'Rechcel at Harbour City', caption: 'Out and about in the city.' },
    { src: 'assets/about/rechcel-in-a-blazer-640.webp', alt: 'Rechcel in a blazer', caption: 'Ready for the next conversation.' },
    { src: 'assets/about/rechcel-in-a-blue-shirt.webp', alt: 'Rechcel in a blue shirt', caption: 'A simple day, a clear plan.' },
    { src: 'assets/about/rechcel-on-a-call-640.webp', alt: 'Rechcel on a call', caption: 'Talking through an idea.' },
    { src: 'assets/about/rechcel-out-and-about-640.webp', alt: 'Rechcel out and about', caption: 'Taking the work beyond the desk.' },
    { src: 'assets/about/rechcel-poolside-640.webp', alt: 'Rechcel poolside', caption: 'A little reset between projects.' },
  ];

  let current = 0;
  let timer;
  let paused = false;
  const storageKey = 'phcodesage-story-reactions';
  const reactionEmojis = { love: '❤️', laugh: '😂', wow: '😮', fire: '🔥', like: '👍' };
  let reactions = {};

  function readReactions() {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
      console.warn('Could not read saved story reactions.', error);
      return {};
    }
  }

  function saveReactions() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(reactions));
    } catch (error) {
      console.warn('Could not save story reaction.', error);
    }
  }

  function renderReactionState() {
    const selected = reactions[String(current)];
    reactionButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.storyReaction === selected));
    });
  }

  function animateReaction(emoji) {
    if (!reactionBurst) return;
    for (let i = 0; i < 5; i += 1) {
      const particle = document.createElement('span');
      particle.textContent = emoji;
      particle.style.setProperty('--drift', `${(i - 2) * 34 + (Math.random() * 18 - 9)}px`);
      particle.style.animationDelay = `${i * 0.07}s`;
      reactionBurst.append(particle);
      setTimeout(() => particle.remove(), 1500);
    }
  }

  function react(reaction) {
    const key = String(current);
    if (reactions[key] === reaction) delete reactions[key];
    else reactions[key] = reaction;
    saveReactions();
    renderReactionState();
    animateReaction(reactionEmojis[reaction]);
    if (reactionStatus) reactionStatus.textContent = reactions[key] ? `${reactionEmojis[reaction]} reaction saved` : 'Reaction removed';
  }

  function renderProgress() {
    if (!progress) return;
    progress.replaceChildren();
    stories.forEach((_, index) => {
      const bar = document.createElement('span');
      if (index < current) bar.classList.add('done');
      if (index === current) bar.classList.add('active');
      progress.append(bar);
    });
  }

  function scheduleNext() {
    clearTimeout(timer);
    if (paused || !story || story.hidden) return;
    timer = setTimeout(() => show(current + 1), 5000);
  }

  function show(index) {
    current = (index + stories.length) % stories.length;
    const item = stories[current];
    if (image) {
      image.src = item.src;
      image.alt = item.alt;
    }
    if (caption) caption.textContent = item.caption;
    if (counter) counter.textContent = `${current + 1} / ${stories.length}`;
    renderProgress();
    renderReactionState();
    scheduleNext();
  }

  function open() {
    if (!story) return;
    story.hidden = false;
    trigger?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('story-open');
    show(0);
    close?.focus();
  }

  function closeStory() {
    if (!story) return;
    clearTimeout(timer);
    story.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('story-open');
    trigger?.focus();
  }

  trigger?.addEventListener('click', open);
  close?.addEventListener('click', closeStory);
  previous?.addEventListener('click', () => show(current - 1));
  next?.addEventListener('click', () => show(current + 1));
  reactionButtons.forEach(button => button.addEventListener('click', () => react(button.dataset.storyReaction)));
  story?.addEventListener('pointerdown', event => {
    if (event.target.closest('.story-nav, .story-close')) return;
    paused = true;
    clearTimeout(timer);
  });
  story?.addEventListener('pointerup', () => {
    paused = false;
    scheduleNext();
  });
  document.addEventListener('keydown', event => {
    if (!story || story.hidden) return;
    if (event.key === 'Escape') closeStory();
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  reactions = readReactions();
})();
