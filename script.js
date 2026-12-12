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
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const ambientPan = document.querySelector('.ambient-pan');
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
  const scrollRange = document.documentElement.scrollHeight - innerHeight;
  const atBottom = scrollY > 0 && scrollY >= scrollRange - 1;
  const progress = scrollRange > 0 ? Math.min(1, Math.max(0, scrollY / scrollRange)) : 0;
  ambientPan.style.transform = reducedMotion.matches ? 'none' : `translate3d(0, ${4.7 - 9.4 * progress}%, 0)`;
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
reducedMotion.addEventListener('change', scheduleNavigation);
// Re-measure when names, font metrics or mobile spacing change.
const navigationResize = new ResizeObserver(() => {
  positionIndicator();
  scheduleNavigation();
});
[nav, ...links].forEach((element) => navigationResize.observe(element));
document.getElementById('year').textContent = new Date().getFullYear();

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

// The 05 preview's moving point grid. Positions use portrait-centred coordinates.
function startTerrain() {
  const wave = document.querySelector('.wave');
  const canvas = wave.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, abs, max, min } = Math;
  const clamp = (n, a = 0, b = 1) => max(a, min(b, n));
  function smooth(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  const darkInk = ['#60e2ff', '#74c9ff', '#85aeff', '#929fff', '#ac9bff', '#c597ff', '#e7baff', '#f1f9ff'];
  const lightInk = ['#099dbe', '#1483c9', '#1e6fdf', '#3658c6', '#6540cc', '#863dcc', '#9850de', '#3865bb'];
  const darkDust = ['#69cbff', '#b3f6ff', '#7f9aff', '#d0c6ff', '#eceeff'];
  const lightDust = ['#0fa6cd', '#2ca9c4', '#2867d9', '#8762d3', '#3d68ac'];

  // Fix the dust positions so resizing or toggling the theme doesn't reshuffle them.
  let seed = 3341552527;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dust = Array.from({ length: 295 }, () => [
    (random() - 0.5) * 1140,
    (random() - 0.5) * 525,
    random(),
    random(),
    random(),
  ]);
  let night, ink;
  let phase = 0,
    frame = 0,
    previous = 0,
    visible = false;
  let panX = 0,
    panY = 0,
    aimX = 0,
    aimY = 0;

  // Cache each radial glow once and draw it at different scales.
  const sprites = new Map();
  function glow(x, y, w, h, color, amount) {
    if (!sprites.has(color)) {
      const image = document.createElement('canvas');
      image.width = image.height = 256;
      const brush = image.getContext('2d');
      const grad = brush.createRadialGradient(128, 128, 0, 128, 128, 128);
      for (const v of [0, 0.13, 0.26, 0.4, 0.6, 0.8, 1])
        grad.addColorStop(v, 'rgba(' + color + ',' + (1 - v * v) ** 3 + ')');
      brush.fillStyle = grad;
      brush.fillRect(0, 0, 256, 256);
      sprites.set(color, image);
    }
    ctx.globalAlpha = amount;
    ctx.drawImage(sprites.get(color), x - w, y - h, 2 * w, 2 * h);
  }

  function point(x, y, r, color, alpha) {
    ctx.globalAlpha = clamp(alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function atmosphere(t) {
    glow(-134, -12 + sin(t * 0.21) * 16, 280, 247, night ? '10,67,148' : '81,219,255', night ? 0.48 : 0.16);
    glow(163, 0, 320, 261, night ? '54,38,141' : '118,80,255', night ? 0.5 : 0.125);
    glow(118, 27, 235, 182, night ? '18,37,122' : '49,113,255', night ? 0.28 : 0.065);
    const colors = night ? darkDust : lightDust;
    for (let i = 0; i < dust.length; i++) {
      const [u, v, a, b, r] = dust[i];
      const x = u + sin(t * 0.16 + a * 7) * 12 + panX * r * 14;
      const y = v + cos(t * 0.2 + b * 8) * 10 + panY * r * 9;
      const f =
        clamp(1 - (y / 255) ** 4) *
        clamp(1 - (x / 550) ** 4) *
        (0.7 + 0.28 * sin(t * (0.45 + b) + a * 2 * Math.PI));
      point(x, y, 0.33 + r * r * 0.91, colors[i % 5], f * (0.22 + a * 0.56));
    }
  }
  function grain(x, y, r, alpha, hue, spark) {
    if ((abs(x) < 114 && abs(y) < 114) || abs(y) > 264 || abs(x) > 535) return;
    const edge = smooth((264 - abs(y)) * 0.019) * smooth((535 - abs(x)) * 0.008);
    const fade = edge * (1 - 0.54 * smooth((y - 105) / 38) * smooth((150 - abs(x)) / 50));
    if (alpha * fade < 0.024) return;
    const k = clamp(Math.floor(3.5 + 0.009 * x + hue), 0, 6);
    if (spark > 0.12)
      glow(
        x,
        y,
        4 + r * 3,
        4 + r * 3,
        k > 3 ? '161,118,255' : '81,219,255',
        fade * spark * (night ? 0.48 : 0.2),
      );
    point(x, y, r, ink[spark > 0.39 ? 7 : k], alpha * fade * (night ? 1 : 0.92));
  }

  function draw(t) {
    night = document.documentElement.dataset.theme === 'dark';
    ink = night ? darkInk : lightInk;
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    ctx.globalCompositeOperation = night ? 'lighter' : 'source-over';
    atmosphere(t);
    // A depth-dependent offset keeps the front rows moving faster than the back.
    for (let row = 0; row < 55; row++) {
      const z = ((row + t * 1.52) % 55) / 55;
      const d = 0.81 + 0.49 * z;
      const lift = smooth(z * 6) * smooth((1 - z) * 5);
      const v = z * 7.5 + t * 0.26;
      for (let col = 0; col < 128; col++) {
        const u = (col - 64) * 8;
        const x = u * d + panX * 40 * (z - 0.55);
        const h =
          sin(u * 0.01 + v * 0.67) * 0.54 + 0.32 * cos(u * 0.012 - v * 0.45) + sin(0.006 * u - t * 0.4) * 0.28;
        const y = (z - 0.5) * 291 - 84 * h + 5 + 18 * sin(u * 0.005) * sin(z * 4.3) + panY * 26 * (z - 0.3);
        const shine = (0.5 + 0.5 * cos(u * 0.013 + v * 1.3 - t * 0.36)) ** 5;
        const sparkle = (row * 97 + col * 7) % 103 === 2 ? 0.6 * shine : 0;
        grain(
          x,
          y,
          0.44 + z * 0.87 + shine * 0.31 + sparkle,
          lift * (0.27 + 0.36 * z + 0.34 * shine),
          h * 1.3,
          sparkle,
        );
      }
    }
  }
  function resize() {
    const ratio = min(devicePixelRatio, 2, 2100 / wave.clientWidth);
    canvas.width = Math.round(wave.clientWidth * ratio);
    canvas.height = Math.round(wave.clientHeight * ratio);
    const mobile = innerWidth <= 740;
    const scale = mobile ? clamp(innerWidth / 830, 0.4, 0.65) : clamp(innerWidth / 1220, 0.67, 1.06);
    const sx = (scale * canvas.width) / wave.clientWidth;
    ctx.setTransform(sx, 0, 0, mobile ? sx * 0.91 : sx, canvas.width * 0.5, canvas.height * 0.5);
    draw(phase);
    wave.classList.add('ready');
  }
  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || !visible || reducedMotion.matches) return;
      aimX = clamp((2 * event.clientX) / innerWidth - 1, -1, 1);
      aimY = clamp((2 * event.clientY) / innerHeight - 1, -1, 1);
    },
    { passive: true },
  );
  new MutationObserver(() => draw(phase)).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  window.addEventListener('resize', resize);
  function animate(now) {
    if (!previous) previous = now;
    const elapsed = now - previous;
    if (elapsed >= 32) {
      phase += Math.min(elapsed, 120) / 1000;
      panX += (aimX - panX) * 0.065;
      panY += (aimY - panY) * 0.065;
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
  resize();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(wave);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  dialog.addEventListener('close', sync);
  dialog.addEventListener('toggle', sync);
}
startTerrain();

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
