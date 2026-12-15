const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const themeIcon = themeButton.querySelector('span');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'my-portfolio-theme';
const state = {
  theme: readTheme(),
  projects: { status: 'loading', repos: [], language: null },
  formErrors: {},
};

function readTheme() {
  try {
    const saved = localStorage.getItem(themeKey);
    return ['light', 'dark'].includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

function renderTheme() {
  const theme = state.theme ?? (systemTheme.matches ? 'dark' : 'light');
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
  themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
}

themeButton.addEventListener('click', () => {
  state.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(themeKey, state.theme);
  } catch {
    // 저장이 차단되어도 현재 페이지에서는 테마를 바꿀 수 있습니다.
  }
  renderTheme();
});

systemTheme.addEventListener('change', renderTheme);
renderTheme();

const header = document.querySelector('.header');
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const desktopNav = window.matchMedia('(min-width: 768px)');
const backToTop = document.querySelector('.back-to-top');

function renderMenu(isOpen) {
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
}

function closeMenu() {
  navLinks.classList.remove('active');
  renderMenu(false);
}

menuButton.addEventListener('click', () => {
  renderMenu(navLinks.classList.toggle('active'));
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinks.classList.contains('active')) {
    closeMenu();
    menuButton.focus();
  }
});

desktopNav.addEventListener('change', closeMenu);

function renderScrollControls() {
  header.classList.toggle('scrolled', window.scrollY >= 60);
  backToTop.hidden = window.scrollY < 300;
}

window.addEventListener('scroll', renderScrollControls, { passive: true });
backToTop.addEventListener('click', () => {
  document.querySelector('.brand').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
});
renderScrollControls();

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealThreshold = 0.2;
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ intersectionRatio, target }) => {
      if (intersectionRatio >= revealThreshold) {
        target.classList.add('reveal-visible');
        observer.unobserve(target);
      }
    });
  }, { threshold: revealThreshold });

  document.querySelectorAll('[data-reveal]').forEach((section) => {
    section.classList.add('reveal-pending');
    revealObserver.observe(section);
  });
}

const githubUser = 'KoHyeSook-56';
const githubApi = `https://api.github.com/users/${githubUser}/repos?sort=updated&direction=desc&per_page=12`;
const projectList = document.querySelector('#project-list');
const projectMessage = document.querySelector('#project-message');
const retryButton = document.querySelector('#retry-projects');
const filterBar = document.querySelector('.project-filters');
const languageFilters = document.querySelector('#language-filters');
const allLanguages = languageFilters.querySelector('button');
const projectCount = document.querySelector('#project-count');
const unknownLanguage = '언어 미지정';

const htmlEntities = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

function projectCard(repo) {
  const { name, description, language, stargazers_count: stars } = repo;
  const repoUrl = `https://github.com/${githubUser}/${encodeURIComponent(name)}`;

  return `
    <article class="project-card">
      <h3><a href="${escapeHtml(repoUrl)}">${escapeHtml(name)} <span aria-hidden="true">↗</span></a></h3>
      <p>${escapeHtml(description || '저장소 설명이 없습니다.')}</p>
      <div class="project-meta">
        <span>${escapeHtml(language || unknownLanguage)}</span>
        <span>별 ${escapeHtml(stars ?? 0)}개</span>
      </div>
    </article>`;
}

function populateLanguageFilters(repos) {
  const languages = [...new Set(repos.map(({ language }) => language ?? ''))];
  languages.sort((first, second) => {
    return (first || unknownLanguage).localeCompare(second || unknownLanguage, 'ko');
  });
  const buttons = languages.map((language) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary';
    button.dataset.language = language;
    button.textContent = language || unknownLanguage;
    return button;
  });
  languageFilters.replaceChildren(allLanguages, ...buttons);
}

function renderProjects() {
  const { status, repos, language } = state.projects;
  const visibleRepos = language === null
    ? repos
    : repos.filter((repo) => (repo.language ?? '') === language);
  const messages = {
    loading: '프로젝트를 불러오는 중…',
    success: '',
    error: '프로젝트를 불러올 수 없습니다.',
    empty: '표시할 프로젝트가 없습니다.',
  };
  projectMessage.textContent = messages[status];
  retryButton.hidden = status !== 'error';
  projectList.setAttribute('aria-busy', String(status === 'loading'));
  filterBar.hidden = status !== 'success';
  languageFilters.querySelectorAll('button').forEach((button) => {
    const selected = (button.dataset.language ?? null) === language;
    button.setAttribute('aria-pressed', String(selected));
  });
  projectCount.textContent = status === 'success' ? `${visibleRepos.length}개 표시` : '';
  projectList.innerHTML = visibleRepos.map(projectCard).join('');
}

async function loadProjects() {
  state.projects = { status: 'loading', repos: [], language: null };
  renderProjects();

  try {
    const response = await fetch(githubApi, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) {
      throw new Error(`GitHub API 응답: ${response.status}`);
    }
    const repos = await response.json();
    if (!Array.isArray(repos)) {
      throw new Error('저장소 목록 형식이 올바르지 않습니다.');
    }
    state.projects = { status: repos.length ? 'success' : 'empty', repos, language: null };
  } catch {
    state.projects = { status: 'error', repos: [], language: null };
  }

  populateLanguageFilters(state.projects.repos);
  renderProjects();
}

languageFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button && state.projects.status === 'success') {
    state.projects.language = button.dataset.language ?? null;
    renderProjects();
  }
});

retryButton.addEventListener('click', () => {
  projectMessage.setAttribute('tabindex', '-1');
  projectMessage.focus({ preventScroll: true });
  loadProjects();
});
loadProjects();

const form = document.querySelector('#contact-form');
const fields = Array.from(form.querySelectorAll('input, textarea'));
const formResult = form.querySelector('#form-result');
const formSubmit = form.querySelector('[type="submit"]');
const requiredMessages = {
  name: '이름을 입력해 주세요.',
  email: '이메일을 입력해 주세요.',
  message: '메시지를 입력해 주세요.',
};

function fieldError(field) {
  if (!field.value.trim()) {
    return requiredMessages[field.name];
  }
  if (field.type === 'email' && field.validity.typeMismatch) {
    return '이메일 주소를 올바른 형식으로 입력해 주세요.';
  }
  return '';
}

function renderField(field) {
  const error = form.querySelector(`#${field.id}-error`);
  const message = state.formErrors[field.name] || '';
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
}

form.addEventListener('input', (event) => {
  const field = event.target;
  if (fields.includes(field)) {
    state.formErrors[field.name] = fieldError(field);
    renderField(field);
    formResult.textContent = '';
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formResult.textContent = '';

  fields.forEach((field) => {
    state.formErrors[field.name] = fieldError(field);
    renderField(field);
  });

  const firstInvalid = fields.find((field) => state.formErrors[field.name]);
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  form.reset();
  formResult.textContent = '문의 내용 확인을 완료했습니다.';
});

formSubmit.disabled = false;
