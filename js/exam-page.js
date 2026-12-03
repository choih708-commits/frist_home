// 시험지 페이지(exam.html): 과목을 고르면 큰 화면에서 CBT 모의고사를 봐요.
// - 과목은 data/quiz.csv의 '구분'마다 하나씩 자동으로 생겨요. 맨 앞에는 모든 문제를 모은 '전체 모의고사'가 있어요.
// - 과목 이름·아이콘은 js/exam.js의 EXAM_SETS에서 바꿔요. 여기에 없는 구분은 구분 이름 그대로 나와요.
// - 주소 끝에 #mercury 처럼 구분 이름을 붙이면 그 과목 시험지가 바로 열려요.
(function () {
  const pick = document.getElementById("exam-pick");
  const sets = document.getElementById("exam-sets");
  const sheet = document.getElementById("exam-sheet");
  const titleEl = sheet.querySelector(".exam-title");
  const timerEl = sheet.querySelector(".exam-timer");
  const body = sheet.querySelector(".exam-body");

  const engine = createExam({
    body,
    timerEl,
    askName: true,
    closeLabel: "☰ 과목 목록",
    onClose: backToList,
    isActive: () => !sheet.hidden,
  });
  sheet.querySelector(".exam-back").addEventListener("click", backToList);

  let groups = {};
  const fmt = (sec) => `${Math.floor(sec / 60)}분`;
  const infoOf = examSetInfo;
  const questionsOf = (key) => examQuestionsOf(groups, key);

  function openSet(key) {
    const questions = questionsOf(key);
    if (!questions.length) return false;
    const info = infoOf(key);
    titleEl.textContent = `${info.icon} ${info.name}`;
    pick.hidden = true;
    sheet.hidden = false;
    engine.load(questions);
    if (location.hash !== "#" + key) history.replaceState(null, "", "#" + key);
    sheet.scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  function backToList() {
    if (engine.isRunning() && !confirm("시험을 그만둘까요? 고른 답이 모두 사라져요.")) return;
    engine.reset();
    sheet.hidden = true;
    pick.hidden = false;
    history.replaceState(null, "", location.pathname);
    pick.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderSets() {
    sets.innerHTML = "";
    ["all", ...Object.keys(groups)].forEach((key) => {
      const n = questionsOf(key).length;
      const info = infoOf(key);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "exam-set" + (key === "all" ? " featured" : "");
      card.innerHTML = `
        <span class="set-icon">${info.icon}</span>
        <span class="set-name"></span>
        <span class="set-desc"></span>
        <span class="set-meta">${n}문제 · ${fmt(n * EXAM_SECONDS_PER_QUESTION)}</span>
        <span class="set-go">시험 보기 ▶</span>
      `;
      card.querySelector(".set-name").textContent = info.name;
      card.querySelector(".set-desc").textContent = info.desc;
      card.addEventListener("click", () => openSet(key));
      sets.appendChild(card);
    });
  }

  // 주소 끝의 #구분 이름으로 과목 열기 (시험 중이면 확인을 받아요)
  function openFromHash() {
    const key = decodeURIComponent(location.hash.slice(1));
    if (!key || !questionsOf(key).length) return;
    if (engine.isRunning() && !confirm("보고 있던 시험을 그만두고 다른 과목을 열까요?")) return;
    openSet(key);
  }

  loadQuizzes()
    .then((g) => {
      groups = g;
      renderSets();
      openFromHash();
      window.addEventListener("hashchange", openFromHash);
    })
    .catch((err) => {
      console.error(err);
      showQuizError(sets);
    });
})();
