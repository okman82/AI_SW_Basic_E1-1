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

## 폴더 구조

```
mission1-1_new/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js      # 다크모드, 햄버거 메뉴, 스크롤 UI, 폼 유효성 검사
│   └── github.js    # GitHub API 연동, 로딩/성공/에러/빈 상태 렌더링
├── images/
│   └── profile-placeholder.svg
└── README.md
```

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

## 기준값 (자유롭게 변경 가능, `js/main.js` 상단에서 조정)

| 기능 | 기준값 |
|---|---|
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 맨 위로 버튼 표시 | 스크롤 300px 이상 |
| 스크롤 애니메이션(Intersection Observer) threshold | 0.2 |

## GitHub API 관련 참고사항

- `js/github.js` 상단의 `GITHUB_USERNAME` 값을 본인의 GitHub 아이디로 변경해야 실제 본인 저장소가 표시됩니다. (현재는 테스트용 `octocat` 계정으로 설정되어 있습니다.)
- 인증 없이 호출 시 시간당 60회 호출 제한(레이트 리밋)이 있습니다. 짧은 시간 내 반복 새로고침을 피하세요.
- 레이트 리밋 초과(403 응답) 시 에러 상태 UI("프로젝트를 불러올 수 없습니다" + 다시 시도 버튼)가 표시됩니다.

## 실행 방법 (로컬 개발)

1. VS Code에서 프로젝트 폴더를 엽니다.
2. "Live Server" 확장을 설치합니다.
3. `index.html`을 우클릭 → `Open with Live Server`로 실행합니다.

## 배포 URL

- GitHub 저장소: (배포 후 이곳에 저장소 URL을 적어주세요)
- 배포된 사이트(GitHub Pages): (배포 후 이곳에 URL을 적어주세요)

## 스크린샷

- 데스크톱: (스크린샷 추가 예정)
- 모바일: (스크린샷 추가 예정)
- 다크 모드: (스크린샷 추가 예정)
