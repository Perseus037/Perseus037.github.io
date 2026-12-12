const languageButton = document.getElementById('language');
const themeButton = document.getElementById('theme-toggle');
let language = 'en';
function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label =
    language === 'zh'
      ? dark
        ? '切换至浅色主题'
        : '切换至深色主题'
      : dark
        ? 'Switch to light theme'
        : 'Switch to dark theme';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
  themeButton.setAttribute('role', 'switch');
  themeButton.setAttribute('aria-checked', String(dark));
  themeButton.style.setProperty('--night', dark ? 1 : 0);
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101114' : '#ffffff';
  updateThemeButton();
  try {
    localStorage.setItem('homepage-theme', theme);
  } catch {}
}
let drag = null;
let suppressClick = false;
themeButton.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  drag = {
    id: event.pointerId,
    x: event.clientX,
    travel: themeButton.getBoundingClientRect().width - themeButton.getBoundingClientRect().height,
    start: document.documentElement.dataset.theme === 'dark' ? 1 : 0,
    moved: false,
  };
  themeButton.setPointerCapture(event.pointerId);
});
themeButton.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const delta = event.clientX - drag.x;
  if (Math.abs(delta) > 4) drag.moved = true;
  if (!drag.moved) return;
  themeButton.classList.add('dragging');
  drag.value = Math.max(0, Math.min(1, drag.start + delta / drag.travel));
  themeButton.style.setProperty('--night', drag.value);
});
function finishDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const previous = drag;
  drag = null;
  themeButton.classList.remove('dragging');
  if (previous.moved) {
    suppressClick = true;
    setTheme(
      event.type === 'pointerup'
        ? previous.value >= 0.5
          ? 'dark'
          : 'light'
        : previous.start
          ? 'dark'
          : 'light',
    );
  }
}
themeButton.addEventListener('pointerup', finishDrag);
themeButton.addEventListener('pointercancel', finishDrag);
themeButton.addEventListener('lostpointercapture', finishDrag);
themeButton.addEventListener('click', (event) => {
  if (suppressClick && event.detail !== 0) {
    suppressClick = false;
    return;
  }
  suppressClick = false;
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
});
themeButton.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    setTheme(event.key === 'ArrowRight' ? 'dark' : 'light');
  }
});
setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-en][data-zh]').forEach((element) => {
    element.textContent = element.dataset[next];
  });
  languageButton.textContent = next === 'en' ? '中文' : 'EN';
  document.querySelectorAll('[data-label-en]').forEach((element) => {
    element.setAttribute('aria-label', element.getAttribute('data-label-' + next));
  });
  languageButton.setAttribute('aria-label', next === 'en' ? '切换至中文' : 'Switch to English');
  updateThemeButton();
  try {
    localStorage.setItem('homepage-language', next);
  } catch {}
}
try {
  if (localStorage.getItem('homepage-language') === 'zh') setLanguage('zh');
} catch {}
languageButton.addEventListener('click', () => setLanguage(language === 'en' ? 'zh' : 'en'));
const nav = document.querySelector('.masthead nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map((link) => document.querySelector(link.hash));
let activeIndex = -1;
let scheduled = false;

function updateNavigation() {
  scheduled = false;
  let index = sections.length - 1;
  while (index > 0 && sections[index].getBoundingClientRect().top > 160) index--;
  // The final section may be too short to reach the usual activation line.
  const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  if (atBottom && (location.hash !== links[index].hash || sections[index].getBoundingClientRect().top < 0)) {
    index = sections.length - 1;
  }

  if (index === activeIndex) return;
  activeIndex = index;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  positionIndicator();
}

function positionIndicator() {
  const rect = links[activeIndex].getBoundingClientRect();
  const x = rect.left - nav.getBoundingClientRect().left;
  nav.style.setProperty('--indicator-x', x + 'px');
  nav.style.setProperty('--indicator-width', rect.width + 'px');
}

function scheduleNavigation() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateNavigation);
}
updateNavigation();
nav.classList.add('tracked');
window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('hashchange', scheduleNavigation);
window.addEventListener('resize', scheduleNavigation);
// Re-measure when names, font metrics or mobile spacing change.
const navigationResize = new ResizeObserver(() => {
  positionIndicator();
  scheduleNavigation();
});
[nav, ...links].forEach((element) => navigationResize.observe(element));
document.getElementById('year').textContent = new Date().getFullYear();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.querySelector('dialog');
const enlargement = dialog.querySelector('img');

document.querySelectorAll('.figure').forEach((button) => {
  button.addEventListener('click', () => {
    const source = button.querySelector('img');
    enlargement.src = source.src;
    enlargement.alt = source.alt;
    dialog.showModal();
    if (!reducedMotion.matches) {
      dialog.animate(
        [
          { opacity: 0, transform: 'scale(.968)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 240, easing: 'ease-out' },
      );
    }
  });
});
dialog.addEventListener('click', (event) => {
  if (event.target !== enlargement) dialog.close();
});

const papers = document.querySelector('.papers');
const modes = document.querySelectorAll('.switch button');
modes.forEach((button, index) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    modes.forEach((mode) => mode.setAttribute('aria-pressed', String(mode === button)));
    papers.classList.toggle('grid', index === 1);
    if (!reducedMotion.matches) {
      papers.animate(
        [
          { opacity: 0.4, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 260, easing: 'ease-out' },
      );
    }
    scheduleNavigation();
  });
});
