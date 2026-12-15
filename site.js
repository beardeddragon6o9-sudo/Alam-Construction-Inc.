const sign = document.querySelector('#sign-assembly');
const replayButton = document.querySelector('.replay');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function playSignInstall() {
  if (reducedMotion.matches) return;
  sign.classList.remove('is-installing');
  // Flush the old animation so a replay always starts at the top of the rope.
  sign.getBoundingClientRect();
  sign.classList.add('is-installing');
}

function updateMotionControl() {
  replayButton.hidden = reducedMotion.matches;
  if (reducedMotion.matches) sign.classList.remove('is-installing');
}

replayButton.addEventListener('click', () => {
  // The replay button can be a screen below the sign on shorter phones.
  if (sign.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: 'instant' });
  playSignInstall();
});
reducedMotion.addEventListener('change', updateMotionControl);
updateMotionControl();
playSignInstall();

// Each stop adds one layer to the same view. Picking a stop holds that view.
const controls = document.querySelector('.build-controls');
const scene = document.querySelector('.backyard');
const yardInner = document.querySelector('.yard-inner');
const fullYard = document.querySelector('#full-yard');
const expandYard = controls.querySelector('.expand-yard');
const playBuild = controls.querySelector('.play-build');
const stops = [...controls.querySelectorAll('.stages button')];
const layers = [...document.querySelectorAll('.build-layer')];
let stage = 0;
let playing = !reducedMotion.matches;
let inView = true;
let advance;

function updateBuild() {
  window.clearTimeout(advance);
  const finished = stage === stops.length - 1;
  if (finished) playing = false;

  stops.forEach((stop, index) => {
    stop.setAttribute('aria-pressed', String(index === stage));
    stop.classList.toggle('done', index < stage);
  });
  layers.forEach((layer, index) => layer.classList.toggle('installed', index < stage));
  playBuild.dataset.action = playing ? 'pause' : finished ? 'restart' : 'play';
  playBuild.setAttribute('aria-label', playing ? 'Pause renovation' : finished ? 'Replay renovation' : 'Play renovation');

  if (playing && inView && !document.hidden && document.readyState === 'complete') {
    // Give the worker time to set the sign before starting the first addition.
    advance = window.setTimeout(() => {
      stage++;
      updateBuild();
    }, stage === 0 ? 2800 : 1850);
  }
}

playBuild.addEventListener('click', () => {
  if (stage === stops.length - 1) stage = 0;
  playing = !playing;
  updateBuild();
});
stops.forEach((stop, index) => stop.addEventListener('click', () => {
  stage = index;
  playing = false;
  updateBuild();
}));
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) playing = false;
  updateBuild();
});
document.addEventListener('visibilitychange', updateBuild);
window.addEventListener('load', updateBuild);
const yardObserver = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  updateBuild();
});
yardObserver.observe(scene);
expandYard.addEventListener('click', () => {
  fullYard.append(scene, controls);
  fullYard.showModal();
});
fullYard.addEventListener('close', () => {
  yardInner.before(scene);
  yardInner.append(controls);
  expandYard.focus({ preventScroll: true });
});
controls.hidden = false;
updateBuild();

const guide = document.querySelector('#guide');
const officeLink = guide.querySelector('.guide-next');
const answer = guide.querySelector('.guide-answer');
const topics = Array.from(guide.querySelectorAll('[data-topic]'));
const responses = {
  services: 'We take on small renovations and restoration jobs inside and out. We frame additions, build decks and fences, pour walkways and slabs, and handle custom woodwork, siding, flooring, tile, drywall and painting.',
  area: 'Alam is based in Kelowna and works across the Okanagan Valley and surrounding area.',
  quote: 'Have your location, a short description, and a rough timeline ready. Measurements or photos can help when you reach out.'
};

document.querySelectorAll('[data-open-guide]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => openGuide());
});

topics.forEach((button) => {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    topics.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
    addLine(button.textContent, 'question');
    addLine(responses[topic]);
    officeLink.hidden = topic !== 'quote';
  });
});

officeLink.addEventListener('click', () => guide.close());

const form = guide.querySelector('.guide-form');
const field = form.querySelector('input');
const send = form.querySelector('button');
let historyTurns = [];
let guidePhoto;
const guideProject = guide.querySelector('.guide-project');

function openGuide(photo) {
  if (guidePhoto !== photo) {
    guidePhoto = photo;
    historyTurns = [];
    answer.replaceChildren();
    officeLink.hidden = true;
    topics.forEach(button => button.setAttribute('aria-pressed', 'false'));
    guideProject.hidden = !photo;
    guideProject.textContent = photo?.title || '';
    guide.querySelector('#guide-intro').textContent = photo
      ? 'I’m Alam’s AI guide. What would you like to know about this project?'
      : 'I’m Alam’s AI guide. What are you working on?';
    if (photo) addLine(description.textContent);
  }
  guide.showModal();
}
function addLine(text, type = 'reply') {
  const line = document.createElement('p');
  line.className = type;
  line.textContent = text;
  answer.append(line);
  answer.scrollTop = answer.scrollHeight;
  if (guide.open) guide.scrollTop = guide.scrollHeight;
  return line;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const question = field.value.trim();
  if (!question || send.disabled) return;
  field.value = '';
  officeLink.hidden = true;
  send.disabled = true;
  topics.forEach(button => {
    button.disabled = true;
    button.setAttribute('aria-pressed', 'false');
  });
  addLine(question, 'question');
  const pending = addLine('Thinking…');
  const thread = historyTurns;
  try {
    const result = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [...thread, question], photo: guidePhoto?.id }),
      signal: AbortSignal.timeout(22000)
    });
    if (result.status === 429) {
      pending.textContent = 'Please wait a minute before asking another question.';
      return;
    }
    if (!result.ok) throw new Error();
    const { reply } = await result.json();
    if (!reply) throw new Error();
    pending.textContent = reply;
    thread.push(question, reply.slice(0, 600));
    if (thread.length > 4) thread.splice(0, 2);
  } catch {
    pending.textContent = 'Chat is unavailable right now. The quick answers above still work.';
  } finally {
    send.disabled = false;
    topics.forEach(button => { button.disabled = false; });
    answer.scrollTop = answer.scrollHeight;
    if (guide.open) guide.scrollTop = guide.scrollHeight;
  }
});

// Work log. Project arrows change jobs. The smaller arrows stay within one home.
const work = document.querySelector('#work');
const photoSlot = work.querySelector('.photo-slot');
const frame = work.querySelector('.job-photo');
const viewer = work.querySelector('.job-view');
const zoom = work.querySelector('.zoom-job');
const finishedPhoto = work.querySelector('.finished-photo');
const beforePhoto = work.querySelector('.before-photo');
const compare = work.querySelector('.compare');
const comparison = work.querySelector('.comparison');
const reveal = comparison.querySelector('input');
const nav = work.querySelector('.work-nav');
const photoNav = work.querySelector('.photos-nav');
const thumbs = work.querySelector('.work-thumbs');
const description = work.querySelector('.job-note-text');
const askJob = work.querySelector('.ask-job');
const captions = new Map();
let projectIndex = 0;
let viewIndex = 0;
let currentPhoto;
let explainTimer;

function setReveal(value) {
  reveal.value = value;
  reveal.setAttribute('aria-valuetext', value + '% before, ' + (100 - value) + '% after');
  comparison.style.setProperty('--reveal', value + '%');
}

function showComparison(open) {
  if (open) {
    beforePhoto.src = 'assets/projects/' + currentPhoto.id + '-before.webp';
    beforePhoto.alt = currentPhoto.before;
    setReveal(50);
  }
  comparison.hidden = !open;
  compare.setAttribute('aria-pressed', String(open));
  compare.querySelector('span').textContent = open ? 'Show finished' : 'Before & after';
  if (open) reveal.focus({ preventScroll: true });
}

compare.addEventListener('click', () => showComparison(comparison.hidden));
reveal.addEventListener('input', () => setReveal(reveal.valueAsNumber));
work.querySelector('.show-before').addEventListener('click', () => setReveal(100));
work.querySelector('.show-after').addEventListener('click', () => setReveal(0));

zoom.addEventListener('click', () => {
  viewer.append(frame);
  viewer.showModal();
});
viewer.addEventListener('close', () => {
  photoSlot.append(frame);
  zoom.focus({ preventScroll: true });
});

// Only the photo ID goes to the guide. Keep a local note for static previews and outages.
async function explainPhoto(photo) {
  try {
    const result = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ explain: true, photo: photo.id }),
      signal: AbortSignal.timeout(6500)
    });
    if (result.ok) return (await result.json()).reply || photo.note;
  } catch {
    // Fall back to the approved project details.
  }
  return photo.note;
}

function describePhoto(photo) {
  clearTimeout(explainTimer);
  description.textContent = captions.get(photo.id) || photo.note;
  // The deck's comparison has a fixed caption. No request on initial page load.
  if (photo.before || captions.has(photo.id) || location.protocol === 'file:') return;
  explainTimer = setTimeout(async () => {
    // Reserve this ID while the request is in flight, even if the visitor switches views.
    captions.set(photo.id, photo.note);
    const text = await explainPhoto(photo);
    captions.set(photo.id, text);
    if (currentPhoto === photo) description.textContent = text;
  }, 250);
}

function selectProject(index, view = 0) {
  projectIndex = (index + projects.length) % projects.length;
  const project = projects[projectIndex];
  viewIndex = (view + project.views.length) % project.views.length;
  currentPhoto = jobPhotos[project.views[viewIndex]];
  showComparison(false);
  compare.hidden = !currentPhoto.before;
  photoNav.hidden = project.views.length === 1;
  photoNav.querySelector('span').textContent = currentPhoto.label + ' · ' + (viewIndex + 1) + ' / ' + project.views.length;
  finishedPhoto.src = 'assets/projects/' + currentPhoto.id + '.webp';
  finishedPhoto.alt = currentPhoto.alt;
  work.querySelector('.job-trade').textContent = currentPhoto.trade;
  work.querySelector('.job-title').textContent = currentPhoto.title;
  work.querySelector('.work-count').textContent = [projectIndex + 1, projects.length].map(n => String(n).padStart(2, '0')).join(' / ');
  Array.from(thumbs.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === projectIndex)));
  describePhoto(currentPhoto);
}

projects.forEach((project, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.alt = '';
  img.src = 'assets/projects/' + project.views[0] + '-thumb.webp';
  const count = project.views.length;
  button.append(img, project.label + (count > 1 ? ' · ' + count : ''));
  button.addEventListener('click', () => {
    selectProject(index);
    if (photoSlot.getBoundingClientRect().top < 0) photoSlot.scrollIntoView({ block: 'start' });
  });
  thumbs.append(button);
});
nav.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => selectProject(projectIndex + (i ? 1 : -1))));
photoNav.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => selectProject(projectIndex, viewIndex + (i ? 1 : -1))));
viewer.addEventListener('keydown', event => {
  if (photoNav.hidden || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  selectProject(projectIndex, viewIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
askJob.addEventListener('click', () => openGuide(currentPhoto));
// This part of the page has its own guide. Keep the floating button off the photos.
const guideToggle = document.querySelector('.guide-toggle');
const workObserver = new IntersectionObserver(([entry]) => {
  guideToggle.hidden = entry.isIntersecting;
}, { rootMargin: '0px 0px -80px 0px' });
workObserver.observe(work);
nav.hidden = zoom.hidden = askJob.hidden = false;
selectProject(0);
