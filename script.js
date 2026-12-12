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

// Draw two twisting bands of fine lines. Their control points move at different
// speeds so the folds travel while the edges fade into the page.
function startWaves() {
  const wave = document.querySelector('.wave');
  const canvas = wave.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = [
    [0, '#69d6ff00'],
    [0.18, '#39cfff'],
    [0.35, '#4579ff'],
    [0.54, '#677aff'],
    [0.73, '#9261ff'],
    [0.86, '#659dff'],
    [1, '#76caff00'],
  ];
  let color;
  let phase = 0;
  let frame = 0;
  let previous = 0;
  let visible = false;

  function draw(t) {
    ctx.clearRect(0, 0, 1000, 600);
    const a = Math.sin(t * 0.56);
    const b = Math.sin(t * 0.39 + 2);
    const c = Math.cos(t * 0.63);
    const d = Math.cos(t * 0.32 + 1.3);

    function strand(u, back) {
      ctx.beginPath();
      if (back) {
        ctx.moveTo(0, 235 + 180 * u);
        ctx.bezierCurveTo(230, 95 + 115 * u + b * 55, 268 + a * 70, 540 - 145 * u, 535, 315 + 30 * c - u * 75);
        ctx.bezierCurveTo(
          700,
          176 + 40 * d - 145 * u,
          734 - 80 * b,
          320 + u * 245 + a * 65,
          1000,
          295 - u * 80,
        );
      } else {
        ctx.moveTo(0, 260 + u * 165 + a * 40);
        ctx.bezierCurveTo(
          230 + 30 * b,
          585 - u * 370,
          245 + 58 * a,
          -55 + 320 * u + 50 * d,
          503,
          242 + 95 * u + c * 55,
        );
        ctx.bezierCurveTo(
          750 + b * 45,
          510 - u * 330 + c * 50,
          756 + a * 85,
          38 + u * 480,
          1000,
          357 - 200 * u + b * 72,
        );
      }
      ctx.stroke();
    }

    for (const back of [true, false]) {
      const strength = back ? 0.52 : 1;
      ctx.strokeStyle = color;
      // Closely spaced translucent strokes build a soft body, with a brighter edge.
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        ctx.lineWidth = i % 3 === 0 ? 1 : 3.4;
        ctx.globalAlpha = strength * (i % 3 === 0 ? 0.29 : 0.097) * (1.22 - 0.72 * u);
        strand(u, back);
      }
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.74 * strength;
      strand(0, back);
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.78 * strength;
      strand(0.014, back);
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const ratio = Math.min(window.devicePixelRatio, 2, 1600 / wave.clientWidth);
    canvas.width = Math.round(wave.clientWidth * ratio);
    canvas.height = Math.round(wave.clientHeight * ratio);
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 600, 0, 0);
    color = ctx.createLinearGradient(0, 0, 1000, 0);
    for (const [position, value] of palette) color.addColorStop(position, value);
    draw(phase);
    wave.classList.add('ready');
  }

  function animate(now) {
    if (!previous) previous = now;
    const elapsed = now - previous;
    if (elapsed >= 1000 / 30 - 1) {
      phase += Math.min(elapsed, 80) / 1000;
      previous = now;
      draw(phase);
    }
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden && !reducedMotion.matches && !dialog.open) {
      frame = requestAnimationFrame(animate);
    }
  }
  new ResizeObserver(resize).observe(wave);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(wave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  dialog.addEventListener('close', sync);
  dialog.addEventListener('toggle', sync);
}
startWaves();

// The sandboxed companion frame only needs two public presentation preferences.
const pets = document.querySelector('.pets');
function syncPetAppearance() {
  pets.title = language === 'zh' ? '像素伙伴 · 小龙、小蟹和紫猫' : 'Pixel pets · Dragon, Clawd and Cat';
  pets.contentWindow?.postMessage(
    {
      type: 'appearance',
      zh: language === 'zh',
      dark: document.documentElement.dataset.theme === 'dark',
    },
    '*',
  );
}
pets.addEventListener('load', syncPetAppearance);
new MutationObserver(syncPetAppearance).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['lang', 'data-theme'],
});
syncPetAppearance();
