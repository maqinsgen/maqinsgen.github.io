(() => {
  const root = document.documentElement;
  const nav = document.querySelector('nav');
  const menu = document.querySelector('#menu-button');
  const languages = document.querySelector('.languages');
  const filters = document.querySelector('#filters');
  const articles = [...document.querySelectorAll('.results article')];
  const all = document.querySelector('#show-all');
  const count = document.querySelector('#result-count');
  const navLinks = [...nav.querySelectorAll('a')];
  const sections = navLinks.map(a => document.querySelector(a.hash));
  const zhTitle = document.title;
  const description = document.querySelector('meta[name=description]');
  const zhDescription = description.content;
  const url = new URL(location.href);
  let currentLink = nav.querySelector('[aria-current]');
  root.classList.add('js');
  languages.hidden = filters.hidden = menu.hidden = false;

  // Keep all entries readable when JavaScript is disabled.
  function matches(article, filter) {
    return filter === 'all' || (filter === 'selected' ? article.hasAttribute('data-selected') : article.dataset.type === filter);
  }

  function reportCount() {
    const n = articles.filter(a => !a.hidden).length;
    count.textContent = root.lang === 'en' ? n + ' results' : '共 ' + n + ' 项成果';
  }

  function selectFilter(filter) {
    for (const button of filters.children) {
      button.setAttribute('aria-pressed', button.dataset.filter === filter);
    }
    for (const article of articles) article.hidden = !matches(article, filter);
    all.hidden = filter !== 'selected';
    reportCount();
    trackSection();
  }

  for (const button of filters.children) {
    const filter = button.dataset.filter;
    if (filter !== 'selected') {
      const badge = document.createElement('span');
      badge.className = 'count';
      badge.textContent = articles.filter(a => matches(a, filter)).length;
      button.append(badge);
    }
    button.addEventListener('click', () => selectFilter(filter));
  }

  all.addEventListener('click', () => {
    selectFilter('all');
    filters.querySelector('[data-filter="all"]').focus({ preventScroll: true });
    document.querySelector('#research').scrollIntoView();
  });

  function applyLanguage(lang) {
    const english = lang === 'en';
    root.lang = english ? 'en' : 'zh-CN';
    document.title = english ? 'Qingsen Ma · 马庆森 | The Chinese University of Hong Kong' : zhTitle;
    description.content = english
      ? 'Qingsen Ma, MPhil student in Computer Science and Engineering at CUHK. Research in long-context retrieval, continual fine-tuning, LLM interpretability, safety alignment and 3D Gaussian splatting.'
      : zhDescription;
    for (const button of languages.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.lang === lang);
    }
    reportCount();
    trackSection();
  }

  let preference;
  try { preference = localStorage.getItem('language'); } catch { /* Storage is optional. */ }
  applyLanguage(url.searchParams.get('lang') || preference || 'zh');
  languages.addEventListener('click', event => {
    const lang = event.target.dataset.lang;
    if (!lang) return;
    applyLanguage(lang);
    try { localStorage.setItem('language', lang); } catch { /* Private browsing. */ }
    if (location.protocol.startsWith('http')) {
      const next = new URL(location.href);
      next.searchParams.set('lang', lang);
      history.replaceState(null, '', next);
    }
  });

  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  menu.addEventListener('click', event => {
    const opening = !nav.classList.contains('open');
    toggleMenu(opening);
    if (opening && event.detail === 0) navLinks[0].focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('header')) toggleMenu(false);
  });

  function trackSection() {
    const bottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 120) current = i;
    });
    if (bottom) current = location.hash === '#awards' ? sections.indexOf(document.querySelector('#awards')) : sections.length - 1;
    if (currentLink === navLinks[current]) return;
    currentLink.removeAttribute('aria-current');
    currentLink = navLinks[current];
    currentLink.setAttribute('aria-current', 'location');
  }

  // Preserve links to the original project and skills sections.
  function followHash() {
    if (location.hash === '#projects' || location.hash === '#skills') {
      document.querySelector(location.hash).open = true;
    }
    trackSection();
  }

  selectFilter('selected');
  followHash();
  window.addEventListener('hashchange', followHash);
  window.addEventListener('scroll', trackSection, { passive: true });
  window.addEventListener('resize', () => { toggleMenu(false); trackSection(); });
})();
