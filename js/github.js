/* =========================================================
   github.js
   역할: GitHub API에서 저장소 목록을 가져와 Projects 섹션을 렌더링
   패턴: API 호출 → 로딩/성공/에러/빈 상태 변경 → 화면 업데이트
========================================================= */

/* 본인의 GitHub 아이디로 바꾸세요. (지금은 테스트용 octocat) */
const GITHUB_USERNAME = 'octocat';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`;

const projectsContainer = document.querySelector('#projects-container');
const filterBar = document.querySelector('#filter-bar');

/* 상태 변수
   status: 'loading' | 'success' | 'error' | 'empty'
   repos: GitHub에서 받아온 전체 저장소 배열
   activeLanguage: 현재 선택된 필터 ('all' 이면 전체 표시) */
let repos = [];
let activeLanguage = 'all';

/* ---------------------------------------------------------
   1. 상태별 화면(state → UI) 렌더링 함수들
--------------------------------------------------------- */

function renderLoading() {
  projectsContainer.innerHTML = `
    <div class="state-box">
      <div class="spinner"></div>
      <p>로딩 중...</p>
    </div>
  `;
}

function renderError() {
  projectsContainer.innerHTML = `
    <div class="state-box">
      <p>프로젝트를 불러올 수 없습니다.</p>
      <button class="btn btn-primary retry-btn" id="retry-btn">다시 시도</button>
    </div>
  `;

  // 다시 만들어진 버튼이므로, 지금 다시 이벤트를 연결해줘야 한다
  document.querySelector('#retry-btn').addEventListener('click', loadRepos);
}

function renderEmpty() {
  projectsContainer.innerHTML = `
    <div class="state-box">
      <p>표시할 프로젝트가 없습니다.</p>
    </div>
  `;
}

// 저장소 배열을 받아 카드 목록 HTML을 만들고 그려주는 함수
function renderProjectList(list) {
  if (list.length === 0) {
    renderEmpty();
    return;
  }

  // map + 템플릿 리터럴: 데이터 배열 → HTML 문자열 배열 → 하나의 문자열
  const cardsHtml = list
    .map(({ name, description, html_url, stargazers_count, language }) => `
      <article class="project-card">
        <h3>${name}</h3>
        <p>${description ? description : '설명이 없는 프로젝트입니다.'}</p>
        <div class="project-meta">
          <span><i class="fa-regular fa-star"></i> ${stargazers_count}</span>
          <span>${language ? language : '-'}</span>
        </div>
        <a class="project-link" href="${html_url}" target="_blank" rel="noopener noreferrer">
          GitHub에서 보기 →
        </a>
      </article>
    `)
    .join('');

  projectsContainer.innerHTML = cardsHtml;
}

/* ---------------------------------------------------------
   2. 언어 필터 버튼 만들기 (보너스: array.filter 활용)
--------------------------------------------------------- */
function renderFilterBar(list) {
  // 저장소들의 language 값만 모아서, 중복 없이, null은 제외
  const languages = list
    .map((repo) => repo.language)
    .filter((lang) => lang !== null);

  const uniqueLanguages = [...new Set(languages)];

  if (uniqueLanguages.length === 0) {
    filterBar.innerHTML = '';
    return;
  }

  const allButton = `<button class="filter-btn active" data-lang="all">All</button>`;
  const langButtons = uniqueLanguages
    .map((lang) => `<button class="filter-btn" data-lang="${lang}">${lang}</button>`)
    .join('');

  filterBar.innerHTML = allButton + langButtons;

  // 각 필터 버튼에 클릭 이벤트 연결
  const filterButtons = filterBar.querySelectorAll('.filter-btn');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      // 상태 변경: 클릭된 버튼의 언어로 activeLanguage 갱신
      activeLanguage = button.dataset.lang;

      // 버튼들 중 클릭된 것만 active 표시
      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      // 상태 변경 → 화면 업데이트 (필터링된 목록 다시 렌더링)
      const filtered =
        activeLanguage === 'all'
          ? repos
          : repos.filter((repo) => repo.language === activeLanguage);

      renderProjectList(filtered);
    });
  });
}

/* ---------------------------------------------------------
   3. API 호출 (fetch + async/await + try/catch)
--------------------------------------------------------- */
async function loadRepos() {
  renderLoading(); // 1) 로딩 상태 표시

  try {
    const response = await fetch(GITHUB_API_URL);

    // GitHub API가 403(레이트 리밋) 등 에러를 응답하면 여기서 처리
    if (!response.ok) {
      throw new Error(`GitHub API 오류: ${response.status}`);
    }

    const data = await response.json();

    repos = data; // 상태 저장
    activeLanguage = 'all';

    renderFilterBar(repos);
    renderProjectList(repos); // 2) 성공/빈 상태 표시
  } catch (error) {
    console.error(error);
    filterBar.innerHTML = '';
    renderError(); // 3) 에러 상태 표시
  }
}

// 페이지가 로드되면 바로 GitHub 데이터를 불러온다
loadRepos();
