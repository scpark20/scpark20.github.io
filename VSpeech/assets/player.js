"use strict";

// The two deferred scripts also work when index.html is opened directly.
(() => {
  // Only speakers with both languages appear in the synthesis grid.
  const speakers = Object.keys(bank)
    .filter((key) => key.startsWith("r"))
    .map((key) => Number(key.slice(1)))
    .filter((i) => bank["e" + i] && bank["k" + i])
    .sort((a, b) => a - b);
  const ids = speakers.filter((i) => bank["v" + i + i]);
  const language = new URLSearchParams(location.search).get("lang");
  let en = language === "en" || (language !== "ko" && !navigator.language.startsWith("ko"));
  const $ = (x) => document.querySelector(x),
    all = (x) => [...document.querySelectorAll(x)],
    svg = (d, w = 18) =>
      '<svg aria-hidden="true" width="' +
      w +
      '" height="' +
      w +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      d +
      "</svg>";
  const play = svg(
      '<path fill="currentColor" stroke="none" d="M6 4.6Q6 2 8.3 3.4L21 11Q22.6 12 21 13L8.3 20.6Q6 22 6 19.4Z"/>',
    ),
    pause = svg('<path stroke-width="4" d="M8 5v14M16 5v14"/>'),
    globe = svg(
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
      16,
    ),
    listIcon = svg(
      '<path d="M3 5h17M3 11h10M3 17h7"/><path d="M16 12v9l6-4.5z" fill="currentColor"/>',
      17,
    );
  const t = (ko, us) => (en ? us : ko),
    who = (n) => "Speaker " + String(+n + 1).padStart(2, "0"),
    stamp = (n) => n.toFixed(1) + "s";
  // The tour follows the two examples illustrated in the README.
  const tour = ["r1", "e1", "r5", "k5", "v01", "v05"];
  const rows = speakers.map((i) => ["r", "e", "k"].map((a) => a + i));
  function title(k) {
    const n = +k.slice(1),
      type = k[0];
    if (type === "v") return [who(ids[k[1]]) + " → " + who(ids[k[2]]), "Voice Conversion"];
    if (type === "d") return [t("낭독", "Reading") + " → " + who(n), "Voice Conversion"];
    return [who(n), { r: t("참조 음성", "Reference"), e: "English", k: "한국어" }[type]];
  }
  function art(n) {
    let s = '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">';
    for (let j = 0; j < 11; j++)
      s +=
        '<ellipse cx="16" cy="16" rx="14" ry="' +
        (4 + j * 0.6) +
        '" transform="rotate(' +
        (n * 36 + j * (10 + (n % 4))) +
        ' 16 16)" stroke="hsl(' +
        (163 + n * 13) +
        ',74%,74%)" opacity=".86" stroke-width=".85"/>';
    return s + "</svg>";
  }
  function clip(k, mini) {
    const v = bank[k],
      isVC = k[0] === "v",
      m = isVC ? 26 : 44,
      d = [];
    for (let i = 0; i < m; i++) {
      const a = Math.max(
        5,
        ...v.peaks.slice(Math.floor((i * 144) / m), Math.floor(((i + 1) * 144) / m)),
      );
      d.push("M" + (i * 4 + 2) + " " + (51 - a / 2) + "v" + a);
    }
    const w =
      '<svg viewBox="0 0 ' +
      m * 4 +
      ' 102" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2.35" d="' +
      d.join("") +
      '"/></svg>';
    const label = title(k).join(" · ");
    return (
      '<button class="clip ' +
      (k[0] === "r" ? "ref" : "") +
      '" data-key="' +
      k +
      '" aria-pressed="false" aria-label="' +
      label +
      '" title="' +
      label +
      " · " +
      stamp(v.dur) +
      '"><span class="micro">' +
      mini +
      '</span><span class="disc">' +
      play +
      '</span><span class="pattern">' +
      w +
      w +
      "</span>" +
      (isVC ? "" : '<span class="duration">' + stamp(v.dur) + "</span>") +
      "</button>"
    );
  }
  function grid() {
    const cols = [t("참조 음성", "Reference"), "English", "한국어"];
    const head = cols.map((c, i) => '<span class="' + (i ? "" : "mint") + '">' + c + "</span>").join("");
    const speech =
      '<div class="row head"><span>' +
      t("화자", "Speaker") +
      "</span>" +
      head +
      "</div>" +
      rows
        .map((ks, i) => {
          const button =
            '<button class="pair" data-row="' +
            i +
            '" data-short="' +
            t("이어 듣기", "Play row") +
            '" title="' +
            who(i) +
            t(" 이어 듣기", " · Play row") +
            '" aria-label="' +
            who(i) +
            t(" 이어 듣기", " · Play row") +
            '">' +
            listIcon +
            "</button>";
          return (
            '<div class="row"><div class="who">' +
            art(i) +
            who(i) +
            button +
            "</div>" +
            ks.map((k, j) => clip(k, cols[j])).join("") +
            "</div>"
          );
        })
        .join("");
    const vc =
      '<div class="row head"><span>' +
      t("원 화자 ↓　목표 →", "From ↓　To →") +
      "</span>" +
      ids.map((n) => "<span>" + who(n) + "</span>").join("") +
      "</div>" +
      ids
        .map(
          (n, i) =>
            '<div class="row"><div class="who">' +
            who(n) +
            '<span class="duration">' +
            stamp(bank["v" + i + "0"].dur) +
            "</span></div>" +
            ids.map((id, j) => clip("v" + i + j, who(id))).join("") +
            "</div>",
        )
        .join("");
    const extra = speakers
      .filter((n) => bank["d" + n])
      .map((n) => clip("d" + n, who(n)))
      .join("");
    return [speech, vc, extra];
  }

  // Use one media element for the entire session, including consecutive clips on mobile.
  const audio = new Audio();
  audio.preload = "none";
  const seek = $("#seek");
  const dock = $("#dock");
  const toggle = $("#toggle");
  const tourButton = $("#demo");
  let current = "",
    group = "",
    queue = [],
    position = 0,
    serial = 0;
  let selected;
  let lastTrigger;

  function render() {
    document.documentElement.lang = en ? "en" : "ko";
    all("[data-l]").forEach((el) => (el.innerHTML = el.dataset.l.split("|")[+en]));
    $("#lang").innerHTML = globe + (en ? "한국어" : "EN");
    $("#lang").setAttribute("aria-label", en ? "한국어로 보기" : "View in English");
    seek.setAttribute("aria-label", t("재생 위치", "Playback position"));
    dock.setAttribute("aria-label", t("청음 플레이어", "Audio player"));
    $("#close").setAttribute("aria-label", t("재생 종료", "Stop"));
    const [speech, vc, extra] = grid();
    $("#speech").innerHTML = speech;
    $("#matrix").innerHTML = vc;
    $("#extras").innerHTML = extra;
    selected = null;
    sync();
  }

  function tick() {
    if (!current || !selected) return;
    const dur = bank[current].dur;
    selected
      .querySelector(".pattern")
      .style.setProperty("--p", Math.min(100, (position / dur) * 100) + "%");
    $("#elapsed").textContent = stamp(position) + " / " + stamp(dur);
    seek.value = position;
  }

  function mark(el, active, playing) {
    if (!el) return;
    el.classList.toggle("selected", active);
    el.classList.toggle("playing", playing);
    el.setAttribute("aria-pressed", String(playing));
    el.querySelector(".disc").innerHTML = playing ? pause : play;
    if (!active) el.querySelector(".pattern").style.removeProperty("--p");
  }

  function sync() {
    const playing = !!current && !audio.paused;
    if (selected?.dataset.key !== current) mark(selected, false, false);
    selected = current ? document.querySelector('[data-key="' + current + '"]') : null;
    mark(selected, true, playing);
    const tourOn = group === "tour";
    tourButton.innerHTML =
      (tourOn && playing ? pause : play) +
      (tourOn
        ? (playing ? t("일시정지", "Pause") : t("이어서 듣기", "Resume")) +
          " · " +
          (tour.length - queue.length) +
          "/" +
          tour.length
        : t("데모 듣기", "Play demo"));
    tourButton.setAttribute("aria-pressed", String(tourOn && playing));
    all(".pair").forEach((b, i) => {
      const on = group === "row" + i && playing;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? pause : listIcon;
      const action = on ? t("일시정지", "Pause") : t("이어 듣기", "Play row");
      b.dataset.short = action;
      b.title = who(i) + " · " + action;
      b.setAttribute("aria-label", b.title);
    });
    dock.hidden = !current;
    if (!current) return;
    const [name, extra] = title(current);
    $("#now").innerHTML = name + "<small>" + extra + "</small>";
    toggle.innerHTML = playing ? pause : play;
    toggle.setAttribute("aria-label", playing ? t("일시정지", "Pause") : t("재생", "Play"));
    seek.max = bank[current].dur;
    tick();
  }
  function stop() {
    serial++;
    current = "";
    queue = [];
    group = "";
    position = 0;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (dock.contains(document.activeElement)) lastTrigger?.focus({ preventScroll: true });
    sync();
  }
  function fail() {
    if (!current) return;
    stop();
    $("#status").textContent = t(
      "음성을 재생할 수 없습니다. 다시 눌러 주세요.",
      "Could not play this clip. Press play to try again.",
    );
  }
  function resume() {
    const request = serial;
    audio.play().catch((e) => {
      if (e.name !== "AbortError" && serial === request) fail();
    });
    sync();
  }
  function start(key, at = 0, next = [], name = "") {
    serial++;
    audio.pause();
    current = key;
    group = name;
    queue = next;
    position = Math.max(0, Math.min(at, bank[key].dur - 0.03));
    $("#status").textContent = "";
    audio.src = bank[key].src;
    // Before metadata arrives this sets the initial playback position.
    audio.currentTime = position;
    resume();
  }
  function pauseOrResume() {
    if (!current) return;
    if (audio.paused) resume();
    else {
      audio.pause();
      sync();
    }
  }
  function sequence(name, list) {
    if (group === name && current) pauseOrResume();
    else start(list[0], 0, list.slice(1), name);
  }
  function choose(key) {
    if (key === current) {
      group = "";
      queue = [];
      pauseOrResume();
      return;
    }
    // Only a shared source utterance supports a time-aligned comparison.
    const sameSource =
      (key[0] === "v" && current.slice(0, 2) === key.slice(0, 2)) ||
      (key[0] === "d" && current[0] === "d");
    start(key, sameSource ? (audio.readyState ? audio.currentTime : position) : 0);
  }

  audio.onloadedmetadata = () => {
    if (!current) return;
    if (position > 0 && Math.abs(position - audio.currentTime) > 0.05) audio.currentTime = position;
  };
  audio.ontimeupdate = () => {
    if (current && audio.readyState > 0) {
      position = audio.currentTime;
      tick();
    }
  };
  audio.onplay = audio.onpause = sync;
  audio.onended = () => {
    if (!audio.ended || !current) return;
    if (queue.length) start(queue[0], 0, queue.slice(1), group);
    else stop();
  };
  audio.onerror = () => {
    if (audio.error) fail();
  };
  $("#lang").onclick = () => {
    en = !en;
    const url = new URL(location.href);
    url.searchParams.set("lang", en ? "en" : "ko");
    if (url.protocol !== "file:") history.replaceState(null, "", url);
    render();
  };
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".clip,.pair,#demo");
    if (!button) return;
    lastTrigger = button;
    if (button === tourButton) sequence("tour", tour);
    else if (button.dataset.key) choose(button.dataset.key);
    else sequence("row" + button.dataset.row, rows[button.dataset.row]);
  });
  toggle.onclick = pauseOrResume;
  $("#close").onclick = stop;
  seek.oninput = () => {
    if (!current) return;
    position = +seek.value;
    audio.currentTime = position;
    tick();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      stop();
      $("#status").textContent = "";
    }
  });
  render();
})();
