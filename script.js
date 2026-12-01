const toolbar = document.querySelector('#project-toolbar');
const majorProjects = document.querySelector('#major-projects');
const search = document.querySelector('#project-search');
const filters = [...toolbar.querySelectorAll('[data-filter]')];
const groups = [...document.querySelectorAll('[data-project-group]')];
const projectStatus = document.querySelector('#project-status');
const empty = document.querySelector('#empty-projects');
let activeFilter = 'all';

function normalizeSearch(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
}

function updateProjects() {
  const query = normalizeSearch(search.value).split(' ').filter(Boolean);
  let total = 0;

  for (const group of groups) {
    const projects = [...group.querySelectorAll('[data-repository]')];
    const matchesGroup = activeFilter === 'all' || group.id === `${activeFilter}-projects`;
    let visible = 0;

    for (const project of projects) {
      const searchable = normalizeSearch(`${project.dataset.repository} ${project.textContent}`);
      const matches = matchesGroup && query.every(term => searchable.includes(term));
      project.hidden = !matches;
      if (matches) visible += 1;
    }

    group.hidden = visible === 0;
    group.querySelector('[data-group-count]').textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}`;
    total += visible;
  }

  if (query.length && activeFilter !== 'minor' && !majorProjects.querySelector('.project-entry:not([hidden]) details[open]')) {
    const firstMatch = majorProjects.querySelector('.project-entry:not([hidden]) details');
    if (firstMatch) firstMatch.open = true;
  }

  empty.hidden = total > 0;
  projectStatus.textContent = `${total} ${total === 1 ? 'project' : 'projects'} shown.`;
}

for (const button of filters) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter === button));
    }
    updateProjects();
  });
}

search.addEventListener('input', updateProjects);
updateProjects();
toolbar.hidden = false;

const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const footer = document.querySelector('.site-footer');
const navLinks = [...header.querySelectorAll('.site-nav a')];
const sections = [...document.querySelectorAll('main > section'), footer];
let scrollFrame;

function updateScrollState() {
  scrollFrame = undefined;
  const scrollingElement = document.scrollingElement;
  const scroll = Math.max(0, window.scrollY);
  const maxScroll = scrollingElement.scrollHeight - scrollingElement.clientHeight;
  const headerHeight = header.offsetHeight;
  const viewportMarker = Math.max(headerHeight + 18, window.innerHeight * .29);
  let active = hero;

  for (const section of sections) {
    if (section.getBoundingClientRect().top <= viewportMarker) active = section;
  }
  if (maxScroll > 0 && scroll >= maxScroll - 2) active = footer;

  header.style.setProperty('--progress', maxScroll > 0 ? Math.min(1, scroll / maxScroll) : 0);
  hero.style.setProperty('--hero-progress', Math.min(1, scroll / Math.max(1, hero.offsetHeight)));
  if (header.dataset.section === active.id) return;

  header.dataset.section = active.id;
  for (const link of navLinks) {
    if (link.hash === `#${active.id}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function scheduleScrollUpdate() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScrollState);
}

updateScrollState();
window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
window.addEventListener('hashchange', scheduleScrollUpdate);
new ResizeObserver(scheduleScrollUpdate).observe(document.body);

const copyButton = document.querySelector('#copy-email');
const copyStatus = document.querySelector('#copy-status');
const emailLink = document.querySelector('.email-link');

if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailLink.textContent.trim());
      copyStatus.textContent = 'Email copied.';
    } catch {
      copyStatus.textContent = 'Copy the address from the link.';
    }
  });
}
