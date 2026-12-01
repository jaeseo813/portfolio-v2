// 프로젝트 목록과 태그 필터
//
//   Project       프로젝트 하나. 만들 때 값을 검사하고, 만든 뒤에는 바뀌지 않는다.
//   ProjectBoard  프로젝트 목록 + 지금 고른 태그. 목록과 선택에 대한 규칙을 지킨다.
//   renderProjectBoard(board)  board에게 물어본 결과를 HTML 문자열로 만드는 함수.


/* ---------- Project: 프로젝트 하나 ---------- */
// 불변식: 이름은 공백이 아니고, 태그는 1개 이상이다.
class Project {
  constructor(data) {
    // 생성자 관문: 검사를 모두 통과해야 값을 저장한다.
    if (!data.name || data.name.trim() === "") {
      throw new Error("프로젝트 이름이 비어 있습니다");
    }
    if (!data.tags || data.tags.length === 0) {
      throw new Error(data.name + ": 태그가 1개 이상 필요합니다");
    }

    this.name = data.name;
    this.tagline = data.tagline || "";
    this.period = data.period || "";
    this.role = data.role || "";
    this.link = data.link || null;

    // copy in: slice()로 배열을 복사해 둔다. 원본 data가 바뀌어도 영향이 없다.
    this.tags = data.tags.slice();
    this.stack = (data.stack || []).slice();
    this.points = (data.points || []).slice();

    Object.freeze(this);   // 만든 뒤에는 값을 바꿀 수 없다 (Python의 frozen dataclass와 비슷)
  }

  hasTag(tag) {
    return this.tags.includes(tag);
  }
}


/* ---------- ProjectBoard: 프로젝트 목록 + 선택된 태그 ---------- */
// 불변식: 같은 이름의 프로젝트는 하나뿐이다.
//         선택된 태그는 null(전체) 이거나, 목록에 실제로 있는 태그다.
class ProjectBoard {
  #projects = [];       // # = private. 바깥에서 board.#projects 로 접근할 수 없다
  #selectedTag = null;  // null = 전체 보기

  add(project) {
    for (const p of this.#projects) {
      if (p.name === project.name) {
        throw new Error(project.name + ": 이미 등록된 프로젝트입니다");
      }
    }
    this.#projects.push(project);   // 검사를 통과한 뒤에만 바꾼다
  }

  select(tag) {
    if (tag !== null && !this.allTags().includes(tag)) {
      throw new Error("없는 태그입니다: " + tag);   // 거부하면 이전 선택이 그대로 남는다
    }
    this.#selectedTag = tag;
  }

  getSelectedTag() {
    return this.#selectedTag;
  }

  getSize() {
    return this.#projects.length;
  }

  allTags() {
    const tags = [];
    for (const p of this.#projects) {
      for (const t of p.tags) {
        if (!tags.includes(t)) {
          tags.push(t);
        }
      }
    }
    return tags;
  }

  // snapshot out: 내부 배열이 아니라 새 배열을 만들어 돌려준다
  visibleProjects() {
    const result = [];
    for (const p of this.#projects) {
      if (this.#selectedTag === null || p.hasTag(this.#selectedTag)) {
        result.push(p);
      }
    }
    return result;
  }
}


/* ---------- 화면: board 상태 → HTML 문자열 ---------- */
// 자기 상태 없이 board에게 묻기만 하므로 클래스 대신 함수로 두었다.

// 글자 안의 < > & " 를 HTML 문자로 바꿔서, 데이터가 태그로 해석되지 않게 한다
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTagButton(board, tag, label) {
  let className = "pf-tag";
  if (board.getSelectedTag() === tag) {
    className = "pf-tag on";   // 선택된 버튼은 색을 칠한다
  }
  let value = "";              // "전체" 버튼(tag = null)은 빈 값
  if (tag !== null) {
    value = escapeHtml(tag);
  }
  return `<button class="${className}" data-tag="${value}">${escapeHtml(label)}</button>`;
}

function renderCard(p) {
  let html = `<article class="d-proj" data-name="${escapeHtml(p.name)}">`;
  html += `<header><h4>${escapeHtml(p.name)}</h4><span class="muted">${escapeHtml(p.period)}</span></header>`;
  html += `<p class="d-tagline">${escapeHtml(p.tagline)} <span class="d-rolechip">${escapeHtml(p.role)}</span></p>`;

  html += `<ul>`;
  for (const point of p.points) {
    html += `<li>${escapeHtml(point)}</li>`;
  }
  html += `</ul>`;

  html += `<div class="chips small">`;
  for (const tech of p.stack) {
    html += `<span>${escapeHtml(tech)}</span>`;
  }
  html += `</div>`;

  if (p.link) {
    html += `<a class="d-link" href="${escapeHtml(p.link)}" target="_blank" rel="noopener">GitHub →</a>`;
  }
  return html + `</article>`;
}

function renderProjectBoard(board) {
  const shown = board.visibleProjects();

  // 1. 태그 버튼 줄
  let html = `<div class="pf-bar">`;
  html += renderTagButton(board, null, "전체");
  for (const tag of board.allTags()) {
    html += renderTagButton(board, tag, tag);
  }
  html += `<span class="pf-count">${board.getSize()}개 중 ${shown.length}개</span></div>`;

  // 2. 카드 목록 (없으면 안내 문구)
  if (shown.length === 0) {
    return html + `<p class="pf-empty">표시할 프로젝트가 없습니다.</p>`;
  }
  html += `<div class="d-projects">`;
  for (const p of shown) {
    html += renderCard(p);
  }
  return html + `</div>`;
}


// Node 테스트에서 require() 할 수 있게 내보낸다 (브라우저에서는 실행되지 않음)
if (typeof module !== "undefined") {
  module.exports = { Project, ProjectBoard, renderProjectBoard };
}
