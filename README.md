# 고혜숙의 웹 개발 포트폴리오

코디세이 올인원 과정 **나를 소개하는 웹페이지 처음부터 만들기** 미션 결과물입니다. 소개, 학습 중인 기술, GitHub 프로젝트와 문의 폼을 담았습니다.

- 저장소 — [KoHyeSook-56/my-portfolio](https://github.com/KoHyeSook-56/my-portfolio)
- GitHub Pages — [고혜숙의 웹 개발 포트폴리오](https://kohyesook-56.github.io/my-portfolio/)

## 사용 기술과 파일 구성

- HTML5 — `index.html`에서 `header`, `nav`, `main`, `section`, `footer`로 페이지의 역할을 나타냅니다. API로 만든 프로젝트 카드는 독립적인 `article`입니다.
- CSS3 — `css/style.css`에서 CSS 변수로 색상·폰트·간격을 관리합니다. 내비게이션은 한 방향으로 정렬하는 Flexbox, 프로젝트는 행과 열로 배치하는 Grid를 사용합니다. 모바일 기본 스타일에 768px과 1024px의 규칙을 추가합니다.
- JavaScript (ES6+) — `js/main.js`에서 `querySelector`와 `querySelectorAll`로 요소를 선택하고 `addEventListener`로 클릭·입력·제출·스크롤 이벤트를 연결합니다.
- 이미지 — `images/`에 공개 GitHub 프로필 이미지와 검수 스크린샷을 저장합니다.

## 로컬 실행

1. VS Code에서 이 저장소 폴더를 엽니다.
2. 확장 목록에 **Live Server**(`ritwickdey.LiveServer`)가 있는지 확인합니다.
3. `index.html`을 우클릭해 **Open with Live Server**를 선택하고 [로컬 미리보기](http://127.0.0.1:5500/)를 엽니다. 주소와 포트는 `.vscode/settings.json`에 설정되어 있습니다.

## 이벤트에서 화면이 바뀌는 과정

| 이벤트 | 상태 변화와 화면 업데이트 |
| --- | --- |
| 테마 버튼 클릭 | 테마 값을 바꾸고 `localStorage`에 저장합니다. `data-theme`과 버튼의 표시를 갱신합니다. 선택을 저장하기 전에는 시스템 테마를 따릅니다. |
| 프로젝트 최초 로드 또는 재시도 | 로딩을 표시한 후 `fetch`와 `async/await`로 저장소를 조회합니다. 성공하면 카드를, 빈 응답이면 안내를, HTTP 오류나 네트워크 실패면 안내와 재시도 버튼을 표시합니다. |
| 폼 입력 또는 제출 | 필드별 유효성 상태를 갱신하고 입력란 아래 오류를 표시합니다. 제출 이벤트는 `preventDefault()`로 처리합니다. 모든 값이 유효하면 입력란을 비우고 성공 메시지를 표시합니다. |

프로젝트는 [GitHub 공개 저장소 API](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user)에서 최근 업데이트 순으로 최대 12개를 불러옵니다. 카드 함수는 구조 분해 할당으로 저장소 이름·설명·언어·별 개수를 꺼내고, 템플릿 리터럴로 카드 HTML을 만듭니다. `map`은 저장소 배열을 카드 목록으로 바꾸고 `forEach`는 여러 요소에 같은 처리를 적용합니다. 인증 없이 호출하므로 GitHub가 호출을 제한하면 오류 상태가 표시됩니다.

폼은 프론트엔드 유효성 검사를 실습하기 위한 기능이며 실제 메시지를 전송하지 않습니다.

## 반응형과 스크롤 기준

- **768px 미만**에서 햄버거 메뉴를 표시합니다. **768px 이상**에서는 메뉴를 펼치고, **1024px 이상**에서 여백과 열 간격을 넓힙니다.
- 스크롤 위치가 **60px 이상**이면 헤더 배경이 바뀌고, **300px 이상**이면 맨 위로 버튼이 나타납니다.
- **Intersection Observer 임계값은 0.2**이며, 섹션이 뷰포트에 들어올 때 처음 한 번만 전환 효과를 적용합니다. 기기의 모션 줄이기 설정이 켜져 있으면 스크롤과 섹션 전환 애니메이션을 줄입니다.

## 스크린샷

| 데스크톱 (1440px) | 모바일 (390px) | 다크 모드 (1440px) |
| --- | --- | --- |
| [![데스크톱 화면](images/screenshots/desktop.png)](images/screenshots/desktop.png) | [![모바일 화면](images/screenshots/mobile.png)](images/screenshots/mobile.png) | [![다크 모드 화면](images/screenshots/dark.png)](images/screenshots/dark.png) |
