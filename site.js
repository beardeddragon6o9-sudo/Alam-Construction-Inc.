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
const panel = document.querySelector('.build-panel');
const controls = panel.querySelector('.build-controls');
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
  fullYard.append(scene, panel);
  fullYard.showModal();
});
fullYard.addEventListener('close', () => {
  yardInner.before(scene);
  yardInner.append(panel);
  expandYard.focus({ preventScroll: true });
});
controls.hidden = false;
updateBuild();

const guide = document.querySelector('#guide');
const officeLink = guide.querySelector('.guide-next');
const contactEmail = document.querySelector('#contact-email');
const contactPhone = document.querySelector('#contact-phone');
const email = contactEmail.querySelector('span').textContent;
const phone = contactPhone.querySelector('span').textContent;
const [areaCode, exchange, subscriber] = phone.split('-');
const phonePattern = String.raw`(?:\+?1[ .-]?)?\(?${areaCode}\)?[ .-]?${exchange}[ .-]?${subscriber}\b`;
const contactPattern = new RegExp('(' + email.replaceAll('.', '\\.') + '|' + phonePattern + ')', 'gi');
const answer = guide.querySelector('.guide-answer');
const transcript = guide.querySelector('.guide-body');
const intro = guide.querySelector('#guide-intro');
const greeting = intro.textContent;
const builderFace = document.querySelector('.guide-toggle .builder-face');
const welcomeFace = guide.querySelector('.guide-welcome .builder-face');
const signAsk = document.querySelector('.sign-ask');
const topics = Array.from(guide.querySelectorAll('[data-topic]'));
const responses = {
  services: `Shirzad usually works on renovations, decks, concrete and small restorations. Have something else in mind? Give him a call at ${phone} or send the details to ${email}.`,
  area: 'Alam is based in Kelowna and works throughout the Okanagan Valley and nearby communities.',
  photos: `Yes! Email your photos to Shirzad Alamyar at ${email}. Attach them in your email app and add a few words about what you’d like to change.`,
  quote: `Call Shirzad at ${phone} or email ${email} for a quote. Tell him about the work, your neighbourhood and your timing. Attach photos or measurements if you have them.`
};

// Only the builder beside the new message should move.
function speak(face) {
  if (reducedMotion.matches) return;
  const previous = face.getAnimations().find(animation => animation.animationName === 'speak');
  if (previous) previous.currentTime = 0;
  else face.classList.add('is-speaking');
}

document.addEventListener('animationend', event => {
  if (event.animationName === 'speak') event.target.classList.remove('is-speaking');
});

document.querySelectorAll('[data-open-guide]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => openGuide(undefined, button === signAsk));
});

topics.forEach((button) => {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    addLine(button.textContent, 'question');
    addLine(responses[topic]);
    rememberExchange(historyTurns, button.textContent, responses[topic]);
  });
});

officeLink.addEventListener('click', () => guide.close());

const form = guide.querySelector('.guide-form');
const field = form.querySelector('input');
const send = form.querySelector('button');
let historyTurns = [];
let guidePhoto;
const guideProject = guide.querySelector('.guide-project');

// Keep enquiries in the visitor’s email or phone app, separate from the AI conversation.
const contactActions = guide.querySelector('.contact-actions');
for (const contact of [contactEmail, contactPhone]) {
  const link = contact.cloneNode(true);
  link.removeAttribute('id');
  link.className = 'button';
  contactActions.prepend(link);
}
document.querySelector('.gate-contact').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  guide.classList.add('contact-mode');
  guide.showModal();
  speak(welcomeFace);
  transcript.scrollTop = 0;
});
contactActions.querySelector('button').addEventListener('click', () => {
  guide.classList.remove('contact-mode');
  openGuide();
  field.focus();
});

// Expand the builder's invitation in place when the screen has room beside him.
function positionAtSign() {
  const anchor = signAsk.getBoundingClientRect();
  const fits = anchor.left > sign.getBoundingClientRect().right &&
    anchor.left + guide.offsetWidth + 16 < window.innerWidth &&
    anchor.top >= 16 && anchor.top + 380 < window.innerHeight;
  guide.classList.toggle('at-sign', fits);
  if (fits) {
    guide.style.setProperty('--guide-left', anchor.left + 'px');
    guide.style.setProperty('--guide-top', anchor.top + 'px');
  }
}

function openGuide(photo, fromSign = false) {
  if (guidePhoto !== photo) {
    guidePhoto = photo;
    historyTurns = [];
    answer.replaceChildren();
    guideProject.hidden = !photo;
    guideProject.textContent = photo?.title || '';
    intro.textContent = photo ? description.textContent : greeting;
    field.value = '';
  }
  if (!guide.open) guide.showModal();
  if (fromSign) {
    positionAtSign();
    window.addEventListener('resize', positionAtSign);
  }
  if (answer.childElementCount) showLatest();
  else {
    transcript.scrollTop = 0;
    speak(welcomeFace);
  }
}

guide.addEventListener('close', () => {
  window.removeEventListener('resize', positionAtSign);
  guide.querySelectorAll('.is-speaking').forEach(face => face.classList.remove('is-speaking'));
  guide.classList.remove('at-sign', 'contact-mode');
});

guide.addEventListener('click', event => {
  if (event.target !== guide) return;
  const box = guide.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) guide.close();
});

function showLatest() {
  transcript.scrollTop = transcript.scrollHeight;
}

function rememberExchange(thread, question, reply) {
  thread.push(question, reply.slice(0, 600));
  if (thread.length > 4) thread.splice(0, 2);
}

// Only link published contact details, never arbitrary destinations from the model.
function writeReply(line, text) {
  const parts = text.split(contactPattern);
  line.replaceChildren(...parts.map((part, index) => {
    if (index % 2 === 0) return part;
    const link = document.createElement('a');
    const isEmail = part.includes('@');
    link.href = isEmail ? contactEmail.href : contactPhone.href;
    link.textContent = isEmail ? email : phone;
    return link;
  }));
}

function addLine(text, type = 'reply') {
  guide.querySelector('.is-speaking')?.classList.remove('is-speaking');
  const row = document.createElement('div');
  row.className = type;
  const line = document.createElement('p');
  if (type === 'reply') {
    row.append(builderFace.cloneNode(true));
    line.className = 'speech';
    writeReply(line, text);
  } else {
    line.textContent = text;
  }
  row.append(line);
  answer.append(row);
  if (type === 'reply' && text) speak(row.querySelector('.builder-face'));
  showLatest();
  return line;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const question = field.value.trim();
  if (!question || send.disabled) return;
  field.value = '';
  send.disabled = true;
  topics.forEach(button => { button.disabled = true; });
  addLine(question, 'question');
  const pending = addLine('');
  pending.classList.add('typing');
  pending.setAttribute('aria-label', 'Writing a reply');
  for (let i = 0; i < 3; i++) pending.append(document.createElement('span'));
  field.focus({ preventScroll: true });
  const thread = historyTurns;
  try {
    const result = await fetch('/api/guide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [...thread, question], photo: guidePhoto?.id }),
      signal: AbortSignal.timeout(22000)
    });
    if (result.status === 429) {
      writeReply(pending, `Please wait a minute before asking another question. You can also reach Shirzad at ${phone} or ${email}.`);
      return;
    }
    if (!result.ok) throw new Error();
    const { reply } = await result.json();
    if (!reply) throw new Error();
    writeReply(pending, reply);
    rememberExchange(thread, question, reply);
  } catch {
    writeReply(pending, `I couldn’t connect just now. Call Shirzad at ${phone} or email your job details to ${email}.`);
  } finally {
    pending.classList.remove('typing');
    pending.removeAttribute('aria-label');
    send.disabled = false;
    topics.forEach(button => { button.disabled = false; });
    if (thread === historyTurns && guide.open && !guide.classList.contains('contact-mode')) {
      speak(pending.parentElement.querySelector('.builder-face'));
      showLatest();
    }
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
const galleryFace = work.querySelector('.job-guide .builder-face');
const askJob = work.querySelector('.ask-job');
let projectIndex = 0;
let viewIndex = 0;
let currentPhoto;
let galleryFaceVisible = false;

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
  description.textContent = currentPhoto.note;
  if (galleryFaceVisible) speak(galleryFace);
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
// Only float a second invitation when the builder and the gallery are out of view.
const guideToggle = document.querySelector('.guide-toggle');
const visibleGuides = new Set();
const guideObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleGuides.add(entry.target);
    else visibleGuides.delete(entry.target);
  }
  guideToggle.hidden = visibleGuides.size > 0;
}, { rootMargin: '0px 0px -80px 0px' });
guideObserver.observe(work);
guideObserver.observe(sign);
const captionObserver = new IntersectionObserver(([entry]) => {
  galleryFaceVisible = entry.intersectionRatio >= .6;
  if (galleryFaceVisible) speak(galleryFace);
}, { threshold: .6 });
captionObserver.observe(galleryFace);
nav.hidden = zoom.hidden = askJob.hidden = false;
selectProject(0);
