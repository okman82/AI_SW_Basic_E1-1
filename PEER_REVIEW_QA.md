# 동료평가 질의응답 정리

미션 PDF의 "3. 과제 목표"에서 제시한 설명 가능 항목과, 실제 요구사항(4~9번)에서 나올 법한
질문들을 예상 질문/답변 형태로 정리했습니다. 괄호 안은 근거가 되는 실제 코드 위치입니다.

---

## 1. HTML 시맨틱 태그

**Q. 왜 전체를 div로 감싸지 않고 시맨틱 태그를 썼나요? 어떤 기준으로 구조를 나눴나요?**

A. `div`는 "여기에 뭔가가 있다"는 정보만 줄 뿐, 그 내용이 무엇인지는 알려주지 않습니다.
시맨틱 태그는 브라우저와 스크린리더, 검색엔진에게 "이 영역의 역할"을 알려줍니다.
저는 아래 기준으로 구조를 나눴습니다. ([index.html](index.html))

- `<header>` : 로고 + 네비게이션처럼 페이지 상단에 고정되는 소개/탐색 영역
- `<nav>` : 다른 섹션으로 이동하는 링크 모음
- `<main>` : 페이지의 실제 핵심 콘텐츠(히어로부터 컨택트까지) 전체를 감싸는 유일한 영역
- `<section>` : Hero/About/Skills/Projects/Contact처럼 "하나의 주제"로 묶이는 큰 블록
- `<article>` : About 섹션 안의 자기소개처럼, 그 자체로 독립적으로도 의미가 통하는 콘텐츠
- `<footer>` : 저작권, 소셜 링크 등 페이지 하단 부가 정보

**Q. 아이콘 버튼의 aria-label, label-for는 왜 신경 썼나요?**

A. 스크린리더 사용자도 아이콘만 보고는 그 버튼이 무슨 기능인지 알 수 없기 때문입니다.
다크 모드 토글, 햄버거 메뉴처럼 텍스트 없이 아이콘만 있는 버튼에는 `aria-label="다크 모드 전환"`,
`aria-label="메뉴 열기"` + `aria-expanded`/`aria-controls`를 넣어서 현재 상태(열림/닫힘)까지
스크린리더가 읽을 수 있게 했습니다. 폼도 `<label for="email">`과 `<input id="email">`을 id로
정확히 연결해서, label을 클릭해도 해당 입력창에 포커스가 가도록 했습니다. ([index.html](index.html))

---

## 2. CSS: Flexbox vs Grid

**Q. Flexbox와 Grid의 차이는 무엇이고, 어디에 어떤 걸 썼나요?**

A. Flexbox는 **한 방향(행 또는 열)**으로 아이템을 배치하고 정렬할 때 적합하고,
Grid는 **행과 열을 동시에** 제어해야 하는 2차원 레이아웃에 적합합니다.

- 네비게이션(`.navbar`)은 "로고는 왼쪽, 메뉴/버튼은 오른쪽"이라는 한 줄짜리 가로 정렬이라
  `display: flex; justify-content: space-between;`을 사용했습니다. ([css/style.css](css/style.css))
- Projects 카드 목록(`.projects-grid`)은 화면 너비에 따라 카드 개수가 자동으로 바뀌면서
  줄바꿈까지 되어야 하는 2차원 배치라 Grid를 사용했습니다.
  `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`로 작성해서,
  한 카드의 최소 너비(260px)를 보장하면서 화면이 넓어지면 자동으로 카드 수가 늘어나도록 했습니다.

**Q. 반응형은 어떻게 구현했나요?**

A. 모바일 퍼스트로 작성했습니다. 기본 CSS는 모바일 레이아웃(세로 배치, 메뉴 숨김)이고,
`@media (min-width: 768px)`에서 태블릿 이상 스타일(가로 네비게이션, 2단 About, 4단 Skills)을,
`@media (min-width: 1024px)`에서 데스크톱 전용 여백/폰트 크기를 추가로 덮어씁니다.
("작은 화면을 기본으로 하고, 화면이 커질수록 스타일을 더해간다"는 방식)

**Q. 다크 모드는 CSS에서 어떻게 분리했나요?**

A. 색상 값을 CSS 변수(`:root` 안의 `--color-bg`, `--color-text` 등)로 정의해두고,
`[data-theme='dark']` 선택자 안에서 같은 변수 이름에 다른 값을 덮어씁니다.
그래서 실제 요소들의 CSS 규칙(`background-color: var(--color-bg)`)은 전혀 건드리지 않고,
`<body>`의 `data-theme` 속성값만 바뀌면 전체 색상이 자동으로 전환됩니다.

---

## 3. DOM 선택과 이벤트 연결

**Q. querySelector와 addEventListener의 흐름을 설명해보세요.**

A. 먼저 `querySelector('#theme-toggle')`로 "조작하고 싶은 요소"를 변수에 담아둡니다.
그 다음 그 변수에 `addEventListener('click', 콜백함수)`를 붙여서,
"이 요소를 클릭하면 이 함수를 실행해라"고 등록합니다.
HTML에는 `onclick="..."` 같은 속성을 전혀 쓰지 않고, JS 파일 안에서만 이벤트를 연결했습니다.
(예: [js/main.js](js/main.js) 상단에서 주요 요소를 모두 변수로 뽑아두고, 아래에서 각각 이벤트를 연결)

**Q. classList.toggle은 왜 쓰나요?**

A. 햄버거 메뉴처럼 "열림/닫힘" 두 가지 상태만 왔다갔다 하는 경우,
직접 `if (메뉴가 열려있으면) 지우고, 아니면 더하고` 를 매번 쓰는 대신
`navMenu.classList.toggle('active')` 한 줄로 "있으면 빼고, 없으면 더하기"를 자동으로 처리합니다.
CSS에서는 `.nav-menu.active { right: 0; }`처럼 그 클래스가 있을 때의 스타일만 정의해두면 됩니다.

---

## 4. ES6+ 문법 (화살표 함수, 구조분해 할당, 배열 메서드)

**Q. 화살표 함수를 쓴 이유는?**

A. `function() {}` 대신 `() => {}` 형태로 짧게 쓸 수 있고, 특히 콜백 함수(이벤트 핸들러,
배열 메서드의 인자)로 자주 쓰이는데 `this`를 새로 바인딩하지 않아서 예상치 못한 `this` 버그가
적습니다. 예: `themeToggleBtn.addEventListener('click', () => { ... })`

**Q. 구조분해 할당은 어디에 썼나요?**

A. GitHub API에서 받은 저장소 객체 하나하나에서 필요한 값만 바로 꺼낼 때 사용했습니다.

```js
.map(({ name, description, html_url, stargazers_count, language }) => `...`)
```

`repo.name`, `repo.description`처럼 매번 접근하지 않고, 필요한 속성 이름만 나열해서
바로 지역 변수처럼 쓸 수 있게 했습니다. 폼 제출 시에도 `const { value: name } = nameInput;`
형태로 사용했습니다.

**Q. map, filter는 각각 어디에 썼나요?**

A.
- `map` : GitHub에서 받아온 저장소 배열(JSON)을 카드 HTML 문자열 배열로 변환할 때
  ([js/github.js](js/github.js)의 `renderProjectList` 함수)
- `filter` : 언어별 필터 버튼을 눌렀을 때 `repos.filter(repo => repo.language === activeLanguage)`로
  선택한 언어의 저장소만 골라내는 보너스 기능, 그리고 언어 목록에서 `null`값을 제외할 때도 사용
- `forEach` : 필터 버튼들 각각에 클릭 이벤트를 연결할 때, 네비게이션 링크들 각각에 이벤트를
  연결할 때처럼 "배열의 모든 요소에 같은 동작을 반복"할 때 사용

---

## 5. 비동기 처리 & API 연동

**Q. fetch와 async/await 흐름을 설명해보세요.**

A. 함수를 `async function loadRepos()`로 선언하면 함수 내부에서 `await`을 쓸 수 있습니다.
`const response = await fetch(GITHUB_API_URL);`는 "서버 응답이 올 때까지 기다렸다가 다음
줄로 넘어가라"는 뜻입니다. 그 다음 `await response.json()`으로 응답 body를 JS 객체(배열)로
파싱합니다. 이렇게 하면 콜백 지옥 없이 "위에서 아래로 순서대로 읽히는" 코드가 됩니다.

**Q. 로딩/성공/에러/빈 상태는 각각 어떻게 구현했나요?**

A. `loadRepos` 함수가 실행되는 순서 자체가 상태 변화입니다.

1. 함수 시작하자마자 `renderLoading()` 호출 → 스피너 + "로딩 중..." 표시
2. `fetch`가 성공하고 `response.ok`가 true면 → 데이터를 `repos`에 저장하고 `renderProjectList(repos)` 호출
   - 이때 배열 길이가 0이면 `renderProjectList` 내부에서 `renderEmpty()`로 분기 → "표시할 프로젝트가 없습니다"
3. `fetch` 자체가 실패하거나 `response.ok`가 false(예: 403 레이트리밋)면 → `catch` 블록에서 `renderError()` 호출
   → "프로젝트를 불러올 수 없습니다" + 다시 시도 버튼, 버튼 클릭 시 `loadRepos()`를 다시 실행

**Q. try/catch는 왜 필요한가요?**

A. `fetch`는 네트워크 자체가 끊기거나, 응답 코드가 403/404 등 에러일 때 예외를 던질 수 있습니다.
`try` 블록 없이 이런 에러가 발생하면 스크립트 전체가 멈추고 콘솔에만 에러가 찍히는데,
`catch`로 감싸두면 에러를 잡아서 사용자에게 "에러 상태 UI"를 보여줄 수 있습니다.

---

## 6. 상태 → 렌더링 흐름 (요구사항: 3가지 이상)

**Q. "이벤트 → 상태 변경 → 화면 업데이트" 흐름을 본인 코드에서 3가지 이상 짚어보세요.**

| # | 이벤트 | 상태 변경 | 화면 업데이트 |
|---|---|---|---|
| 1 | 다크모드 버튼 클릭 | `localStorage`에 `theme` 값 저장 | `applyTheme()`가 `body`의 `data-theme` 속성을 바꿔 전체 색상 전환 |
| 2 | 페이지 로드 → GitHub API 호출 | `repos` 배열 상태가 로딩→성공/에러/빈 값으로 바뀜 | `renderLoading/renderProjectList/renderError/renderEmpty`가 Projects 영역을 그려줌 |
| 3 | 폼 입력(input)/제출(submit) | 각 필드의 유효성 여부(에러 메시지 문자열) 상태가 바뀜 | `validateField`가 `.invalid` 클래스와 에러 텍스트를 넣거나 지움 |
| 4(보너스) | 언어 필터 버튼 클릭 | `activeLanguage` 상태가 바뀜 | `repos.filter(...)`로 걸러낸 배열을 다시 `renderProjectList`로 그림 |

이 패턴이 바로 React에서 "state가 바뀌면 자동으로 다시 렌더링된다"는 개념의 기초이며,
이 미션에서는 그 흐름을 `useState`/`render` 없이 "함수 호출"로 직접 손으로 구현한 것이라고
설명할 수 있습니다.

---

## 7. 그 외 자주 나올 법한 질문

**Q. var 대신 const/let만 쓴 이유는?**

A. `var`는 함수 스코프라 블록(`{}`) 밖으로 값이 새어나가거나, 같은 이름으로 재선언해도
에러가 나지 않아 실수를 눈치채기 어렵습니다. `const`는 재할당이 필요 없는 값(요소 참조,
설정값)에, `let`은 반복문 변수처럼 재할당이 필요한 경우에만 사용해 의도를 명확히 했습니다.

**Q. 인라인 스타일을 쓰지 않은 이유는?**

A. `style="color:red"`처럼 HTML에 직접 스타일을 넣으면 디자인 로직이 여러 파일에
흩어지고, 다크모드처럼 "상태에 따라 여러 요소의 스타일이 한번에 바뀌는" 경우 대응이
어렵습니다. 그래서 모든 스타일은 `css/style.css`에 클래스/속성 선택자로 정의하고,
JS는 클래스나 속성(`data-theme`)만 토글하도록 역할을 분리했습니다.

**Q. GitHub API 호출 시 레이트 리밋(403)은 어떻게 대응했나요?**

A. `response.ok`가 false인 모든 경우(403 포함)를 `throw new Error(...)`로 던지고,
`catch`에서 동일하게 에러 상태 UI("프로젝트를 불러올 수 없습니다" + 다시 시도 버튼)를
보여주도록 처리했습니다. 별도로 403만 구분해 다른 메시지를 주지는 않았는데, 이는
"에러의 종류와 무관하게 사용자에게는 동일한 재시도 경로를 제공한다"는 선택입니다.
