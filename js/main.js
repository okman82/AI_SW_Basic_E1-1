/* =========================================================
   main.js
   역할: 다크모드, 햄버거 메뉴, 스크롤 관련 UI, 폼 유효성 검사
   패턴: "사용자 이벤트 → 상태 변경 → DOM 업데이트" 를 각 기능마다 반복
========================================================= */

/* ---------------------------------------------------------
   0. 자주 쓰는 요소 모아두기 (querySelector)
--------------------------------------------------------- */
const header = document.querySelector('#header');
const themeToggleBtn = document.querySelector('#theme-toggle');
const hamburgerBtn = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const scrollTopBtn = document.querySelector('#scroll-top');
const contactForm = document.querySelector('#contact-form');

/* 스크롤 관련 기준값 (요구사항: README에 명시해야 함) */
const NAV_SCROLL_THRESHOLD = 60; // 네비게이션 배경 변경 기준
const SCROLL_TOP_THRESHOLD = 300; // 맨위로 버튼 표시 기준
const FADE_IN_THRESHOLD = 0.2; // Intersection Observer 임계값

/* =========================================================
   1. 다크 모드 (상태: theme = 'light' | 'dark')
   - 로컬스토리지에 저장 → 새로고침해도 유지
========================================================= */

// 상태를 화면에 반영하는 함수 (상태 → 렌더링)
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    document.body.removeAttribute('data-theme');
    themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
}

// 페이지를 열었을 때 적용할 테마를 정한다
// 1순위: localStorage에 사용자가 직접 고른 값이 있으면 그 값
// 2순위: 저장된 값이 없으면, OS/브라우저의 "어두운 모드" 설정(prefers-color-scheme)을 따른다
const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const savedTheme = localStorage.getItem('theme') || (systemPrefersDark ? 'dark' : 'light');
applyTheme(savedTheme);

// 이벤트: 버튼 클릭 → 상태 변경 → 저장 → 렌더링
themeToggleBtn.addEventListener('click', () => {
  const currentTheme = document.body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

  localStorage.setItem('theme', nextTheme); // 상태 저장
  applyTheme(nextTheme); // 화면 업데이트
});

/* =========================================================
   2. 햄버거 메뉴 토글 (모바일 전용)
========================================================= */
hamburgerBtn.addEventListener('click', () => {
  const isOpen = hamburgerBtn.classList.toggle('active');
  navMenu.classList.toggle('active');
  // 스크린리더에게 "이 버튼이 지금 메뉴를 펼친 상태인지"를 알려준다
  hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
});

// 메뉴의 링크를 클릭하면 메뉴를 자동으로 닫아준다 (모바일 UX)
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    hamburgerBtn.classList.remove('active');
    navMenu.classList.remove('active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  });
});

/* =========================================================
   3. 스크롤에 따른 UI 변화
   - 네비게이션 배경색 변경
   - 맨 위로 버튼 표시/숨김
========================================================= */
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // 3-1. 네비게이션 배경
  if (scrollY > NAV_SCROLL_THRESHOLD) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  // 3-2. 맨 위로 버튼
  if (scrollY > SCROLL_TOP_THRESHOLD) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
});

// 맨 위로 버튼 클릭 시 최상단으로 스무스 스크롤
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* =========================================================
   4. 타이핑 효과 (Hero 섹션)
   - Hero의 역할 문구를 타자기처럼 한 글자씩 보여준다
========================================================= */
const typingText = document.querySelector('#typing-text');
const HERO_ROLE_TEXT = 'Developer · AI Builder';
const TYPING_SPEED = 100; // 한 글자당 ms

// 재귀적으로 한 글자씩 textContent에 추가 (다 쓰면 멈춤)
function typeText(text, index = 0) {
  if (index >= text.length) return;
  typingText.textContent += text.charAt(index);
  setTimeout(() => typeText(text, index + 1), TYPING_SPEED);
}

typeText(HERO_ROLE_TEXT);

/* =========================================================
   5. 스크롤 애니메이션 (Intersection Observer)
   - .fade-in 요소가 화면에 보이면 .visible 클래스를 추가
========================================================= */
const fadeInTargets = document.querySelectorAll('.fade-in');

const fadeInObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeInObserver.unobserve(entry.target); // 한 번 보이면 더 지켜볼 필요 없음
      }
    });
  },
  { threshold: FADE_IN_THRESHOLD }
);

fadeInTargets.forEach((target) => fadeInObserver.observe(target));

/* =========================================================
   6. 문의 폼 유효성 검사
   상태: { name, email, message } 각각의 에러 메시지
========================================================= */

// 폼 안의 입력 요소들
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');
const formSuccess = document.querySelector('#form-success');
const submitBtn = contactForm.querySelector('button[type="submit"]');

/* 보너스: 폼 실제 전송 (Formspree)
   https://formspree.io 에서 무료 계정을 만들고 Form을 생성하면
   "https://formspree.io/f/xxxxxxxx" 형태의 주소를 발급해줍니다.
   그 주소를 아래 상수에 넣으면 실제로 이메일이 전송됩니다. */
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mvkrkzov';

// 간단한 이메일 형식 검사용 정규식
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 하나의 필드를 검사하고, 에러 메시지를 보여주거나 지우는 함수
function validateField(input, errorId, validate) {
  const errorEl = document.querySelector(`#${errorId}`);
  const formGroup = input.closest('.form-group');
  const { message } = validate(input.value.trim());

  if (message) {
    formGroup.classList.add('invalid');
    errorEl.textContent = message;
  } else {
    formGroup.classList.remove('invalid');
    errorEl.textContent = '';
  }

  return !message; // 유효하면 true
}

function validateName(value) {
  if (!value) return { message: '이름을 입력해주세요.' };
  return { message: '' };
}

function validateEmail(value) {
  if (!value) return { message: '이메일을 입력해주세요.' };
  if (!EMAIL_REGEX.test(value)) return { message: '이메일 형식이 올바르지 않습니다.' };
  return { message: '' };
}

function validateMessage(value) {
  if (!value) return { message: '메시지를 입력해주세요.' };
  return { message: '' };
}

// 입력할 때마다 실시간으로 에러를 지워주는 UX (input 이벤트)
nameInput.addEventListener('input', () => validateField(nameInput, 'name-error', validateName));
emailInput.addEventListener('input', () => validateField(emailInput, 'email-error', validateEmail));
messageInput.addEventListener('input', () => validateField(messageInput, 'message-error', validateMessage));

// 제출(submit) 이벤트: 기본 동작(새로고침)을 막고, 직접 검사한 뒤 Formspree로 전송한다
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 기본 동작 방지

  const isNameValid = validateField(nameInput, 'name-error', validateName);
  const isEmailValid = validateField(emailInput, 'email-error', validateEmail);
  const isMessageValid = validateField(messageInput, 'message-error', validateMessage);

  const isFormValid = isNameValid && isEmailValid && isMessageValid;

  if (!isFormValid) {
    formSuccess.textContent = '';
    // 접근성: 위에서부터 검사한 순서대로, 처음 걸린 오류 필드로 포커스를 옮겨준다
    if (!isNameValid) nameInput.focus();
    else if (!isEmailValid) emailInput.focus();
    else if (!isMessageValid) messageInput.focus();
    return;
  }

  // 구조분해 할당으로 입력값 추출 (ES6+)
  const { value: name } = nameInput;
  const { value: email } = emailInput;

  // 상태: 전송 중 → 버튼 비활성화 + 텍스트 변경 (중복 클릭 방지)
  submitBtn.disabled = true;
  submitBtn.textContent = '전송 중...';
  formSuccess.classList.remove('form-error');
  formSuccess.textContent = '';

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(contactForm), // name/email/message input의 name 속성 기준으로 자동 수집
    });

    if (!response.ok) {
      throw new Error(`전송 실패: ${response.status}`);
    }

    formSuccess.textContent = `${name}님, 메시지가 전송되었습니다! (${email})`;
    contactForm.reset();
  } catch (error) {
    console.error(error);
    formSuccess.classList.add('form-error');
    formSuccess.textContent = '메시지 전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
  } finally {
    // 상태: 전송 완료/실패 → 버튼 원상 복구
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send';
  }
});
