# 동료평가 답변 자료 (평가 문항 1~4 대응)

전달받은 평가 문항(항목 1~4)의 세부 체크리스트 순서 그대로, 실제 구현 코드를 근거로
바로 답변할 수 있도록 정리한 자료입니다. 평가 자리에서 이 문서를 보면서 설명하거나,
직접 시연하면 됩니다.

---

## 항목 1. 기능 동작 확인 (직접 시연)

이 항목은 "설명"보다 "그 자리에서 직접 보여주기"가 핵심입니다. 각 체크포인트별 시연 방법과 근거 코드입니다.

### ① 브라우저 창 크기 → 모바일 레이아웃 변경

- **시연 방법**: 브라우저 창 너비를 좁히거나, 개발자도구(F12) → 기기 툴바(Ctrl+Shift+M)로 전환
- **변화 지점**: 768px 미만에서는 가로 메뉴가 숨겨지고 햄버거 버튼만 보임. 768px 이상에서는 About 2단 레이아웃, Skills `stack-grid`가 2열로 바뀜
- **근거 코드**: [css/style.css](css/style.css) `/* 11. 반응형 (모바일 퍼스트: 768px 태블릿, 1024px 데스크톱) */` 섹션 — 미디어쿼리 없는 기본 스타일이 모바일, `@media (min-width: 768px)` / `@media (min-width: 1024px)`에서 점점 추가

### ② 테마 토글 → 다크/라이트 전환 + 새로고침 유지

- **시연 방법**: 헤더의 달/해 아이콘 버튼 클릭 → 색상이 바로 바뀜 → F5로 새로고침 → 바뀐 테마가 그대로 유지됨
- **근거 코드**: [js/main.js](js/main.js)
  - `applyTheme(theme)` — `body`에 `data-theme="dark"` 속성을 넣거나 빼고, 아이콘(`fa-sun`/`fa-moon`)도 교체
  - `localStorage.setItem('theme', nextTheme)` — 선택한 테마를 저장
  - 최초 방문(저장된 값이 없을 때)은 `prefers-color-scheme`를 따름: `window.matchMedia('(prefers-color-scheme: dark)').matches`

### ③ 햄버거 메뉴 / 스크롤 애니메이션 / 맨 위로 버튼

- **햄버거**: 모바일 폭에서 버튼 클릭 → 메뉴가 오른쪽에서 슬라이드인, 다시 누르면 닫힘. 메뉴의 링크를 클릭해도 자동으로 닫힘
  - 근거: `js/main.js`의 `hamburgerBtn.addEventListener('click', ...)` — `classList.toggle('active')` + `aria-expanded` 값 동기화
- **스크롤 애니메이션**: Hero를 지나 아래로 스크롤하면 `.fade-in` 요소들이 하나씩 나타남
  - 근거: `IntersectionObserver`, `threshold: 0.2`(화면에 20% 이상 보이면 트리거), 한 번 보이면 `unobserve`로 재관찰 중단
- **맨 위로 버튼**: 300px 이상 스크롤하면 우측 하단에 나타나고, 클릭 시 부드럽게 최상단으로 이동
  - 근거: `SCROLL_TOP_THRESHOLD = 300`, `window.scrollTo({ top: 0, behavior: 'smooth' })`

### ④ GitHub API 로딩 / 에러 / 빈 상태

- **정상 흐름**: 페이지 로드 직후 Projects 섹션에 스피너 + "로딩 중..." → 성공하면 저장소 카드 목록으로 교체
- **에러 상태 재현 방법**: 개발자도구 Network 탭에서 "Offline" 체크 후 새로고침 → "프로젝트를 불러올 수 없습니다" + "다시 시도" 버튼 표시 → 버튼 클릭 시 `loadRepos()`가 다시 실행되는 것을 설명
- **빈 상태**: `list.length === 0`이면 `renderEmpty()`로 분기(실제로는 저장소가 있어 재현은 어렵지만, 코드 분기로 설명 가능함을 안내)
- **근거 코드**: [js/github.js](js/github.js)의 `renderLoading / renderError / renderEmpty / renderProjectList`, `loadRepos()`의 `try/catch`

### ⑤ 폼 필수값/이메일 형식 즉각 피드백

- **시연 방법 1**: Contact 폼을 모두 비운 채 Send 클릭 → 이름/이메일/메시지 아래에 각각 에러 문구 표시 + **첫 번째 오류 필드(이름)로 포커스 자동 이동**
- **시연 방법 2**: 이메일 칸에 `abc`처럼 `@`나 `.`이 없는 값을 입력 → 클릭하지 않아도(`input` 이벤트) 바로 "이메일 형식이 올바르지 않습니다" 표시
- **근거 코드**: `js/main.js`의 `validateField`, `EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/`, 제출 핸들러의 `if (!isNameValid) nameInput.focus(); ...`

**이 항목 전체는 로컬/배포 사이트 어디서든 바로 재현 가능합니다.**

---

## 항목 2. 구조 분리 · 시맨틱 태그 · CSS 변수 · addEventListener

### ① HTML/CSS/JS 분리 이유와 각 파일의 역할

| 파일 | 역할 |
|---|---|
| `index.html` | 구조(마크업)만 담당 |
| `css/style.css` | 색상, 레이아웃, 반응형, 애니메이션 등 모든 시각 스타일 |
| `js/main.js` | 페이지 전반의 UI 동작 — 다크모드, 햄버거 메뉴, 스크롤 UI, 폼 검증/전송 |
| `js/github.js` | GitHub REST API 호출과 Projects 섹션 렌더링 전용 |

**하나의 `app.js`에 다 넣지 않고 나눈 이유**
1. 파일명만 보고 "이 코드가 무슨 역할인지" 바로 알 수 있다.
2. 디자인만 손볼 때 HTML/JS를 건드릴 필요가 없고, 반대도 마찬가지다.
3. JS도 "페이지 공통 UI"와 "GitHub API 연동"이라는 서로 다른 관심사라서, 한 파일이 비대해지지 않도록 역할별로 나눴다. 기능이 더 늘어나도 서로 다른 파일을 수정하게 되어 충돌 가능성이 줄어든다.

### ② 시맨틱 태그 선택 기준

- `<header>` : 로고 + 네비게이션처럼 상단 고정 소개/탐색 영역
- `<nav>` : 다른 섹션으로 이동하는 링크 모음
- `<main>` : 페이지 핵심 콘텐츠(Hero~Contact) 전체를 감싸는 유일한 영역
- `<section>` : Hero/About/Skills/Projects/Contact처럼 하나의 주제로 묶이는 큰 블록
- `<article>` : About의 자기소개, Projects의 각 저장소 카드처럼 그 자체로 독립적으로도 의미가 통하는 콘텐츠
- `<footer>` : 저작권, 소셜 링크 등 하단 부가 정보

`div`만 쓰면 "여기에 뭔가 있다"는 정보만 줄 뿐 그 역할을 알려주지 않지만, 시맨틱 태그는 브라우저·스크린리더·검색엔진에게 "이 영역이 어떤 역할을 하는지"를 알려준다는 기준으로 선택했다.

### ③ CSS 변수(`:root`)의 이점

```css
:root {
  --color-bg: #ffffff;
  --color-text: ...;
  --color-primary: ...;
}
[data-theme='dark'] {
  --color-bg: #...;
  --color-text: #...;
}
```

- 색상/폰트/간격을 한 곳(`:root`)에서만 정의해두고, 실제 요소들은 전부 `background-color: var(--color-bg)`처럼 변수를 참조한다.
- 다크모드 전환 시 `body`의 `data-theme` 속성 하나만 바뀌면, 변수 값이 통째로 바뀌면서 그 변수를 쓰는 모든 요소의 색이 자동으로 따라 바뀐다.
- 변수 없이 각 선택자에 색상값을 직접 썼다면, 다크모드를 만들 때 CSS 전체를 뒤져서 수십 곳을 일일이 복제/수정해야 했을 것이다. 변수로 관리하면 "값을 한 곳에서만 바꾸면 전체가 바뀐다"는 이점이 생긴다.

### ④ `onclick` 대신 `addEventListener`를 쓴 이유 (비교)

| 구분 | `onclick="..."` (인라인) | `addEventListener` |
|---|---|---|
| 코드 위치 | HTML 안에 JS 코드가 섞임 | JS 파일에서만 관리, 관심사 분리 |
| 리스너 개수 | 같은 요소에 1개만 가능 (덮어씀) | 같은 요소에 여러 개 등록 가능 |
| 유지보수 | 어떤 동작이 어디 걸려있는지 HTML을 뒤져야 함 | JS 파일만 보면 전체 이벤트 흐름 파악 가능 |
| 제거 | 어려움 | `removeEventListener`로 명시적 해제 가능 |

이 프로젝트는 HTML에 `onclick` 속성을 단 한 곳도 쓰지 않았고, `querySelector`로 요소를 찾은 뒤 JS 파일 안에서만 `addEventListener`로 이벤트를 연결했다.

---

## 항목 3. 이벤트→상태→렌더링 / async·await / map·filter / Flex·Grid

### ① "이벤트 → 상태 변경 → 화면 업데이트" 흐름 (다크모드 예시)

1. **이벤트**: `themeToggleBtn`의 `click`
2. **상태 변경**: `localStorage.setItem('theme', nextTheme)`로 영구 저장하고, `applyTheme()` 내부에서 `document.body`의 `data-theme` 속성(화면이 참조하는 "현재 상태")을 바꿈
3. **화면 업데이트**: CSS가 `[data-theme='dark']` 선택자를 통해 색상 전체를 자동으로 다시 그리고, `themeToggleBtn.innerHTML`로 아이콘도 교체

같은 흐름을 GitHub Projects 필터로도 설명 가능:

1. **이벤트**: 언어 필터 버튼 클릭 (`#filter-bar`에 이벤트 위임으로 하나의 리스너만 등록)
2. **상태 변경**: `state.activeLanguage = button.dataset.lang`
3. **화면 업데이트**: `state.repos.filter(...)`로 걸러낸 배열을 `renderProjectList()`로 다시 렌더링

### ② async/await + try/catch로 성공/실패 분기

[js/github.js](js/github.js)의 `loadRepos()`:

```js
async function loadRepos() {
  renderLoading();
  try {
    const response = await fetch(GITHUB_API_URL);
    if (!response.ok) throw new Error(`GitHub API 오류: ${response.status}`);
    const data = await response.json();
    state.repos = data;
    renderFilterBar(state.repos);
    renderProjectList(state.repos);
  } catch (error) {
    console.error(error);
    renderError();
  }
}
```

- `await fetch(...)` : 서버 응답이 올 때까지 기다렸다가 다음 줄로 넘어감(콜백 지옥 없이 위→아래 순서로 읽힘)
- `if (!response.ok) throw ...` : 403(레이트리밋) 등 HTTP 레벨 에러를 강제로 예외로 승격시켜, 네트워크 실패와 동일한 경로(`catch`)에서 처리되도록 통일
- `catch (error)` : 에러를 잡아 `renderError()`로 "에러 상태 UI"를 보여줌 — `try/catch`가 없으면 에러 발생 시 스크립트 전체가 멈추고 사용자에게는 아무 반응도 보이지 않게 된다.

### ③ map/filter로 GitHub 데이터 → 카드 UI 변환 단계

1. API가 준 JSON 배열을 `state.repos`에 저장
2. **필터 버튼 목록 생성** (`renderFilterBar`): `map((repo) => repo.language)` → `filter((lang) => lang !== null)` → `new Set`으로 중복 제거 → 언어별 버튼 HTML 생성
3. **카드 목록 생성** (`renderProjectList`): `list.map(({ name, description, html_url, stargazers_count, language }) => \`<article>...</article>\`)`로 저장소 객체 각각을 카드 HTML 문자열로 변환 → `.join('')`으로 하나의 문자열로 합쳐 `innerHTML`에 한 번에 삽입
4. **보안 처리**: `name`/`description`/`language`는 내가 쓴 고정 텍스트가 아니라 GitHub API가 돌려준 외부 값이므로, `escapeHtml()`을 거쳐 `<`, `>` 같은 특수문자를 이스케이프한 뒤 삽입 (저장소 메타데이터를 통한 XSS 방지)

### ④ Flexbox / Grid 적용 위치와 선택 이유

- **`.navbar` → Flexbox**: 로고-메뉴-버튼을 "가로 한 줄"로 배치하고 양끝 정렬(`justify-content: space-between`)만 하면 되는 **1차원** 레이아웃이라 Grid보다 단순한 Flex를 선택
- **`.projects-grid` → Grid**: 저장소 카드 개수가 가변적이고, 가로/세로를 동시에 맞춰 정렬해야 하는 **2차원** 레이아웃이라 Grid가 적합. `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`로 카드 최소 너비(260px)만 보장하면, 화면 너비에 따라 열 개수가 자동으로 바뀜(카드 개수를 미리 지정할 필요 없음)
- 두 선택 모두 `css/style.css`의 해당 규칙 바로 위에 선택 이유를 주석으로도 남겨둠

---

## 항목 4. STATE 객체 관리 이유 / 모바일 퍼스트 이유

### ① 상태(STATE)를 변수가 아니라 객체로 관리한 이유

처음에는 `js/github.js`에서 `let repos = []; let activeLanguage = 'all';`처럼 변수 2개를 따로 뒀었는데, 아래 이유로 하나의 `state` 객체로 통합했다.

```js
const state = {
  repos: [],            // API로 받은 저장소 전체
  activeLanguage: 'all', // 현재 선택된 언어 필터
};
```

- **한눈에 파악**: 변수가 여러 개로 흩어져 있으면 "지금 이 화면의 상태가 정확히 뭔지" 알려면 선언부 여러 곳을 찾아야 한다. `state` 객체 하나만 보면 현재 상태 전체를 한눈에 볼 수 있다.
- **변경 지점 추적**: 상태를 바꾸는 코드가 전부 `state.xxx = ...` 형태로 통일되어, "상태를 바꾸는 곳이 어디인지"를 `state.` 검색 한 번으로 모두 찾을 수 있다. 변수명이 제각각이면 바꾸는 지점을 찾기 어렵다.
- **확장성**: 상태 항목이 늘어나도(예: 정렬 기준 `state.sortOrder` 추가) 객체에 속성만 추가하면 되고, 함수에 상태를 넘길 때도 `state` 하나만 전달하면 된다.

반대로 "지금처럼 상태가 2개뿐인데 꼭 객체여야 하나?"라는 질문에는: 상태가 1~2개뿐이고 서로 전혀 무관하다면 변수만으로도 충분하다. 다만 "여러 상태가 서로 연관되어 있고, 같은 기능(Projects 렌더링) 안에서 함께 쓰이며, 앞으로 늘어날 가능성이 있다"는 조건에서는 객체로 묶는 편이 유지보수에 유리하다고 판단해 적용했다.

### ② 반응형 디자인을 "모바일 퍼스트"로 작성한 이유

- `css/style.css`는 미디어쿼리가 없는 기본 스타일이 **모바일 레이아웃**이고, `@media (min-width: 768px)`, `@media (min-width: 1024px)`로 화면이 커질 때마다 스타일을 "추가"하는 구조다.
- **이유 1**: 모바일 화면은 공간 제약이 더 크므로, 좁은 화면을 기준으로 먼저 설계하면 "무엇이 핵심 콘텐츠인지" 우선순위를 명확히 정하게 된다.
- **이유 2**: "데스크톱을 먼저 만들고 좁은 화면에서 숨기거나 줄이기"보다, "모바일을 먼저 만들고 화면이 넓어질 때 여백·컬럼을 추가"하는 방식이 CSS를 덮어쓰는(override) 양이 적어 코드가 더 간결해진다.
- **이유 3**: 실제 트래픽에서 모바일 비중이 높은 경우가 많아, 가장 많은 사용자가 보는 화면을 기본값으로 삼는 것이 합리적이다.

---

## 참고: 질문받을 수 있는 최근 개선 사항

- GitHub API 응답값(`name`/`description`/`language`)을 `escapeHtml()`로 이스케이프 처리 (저장소 메타데이터를 통한 XSS 방지)
- 언어 필터 버튼 클릭을 버튼마다 리스너를 거는 대신 `#filter-bar` 하나에 이벤트 위임
- 다크모드 초기값에 `prefers-color-scheme`(시스템 설정) 반영
- 햄버거 버튼에 `aria-expanded`/`aria-controls` 추가로 접근성 보강
- 폼 검증 실패 시 첫 번째 오류 필드로 포커스 자동 이동
