// 실행: node --test
// 각 테스트는 "결과(성공/거부)"와 "그 뒤의 상태"를 따로 확인한다.
const test = require("node:test");
const assert = require("node:assert/strict");
const { Project, ProjectBoard, renderProjectBoard } = require("../js/projects.js");

// 테스트용 보드: Backend 2개, Frontend 1개
function makeBoard() {
  const board = new ProjectBoard();
  board.add(new Project({ name: "TeamUp", tags: ["Backend", "Security"] }));
  board.add(new Project({ name: "OOPS", tags: ["Backend"] }));
  board.add(new Project({ name: "Prome", tags: ["Frontend"] }));
  return board;
}
// 프로젝트 배열 → 이름 배열 (비교하기 쉽게)
function names(projects) {
  const result = [];
  for (const p of projects) result.push(p.name);
  return result;
}


/* ---------- 정상 동작 ---------- */
test("1. 처음에는 전체 3개가 보인다", function () {
  const board = makeBoard();
  assert.equal(board.getSelectedTag(), null);
  assert.deepEqual(names(board.visibleProjects()), ["TeamUp", "OOPS", "Prome"]);
});

test("2. Backend를 고르면 TeamUp, OOPS만 보인다", function () {
  const board = makeBoard();
  board.select("Backend");
  assert.deepEqual(names(board.visibleProjects()), ["TeamUp", "OOPS"]);
});

test("3. 전체(null)로 돌리면 원래 3개가 원래 순서로 돌아온다", function () {
  const board = makeBoard();
  board.select("Backend");
  board.select(null);
  assert.deepEqual(names(board.visibleProjects()), ["TeamUp", "OOPS", "Prome"]);
});


/* ---------- 거부 (생성자 관문) ---------- */
test("4. 이름이 공백이면 Project를 만들 수 없다", function () {
  assert.throws(function () { new Project({ name: "   ", tags: ["Backend"] }); }, /이름이 비어/);
});

test("5. 태그가 없으면 Project를 만들 수 없다", function () {
  assert.throws(function () { new Project({ name: "X", tags: [] }); }, /태그가 1개 이상/);
});


/* ---------- 거부 + 상태 유지 (실패 원자성) ---------- */
test("6. 같은 이름을 add 하면 거부되고, 개수는 3개 그대로다", function () {
  const board = makeBoard();
  assert.throws(function () { board.add(new Project({ name: "OOPS", tags: ["AI"] })); }, /이미 등록/);
  assert.equal(board.getSize(), 3);
  assert.deepEqual(board.allTags(), ["Backend", "Security", "Frontend"]);  // AI 태그도 안 생김
});

test("7. 없는 태그를 고르면 거부되고, 이전 선택(Frontend)이 그대로다", function () {
  const board = makeBoard();
  board.select("Frontend");
  assert.throws(function () { board.select("Rust"); }, /없는 태그/);
  assert.equal(board.getSelectedTag(), "Frontend");
});


/* ---------- 내부 상태 보호 ---------- */
test("8. visibleProjects()로 받은 배열을 비워도 보드는 그대로다 (snapshot out)", function () {
  const board = makeBoard();
  board.visibleProjects().length = 0;
  assert.equal(board.getSize(), 3);
});

test("9. 원본 data의 배열을 바꿔도 Project는 그대로고, Project 값도 바꿀 수 없다", function () {
  const data = { name: "OOPS", tags: ["Backend"] };
  const p = new Project(data);
  data.tags.push("Hacked");
  assert.deepEqual(p.tags, ["Backend"]);                  // copy in
  p.name = "변경";                                        // freeze: 무시된다
  assert.equal(p.name, "OOPS");
});


/* ---------- 경계·확장 ---------- */
test("10. 프로젝트가 하나도 없으면 안내 문구를 보여 준다", function () {
  const html = renderProjectBoard(new ProjectBoard());
  assert.match(html, /표시할 프로젝트가 없습니다/);
});

test("11. 새 태그를 가진 프로젝트를 추가하면 버튼이 생기고 바로 고를 수 있다", function () {
  const board = makeBoard();
  board.add(new Project({ name: "Pandas 분석", tags: ["AI"] }));
  board.select("AI");
  const html = renderProjectBoard(board);
  assert.match(html, /data-tag="AI"/);
  assert.match(html, /4개 중 1개/);
  assert.match(html, /data-name="Pandas 분석"/);
});

test("12. 실제 data.js의 프로젝트 4개가 모두 등록된다", function () {
  global.window = {};
  require("../js/data.js");
  const board = new ProjectBoard();
  for (const data of window.PORTFOLIO.projects) board.add(new Project(data));
  assert.equal(board.getSize(), 4);
});
