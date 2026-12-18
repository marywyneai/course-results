const slides = Array.from(document.querySelectorAll('.slide'));
const demos = {"hand": ["Правая рука", "https://marywyneai.github.io/interactive-portfolio/right-hand-iframe.html"], "memory": ["Memory Effect", "https://marywyneai.github.io/interactive-portfolio/memory-effect-iframe.html#demo"], "recipe": ["Рецептница", "https://marywyneai.github.io/interactive-portfolio/receptnica-iframe.html#book.html"], "alarm": ["Good Morning", "https://marywyneai.github.io/interactive-portfolio/creative_cases/alarm/index.html"], "site": ["Сайт-портфолио", "https://marywyneai.github.io/interactive-portfolio/"]};
const gifAssets = {"90ab9223446c6ae44ad4b8e8e28da573ac8dea11": ["image/gif", ["assets/8b8e339e9a311c839ffa.part", "assets/94e345942785710d250b.part"]], "720cc5803210fab0bd495d5614131417d1855f33": "assets/e1452b0b314c59ad4f27.webp", "0c19676ce9d8bf5244dabff6bc7ca89728a06258": "assets/b3e602c80a0aaa1594ac.gif", "72d90acbbaa402a68c85b08a14822eb9cdff1bd6": ["image/webp", ["assets/83262fa66ffaeeb35d4e.part", "assets/ed1875ddc9d358822182.part", "assets/29a1c710e4179616fc53.part"]], "0d8d5e0effbf40482e2a1b58b5c631baa8cb5709": ["image/webp", ["assets/3435cd97cb1ce01b1434.part", "assets/0c8acdf947f65ff7ed22.part"]], "ce32f3bfbd3af5dec17b7ab342b7a88cc71f3bd9": "assets/16a2f38737fb1679a7c2.webp", "89d1485dc25058fe9eb042d4f2127d00b0236e43": "assets/156e0c60377308a1ff6e.gif", "4cc56cd4e97c2e35291676daf62504e3423b5325": "assets/e24f82097f8de3a383d3.gif", "b84634d7516f4b75d62f9cb37a87562efd58acdd": ["image/webp", ["assets/c56a5f9363860fb52b61.part", "assets/1b7849a15e280c332110.part", "assets/c9b9a498cbc2e062cc32.part", "assets/ee081c3e4c7959b32446.part", "assets/6dd6589f0c0da2d70ac8.part", "assets/4e32ebd4be3faf7cf8a9.part", "assets/bdc22ced97bb4b4ac68b.part", "assets/d2dd260ae98df58dfe3c.part"]]};
const gifUrls = new Map();
const embeddedDemos = {"hand": "assets/right-hand.html", "memory": "assets/memory-effect.html", "alarm": "assets/good-morning.html"};

const dialog = document.querySelector('#dialog');
const fullDemo = document.querySelector('#full-demo');
const jump = document.querySelector('#jump');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
const counter = document.querySelector('#counter');
const reel = document.querySelector('.video-circle');
const reelVideo = reel.querySelector('video');
const reelArc = reel.querySelector('.elapsed');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
function projectUrl(key, url) {
  return embeddedDemos[key] ?? url;
}

function startGifs(slide) {
  for (const img of slide.querySelectorAll('img[data-gif]')) {
    if (img.hasAttribute('src') || img.dataset.loading) continue;
    const hash = img.dataset.gif;
    const media = gifAssets[hash];
    if (typeof media === 'string') {
      img.src = media;
      continue;
    }
    const [type, chunks] = media;
    img.dataset.loading = 'true';
    if (!gifUrls.has(hash)) {
      gifUrls.set(hash, Promise.all(chunks.map(async url => {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Animation HTTP ' + response.status);
        return response.arrayBuffer();
      })).then(parts => URL.createObjectURL(new Blob(parts, {type}))).catch(error => {
        gifUrls.delete(hash);
        throw error;
      }));
    }
    gifUrls.get(hash).then(url => {
      img.src = url;
    }).catch(() => {
      img.closest('.slide').classList.add('animation-error');
    }).finally(() => delete img.dataset.loading);
  }
}

function setReelAudio(on) {
  reel.setAttribute('aria-pressed', String(on));
  reel.setAttribute('aria-label', on ? 'Выключить звук видеокружка' : 'Включить звук видеокружка');
  reelVideo.muted = !on;
  reelVideo.loop = !on;
}
function loadReel() {
  if (!reelVideo.hasAttribute('src')) reelVideo.src = reelVideo.dataset.src;
}
function pauseReel() {
  reelVideo.pause();
  setReelAudio(false);
  reel.classList.remove('has-video');
  if (reelVideo.hasAttribute('src')) {
    reelVideo.removeAttribute('src');
    reelVideo.load();
  }
}
reel.addEventListener('click', () => {
  const on = reel.getAttribute('aria-pressed') !== 'true';
  loadReel();
  setReelAudio(on);
  if (on) {
    reelVideo.currentTime = 0;
    reelArc.style.strokeDashoffset = 100;
    reelVideo.play().catch(() => setReelAudio(false));
  } else if (reduceMotion.matches) {
    reelVideo.pause();
  }
});
reelVideo.addEventListener('playing', () => reel.classList.add('has-video'));
reelVideo.addEventListener('error', () => {
  setReelAudio(false);
  reel.classList.remove('has-video');
});
reelVideo.addEventListener('timeupdate', () => {
  const {currentTime, duration} = reelVideo;
  reelArc.style.strokeDashoffset = Number.isFinite(duration) && duration > 0
    ? 100 - 100 * Math.min(1, currentTime / duration) : 100;
});
reelVideo.addEventListener('ended', () => {
  setReelAudio(false);
  if (!reduceMotion.matches) reelVideo.play().catch(() => {});
});

function fitDemo(shell) {
  const {width, height} = shell.getBoundingClientRect();
  if (!width || !height) return;
  const frame = shell.querySelector('iframe');
  const logicalWidth = Number(frame.dataset.width);
  const scale = width / logicalWidth;
  frame.style.width = logicalWidth + 'px';
  frame.style.height = height / scale + 'px';
  frame.style.transform = 'scale(' + scale + ')';
}
const previewObserver = new ResizeObserver(entries => entries.forEach(entry => fitDemo(entry.target)));
document.querySelectorAll('.demo-shell').forEach(shell => previewObserver.observe(shell));

function showSlide(target) {
  const selected = Math.min(slides.length - 1, Math.max(0, target));
  if (selected !== index) {
    if (reel.closest('.slide') === slides[index]) pauseReel();
    slides[index].querySelector('iframe')?.removeAttribute('src');
    slides[index].hidden = true;
  }
  index = selected;
  const slide = slides[index];
  slide.hidden = false;
  if (reel.closest('.slide') === slide && !reduceMotion.matches && !reelVideo.hasAttribute('src')) {
    loadReel();
    reelVideo.play().catch(() => {});
  }
  startGifs(slide);
  const frame = slide.querySelector('iframe[data-src]');
  if (frame && !frame.hasAttribute('src')) {
    fitDemo(frame.parentElement);
    frame.src = projectUrl(frame.dataset.project, frame.dataset.src);
  }
  jump.value = String(index);
  counter.textContent = (index + 1) + ' / ' + slides.length;
  prev.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  if (location.hash !== '#slide-' + (index + 1)) {
    history.replaceState(null, '', '#slide-' + (index + 1));
  }
}
function hashIndex() {
  const match = location.hash.match(/^#slide-(\d+)$/);
  return match ? Number(match[1]) - 1 : 0;
}
function openDemo(key) {
  const [name, url] = demos[key];
  const destination = projectUrl(key, url);
  const preview = slides[index].querySelector('iframe');
  preview?.removeAttribute('src');
  document.querySelector('#dialog-title').textContent = name;
  document.querySelector('#open-demo').href = destination;
  fullDemo.title = name + ' — интерактивное демо';
  fullDemo.src = destination;
  dialog.showModal();
  document.querySelector('#close').focus();
}
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-demo]');
  if (button && Object.hasOwn(demos, button.dataset.demo)) openDemo(button.dataset.demo);
});
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  fullDemo.removeAttribute('src');
  showSlide(index);
});
prev.addEventListener('click', () => showSlide(index - 1));
next.addEventListener('click', () => showSlide(index + 1));
jump.addEventListener('change', () => showSlide(Number(jump.value)));
document.querySelector('#fullscreen').addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
});
document.addEventListener('keydown', event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('select, input, textarea, [contenteditable]')) return;
  const targets = {ArrowLeft:index - 1, PageUp:index - 1, ArrowRight:index + 1,
    PageDown:index + 1, Home:0, End:slides.length - 1};
  if (event.key in targets) {
    event.preventDefault();
    showSlide(targets[event.key]);
  }
});
window.addEventListener('hashchange', () => showSlide(hashIndex()));
showSlide(hashIndex());
