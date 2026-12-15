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
  button.addEventListener('click', () => guide.showModal());
});

topics.forEach((button) => {
  button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    topics.forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
    answer.textContent = responses[topic];
    officeLink.hidden = topic !== 'quote';
  });
});

officeLink.addEventListener('click', () => guide.close());
