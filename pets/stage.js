// Standalone adaptation of Obsidian Prism by RMvdesi, 2026-12-12.
// GPL-3.0-only. See LICENSE, NOTICE and THIRD_PARTY_NOTICES.md.
'use strict';

const host = document.getElementById('stage');
const crystal = document.getElementById('crystal');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.querySelector('dialog');
const who = document.getElementById('who');
const pose = document.getElementById('pose');
const labels = `wave|Wave|挥手
dragonFlame|Breathe fire|喷火
letter|Open a letter|拆信
plant|Grow a flower|种花
butterfly|Chase a butterfly|追蝴蝶
groom|Groom|洗脸
eatFish|Eat fish|吃鱼
chaseDot|Chase a dot|追光点
catStretch|Cat stretch|伸懒腰
rickroll|Sing|唱歌
spinHop|Spin|转圈
cheerSticks|Cheer|打气
chatGreet|Say hello|打招呼
polish|Polish a mug|擦杯子
write|Write|写字
readAlong|Read together|一起阅读
feedDonut|Have a donut|吃甜甜圈
feedCoffee|Have coffee|喝咖啡
eat|Eat|吃东西
slashLearnBook|Study|读书
slashLearnBulb|Get an idea|灵光一现
slashPlan|Blueprint|画蓝图
slashGoal|Goal|设定目标
slashBoost|Boost|加速
slashTeam|Wave a flag|挥旗
slashBrowser|Surf|冲浪
slashCompact|Pack|打包
slashSchedule|Watch the clock|看表
slashGrill|Interview|采访
onFire|On fire|冒火
siren|Siren|警灯
nightSip|Night drink|夜饮
lookNod|Nod|点头
happy|Smile|开心
pet|Get a pat|被摸摸
jiggle|Wiggle|扭一扭
peek|Peek|探头
angry|Angry|生气
tilt|Curious|歪头
wow|Surprised|惊讶
sulk|Sulky|闹别扭
worry|Worried|担心
salute|Salute|敬礼
stretch|Stretch|拉伸
yawn|Yawn|打哈欠
yawnStretch|Yawn and stretch|哈欠伸展
sleep|Sleep|入睡
loaf|Curl up|团成一团
walk|Walk|散步
balance|Balance|保持平衡
carry|Carry|托举
squash|Squish|挤一挤
flat|Flatten|压扁
dangle|Dangle|悬空
gaze|Look around|张望
idle|Rest|休息`
  .split('\n')
  .map((line) => line.split('|'));

// Keep the desktop bond and colour effects for this visit, without persistent storage.
const memory = new Map();
const storage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => memory.delete(key),
};

let rig;
let actors = [];
function mount() {
  rig = window.__agDualMascotRig.mountDualMascotStage(host, {
    mascot: 'r:c1,k1,d1',
    rightReserveWidth: 54,
    camp: 'gemini',
    storage,
  });
  rig.setHabitatPreview('crystal');

  actors = [...host.querySelectorAll('[data-mascot-id]')];
  setupActors();
  translate(document.documentElement.lang === 'zh-CN');
}
const scenes = [
  '/learn',
  'auraComplete',
  'theater',
  '/teamwork',
  'rickroll',
  '/browser',
  '/boost',
  'campSwitch',
  '/plan',
  'cheer',
  '/goal',
  'leapfrog',
  '/grill-me',
  'spinHop',
  '/compact',
  'campSwitch',
  '/schedule',
  'fire',
  'theater',
  'siren',
  'autoPerch',
  'campSwitch',
  'greetTurn',
  'toss',
  'bump',
  'feedDonut',
  'feedCoffee',
  'vial-opened',
  'complete',
  'stack',
  'unstack',
];
let scene = 0;
let touched = false;
let visible = false;
let holdTimer;
let held = false;

// Species-specific layers only exist for the pets listed here.
const special = {
  dragonFlame: ['dragon'],
  groom: ['cat'],
  chaseDot: ['cat'],
  catStretch: ['cat'],
  eatFish: ['cat'],
  loaf: ['cat'],
  carry: ['clawd'],
};
function updateOptions(zh) {
  const action = pose.value;
  const choices = labels.filter(([key]) => !special[key] || special[key].includes(who.value));
  pose.replaceChildren(...choices.map(([id, en, cn]) => new Option(zh ? cn : en, id)));
  if (choices.some(([id]) => id === action)) pose.value = action;
  else pose.value = { dragon: 'dragonFlame', clawd: 'wave', cat: 'chaseDot' }[who.value];
}
who.addEventListener('change', () => updateOptions(document.documentElement.lang === 'zh-CN'));

function translate(zh) {
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  const names = zh ? ['银白小龙', '小蟹', '紫猫'] : ['Dragon', 'Clawd', 'Cat'];
  updateOptions(zh);
  Array.from(who.options).forEach((opt, i) => {
    opt.textContent = names[i];
    const actor = actors.find((a) => a.dataset.mascotId === opt.value);
    if (!actor) return;
    actor.setAttribute('aria-label', names[i]);
    actor.title = zh
      ? '点按、长按或拖动 · 右键喂甜甜圈 · Alt + 单击喂咖啡'
      : 'Tap, hold or drag · Right-click for a donut · Alt-click for coffee';
  });
  document.getElementById('choose').textContent = zh ? '像素伙伴' : 'Pixel pets';
  dialog.querySelector('#play').textContent = zh ? '播放' : 'Play';
  dialog.querySelector('#close').setAttribute('aria-label', zh ? '关闭' : 'Close');
  who.setAttribute('aria-label', zh ? '宠物' : 'Pet');
  pose.setAttribute('aria-label', zh ? '动作' : 'Animation');
  crystal.title = zh
    ? '点按播放小剧场 · 长按或右键选择动作'
    : 'Play a scene · Hold or right-click to choose an animation';
  crystal.setAttribute('aria-label', crystal.title);
}
translate(false);
window.addEventListener('message', (event) => {
  if (event.source !== parent || event.data?.type !== 'appearance') return;
  translate(event.data.zh === true);
  document.documentElement.dataset.agCsTheme = event.data.dark ? 'dark' : 'light';
});

// The crystal replaces chat commands. A short tap plays a scene, holding opens the gallery.
function selectAnimation() {
  clearTimeout(holdTimer);
  held = true;
  if (rig && !dialog.open) dialog.showModal();
}
crystal.addEventListener('pointerdown', (event) => {
  held = false;
  if (event.button === 0) holdTimer = setTimeout(selectAnimation, 480);
});
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
  crystal.addEventListener(type, () => clearTimeout(holdTimer));
}
crystal.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  selectAnimation();
});
crystal.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    selectAnimation();
  }
});
crystal.addEventListener('click', (event) => {
  if (!rig || dialog.open || (held && event.detail)) return;
  rig.triggerDemo('wake');
  const choice = scenes[scene];
  if (choice === 'vial-opened' || choice === 'complete') rig.notify(choice);
  else rig.triggerDemo(choice);
  scene = (scene + 1) % scenes.length;
});
dialog.querySelector('#close').onclick = () => dialog.close();
// A long press can synthesize a click on the newly opened backdrop when released.
dialog.addEventListener('pointerdown', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) dialog.close();
});
dialog.querySelector('#play').onclick = () => {
  dialog.close();
  rig.playPose(who.value, pose.value);
};

function setupActors() {
  for (const actor of actors) {
    actor.tabIndex = 0;
    const id = actor.dataset.mascotId;
    actor.addEventListener('keydown', (event) => {
      if (event.repeat || !['Enter', ' ', 'd', 'c'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'd' || event.key === 'c') rig.feed(id, event.key === 'd' ? 'donut' : 'coffee');
      else rig.poke(id);
    });
  }
}
// Only mount once the iframe has its actual layout. Starting with a hidden
// zero-width host would put the pets at the desktop extension's default x.
document.addEventListener(
  'pointerdown',
  () => {
    touched = true;
  },
  true,
);
document.addEventListener(
  'keydown',
  () => {
    touched = true;
  },
  true,
);
window.addEventListener('blur', () => {
  if (!document.hidden && visible) rig?.syncPowerState();
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting && entry.intersectionRect.width > 0;
  if (visible) {
    if (!rig) mount();
    else rig.resume();
  } else rig?.park();
}).observe(host);
setTimeout(() => {
  if (visible && rig && !document.hidden && !touched && !motion.matches) rig.playPose('clawd', 'wave', 1500);
}, 1400);
