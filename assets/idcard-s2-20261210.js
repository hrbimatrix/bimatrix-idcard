/* 임시사원증 관리 — 디자인 2단계 덧입힘 (PC 화면만)
   · 원래 화면(React 묶음 app.js)은 한 글자도 고치지 않는다. 이 파일은 '이름표(class)'만 붙이고, 모양은 idcard.css 가 맡는다.
   · 원래 화면 안에 새 요소를 끼워 넣지 않는다(React 가 관리하는 자리라서). 새로 그리는 것은 화면 바깥(body)의 왼쪽 메뉴 하나뿐.
   · 왼쪽 메뉴의 타일은 원래 메뉴 항목을 '대신 눌러 주는' 것 — 가는 곳·하는 일은 원래와 같다.
   · 저장·통신 코드에는 손대지 않는다(이 파일에 fetch·localStorage 가 없다). */
(function () {
  if (window.__NXI) return;
  window.__NXI = 1;
  var D = document, H = D.documentElement;

  /* 메뉴 그림 — 시안(디자인 통일 시안\만들기\화면그림_1.js)에서 그대로 옮긴 것 */
  var IC = window.NXU_IC || {};
  IC.grid = '<rect x="5" y="5" width="17" height="17" rx="5" fill="url(#nxgB)"/><rect x="26" y="5" width="17" height="17" rx="5" fill="url(#nxgP)"/><rect x="5" y="26" width="17" height="17" rx="5" fill="url(#nxgG)"/><rect x="26" y="26" width="17" height="17" rx="5" fill="url(#nxgD)"/>';
  IC.idcard = '<rect x="4" y="10" width="40" height="30" rx="7" fill="url(#nxgB)"/><rect x="19" y="5" width="10" height="9" rx="3" fill="url(#nxgD)"/><circle cx="16" cy="23" r="5" fill="#fff"/><path d="M8 35c0-4.5 3.5-7 8-7s8 2.5 8 7z" fill="#fff" opacity=".85"/><rect x="28" y="20" width="11" height="3.5" rx="1.7" fill="#fff"/><rect x="28" y="27" width="8" height="3.5" rx="1.7" fill="#fff" opacity=".8"/>';
  IC.scan = '<path d="M6 16v-6a4 4 0 0 1 4-4h6M32 6h6a4 4 0 0 1 4 4v6M42 32v6a4 4 0 0 1-4 4h-6M16 42h-6a4 4 0 0 1-4-4v-6" fill="none" stroke="url(#nxgP)" stroke-width="5" stroke-linecap="round"/><rect x="9" y="21.5" width="30" height="5" rx="2.5" fill="url(#nxgB)"/>';
  IC.qr = '<rect x="5" y="5" width="16" height="16" rx="4" fill="url(#nxgD)"/><rect x="27" y="5" width="16" height="16" rx="4" fill="url(#nxgB)"/><rect x="5" y="27" width="16" height="16" rx="4" fill="url(#nxgB)"/><rect x="10" y="10" width="6" height="6" rx="1.5" fill="#fff"/><rect x="32" y="10" width="6" height="6" rx="1.5" fill="#fff"/><rect x="10" y="32" width="6" height="6" rx="1.5" fill="#fff"/><rect x="27" y="27" width="7" height="7" rx="2" fill="url(#nxgP)"/><rect x="36" y="36" width="7" height="7" rx="2" fill="url(#nxgP)"/><rect x="36" y="27" width="7" height="5" rx="2" fill="url(#nxgD)" opacity=".7"/>';
  IC.ledger = '<path d="M8 8a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="url(#nxgO)"/><rect x="8" y="4" width="8" height="40" rx="3" fill="url(#nxgK)" opacity=".85"/><rect x="20" y="13" width="15" height="3.6" rx="1.8" fill="#fff"/><rect x="20" y="21" width="15" height="3.6" rx="1.8" fill="#fff" opacity=".85"/><rect x="20" y="29" width="10" height="3.6" rx="1.8" fill="#fff" opacity=".7"/>';
  var ICON = { "대시보드": "grid", "사원증 관리": "idcard", "QR 스캔": "scan", "QR 생성": "qr", "이력 대장": "ledger", "직원 명단": "people", "통계": "stats", "설정": "sliders" };
  /* 큰 머리말을 쓰는 화면과 그 아래 설명 글(꾸밈 글자). 나머지 화면은 한 줄 머리말 */
  var BIG = {
    "대시보드": "임시 사원증의 대여·반납 현황입니다.\n숫자 카드를 두 번 누르면 자세히 볼 수 있습니다.",
    "통계": "임시 사원증의 대여·반납·분실 통계입니다."
  };

  function st(e) { return (e && e.getAttribute && e.getAttribute("style")) || ""; }
  function has(e, re) { return re.test(st(e)); }
  function cls(e, c, on) { if (e && e.classList && e.classList.contains(c) !== (on !== false)) e.classList.toggle(c, on !== false); }
  function attr(e, k, v) { if (e && e.getAttribute(k) !== v) e.setAttribute(k, v); }

  /* PC 화면의 틀(왼쪽 220 메뉴 + 오른쪽 본문)을 찾는다. 휴대폰 화면이면 null → 아무것도 하지 않는다 */
  function find() {
    var root = D.getElementById("root"); if (!root) return null;
    var nav = root.querySelector("nav"); if (!nav) return null;
    var side = nav.parentElement, shell = side && side.parentElement;
    if (!shell || shell.children.length < 2 || shell.children[0] !== side) return null;
    if (!has(side, /width:\s*220px/) || !has(shell, /display:\s*flex/)) return null;
    var main = shell.children[1];
    if (!main || main.children.length < 2) return null;
    return { app: shell.parentElement, shell: shell, side: side, nav: nav, main: main, top: main.children[0], content: main.children[1] };
  }

  function label(item) {   // 메뉴 항목의 이름(앞의 그림 글자와 뒤의 숫자 꼬리표는 뺀다)
    var t = "";
    item.childNodes.forEach(function (n) { if (n.nodeType === 3) t += n.nodeValue; });
    return t.trim();
  }
  function badge(item) {   // 메뉴 항목 끝의 숫자 꼬리표(반납 대기 건수 등)
    var sp = item.querySelectorAll("span"), last = sp.length > 1 ? sp[sp.length - 1] : null;
    var v = last ? last.textContent.trim() : "";
    return /^\d+$/.test(v) ? v : "";
  }

  /* ── 왼쪽 메뉴: 원래 메뉴 항목을 읽어 그대로 타일로 ── */
  var sideSig = "";
  function buildSide(f) {
    var items = [].slice.call(f.nav.children), sig = items.map(label).join("|");
    if (sig === sideSig && D.querySelector(".nxu-side")) return;
    var old = D.querySelector(".nxu-side"); if (old) old.remove();
    sideSig = sig;
    function cur(i) { var g = find(); return g ? g.nav.children[i] : null; }
    NXU.side({
      home: false, dense: true,
      items: items.map(function (it, i) {
        var name = label(it);
        return {
          icon: ICON[name] || "doc", label: name,
          on: function () { var e = cur(i); return !!e && has(e, /font-weight:\s*700/); },
          badge: function () { var e = cur(i); return e ? badge(e) : ""; },
          go: function () {
            var e = cur(i); if (!e) return;
            e.click();
            var g = find(); if (g && g.main.scrollTop) g.main.scrollTop = 0;   // 다른 화면으로 가면 맨 위부터 보이게(머리말이 화면과 함께 굴러가므로)
          }
        };
      }),
      footHtml: '<div class="nxi-foot"></div>',
      onDraw: function (navEl) { drawFoot(navEl); }
    });
  }
  /* 메뉴 맨 아래: 원래 메뉴 아래에 있던 알림 상자(반납 대기·기한초과 건수)와 PIN 보호 표시를 그대로 옮겨 적는다 */
  function drawFoot(navEl) {
    var f = find(), host = navEl.querySelector(".nxi-foot"); if (!f || !host) return;
    var parts = [];
    var boxes = f.side.children[2], pin = f.side.children[3];
    if (boxes && boxes !== f.nav) [].forEach.call(boxes.children, function (b) {
      var t = b.children[0] ? b.children[0].textContent.replace(/[^가-힣A-Za-z0-9 ]/g, "").trim() : "";
      var n = b.children[1] ? b.children[1].textContent.trim() : "";
      if (t) parts.push({ k: /초과|분실/.test(t) ? "bad" : "wait", t: t, n: n });
    });
    var pinText = pin && pin !== boxes ? pin.textContent.replace(/[^가-힣A-Za-z0-9 ]/g, "").trim() : "";
    var sig = JSON.stringify(parts) + pinText;
    if (host._nxiSig === sig) return;
    host._nxiSig = sig;
    host.textContent = "";
    parts.forEach(function (p) {
      var s = D.createElement("span"); s.className = "nxi-mini " + p.k; s.title = p.t + " " + p.n;
      var b = D.createElement("b"); b.textContent = p.n; s.appendChild(D.createTextNode(p.t + " ")); s.appendChild(b);
      host.appendChild(s);
    });
    if (pinText) { var s = D.createElement("span"); s.className = "nxi-pin"; s.title = pinText; s.textContent = "🔒 " + pinText; host.appendChild(s); }
  }

  /* ── 이름표 붙이기: 원래 요소의 '지금 모양 값'을 보고 매번 새로 정한다(붙이기도 하고 떼기도 한다) ── */
  var WHITE = /background:\s*rgb\(255,\s*255,\s*255\)/, R20 = /border-radius:\s*20px/, R12 = /border-radius:\s*1[2-6]px/;
  var LEFT = /border-left:\s*4px solid/, GRID = /display:\s*grid/, FIXED = /position:\s*fixed/;
  var NAMES = ["nxi-stats", "nxi-stats-top", "nxi-scard", "nxi-idgrid", "nxi-idc", "nxi-panel", "nxi-own-border", "nxi-own-left", "nxi-ptitle", "nxi-page"];
  function scan(f, title) {
    var want = new Map();
    function add(e, c) { var s = want.get(e); if (!s) want.set(e, s = {}); s[c] = 1; }
    function is(e, c) { var w = want.get(e); return !!(w && w[c]); }
    var page = (f.content.children.length === 1 && !st(f.content.firstElementChild)) ? f.content.firstElementChild : null;
    if (page) add(page, "nxi-page");
    var list = f.content.querySelectorAll("div[style]"), fixed = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i], s = st(e), p = e.parentElement, a;
      /* 화면을 덮는 팝업이 화면 안쪽에서 그려지는 경우(통계의 '회수 내역'): 팝업과 그 안쪽은 여기서 건드리지 않고 popups() 에 넘긴다 */
      if (FIXED.test(s)) { fixed.push(e); continue; }
      if (fixed.length && fixed.some(function (x) { return x.contains(e); })) continue;
      /* 격자 안에 '왼쪽 색 띠가 있는 흰 상자'가 3개 이상 → 숫자 카드 묶음 또는 사원증 카드 묶음 (격자 안에 낀 팝업은 세지 않는다) */
      var kids = (GRID.test(s) && e.children.length >= 3) ? [].filter.call(e.children, function (k) { return !FIXED.test(st(k)); }) : null;
      if (kids && kids.length >= 3 && kids.every(function (k) { return LEFT.test(st(k)) && WHITE.test(st(k)); })) {
        var idc = /flex-direction:\s*column/.test(st(kids[0]));      // 사원증 카드(위: 내용, 아래: 버튼 줄)
        if (idc) { add(e, "nxi-idgrid"); kids.forEach(function (k) { add(k, "nxi-idc"); }); continue; }
        add(e, "nxi-stats");
        if (title === "대시보드" && page && p === page && e === page.firstElementChild) add(e, "nxi-stats-top");
        kids.forEach(function (k) { add(k, "nxi-scard"); });
        continue;
      }
      if (is(e, "nxi-scard") || is(e, "nxi-idc")) continue;
      /* 흰 상자 → '유리 패널'. 단, 다른 패널·카드 안에 든 것과 격자로 여럿 늘어선 작은 칸(QR 미리보기 등)은 그대로 둔다 */
      if (WHITE.test(s) && (R20.test(s) || R12.test(s)) && /box-shadow/.test(s)) {
        var inside = false;
        for (a = p; a && a !== f.content; a = a.parentElement) if (is(a, "nxi-panel") || is(a, "nxi-scard") || is(a, "nxi-idc")) { inside = true; break; }
        if (inside) continue;
        if (p && p.children.length >= 4 && GRID.test(st(p))) continue;
        add(e, "nxi-panel");
        if (/border:\s*[\d.]+px solid (?!rgb\(255, 255, 255\))/.test(s)) add(e, "nxi-own-border");   // 상태를 알리는 색 테두리는 지킨다
        else if (LEFT.test(s) || /border-left:\s*[\d.]+px solid/.test(s)) add(e, "nxi-own-left");               // 왼쪽 색 띠도 지킨다
        var h = e.firstElementChild;
        if (h && /font-weight:\s*(700|800)/.test(st(h)) && !/background/.test(st(h))) add(h, "nxi-ptitle");
      }
    }
    /* 지난번에 붙였는데 이제는 아닌 것 떼기 → 이번에 정한 것 붙이기 */
    f.content.querySelectorAll("." + NAMES.join(",.")).forEach(function (e) {
      var w = want.get(e) || {};
      NAMES.forEach(function (c) { if (!w[c] && e.classList.contains(c)) e.classList.remove(c); });
    });
    want.forEach(function (w, e) { for (var c in w) cls(e, c); });
    return fixed;
  }
  /* 팝업: 화면 전체를 덮는 반투명 판(.nxi-ov)과 그 안의 흰 상자(.nxi-modal). 검은 바탕의 QR 촬영 화면·알림 글은 건드리지 않는다.
     원래는 PC 에서도 화면 아래에 붙어 올라오는 모양 → 다른 화면처럼 가운데에 뜨게 한다(상자 안의 내용·버튼은 그대로) */
  function popups(f, inPage) {
    /* 팝업은 대부분 화면 틀 바로 옆(f.app 의 자식)에 그려지고, 일부(통계의 '회수 내역')는 화면 안쪽에 그려진다 → 둘 다 본다 */
    var list = [].filter.call(f.app.children, function (e) { return e !== f.shell && e.tagName === "DIV"; }).concat(inPage || []);
    list.forEach(function (e) {
      var s = st(e), ov = FIXED.test(s) && /inset:\s*0/.test(s) && /background:\s*rgba\(/.test(s) && /display:\s*flex/.test(s);
      cls(e, "nxi-ov", ov);
      if (!ov) return;
      [].forEach.call(e.children, function (k) {
        var box = WHITE.test(st(k));
        cls(k, "nxi-modal", box);
        if (!box) return;
        var h = k.firstElementChild;      // 휴대폰용 '끌어내리는 손잡이' 막대
        if (h) cls(h, "nxi-handle", /height:\s*4px/.test(st(h)) && !h.textContent.trim() && !h.children.length);
      });
    });
  }

  var busy = false;
  function tag() {
    if (busy) return; busy = true;
    try {
      var f = find();
      cls(H, "nxi-pc", !!f);
      if (!f) { var s = D.querySelector(".nxu-side"); if (s) { s.remove(); sideSig = ""; } return; }
      cls(f.app, "nxi-app"); cls(f.shell, "nxi-shell"); cls(f.side, "nxi-oldside"); cls(f.main, "nxi-main"); cls(f.top, "nxi-top"); cls(f.content, "nxi-content");
      var tEl = f.top.children[0], title = tEl ? tEl.textContent.trim() : "";
      cls(tEl, "nxi-title");
      [].forEach.call(f.top.children, function (k, i) { cls(k, "nxi-date", i > 0 && /\d{4}년/.test(k.textContent)); });
      attr(f.main, "data-nxi-page", title);
      attr(f.main, "data-nxi-head", BIG[title] ? "big" : "sm");
      attr(f.content, "data-nxi-cap", BIG[title] || "");
      popups(f, scan(f, title));
      buildSide(f);
    } catch (e) { if (window.console) console.error("[nxi]", e); }
    finally { busy = false; }
  }

  function start() {
    var root = D.getElementById("root"); if (!root) return;
    /* 화면이 바뀌면 그리기 전에 바로 이름표를 다시 붙인다(이름표(class)를 바꾸는 것은 여기서 지켜보지 않으므로 되돌이는 없다) */
    new MutationObserver(tag).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["style"] });
    window.addEventListener("resize", tag);
    tag();
    setInterval(tag, 1500);   // 놓친 변화가 있어도 곧 따라잡는다
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
