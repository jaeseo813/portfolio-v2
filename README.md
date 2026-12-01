# 포트폴리오 개선: 프로젝트 목록을 객체로 관리하기

- **실행 페이지**: https://jaeseo813.github.io/portfolio-v2/ (맨 위 "그냥 포트폴리오 보기" → PROJECTS의 태그 버튼)
- **1차 과제 사이트**: https://jaeseo813.github.io
- **개선 전후 비교**: [개선 전 `d482f05` ↔ 현재 `main`](https://github.com/jaeseo813/portfolio-v2/compare/d482f05...main)

```bash
python3 -m http.server 8000   # 페이지 실행 → http://localhost:8000
node --test                   # 테스트 12개 실행
```

핵심 코드는 [`js/projects.js`](js/projects.js)이고, 테스트는 [`tests/projects.test.js`](tests/projects.test.js)입니다.

## 1. 무엇을 왜 바꿨나

**개선 전**: `app.js`가 `data.js`의 프로젝트 배열을 그대로 HTML 문자열로 만들었습니다. 이름이 비어 있어도 그대로 표시되었고, 검사할 곳도 없었습니다. 목록을 걸러 볼 방법도 없었습니다.

**개선 후**: 프로젝트를 `Project` 객체로 만들고, 목록과 선택 상태를 `ProjectBoard`가 관리합니다. 그 위에 **태그 필터**(전체 / Backend / Security / Frontend)를 추가했습니다.

## 2. 객체와 불변식

| | `Project` | `ProjectBoard` |
|---|---|---|
| 상태 | 이름, 기간, 역할, 기술, 태그, 링크 | 프로젝트 목록 `#projects`, 선택된 태그 `#selectedTag` |
| 동작 | `hasTag(tag)` | `add(project)`, `select(tag)`, `visibleProjects()`, `allTags()`, `getSelectedTag()`, `getSize()` |
| 불변식 | 이름은 공백이 아니다 / 태그는 1개 이상 | 같은 이름은 하나뿐이다 / 선택된 태그는 `null`(전체)이거나 목록에 있는 태그다 |

화면을 그리는 `renderProjectBoard(board)`는 **클래스가 아니라 함수**입니다. 자기 상태 없이 board에게 묻고 HTML만 만들기 때문입니다.

### 협력: "Backend" 버튼을 누르면

```
클릭 ─► app.js:   board.select("Backend")
                    └─ ProjectBoard: 목록에 있는 태그인가? → 예 → #selectedTag 변경
        app.js:   renderProjectBoard(board)
                    └─ board.visibleProjects()
                         └─ 각 Project에게 hasTag("Backend")?  → [TeamUp, OOPS]
        화면:     카드 2개, "4개 중 2개"
```

## 3. 적용한 개념 (Week 02)

- **생성자 관문**: `Project` 생성자가 이름과 태그를 먼저 검사하고, 모두 통과해야 값을 저장합니다. 그래서 "만들어진 `Project`는 항상 올바르다"가 성립합니다.
- **실패 원자성**: `add`와 `select`는 검사를 모두 끝낸 뒤에만 상태를 바꿉니다. 거부되면 예외를 던지고 상태는 그대로입니다.
- **private 필드**: `#projects`와 `#selectedTag`는 바깥에서 직접 바꿀 수 없습니다. 반드시 `add`와 `select`를 거치므로 규칙을 우회할 수 없습니다.
- **copy in / snapshot out**: `Project`는 받은 배열을 복사해서 저장합니다. `visibleProjects()`는 내부 배열이 아니라 새 배열을 돌려줍니다.
- **불변 값 객체**: `Project`는 `Object.freeze`로 만든 뒤 바뀌지 않습니다. 수업의 `PlanEntry`(record / frozen dataclass)와 같은 역할입니다. 그래서 board가 Project를 공유해도 바깥에서 값이 바뀔 걱정이 없습니다.
- **상속은 쓰지 않았습니다.** 프로젝트 종류가 하나뿐이라 부모 클래스가 필요 없습니다.

## 4. 설계 결정

1. **선택된 태그를 화면이 아니라 `ProjectBoard`가 갖는다.** "없는 태그는 고를 수 없다"는 규칙은 태그 목록을 아는 객체가 지켜야 합니다. 또 미션을 풀 때마다 화면이 통째로 다시 그려져도 선택이 남아 있습니다.
2. **잘못된 데이터는 생성자에서 예외를 던지고, `app.js`는 그 항목만 건너뛴다.** 규칙은 `Project`가 지키고, 잘못된 항목 하나 때문에 페이지 전체가 멈추지 않게 하는 것은 호출하는 쪽이 정합니다.

## 5. 동작 확인 (`node --test`: 12개 통과)

| # | 조건 | 예상 결과 | 확인 |
|---|---|---|---|
| 1 | 처음 상태 | 전체 3개 | 통과 |
| 2 | `select("Backend")` | TeamUp, OOPS | 통과 |
| 3 | Backend → `select(null)` | 원래 3개, 원래 순서 | 통과 |
| 4 | 이름 `"   "` | 생성 거부 | 통과 |
| 5 | 태그 `[]` | 생성 거부 | 통과 |
| 6 | 같은 이름 add | 거부, 개수 3 유지, 새 태그도 안 생김 | 통과 |
| 7 | Frontend 선택 후 `select("Rust")` | 거부, Frontend 유지 | 통과 |
| 8 | 받은 배열의 길이를 0으로 만듦 | 보드는 3개 그대로 | 통과 |
| 9 | 원본 data 배열 수정, `p.name` 변경 시도 | Project 값 그대로 | 통과 |
| 10 | 빈 보드 렌더링 | "표시할 프로젝트가 없습니다" | 통과 |
| 11 | AI 태그 프로젝트 추가 후 AI 선택 | AI 버튼 생김, "4개 중 1개" | 통과 |
| 12 | 실제 `data.js` | 4개 모두 등록 | 통과 |

**브라우저 확인**: 실행 페이지에서 Frontend → 전체 → Security 순서로 눌렀습니다. 각각 [Prome, unibiz] → [4개 전부] → [TeamUp]이 표시되었습니다.

**유지된 기존 동작**: 미션 5개, "그냥 포트폴리오 보기", 카드 모양과 내용은 개선 전과 같습니다.

**새 프로젝트를 추가하는 방법**: `data.js`의 `projects`에 `{ name, tags, ... }` 하나만 추가하면 됩니다. 새 태그를 쓰면 버튼도 자동으로 생깁니다.

## 6. 이점·비용·한계

- **이점**: 규칙이 두 클래스 안에만 있어서, 잘못된 데이터가 화면까지 가지 않습니다. DOM 없이 Node로 테스트할 수 있습니다.
- **비용**: 코드 파일이 하나 늘었습니다(`projects.js`, 주석 포함 약 170줄).
- **한계**: 태그는 하나만 고를 수 있습니다. 새로고침하면 선택이 초기화됩니다. 기간 형식은 검사하지 않습니다.

## 참고

외부 코드나 템플릿은 사용하지 않았습니다. 폰트는 Google Fonts를, 테스트는 Node.js 내장 `node:test`를 사용했습니다. 설계 개념은 수업 자료 *OOP Week 02: Encapsulation and Object Invariants*를 참고했습니다.
