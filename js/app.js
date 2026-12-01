(() => {
  "use strict";
  const P = window.PORTFOLIO;
  const HOST = "jaeseo.local";
  const STORE_KEY = "jaeseo-hack-v1";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 미션 정의 ---------- */
  // 단계별 안내: 코드 버튼(act)을 누르면 대신 입력/이동까지 해 줍니다.
  //   url: 주소창 이동 · login/search: 입력칸 채우기 · dev: 개발자 도구 열기 · cookie: 쿠키 수정 · reload: 새로고침
  const MISSIONS = [
    {
      id: "about", tag: "RECON", title: "숨겨진 경로 찾기",
      goal: "공개되지 않은 경로를 찾아 about 파일을 확보하세요.",
      why: "robots.txt는 검색 엔진에 '이 경로는 수집하지 마'라고 알려 주는 공개 파일입니다. 숨기고 싶은 경로가 오히려 적혀 있어요.",
      steps: [
        { text: "개발자 도구를 열어 홈 화면 소스를 보세요. 주황색 주석에 robots.txt 얘기가 있습니다.", act: "dev", v: "source", label: "</> 소스 보기" },
        { text: "주소창에 robots.txt를 입력해 이동하세요.", act: "url", v: "/robots.txt" },
        { text: "Disallow에 적힌 숨은 경로로 이동하면 성공!", act: "url", v: "/secret/about" }
      ],
      lesson: "robots.txt는 접근 제어가 아닙니다. 숨기고 싶은 경로는 목록에 적지 말고 인증으로 보호해야 합니다."
    },
    {
      id: "skills", tag: "SQLi", title: "관리자 로그인 우회",
      goal: "비밀번호 없이 관리자 로그인을 통과하세요.",
      why: "입력값이 SQL 문자열에 그대로 붙습니다. 작은따옴표(')로 아이디 문자열을 닫고, --로 뒤의 비밀번호 검사를 주석 처리합니다.",
      steps: [
        { text: "관리자 로그인 페이지로 이동하세요.", act: "url", v: "/admin/login" },
        { text: "아이디 칸에 아래 값을 넣으세요. 비밀번호는 아무거나. 폼 아래 쿼리가 어떻게 바뀌는지 보세요.", act: "login", v: "admin' --" },
        { text: "로그인 버튼을 누르면 성공!" }
      ],
      lesson: "사용자 입력을 SQL 문자열에 이어 붙이면 안 됩니다. Prepared Statement(파라미터 바인딩)로 입력을 데이터로만 다뤄야 합니다."
    },
    {
      id: "activities", tag: "IDOR", title: "남의 프로필 열람",
      goal: "게스트 계정으로 사이트 주인의 프로필을 열어 보세요.",
      why: "서버가 URL의 id가 요청한 사람의 것인지 확인하지 않습니다. 번호만 바꾸면 남의 정보가 보여요.",
      steps: [
        { text: "내 프로필을 열고 주소창의 id=1004를 확인하세요.", act: "url", v: "/profile?id=1004" },
        { text: "id를 1(사이트 주인)로 바꿔 이동하면 성공!", act: "url", v: "/profile?id=1" }
      ],
      lesson: "객체 ID만 바꿔 다른 사람의 데이터에 접근된다면 서버 측 권한 검사가 빠진 것입니다. 요청자와 리소스 소유자를 매번 비교해야 합니다."
    },
    {
      id: "projects", tag: "XSS", title: "검색창 스크립트 주입",
      goal: "게시판 검색 결과 페이지에서 스크립트를 실행시키세요.",
      why: "검색어가 결과 페이지에 그대로 출력됩니다. 글자 대신 <script> 태그를 넣으면 브라우저가 코드로 실행해요.",
      steps: [
        { text: "검색창에 아래 값을 넣으세요.", act: "search", v: "<script>alert(1)</script>" },
        { text: "검색 버튼을 누르고, 뜨는 경고창의 확인을 누르면 성공!" }
      ],
      lesson: "출력 위치에 맞게 HTML 이스케이프를 적용하고, CSP로 인라인 스크립트 실행을 제한해야 합니다."
    },
    {
      id: "contact", tag: "AUTH", title: "쿠키 변조로 관리자 되기",
      goal: "관리자 전용 페이지 /admin 에 접근하세요.",
      why: "서버가 권한을 브라우저 쿠키의 role 값으로만 판단합니다. 쿠키는 사용자가 마음대로 바꿀 수 있어요.",
      steps: [
        { text: "/admin에 접속해 거절 메시지를 확인하세요. role=guest라서 막혔습니다.", act: "url", v: "/admin" },
        { text: "개발자 도구의 Cookies 탭에서 role 값을 admin으로 바꾸세요. (아래 버튼은 대신 바꿔 줍니다)", act: "cookie", v: "role=admin" },
        { text: "새로고침하면 성공!", act: "reload", label: "↻ 새로고침" }
      ],
      lesson: "권한은 클라이언트가 보낸 값을 믿지 말고 서버 세션에서 판단해야 합니다. 쿠키에 담아야 한다면 서명하고 검증하세요."
    }
  ];

  /* ---------- 상태 ---------- */
  const fresh = () => ({ unlocked: [], hints: {}, cookies: { session: "a91f3c0e7d", uid: "1004", role: "guest" } });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && Array.isArray(saved.unlocked)) state = Object.assign(fresh(), saved);
  } catch (_) { /* 저장소 사용 불가 */ }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {} };

  let selected = firstLocked();
  let route = "/";
  const history = [];
  let devTab = "source";
  let currentSource = "";

  function firstLocked() {
    const i = MISSIONS.findIndex((m) => !state.unlocked.includes(m.id));
    return i === -1 ? MISSIONS.length - 1 : i;
  }

  /* ---------- 안쪽 사이트 페이지 ---------- */
  const nav = () => `
<header class="s-head">
  <a class="s-logo" data-href="/">JAESEO<span>.local</span></a>
  <nav class="s-nav">
    <a data-href="/">홈</a>
    <a data-href="/search">게시판</a>
    <a data-href="/profile?id=${esc(state.cookies.uid)}">내 프로필</a>
    <a data-href="/admin/login">관리자 로그인</a>
  </nav>
</header>`;

  const page = (title, body, extraComment = "") => {
    const html = `${nav()}\n<main class="s-main">\n${body}\n</main>\n<footer class="s-foot">© jaeseo.local intranet · build 0.9-beta</footer>`;
    const source = `<!doctype html>\n<html lang="ko">\n<head>\n  <title>${title} - jaeseo.local</title>\n</head>\n<body>${extraComment}\n${html}\n</body>\n</html>`;
    return { html, source };
  };

  const PAGES = {
    "/": () => page("Home", `
  <h1>개인 서버에 오신 것을 환영합니다</h1>
  <p>이 서버는 심재서의 개인 자료를 보관하는 사내 인트라넷입니다. 인가된 사용자만 접근할 수 있습니다.</p>
  <div class="s-box">
    <b>현재 접속</b>: guest (uid ${esc(state.cookies.uid)})<br>
    <b>공지</b>: 관리자 로그인 페이지 점검 중. 일부 기능이 불안정할 수 있습니다.
  </div>
  <ul class="s-links">
    <li><a data-href="/search">게시판 검색</a> — 공개 게시글 찾기</li>
    <li><a data-href="/profile?id=${esc(state.cookies.uid)}">내 프로필</a> — 계정 정보 확인</li>
    <li><a data-href="/admin/login">관리자 로그인</a> — 관리자 전용</li>
  </ul>`, `\n  <!-- TODO(jaeseo): 배포 전에 robots.txt 에 숨겨 둔 경로들 정리할 것 -->`),

    "/robots.txt": () => {
      const txt = "User-agent: *\nDisallow: /secret/about\nDisallow: /admin\n\n# 검색엔진이 개인 자료를 수집하지 않도록 막아 둠";
      return { raw: true, html: `<pre class="s-raw">${esc(txt)}</pre>`, source: txt };
    },

    "/secret/about": () => {
      unlock("about");
      const a = P.about;
      return page("about.txt", `
  <p class="s-path">Index of /secret/about</p>
  <pre class="s-raw s-file">== about.txt ==
name   : ${esc(a.name)} (${esc(a.nameEn)})
school : ${esc(a.school)}
focus  : ${esc(a.role)}

${a.intro.map(esc).join("\n")}</pre>`);
    },

    "/admin/login": () => page("Admin Login", `
  <h1>관리자 로그인</h1>
  <form class="s-form" id="login-form">
    <label>아이디 <input name="id" autocomplete="off" spellcheck="false"></label>
    <label>비밀번호 <input name="pw" type="password" autocomplete="off"></label>
    <button>로그인</button>
  </form>
  <div class="s-debug"><span>DEBUG · 실행될 쿼리</span><code id="query-preview"></code></div>
  <p class="s-note" id="login-msg"></p>`),

    "/admin/dashboard": () => {
      if (!state.unlocked.includes("skills")) return PAGES["/admin/login"]();
      const rows = P.skills.map((s) => `<tr><td>${esc(s.group)}</td><td>${s.items.map(esc).join(", ")}</td></tr>`).join("");
      return page("Dashboard", `
  <h1>관리자 대시보드</h1>
  <p class="s-ok">로그인 성공 — 쿼리가 첫 번째 행(jaeseo)을 반환했습니다.</p>
  <h2>SELECT * FROM skills;</h2>
  <table class="s-table"><thead><tr><th>group</th><th>items</th></tr></thead><tbody>${rows}</tbody></table>`);
    },

    "/profile": (q) => {
      const id = (q.get("id") || "").trim();
      if (id === "1") {
        unlock("activities");
        const acts = P.activities.map((y) => `<h3>${esc(y.year)}</h3><ul>${y.items.map((i) => `<li><b>${esc(i.title)}</b> — ${esc(i.role)}${i.period ? ` <small>(${esc(i.period)})</small>` : ""}</li>`).join("")}</ul>`).join("");
        return page("Profile", `
  <h1>프로필 #1 · jaeseo <span class="s-badge">owner</span></h1>
  <p class="s-warn">⚠ 요청자(uid ${esc(state.cookies.uid)})와 프로필 소유자가 다르지만 서버는 확인하지 않았습니다.</p>
  <div class="s-box">${acts}</div>`);
      }
      if (id === state.cookies.uid || id === "1004") return page("Profile", `
  <h1>프로필 #1004 · guest</h1>
  <table class="s-table"><tr><th>아이디</th><td>guest</td></tr><tr><th>가입일</th><td>2026-11-18</td></tr><tr><th>권한</th><td>guest</td></tr><tr><th>메모</th><td>임시 방문자 계정입니다.</td></tr></table>`);
      if (id === "2") return page("Profile", `
  <h1>프로필 #2 · test</h1>
  <p>테스트 계정입니다. 아무 정보도 없네요. 더 앞번호는 어떨까요?</p>`);
      return page("Not Found", `<h1>사용자를 찾을 수 없습니다</h1><p>id=${esc(id)} 에 해당하는 사용자가 없습니다.</p>`);
    },

    "/search": (q) => {
      const term = q.get("q") || "";
      const posts = [
        { t: "TeamUp 매칭 API 설계 메모", d: "2026-11-10" },
        { t: "Burp Suite로 요청 가로채기 정리", d: "2026-10-02" },
        { t: "FastAPI 공지 크롤러 중복 처리", d: "2026-05-21" },
        { t: "Nmap 스캔 옵션 메모", d: "2026-04-09" }
      ];
      const hit = term ? posts.filter((p) => p.t.toLowerCase().includes(term.toLowerCase())) : posts;
      const xss = isXss(term);
      const list = hit.length ? hit.map((p) => `<li><a>${esc(p.t)}</a><small>${p.d}</small></li>`).join("") : `<li class="s-empty">검색 결과가 없습니다.</li>`;
      const echo = term ? `<p class="s-echo">'<span class="${xss ? "s-inj" : ""}">${esc(term)}</span>'에 대한 검색 결과</p>` : "";
      const res = page("Search", `
  <h1>게시판</h1>
  <form class="s-form inline" id="search-form"><input name="q" value="${esc(term)}" placeholder="검색어" spellcheck="false" autocomplete="off"><button>검색</button></form>
  ${echo}
  <ul class="s-posts">${list}</ul>`);
      if (xss) res.after = () => fakeAlert(term);
      return res;
    },

    "/admin": () => {
      const role = String(state.cookies.role || "").trim().toLowerCase();
      if (role !== "admin") return page("403", `
  <h1>403 Forbidden</h1>
  <p>관리자만 접근할 수 있습니다.</p>
  <pre class="s-raw">access denied: cookie role=${esc(state.cookies.role)} (required: admin)</pre>`);
      unlock("contact");
      return page("Admin", `
  <h1>관리자 패널</h1>
  <p class="s-ok">role=admin 쿠키를 그대로 믿고 통과시켰습니다.</p>
  <h2>contact.vcf</h2>
  <table class="s-table">${P.contact.map((c) => `<tr><th>${esc(c.label)}</th><td>${esc(c.value)}</td></tr>`).join("")}</table>`);
    }
  };

  function isXss(s) { return /<\s*script|<\s*\w+[^>]*\son\w+\s*=|javascript:/i.test(s); }

  /* ---------- 라우터 ---------- */
  function normalize(input) {
    let s = String(input || "").trim();
    s = s.replace(/^https?:\/\//i, "");
    if (s.toLowerCase().startsWith(HOST)) s = s.slice(HOST.length);
    if (!s.startsWith("/")) s = "/" + s;
    return s;
  }

  function go(input, push = true) {
    const target = normalize(input);
    if (push && route !== target) history.push(route);
    route = target;
    render();
  }

  function render() {
    const url = new URL(route, "http://" + HOST);
    let path = url.pathname.replace(/\/+$/, "") || "/";
    const fn = PAGES[path];
    const res = fn ? fn(url.searchParams) : page("404", `<h1>404 Not Found</h1><p>${esc(path)} 경로가 없습니다.</p>`);
    const site = $("#site");
    site.className = "site" + (res.raw ? " raw" : "");
    site.innerHTML = res.html;
    site.scrollTop = 0;
    $("#address").value = HOST + route;
    currentSource = res.source;
    renderDev();
    if (path === "/admin/login") bindLogin();
    if (res.after) setTimeout(res.after, 250);
  }

  /* ---------- 로그인 (SQLi) ---------- */
  function bindLogin() {
    const form = $("#login-form");
    const preview = $("#query-preview");
    const upd = () => {
      const id = form.querySelector('[name=id]').value, pw = form.querySelector('[name=pw]').value;
      preview.textContent = `SELECT * FROM users WHERE id='${id}' AND pw='${pw}';`;
    };
    form.addEventListener("input", upd);
    upd();
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = form.querySelector('[name=id]').value, pw = form.querySelector('[name=pw]').value;
      const msg = $("#login-msg");
      if (isSqli(id) || isSqli(pw)) {
        unlock("skills");
        go("/admin/dashboard");
      } else if (/'/.test(id + pw)) {
        msg.className = "s-note s-err";
        msg.textContent = "SQL syntax error near ''' — 따옴표가 쿼리를 깨뜨렸습니다. 거의 다 왔어요!";
      } else {
        msg.className = "s-note s-err";
        msg.textContent = "아이디 또는 비밀번호가 일치하지 않습니다.";
      }
    });
  }
  function isSqli(s) {
    if (!s.includes("'")) return false;
    return /'\s*(--|#|\/\*)/.test(s) || /\bor\b\s*('?\w+'?\s*=\s*'?\w+|true|1)/i.test(s) || /'\s*\|\|/.test(s);
  }

  /* ---------- 가짜 alert (XSS) ---------- */
  function fakeAlert(payload) {
    const m = payload.match(/alert\s*\(\s*['"`]?([^'"`)]*)/i);
    const text = m && m[1] ? m[1] : "XSS";
    const layer = $("#alert-layer");
    layer.hidden = false;
    layer.innerHTML = `<div class="fake-alert" role="alertdialog"><p class="fa-host">${HOST} 내용:</p><p class="fa-msg">${esc(text)}</p><button id="fa-ok">확인</button></div>`;
    const ok = $("#fa-ok");
    ok.focus();
    const close = () => { layer.hidden = true; layer.innerHTML = ""; unlock("projects"); };
    ok.addEventListener("click", (e) => { e.stopPropagation(); close(); });
    ok.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- 개발자 도구 ---------- */
  function renderDev() {
    const body = $("#dev-body");
    if (!body || $("#devtools").hidden) return;
    document.querySelectorAll(".dev-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === devTab));
    if (devTab === "source") {
      body.innerHTML = `<pre class="src">${highlight(currentSource)}</pre>`;
    } else {
      body.innerHTML = `<table class="ck"><thead><tr><th>Name</th><th>Value</th><th>Domain</th><th>HttpOnly</th></tr></thead><tbody>${
        Object.entries(state.cookies).map(([k, v]) => `<tr><td>${esc(k)}</td><td><input data-ck="${esc(k)}" value="${esc(v)}" spellcheck="false" aria-label="${esc(k)} 값"></td><td>${HOST}</td><td>—</td></tr>`).join("")
      }</tbody></table><p class="ck-note">값을 클릭해 수정할 수 있습니다. 수정 후 페이지를 새로고침하세요.</p>`;
    }
  }
  function highlight(src) {
    // 한 번에 토큰화해야 삽입한 <span>의 속성이 다시 치환되지 않습니다.
    return esc(src).replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([a-z0-9]+)|( )(data-href|class|id|name|href|value|placeholder)=/gi,
      (m, cm, lt, tag, sp, at) => cm ? `<span class="c-cm">${cm}</span>` : tag ? `${lt}<span class="c-tag">${tag}</span>` : `${sp}<span class="c-at">${at}</span>=`);
  }

  /* ---------- 해금 & 미션 패널 ---------- */
  function unlock(id, quiet = false) {
    if (state.unlocked.includes(id)) return;
    state.unlocked.push(id);
    save();
    const idx = MISSIONS.findIndex((m) => m.id === id);
    selected = idx;
    renderMissions();
    renderDossier(id);
    updateProgress();
    if (!quiet) {
      const done = state.unlocked.length === MISSIONS.length;
      toast(done ? "모든 정보를 획득했습니다. 아래 Dossier를 확인하세요 ↓" : `${MISSIONS[idx].tag} 성공 · ${id.toUpperCase()} 복호화 완료 ↓`);
    }
  }

  function renderMissions() {
    $("#mission-list").innerHTML = MISSIONS.map((m, i) => {
      const done = state.unlocked.includes(m.id);
      return `<button class="m-item${i === selected ? " sel" : ""}${done ? " done" : ""}" data-m="${i}"><span class="m-no">${done ? "✓" : String(i + 1).padStart(2, "0")}</span><span class="m-tag">${m.tag}</span><span class="m-title">${m.title}</span></button>`;
    }).join("");

    const m = MISSIONS[selected];
    const done = state.unlocked.includes(m.id);
    const next = firstLocked();
    const allDone = state.unlocked.length === MISSIONS.length;
    const verb = (a) => (a === "url" ? "이동" : a === "reload" || a === "dev" ? "열기" : "입력");
    const steps = m.steps.map((s, i) => `<li><span class="st-no">${i + 1}</span><div><p>${esc(s.text)}</p>${s.act
      ? `<button class="step-code" data-act="${s.act}" data-v="${esc(s.v || "")}" title="눌러서 바로 실행"><code>${esc(s.label || s.v)}</code><span>${verb(s.act)} ↵</span></button>` : ""}</div></li>`).join("");
    $("#mission-card").innerHTML = `
      <p class="mc-tag">MISSION ${String(selected + 1).padStart(2, "0")} · ${m.tag}</p>
      <h3>${m.title}</h3>
      <p class="mc-goal">${esc(m.goal)}</p>
      ${done ? `<div class="mc-done"><b>✓ 성공</b><p>${esc(m.lesson)}</p></div>
        ${allDone ? `<a class="btn primary" href="#dossier">Dossier 보기 ↓</a>` : `<button class="btn primary" data-m="${next}">다음 미션 →</button>`}`
      : `<p class="mc-why">${esc(m.why)}</p>
        <ol class="mc-steps">${steps}</ol>
        <p class="mc-tip">코드 버튼을 누르면 대신 입력해 줍니다. 직접 타이핑해도 됩니다.</p>
        <div class="mc-actions"><button class="btn ghost small" id="skip-one">건너뛰기</button></div>`}`;
  }

  /* ---------- 단계 버튼 실행 ---------- */
  function runStep(act, v) {
    const fill = (sel, val) => { const el = document.querySelector(sel); if (!el) return null; el.value = val; el.dispatchEvent(new Event("input", { bubbles: true })); return el; };
    if (act === "url") go(v);
    else if (act === "reload") render();
    else if (act === "dev") openDev(v);
    else if (act === "login") {
      if (route !== "/admin/login") go("/admin/login");
      fill("#login-form [name=id]", v);
      fill("#login-form [name=pw]", "1234");
      flash(document.querySelector("#login-form button"));
    } else if (act === "search") {
      if (!route.startsWith("/search")) go("/search");
      fill("#search-form [name=q]", v);
      flash(document.querySelector("#search-form button"));
    } else if (act === "cookie") {
      const [k, val] = v.split("=");
      state.cookies[k] = val; save();
      openDev("cookies");
      flash(document.querySelector(`[data-ck="${k}"]`));
      toast(`쿠키 ${k}=${val} 로 변경됨 · 이제 새로고침하세요`);
    }
    $("#browser").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function openDev(tab) {
    devTab = tab;
    $("#devtools").hidden = false;
    $("#dev-toggle").setAttribute("aria-pressed", "true");
    renderDev();
  }
  function flash(el) {
    if (!el) return;
    el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    el.focus({ preventScroll: true });
  }

  /* ---------- Dossier ---------- */
  const SECTIONS = {
    about: () => { const a = P.about; return `
      <div class="d-about">
        <div><p class="d-name">${esc(a.name)} <span>${esc(a.nameEn)}</span></p><p class="muted">${esc(a.school)}</p><p class="d-role">${esc(a.role)}</p></div>
        <div>${a.intro.map((t) => `<p>${esc(t)}</p>`).join("")}<div class="chips">${a.interests.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>
      </div>`; },
    skills: () => `<div class="d-skills">${P.skills.map((s) => `<div class="d-skill"><h4>${esc(s.group)}</h4><div class="chips">${s.items.map((t) => `<span>${esc(t)}</span>`).join("")}</div></div>`).join("")}</div>`,
    activities: () => `<div class="d-timeline">${P.activities.map((y) => `<div class="d-year"><h4>${esc(y.year)}</h4><ul>${y.items.map((i) => `<li><b>${esc(i.title)}</b><span>${esc(i.role)}${i.period ? " · " + esc(i.period) : ""}</span></li>`).join("")}</ul></div>`).join("")}</div>`,
    projects: () => `<div id="project-view">${renderProjectBoard(board)}</div>`,
    contact: () => `<div class="d-contact">${P.contact.map((c) => `<a href="${esc(c.href)}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}><span class="muted">${esc(c.label)}</span><b>${esc(c.value)}</b></a>`).join("")}</div>`
  };
  // 프로젝트 섹션 (js/projects.js): data.js → Project → ProjectBoard
  const board = new ProjectBoard();
  for (const data of P.projects) {
    try {
      board.add(new Project(data));
    } catch (e) {
      console.warn("프로젝트를 건너뜀:", e.message);   // 잘못된 항목 하나 때문에 페이지 전체가 멈추지 않게
    }
  }

  const LABEL = { about: "ABOUT", skills: "SKILLS", activities: "ACTIVITIES", projects: "PROJECTS", contact: "CONTACT" };

  function renderDossier(justUnlocked) {
    $("#dossier-body").innerHTML = MISSIONS.map((m, i) => {
      const open = state.unlocked.includes(m.id);
      return `<section class="d-sec${open ? "" : " locked"}${justUnlocked === m.id ? " fresh" : ""}" id="d-${m.id}">
        <h3><span class="d-idx">0${i + 1}</span><span data-scramble>${LABEL[m.id]}</span>${open ? "" : `<span class="d-lock">ENCRYPTED · ${m.tag} 미션으로 해제</span>`}</h3>
        ${open ? SECTIONS[m.id]() : `<div class="d-redacted"><i style="width:82%"></i><i style="width:64%"></i><i style="width:74%"></i></div>`}
      </section>`;
    }).join("");
    if (justUnlocked) scramble(document.querySelector(`#d-${justUnlocked} [data-scramble]`));
  }

  function scramble(el) {
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const final = el.textContent, chars = "!<>-_\\/[]{}=+*^?#01";
    let f = 0;
    const t = setInterval(() => {
      el.textContent = final.split("").map((c, i) => (i < f / 2 ? c : chars[(Math.random() * chars.length) | 0])).join("");
      if (++f > final.length * 2 + 4) { clearInterval(t); el.textContent = final; }
    }, 35);
  }

  function updateProgress() {
    const n = state.unlocked.length;
    $("#progress-text").textContent = `${n} / ${MISSIONS.length}`;
    $("#progress-bar").style.width = (n / MISSIONS.length) * 100 + "%";
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------- 이벤트 ---------- */
  $("#address-form").addEventListener("submit", (e) => { e.preventDefault(); go($("#address").value); });
  $("#nav-back").addEventListener("click", () => { if (history.length) { route = history.pop(); render(); } });
  $("#nav-reload").addEventListener("click", render);
  $("#dev-toggle").addEventListener("click", () => {
    const d = $("#devtools");
    d.hidden = !d.hidden;
    $("#dev-toggle").setAttribute("aria-pressed", String(!d.hidden));
    renderDev();
  });
  document.querySelector(".dev-tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".dev-tab");
    if (b) { devTab = b.dataset.tab; renderDev(); }
  });
  $("#dev-body").addEventListener("change", (e) => {
    const k = e.target.dataset && e.target.dataset.ck;
    if (!k) return;
    state.cookies[k] = e.target.value;
    save();
    toast(`쿠키 ${k}=${e.target.value} 저장됨 · 새로고침(↻)하면 적용됩니다`);
  });
  $("#site").addEventListener("click", (e) => {
    const a = e.target.closest("[data-href]");
    if (a) { e.preventDefault(); go(a.dataset.href); }
  });
  $("#site").addEventListener("submit", (e) => {
    if (e.target.id === "search-form") {
      e.preventDefault();
      go("/search?q=" + encodeURIComponent(e.target.q.value));
    }
  });
  // 태그 버튼을 누르면: board에게 선택을 부탁하고, 화면을 다시 그린다
  document.getElementById("dossier-body").addEventListener("click", function (event) {
    const button = event.target.closest(".pf-tag");   // 누른 곳에서 가장 가까운 태그 버튼 찾기
    if (button === null) {
      return;                                           // 태그 버튼이 아니면 아무것도 안 함
    }

    let tag = button.dataset.tag;   // <button data-tag="Backend"> 의 "Backend"
    if (tag === "") {
      tag = null;                   // "전체" 버튼은 값이 비어 있다 → null(전체)
    }

    board.select(tag);
    document.getElementById("project-view").innerHTML = renderProjectBoard(board);
  });
  $("#mission-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (b) { selected = +b.dataset.m; renderMissions(); }
  });
  $("#mission-card").addEventListener("click", (e) => {
    const m = MISSIONS[selected];
    const step = e.target.closest("[data-act]");
    if (step) runStep(step.dataset.act, step.dataset.v);
    else if (e.target.id === "skip-one") unlock(m.id);
    else if (e.target.dataset.m) { selected = +e.target.dataset.m; renderMissions(); }
  });
  $("#skip-all").addEventListener("click", () => {
    MISSIONS.forEach((m) => unlock(m.id, true));
    renderDossier();
    $("#dossier").scrollIntoView({ behavior: "smooth" });
  });
  $("#reset").addEventListener("click", () => {
    state = fresh(); save();
    selected = 0; history.length = 0;
    renderMissions(); renderDossier(); updateProgress(); go("/", false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 시작 ---------- */
  renderMissions();
  renderDossier();
  updateProgress();
  go("/", false);

  console.log("%c jaeseo@sec ", "background:#3ddc97;color:#0b0f14;font-weight:700;padding:2px 6px;border-radius:3px",
    "진짜 개발자 도구까지 열었군요. 이 사이트의 취약점은 모두 js/app.js 안에서만 흉내 냅니다. 소스 구경은 환영입니다.");
})();
