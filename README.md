# My Portfolio

순수 HTML, CSS, JavaScript로만 만든 반응형 포트폴리오 웹사이트입니다.
외부 프레임워크(React, Vue, jQuery, Bootstrap, Tailwind 등) 없이, DOM 조작과 이벤트 처리,
비동기 통신(fetch)의 기본 원리를 직접 구현하는 것을 목표로 제작했습니다.

## 사용 기술

- HTML5 (시맨틱 태그: header, nav, main, section, article, footer)
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, 반응형/모바일 퍼스트)
- JavaScript (ES6+) (DOM API, addEventListener, fetch, async/await, Intersection Observer, localStorage)
- GitHub REST API (`/users/{username}/repos`)
- Font Awesome (아이콘), Google Fonts (웹폰트)
- Formspree (Contact 폼 실제 이메일 전송, 보너스)

## 폴더 구조

```
mission1-1_new/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js      # 다크모드, 햄버거 메뉴, 스크롤 UI, 폼 유효성 검사 + Formspree 전송
│   └── github.js    # GitHub API 연동, 로딩/성공/에러/빈 상태 렌더링
├── images/
│   └── profile-placeholder.svg
├── README.md
├── PEER_REVIEW_QA.md  # 동료평가 대비 예상 질의응답 정리
├── PROFILE.md         # GitHub 프로필 README 초안 (별도 프로필 저장소용)
└── .gitignore
```

> **왜 `app.js` 한 파일이 아니라 `main.js` / `github.js`로 나눴나요?**
> 미션 가이드에 흔히 예시로 등장하는 진입 파일명은 `app.js`이지만, 이 프로젝트는 "역할이 다른 코드는 파일도 나눈다"는 원칙으로 두 파일로 분리했습니다.
> - `js/main.js` — 다크모드, 햄버거 메뉴, 스크롤 UI, 폼 검증/전송처럼 **페이지 전반의 UI 동작**
> - `js/github.js` — GitHub REST API 호출과 그 결과를 렌더링하는 **Projects 섹션 전용 로직**
>
> 하나의 `app.js`에 전부 몰아넣는 대신 이렇게 나누면, 파일만 보고도 "이 코드가 무엇을 담당하는지" 바로 알 수 있고, 나중에 기능이 늘어나도 서로 다른 파일을 건드리게 되어 충돌이 줄어듭니다. `index.html`에서는 두 파일을 순서대로 `<script defer src="js/main.js"></script>`, `<script defer src="js/github.js"></script>`로 각각 불러옵니다.

## 주요 기능

- 반응형 레이아웃 (모바일 / 태블릿 768px / 데스크톱 1024px)
- 다크 모드 토글 + localStorage 저장 (새로고침 후에도 유지)
- 햄버거 메뉴 (모바일에서 네비게이션 토글)
- 부드러운 스크롤 (앵커 링크 클릭 시)
- 스크롤에 따른 네비게이션 배경 변경, 맨 위로 버튼
- Intersection Observer를 이용한 스크롤 등장 애니메이션
- GitHub API 연동 (저장소 목록을 카드로 렌더링, 로딩/에러/빈 상태 처리)
- 프로젝트 언어별 필터링 (보너스)
- Contact 폼 유효성 검사 (필수값, 이메일 형식, 에러 메시지 표시)
- Contact 폼 실제 이메일 전송 (Formspree 연동, 보너스)

---

## 1단계. 핵심 용어부터 쉽게 이해하기

아래 코드 설명을 읽기 전에, 자주 나오는 용어 10가지를 먼저 쉬운 말로 풀어둡니다.
이미 아는 용어는 건너뛰어도 됩니다.

| 용어 | 쉬운 설명 |
|---|---|
| **DOM** | 브라우저가 HTML을 읽고 머릿속에 만들어둔 "요소들의 트리 구조". JS는 이 DOM을 통해서만 화면을 바꿀 수 있습니다. |
| **`document.querySelector('#id')`** | "지금 이 문서(document) 안에서, 이 CSS 선택자(`#id`, `.class`)에 맞는 첫 번째 요소를 하나 찾아줘"라는 뜻. 찾은 결과를 변수에 담아두고 계속 재사용합니다. |
| **`querySelectorAll`** | 하나가 아니라 **해당하는 모든 요소를 리스트로** 찾아줍니다. (배열은 아니지만 `forEach`를 쓸 수 있습니다) |
| **이벤트(event)** | "클릭했다", "스크롤했다", "타이핑했다"처럼 브라우저 안에서 벌어지는 사건. |
| **상태(state)** | 지금 이 순간의 "값"들. 예: 다크모드인지 라이트모드인지, 로딩 중인지 아닌지, 어떤 언어가 선택되어 있는지. 상태가 바뀌면 화면도 다시 그려줘야 합니다. |
| **렌더링(rendering)** | "상태"를 실제 눈에 보이는 HTML로 그려내는 것. 이 프로젝트에서는 `innerHTML`을 다시 써주는 방식으로 렌더링합니다. |
| **콜백 함수(callback)** | 다른 함수에게 "이 함수는 네가 나중에 알아서 실행해"라고 넘겨주는 함수. `addEventListener`의 두 번째 인자가 대표적인 콜백입니다. |
| **비동기(async)** | "요청은 지금 보내지만, 결과는 나중에 도착하는" 방식. `fetch`로 서버에 데이터를 요청하는 것이 대표적입니다. |
| **템플릿 리터럴** | 백틱(`` ` ``)으로 문자열을 감싸고, 그 안에 `${변수}`처럼 변수 값을 바로 끼워넣는 문법. `"안녕 " + 이름 + "님"` 대신 `` `안녕 ${이름}님` ``처럼 씁니다. |
| **구조분해 할당** | 객체나 배열에서 필요한 값만 쏙쏙 꺼내서 변수로 바로 만드는 문법. `const { name } = repo;`는 `const name = repo.name;`과 같은 뜻입니다. |

---

## 2단계. addEventListener — "이벤트 연결"이 실제로 뭔가요?

한 줄로 말하면: **"이 요소에서, 이런 일이 생기면, 이 함수를 실행해라"** 라고 브라우저에게
미리 등록해두는 것입니다.

```js
버튼.addEventListener('click', 실행할함수);
//     ①종류        ②누가 실행될지
```

- ① **어떤 일이 생겼을 때 실행할지**를 문자열로 지정합니다. (`'click'`, `'submit'` 등)
- ② 그 일이 실제로 일어났을 때 실행될 함수(콜백 함수)를 넘겨줍니다. 이 함수는 **등록해두는
  순간에는 실행되지 않고**, 나중에 실제로 그 일이 발생했을 때 브라우저가 대신 호출해줍니다.
  (비유: 초인종에 "눌리면 소리나게" 미리 설정만 해두는 것. 실제로 누가 눌러야 소리가 납니다.)

이 프로젝트에서 실제로 쓴 이벤트 종류와, 그 외에도 자주 쓰이는 이벤트들을 표로 정리했습니다.

| 이벤트 이름 | 언제 발생하나 | 이 프로젝트에서 사용한 곳 |
|---|---|---|
| `click` | 요소를 마우스로 클릭했을 때 | 다크모드 버튼, 햄버거 버튼, 스크롤탑 버튼, 필터 버튼, 다시 시도 버튼 |
| `submit` | `<form>` 안에서 제출 버튼을 눌렀을 때(또는 input에서 Enter) | Contact 폼 제출 |
| `input` | input/textarea에 글자를 한 글자씩 입력할 때마다 | 폼 필드에 타이핑할 때마다 실시간으로 에러 메시지 지우기 |
| `scroll` | 페이지를 스크롤할 때(계속 발생) | 네비게이션 배경색 변경, 스크롤탑 버튼 표시 |
| `DOMContentLoaded` | HTML 문서를 다 읽었을 때 | 이 프로젝트는 `defer` 속성으로 대신 처리해서 직접 쓰진 않았습니다(아래 설명) |
| `change` | select, checkbox 등의 값이 "확정"될 때(포커스를 벗어날 때) | 이 프로젝트에는 없지만 자주 쓰임 (예: 드롭다운 선택) |
| `keydown` / `keyup` | 키보드를 누르거나 뗄 때 | 이 프로젝트에는 없지만 자주 쓰임 (예: Enter로 검색) |
| `mouseover` / `mouseout` | 마우스가 요소 위로 올라오거나 벗어날 때 | 이 프로젝트는 이 효과를 JS 대신 CSS `:hover`로 처리했습니다 |
| `load` | 이미지 등 리소스가 완전히 로딩됐을 때 | 사용 안 함 |
| `resize` | 브라우저 창 크기가 바뀔 때 | 사용 안 함 (반응형은 전부 CSS 미디어 쿼리로 처리) |

> **Q. 왜 `submit` 이벤트를 쓰고 버튼의 `click` 이벤트를 쓰지 않았나요?**
> `<form>` 안의 버튼(`type="submit"`)을 클릭하거나, 입력창에서 Enter를 눌러도 똑같이
> "폼 제출"이 일어납니다. 버튼의 `click`만 감시하면 Enter로 제출하는 경우를 놓치기 때문에,
> **폼 자체**에 `submit` 이벤트를 거는 것이 올바른 방법입니다.

> **Q. `defer`가 뭔가요? `DOMContentLoaded`랑 뭐가 다른가요?**
> `<script src="js/main.js" defer>`의 `defer` 속성은 "HTML을 끝까지 다 읽고(파싱하고) 나서
> 이 스크립트를 실행해라"는 뜻입니다. 그래서 `main.js`가 실행되는 시점엔 `document.querySelector`로
> 찾으려는 요소들이 이미 전부 화면에 존재한다는 것이 보장되고, 직접 `DOMContentLoaded` 이벤트를
> 기다릴 필요가 없어집니다.

---

## 3단계. CSS 핵심 — 변수 · Flexbox · Grid · 반응형

### (1) CSS 변수로 다크모드 만들기

```css
:root {
  --color-bg: #ffffff;
  --color-text: #1e1e2f;
  --color-primary: #6c5ce7;
}
[data-theme='dark'] {
  --color-bg: #121220;
  --color-text: #f1f1f6;
}
body {
  background-color: var(--color-bg); /* 변수를 "참조"만 함 */
}
```

**쉬운 설명:** `--color-bg` 같은 건 "이름 붙인 서랍"이라고 생각하면 됩니다. `body`는
"`--color-bg`라는 서랍 안에 들어있는 값을 써라"고만 적혀있고, 그 서랍 안에 무엇이 들어있는지는
신경 쓰지 않습니다. `[data-theme='dark']`는 "만약 `<body data-theme="dark">`라면, 같은 이름의
서랍에 다른 값을 넣어둬라"는 규칙입니다. 그래서 JS가 할 일은 딱 하나, `data-theme` 속성을
붙였다 뗐다 하는 것뿐이고, 색상이 적용된 모든 곳이 자동으로 한번에 바뀝니다.

### (2) Flexbox — "한 방향으로 줄 세우기"

```css
.navbar {
  display: flex;
  align-items: center;             /* 세로 방향: 가운데 정렬 */
  justify-content: space-between;  /* 가로 방향: 양 끝으로 밀어내기 */
}
```

**쉬운 설명:** Flexbox는 아이템들을 **한 줄(가로 또는 세로)**로 세워놓고 정렬하는 도구입니다.
네비게이션 바는 "로고는 왼쪽 끝, 메뉴/버튼은 오른쪽 끝"처럼 한 줄 안에서의 정렬만 필요하기
때문에 Flexbox를 썼습니다.

### (3) Grid — "가로세로 격자에 맞춰 배치하기"

```css
.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
```

**쉬운 설명:** Grid는 **가로와 세로를 동시에** 제어해야 할 때 씁니다. Projects 카드 목록은
"카드가 여러 줄에 걸쳐 격자 모양으로 배치되어야" 하므로 Grid를 썼습니다.
`repeat(auto-fit, minmax(260px, 1fr))`를 풀어서 읽으면:

- `minmax(260px, 1fr)` : 각 칸(카드)은 **최소 260px, 최대는 남은 공간을 균등하게 나눠가짐**
- `auto-fit` : 화면 너비에 들어갈 수 있는 만큼 칸의 **개수를 자동으로** 늘리거나 줄임
- `repeat(...)` : 이 규칙을 반복 적용

즉 "카드 한 장의 최소 크기만 정해주면, 화면 크기에 따라 몇 개가 한 줄에 들어갈지는
브라우저가 알아서 계산해준다"는 뜻이라, 화면 너비별로 일일이 "몇 개씩 보여줄지" 계산할
필요가 없습니다.

**Flexbox vs Grid, 언제 뭘 쓰나요?**

| | Flexbox | Grid |
|---|---|---|
| 방향 | 한 방향(가로 또는 세로) | 가로 + 세로 동시에 |
| 이 프로젝트 사용처 | 네비게이션(`.navbar`), 버튼 묶음(`.hero-buttons`), 폼(`.contact-form`) | 카드 목록(`.projects-grid`), 스킬 카드(`.skills-grid`) |
| 비유 | 한 줄로 늘어선 사람들 정렬 | 바둑판에 돌 놓기 |

### (4) 반응형 — 모바일 퍼스트 + 미디어 쿼리

```css
/* 기본 스타일 = 모바일 화면 기준으로 먼저 작성 */
.nav-menu { position: fixed; right: -100%; /* 화면 밖에 숨겨둠 */ }
.hamburger { display: flex; }

/* 화면이 768px보다 넓어지면(태블릿 이상) 아래 규칙으로 덮어씀 */
@media (min-width: 768px) {
  .nav-menu { position: static; right: auto; } /* 항상 보이는 가로 메뉴로 */
  .hamburger { display: none; }                 /* 햄버거 버튼은 숨김 */
}
```

**쉬운 설명:** "모바일 퍼스트"란 **좁은 화면을 기본값**으로 두고, 화면이 커질 때만
`@media (min-width: ...)`로 스타일을 추가/덮어쓰는 방식입니다. CSS는 코드가 아래로 갈수록
우선순위가 높아지므로, 나중에 나온 미디어 쿼리 안의 규칙이 기본 규칙을 덮어씁니다.
이 프로젝트는 768px(태블릿), 1024px(데스크톱) 두 지점을 기준으로 삼았습니다.

### (5) 시각 효과 (hover, transition, box-shadow)

```css
.project-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease; /* 어떻게 "서서히" 바뀔지 미리 선언 */
}
.project-card:hover {
  transform: translateY(-6px);  /* 마우스를 올리면 살짝 위로 */
  box-shadow: 0 10px 25px rgba(0,0,0,0.08); /* 그림자를 더 크게 */
}
```

**쉬운 설명:** `:hover`는 "마우스가 이 요소 위에 있는 동안에만" 적용되는 특수 선택자입니다.
`transition`을 미리 선언해두면, 값이 순간적으로 "뚝" 바뀌지 않고 0.3초에 걸쳐 부드럽게
바뀝니다. (`transition`이 없으면 hover 시 카드가 즉시 위치를 점프하듯 바뀝니다)

---

## 4단계. JavaScript — API 호출이 실제로 어떻게 처리되는지

### fetch로 API를 호출하면 벌어지는 일 (택배 비유)

`GET https://api.github.com/users/octocat/repos` 를 호출하는 과정을 택배에 비유하면 이렇습니다.

1. **주문(요청 보내기)** — `fetch(주소)` 를 호출하면, 브라우저가 그 주소로 "데이터 좀 주세요"라는
   요청을 인터넷 너머 GitHub 서버로 보냅니다. 이 시점에 우리 코드는 아직 결과를 모릅니다.
2. **배송 중(기다리는 시간)** — GitHub 서버가 요청을 받고 데이터를 준비해서 돌려보내는 데
   시간이 걸립니다(보통 0.1~1초 정도). 이 "기다리는 동안"을 표현하는 것이 바로
   **로딩 상태(스피너, "로딩 중..." 텍스트)**입니다.
3. **도착(응답 받기)** — 요청한 데이터(혹은 에러)가 도착하면 `response`라는 객체로 받습니다.
   이 시점엔 아직 "포장 상태"라서, 성공했는지(`response.ok`), 몇 번 응답인지(`response.status`,
   예: 200 성공, 403 차단, 404 없음)만 확인할 수 있습니다.
4. **포장 뜯기(JSON으로 변환)** — `response.json()`을 호출해야 비로소 우리가 쓸 수 있는
   JS 객체/배열 형태로 내용물이 풀립니다. (이 작업도 시간이 조금 걸리기 때문에 한 번 더 기다립니다)
5. **사용하기** — 이제 `data`는 평범한 배열이라서, `map`, `filter` 등으로 자유롭게 가공해서
   화면에 카드로 그려줍니다.

이걸 코드로 보면 `await`가 붙은 줄마다 "여기서 한 단계씩 기다린다"는 뜻입니다.

```js
async function loadRepos() {
  renderLoading();                             // 0. 일단 "로딩 중..."부터 화면에 보여줌

  try {
    const response = await fetch(GITHUB_API_URL); // 1~2. 주문 보내고, 배송 기다림(여기서 멈춰있음)
    if (!response.ok) {                            // 3. 택배가 왔는데 상자에 "불량" 표시가 있으면
      throw new Error(`GitHub API 오류: ${response.status}`);
    }
    const data = await response.json();            // 4. 포장을 뜯어서 내용물(JS 배열)을 꺼냄
    repos = data;                                   // 5. 이제부터 이 데이터를 자유롭게 사용
    renderProjectList(repos);
  } catch (error) {
    renderError();     // 주문이 아예 실패했거나(인터넷 문제), 3번에서 에러를 던졌을 때 여기로 옴
  }
}
```

**왜 `async`/`await`가 필요한가요?**

`fetch`처럼 "시간이 걸리는 작업"은 기다리는 동안 다른 코드가 멈추지 않도록 자바스크립트가
비동기(동시에 다른 일도 할 수 있게)로 처리합니다. 문제는 "비동기"라서 결과가 **언제 올지
모른다**는 점인데, `await`를 쓰면 "이 줄은 결과가 올 때까지 (화면을 멈추지 않고) 기다렸다가,
결과가 오면 다음 줄로 넘어가라"는 뜻이 되어서, **마치 순서대로 실행되는 코드처럼 쉽게 읽고
쓸 수 있게** 해줍니다. (`await`는 `async` 함수 안에서만 쓸 수 있습니다)

**왜 `try`/`catch`로 감싸나요?**

2번(배송 중) 과정에서 인터넷이 끊기거나, GitHub가 "너무 많이 요청했다"며 403 에러를 돌려줄
수도 있습니다. `try` 블록 안에서 문제가 생기면, 아래로 더 진행하지 않고 바로 `catch` 블록으로
점프합니다. 그래서 "에러가 나면 화면에 에러 메시지 + 다시 시도 버튼을 보여준다"는 로직을
`catch` 안에 딱 한 군데만 적어두면 됩니다.

### map, filter, forEach — 배열을 다루는 세 가지 도구

세 메서드 모두 "배열의 각 항목에 대해 한 번씩 실행"한다는 공통점이 있지만, **결과물이 다릅니다.**

| 메서드 | 결과물 | 비유 | 이 프로젝트에서 쓴 곳 |
|---|---|---|---|
| `map` | 원본과 같은 개수의 **새 배열** (각 항목을 변형) | 과일 10개를 하나씩 쥬스로 만들어서, 쥬스 10잔을 새로 받음 | 저장소 객체 배열 → 카드 HTML 문자열 배열 |
| `filter` | 원본보다 **같거나 적은 개수의 새 배열** (조건에 맞는 것만 남김) | 과일 10개 중 "사과만" 골라냄 | 선택한 언어의 저장소만 남기기, `null` 언어 제외 |
| `forEach` | **아무것도 반환하지 않음** (그냥 각각에 대해 어떤 동작을 실행) | 과일 10개를 하나씩 꺼내서 바구니에 담기만 함(새로운 걸 안 만듦) | 필터 버튼마다 이벤트 연결하기, 네비게이션 링크마다 이벤트 연결하기 |

```js
// map: 각 repo 객체 → 카드 HTML 문자열로 "변환"
const cardsHtml = list.map((repo) => `<article>${repo.name}</article>`);

// filter: language가 null이 아닌 것만 "선택"
const languages = list.map((repo) => repo.language).filter((lang) => lang !== null);

// forEach: 버튼 각각에 이벤트를 "실행"만 함 (반환값 없음)
filterButtons.forEach((button) => {
  button.addEventListener('click', () => { /* ... */ });
});
```

### 구조분해 할당과 템플릿 리터럴

```js
// 구조분해 할당: repo 객체에서 필요한 값만 쏙쏙 꺼내기
list.map(({ name, description, html_url, stargazers_count, language }) => `
  <article class="project-card">
    <h3>${name}</h3>                                           <!-- 템플릿 리터럴 -->
    <p>${description ? description : '설명이 없는 프로젝트입니다.'}</p>
    <a href="${html_url}">GitHub에서 보기 →</a>
  </article>
`);
```

**쉬운 설명:**
- 구조분해 할당이 없었다면 `repo.name`, `repo.description`, `repo.html_url`처럼 매번
  `repo.` 을 붙여야 했을 것을, `{ name, description, html_url }`로 한 번에 꺼내서 바로
  `name`, `description`처럼 짧게 쓸 수 있게 해줍니다.
- 템플릿 리터럴(백틱 `` ` ``)은 문자열 중간에 `${}`로 변수나 식을 바로 끼워넣을 수 있게
  해줍니다. 특히 HTML처럼 **여러 줄**에 걸친 문자열을 만들 때, `+`로 문자열을 계속
  이어붙이는 것보다 훨씬 읽기 쉽습니다.

### classList.add / remove / toggle

```js
hamburgerBtn.classList.toggle('active'); // 있으면 빼고, 없으면 더함
header.classList.add('scrolled');        // 무조건 더함 (이미 있으면 그대로)
header.classList.remove('scrolled');     // 무조건 뺌 (이미 없으면 그대로)
```

**쉬운 설명:** 클래스를 추가/제거하는 것만으로 모양이 바뀌는 이유는, 그 클래스에 대한 CSS
규칙을 미리 `style.css`에 적어뒀기 때문입니다. 즉 JS는 "스위치만 켜고 끄고", 실제로 어떻게
생겼는지(색, 위치, 애니메이션)는 전부 CSS가 책임지는 구조입니다. `add`/`remove`는 상태가
"이미 그런지 아닌지"를 직접 체크해야 할 때, `toggle`은 단순히 왔다갔다만 하면 될 때 씁니다.

### localStorage — 새로고침해도 사라지지 않는 저장소

```js
localStorage.setItem('theme', 'dark');   // 저장
const saved = localStorage.getItem('theme'); // 읽기 (없으면 null)
```

**쉬운 설명:** 일반 변수(`let theme = 'dark'`)는 새로고침하는 순간 메모리에서 사라집니다.
`localStorage`는 브라우저가 **디스크에 직접 저장**해두는 저장 공간이라서, 탭을 닫거나
새로고침해도 값이 그대로 남아있습니다. (단, 문자열만 저장 가능하고, 같은 브라우저+같은
사이트에서만 접근할 수 있습니다) 그래서 페이지가 처음 열릴 때 `getItem`으로 저장된 테마를
읽어서 바로 적용하면, "새로고침해도 다크모드가 유지되는" 것처럼 보입니다.

### Intersection Observer — 스크롤 등장 애니메이션

```js
const fadeInObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {               // 요소가 화면에 "보이기 시작"했다면
      entry.target.classList.add('visible');  // 나타나는 효과를 켜고
      fadeInObserver.unobserve(entry.target);  // 더 이상 감시할 필요 없으니 그만 지켜봄
    }
  });
}, { threshold: 0.2 }); // 요소의 20% 이상이 화면에 들어오면 발동
```

**쉬운 설명:** "이 요소가 지금 화면 안에 보이는지"를 매번 `scroll` 이벤트에서 직접 좌표를
계산하면 코드도 복잡하고 성능도 떨어집니다. `IntersectionObserver`는 브라우저에게
"이 요소들 중 하나라도 화면에 들어오면 나한테 알려줘"라고 맡겨두는 방식이라 훨씬 간단하고
효율적입니다. (threshold 0.2 = 요소의 20%가 보여야 "들어왔다"고 알려줌)

### 정규식으로 이메일 형식 검사하기

```js
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
EMAIL_REGEX.test('test@example.com'); // true
```

**쉬운 설명:** 정규식(regex)은 "문자열이 특정 패턴에 맞는지" 검사하는 미니 언어입니다.
이 패턴을 풀어서 읽으면:

- `^` : 문자열의 맨 처음부터
- `[^\s@]+` : 공백도 아니고 `@`도 아닌 글자가 1개 이상 (예: `test`)
- `@` : 그 다음은 반드시 `@` 하나
- `[^\s@]+` : 다시 공백/`@`가 아닌 글자 1개 이상 (예: `example`)
- `\.` : 그 다음은 반드시 마침표 하나
- `[^\s@]+` : 마지막으로 공백/`@`가 아닌 글자 1개 이상 (예: `com`)
- `$` : 문자열의 맨 끝까지

즉 "아무개@아무개.아무개" 모양만 되어있으면 통과시키는, 완벽하진 않지만 실무에서 흔히 쓰는
간단한 이메일 형식 검사입니다.

### event.preventDefault() — 브라우저의 "기본 동작" 막기

```js
contactForm.addEventListener('submit', (event) => {
  event.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 기본 동작을 막음
  // ...이후 우리가 원하는 동작(유효성 검사, 성공 메시지)을 직접 실행
});
```

**쉬운 설명:** `<form>`은 원래 제출(submit)되면 **그 즉시 페이지를 새로고침**하면서
서버로 데이터를 보내도록 브라우저가 기본으로 설계되어 있습니다. 하지만 이 프로젝트는
서버가 따로 없고 JS로만 유효성 검사와 성공 메시지를 보여줘야 하므로, 이 "기본 동작"을
`preventDefault()`로 막아주고, 그 자리에서 직접 원하는 동작을 수행합니다.

---

## 5단계. 코드 설명 (파일별 상세)

위에서 설명한 개념들이 실제 코드 어디에, 왜 쓰였는지 파일 단위로 정리했습니다.

### 1. `index.html` — 시맨틱 마크업

전체를 `div`로만 감싸지 않고 역할이 드러나는 시맨틱 태그로 구조를 나눴습니다.

```html
<header id="header">          <!-- 상단 고정 영역: 로고 + 네비게이션 -->
  <nav class="navbar"> ... </nav>
</header>

<main>
  <section id="home" class="hero">...</section>       <!-- 인사말 + CTA 버튼 -->
  <section id="about" class="about">...</section>      <!-- 자기소개 + 프로필 사진 -->
  <section id="skills" class="skills">...</section>    <!-- 기술 스택 -->
  <section id="projects" class="projects">...</section><!-- GitHub API 카드 -->
  <section id="contact" class="contact">...</section>  <!-- 문의 폼 -->
</main>

<footer class="footer">...</footer>
```

**왜 시맨틱 태그를 쓰나요?** `<div class="header">`라고 써도 화면은 똑같이 보이지만,
`<div>`는 "여기에 뭔가가 있다"는 정보만 줄 뿐 그 역할은 알려주지 않습니다. `<header>`,
`<nav>`, `<main>`, `<footer>` 같은 시맨틱 태그는 스크린리더(시각장애인용 음성 브라우저)나
검색엔진이 "이 부분은 탐색 메뉴구나", "이 부분이 핵심 콘텐츠구나"를 자동으로 이해하게 해줍니다.

- `<nav>` 안의 각 링크는 `href="#about"`처럼 해당 섹션의 `id`를 가리키는 **앵커 링크**입니다.
  클릭하면 `html { scroll-behavior: smooth; }`(CSS) 덕분에 자동으로 부드럽게 스크롤됩니다.
- About 섹션의 프로필 이미지는 `alt="옥경만의 프로필 사진"`처럼 **의미 있는 대체 텍스트**를
  넣었습니다. (이미지가 깨지거나 스크린리더가 읽을 때 이 텍스트가 대신 읽힙니다) About 안에는
  자기소개 + 정보 목록(`about-info`) 아래로, 현재 진행 중인 교육 과정을 보여주는
  "Currently Learning"(`about-learning`) 목록도 함께 들어있습니다.
- Skills 섹션은 두 블록으로 나뉩니다: 미션에서 실제로 사용한 기술(HTML5/CSS3/JS/Git, `skills-grid`)과,
  보유 기술 전체를 카테고리별로 묶은 카드(Enterprise & Backend / Database / Cloud & DevOps /
  AI & Productivity, `stack-grid`)입니다. 후자는 기술 하나하나에 아이콘을 넣는 대신, 카테고리당
  아이콘 1개 + 태그 목록(`stack-tags`)으로 구성해서 수십 개 기술도 깔끔하게 나열되도록 했습니다.
- Contact 섹션의 입력창은 `<label for="email">` ↔ `<input id="email">`처럼 **id로 정확히
  매칭**해서, 라벨을 클릭해도 입력창에 포커스가 가도록 했습니다.
- `<script src="js/github.js" defer>`, `<script src="js/main.js" defer>`처럼 **defer 속성**으로
  연결해서, HTML 파싱이 끝난 뒤에 스크립트가 실행되도록 했습니다. (`onclick="..."` 같은 인라인
  이벤트 속성은 한 곳도 없습니다 — 이벤트는 전부 JS 파일 안의 `addEventListener`로만 연결했습니다.)

### 2. `css/style.css` — 변수, 레이아웃, 반응형

**(1) CSS 변수로 디자인 토큰 관리** (자세한 설명은 3단계 참고)

```css
:root { --color-bg: #ffffff; --color-text: #1e1e2f; --color-primary: #6c5ce7; }
[data-theme='dark'] { --color-bg: #121220; --color-text: #f1f1f6; }
```

**(2) Flexbox — 네비게이션** (자세한 설명은 3단계 참고)

```css
.navbar { display: flex; align-items: center; justify-content: space-between; }
```

**(3) Grid — Projects 카드 목록** (자세한 설명은 3단계 참고)

```css
.projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
```

**(4) 반응형 — 모바일 퍼스트 + 2개의 breakpoint** (자세한 설명은 3단계 참고)

```css
@media (min-width: 768px) {  /* 태블릿: 가로 네비게이션, 햄버거 숨김 */ }
@media (min-width: 1024px) { /* 데스크톱: 여백/폰트 크기 확대 */ }
```

**(5) 시각 효과**

```css
.btn:hover, .project-card:hover, .skill-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow);
}
```

버튼/카드에 `hover` 시 살짝 떠오르는 효과와 `transition`으로 부드러운 전환을 적용했습니다.

**(6) 보유 기술 스택 카드 (`.stack-card`, `.stack-tags`)**

```css
.stack-grid {
  display: grid;
  grid-template-columns: 1fr;            /* 모바일: 1열 */
}
@media (min-width: 768px) {
  .stack-grid { grid-template-columns: repeat(2, 1fr); } /* 태블릿 이상: 2열 */
}
.stack-tags {
  display: flex;
  flex-wrap: wrap;                        /* 태그가 많아지면 자동으로 줄바꿈 */
  gap: 0.5rem;
}
.stack-tags li {
  border-radius: 999px;                   /* 알약(pill) 모양 */
  padding: 0.3rem 0.8rem;
}
```

기술 이름이 몇 개가 될지 미리 알 수 없기 때문에, 고정된 열 개수가 아니라 `flex-wrap`으로
"줄이 꽉 차면 자동으로 다음 줄로 넘어가는" 태그 목록 형태로 만들었습니다.

### 3. `js/main.js` — 다크모드 · 햄버거 · 스크롤 UI · 폼 검사

이 파일의 모든 기능은 **"이벤트 → 상태 변경 → DOM 업데이트"** 패턴을 반복합니다.

**(1) 다크 모드 (상태: `theme`)**

```js
function applyTheme(theme) {               // 상태 → 렌더링
  if (theme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
  } else {
    document.body.removeAttribute('data-theme');
  }
}

themeToggleBtn.addEventListener('click', () => {   // 이벤트
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);              // 상태 저장(영속화)
  applyTheme(next);                                 // 화면 업데이트
});
```

페이지가 열릴 때도 `localStorage.getItem('theme')`로 저장된 값을 먼저 읽어서
`applyTheme()`를 호출하기 때문에, 새로고침해도 마지막으로 고른 테마가 유지됩니다.
(`localStorage` 자세한 설명은 4단계 참고)

**(2) 햄버거 메뉴**

```js
hamburgerBtn.addEventListener('click', () => {
  hamburgerBtn.classList.toggle('active'); // 버튼 모양(≡ → ✕)
  navMenu.classList.toggle('active');      // 메뉴 등장/퇴장
});
```

`classList.toggle`은 클래스가 있으면 빼고 없으면 더해주므로, "열림/닫힘"처럼 두 상태를
오가는 토글에 적합합니다. (`classList` 자세한 설명은 4단계 참고)

**(3) 스크롤 이벤트 (네비게이션 배경 + 맨 위로 버튼)**

```js
window.addEventListener('scroll', () => {
  if (window.scrollY > NAV_SCROLL_THRESHOLD) header.classList.add('scrolled');
  else header.classList.remove('scrolled');

  if (window.scrollY > SCROLL_TOP_THRESHOLD) scrollTopBtn.classList.add('visible');
  else scrollTopBtn.classList.remove('visible');
});
```

`window.scrollY`는 "지금 페이지가 맨 위에서 얼마나 내려왔는지(px)"를 알려주는 값입니다.
기준값(`60px`, `300px`)은 파일 상단에 상수로 빼뒀습니다.

**(4) 스크롤 등장 애니메이션 (Intersection Observer)** — 자세한 설명은 4단계 참고

```js
const fadeInObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeInObserver.unobserve(entry.target);
    }
  });
}, { threshold: FADE_IN_THRESHOLD }); // 0.2
```

**(5) 폼 유효성 검사 + 실제 전송 (상태: 각 필드의 에러 메시지 → 전송 중/성공/실패)**

```js
function validateField(input, errorId, validate) {
  const { message } = validate(input.value.trim()); // 값 검사
  if (message) { formGroup.classList.add('invalid'); errorEl.textContent = message; }
  else { formGroup.classList.remove('invalid'); errorEl.textContent = ''; }
  return !message;
}

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 기본 새로고침 동작 방지

  const isValid = validateField(nameInput,...) && validateField(emailInput,...) && validateField(messageInput,...);
  if (!isValid) return;

  const { value: name } = nameInput;         // 구조분해 할당
  const { value: email } = emailInput;

  submitBtn.disabled = true;                 // 상태: 전송 중
  submitBtn.textContent = '전송 중...';

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(contactForm),       // name/email/message를 자동 수집
    });
    if (!response.ok) throw new Error(`전송 실패: ${response.status}`);

    formSuccess.textContent = `${name}님, 메시지가 전송되었습니다! (${email})`; // 템플릿 리터럴
    contactForm.reset();
  } catch (error) {
    formSuccess.classList.add('form-error');
    formSuccess.textContent = '메시지 전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
  } finally {
    submitBtn.disabled = false;              // 상태: 전송 완료/실패 → 버튼 원상 복구
    submitBtn.textContent = 'Send';
  }
});
```

이메일은 정규식(`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`)으로 형식을 검사하고, `input` 이벤트로
타이핑할 때마다 에러가 실시간으로 사라지도록 했습니다. 유효성 검사를 통과하면 그제서야
Formspree로 실제 전송하며, 전송 중에는 버튼을 비활성화해 중복 제출을 막습니다.
(Formspree 연동 자세한 내용은 아래 "Contact 폼 실제 전송 설정" 참고)

### 4. `js/github.js` — GitHub API 연동

**(1) 상태 정의 — 하나의 `state` 객체로 통합**

```js
const state = {
  repos: [],            // API로 받은 저장소 전체
  activeLanguage: 'all', // 현재 선택된 언어 필터
};
```

변수 두 개(`repos`, `activeLanguage`)를 따로 두지 않고 `state`라는 객체 하나에 묶어뒀습니다.
이렇게 하면 "지금 이 화면의 상태가 뭐지?"를 알고 싶을 때 `state` 하나만 보면 되고,
값을 바꾸는 곳도 전부 `state.xxx = ...` 형태로 통일되어 변경 지점을 추적하기 쉬워집니다.

**(2) 상태별 렌더링 함수 (로딩 / 성공 / 에러 / 빈 상태)**

```js
function renderLoading() { projectsContainer.innerHTML = `<div class="spinner"></div>로딩 중...`; }
function renderError()   { /* "프로젝트를 불러올 수 없습니다" + 다시 시도 버튼 */ }
function renderEmpty()   { /* "표시할 프로젝트가 없습니다" */ }
function renderProjectList(list) {
  if (list.length === 0) { renderEmpty(); return; }
  const cardsHtml = list.map(({ name, description, html_url, stargazers_count, language }) => `
    <article class="project-card">
      <h3>${escapeHtml(name)}</h3>
      <p>${description ? escapeHtml(description) : '설명이 없는 프로젝트입니다.'}</p>
      ...
    </article>
  `).join('');
  projectsContainer.innerHTML = cardsHtml;
}
```

`map`으로 저장소 객체 배열을 카드 HTML 문자열 배열로 바꾸고, `join('')`으로 하나의 문자열로
합쳐서 `innerHTML`에 한 번에 넣습니다. (`map`/구조분해 할당/템플릿 리터럴 자세한 설명은 4단계 참고)

**왜 `name`, `description`을 그냥 넣지 않고 `escapeHtml()`을 거칠까요?**
`name`, `description`은 내 코드가 아니라 **GitHub API가 돌려준 값**입니다. 저장소 이름이나
설명은 (이론상) 누구든 자유롭게 지을 수 있는 텍스트라서, 만약 그 안에 `<script>...</script>`
같은 HTML 태그가 들어있는데 이를 그대로 `innerHTML`에 넣으면 그 태그가 "진짜 HTML"로
해석되어 실행될 수 있습니다(이런 공격을 **XSS, 크로스사이트 스크립팅**이라고 합니다).
`escapeHtml()`은 `<`, `>` 같은 특수문자를 `&lt;`, `&gt;`처럼 "글자 그대로 보이는" 형태로
바꿔서, 외부에서 받아온 값은 항상 순수한 텍스트로만 표시되도록 막아주는 안전장치입니다.

```js
function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = String(value ?? ''); // 텍스트로 "만" 넣고
  return div.innerHTML;                  // 그 결과를 HTML 문자열로 꺼낸다 (특수문자가 이스케이프됨)
}
```

원칙: **내가 직접 쓴 고정 텍스트는 그대로 둬도 되지만, 외부(API, 사용자 입력 등)에서 받아온
값을 `innerHTML`에 넣을 때는 항상 한 번 이스케이프를 거친다.**

**(3) API 호출 (fetch + async/await + try/catch)** — 자세한 설명은 4단계 "택배 비유" 참고

```js
async function loadRepos() {
  renderLoading();                                    // 1) 로딩 상태
  try {
    const response = await fetch(GITHUB_API_URL);
    if (!response.ok) throw new Error(`GitHub API 오류: ${response.status}`); // 403 등
    const data = await response.json();
    state.repos = data;
    renderFilterBar(state.repos);
    renderProjectList(state.repos);                    // 2) 성공/빈 상태
  } catch (error) {
    renderError();                                     // 3) 에러 상태 (+ 다시 시도 버튼)
  }
}
loadRepos();
```

`response.ok`가 false인 경우(레이트 리밋 403 포함)를 직접 에러로 던져서, 네트워크 자체
실패와 동일하게 `catch`에서 처리되도록 통일했습니다. 에러 화면의 "다시 시도" 버튼은 클릭
시 `loadRepos()`를 다시 호출합니다.

**(4) 언어 필터 (보너스, `filter` 활용 + 이벤트 위임)**

```js
const languages = list.map((repo) => repo.language).filter((lang) => lang !== null);
const uniqueLanguages = [...new Set(languages)]; // 중복 제거

// 버튼 하나하나가 아니라, 부모(filterBar)에 리스너를 "딱 한 번만" 건다 (이벤트 위임)
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return; // 버튼이 아닌 곳을 클릭했으면 무시

  state.activeLanguage = button.dataset.lang;                 // 상태 변경
  const filtered = state.activeLanguage === 'all'
    ? state.repos
    : state.repos.filter((repo) => repo.language === state.activeLanguage); // 필터링
  renderProjectList(filtered);                                 // 화면 업데이트
});
```

**쉬운 설명:** `new Set(배열)`은 "중복을 자동으로 제거해주는 특수한 상자"입니다.
`[...Set객체]`처럼 `...`(스프레드 연산자)를 앞에 붙이면 다시 평범한 배열로 꺼낼 수 있습니다.
`button.dataset.lang`은 HTML의 `data-lang="JavaScript"` 속성값을 JS에서 읽는 방법입니다.

**왜 버튼마다 `addEventListener`를 걸지 않고 부모(`filterBar`)에 하나만 걸까요? (이벤트 위임)**
언어 필터 버튼들은 `renderFilterBar()`가 실행될 때마다 `innerHTML`로 통째로 다시 만들어집니다.
만약 각 버튼에 개별적으로 `addEventListener`를 걸어두면, 다시 그려질 때마다 "새 버튼 + 새
리스너"가 반복해서 쌓일 위험이 있고 관리도 번거롭습니다. 대신 버튼들을 감싸는 부모 요소
(`filterBar`)에 클릭 리스너를 **딱 한 번만** 걸어두면 됩니다. 클릭 이벤트는 자식 → 부모 순서로
"버블링(bubbling)"되어 올라오기 때문에, 자식 버튼을 클릭해도 부모의 리스너가 감지할 수 있습니다.
`event.target`은 실제로 클릭된 요소이고, `.closest('.filter-btn')`은 "클릭된 지점부터 가장
가까운 `.filter-btn` 조상(또는 자기 자신)을 찾아줘"라는 뜻입니다. 이 방식을 **이벤트 위임(event
delegation)**이라고 하며, 요소가 동적으로 추가·삭제되는 목록(필터 버튼, 할 일 목록 등)에서 특히
유용합니다.

---

## 기준값 (자유롭게 변경 가능, `js/main.js` 상단에서 조정)

| 기능 | 기준값 |
|---|---|
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 스크롤 애니메이션(Intersection Observer) threshold | 0.2 |

## GitHub API 관련 참고사항

- `js/github.js` 상단의 `GITHUB_USERNAME`은 `okman82`로 설정되어 있어, 본인 GitHub 저장소 목록이 표시됩니다.
- 인증 없이 호출 시 시간당 60회 호출 제한(레이트 리밋)이 있습니다. 짧은 시간 내 반복 새로고침을 피하세요.
- 레이트 리밋 초과(403 응답) 시 에러 상태 UI("프로젝트를 불러올 수 없습니다" + 다시 시도 버튼)가 표시됩니다.

## Contact 폼 실제 전송 설정 (Formspree, 보너스 과제)

**현재 상태: 설정 완료.** [js/main.js](js/main.js)의 `FORMSPREE_ENDPOINT`에는 본인 명의로 발급받은
실제 Formspree 주소(`https://formspree.io/f/mvkrkzov`)가 들어있어, Contact 폼에서 제출하면
실제로 이메일이 전송됩니다. (테스트 제출 → 200 OK 응답 → 성공 메시지 표시까지 확인함)

아래는 이 값을 처음 설정했던 절차이며, 이 프로젝트를 복제해서 본인 메일함으로 받고 싶을 때
참고하는 **일반 가이드**입니다.

1. [formspree.io](https://formspree.io)에서 무료 계정을 직접 가입합니다. (가입/결제는 본인이 직접 진행해야 합니다)
2. 로그인 후 "New Form"으로 폼을 하나 만들고, 메일을 받을 본인 이메일을 연결합니다.
3. 생성된 폼의 **Endpoint 주소**(`https://formspree.io/f/abcdwxyz` 형태)를 복사합니다.
4. `js/main.js` 상단의 아래 줄을 복사한 주소로 교체합니다.
   ```js
   const FORMSPREE_ENDPOINT = 'https://formspree.io/f/your_form_id'; // ← 여기를 교체
   ```
5. Formspree가 처음 받는 제출 1건은 "이메일 인증" 확인 메일을 보냅니다. 그 메일의 확인 링크를
   한 번 눌러줘야, 그 다음부터 들어오는 제출 건들이 실제로 본인 메일함에 도착합니다.
6. 저장 후 Contact 폼에서 테스트 제출을 해보고, 본인 메일함에서 수신을 확인합니다.

동작 방식은 폼 제출(`submit`) 시 `fetch(FORMSPREE_ENDPOINT, { method: 'POST', body: new FormData(contactForm) })`로
입력값을 Formspree 서버에 전송하고, 응답이 성공(`response.ok`)이면 성공 메시지를, 실패하면
("메시지 전송에 실패했습니다") 에러 메시지를 보여주는 구조입니다. 전송 중에는 버튼이 비활성화되고
"전송 중..."으로 바뀌어 중복 클릭을 막습니다. (무료 플랜은 월 50건까지 전송 가능)

## 실행 방법 (로컬 개발)

1. VS Code에서 프로젝트 폴더를 엽니다.
2. "Live Server" 확장을 설치합니다.
3. `index.html`을 우클릭 → `Open with Live Server`로 실행합니다.

## 배포 URL

- GitHub 저장소: https://github.com/okman82/AI_SW_Basic_E1-1
- 배포된 사이트(GitHub Pages): https://okman82.github.io/AI_SW_Basic_E1-1/

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
|---|---|---|
| ![데스크톱 화면](images/screenshot-desktop.png) | ![모바일 화면](images/screenshot-mobile.png) | ![다크 모드 화면](images/screenshot-dark.png) |
