// 전체 화면 CBT 시험장 (cbt.html)
// 1. 수험자 확인: 이름(선택)과 과목을 고르고 '시험장 입장'
// 2. 그다음은 js/exam.js의 createExam이 안내 → 시험 → 제출 → 채점을 보여 줘요.
// - 주소 끝에 #mercury 처럼 구분 이름을 붙이면 그 과목이 미리 골라져 있어요.
(function () {
  const body = document.getElementById("cbt-body");
  const timerEl = document.getElementById("cbt-timer");
  const subjectEl = document.getElementById("cbt-subject");
  const takerEl = document.getElementById("cbt-taker");

  const engine = createExam({ body, timerEl, closeLabel: "🏠 처음으로", onClose: showLogin });
  let groups = {};
  let taker = "";
  let subject = decodeURIComponent(location.hash.slice(1)) || "all";

  // ===== 글자 크기 =====
  document.querySelectorAll(".cbt-zoom button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.body.style.setProperty("--cbt-zoom", btn.dataset.zoom);
      document.querySelectorAll(".cbt-zoom button").forEach((b) => b.classList.toggle("on", b === btn));
    });
  });

  // 시험 중에 페이지를 나가려고 하면 한 번 더 물어봐요
  window.addEventListener("beforeunload", (e) => {
    if (engine.isRunning()) { e.preventDefault(); e.returnValue = ""; }
  });
  document.querySelector(".cbt-exit").addEventListener("click", (e) => {
    if (engine.isRunning() && !confirm("시험을 그만두고 나갈까요? 고른 답이 모두 사라져요.")) e.preventDefault();
  });

  // ===== 1. 수험자 확인 =====
  function showLogin() {
    if (engine.isRunning() && !confirm("시험을 그만둘까요? 고른 답이 모두 사라져요.")) return;
    engine.reset();
    timerEl.textContent = "--:--";
    timerEl.className = "exam-timer";
    subjectEl.textContent = "-";
    takerEl.textContent = taker || "-";

    const keys = ["all", ...Object.keys(groups)];
    if (!keys.includes(subject)) subject = "all";

    body.innerHTML = `
      <form class="cbt-login">
        <h2>수험자 확인</h2>
        <p class="cbt-login-sub">이름을 쓰고 시험 볼 과목을 골라 주세요.</p>
        <label class="exam-name">
          <span>수험자 이름 <small>(선택)</small></span>
          <input type="text" name="taker" maxlength="20" placeholder="예: 홍길동" autocomplete="off">
        </label>
        <fieldset class="cbt-subjects">
          <legend>과목</legend>
          <div class="cbt-subject-list"></div>
        </fieldset>
        <button type="submit" class="exam-btn cbt-enter">시험장 입장 ▶</button>
      </form>
    `;
    const form = body.querySelector("form");
    form.taker.value = taker;
    const list = body.querySelector(".cbt-subject-list");
    keys.forEach((key) => {
      const info = examSetInfo(key);
      const n = examQuestionsOf(groups, key).length;
      const label = document.createElement("label");
      label.className = "cbt-subject";
      label.innerHTML = `
        <input type="radio" name="subject">
        <span class="s-icon">${info.icon}</span>
        <span class="s-name"></span>
        <span class="s-meta">${n}문제 · ${Math.floor((n * EXAM_SECONDS_PER_QUESTION) / 60)}분</span>
      `;
      label.querySelector("input").value = key;
      label.querySelector("input").checked = key === subject;
      label.querySelector(".s-name").textContent = info.name;
      list.appendChild(label);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      taker = form.taker.value.trim();
      subject = form.querySelector("input[name=subject]:checked")?.value || "all";
      enter();
    });
    form.taker.focus();
  }

  // ===== 2. 시험장 입장 =====
  function enter() {
    const info = examSetInfo(subject);
    subjectEl.textContent = `${info.icon} ${info.name}`;
    takerEl.textContent = taker || "-";
    history.replaceState(null, "", "#" + subject);
    engine.load(examQuestionsOf(groups, subject), { taker });
  }

  loadQuizzes()
    .then((g) => { groups = g; showLogin(); })
    .catch((err) => { console.error(err); showQuizError(body); });
})();
