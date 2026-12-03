import { categories, projects, showreel } from './projects.js';

const siteBase = new URL('.', import.meta.url);
const dialog = document.querySelector('#project-dialog');
const dialogMedia = document.querySelector('#dialog-media');
const dialogDetails = document.querySelector('#dialog-details');
const filters = document.querySelector('#project-filters');
const grid = document.querySelector('#project-grid');
const reelPlay = document.querySelector('#reel-play');
const inquiry = document.querySelector('#inquiry');
const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-toggle');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
let dialogTrigger;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function assetUrl(value, extension) {
  if (!value) return null;
  try {
    const url = new URL(value, siteBase);
    const local = url.origin === siteBase.origin && url.pathname.startsWith(siteBase.pathname);
    if ((!local && url.protocol !== 'https:') || url.username || url.password) return null;
    if (extension && !url.pathname.toLowerCase().endsWith(extension)) return null;
    return url.href;
  } catch {
    return null;
  }
}

function videoSource(video) {
  if (!video) return null;
  if (video.type === 'mp4') {
    const url = assetUrl(video.src, '.mp4');
    return url ? { url, native: true } : null;
  }
  if (video.type === 'youtube' && /^[\w-]{11}$/.test(video.id ?? '')) {
    return { url: 'https://www.youtube-nocookie.com/embed/' + video.id + '?playsinline=1' };
  }
  if (video.type === 'vimeo' && /^\d+$/.test(video.id ?? '')) {
    const url = new URL('https://player.vimeo.com/video/' + video.id);
    url.searchParams.set('dnt', '1');
    if (/^[a-f\d]+$/i.test(video.hash ?? '')) url.searchParams.set('h', video.hash);
    return { url: url.href };
  }
  return null;
}

function thumbnailFor(project) {
  const image = element('img');
  image.alt = project.thumbnailAlt || '';
  image.width = 832;
  image.height = 307;
  image.loading = 'lazy';
  image.decoding = 'async';
  const thumbnail = assetUrl(project.thumbnail);
  if (thumbnail) image.src = thumbnail;
  return image;
}

function createPlayer(project, source) {
  const shape = { '9:16': ' vertical', '1:1': ' square' }[project.aspectRatio] || '';
  const player = element('div', 'player' + shape);
  if (!source.native) {
    const frame = element('iframe');
    frame.title = project.title + ' video player';
    frame.loading = 'lazy';
    frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = source.url;
    player.append(frame);
    return player;
  }

  const video = element('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.setAttribute('aria-label', project.title);
  const poster = assetUrl(project.thumbnail);
  if (poster) video.poster = poster;
  for (const captions of project.video.captions ?? []) {
    const url = assetUrl(captions.src, '.vtt');
    if (!url) continue;
    const track = element('track');
    track.kind = 'captions';
    track.src = url;
    track.srclang = captions.language;
    track.label = captions.label;
    video.append(track);
  }
  video.addEventListener('error', () => {
    const message = element('p', 'media-error', 'This video is currently unavailable.');
    message.setAttribute('role', 'status');
    player.replaceWith(message);
  });
  video.src = source.url;
  player.append(video);
  return player;
}

function openProject(project, trigger) {
  dialogTrigger = trigger;
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-status').textContent = project.status || 'Showreel';
  document.querySelector('#dialog-description').textContent = project.description;

  const source = videoSource(project.video);
  const thumbnail = assetUrl(project.thumbnail);
  const media = source ? createPlayer(project, source) : thumbnail && thumbnailFor(project);
  dialogMedia.replaceChildren(...(media ? [media] : []));
  dialogMedia.hidden = !media;

  const rows = [
    ['Category', project.category],
    ['Duration', project.duration || (project.status && 'To be confirmed')],
    ['Creative objective', project.objective],
    ['Role', project.role],
    ['Tools used', project.tools?.join(', ') || (project.status && 'To be confirmed')],
    ['Planned format', project.status === 'Concept Project' && project.aspectRatio],
  ];
  dialogDetails.replaceChildren(...rows.filter(([, value]) => value).map(([label, value]) => {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    return row;
  }));
  dialogDetails.hidden = !dialogDetails.childElementCount;
  dialog.showModal();
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  dialogMedia.replaceChildren();
  dialogTrigger?.focus({ preventScroll: true });
});

function projectCard(project) {
  const card = element('article', 'project');
  const button = element('button', 'project-button');
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-label', 'View details for ' + project.title);
  const cover = element('div', 'project-cover');
  if (assetUrl(project.thumbnail)) cover.append(thumbnailFor(project));
  if (project.status) cover.append(element('span', 'project-status mono', project.status));
  const caption = element('div', 'project-caption');
  const title = element('h3', 'project-title', project.title);
  const category = element('p', 'project-category mono', [project.category, project.duration].filter(Boolean).join(' · '));
  const indicator = element('span', 'project-open', '+');
  indicator.setAttribute('aria-hidden', 'true');
  caption.append(title, category, indicator);
  button.addEventListener('click', () => openProject(project, button));
  card.append(cover, caption, button);
  return card;
}

const orderedProjects = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
const cards = orderedProjects.map(projectCard);
grid.append(...cards);

function selectFilter(selectedIndex) {
  const selected = categories[selectedIndex];
  [...filters.children].forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === selectedIndex));
  });
  let count = 0;
  cards.forEach((card, index) => {
    card.hidden = selectedIndex !== 0 && !orderedProjects[index].filters.includes(selected);
    if (!card.hidden) count += 1;
  });
  document.querySelector('#project-count').textContent = count + (count === 1 ? ' project' : ' projects') + ' in ' + selected;
  document.querySelector('#empty-projects').hidden = count !== 0;
}

categories.forEach((category, index) => {
  const button = element('button', 'filter', category);
  button.type = 'button';
  button.addEventListener('click', () => selectFilter(index));
  filters.append(button);
});
selectFilter(0);

const reelThumbnail = assetUrl(showreel.thumbnail);
if (reelThumbnail) document.querySelector('#reel-still').src = reelThumbnail;
document.querySelector('#reel-title').textContent = showreel.title;
document.querySelector('#reel-description').textContent = showreel.description;
if (videoSource(showreel.video)) {
  reelPlay.hidden = false;
  document.querySelector('#reel-state').hidden = true;
  const duration = document.querySelector('#reel-duration');
  duration.textContent = showreel.duration;
  duration.hidden = !showreel.duration;
  reelPlay.addEventListener('click', () => openProject(showreel, reelPlay));
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  if (menu.getAttribute('aria-expanded') === 'true') {
    document.querySelector(event.target.closest('a').hash).focus({ preventScroll: true });
    setMenu(false);
  }
});
document.querySelector('.topbar').addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menu.focus();
});
window.matchMedia('(max-width: 850px)').addEventListener('change', () => setMenu(false));
sections.forEach(section => section.setAttribute('tabindex', '-1'));

function updateNavigation() {
  const offset = document.querySelector('.topbar').getBoundingClientRect().height + 45;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= offset) current = index;
  });
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = sections.length - 1;
  }
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let pendingNavigation = false;
function scheduleNavigation() {
  if (pendingNavigation) return;
  pendingNavigation = true;
  requestAnimationFrame(() => {
    updateNavigation();
    pendingNavigation = false;
  });
}

window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('resize', scheduleNavigation, { passive: true });
window.addEventListener('pageshow', scheduleNavigation);
updateNavigation();

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

inquiry.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(inquiry);
  const lines = [
    ['Name', 'name'], ['Email', 'email'], ['Project type', 'type'],
    ['Budget', 'budget'], ['Timeline', 'timeline'], ['Project description', 'description'],
  ].map(([label, field]) => label + ': ' + fields.get(field).trim());
  const message = 'Hi Mehran, I’d like to discuss a project.\n\n' + lines.join('\n');
  if (event.submitter?.value === 'email') {
    const subject = encodeURIComponent('Portfolio project inquiry');
    location.href = 'mailto:kattikhelmk@gmail.com?subject=' + subject + '&body=' + encodeURIComponent(message);
  } else {
    const url = new URL('https://wa.me/923439033880');
    url.searchParams.set('text', message);
    window.open(url.href, '_blank', 'noopener');
  }
});

inquiry.hidden = false;
document.querySelector('#year').textContent = new Date().getFullYear();
document.documentElement.classList.add('js');
