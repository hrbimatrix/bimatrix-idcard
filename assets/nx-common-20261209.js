/* HR 공통 디자인 — 왼쪽 메뉴 그리기.
   기존 화면의 버튼·탭은 그대로 두고, 그것을 '대신 눌러 주는' 타일만 덧붙입니다(가는 곳·하는 일은 기존과 같습니다). */
(function(){
  if (window.NXU) return;
  var D = document;
  function el(html){ var t = D.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]; }); }
  function big(k){ return '<svg viewBox="0 0 48 48" aria-hidden="true">' + (NXU_IC[k] || "") + "</svg>"; }
  function line(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NXU_LI[k] || "") + "</svg>"; }
  function val(v){ try { return typeof v === "function" ? v() : v; } catch (e) { return null; } }

  var NXU = window.NXU = {
    /* 같은 컴퓨터의 다른 프로그램 주소 (다른 PC에서 숫자 주소로 열어도 같은 곳을 가리킨다) */
    at: function(port, path){ return location.protocol + "//" + location.hostname + ":" + port + (path || "/"); },
    line: line,
    /* cfg = { home:{on,href,target}|false, items:[{icon,label,title,on,go,href,target,badge}], foot:[{icon,label,title,href,target,go}], footHtml, dense, onDraw } */
    side: function(cfg){
      if (D.querySelector(".nxu-side")) return null;
      var nav = el('<nav class="nxu-side" aria-label="화면 메뉴"><div class="nxu-bar"></div><div class="nxu-col' + (cfg.dense ? " dense" : "") + '"></div></nav>');
      var col = nav.lastElementChild, watch = [];
      nav.insertBefore(el('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + NXU_DEFS + "</defs></svg>"), nav.firstChild);
      function tile(it, small){
        var tag = it.href ? "a" : "button";
        var n = el("<" + tag + ' class="nxu-nav"' + (tag === "button" ? ' type="button"' : "") + ' title="' + esc(it.title || it.label) + '">'
          + '<span class="nxu-tile">' + (small ? line(it.icon) + "<u>↗</u>" : big(it.icon)) + '<i class="nxu-nb" hidden></i></span>'
          + '<span class="nxu-lbl">' + esc(it.label) + "</span></" + tag + ">");
        if (it.href) { n.href = it.href; if (it.target) { n.target = it.target; n.rel = "noopener"; } }
        if (it.go) n.addEventListener("click", function(ev){ if (!it.href) ev.preventDefault(); try { it.go(ev); } catch (e) { console.error(e); } setTimeout(draw, 30); setTimeout(draw, 300); });
        watch.push({ n: n, it: it });
        return n;
      }
      if (cfg.home !== false) {
        var h = cfg.home || {};
        col.appendChild(tile({ icon: "home", label: "포털", title: "포털 첫 화면으로", href: h.href || NXU.at(5100, "/"), target: h.target, on: !!h.on }));
        col.appendChild(el('<i class="nxu-sep"></i>'));
      }
      (cfg.items || []).forEach(function(it){ col.appendChild(tile(it)); });
      var foot = el('<div class="nxu-foot"></div>');
      if ((cfg.foot || []).length) {
        foot.appendChild(el('<span class="cap">바로가기</span>'));
        cfg.foot.forEach(function(it){ if (!it.title) it.title = it.label + " (새 창으로 열림)"; foot.appendChild(tile(it, true)); });
      }
      if (cfg.footHtml) foot.insertAdjacentHTML("beforeend", cfg.footHtml);
      col.appendChild(foot);
      function draw(){
        watch.forEach(function(w){
          var on = !!val(w.it.on);
          if (w.n.classList.contains("on") !== on) w.n.classList.toggle("on", on);
          if (on) w.n.setAttribute("aria-current", "page"); else w.n.removeAttribute("aria-current");
          var b = w.it.badge ? val(w.it.badge) : "", nb = w.n.querySelector(".nxu-nb");
          b = (b === null || b === undefined || b === 0 || b === "0") ? "" : String(b);
          if (nb.textContent !== b) nb.textContent = b;
          nb.hidden = !b;
        });
        if (cfg.onDraw) { try { cfg.onDraw(nav); } catch (e) {} }
      }
      D.body.appendChild(nav);
      D.documentElement.classList.add("nxu-on");
      draw();
      setInterval(draw, 600);
      NXU.redraw = draw;
      return nav;
    },
    /* 맨 윗줄 프로그램 이름: host 요소의 맨 앞에 넣는다 */
    brand: function(host, name){
      if (!host || host.querySelector(":scope > .nxu-brand")) return null;
      var b = el('<div class="nxu-brand"><b>BI MATRIX</b> · ' + esc(name) + "</div>");
      host.insertBefore(b, host.firstChild);
      return b;
    }
  };
})();
