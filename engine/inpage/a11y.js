// 브라우저 안에서 실행되는 점검 코드(일반 JS). Playwright가 페이지에 주입한다.
// TS가 아닌 이유: 번들러가 넣는 보조 함수(__name 등)가 page.evaluate 직렬화를 깨뜨리기 때문이다.
// 반환값은 모두 JSON 가능한 값이다. 규칙 번호는 KWCAG 2.2 검사항목 번호.
(function () {
  const MAX_SNIPPET = 300;
  const ICON_FONT = /material|symbols|icon|awesome|glyph/i;

  const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0;
  };
  const inHidden = (el) => !!el.closest('[aria-hidden="true"]');

  function cssPath(el) {
    if (el.id && document.querySelectorAll("#" + CSS.escape(el.id)).length === 1) return "#" + CSS.escape(el.id);
    const parts = [];
    let e = el;
    while (e && e.nodeType === 1 && e !== document.documentElement && parts.length < 5) {
      let s = e.localName;
      if (e.id) {
        parts.unshift(s + "#" + CSS.escape(e.id));
        break;
      }
      s += [...e.classList].slice(0, 2).map((c) => "." + CSS.escape(c)).join("");
      const sib = e.parentElement ? [...e.parentElement.children].filter((c) => c.localName === e.localName) : [];
      if (sib.length > 1) s += ":nth-of-type(" + (sib.indexOf(e) + 1) + ")";
      parts.unshift(s);
      e = e.parentElement;
    }
    return parts.join(" > ");
  }

  function snippet(el) {
    let o = el.outerHTML.replace(/\sdata-a11y-id="\d+"/g, "").replace(/\s+/g, " ");
    if (o.length <= MAX_SNIPPET) return o;
    const open = o.slice(0, o.indexOf(">") + 1);
    const text = norm(el.textContent).slice(0, 60);
    return open.slice(0, 200) + (text ? text + "…" : "…") + "</" + el.localName + ">";
  }

  function box(el) {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  }

  const isIconGlyph = (n) => n.nodeType === 1 && ICON_FONT.test(getComputedStyle(n).fontFamily || "");

  /** 화면에 보이는 글자(숨김·아이콘 글꼴 글자 제외). 이미지는 alt를 글자로 본다 */
  function visibleText(el, noImgAlt) {
    let t = "";
    (function walk(n) {
      if (n.nodeType === 3) {
        t += n.nodeValue;
        return;
      }
      if (n.nodeType !== 1) return;
      if (n.getAttribute("aria-hidden") === "true") return;
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      if (n !== el && isIconGlyph(n) && /^[a-z0-9_ ]+$/.test(norm(n.textContent))) return;
      if (n.localName === "img") {
        if (!noImgAlt) t += " " + (n.getAttribute("alt") || "") + " ";
        return;
      }
      for (const c of n.childNodes) walk(c);
    })(el);
    return norm(t);
  }

  /** 화면에 보이는 글자 조각(텍스트 노드) 수. 조각이 많으면 레이블이 아니라 카드 같은 복합 콘텐츠다 */
  function textChunks(el) {
    let n = 0;
    (function walk(node) {
      if (node.nodeType === 3) { if (norm(node.nodeValue)) n += 1; return; }
      if (node.nodeType !== 1) return;
      if (node.getAttribute("aria-hidden") === "true") return;
      const cs = getComputedStyle(node);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      if (node !== el && isIconGlyph(node) && /^[a-z0-9_ ]+$/.test(norm(node.textContent))) return;
      for (const c of node.childNodes) walk(c);
    })(el);
    return n;
  }

  /** 접근 가능한 이름(단순화한 계산). 출처: aria-labelledby > aria-label > 연결된 label > alt/value > 내용 > title */
  function accName(el, opts) {
    const o = opts || {};
    const lb = el.getAttribute("aria-labelledby");
    if (lb) {
      const t = norm(lb.split(/\s+/).map((id) => { const n = document.getElementById(id); return n ? n.textContent : ""; }).join(" "));
      if (t) return { name: t, source: "aria-labelledby" };
    }
    const al = norm(el.getAttribute("aria-label"));
    if (al) return { name: al, source: "aria-label" };
    if (el.labels && el.labels.length) {
      const t = norm([...el.labels].map((l) => l.textContent).join(" "));
      if (t) return { name: t, source: "label" };
    }
    const tag = el.localName;
    if (tag === "img" || tag === "area" || (tag === "input" && el.type === "image")) {
      const a = norm(el.getAttribute("alt"));
      if (a) return { name: a, source: "alt" };
    }
    if (tag === "input" && ["button", "submit", "reset"].includes(el.type)) {
      const v = norm(el.value);
      if (v) return { name: v, source: "value" };
    }
    if (tag === "a" || tag === "button" || tag === "summary" || /^(button|link|tab|menuitem)$/.test(el.getAttribute("role") || "")) {
      const t = visibleText(el);
      if (t) return { name: t, source: "content" };
    }
    const ti = norm(el.getAttribute("title"));
    if (ti && !o.ignoreTitle) return { name: ti, source: "title" };
    return { name: "", source: "" };
  }

  function add(out, ruleNo, verdict, el, message, extra) {
    out.push(Object.assign({ ruleNo, verdict, selector: cssPath(el), snippet: snippet(el), message, box: box(el) }, extra || {}));
  }

  function collect() {
    const out = [];
    const applicable = {};
    const set = (no, v) => { if (v) applicable[no] = true; else if (!(no in applicable)) applicable[no] = false; };

    // ── 5.1.1 적절한 대체 텍스트 제공 ─────────────────────────────
    {
      const GENERIC = /^(?:이미지|사진|그림|아이콘|배너|image|photo|picture|icon|img|banner)$/i;
      const FILE = /\.(?:png|jpe?g|gif|svg|webp|bmp|ico|avif)(?:\?.*)?$/i;
      const targets = [...document.querySelectorAll('img, area, input[type="image"], svg[role="img"], [role="img"], object')].filter(
        (el) => !inHidden(el) && (el.localName === "area" || isVisible(el)),
      );
      set("5.1.1", targets.length > 0);
      for (const el of targets) {
        const role = el.getAttribute("role");
        if (role === "presentation" || role === "none") continue;
        const isImg = el.localName === "img";
        const alt = el.getAttribute("alt");
        const { name } = accName(el, { ignoreTitle: true });
        if (isImg && alt === null && !name) {
          add(out, "5.1.1", "위반", el, "alt 속성이 없습니다. 이미지의 의미를 설명하는 대체 텍스트를 추가해 주세요.");
        } else if (!name) {
          if (isImg && alt === "") continue; // 장식 이미지로 표시됨
          add(out, "5.1.1", "위반", el, "대체 텍스트가 없습니다. aria-label 등으로 이미지의 의미를 설명해 주세요.");
        } else if (FILE.test(name) || (isImg && el.getAttribute("src") && name === (el.getAttribute("src").split("/").pop() || "").split("?")[0])) {
          add(out, "5.1.1", "위반", el, "대체 텍스트가 파일명(" + name + ")입니다. 이미지의 목적을 설명하는 문장으로 바꿔 주세요.");
        } else if (GENERIC.test(name)) {
          add(out, "5.1.1", "위반", el, "대체 텍스트가 '" + name + "'처럼 의미 없는 단어입니다. 이미지가 전달하는 내용을 써 주세요.");
        } else if (name.length > 125) {
          add(out, "5.1.1", "수동확인", el, "대체 텍스트가 125자를 넘습니다. 간단명료한지, 긴 설명은 별도로 제공되는지 확인해 주세요.");
        }
      }
    }

    // ── 5.2.1 자막 제공 / 5.4.2 자동 재생 금지 ────────────────────
    {
      const media = [...document.querySelectorAll("video, audio")].filter((el) => !inHidden(el));
      const frames = [...document.querySelectorAll("iframe")].filter((f) => /youtube|youtu\.be|vimeo|player|video|embed/i.test(f.getAttribute("src") || ""));
      set("5.2.1", media.length + frames.length > 0);
      set("5.4.2", media.length > 0);
      for (const el of media) {
        const hasTrack = !!el.querySelector('track[kind="captions"], track[kind="subtitles"], track:not([kind])');
        if (!hasTrack) add(out, "5.2.1", "수동확인", el, el.localName + " 요소에 자막(track)이 없습니다. 영상·음성에 자막·대본·수어가 있는지 확인해 주세요.");
        else add(out, "5.2.1", "수동확인", el, "자막 트랙이 있습니다. 음성 내용과 동기화되고 빠짐없이 제공되는지 확인해 주세요.");
        const playing = !el.paused && !el.muted && el.volume > 0 && el.currentTime > 0;
        if ((el.autoplay && !el.muted) || playing) add(out, "5.4.2", "위반", el, "소리가 자동으로 재생됩니다. 재생을 멈추는 수단을 제공하거나 3초 안에 멈추게 해 주세요.");
      }
      for (const f of frames) add(out, "5.2.1", "수동확인", f, "외부 동영상이 삽입되어 있습니다. 해당 영상에 자막이 있는지 확인해 주세요.");
    }

    // ── 5.3.1 표의 구성 ─────────────────────────────────────────
    {
      const tables = [...document.querySelectorAll("table")].filter((t) => isVisible(t) && !/^(presentation|none)$/.test(t.getAttribute("role") || ""));
      set("5.3.1", tables.length > 0);
      for (const t of tables) {
        if (!t.querySelector("th")) add(out, "5.3.1", "수동확인", t, "데이터 표에 제목 셀(th)이 없습니다. 배치용 표인지 데이터 표인지 확인해 주세요.");
        else add(out, "5.3.1", "수동확인", t, "표 제목 셀이 있습니다. 제목·요약과 행·열 제목의 연결이 데이터 구조에 맞는지 확인해 주세요.");
      }
    }

    // ── 6.1.3 조작 가능(컨트롤 크기, 권고) ───────────────────────
    {
      const MM6 = (6 / 25.4) * 96; // 대각선 6.0mm ≈ 22.7px
      const sel = 'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="radio"], summary';
      const els = [...document.querySelectorAll(sel)].filter((el) => isVisible(el) && !inHidden(el) && !el.disabled);
      set("6.1.3", els.length > 0);
      for (const el of els) {
        if (el.localName === "a" && getComputedStyle(el).display === "inline") {
          const p = el.parentElement;
          const own = p ? [...p.childNodes].some((n) => n.nodeType === 3 && norm(n.nodeValue)) : false;
          if (own) continue; // 문장 속 링크는 제외
        }
        let r = el.getBoundingClientRect();
        if (el.labels && el.labels.length && /^(checkbox|radio)$/.test(el.type || "")) {
          const lr = el.labels[0].getBoundingClientRect();
          if (lr.width * lr.height > r.width * r.height) r = lr;
        }
        const diag = Math.hypot(r.width, r.height);
        if (diag < MM6) {
          add(out, "6.1.3", "위반", el, "컨트롤 크기가 " + Math.round(r.width) + "×" + Math.round(r.height) + "px(대각선 " + diag.toFixed(1) + "px)로 6.0mm(약 22.7px)보다 작습니다(권고 기준).");
        }
      }
    }

    // ── 6.4.1 반복 영역 건너뛰기 ─────────────────────────────────
    {
      set("6.4.1", true);
      const links = [...document.querySelectorAll("a[href]")].filter((a) => !inHidden(a)).slice(0, 6);
      const skip = links.find((a) => {
        const h = a.getAttribute("href") || "";
        if (!h.startsWith("#") || h.length < 2) return false;
        try { return !!document.getElementById(decodeURIComponent(h.slice(1))); } catch { return false; }
      });
      if (!skip) {
        const hasMain = !!document.querySelector("main, [role='main']");
        const body = document.body;
        add(out, "6.4.1", hasMain ? "수동확인" : "위반", body, hasMain
          ? "본문으로 건너뛰는 링크가 없습니다. main 영역은 있으나 반복되는 메뉴를 건너뛸 수단이 필요한지 확인해 주세요."
          : "반복 영역을 건너뛰는 링크(본문 바로가기)가 없습니다. 페이지 맨 앞에 본문으로 이동하는 링크를 추가해 주세요.");
      }
    }

    // ── 6.4.2 제목 제공 (페이지·프레임) ──────────────────────────
    {
      set("6.4.2", true);
      const title = norm(document.title);
      if (!title) add(out, "6.4.2", "위반", document.documentElement, "페이지 제목(title)이 없습니다.");
      else if (/^(?:제목 ?없음|untitled|index|home|document|new page)$/i.test(title)) add(out, "6.4.2", "위반", document.documentElement, "페이지 제목이 '" + title + "'처럼 의미 없는 값입니다. 페이지 내용을 설명하는 제목을 써 주세요.");
      for (const f of document.querySelectorAll("iframe, frame")) {
        if (inHidden(f)) continue;
        if (!norm(f.getAttribute("title")) && !norm(f.getAttribute("aria-label"))) add(out, "6.4.2", "위반", f, f.localName + " 요소에 제목(title)이 없습니다. 프레임의 내용을 설명하는 제목을 추가해 주세요.");
      }
    }

    // ── 6.4.3 적절한 링크 텍스트 ─────────────────────────────────
    {
      const AMBIG = /^(?:여기|여기를 클릭|클릭|더보기|더 보기|자세히|자세히 보기|자세히보기|바로가기|바로 가기|more|read more|click here|here|link|링크)$/i;
      const links = [...document.querySelectorAll("a[href]")].filter((a) => isVisible(a) && !inHidden(a));
      set("6.4.3", links.length > 0);
      for (const a of links) {
        const { name } = accName(a);
        if (!name) add(out, "6.4.3", "위반", a, "링크 텍스트가 없습니다. 링크의 목적을 알 수 있는 텍스트나 aria-label을 추가해 주세요.");
        else if (AMBIG.test(name)) add(out, "6.4.3", "수동확인", a, "링크 텍스트가 '" + name + "'뿐이라 목적을 알기 어렵습니다. 주변 문맥으로 이해할 수 있는지 확인해 주세요.");
      }
    }

    // ── 6.5.3 레이블과 네임(보이는 글자가 접근 가능한 이름에 포함) ──
    {
      const strip = (s) => s.toLowerCase().replace(/[\s .,:;!?'"()\[\]{}\-_/\\|·•…]+/g, "");
      const els = [...document.querySelectorAll("a[href], button, [role='button'], input[type='button'], input[type='submit'], summary")].filter((el) => isVisible(el) && !inHidden(el));
      let any = false;
      for (const el of els) {
        const named = norm(el.getAttribute("aria-label")) || (el.getAttribute("aria-labelledby") ? accName(el).name : "");
        if (!named) continue;
        const vt = visibleText(el, true);
        if (!vt || !/[\p{L}\p{N}]/u.test(vt)) continue; // 보이는 글자가 없거나 기호(☀ 등)뿐인 아이콘 버튼
        if (vt.length > 100) continue; // 글자가 많은 카드·배너는 레이블이 아니라 콘텐츠다
        any = true;
        if (!strip(named).includes(strip(vt))) {
          // 글자 조각이 4개 이상이면 카드 같은 복합 콘텐츠라 어디까지가 레이블인지 기계가 확신할 수 없다 → 수동확인
          const composite = textChunks(el) >= 4;
          add(out, "6.5.3", composite ? "수동확인" : "위반", el, "접근 가능한 이름 '" + named + "'에 화면에 보이는 글자 '" + vt + "'이(가) 들어 있지 않습니다. " + (composite ? "여러 글자로 이루어진 카드라서 레이블 범위를 직접 확인해 주세요." : "이름에 보이는 글자를 포함해 주세요."));
        }
      }
      set("6.5.3", any);
    }

    // ── 7.1.1 기본 언어 표시 ─────────────────────────────────────
    {
      set("7.1.1", true);
      const lang = norm(document.documentElement.getAttribute("lang"));
      if (!lang) add(out, "7.1.1", "위반", document.documentElement, "html 요소에 lang 속성이 없습니다. 주로 사용하는 언어(예: ko)를 지정해 주세요.");
      else {
        let ok = true;
        try { Intl.getCanonicalLocales(lang); } catch { ok = false; }
        if (!ok) add(out, "7.1.1", "위반", document.documentElement, "lang 값 '" + lang + "'은(는) 올바른 언어 코드가 아닙니다.");
      }
    }

    // ── 7.2.1 사용자 요구에 따른 실행(새 창 사전 안내) ───────────
    {
      set("7.2.1", true);
      for (const a of document.querySelectorAll('a[target="_blank"]')) {
        if (inHidden(a)) continue;
        const text = norm((a.textContent || "") + " " + (a.getAttribute("title") || "") + " " + (a.getAttribute("aria-label") || "") + " " + [...a.querySelectorAll("img")].map((i) => i.getAttribute("alt") || "").join(" "));
        if (!/새\s*창|새\s*탭|new\s*(window|tab)|외부\s*링크|external/i.test(text)) {
          add(out, "7.2.1", "위반", a, "새 창으로 열리지만 미리 알려 주지 않습니다. 링크 텍스트나 title에 '새 창'임을 알려 주세요.");
        }
      }
    }

    // ── 7.3.2 레이블 제공 ────────────────────────────────────────
    {
      const sel = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), select, textarea';
      const els = [...document.querySelectorAll(sel)].filter((el) => isVisible(el) && !inHidden(el));
      set("7.3.2", els.length > 0);
      for (const el of els) {
        const hasVisibleLabel = (el.labels && el.labels.length && norm([...el.labels].map((l) => l.textContent).join(" "))) || el.getAttribute("aria-labelledby");
        if (hasVisibleLabel) continue;
        const aria = norm(el.getAttribute("aria-label"));
        const title = norm(el.getAttribute("title"));
        if (aria || title) {
          add(out, "7.3.2", "수동확인", el, "화면에 보이는 레이블이 없고 " + (aria ? "aria-label" : "title") + "만 있습니다. 눈에 보이는 레이블이 제공되는지 확인해 주세요.");
        } else if (el.getAttribute("placeholder")) {
          add(out, "7.3.2", "위반", el, "화면에 보이는 레이블이 없습니다. placeholder(\"" + el.getAttribute("placeholder") + "\")는 레이블을 대신할 수 없으니 label 요소를 연결해 주세요.");
        } else {
          add(out, "7.3.2", "위반", el, "입력 컨트롤에 레이블이 없습니다. label 요소를 연결해 주세요.");
        }
      }
    }

    // KWCAG 반자동 항목: 위험 신호를 찾고 확정할 수 없는 기준은 수동확인으로 남긴다.
    {
      const potential = [...document.querySelectorAll("[onclick], [onmousedown], [onmouseup], [onpointerdown], [onpointerup]")].filter((el) => isVisible(el) && !inHidden(el));
      const nonKeyboard = potential.filter((el) => !/^(a|button|input|select|textarea|summary)$/.test(el.localName) && !/^(button|link|checkbox|radio|switch|tab|menuitem)$/.test(el.getAttribute("role") || "") && !(el.hasAttribute("tabindex") && el.tabIndex >= 0) && !el.hasAttribute("onkeydown") && !el.hasAttribute("onkeyup"));
      const hasFocusableControl = !!document.querySelector('a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])');
      set("6.1.1", potential.length > 0 || hasFocusableControl);
      for (const el of nonKeyboard) add(out, "6.1.1", "위반", el, "마우스 이벤트가 있지만 키보드로 초점을 받거나 동작할 수 없는 요소입니다. 키보드 동작을 제공해 주세요.");
      for (const el of potential.filter((e) => !nonKeyboard.includes(e))) add(out, "6.1.1", "수동확인", el, "사용자 정의 동작이 있습니다. 키보드만으로 같은 기능을 사용할 수 있는지 확인해 주세요.");

      const accesskeys = [...document.querySelectorAll("[accesskey]")].filter((el) => isVisible(el) && !inHidden(el));
      const hasScript = document.scripts.length > 0;
      set("6.1.4", accesskeys.length > 0 || hasScript);
      for (const el of accesskeys) add(out, "6.1.4", "수동확인", el, "문자 단축키가 있습니다. 끄기·재지정이 가능하거나 초점이 있을 때만 동작하는지 확인해 주세요.");
      if (!accesskeys.length && hasScript) add(out, "6.1.4", "수동확인", document.scripts[0], "스크립트가 있어 문자 단축키를 사용하는지 소스만으로 판단할 수 없습니다. 단축키를 끄거나 재지정할 수 있는지 확인해 주세요.");

      const refresh = [...document.querySelectorAll('meta[http-equiv="refresh" i]')][0];
      const timerScripts = [...document.scripts].filter((s) => /setTimeout|setInterval|countdown|session.{0,20}(?:expire|timeout)|time.?limit/i.test(s.textContent || ""));
      set("6.2.1", !!refresh || timerScripts.length > 0);
      if (refresh) {
        const seconds = Number.parseFloat((refresh.getAttribute("content") || "").split(";")[0]);
        add(out, "6.2.1", Number.isFinite(seconds) && seconds < 20 ? "위반" : "수동확인", refresh, Number.isFinite(seconds) && seconds < 20 ? "20초보다 짧은 자동 이동·갱신이 설정되어 있습니다. 시간 제한을 해제하거나 조절 수단을 제공해 주세요." : "자동 이동·갱신이 설정되어 있습니다. 시간 제한을 조절하거나 해제할 수 있는지 확인해 주세요.");
      }
      for (const el of timerScripts.slice(0, 3)) add(out, "6.2.1", "수동확인", el, "시간 제한이나 카운트다운 관련 스크립트가 있습니다. 이용자가 제한을 해제하거나 충분한 시간을 연장할 수 있는지 확인해 주세요.");

      const animated = [...document.querySelectorAll("*")].filter((el) => isVisible(el) && !inHidden(el) && (getComputedStyle(el).animationName !== "none" && getComputedStyle(el).animationDuration !== "0s" || el.localName === "marquee" || (el.localName === "video" && el.autoplay) || (el.localName === "img" && /\.gif(?:$|[?#])/i.test(el.src))));
      set("6.2.2", animated.length > 0);
      for (const el of animated.slice(0, 5)) add(out, "6.2.2", "수동확인", el, "CSS 애니메이션이 있습니다. 멈춤·정지·이전·다음 기능이 있는지 확인해 주세요.");
      const flashing = animated.filter((el) => el.localName === "marquee" || el.localName === "img" && /\.gif(?:$|[?#])/i.test(el.src) || el.localName === "video" && el.autoplay || getComputedStyle(el).animationDuration.split(",").some((d) => { const n = Number.parseFloat(d); const ms = d.trim().endsWith("ms") ? n : n * 1000; return ms >= 20 && ms <= 333; }));
      set("6.3.1", flashing.length > 0);
      for (const el of flashing.slice(0, 5)) add(out, "6.3.1", "수동확인", el, "초당 3~50회에 해당할 수 있는 CSS 애니메이션입니다. 실제 깜빡임 횟수와 화면 면적 기준을 확인해 주세요.");

      const pdfs = [...document.querySelectorAll("a[href]")].filter((a) => /\.pdf(?:$|[?#])/i.test(a.getAttribute("href") || "") && isVisible(a) && !inHidden(a));
      set("6.4.4", pdfs.length > 0);
      for (const el of pdfs) add(out, "6.4.4", "수동확인", el, "PDF 링크가 있습니다. 쪽 이동 기능과 참조 위치 정보가 일관적인지 확인해 주세요.");
      const draggable = [...document.querySelectorAll('[draggable="true"], [ondragstart], [ontouchstart]')].filter((el) => isVisible(el) && !inHidden(el));
      const gestureScripts = [...document.scripts].filter((s) => /touchstart|touchmove|gesturechange|pointermove|dragstart/i.test(s.textContent || ""));
      set("6.5.1", draggable.length > 0);
      for (const el of draggable) add(out, "6.5.1", "수동확인", el, "끌기 또는 터치 동작이 있습니다. 단일 포인터로도 기능을 쓸 수 있는지 확인해 주세요.");
      for (const el of gestureScripts.slice(0, 3)) add(out, "6.5.1", "수동확인", el, "스크립트에서 포인터·터치 동작을 찾았습니다. 단일 포인터 대체 조작도 있는지 확인해 주세요.");
      const downEvents = potential.filter((el) => ["onmousedown", "onpointerdown", "ontouchstart"].some((a) => el.hasAttribute(a)));
      const downScripts = [...document.scripts].filter((s) => /addEventListener\s*\(\s*["'](?:mousedown|pointerdown|touchstart)/i.test(s.textContent || ""));
      set("6.5.2", downEvents.length > 0);
      for (const el of downEvents) add(out, "6.5.2", "수동확인", el, "포인터 누름 동작이 있습니다. 실행 전에 취소하거나 실행 후 되돌릴 수 있는지 확인해 주세요.");
      for (const el of downScripts.slice(0, 3)) add(out, "6.5.2", "수동확인", el, "스크립트에 포인터 누름 이벤트가 있습니다. 실행 취소나 되돌리기를 제공하는지 확인해 주세요.");
      const motionScripts = [...document.scripts].filter((s) => /DeviceMotionEvent|DeviceOrientationEvent|devicemotion|deviceorientation/.test(s.textContent || ""));
      set("6.5.4", motionScripts.length > 0);
      for (const el of motionScripts.slice(0, 3)) add(out, "6.5.4", "수동확인", el, "기기 움직임 감지 코드가 있습니다. 동작을 UI 컨트롤로도 조작·해제할 수 있는지 확인해 주세요.");

      const help = [...document.querySelectorAll("a[href]")].filter((a) => /도움말|문의|연락처|고객센터|faq|help|contact/i.test(norm(a.textContent) + " " + (a.getAttribute("href") || "")) && isVisible(a) && !inHidden(a));
      set("7.2.2", help.length > 0);
      for (const el of help) add(out, "7.2.2", "수동확인", el, "도움 정보 링크가 있습니다. 페이지마다 같은 상대적 위치·순서로 제공되는지 확인해 주세요.");

      const forms = [...document.querySelectorAll("form")].filter(isVisible);
      const invalid = forms.flatMap((form) => [...form.querySelectorAll("input:invalid, select:invalid, textarea:invalid")]);
      set("7.3.1", forms.some((form) => form.querySelector("input,select,textarea")));
      for (const el of invalid) {
        const linked = (el.getAttribute("aria-describedby") || "").split(/\s+/).some((id) => { const n = document.getElementById(id); return n && /오류|잘못|필수|error|invalid/i.test(norm(n.textContent)); });
        add(out, "7.3.1", linked ? "수동확인" : "위반", el, linked ? "오류 안내가 연결되어 있습니다. 원인과 정정 방법을 설명하는지 확인해 주세요." : "유효하지 않은 입력에 오류 안내가 연결되지 않았습니다. 위치·원인·정정 방법을 텍스트로 제공해 주세요.");
      }
      const captcha = [...document.querySelectorAll("iframe, img, input, [role='img']")].filter((el) => /captcha|recaptcha|보안문자|자동입력방지/i.test((el.getAttribute("src") || "") + " " + (el.getAttribute("alt") || "") + " " + (el.getAttribute("name") || "") + " " + (el.getAttribute("title") || "")) && isVisible(el));
      set("7.3.3", captcha.length > 0);
      for (const el of captcha) add(out, "7.3.3", "수동확인", el, "인지 기능 테스트로 보이는 인증 요소가 있습니다. 다른 인증 방법도 제공되는지 확인해 주세요.");
      const personal = [...document.querySelectorAll("input")].filter((el) => isVisible(el) && /name|email|phone|address|이름|메일|전화|주소/i.test((el.name || "") + " " + (el.id || "") + " " + (el.autocomplete || "")));
      set("7.3.4", personal.length > 0);
      for (const el of personal.filter((e) => !e.autocomplete || e.autocomplete === "off")) add(out, "7.3.4", "수동확인", el, "개인정보 입력 필드에 자동완성 힌트가 없습니다. 자동 입력 또는 선택 입력이 제공되는지 확인해 주세요.");

      const roles = [...document.querySelectorAll("[role]")].filter((el) => isVisible(el) && !inHidden(el));
      const nativeControls = [...document.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea')].filter((el) => isVisible(el) && !inHidden(el));
      set("8.2.1", roles.length > 0 || nativeControls.length > 0);
      for (const el of roles) {
        const role = el.getAttribute("role") || "";
        if (/^(button|link|checkbox|radio|switch|tab|menuitem|textbox|combobox)$/.test(role) && !accName(el).name) add(out, "8.2.1", "위반", el, `role="${role}" 컨트롤의 접근 가능한 이름이 없습니다.`);
      }
      if (roles.length > 0) add(out, "8.2.1", "수동확인", roles[0], "ARIA 역할을 사용하는 요소가 있습니다. 이름·역할·상태·값이 보조기술에 올바르게 전달되는지 확인해 주세요.");
      else if (nativeControls.length > 0) add(out, "8.2.1", "수동확인", nativeControls[0], "사용자 인터페이스 컨트롤이 있습니다. 이름·역할·상태·값이 접근성 API와 보조기술에 올바르게 전달되는지 확인해 주세요.");
    }

    // 자동 판정할 수 없는 콘텐츠·시각 기준은 징후가 있는 경우 수동확인을 제공한다.
    {
      const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(isVisible);
      const positiveTab = [...document.querySelectorAll("[tabindex]")].filter((e) => Number(e.getAttribute("tabindex")) > 0 && isVisible(e));
      set("5.3.2", true);
      for (const el of positiveTab) add(out, "5.3.2", "수동확인", el, "양수 tabindex가 있어 DOM 순서와 화면·읽기 순서가 다를 수 있습니다. 논리적 순서를 확인해 주세요.");
      if (headings.length > 1) add(out, "5.3.2", "수동확인", headings[0], "제목 구조가 있습니다. CSS 배치와 보조기술 읽기 순서가 논리적으로 일치하는지 확인해 주세요.");
      const directional = [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && /빨간색|파란색|초록색|왼쪽|오른쪽|위쪽|아래쪽|동그라미|세모|네모|소리로|색으로/i.test(norm(e.textContent)) && isVisible(e) && !inHidden(e));
      set("5.3.3", directional.length > 0);
      for (const el of directional) add(out, "5.3.3", "수동확인", el, "색·방향·모양·소리에 의존하는 지시일 수 있습니다. 텍스트 이름 등 다른 방법도 제공되는지 확인해 주세요.");
      const semanticHints = [...document.querySelectorAll("[class], [style]")].filter((e) => isVisible(e) && /선택|필수|오류|성공|실패|경고/.test(norm(e.textContent)) && (e.hasAttribute("style") || /(?:color|status|error|success|warning|selected|required)/i.test(typeof e.className === "string" ? e.className : ""))).slice(0, 8);
      set("5.4.1", semanticHints.length > 0);
      for (const el of semanticHints) add(out, "5.4.1", "수동확인", el, "색으로 상태를 표현할 수 있는 요소입니다. 텍스트·아이콘·무늬도 함께 제공되는지 확인해 주세요.");
      const regions = [...document.querySelectorAll("main section, main article, [role='main'] section, [role='main'] article")].filter(isVisible);
      set("5.4.4", regions.length > 1);
      if (regions.length > 1) add(out, "5.4.4", "수동확인", regions[0], "인접한 콘텐츠 영역이 있습니다. 테두리·배경·간격으로 서로 구분되는지 확인해 주세요.");
    }

    // 페이지 정보
    const de = document.documentElement;
    return { findings: out, applicable, info: { title: norm(document.title), width: Math.max(de.scrollWidth, innerWidth), height: Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0) } };
  }

  // ── 6.1.2 초점 이동과 표시: Tab 키로 이동하며 초점 표시가 생기는지 본다 ──
  const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';
  const sig = (el) => { const c = getComputedStyle(el); return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.borderTopColor, c.borderTopWidth, c.backgroundColor, c.color, c.textDecorationLine].join("|"); };

  // 초점 표시는 요소 자신뿐 아니라 안쪽 요소(.card:focus-visible .frame)나 바깥 요소(:focus-within)에 줄 수 있다.
  // 그래서 요소 + 자손(40개까지) + 조상(2단계)의 스타일을 함께 비교한다.
  function sigAll(el) {
    const list = [el].concat([...el.querySelectorAll("*")].slice(0, 40));
    let p = el.parentElement;
    for (let i = 0; i < 2 && p; i++) { list.push(p); p = p.parentElement; }
    return list.map(sig).join("||");
  }

  function prepareFocus() {
    let n = 0;
    window.__a11yBase = {};
    document.querySelectorAll(FOCUSABLE).forEach((el) => {
      if (!isVisible(el) || inHidden(el)) return;
      el.setAttribute("data-a11y-id", String(++n));
      window.__a11yBase[n] = sigAll(el);
    });
    return n;
  }

  function checkActive() {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const id = el.getAttribute("data-a11y-id");
    if (!id) return { skip: true };
    return { id, changed: sigAll(el) !== window.__a11yBase[id], selector: cssPath(el), snippet: snippet(el), box: box(el) };
  }

  window.__a11y = { collect, prepareFocus, checkActive };
})();
