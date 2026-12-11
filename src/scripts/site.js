const header = document.querySelector('.site-header');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-navigation');
const progress = document.querySelector('#reading-progress-bar');

if (header && toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar navegação' : 'Abrir navegação');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir navegação');
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }));
  const activePage = document.body.dataset.page;
  const activeLink = nav.querySelector('[data-nav="' + activePage + '"]');
  if (activeLink) activeLink.setAttribute('aria-current', 'page');
}

const revealNodes = [...document.querySelectorAll('[data-reveal]')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  document.documentElement.classList.add('motion-ready');
  let revealFrame = 0;
  const revealVisibleSections = () => {
    revealFrame = 0;
    const viewport = window.innerHeight;
    revealNodes.forEach((node) => {
      if (node.classList.contains('is-visible')) return;
      const bounds = node.getBoundingClientRect();
      if (bounds.top < viewport * 1.12 && bounds.bottom > -viewport * .12) node.classList.add('is-visible');
    });
  };
  const scheduleRevealCheck = () => {
    if (!revealFrame) revealFrame = requestAnimationFrame(revealVisibleSections);
  };
  window.addEventListener('scroll', scheduleRevealCheck, { passive: true });
  window.addEventListener('resize', scheduleRevealCheck, { passive: true });
  scheduleRevealCheck();
} else {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
}

const updateReadingProgress = () => {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
  progress.style.width = value + '%';
};
window.addEventListener('scroll', updateReadingProgress, { passive: true });
updateReadingProgress();

// A trilha local só começa após um gesto explícito e carrega sob demanda.
const ambienceToggle = document.querySelector('.ambience-toggle');
const ambienceAudio = document.querySelector('#site-ambience');
let ambienceFadeFrame = 0;
const fadeAmbienceTo = (target, duration, onComplete) => {
  if (!ambienceAudio) return;
  cancelAnimationFrame(ambienceFadeFrame);
  const startVolume = ambienceAudio.volume;
  const startTime = performance.now();
  const animate = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    ambienceAudio.volume = startVolume + (target - startVolume) * progress;
    if (progress < 1) ambienceFadeFrame = requestAnimationFrame(animate);
    else onComplete?.();
  };
  ambienceFadeFrame = requestAnimationFrame(animate);
};
if (ambienceToggle && ambienceAudio) {
  ambienceToggle.addEventListener('click', async () => {
    const active = ambienceToggle.getAttribute('aria-pressed') === 'true';
    if (active) {
      ambienceToggle.setAttribute('aria-pressed', 'false');
      ambienceToggle.setAttribute('aria-label', 'Ativar som ambiente');
      ambienceToggle.title = 'Ativar som ambiente';
      fadeAmbienceTo(0, 650, () => {
        if (ambienceToggle.getAttribute('aria-pressed') === 'false') ambienceAudio.pause();
      });
      return;
    }
    try {
      cancelAnimationFrame(ambienceFadeFrame);
      ambienceAudio.volume = 0;
      await ambienceAudio.play();
      ambienceToggle.setAttribute('aria-pressed', 'true');
      ambienceToggle.setAttribute('aria-label', 'Desativar som ambiente');
      ambienceToggle.title = 'Desativar som ambiente';
      fadeAmbienceTo(.22, 1500);
    } catch {
      ambienceToggle.setAttribute('aria-pressed', 'false');
      ambienceToggle.setAttribute('aria-label', 'Som ambiente indisponível neste navegador');
      ambienceToggle.title = 'Som ambiente indisponível neste navegador';
    }
  });
}

// Uma lâmina de luz marca a passagem para cada nova cena sem tapar o conteúdo.
const chapterSheen = document.querySelector('.chapter-sheen');
if (chapterSheen && document.body.dataset.page === 'home' && !reduceMotion && 'IntersectionObserver' in window) {
  const chapterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (entry.target.id === 'inicio') return;
      chapterSheen.classList.remove('is-running');
      void chapterSheen.offsetWidth;
      chapterSheen.classList.add('is-running');
    });
  }, { threshold: .28 });
  document.querySelectorAll('body[data-page="home"] main > section').forEach((section) => chapterObserver.observe(section));
}

const intro = document.querySelector('[data-intro]');
let introSeen = false;
try {
  introSeen = sessionStorage.getItem('arkhavel-intro-seen') === 'true';
} catch {
  introSeen = true;
}
const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
if (intro && (forceIntro || !introSeen)) {
  try { sessionStorage.setItem('arkhavel-intro-seen', 'true'); } catch { /* A abertura continua disponível sem armazenamento. */ }
  const previousOverflow = document.body.style.overflow;
  let closed = false;
  intro.hidden = false;
  intro.classList.toggle('is-static', reduceMotion);
  document.body.classList.add('intro-active');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => intro.classList.add('is-active'));
  const skip = intro.querySelector('[data-intro-skip]');
  const enter = intro.querySelector('[data-intro-enter]');
  skip?.focus({ preventScroll: true });
  const closeIntro = () => {
    if (closed) return;
    closed = true;
    intro.classList.add('is-leaving');
    document.body.classList.remove('intro-active');
    document.body.style.overflow = previousOverflow;
    window.removeEventListener('keydown', onIntroKey);
    window.setTimeout(() => {
      intro.hidden = true;
      intro.classList.remove('is-leaving', 'is-active', 'is-static');
      if (intro.contains(document.activeElement)) document.querySelector('#conteudo')?.focus({ preventScroll: true });
    }, 950);
  };
  const onIntroKey = (event) => {
    if (event.key === 'Escape') closeIntro();
  };
  skip?.addEventListener('click', closeIntro, { once: true });
  enter?.addEventListener('click', closeIntro, { once: true });
  window.addEventListener('keydown', onIntroKey);
  window.setTimeout(closeIntro, reduceMotion ? 5000 : 9800);
}
