/** Responsive navigation and a sticky header that follows scroll direction. */
function initHeader() {
  const nav = document.getElementById('navigation-top-menu');
  if (!nav) return;
  const header = nav.closest('.site-header');
  const burger = nav.querySelector('.navbar-burger');
  const menu = document.getElementById('main-menu');
  const searchToggle = nav.querySelector('.header-search-toggle');
  const searchPanel = document.getElementById('header-search-panel');
  const navbarBreakpoint = parseFloat(getComputedStyle(document.documentElement)
    .getPropertyValue('--eisbulma-navbar-breakpoint')) || 1024;
  const mobile = window.matchMedia(`(max-width: ${navbarBreakpoint - 1}px)`);
  if (!header || !burger || !menu) return;

  function setMenu(open) {
    if (open) header.classList.remove('is-scroll-hidden');
    burger.classList.toggle('is-active', open);
    menu.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? burger.dataset.labelClose : burger.dataset.labelOpen);
    if (!open) menu.querySelectorAll('.focus').forEach(item => item.classList.remove('focus'));
  }

  function setSearch(open) {
    if (!searchToggle || !searchPanel) return;
    if (open) header.classList.remove('is-scroll-hidden');
    header.classList.toggle('is-search-open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) searchPanel.querySelector('input[type="search"]')?.focus();
    else searchPanel.querySelector('.dropdown')?.classList.remove('is-active');
  }

  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    setSearch(false);
    setMenu(open);
  });
  searchToggle?.addEventListener('click', () => {
    const open = searchToggle.getAttribute('aria-expanded') !== 'true';
    setMenu(false);
    setSearch(open);
  });
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (searchToggle?.getAttribute('aria-expanded') === 'true') {
      setSearch(false);
      searchToggle.focus();
    } else if (burger.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      burger.focus();
    }
    searchPanel?.querySelector('.dropdown')?.classList.remove('is-active');
  });
  menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    setMenu(false);
  });
  document.addEventListener('click', event => {
    if (header.contains(event.target)) return;
    setMenu(false);
    setSearch(false);
  });
  mobile.addEventListener('change', () => { setMenu(false); setSearch(false); });

  // Avoid clipping deeply nested dropdowns at the viewport edge.
  nav.querySelectorAll('.navbar-dropdown .has-dropdown').forEach(item => {
    const position = () => {
      if (mobile.matches) return;
      const dropdown = item.querySelector(':scope > .navbar-dropdown');
      if (!dropdown) return;
      dropdown.style.left = '100%';
      dropdown.style.right = 'auto';
      if (dropdown.getBoundingClientRect().right > window.innerWidth) {
        dropdown.style.left = 'auto';
        dropdown.style.right = '100%';
      }
    };
    item.addEventListener('mouseenter', position);
    item.addEventListener('focusin', position);
  });

  const hideAfter = 250;
  const directionThreshold = 10;
  let previousScroll = window.scrollY;
  let directionStart = previousScroll;
  let previousDirection = 0;
  let scrollPending = false;

  const updateHeader = () => {
    scrollPending = false;
    // Clamp elastic overscroll so bouncing at either end cannot reverse the header.
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const scroll = Math.max(0, Math.min(window.scrollY, maxScroll));
    const direction = Math.sign(scroll - previousScroll);
    const interacting = burger.getAttribute('aria-expanded') === 'true'
      || searchToggle?.getAttribute('aria-expanded') === 'true'
      || (header.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))
      || searchPanel?.contains(document.activeElement);

    if (scroll > 80) header.classList.add('is-compact');
    else if (scroll < 20) header.classList.remove('is-compact');

    if (scroll <= hideAfter || interacting) {
      header.classList.remove('is-scroll-hidden');
      directionStart = scroll;
      previousDirection = 0;
    } else if (direction) {
      if (direction !== previousDirection) directionStart = previousScroll;
      if (Math.abs(scroll - directionStart) >= directionThreshold) {
        header.classList.toggle('is-scroll-hidden', direction > 0);
      }
      previousDirection = direction;
    }
    previousScroll = scroll;
  };
  const scheduleUpdate = () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(updateHeader);
  };

  header.addEventListener('focusin', () => header.classList.remove('is-scroll-hidden'));
  updateHeader();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHeader);
else initHeader();
