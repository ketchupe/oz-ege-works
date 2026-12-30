// Screen files are independent derivatives. Only an explicit interaction opens the original.
const screenFiles = window.screenFiles;
function screenSource(image, src, sizes) {
  const item = screenFiles[src];
  image.removeAttribute('srcset');
  if (item) {
    image.width = item.width;
    image.height = item.height;
    image.sizes = sizes;
    image.srcset = item.variants.map(([path, width]) => path + ' ' + width + 'w').join(', ');
    image.src = item.variants[0][0];
  } else image.src = src;
}


const images = window.portfolioImages;
const intro = document.querySelector('.intro');
const stage = document.querySelector('.intro-stage');
const identity = document.querySelector('.identity');


const root = document.documentElement;
const configuredNameSize = Number(images.nameFontSize ?? 4.2);
const nameFontSize = Number.isFinite(configuredNameSize) && configuredNameSize > 0 ? configuredNameSize : 4.2;
root.style.setProperty('--name-font-size', `${nameFontSize}vw`);
const configuredGrayscale = Number(images.stripBlackAndWhiteStrength ?? 1);
const stripGrayscale = Number.isFinite(configuredGrayscale) ? Math.min(1, Math.max(0, configuredGrayscale)) : 1;
const configuredFilmFeather = Number(images.filmRevealFeather ?? 120);
const filmFeather = Number.isFinite(configuredFilmFeather) ? Math.max(0, configuredFilmFeather) : 120;
root.style.setProperty('--strip-grayscale', images.stripBlackAndWhite === false ? '0' : String(stripGrayscale));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

// Measure the actual fonts on this device instead of guessing tracking per face.
const titleFaces = [
  ['Helvetica,Arial,sans-serif', '700', 'normal'],
  ['Georgia,"Times New Roman",serif', '400', 'italic'],
  ['Impact,"Arial Narrow",sans-serif', '400', 'normal'],
  ['"Segoe Script","Brush Script MT","Comic Sans MS",cursive', '400', 'normal'],
  ['"Cascadia Code",Consolas,monospace', '400', 'normal'],
  ['"Times New Roman",Times,serif', '700', 'normal']
];
let titleStyles = [];
let titleIndex = 0;
let titleTimer = null;
function applyTitleFace(index) {
  if (titleStyles[index]) Object.assign(identity.style, titleStyles[index]);
}
function measureTitleFaces() {
  const size = innerWidth * nameFontSize / 100;
  const canvas = document.createElement('canvas').getContext('2d');
  const probe = document.createElement('span');
  probe.textContent = identity.textContent;
  Object.assign(probe.style, { position:'fixed', visibility:'hidden', whiteSpace:'nowrap', width:'max-content', pointerEvents:'none', left:'-20000px', fontSize:`${size}px` });
  document.body.append(probe);
  const capHeight = (face, fontSize) => {
    canvas.font = `${face[2]} ${face[1]} ${fontSize}px ${face[0]}`;
    return canvas.measureText('H').actualBoundingBoxAscent || fontSize * .7;
  };
  Object.assign(probe.style, { fontFamily:titleFaces[0][0], fontWeight:'700', fontStyle:'normal', letterSpacing:`${size * -.055}px` });
  const targetWidth = probe.getBoundingClientRect().width;
  const targetHeight = capHeight(titleFaces[0], size);
  titleStyles = titleFaces.map((face, index) => {
    const fontSize = index === 0 ? size : size * targetHeight / capHeight(face, size);
    const style = { fontFamily:face[0], fontWeight:face[1], fontStyle:face[2], fontSize:`${fontSize}px`, lineHeight:`${size * 1.05}px`, letterSpacing:'0px' };
    Object.assign(probe.style, style);
    // CSS tracking contributes once per character, including the final advance.
    style.letterSpacing = `${(targetWidth - probe.getBoundingClientRect().width) / [...probe.textContent].length}px`;
    return style;
  });
  probe.remove();
  applyTitleFace(titleTimer === null ? 0 : titleIndex);
}
function setFontCycling(active) {
  if (active && titleTimer === null) {
    titleIndex = 0;
    applyTitleFace(0);
    titleTimer = setInterval(() => {
      titleIndex = (titleIndex + 1) % titleFaces.length;
      applyTitleFace(titleIndex);
    }, 250); // Four swaps per second; six faces take 1.5 seconds.
  } else if (!active && titleTimer !== null) {
    clearInterval(titleTimer);
    titleTimer = null;
    applyTitleFace(0);
  }
}
measureTitleFaces();
Promise.all(titleFaces.map(face => document.fonts.load(`${face[2]} ${face[1]} 100px ${face[0]}`, identity.textContent))).then(measureTitleFaces);
window.addEventListener('resize', measureTitleFaces);


document.querySelectorAll('[data-image]').forEach(image => { image.src = images[image.dataset.image]; });
const stripTracks = [...document.querySelectorAll('.lane-track')];
const groupedStrips = images.strips.every(Array.isArray);
const uniqueStrips = groupedStrips ? [] : [...new Set(images.strips)];
const configuredStripSpeed = Number(images.stripScrollSpeed ?? 1);
const stripSpeed = Number.isFinite(configuredStripSpeed) && configuredStripSpeed >= 0 ? configuredStripSpeed : 1;
stripTracks.forEach((track, lane) => {
  track.replaceChildren();
  // Each column loops its own project's images; loop length adjusts to its count.
  const sequence = groupedStrips
    ? [...new Set(images.strips[lane] ?? [])]
    : uniqueStrips.filter((_, index) => index % stripTracks.length === lane);
  const copies = [...sequence, ...sequence];
  track.style.height = `${copies.length * 60}%`;
  // Image height and travel speed stay consistent across different group lengths.
  const duration = parseFloat(getComputedStyle(track).animationDuration);
  const delay = parseFloat(getComputedStyle(track).animationDelay);
  track.style.animationDuration = `${duration * sequence.length / 3 / (stripSpeed || 1)}s`;
  track.style.animationDelay = `${delay * sequence.length / 3 / (stripSpeed || 1)}s`;
  track.style.animationPlayState = stripSpeed === 0 ? 'paused' : 'running';
  copies.forEach(src => {
    const image = document.createElement('img');
    image.decoding = 'async'; screenSource(image,src,'25vw'); image.alt = '';
    image.style.height = `${100 / copies.length}%`;
    track.append(image);
  });
});

const openingFilm = intro.querySelector('video');
openingFilm.muted = true;
openingFilm.src = images.film;
let openingActive = true;
let filmPlaying = false;
function syncOpening(progress) {
  const show = openingActive && !document.hidden;
  const play = show && progress > .60 && !reducedMotion.matches;
  if (show && !reducedMotion.matches && progress > .20 && openingFilm.preload === 'none') openingFilm.preload = 'auto';
  if (play !== filmPlaying) {
    filmPlaying = play;
    if (play) openingFilm.play().catch(() => { filmPlaying = false; });
    else openingFilm.pause();
  }
  intro.classList.toggle('reel-paused',!show || progress >= .95 || reducedMotion.matches);
}
new IntersectionObserver(([entry]) => {
  openingActive = entry.isIntersecting;
  if (!openingActive) { syncOpening(0); setFontCycling(false); }
  else requestUpdate();
}).observe(intro);
let scheduled = false;
let titleRevealed = false;
function updateScroll() {
  scheduled = false;
  if (!openingActive) return;
  const screenHeight = stage.offsetHeight;
  const scrollScreens = Math.max(0, -intro.getBoundingClientRect().top / Math.max(1, screenHeight));
  titleRevealed = scrollScreens > .002;
  // Preserve the original opening pace; extra scroll distance belongs to the film.
  const progress = clamp(scrollScreens / 2.4);
  syncOpening(progress);
  // Bring the artwork into focus before the film begins rising into view.
  const focus = ease(scrollScreens / .2);
  root.style.setProperty('--strip-blur', `${reducedMotion.matches ? 0 : 14 * (1 - focus)}px`);
  const videoIn = ease((progress - .62) / .32);
  // Grow the feather from zero; smooth alpha stops avoid a visible seam.
  const featherWidth = filmFeather * ease(videoIn / .8);
  const filmEdge = screenHeight - videoIn * (screenHeight + featherWidth);
  const featherStops = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(position => {
    // Smootherstep has flat slopes at both ends of the blend.
    const alpha = position ** 3 * (position * (position * 6 - 15) + 10);
    return `rgba(0,0,0,${alpha}) ${filmEdge + position * featherWidth}px`;
  });
  root.style.setProperty('--film-mask', `linear-gradient(to bottom, ${featherStops.join(',')})`);
  identity.style.opacity = reducedMotion.matches || titleRevealed ? '1' : '0';
  // Stop cycling as the rising film reaches the lower edge of the title.
  // Use the Helvetica line height so changing fonts cannot toggle this boundary.
  const titleBottom = screenHeight * .5 + window.innerWidth * nameFontSize / 100 * 1.05 / 2;
  const filmTouchesTitle = screenHeight * (1 - videoIn) <= titleBottom;
  setFontCycling(titleRevealed && !filmTouchesTitle && !reducedMotion.matches && !document.hidden);
  // Move toward the bottom only as the pinned stage starts leaving the viewport.
  const exitDistance = Math.max(0, -stage.getBoundingClientRect().top);
  const descent = ease(exitDistance / Math.max(1, screenHeight * .65));
  const startY = screenHeight * .5;
  const bottomY = screenHeight - Math.max(32, screenHeight * .05) - identity.offsetHeight / 2;
  identity.style.top = `${startY + (bottomY - startY) * descent}px`;
  scheduled = false;
}
function requestUpdate() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
}
window.addEventListener('scroll', requestUpdate, { passive:true });
window.addEventListener('resize', requestUpdate);
window.addEventListener('load', requestUpdate);
reducedMotion.addEventListener('change', requestUpdate);
document.addEventListener('visibilitychange', requestUpdate);
updateScroll();
const portfolioProjects = images.projects;
const projectIndex = document.querySelector('.project-index');
const chapters = document.querySelector('.project-chapters');
const railLinks = document.querySelector('.rail-links');
const projectSections = [];
const projectTabs = [];
const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};
function projectImage(src, alt, eager = false, sizes = '(max-width:700px) 90vw, 72vw', isThumbnail = false) {
  const image = make('img');
  image.alt = alt; image.loading = eager ? 'eager' : 'lazy';
  screenSource(image,src,sizes);
  if (screenFiles[src] && !isThumbnail) enlargeable(image,src);
  image.decoding = 'async';
  return image;
}
function addDrawingOutline(container) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'drawing-outline');
  svg.setAttribute('aria-hidden', 'true');
  const rect = document.createElementNS(ns, 'rect');
  rect.setAttribute('width', '100%'); rect.setAttribute('height', '100%');
  svg.append(rect); container.append(svg);
}
const collageScenes = [];
function animatedIntroduction(intro, lead, copy, animation) {
  const track = make('div', 'collage-track');
  track.append(intro);
  const video = make('video', 'collage-video');
  video.muted = video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-hidden', 'true');
  const last = projectImage(animation.finalImage, '');
  last.className = 'collage-last';
  lead.append(video, last);


  // The export opens on white. Decode the first illustrated frame before zooming.
  const firstFrame = .05;
  let state = 'idle';
  let progress = 0;
  let target = 0;
  let frame = 0;
  let previousTime = 0;
  function loadFilm() {
    if (video.hasAttribute('src')) return;
    last.loading = 'eager';
    video.preload = 'auto';
    video.src = animation.video;
  }
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    loadFilm();
  }, { rootMargin: '200% 0px' });
  preload.observe(track);

  function finish() {
    state = 'finished';
    video.pause();
    last.classList.add('is-visible');
  }
  function play() {
    if (document.hidden || state !== 'playing') return;
    video.play().catch(() => {
      if (state === 'playing' && video.paused) finish();
    });
  }
  video.addEventListener('loadedmetadata', () => { video.currentTime = firstFrame; });
  video.addEventListener('seeked', () => video.classList.add('is-visible'));
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else play();
  });

  function paint(time) {
    frame = 0;
    const elapsed = previousTime ? time - previousTime : 16;
    previousTime = time;
    progress += (target - progress) * (1 - Math.exp(-elapsed / 48));
    if (Math.abs(target - progress) < .003 || (target === 1 && progress > .95)) progress = target;
    const amount = ease(progress);
    const width = lead.offsetWidth;
    const height = lead.offsetHeight;
    if (!width || !height) return;
    const dx = intro.clientWidth / 2 - lead.offsetLeft - width / 2;
    const dy = intro.clientHeight / 2 - lead.offsetTop - height / 2;
    const initialWidth = Math.min(width, height * 4961 / 3508);
    const targetWidth = Math.min(intro.clientWidth * .97, innerHeight * 1.6);
    const scale = 1 + amount * (targetWidth / initialWidth - 1);
    lead.style.transform = 'translate(' + dx * amount + 'px, ' + dy * amount + 'px) scale(' + scale + ')';
    copy.style.opacity = 1 - amount;
    if (progress !== target) frame = requestAnimationFrame(paint);
    else previousTime = 0;
    if (progress === 1 && state === 'idle') {
      loadFilm();
      state = 'playing';
      play();
    }
  }

  collageScenes.push(() => {
    const bounds = track.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight) {
      if (state === 'playing') finish();
      return;
    }
    const inset = (innerHeight - intro.offsetHeight) / 2;
    const travel = innerHeight * .65;
    const distance = inset - bounds.top;
    // The sticky hold controls positioning only. Playback continues past it.
    const centered = distance >= travel - 1;
    if ((!centered || reducedMotion.matches) && state === 'playing') {
      state = 'idle';
      video.pause();
    }
    if (distance <= 0 && state !== 'idle' && !video.error) {
      state = 'idle';
      last.classList.remove('is-visible');
    }
    if (distance <= 0 && video.currentTime > firstFrame + .01 && !video.seeking) {
      video.currentTime = firstFrame;
    }
    target = centered ? 1 : clamp(distance / travel);
    if (reducedMotion.matches) target = progress = 0;
    if (!frame && (progress !== target || (bounds.bottom > 0 && bounds.top < innerHeight))) {
      frame = requestAnimationFrame(paint);
    }
  });
  return track;
}

function openCallBrochure({ front, back }) {
  const track = make('section', 'brochure-track');
  track.setAttribute('aria-label', 'Open call brochure');
  const stage = make('div', 'brochure-stage');
  const paper = make('div', 'brochure-paper');
  paper.append(projectImage(front, 'Open call — front'), projectImage(back, 'Open call — back'));
  stage.append(paper);
  track.append(stage);
  return track;
}

const explodedViews = [];
function explodedDrawing(src) {
  const track = make('section', 'exploded-track');
  const stage = make('div', 'exploded-stage');
  const windowBox = make('div', 'exploded-window');
  const drawing = projectImage(src, 'Exploded axonometric of Taş Mektep');
  const overview = make('div', 'exploded-overview');
  const indicator = make('div', 'exploded-indicator');
  overview.append(projectImage(src, ''), indicator);
  windowBox.append(drawing);
  stage.append(windowBox, overview);
  track.append(stage);
  overview.tabIndex = 0;
  overview.setAttribute('role', 'slider');
  overview.setAttribute('aria-label', 'Position in exploded axonometric');
  overview.setAttribute('aria-orientation', 'vertical');
  overview.setAttribute('aria-valuenow', '0');

  function seek(position) {
    const start = scrollY + track.getBoundingClientRect().top + stage.clientHeight * 1.3;
    const travel = track.clientHeight - stage.clientHeight * 2.3;
    window.scrollTo({ top:start + clamp(position) * travel, behavior:'instant' });
  }
  let grabOffset = 0;
  function drag(event) {
    const box = overview.getBoundingClientRect();
    const height = indicator.getBoundingClientRect().height;
    seek((event.clientY - box.top - grabOffset) / Math.max(1, box.height - height));
  }
  overview.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const box = indicator.getBoundingClientRect();
    grabOffset = event.clientY >= box.top && event.clientY <= box.bottom
      ? event.clientY - box.top : box.height / 2;
    overview.setPointerCapture(event.pointerId);
    drag(event);
  });
  overview.addEventListener('pointermove', event => {
    if (overview.hasPointerCapture(event.pointerId)) drag(event);
  });
  overview.addEventListener('keydown', event => {
    const current = Number(overview.getAttribute('aria-valuenow')) / 100;
    const positions = { Home:0, End:1, ArrowDown:current + .1, ArrowUp:current - .1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    seek(positions[event.key]);
  });
  explodedViews.push(() => {
    const bounds = track.getBoundingClientRect();
    if (bounds.top > innerHeight || bounds.bottom < 0 || !overview.offsetHeight) return;
    const height = stage.clientHeight;
    const travel = bounds.height - height * 2.3;
    const progress = clamp((-bounds.top - height * 1.3) / Math.max(1, travel));
    const visible = clamp(windowBox.clientHeight / drawing.offsetHeight);
    stage.style.opacity = ease((-bounds.top / height - .24) / .96);
    drawing.style.transform = `translateY(${-100 * progress * (1 - visible)}%)`;
    indicator.style.height = `${100 * visible}%`;
    indicator.style.top = `${100 * progress * (1 - visible)}%`;
    overview.setAttribute('aria-valuenow', Math.round(progress * 100));
  });
  return track;
}

const parkScenes = [];
function parkSequence(park) {
  const track = make('section', 'park-track');
  const stage = make('div', 'park-stage');
  const composition = make('div', 'park-composition');
  const video = make('video', 'park-film');
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.preload = 'none';
  video.poster = park.poster;
  video.src = park.video;
  video.setAttribute('aria-label', 'Animated view of the seating modules across Şenol Güneş Park');
  const copy = make('div', 'park-copy');
  copy.append(make('h3', '', park.title), make('p', '', park.description));
  composition.append(video, copy);
  stage.append(composition);
  track.append(stage);
  const process = projectImage(park.process, '2YAKA design process');
  process.className = 'park-process';
  process.width = 1380;
  process.height = 1055;
  const study = make('section', 'park-study');
  const models = projectImage(park.models, 'Physical models of bench extensions and shade structures');
  const sketch = projectImage(park.sketch, 'Preliminary seating and assembly sketches');
  models.className = 'park-models';
  sketch.className = 'park-sketch';
  const notes = make('div', 'park-notes');
  notes.append(make('h3', '', 'design\nprocess'), make('p', '', park.processText));
  study.append(sketch, models, notes, make('small', '', '*Physical models and sketches'));
  addDrawingOutline(study);

  let visible = false;
  function syncVideo() {
    if (visible && !document.hidden && !reducedMotion.matches) video.play().catch(() => {});
    else video.pause();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVideo();
  }).observe(stage);
  document.addEventListener('visibilitychange', syncVideo);
  reducedMotion.addEventListener('change', syncVideo);
  parkScenes.push(() => {
    const bounds = track.getBoundingClientRect();
    const height = stage.offsetHeight;
    if (bounds.bottom < 0 || bounds.top > innerHeight || bounds.height <= height) return;
    const distance = -bounds.top;
    const fadeIn = height * .7;
    const enter = ease(distance / fadeIn);
    const exit = ease((distance - fadeIn - 300) / (height * .45));
    composition.style.opacity = enter * (1 - exit);
  });
  const drawings = projectImage(park.drawings, '2YAKA timber bench and canopy drawings');
  drawings.className = 'park-drawings';
  drawings.width = 3175;
  drawings.height = 1588;

  const reading = make('div', 'park-reading');
  const readingStage = make('div', 'park-reading-stage');
  const paragraph = make('p', '', park.systemText);
  readingStage.append(paragraph);
  reading.append(readingStage);
  parkScenes.push(() => {
    const bounds = reading.getBoundingClientRect();
    const travel = bounds.height - readingStage.offsetHeight;
    if (travel <= 0 || bounds.top > innerHeight || bounds.bottom < 0) return;
    const progress = clamp(-bounds.top / travel);
    const enter = ease((progress - .06) / .24);
    const exit = ease((progress - .68) / .29);
    paragraph.style.opacity = enter * (1 - exit);
  });

  const site = make('figure', 'park-site');
  const siteImage = projectImage(park.site, 'Completed 2YAKA structure in Şenol Güneş Park');
  siteImage.width = 1094;
  siteImage.height = 773;
  site.append(siteImage, make('figcaption', '', park.siteCaption));
  return [track, process, study, drawings, reading, site];
}

function droneEntrance(src, intro) {
  const track = make('div', 'drone-entry');
  const film = make('video');
  film.muted = true;
  film.playsInline = true;
  film.preload = 'none';
  film.src = src;
  film.setAttribute('aria-label', 'Bajo la Fresca aerial view');
  track.append(film);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let started = false, failed = false, lastTime = 0;
  // Direct links past the film should follow the native anchor scroll uninterrupted.
  let bypass = location.hash === '#project-05' || location.hash === '#about';
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link) bypass = ['#project-05', '#about'].includes(link.hash);
  }, true);
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
    window.addEventListener(type, () => { bypass = false; }, {passive:true});
  }
  document.addEventListener('scrollend', () => { bypass = false; });
  const fade = n => {
    const t = Math.max(0, Math.min(1, n));
    return t*t*(3-2*t);
  };
  film.addEventListener('timeupdate', () => { lastTime = performance.now(); });
  film.addEventListener('error', () => { failed = true; });
  function update() {
    const rect = track.getBoundingClientRect();
    const h = film.offsetHeight;
    if (!h || rect.top > innerHeight || rect.bottom < 0) {
      if (started) {
        film.pause();
        started = false;
        if (rect.top > 0 && !failed) film.currentTime = 0;
      }
      intro.style.opacity = '';
      return;
    }
    if (film.preload !== 'auto') film.preload = 'auto';
    const travel = rect.height - h;
    let distance = -rect.top;
    if (!bypass && !started && distance >= -h * .15 && distance < travel) {
      started = true;
      lastTime = performance.now();
      film.play().catch(() => { failed = true; });
    }
    // Keep the exit fade behind playback, with a fail-open path for stalled media.
    const exit = travel - .65*h;
    const playback = film.duration ? film.currentTime / film.duration : 0;
    const limit = exit * (.55 + .45 * playback);
    if (!bypass && started && !failed && !reduced.matches && !film.ended &&
        distance > limit + 1 && distance < rect.height && performance.now() - lastTime < 3500) {
      window.scrollBy({top:limit - distance, behavior:'instant'});
      distance = limit;
    }
    film.style.opacity = fade(1 + distance/h) * fade((travel - distance)/(.65*h));
    intro.style.opacity = fade((distance - travel)/(.8*h));
    if (!reduced.matches) film.style.objectPosition = '50% ' + (45 + 10*fade(distance/exit)) + '%';
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  requestAnimationFrame(update);
  return track;
}

function createInspector() {
  const dialog = make('dialog','render-viewer');
  const plane = make('div','zoom-plane');
  const picture = make('img');
  const tools = make('div','zoom-tools');
  const label = make('span','zoom-caption');
  const zoom = make('button','','100%');
  const close = make('button','','×');
  close.setAttribute('aria-label','Close image');
  zoom.setAttribute('aria-label','View at full size');
  zoom.type = close.type = 'button';
  plane.append(picture);
  tools.append(label,zoom,close);
  dialog.append(plane,tools);
  document.body.append(dialog);
  let current = 0;
  function magnify(enable, point) {
    const rect = picture.getBoundingClientRect();
    const x = point ? (point.clientX-rect.left)/rect.width : .5;
    const y = point ? (point.clientY-rect.top)/rect.height : .5;
    plane.classList.toggle('native-size',enable);
    zoom.textContent = enable ? 'Fit' : '100%';
    zoom.setAttribute('aria-label',enable ? 'Fit image to screen' : 'View at full size');
    plane.scrollLeft = picture.offsetWidth*x - plane.clientWidth/2;
    plane.scrollTop = picture.offsetHeight*y - plane.clientHeight/2;
  }
  zoom.onclick = () => magnify(!plane.classList.contains('native-size'));
  close.onclick = () => dialog.close();
  picture.onclick = e => {
    if (zoom.disabled) return;
    if (plane.classList.contains('native-size')) magnify(false);
    else magnify(true,e);
  };
  plane.onclick = e => { if (e.target === plane) dialog.close(); };
  dialog.onclose = () => { current++; picture.removeAttribute('src'); plane.classList.remove('native-size'); };
  return async (src, preview, alt) => {
    const id = ++current;
    label.textContent = alt;
    dialog.setAttribute('aria-label',alt);
    picture.alt = alt;
    picture.src = preview || src;
    zoom.disabled = true;
    zoom.textContent = '…';
    dialog.showModal();
    close.focus({preventScroll:true});
    const full = new Image();
    full.src = src;
    try {
      await full.decode();
      if (id !== current || !dialog.open) return;
      picture.src = src;
      zoom.disabled = false;
      magnify(false);
    } catch {
      if (id === current) zoom.textContent = 'Preview';
    }
  };
}
const inspectImage = createInspector();
function enlargeable(image, src) {
  image.dataset.inspect = src;
  image.setAttribute('role','button');
  image.setAttribute('aria-haspopup','dialog');
  image.tabIndex = 0;
  image.addEventListener('click', () => inspectImage(src,image.currentSrc,image.alt));
  image.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); image.click(); }
  });
  return image;
}
function renderGallery(renders) {
  const grid = make('div','chapter-gallery render-grid');
  if (renders.length === 3) grid.classList.add('patio-grid');
  if (renders.length === 4) grid.classList.add('panorama-grid');
  if (renders.length === 6) grid.classList.add('park-grid');
  for (const {src,alt} of renders) {
    const tile = make('button','render-tile');
    tile.type = 'button';
    tile.setAttribute('aria-haspopup','dialog');
    const thumb = projectImage(src,alt,false,src.startsWith('images/room/') ? '(max-width:1100px) 80vw, 940px' : '(max-width:700px) 80vw, 54vh',true);
    tile.append(thumb);
    tile.addEventListener('click', () => inspectImage(src,thumb.currentSrc,alt));
    grid.append(tile);
  }
  return grid;
}

// The fifth chapter follows the route from the pavement to the shared roof.
function roomChapter(section, project) {
  const src = key => 'images/room/' + key + '.webp';
  const plate = (key, alt, sizes) => projectImage(src(key),alt,false,sizes);
  const sheet = (number,title,body) => {
    const page = make('section','room-sheet');
    const header = make('header');
    const heading = make('h3','',title);
    header.append(make('span','sheet-no',number),heading,make('p','',body));
    page.append(header);
    section.append(page);
    return page;
  };
  function selector(parent, options, start, onChange) {
    const bar = make('div','room-switch');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',parent.querySelector('h3').textContent);
    const frame = make('div','room-frame');
    const note = make('p','room-note');
    note.setAttribute('aria-live','polite');
    function select(i) {
      Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i === j)));
      const [name,key,caption] = options[i];
      frame.replaceChildren(...onChange(key,name));
      note.textContent = caption;
    }
    options.forEach(([name],i)=>{
      const button = make('button','',name);
      button.type = 'button';
      button.onclick = ()=>select(i);
      bar.append(button);
    });
    parent.append(bar,frame,note);
    select(start);
  }
  const art=(file,alt)=>projectImage('images/hostel diagrams/'+file+'.png',alt);
  function block(parent,classes,tag='div'){
    const el=make(tag,classes);
    parent.append(el);
    return el;
  }
  function board(parent,num,title,paragraphs){
    const copy=block(parent,'rt-copy rt-'+num,'article');
    const heading=block(copy,'','h3');
    const digits=make('b','',num);
    const glyphs=['01110110111101111011110111101101110','00100011000010000100001000010000100','01110110110001100110011001100011111','11110000110001101110000110001111110'];
    const pixels=[...num].map((n,i)=>[...glyphs[n]].map((v,j)=>v==='1'?'M'+(6*i+j%5)+' '+Math.floor(j/5)+'h1v1h-1z':'').join('')).join('');
    digits.innerHTML='<svg role="img" aria-label="'+num+'" viewBox="0 0 11 7" style="display:block;height:.78em"><path d="'+pixels+'"/></svg>';
    heading.append(digits,make('span','',title));
    paragraphs.forEach(p=>copy.append(make('p','',p)));
    return copy;
  }
  // Scroll distance drives each hold, without intercepting wheel or touch input.
  const scenes=[];
  function scene(name,height,paint){
    const track=block(section,'rt-track '+name,'section');
    track.style.height=height+'svh';
    const pin=block(track,'rt-pin');
    scenes.push({track,pin,paint});
    return pin;
  }
  const ramp=x=>Math.min(1,Math.max(0,x));
  const strip=block(section,'rt-strip');
  strip.append(art('horizontal diagrams','Street activities in Kadıköy, part one'),art('horizontal diagrams 2 devam','Street activities, part two'));
  const maps=scene('rt-mapping',202,x=>{intro.style.opacity=ramp((x-.18)/.34)});
  const pair=block(maps,'rt-pair');
  pair.append(plate('map','Kadıköy street mapping'),plate('research','Creating space in Kadıköy'));
  const intro=board(maps,'01','CREATING SPACE',[
    'In Kadıköy, the street accommodates far more than movement. People gather, perform, exhibit, sell, observe and occasionally claim small portions of the city for themselves. Yet, as commercial activities increasingly determine how space is occupied, the availability of places for spontaneous and non-commercial activities becomes limited. The project emerged from a simple question. Where does art go when there is no room for it? This question gradually expanded beyond artistic production into a broader investigation of who gets to occupy space, for how long, and under what conditions. There’s Room for That, Too... proposes a hostel that extends the spatial possibilities of the street into the building, accommodating both temporary inhabitants and the everyday life of the neighbourhood.'
  ]);
  const mood=block(section,'rt-mood','section');
  const collage=block(mood,'','figure');
  collage.append(art('moodboard1','Colour, furniture and translucent surfaces'),art('moodboard2','Sleeping spaces and material studies'),make('figcaption','','moodboards & atmosphere collage'));
  board(mood,'02','a\nTEMPORARY\nsociety',[
    'The hostel is conceived as a temporary society formed by individuals with different intentions, routines and durations of stay. A person passing through, an artist looking for somewhere to work and a traveller staying overnight become inhabitants of the same environment.',
    'The ground floor gives a portion of the building back to the street, offering an accessible space for gathering, exhibiting and simply spending time. A public circulation route wraps around the exterior of the building, extending the street vertically and leading visitors towards a shared rooftop. Along the way, moments of visual and physical interaction emerge between visitors and residents.',
    'Within the building, spaces accommodate varying degrees of privacy and occupation. Smaller, rentable areas allow individuals to temporarily establish a territory of their own, while shared spaces encourage encounters and collective activities.',
    'Drawing from the playful geometry and material experimentation of the Bauhaus, the interior combines exposed structural elements, translucent surfaces and saturated primary colours. Contrasting materials and overlapping colours establish a visual language that reflects the coexistence of different activities, identities and rhythms within the building.',
    'The architecture provides a framework for occupation, leaving room for its inhabitants to determine what happens within it.'
  ]);
  const stage=scene('rt-building',240,x=>{
    const t=ramp((x-.12)/.83);
    cover.style.transform='translateX('+(-100*t)+'%)';
    cover.inert=t>0;
    motion.inert=t<1;
  });
  const motion = make('section','room-axonometric');
  motion.id = 'hostel-axonometric';
  motion.setAttribute('aria-label','Interactive building and floor axonometric');
  const still = make('img');
  still.loading = 'lazy';
  still.decoding = 'async';
  still.src = 'hostel-axo/facade.webp';
  still.alt = 'Kadıköy hostel, façade axonometric';
  motion.append(still);
  stage.append(motion);
  const cover=block(stage,'rt-cover');
  cover.append(plate('elevation','Street façade, Kadıköy'));
  function mountAxo() {
    if (!customElements.get('hostel-axo') || motion.querySelector('hostel-axo')) return;
    const diagram = document.createElement('hostel-axo');
    const facade = diagram.shadowRoot?.querySelector('.building');
    if (!facade) return;
    const ready = () => { still.remove(); diagram.style.visibility = 'visible'; };
    diagram.style.visibility = 'hidden';
    facade.addEventListener('load', ready, {once:true});
    motion.append(diagram);
    if (facade.complete && facade.naturalWidth) ready();
  }
  const approach = new IntersectionObserver(entries => {
    if (!entries.some(e=>e.isIntersecting)) return;
    approach.disconnect();
    mountAxo();
  }, {rootMargin:'100% 0px'});
  approach.observe(motion);
  const seats=scene('rt-seats',275,x=>{
    const a=ramp((x-.15)/.32),b=ramp((x-.97)/.34);
    [cluster,invitation,diagram].forEach((el,i)=>{
      const alpha=[1-a,a-b,b][i];
      el.style.opacity=alpha;
      el.inert=alpha<.55;
    });
  });
  const cluster=plate('cluster','Seating cluster beside the stairs');
  seats.append(cluster);
  const invitation=board(seats,'03','an invitation to play.',[
    'The ground floor welcomes the street into the building, inviting passersby to pause, rest or engage with others without the obligation to purchase anything or stay overnight. A series of short-term seating units accommodates different forms of occupation, from a moment of solitude to an unexpected gathering.',
    'The Solo, Duo and Trio configurations respond to different social situations and degrees of intimacy. Whether waiting for someone, catching up with a friend or sharing a table with strangers, each unit offers a temporary place to inhabit within the everyday rhythm of the street.'
  ]);
  const diagram=plate('seating','Solo, Duo and Trio seating arrangements','90vw');
  seats.append(diagram);
  let frame=0;
  function refresh(){
    frame=0;
    for(const {track,pin,paint} of scenes){
      const rect=track.getBoundingClientRect();
      if(rect.bottom>=-innerHeight && rect.top<=2*innerHeight)paint(-rect.top/Math.max(1,pin.offsetHeight));
    }
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(refresh)};
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  new ResizeObserver(queue).observe(section);
  queue();
  const beds=block(section,'rt-beds','section');
  const choices=block(beds,'rt-grid rt-choices');
  function row(name,keys,labels){
    const line=block(beds,'rt-grid rt-row');
    line.setAttribute('role','group');
    line.setAttribute('aria-label',name);
    keys.forEach((key,i)=>{
      const fig=block(line,'','figure');
      fig.append(plate(key,name+' '+labels[i],'(max-width:640px) 82vw, 30vw'),make('figcaption','',labels[i]));
    });
    return line;
  }
  for(const name of ['Solo','Duo','Modular']){
    const key=name.toLowerCase(),views=['plan','section','elevation'];
    const target=row(name,views.map(v=>key+'-'+v),views);
    target.tabIndex=-1;
    const button=block(choices,'','button');
    button.type='button';
    button.append(art(key+' axo',''),make('span','',name));
    button.onclick=()=>{
      target.focus({preventScroll:true});
      (matchMedia('(max-width:640px)').matches?target.firstChild:target).scrollIntoView({block:'center',behavior:reducedMotion.matches?'instant':'smooth'});
    };
  }
  row('Construction details',['detail1','detail2','detail3'],['D1','D2','D3']);
  const sections = sheet('04','through the building','The landings bring passers-by alongside the rooms. Translucent panels soften the view into the interior while the red stair remains visible from the street.');
  sections.classList.add('room-sections');
  sections.append(plate('sections','Cross and longitudinal sections','85vw'));
  const plans = sheet('05','the street goes upstairs','The exterior stair keeps the roof open to neighbours. Inside, the route passes shared tables and workspaces before reaching the more private sleeping floors.');
  plans.classList.add('room-plans');
  selector(plans,project.levels,1,(key,name)=>[plate(key,name+' floor plan','(max-width:700px) 88vw, 65vh')]);
  const caption = make('p','room-gallery-label','Kadıköy   /   interiors');
  section.append(caption);
}

function axonometricSheet({ video, videoSpeed = 1, overlay, areas }, title, sheetId) {
  const sheet = make('section', 'axo-sheet');
  sheet.setAttribute('aria-label', title + ' — axonometric tour');
  const frame = make('div', 'axo-frame');
  const film = make('video', 'axo-film');
  film.muted = film.loop = film.playsInline = true;
  film.preload = 'none';
  film.src = video;
  film.setAttribute('aria-label', 'Animated axonometric view of the building');
  film.defaultPlaybackRate = film.playbackRate = Math.min(4, Math.max(.25, Number(videoSpeed) || 1));
  const model = make('div', 'axo-model');
  model.append(film);
  if (overlay) {
    const lines = projectImage(overlay.src, '');
    lines.className = 'axo-lines';
    lines.style.transform = `translate(${overlay.x}%, ${overlay.y}%) scale(${overlay.scale})`;
    model.append(lines);
  }
  frame.append(model);
  sheet.append(frame);
  addDrawingOutline(sheet);
  let visible = false;
  const syncVideo = () => {
    if (visible && !reducedMotion.matches && !document.hidden) film.play().catch(() => {});
    else film.pause();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncVideo();
  }).observe(sheet);
  document.addEventListener('visibilitychange', syncVideo);
  reducedMotion.addEventListener('change', syncVideo);

  let pinned = null;
  let dismissed = null;
  let active = null;
  function show(area, reveal = false) {
    if (pinned || (area && area === dismissed)) return;
    if (active !== area) {
      active?.marker.classList.remove('is-open');
      active?.marker.setAttribute('aria-expanded', 'false');
      active = area;
      model.style.transform = area
        ? `translate(${(50-area.x)*.12}%, ${(50-area.y)*.12}%) scale(1.12)`
        : '';
    }
    if (area) {
      area.marker.classList.toggle('is-open', reveal);
      area.marker.setAttribute('aria-expanded', String(reveal));
    }
  }
  function dismiss() {
    dismissed = active;
    pinned = null;
    show(null);
  }
  const points = areas.map(({ x, y, title, text }, i) => {
    const marker = make('button', 'axo-marker', String(i + 1));
    marker.type = 'button';
    marker.setAttribute('aria-label', (i + 1) + '. ' + title);
    marker.setAttribute('aria-expanded', 'false');
    const point = { x, y, marker };
    const group = make('div', 'axo-point');
    group.style.left = x + '%';
    group.style.top = y + '%';
    group.classList.toggle('to-left', x > 50);
    group.classList.toggle('above', y > 50);
    const note = make('div', 'axo-note');
    note.id = 'axo-' + sheetId + '-' + i;
    marker.setAttribute('aria-describedby', note.id);
    note.append(make('strong', '', title), make('span', '', text));
    group.append(marker, note);
    frame.append(group);
    marker.addEventListener('focus', () => {
      if (marker.matches(':focus-visible')) {
        dismissed = null;
        show(point, true);
      }
    });
    marker.addEventListener('blur', () => show(null));
    marker.addEventListener('click', () => {
      if (pinned) return dismiss();
      dismissed = null;
      show(point, true);
      pinned = point;
    });
    return point;
  });
  frame.addEventListener('pointermove', event => {
    if (pinned || event.pointerType === 'touch') return;
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 100;
    const y = (event.clientY - rect.top) / rect.height * 100;
    const hit = points.find(p => p.marker === event.target);
    const near = hit || points.find(p => Math.hypot(x-p.x, y-p.y) < 6.5);
    if (!hit || hit !== dismissed) dismissed = null;
    show(near || null, Boolean(hit));
  });
  frame.addEventListener('pointerleave', () => {
    dismissed = null;
    show(null);
  });
  document.addEventListener('click', event => {
    if (pinned && !event.target.closest('.axo-marker')) dismiss();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) dismiss();
  });
  // Preview one callout at a time so neighboring descriptions never overlap.
  let previewTimer;
  let previewIndex = 0;
  function stopPreview() {
    clearTimeout(previewTimer);
    frame.querySelector('.is-preview')?.classList.remove('is-preview');
  }
  function previewNext() {
    stopPreview();
    if (previewIndex >= points.length || pinned || active || reducedMotion.matches) return;
    points[previewIndex++].marker.classList.add('is-preview');
    previewTimer = setTimeout(previewNext, 220);
  }
  const entryObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      stopPreview();
      previewIndex = 0;
    } else if (entry.intersectionRatio >= .25 && !previewIndex) {
      previewNext();
    }
  }, { threshold: [0, .25] });
  entryObserver.observe(sheet);
  frame.addEventListener('pointerover', event => {
    if (event.target.closest('.axo-marker')) stopPreview();
  });
  frame.addEventListener('focusin', stopPreview);
  frame.addEventListener('pointerdown', stopPreview);
  reducedMotion.addEventListener('change', stopPreview);
  return sheet;
}

// Small pixel-built numbers echo the gridded numerals in the printed portfolio.
const numberPixels = {
  '?': ['11111','11011','00011','00111','00110','00000','00110'],
  '0': ['11111','11011','11011','11011','11011','11011','11111'],
  '1': ['00110','01110','00110','00110','00110','00110','01111'],
  '2': ['11111','00011','00011','11111','11000','11000','11111'],
  '3': ['11111','00011','00011','01111','00011','00011','11111'],
  '4': ['11011','11011','11011','11111','00011','00011','00011'],
  '5': ['11111','11000','11000','11111','00011','00011','11111']
};
function timelineNumber(number) {
  const grid = make('span', 'timeline-number'); grid.setAttribute('aria-hidden', 'true');
  for (const character of number) {
    const digit = make('span', 'pixel-digit');
    numberPixels[character].join('').split('').forEach(pixel => digit.append(make('i', pixel === '1' ? 'filled' : '')));
    grid.append(digit);
  }
  return grid;
}
portfolioProjects.forEach((project, index) => {
  const number = String(index + 1).padStart(2, '0');
  const id = `project-${number}`;
  const title = project.title || `Project ${number}`;
  const card = make('a', 'project-card');
  card.dataset.category = project.category || (index < 2 ? 'studio' : 'construction');
  card.href = `#${id}`;
  if (project.image) {
    const preview = make('div', 'project-card-image');
    preview.append(projectImage(project.image, ''));
    card.append(preview);
  }
  const caption = make('div', 'project-card-caption');
  const indexTitle = make('h3', '', project.indexTitle || title);
  if (index === 2 && title === '2YAKA') {
    indexTitle.textContent = '';
    indexTitle.append(make('span', 'yaka-two', '2'), make('span', 'yaka-word', 'YAKA'));
  }
  if (project.isNew) {
    indexTitle.prepend(make('span','added-new','Added New!'));
    card.setAttribute('aria-label','Added New! ' + title);
  }
  if (!project.pending) caption.append(indexTitle);
  caption.append(timelineNumber(project.pending ? '?' : number));
  card.append(caption);
  if ([0,3,4].includes(index)) card.append(make('span','project-category',card.dataset.category.toUpperCase()));
  card.dataset.number = number;
  if (!project.isNew) card.setAttribute('aria-label', `Explore ${title}`);
  projectIndex.append(card);

  const tab = make('a', 'project-tab', number);
  tab.href = `#${id}`; tab.setAttribute('aria-label', title);
  railLinks.append(tab); projectTabs.push(tab);

  const section = make('section', 'project-chapter');
  section.id = id; section.setAttribute('aria-labelledby', `${id}-title`);
  const header = make('header', 'chapter-heading');
  const heading = make('h2', '', title); heading.id = `${id}-title`;
  if (project.pending) {
    section.classList.add('pending-project');
    const mark = make('span', '', '?');
    mark.setAttribute('aria-hidden', 'true');
    section.append(mark, heading);
    chapters.append(section);
    projectSections.push(section);
    return;
  }
  if (project.titleStyle === 'room') {
    section.classList.add('room-chapter');
    heading.replaceChildren(make('span','','there’s room'),make('span','','for that,'),make('span','','too...'));
    heading.setAttribute('aria-label', title);
  } else if (project.titleStyle === 'yaka') {
    heading.replaceChildren(title[0], make('span', '', title.slice(1)));
  } else if (project.titleImage) {
    heading.className = 'chapter-image-title';
    heading.replaceChildren(projectImage(project.titleImage, title));
  } else if (project.titleStyle === 'collapse') {
    heading.className = 'collapse-title';
    heading.textContent = '';
    heading.setAttribute('aria-label', title);
    ['the stage', 'has', 'collapsed', 'into us!'].forEach((line, lineIndex) => {
      const row = make('span', `collapse-line collapse-line-${lineIndex + 1}`, line);
      row.setAttribute('aria-hidden', 'true'); heading.append(row);
    });
  }
  header.append(make('span', 'chapter-number', `${number} / ${String(portfolioProjects.length).padStart(2, '0')}`), heading);
  const introduction = make('div', 'chapter-intro');
  const introductionCopy = make('div', 'chapter-intro-copy');
  if (project.titleStyle === 'yaka') introduction.classList.add('yaka-intro');
  if (project.studio) header.append(make('p', 'project-studio', project.studio));
  if (project.titleStyle === 'collapse' || project.titleImage) introductionCopy.classList.add('collapse-copy');
  if (project.titleImage) introduction.classList.add('has-image-title');
  introductionCopy.append(header);
  if (project.course || project.instructor) {
    const metadata = make('div', 'chapter-metadata');
    if (project.course) metadata.append(make('p', 'project-course', project.course));
    if (project.instructors) metadata.append(make('p', 'project-instructors', 'instructors: ' + project.instructors.join('\n')));
    if (project.assistants) metadata.append(make('p', 'project-assistants', 'assistants: ' + project.assistants.join('\n')));
    if (project.collaboration) metadata.append(make('p', 'project-collaboration', project.collaboration));
    if (project.contributions) metadata.append(make('p', 'project-contributions', 'contributions: ' + project.contributions));
    if (project.instructor) metadata.append(make('p', 'project-instructor', `instructor: ${project.instructor}`));
    introductionCopy.append(metadata);
  }
  if (project.description) introductionCopy.append(make('p', 'chapter-description', project.description));
  const sources = [...new Set(project.gallery ?? images.strips[index] ?? [project.image])];
  const gallery = sources.length ? sources : [project.image];
  const lead = make('figure', 'chapter-lead');
  if (project.siteLabel) {
    introduction.classList.add('has-image-title', 'patio-intro');
    introductionCopy.classList.add('collapse-copy');
    const credits = make('div', 'chapter-metadata');
    credits.append(make('p', '', project.siteLabel), make('p', '', project.team));
    header.append(make('p', 'patio-keywords', 'Refuge · Coexistence · Atmosphere'));
    header.after(credits);
  }
  lead.append(projectImage(project.introImage || gallery[0], project.titleStyle === 'room' ? 'Project brief, Kadıköy' : title + ' - overview',false,'(max-width:700px) 80vw, 42vw'));
  introduction.append(lead, introductionCopy);
  const opening = project.brochure ? make('div', 'brochure-opening') : section;
  if (project.entranceVideo) section.append(droneEntrance(project.entranceVideo, introduction));
  if (project.brochure) section.append(opening);
  opening.append(project.introAnimation
    ? animatedIntroduction(introduction, lead, introductionCopy, project.introAnimation)
    : introduction);
  if (project.brochure) section.append(openCallBrochure(project.brochure));
  addDrawingOutline(project.brochure ? opening : introduction);
  if (project.verticalText?.enabled) {
    introduction.classList.add('has-vertical-text');
    const rail = make('div', 'vertical-marquee'); rail.setAttribute('aria-hidden', 'true');
    const text = (project.verticalText.text || title).trim();
    const duration = Math.max(5, Number(project.verticalText.duration) || 28);
    rail.style.setProperty('--text-duration', `${duration}s`);
    for (let i = 0; i < 2; i++) {
      const lane = make('div', 'vertical-text-lane');
      const track = make('div', 'vertical-text-track');
      for (let copy = 0; copy < 2; copy++) {
        track.append(make('span', 'vertical-text-group', `${text}   `.repeat(12)));
      }
      lane.append(track); rail.append(lane);
    }
    introduction.append(rail);
  }
  if (project.beforeMapImages?.length) {
    const insert = make('div', 'chapter-insert');
    insert.setAttribute('aria-label', `${title} — additional images`);
    const hasCopy = project.beforeMapText?.length > 0;
    const insertContent = hasCopy ? make('div', 'insert-editorial-content') : insert;
    if (hasCopy) insert.classList.add('has-editorial-copy');
    project.beforeMapImages.slice(0, hasCopy ? 1 : 2).forEach((src, imageIndex) => {
      const figure = make('figure');
      figure.append(projectImage(src, `${title} — additional image ${imageIndex + 1}`));
      figure.append(make('figcaption', 'insert-caption', project.beforeMapCaptions?.[imageIndex] || ''));
      insertContent.append(figure);
    });
    if (hasCopy) {
      const copy = make('div', 'insert-editorial-copy');
      project.beforeMapText.forEach(text => copy.append(make('p', '', text)));
      insertContent.append(copy); insert.append(insertContent);
    }
    addDrawingOutline(insert); section.append(insert);
  }
  if (project.map?.image) {
    const mapScroll = make('div', 'map-scroll');
    const mapFrame = make('div', 'map-frame');
    const mapCanvas = make('div', 'map-canvas');
    const mapSheet = make('div', 'map-sheet');
    const mapImage = projectImage(project.map.image, project.map.image.includes('placeholder') ? 'Map placeholder, awaiting the project site map' : `${title} — site map`);
    mapScroll.dataset.zoom = String(Math.max(1, Number(project.map.zoom) || 3));
    const blackout = make('div', 'map-blackout');
    blackout.append(make('p', 'map-statement', project.map.statement || title));
    mapSheet.append(mapImage); addDrawingOutline(mapSheet);
    mapCanvas.append(mapSheet); mapFrame.append(mapCanvas, blackout);
    mapScroll.append(mapFrame); section.append(mapScroll);
  }
  if (project.mapping?.enabled && project.mapping.images?.length >= 4) {
    const reading = make('section', 'mapping-reading');
    reading.setAttribute('aria-label', 'Reading the existing stage');
    const matrixScroll = make('div', 'matrix-scroll');
    const matrix = make('table', 'reading-matrix');
    matrix.setAttribute('aria-label', 'Actions and spatial conditions');
    const head = make('thead'), header = make('tr');
    ['', 'material', 'immaterial', 'surface', 'space', 'action', 'cycle'].forEach(label => {
      const cell = make('th', '', label); cell.scope = 'col'; header.append(cell);
    });
    head.append(header); matrix.append(head);
    const body = make('tbody');
    const marks = { swap:[1,4], split:[], loan:[0,1,4], divide:[3,5] };
    Object.entries(marks).forEach(([action, columns]) => {
      const row = make('tr'), label = make('th', '', action); label.scope = 'row'; row.append(label);
      for (let column = 0; column < 6; column++) {
        const cell = make('td');
        if (columns.includes(column)) {
          const mark = make('span', 'matrix-mark'); mark.setAttribute('role', 'img');
          mark.setAttribute('aria-label', 'Mapped relationship'); cell.append(mark);
        }
        row.append(cell);
      }
      body.append(row);
    });
    matrix.append(body); matrixScroll.append(matrix);
    const explanation = make('div', 'mapping-reading-copy');
    explanation.append(make('h3', '', 'reading the existing stage'), make('p', '', 'Rather than documenting buildings as isolated objects, the street was read through actions and spatial conditions. Each location paired verbs such as swap, loan, divide, and split with material, immaterial, surface, space, action, and cycle. This method revealed hidden performances embedded within everyday urban life, transforming observation into spatial strategy.'));
    reading.append(matrixScroll, explanation);
    const mappingSheet = make('div', 'mapping-sheet');
    mappingSheet.style.setProperty('--mapping-label-size', `${Math.max(8, Number(project.mapping.labelFontSize) || 16)}px`);
    const mappingScene = make('div', 'mapping-scene');
    const mapping = make('section', 'mapping-strip');
    mapping.setAttribute('aria-label', `${title} — site analysis`);
    const tiles = project.mapping.images.slice(0, 4).map((src, i) => {
      const tile = make('figure', 'mapping-tile');
      const caption = make('figcaption', 'mapping-caption');
      const captionText = make('span', 'mapping-caption-text', project.mapping.labels?.[i] || '');
      caption.append(captionText);
      new ResizeObserver(() => {
        const available = caption.clientWidth - 20;
        if (available > 0 && captionText.scrollWidth > 0) {
          captionText.style.transform = `scaleX(${Math.min(1, available / captionText.scrollWidth)})`;
        }
      }).observe(caption);
      tile.append(caption, projectImage(src, `Site analysis section ${i + 1}`));
      mapping.append(tile); return tile;
    });
    let frame = 0, timer = null, visible = false, paused = false;
    const paint = () => tiles.forEach((tile, i) => {
      const slot = (i - frame + 4) % 4;
      tile.hidden = slot > 2;
      tile.style.order = String(slot);
    });
    const sync = () => {
      clearInterval(timer); timer = null;
      if (visible && !document.hidden && !paused) timer = setInterval(() => {
        frame = (frame + 3) % 4; paint();
      }, Math.max(250, Number(project.mapping.interval) || 900));
    };
    mapping.tabIndex = 0;
    mapping.setAttribute('role', 'button');
    mapping.setAttribute('aria-label', 'Pause site analysis mapping');
    mapping.setAttribute('aria-pressed', 'false');
    mapping.title = 'Click to pause';
    const playback = make('button', 'mapping-playback');
    playback.type = 'button';
    playback.setAttribute('aria-label', 'Pause mapping');
    playback.setAttribute('aria-pressed', 'false');
    playback.innerHTML = '<span class="playback-icon" aria-hidden="true"></span>';
    const toggleMapping = () => {
      paused = !paused;
      mapping.setAttribute('aria-pressed', String(paused));
      mapping.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} site analysis mapping`);
      mapping.title = paused ? 'Click to resume' : 'Click to pause';
      playback.classList.toggle('is-paused', paused);
      playback.setAttribute('aria-label', paused ? 'Play mapping' : 'Pause mapping');
      playback.setAttribute('aria-pressed', String(paused));
      sync();
    };
    mapping.addEventListener('click', toggleMapping);
    playback.addEventListener('click', toggleMapping);
    mapping.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) toggleMapping();
      }
    });
    paint();
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(mapping);
    document.addEventListener('visibilitychange', sync);
    const mappingGroup = make('div', 'mapping-group');
    mappingGroup.append(mapping, playback);
    mappingScene.append(mappingGroup);
    mappingSheet.append(reading, mappingScene);
    addDrawingOutline(mappingSheet); section.append(mappingSheet);
  }
  if (project.spatialStudy?.enabled) {
    const settings = project.spatialStudy;
    const sheet = make('section', 'spatial-study');
    sheet.setAttribute('aria-label', `${title} — spatial study`);
    const canvas = make('div', 'study-canvas');
    const details = make('div', 'study-details');
    details.append(projectImage(settings.detailImage, title + ' - five spatial studies'));

    const plan = make('div', 'study-plan');
    plan.append(projectImage(settings.planImage, title + ' - annotated plan'));

    // Coordinates are relative to the strip's lower edge on a 750-unit artboard.
    const connectors = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    connectors.setAttribute('class', 'study-connectors');
    connectors.setAttribute('viewBox', '0 0 750 714');
    connectors.setAttribute('aria-hidden', 'true');
    const arrowId = `study-arrow-${index}`;
    connectors.innerHTML = `
      <defs>
        <marker id="${arrowId}" viewBox="0 0 8 8" markerWidth="4" markerHeight="4"
                refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse">
          <polyline points="1,1 7,4 1,7" stroke="#272323" stroke-dasharray="none" fill="none"/>
        </marker>
      </defs>
      <path d="M97 17 V122 H33 V619 H111"/>
      <path d="M245 20 V166 H198 V447"/>
      <path d="M368 29 V389 H323 V461"/>
      <path d="M508 19 V240 H556 V478"/>
      <path d="M672 22 V391 H713 V448"/>`;
    connectors.querySelectorAll('path').forEach((route, i) => {
      route.setAttribute('marker-end', `url(#${arrowId})`);
      const duration = route.getTotalLength() / 52;
      const phase = (i * .38 + .08) % 1;
      const dot = document.createElementNS(connectors.namespaceURI, 'circle');
      dot.setAttribute('r', '2');
      dot.style.animationDelay = `-${phase * 2.8}s`;
      dot.innerHTML = `
        <animateMotion path="${route.getAttribute('d')}" dur="${duration}s"
          begin="-${phase * duration}s" repeatCount="indefinite" calcMode="paced"/>
        <animate attributeName="opacity" values="0;.85;.85;0" keyTimes="0;.035;.965;1"
          dur="${duration}s" begin="-${phase * duration}s" repeatCount="indefinite"/>`;
      connectors.append(dot);
    });
    let inView = false;
    const syncStudy = () => {
      if (inView && !reducedMotion.matches) connectors.unpauseAnimations();
      else connectors.pauseAnimations();
    };
    reducedMotion.addEventListener('change', syncStudy);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncStudy();
    }).observe(connectors);
    plan.append(connectors);
    canvas.append(details, plan);
    if (settings.description) section.append(make('p', 'study-description', settings.description));
    sheet.append(canvas);
    addDrawingOutline(sheet); section.append(sheet);
  }
  if (project.sections) {
    const drawings = make('section', 'section-drawings');
    drawings.setAttribute('aria-label', title + ' — sections');
    for (const { src, alt, width, height } of project.sections.drawings) {
      const image = projectImage(src, alt);
      image.width = width;
      image.height = height;
      drawings.append(image);
    }
    drawings.append(make('p', 'study-description', project.sections.description));
    addDrawingOutline(drawings);
    section.append(drawings);
  }
  if (project.axonometric) section.append(axonometricSheet(project.axonometric, title, index));
  if (project.sections?.perspective) {
    const track = make('div', 'section-perspective');
    const image = projectImage(project.sections.perspective, title + ' — section perspective');
    image.width = 6184;
    image.height = 1859;
    track.append(image);
    section.append(track);
  }
  let program;
  if (project.spatialProgram) {
    program = make('section', 'spatial-program');
    const artwork = projectImage(project.spatialProgram.image, 'Experimental spatial field — architectural collage');
    
    const copy = make('div', 'program-copy');
    copy.append(make('h4', '', 'controlled spatial field'));
    for (const paragraph of project.spatialProgram.paragraphs) {
      copy.append(make('p', '', paragraph));
    }
    program.append(make('h3', '', 'program'), artwork, copy);
  }
  if (project.manifesto) {
    const track = make('section', 'manifesto-track');
    const stage = make('div', 'manifesto-stage');
    const map = projectImage(project.manifesto.map, title + ' — island mapping');
    
    const panel = make('div', 'manifesto-panel');
    const copy = make('div', 'manifesto-copy');
    copy.append(make('h3', '', 'manifesto'));
    project.manifesto.paragraphs.forEach(text => copy.append(make('p', '', text)));
    panel.append(copy);
    stage.append(map, panel);
    if (program) {
      track.classList.add('has-program');
      stage.append(program);
      const fitProgram = new ResizeObserver(() => {
        const scale = Math.min(1, stage.clientHeight * .9 / program.offsetHeight);
        program.style.setProperty('--program-scale', scale);
      });
      fitProgram.observe(stage);
      fitProgram.observe(program);
    }
    for (const drawing of project.manifesto.drawings) {
      const image = projectImage(drawing.src, drawing.alt);
      image.className = 'manifesto-drawing';
      stage.append(image);
    }
    track.append(stage);
    section.append(track);
  } else if (program) {
    section.append(program);
  }
  if (project.explodedView) section.append(explodedDrawing(project.explodedView));
  if (project.park) section.append(...parkSequence(project.park));
  if (project.titleStyle === 'room') roomChapter(section,project);
  if (project.renders?.length) {
    section.append(renderGallery(project.renders));
  } else if (gallery.length > 1) {
    const details = make('div', 'chapter-gallery');
    gallery.slice(1).forEach((src, imageIndex) => {
      const figure = make('figure');
      figure.append(projectImage(src, `${title} — image ${imageIndex + 2}`)); details.append(figure);
    });
    section.append(details);
  }
  if (project.diagram?.enabled) {
    const diagram = make('section', 'interactive-diagram');
    diagram.setAttribute('aria-label', `${title} — interactive diagram`);
    diagram.append(make('p', 'diagram-hint', 'Move to uncover · Tap to hold'));
    const scroll = make('div', 'diagram-scroll');
    const stage = make('div', 'diagram-stage');
    const graphic = projectImage(project.diagram.background || 'images/spatial-diagram.svg', '');
    graphic.className = 'diagram-background'; stage.append(graphic);
    const windows = [
      [7,22,6],[22,22,6],[31,22,6],[46,22,6],
      [64,22,6],[80,22,6],[90,22,6]
    ];
    (project.diagram.windows || []).forEach((item, windowIndex) => {
      const [x,y,w] = windows[windowIndex % windows.length];
      const portal = make('button', 'diagram-window'); portal.type = 'button';
      const label = item.label || `Window ${windowIndex + 1}`;
      portal.setAttribute('aria-label', `Reveal ${label}`); portal.setAttribute('aria-pressed', 'false');
      Object.assign(portal.style, { left:`${item.x ?? x}%`,top:`${item.y ?? y}%`,width:`${item.width ?? w}%` });
      const cover = make('span', 'diagram-window-cover'); cover.setAttribute('aria-hidden','true');
      const inside = projectImage(item.image, label); inside.className = 'diagram-window-image';
      portal.append(cover, inside);
      let revealFrame = null;
      portal.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch' || reducedMotion.matches) return;
        if (revealFrame !== null) cancelAnimationFrame(revealFrame);
        revealFrame = requestAnimationFrame(() => {
          const rect = portal.getBoundingClientRect();
          portal.style.setProperty('--reveal-x', `${event.clientX - rect.left}px`);
          portal.style.setProperty('--reveal-y', `${event.clientY - rect.top}px`);
          revealFrame = null;
        });
      });
      portal.addEventListener('pointerleave', () => {
        if (revealFrame !== null) { cancelAnimationFrame(revealFrame); revealFrame = null; }
      });
      portal.addEventListener('click', () => {
        const visible = portal.classList.toggle('is-revealed');
        portal.setAttribute('aria-pressed', String(visible));
        portal.setAttribute('aria-label', `${visible ? 'Cover' : 'Reveal'} ${label}`);
      });
      stage.append(portal);
    });
    if (!project.diagram.background || project.diagram.background === 'images/spatial-diagram.svg') {
      const frame = projectImage('images/spatial-frame.svg', '');
      frame.className = 'diagram-frame'; stage.append(frame);
    }
    scroll.append(stage); diagram.append(scroll);
    const insert = section.querySelector('.chapter-insert');
    const revealHint = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.45)) return;
      if (!reducedMotion.matches) {
        stage.classList.add('is-hinting');
        setTimeout(() => stage.classList.remove('is-hinting'), 4200);
      }
      revealHint.disconnect();
    }, { threshold:0.45 });
    revealHint.observe(stage);
    if (insert) insert.append(diagram);
    else section.append(diagram);
  }
  const next = make('a', 'chapter-next');
  const last = index === portfolioProjects.length - 1;
  next.href = last ? '#about' : `#project-${String(index + 2).padStart(2, '0')}`;
  next.append(make('span', '', last ? 'About me' : `Next / ${portfolioProjects[index + 1].title}`), make('span', '', '↓'));
  section.append(next); chapters.append(section); projectSections.push(section);
});
document.querySelector('.lucky-button').addEventListener('click', () => {
  const completed = projectSections.filter(section => !section.classList.contains('pending-project'));
  const section = completed[Math.floor(Math.random() * completed.length)];
  if (section) location.hash = section.id;
});
// Indicate the chapter being read without changing scroll position or URL.
const activeChapters = new Map();
const chapterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => activeChapters.set(entry.target.id, entry.isIntersecting));
  const active = projectSections.find(section => activeChapters.get(section.id));
  projectTabs.forEach((tab, index) => {
    if (projectSections[index] === active) tab.setAttribute('aria-current', 'location');
    else tab.removeAttribute('aria-current');
  });
}, { rootMargin: '-15% 0px -55% 0px', threshold: 0 });
projectSections.forEach(section => chapterObserver.observe(section));

const collapseTimers = new Map();
const collapseObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const heading = entry.target;
    if (entry.isIntersecting && entry.intersectionRatio >= .7 && !document.hidden) {
      if (collapseTimers.has(heading)) return;
      if (reducedMotion.matches) {
        heading.classList.add('is-collapsed'); collapseObserver.unobserve(heading);
      } else {
        collapseTimers.set(heading, setTimeout(() => {
          heading.classList.add('is-collapsed');
          collapseTimers.delete(heading); collapseObserver.unobserve(heading);
        }, 1500));
      }
    } else if (collapseTimers.has(heading)) {
      clearTimeout(collapseTimers.get(heading)); collapseTimers.delete(heading);
    }
  });
}, { threshold: [0, .7], rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.collapse-title').forEach(heading => collapseObserver.observe(heading));
document.addEventListener('visibilitychange', () => {
  collapseTimers.forEach(timer => clearTimeout(timer)); collapseTimers.clear();
  if (!document.hidden) document.querySelectorAll('.collapse-title:not(.is-collapsed)').forEach(heading => {
    collapseObserver.unobserve(heading); collapseObserver.observe(heading);
  });
});

const workSection = document.querySelector('.work');
const welcomeSettings = images.welcomeStrip ?? {};
const menuAnimation = images.projectMenuAnimation ?? {};
const welcomeText = welcomeSettings.text ?? 'Welcome to my portfolio, pick a project to proceed. Or just scroll.';
const welcomeStrip = workSection.querySelector('.work-welcome');
welcomeStrip.setAttribute('aria-label', welcomeText);
welcomeStrip.querySelectorAll('span').forEach(span => { span.textContent = `${welcomeText}\u00a0\u00a0\u00a0`; });
const menuValue = (value, fallback, minimum = 0) => Number.isFinite(Number(value)) ? Math.max(minimum, Number(value)) : fallback;
const menuVariables = {
  '--menu-bottom': `${Math.min(50,menuValue(menuAnimation.bottomOffset,4))}%`,
  '--welcome-size': `${menuValue(welcomeSettings.fontSize,19,1)}px`,
  '--welcome-top': `${menuValue(welcomeSettings.topOffset,82)}px`,
  '--welcome-loop': `${menuValue(welcomeSettings.loopDuration,32,.1)}s`,
  '--welcome-duration': `${menuValue(welcomeSettings.entranceDuration,2.2,.01)}s`,
  '--welcome-delay': `${menuValue(welcomeSettings.entranceDelay,3.4)}s`,
  '--menu-line-duration': `${menuValue(menuAnimation.lineDuration,3,.01)}s`,
  '--menu-card-duration': `${menuValue(menuAnimation.cardDuration,1.7,.01)}s`,
  '--menu-button-duration': `${menuValue(menuAnimation.buttonDuration,1.4,.01)}s`,
  '--menu-button-delay': `${menuValue(menuAnimation.buttonDelay,2)}s`
};
Object.entries(menuVariables).forEach(([key,value]) => workSection.style.setProperty(key,value));
workSection.querySelectorAll('.project-card').forEach((card,index) => {
  card.style.setProperty('--card-delay', `${menuValue(menuAnimation.firstCardDelay,.15) + index * menuValue(menuAnimation.cardStagger,.5)}s`);
});
const mapScenes = [...document.querySelectorAll('.map-scroll')];
const manifestoTracks = [...document.querySelectorAll('.manifesto-track')];
function setDrawingFocus(track,active) {
  if (track.dataset.active === active) return;
  track.querySelector('.manifesto-panel').style.pointerEvents = active === '-1' ? 'auto' : 'none';
  track.dataset.active = active;
  track.querySelectorAll('[data-inspect]').forEach((item,i)=>{
    const enabled = active === 'all' || i === Number(active);
    item.tabIndex = enabled ? 0 : -1;
    item.style.pointerEvents = enabled ? 'auto' : 'none';
  });
}
function updateManifesto(track) {
  const bounds = track.getBoundingClientRect();
  const travel = bounds.height - track.firstElementChild.offsetHeight;
  if (reducedMotion.matches || innerHeight <= 440 || travel <= 0) { setDrawingFocus(track,'all'); return false; }
  if (bounds.bottom < 0 || bounds.top > innerHeight) return false;
  const screens = clamp(-bounds.top / travel) * travel / track.firstElementChild.offsetHeight;
  const progress = clamp(screens / 3.5);
  const fadeIn = ease((progress - .18) / .2);
  const fadeOut = ease((progress - .78) / .19);
  const text = ease((progress - .36) / .1) * (1 - ease((progress - .71) / .1));
  track.style.setProperty('--map-alpha', 1 - fadeIn);
  track.style.setProperty('--panel-alpha', fadeIn * (1 - fadeOut));
  track.style.setProperty('--copy-alpha', text);
  // The program finishes fading in at 3.9 and holds until 4.9.
  const drawingsStart = track.classList.contains('has-program') ? 4.9 : 3.4;
  const axo = ease((screens - drawingsStart) / .5);
  const sections = ease((screens - drawingsStart - 1.4) / .7);
  const plans = ease((screens - drawingsStart - 3.05) / .65);
  track.style.setProperty('--program-alpha', ease((screens - 3.4) / .5) * (1 - axo));
  track.style.setProperty('--axo-alpha', axo * (1 - sections));
  track.style.setProperty('--sections-alpha', sections * (1 - plans));
  const white = track.nextElementSibling?.classList.contains('exploded-track')
    ? ease((screens - 8.45) / 1.7) : 0;
  track.style.setProperty('--plans-alpha', plans * (1 - white));
  setDrawingFocus(track,String(white > .5 ? -1 : plans > .5 ? 4 : sections > .5 ? 3 : axo > .5 ? 2 : screens > 3.65 ? 1 : fadeIn < .5 ? 0 : -1));
  return progress > 0 && progress < .98;
}
const brochures = [...document.querySelectorAll('.brochure-track')].map(track => ({
  track,
  stage: track.querySelector('.brochure-stage'),
  paper: track.querySelector('.brochure-paper')
}));

function updateBrochure({ track, stage, paper }) {
  if (reducedMotion.matches) return;
  const bounds = track.getBoundingClientRect();
  if (bounds.top > innerHeight || bounds.bottom < 0) return;
  const progress = -bounds.top / Math.max(1, bounds.height - stage.offsetHeight);
  // Hold each face still for the first and last quarter of the scroll.
  const turn = ease((progress - .25) * 2);
  paper.style.transform = `rotateY(${-180 * turn}deg)`;
  paper.style.setProperty('--fold-shade', String(.23 * Math.sin(Math.PI * turn)));
}
const drawingSequences = [...document.querySelectorAll('.section-perspective')].map(track => {
  const chapter = track.closest('.project-chapter');
  return {
    track,
    perspective: track.firstElementChild,
    sections: chapter.querySelector('.section-drawings'),
    axo: chapter.querySelector('.axo-sheet'),
    outline: chapter.querySelector('.axo-sheet > .drawing-outline'),
    gallery: chapter.querySelector('.chapter-gallery')
  };
});

function updateDrawingSequence({ track, perspective, sections, axo, outline, gallery }) {
  const height = innerHeight;
  const bounds = axo.getBoundingClientRect();
  if (bounds.top > height || track.getBoundingClientRect().bottom < -height) {
    if (gallery && bounds.top < 0) gallery.style.opacity = '1';
    return;
  }
  const center = bounds.top + bounds.height / 2;
  const sectionBottom = sections.getBoundingClientRect().bottom;
  const remaining = track.getBoundingClientRect().bottom;
  const still = reducedMotion.matches;
  sections.style.opacity = still ? 1 : ease((sectionBottom / height - .04) / .34);
  outline.style.opacity = still ? 1 : ease((center / height - .5) / .3);
  const reveal = still ? 1 : ease((height - remaining) / (height * .45));
  perspective.style.opacity = still ? 1 : 1 - reveal;
  if (gallery) gallery.style.opacity = reveal;
}
const nearby = new Set();
const watchScenes = new IntersectionObserver(entries=>{
  for (const entry of entries) {
    if (entry.isIntersecting) nearby.add(entry.target);
    else nearby.delete(entry.target);
  }
  requestProjectMotion();
},{rootMargin:'100% 0px'});
[...mapScenes,...projectSections,workSection].forEach(scene=>watchScenes.observe(scene));
const cards = [...workSection.querySelectorAll('.project-card')];
const footer = workSection.querySelector('.index-footer');
let lastReveal = -1;
let projectMotionFrame = null;
function updateProjectMotion() {
  if (nearby.has(projectSections[2])) parkScenes.forEach(update => update());
  if (nearby.has(projectSections[1])) brochures.forEach(updateBrochure);
  if (nearby.has(projectSections[1])) explodedViews.forEach(update => update());
  collageScenes.forEach(update => update());
  if (nearby.has(projectSections[0])) drawingSequences.forEach(updateDrawingSequence);
  const viewport = innerHeight;
  // Begin only once the projects section itself reaches the top of the viewport.
  const workBounds = workSection.getBoundingClientRect();
  if (workBounds.top <= 1 && workBounds.bottom > viewport * .5) workSection.classList.add('has-entered');
  workSection.classList.toggle('is-on-screen', workBounds.top < viewport && workBounds.bottom > 0);
  const menuProgress = reducedMotion.matches ? 1 : clamp(-workBounds.top / (viewport * menuValue(menuAnimation.scrollRevealDistance,.65,.01)));
  if (lastReveal !== menuProgress) {
    lastReveal = menuProgress;
    const menuLength = Math.max(
      menuValue(menuAnimation.lineDuration,3,.01),
      menuValue(menuAnimation.firstCardDelay,.15) + (cards.length - 1) * menuValue(menuAnimation.cardStagger,.5) + menuValue(menuAnimation.cardDuration,1.7,.01),
      menuValue(menuAnimation.buttonDelay,2) + menuValue(menuAnimation.buttonDuration,1.4,.01)
    );
    const menuTime = menuProgress * menuLength;
    const reveal = (delay,duration) => reducedMotion.matches ? 1 : ease((menuTime-delay)/duration);
    workSection.style.setProperty('--line-draw', reveal(0,menuValue(menuAnimation.lineDuration,3,.01)));
    cards.forEach((card,index) => {
      card.style.opacity = String(reveal(menuValue(menuAnimation.firstCardDelay,.15) + index * menuValue(menuAnimation.cardStagger,.5),menuValue(menuAnimation.cardDuration,1.7,.01)));
    });
    footer.style.opacity = String(reveal(menuValue(menuAnimation.buttonDelay,2),menuValue(menuAnimation.buttonDuration,1.4,.01)));
  }
  let immersive = false;
  for (const track of manifestoTracks) {
    if (updateManifesto(track)) immersive = true;
  }
  mapScenes.forEach(scene => {
    if (!nearby.has(scene)) return;
    const frame = scene.querySelector('.map-frame');
    const distance = scene.offsetHeight - frame.offsetHeight;
    const inset = parseFloat(getComputedStyle(frame).top) || 0;
    const bounds = scene.getBoundingClientRect();
    const progress = clamp((inset - bounds.top) / Math.max(1, distance));
    // Exponential zoom keeps the approach readable before diving into the silhouette.
    const zoom = reducedMotion.matches ? 1 : Math.exp(Math.log(Number(scene.dataset.zoom)) * ease(progress / .56));
    scene.style.setProperty('--map-zoom', zoom);
    // The silhouette already fills the viewport before handing off to solid black.
    const blackIn = progress >= .58 ? 1 : 0;
    const whiteOut = ease((progress - .84) / .16);
    scene.style.setProperty('--map-inset', `${10 * (1 - ease(progress / .25))}%`);
    scene.style.setProperty('--map-image-opacity', 1 - blackIn);
    scene.style.setProperty('--map-black-opacity', blackIn * (1 - whiteOut));
    scene.style.setProperty('--map-text-opacity', ease((progress - .6) / .1) * (1 - ease((progress - .8) / .1)));
    immersive ||= !reducedMotion.matches && bounds.top <= 60 && bounds.bottom > 0;
  });
  document.body.classList.toggle('map-immersive', immersive);
  document.querySelector('.project-rail').inert = immersive;
  projectMotionFrame = null;
}
function requestProjectMotion() {
  if (projectMotionFrame === null) projectMotionFrame = requestAnimationFrame(updateProjectMotion);
}
window.addEventListener('scroll', requestProjectMotion, { passive:true });
function syncViewport() {
  root.style.setProperty('--viewport-width', document.documentElement.clientWidth + 'px');
  lastReveal = -1;
  requestProjectMotion();
}
window.addEventListener('resize', syncViewport);
reducedMotion.addEventListener('change', syncViewport);
syncViewport();
window.addEventListener('load', requestProjectMotion);
reducedMotion.addEventListener('change', requestProjectMotion);
updateProjectMotion();

const quickNav = document.querySelector('.quick-nav');
const navToggle = quickNav.querySelector('.nav-toggle');
const navigation = quickNav.querySelector('nav');
function setNavigation(open, returnFocus = false) {
  quickNav.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close page navigation' : 'Open page navigation');
  navigation.inert = !open;
  if (returnFocus) navToggle.focus({ preventScroll:true });
}
navToggle.addEventListener('click', () => setNavigation(!quickNav.classList.contains('is-open')));
quickNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setNavigation(false, true));
});
document.addEventListener('pointerdown', event => {
  if (!quickNav.contains(event.target)) setNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && quickNav.classList.contains('is-open')) setNavigation(false, true);
});





// Meet the designer: selectable topics and user-configured downloads.
const topicButtons = document.querySelector('.designer-topics');
const topicReveal = document.querySelector('.designer-reveal');
const topics = images.designerTopics || [];
function selectDesignerTopic(index) {
  [...topicButtons.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  topicReveal.querySelector('h3').textContent = topics[index].title;
  topicReveal.querySelector('p').textContent = topics[index].text;
}
topics.forEach((topic, index) => {
  const button = make('button', 'designer-topic', topic.label);
  button.type = 'button'; button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => selectDesignerTopic(index));
  topicButtons.append(button);
});
if (topics.length) selectDesignerTopic(0);
for (const [key, label] of [['portfolio', 'View portfolio'], ['cv', 'View CV']]) {
  const path = images.downloads?.[key]?.trim();
  if (!path) continue;
  const item = make('div', 'designer-download');
  const view = make('a', 'pdf-view', label);
  view.href = path; view.target = '_blank'; view.rel = 'noopener';
  const download = make('a', 'pdf-download', 'Download ↓');
  download.href = path; download.setAttribute('download', '');
  download.setAttribute('aria-label', `Download ${key === 'cv' ? 'CV' : 'portfolio'}`);
  item.append(view, download);
  document.querySelector('.download-links').append(item);
}
