// Keep section headings visible below the pinned header at any text size.
const header = document.querySelector('.site-header');
function updateHeaderOffset() {
  document.documentElement.style.setProperty('--header-offset', `${header.getBoundingClientRect().height + 16}px`);
}
updateHeaderOffset();
if ('ResizeObserver' in window) new ResizeObserver(updateHeaderOffset).observe(header);
window.addEventListener('resize', updateHeaderOffset);
const sectionLinks = [...document.querySelectorAll('.page-navigation .section-menu a')];
const localLinks = sectionLinks.filter(link => link.getAttribute('href').startsWith('#'));
sectionLinks.forEach(link => link.classList.toggle('is-current-page', localLinks.includes(link)));
function setActiveSection(active) {
  sectionLinks.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function markLocation() {
  setActiveSection(localLinks.find(link => link.hash === location.hash) || localLinks[0]);
}
function markVisibleSection() {
  const threshold = header.getBoundingClientRect().bottom + 80;
  let active = localLinks[0];
  localLinks.forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    if (section && section.getBoundingClientRect().top <= threshold) active = link;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    active = localLinks[localLinks.length - 1];
  }
  setActiveSection(active);
}
let scrollUpdatePending = false;
window.addEventListener('scroll', () => {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  requestAnimationFrame(() => {
    markVisibleSection();
    scrollUpdatePending = false;
  });
}, {passive: true});
window.addEventListener('hashchange', markLocation);
window.addEventListener('resize', markVisibleSection);
markLocation();
window.addEventListener('load', () => {
  updateHeaderOffset();
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({behavior: 'instant', block: 'start'});
});
document.querySelector('.back-top').addEventListener('click', event => {
  event.preventDefault();
  location.hash = 'top';
  window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  header.focus({preventScroll: true});
});

// Previews remain visible; this control gives a document more reading space.
document.querySelectorAll('.reader-expand').forEach(button => {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    button.closest('.pdf-reader').classList.toggle('is-expanded', expanded);
    button.textContent = expanded ? 'Shrink reader' : 'Expand reader';
    const title = button.closest('.pdf-reader').querySelector('iframe').title;
    button.setAttribute('aria-label', `${expanded ? 'Shrink' : 'Expand'} reader: ${title}`);
  });
});

// Each fullscreen control expands its associated video.
document.querySelectorAll('.video-fullscreen').forEach(button => {
  button.addEventListener('click', async () => {
    const video = document.getElementById(button.getAttribute('aria-controls'));
    const status = button.parentElement.querySelector('[role="status"]');
    try {
      if (video.requestFullscreen) await video.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else status.textContent = 'Use your browser’s video controls to expand the video.';
    } catch {
      status.textContent = 'Use the fullscreen control in the video player to expand the video.';
    }
  });
});

// Page menus support hover, click/tap, keyboard activation and Escape.
const pageDropdowns = [...document.querySelectorAll('.page-dropdown')];
function closePageMenu(group, restoreFocus = false) {
  const button = group.querySelector('button');
  button.setAttribute('aria-expanded', 'false');
  group.querySelector('.section-menu').hidden = true;
  if (restoreFocus) button.focus({preventScroll: true});
}
function openPageMenu(group) {
  pageDropdowns.forEach(other => { if (other !== group) closePageMenu(other); });
  group.querySelector('button').setAttribute('aria-expanded', 'true');
  group.querySelector('.section-menu').hidden = false;
}
pageDropdowns.forEach(group => {
  const button = group.querySelector('button');
  group.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') openPageMenu(group);
  });
  group.addEventListener('pointerleave', () => {
    if (!group.contains(document.activeElement)) closePageMenu(group);
  });
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-expanded') === 'true') closePageMenu(group);
    else openPageMenu(group);
  });
  button.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault(); openPageMenu(group); group.querySelector('a').focus();
    }
  });
  group.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closePageMenu(group, true); }
  });
  group.addEventListener('focusout', event => {
    if (!group.contains(event.relatedTarget)) closePageMenu(group);
  });
  group.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    closePageMenu(group);
    if (link.getAttribute('href').startsWith('#')) {
      const target = document.getElementById(link.hash.slice(1));
      if (target) {
        target.setAttribute('tabindex', '-1');
        requestAnimationFrame(() => target.focus({preventScroll: true}));
      }
    }
  }));
});
document.addEventListener('click', event => {
  pageDropdowns.forEach(group => { if (!group.contains(event.target)) closePageMenu(group); });
});
