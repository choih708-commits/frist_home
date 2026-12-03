// CBT 모의고사 공통 코드
// - createExam(...)  : 시험 화면(안내 → 시험 → 제출 → 채점)을 만드는 엔진.
//                      태양계 페이지의 오른쪽 사이드바와 시험지 페이지(exam.html)가 함께 써요.
// - 사이드바 연결    : 카드에 data-exam="구분 이름"을 붙이면 눌렀을 때 사이드바가 열려요. (예: data-exam="mercury")
// - 문제는 data/quiz.csv에서 읽어요 (js/quiz.js의 loadQuizzes 사용).
// - 제출하기 전까지는 답을 바꿀 수 있고, 시간이 끝나면 자동으로 제출돼요.

const EXAM_MARKS = ["①", "②", "③", "④"];
const EXAM_SECONDS_PER_QUESTION = 60; // 문제당 제한 시간 (초)
const EXAM_PASS_SCORE = 60; // 합격 기준 점수

// 과목 이름·아이콘·설명 (quiz.csv의 '구분' 이름별). 여기에 없는 구분은 구분 이름 그대로 나와요.
// 'all'은 모든 문제를 모은 전체 모의고사예요. 시험지 페이지와 전체 화면 CBT가 함께 써요.
const EXAM_SETS = {
  all: { icon: "🌌", name: "전체 모의고사", desc: "모든 과목의 문제를 한 번에" },
  home: { icon: "🔭", name: "우주 종합", desc: "태양계와 은하 기본 상식" },
  mercury: { icon: "🪨", name: "수성", desc: "태양에 가장 가까운 행성" },
  venus: { icon: "🟡", name: "금성", desc: "가장 뜨겁고 밝은 행성" },
};
const examSetInfo = (key) => EXAM_SETS[key] || { icon: "📝", name: key, desc: "" };
const examQuestionsOf = (groups, key) => (key === "all" ? Object.values(groups).flat() : groups[key] || []);

// opts: { body, timerEl, onClose(), isActive(), askName }
function createExam(opts) {
  const { body, timerEl } = opts;
  const MARKS = EXAM_MARKS;
  let exam = null; // 지금 보고 있는 시험

  const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
  const isRunning = () => !!(exam && exam.started && !exam.submitted);

  // extra: { taker } — 수험자 이름을 밖에서 받은 경우 (전체 화면 CBT)
  function load(questions, extra = {}) {
    stopTimer();
    timerEl.textContent = "";
    timerEl.className = timerEl.className.replace(/\s*warn/g, "");
    const taker = extra.taker ?? exam?.taker ?? "";
    exam = { questions, answers: [], current: 0, timeLeft: 0, started: false, submitted: false, taker };
    showIntro();
  }

  function reset() {
    stopTimer();
    exam = null;
  }

  // ===== 1. 수험자 안내 =====
  function showIntro() {
    const n = exam.questions.length;
    body.innerHTML = `
      <div class="exam-intro">
        <h3>수험자 안내</h3>
        ${opts.askName ? `
        <label class="exam-name">
          <span>수험자 이름 <small>(선택)</small></span>
          <input type="text" maxlength="20" placeholder="이름을 쓰면 성적표에 나와요" autocomplete="off">
        </label>` : ""}
        <ul class="exam-rules">
          <li><span>문항 수</span><b>${n}문제</b></li>
          <li><span>제한 시간</span><b>${fmt(n * EXAM_SECONDS_PER_QUESTION)}</b></li>
          <li><span>합격 기준</span><b>${EXAM_PASS_SCORE}점 이상</b></li>
        </ul>
        <ul class="exam-notes">
          <li>답은 <b>제출하기 전까지</b> 몇 번이든 바꿀 수 있어요.</li>
          <li>오른쪽 <b>답안 표기란</b>에서 바로 답을 고르거나 문제로 이동할 수 있어요.</li>
          <li>시간이 끝나면 <b>자동으로 제출</b>돼요.</li>
          <li>키보드: <kbd>1</kbd>~<kbd>4</kbd> 답 고르기, <kbd>←</kbd> <kbd>→</kbd> 문제 이동</li>
        </ul>
        <button type="button" class="exam-btn exam-start">▶ 시험 시작</button>
      </div>
    `;
    const nameInput = body.querySelector(".exam-name input");
    if (nameInput) {
      nameInput.value = exam.taker;
      nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") startExam(); });
    }
    body.querySelector(".exam-start").addEventListener("click", startExam);
    body.querySelector(".exam-start").focus();
  }

  // ===== 2. 시험 보기 =====
  function startExam() {
    const nameInput = body.querySelector(".exam-name input");
    if (nameInput) exam.taker = nameInput.value.trim();
    const n = exam.questions.length;
    exam.answers = new Array(n).fill(null);
    exam.current = 0;
    exam.timeLeft = n * EXAM_SECONDS_PER_QUESTION;
    exam.totalTime = exam.timeLeft;
    exam.started = true;
    exam.submitted = false;
    exam.timeUp = false;
    updateTimer();
    exam.timer = setInterval(() => {
      exam.timeLeft--;
      updateTimer();
      if (exam.timeLeft <= 0) submit(true);
    }, 1000);
    renderTest();
  }

  function stopTimer() {
    if (exam && exam.timer) clearInterval(exam.timer);
  }

  function updateTimer() {
    timerEl.textContent = `⏱ ${fmt(Math.max(0, exam.timeLeft))}`;
    timerEl.classList.toggle("warn", exam.timeLeft <= 30);
  }

  function choose(qIndex, optIndex) {
    exam.answers[qIndex] = optIndex;
    renderTest();
  }

  function goTo(i) {
    exam.current = Math.max(0, Math.min(exam.questions.length - 1, i));
    renderTest();
  }

  function renderTest() {
    const { questions, answers, current } = exam;
    const n = questions.length;
    const item = questions[current];
    const done = answers.filter((a) => a !== null).length;

    // 왼쪽: 문제 / 오른쪽: 답안 표기란 + 답안 제출
    body.innerHTML = `
      <div class="exam-grid">
        <div class="exam-main">
          <div class="exam-progress">
            <span>문제 <b>${current + 1}</b> / ${n}</span>
            <span class="exam-done">푼 문제 <b>${done}</b> / ${n}</span>
          </div>
          <div class="exam-question">
            <div class="exam-qnum">${current + 1}.</div>
            <p class="exam-qtext"></p>
            <div class="exam-options"></div>
          </div>
          <div class="exam-nav">
            <button type="button" class="exam-btn ghost prev" ${current === 0 ? "disabled" : ""}>◀ 이전</button>
            <button type="button" class="exam-btn ghost next" ${current === n - 1 ? "disabled" : ""}>다음 ▶</button>
          </div>
        </div>
        <div class="exam-side">
          <div class="omr">
            <div class="omr-title">답안 표기란</div>
            <div class="omr-rows"></div>
          </div>
          <button type="button" class="exam-btn exam-submit">답안 제출</button>
        </div>
      </div>
    `;
    body.querySelector(".exam-qtext").textContent = item.q;

    const opts2 = body.querySelector(".exam-options");
    item.options.forEach((text, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "exam-opt" + (answers[current] === idx ? " selected" : "");
      btn.innerHTML = `<span class="mark">${MARKS[idx]}</span><span class="txt"></span>`;
      btn.querySelector(".txt").textContent = text;
      btn.addEventListener("click", () => choose(current, idx));
      opts2.appendChild(btn);
    });

    const rows = body.querySelector(".omr-rows");
    questions.forEach((q, i) => {
      const row = document.createElement("div");
      row.className = "omr-row" + (i === current ? " current" : "") + (answers[i] !== null ? " answered" : "");
      const num = document.createElement("button");
      num.type = "button";
      num.className = "omr-num";
      num.textContent = i + 1;
      num.title = `${i + 1}번 문제로 가기`;
      num.addEventListener("click", () => goTo(i));
      row.appendChild(num);
      q.options.forEach((_, idx) => {
        const bubble = document.createElement("button");
        bubble.type = "button";
        bubble.className = "omr-bubble" + (answers[i] === idx ? " filled" : "");
        bubble.textContent = MARKS[idx];
        bubble.title = `${i + 1}번 답을 ${MARKS[idx]}(으)로`;
        bubble.addEventListener("click", () => { exam.current = i; choose(i, idx); });
        row.appendChild(bubble);
      });
      rows.appendChild(row);
    });

    body.querySelector(".prev").addEventListener("click", () => goTo(current - 1));
    body.querySelector(".next").addEventListener("click", () => goTo(current + 1));
    body.querySelector(".exam-submit").addEventListener("click", () => submit(false));
  }

  // ===== 3. 제출과 채점 =====
  function submit(timeUp) {
    if (!isRunning()) return;
    const left = exam.answers.filter((a) => a === null).length;
    if (!timeUp && left > 0 && !confirm(`안 푼 문제가 ${left}개 있어요. 그래도 제출할까요?`)) return;
    stopTimer();
    exam.submitted = true;
    exam.timeUp = timeUp;
    timerEl.textContent = "종료";
    timerEl.classList.remove("warn");
    renderResult();
  }

  function renderResult() {
    const { questions, answers } = exam;
    const n = questions.length;
    const correct = questions.filter((q, i) => answers[i] === q.answer).length;
    const score = Math.round((correct / n) * 100);
    const pass = score >= EXAM_PASS_SCORE;
    const used = exam.totalTime - Math.max(0, exam.timeLeft);

    body.innerHTML = `
      <div class="exam-result">
        <p class="exam-taker"></p>
        <div class="exam-score"><b>${score}</b>점</div>
        <p class="exam-pass ${pass ? "pass" : "fail"}">${pass ? "합격 🎉" : "불합격"}</p>
        <p class="exam-sub">${n}문제 중 ${correct}문제 정답 · 걸린 시간 ${fmt(used)}${exam.timeUp ? " · 시간이 끝나 자동 제출" : ""}</p>
      </div>
      <table class="exam-table">
        <thead><tr><th>문제</th><th>내 답</th><th>정답</th><th>결과</th></tr></thead>
        <tbody></tbody>
      </table>
      <p class="exam-tip">문제 줄을 누르면 아래에 풀이가 나와요.</p>
      <div class="exam-review"></div>
      <div class="exam-actions">
        <button type="button" class="exam-btn retry">🔄 다시 응시</button>
        <button type="button" class="exam-btn ghost done">${opts.closeLabel || "닫기"}</button>
      </div>
    `;
    const takerEl = body.querySelector(".exam-taker");
    takerEl.textContent = exam.taker ? `${exam.taker} 님의 성적` : "";
    takerEl.hidden = !exam.taker;

    const tbody = body.querySelector("tbody");
    const rowsEls = [];
    questions.forEach((q, i) => {
      const ok = answers[i] === q.answer;
      const tr = document.createElement("tr");
      tr.className = ok ? "ok" : "ng";
      tr.tabIndex = 0;
      tr.innerHTML = `
        <td>${i + 1}번</td>
        <td>${answers[i] === null ? "–" : MARKS[answers[i]]}</td>
        <td>${MARKS[q.answer]}</td>
        <td class="mark">${ok ? "⭕" : "❌"}</td>
      `;
      const show = () => showReview(i, rowsEls);
      tr.addEventListener("click", show);
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } });
      tbody.appendChild(tr);
      rowsEls.push(tr);
    });

    const firstWrong = questions.findIndex((q, i) => answers[i] !== q.answer);
    if (firstWrong >= 0) showReview(firstWrong, rowsEls);
    else body.querySelector(".exam-review").innerHTML = '<p class="exam-perfect">🏆 모두 맞혔어요! 틀린 문제가 없어요.</p>';

    body.querySelector(".retry").addEventListener("click", showIntro);
    body.querySelector(".done").addEventListener("click", () => opts.onClose && opts.onClose());
  }

  function showReview(i, rowsEls) {
    const q = exam.questions[i];
    const mine = exam.answers[i];
    const ok = mine === q.answer;
    rowsEls.forEach((tr, k) => tr.classList.toggle("active", k === i));

    const box = body.querySelector(".exam-review");
    box.innerHTML = `
      <div class="exam-review-card ${ok ? "ok" : "ng"}">
        <div class="q-num">${i + 1}번 풀이 ${ok ? "· 정답 ⭕" : "· 오답 ❌"}</div>
        <p class="q-text"></p>
        ${ok ? "" : '<div class="review-row is-wrong"><span>✗ 내가 고른 답</span><b class="mine"></b></div>'}
        <div class="review-row is-correct"><span>✓ 정답</span><b class="right"></b></div>
        <div class="review-box explain-box"><div class="review-label">💡 해설</div><p class="explain-text"></p></div>
        <div class="review-box why-box"><div class="review-label">🔍 왜 틀렸을까?</div><p class="why-text"></p></div>
      </div>
    `;
    box.querySelector(".q-text").textContent = q.q;
    if (!ok) box.querySelector(".mine").textContent = mine === null ? "안 풀었어요" : `${MARKS[mine]} ${q.options[mine]}`;
    box.querySelector(".right").textContent = `${MARKS[q.answer]} ${q.options[q.answer]}`;
    box.querySelector(".explain-text").textContent = q.explain || "";
    box.querySelector(".explain-box").hidden = !q.explain;
    box.querySelector(".why-text").textContent = q.why || "";
    box.querySelector(".why-box").hidden = ok || !q.why; // 맞힌 문제는 '왜 틀렸을까'를 숨겨요
  }

  // ===== 키보드 (시험 중에만) =====
  document.addEventListener("keydown", (e) => {
    if (opts.isActive && !opts.isActive()) return;
    if (!isRunning() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.matches && e.target.matches("input, textarea")) return;
    const n = exam.questions[exam.current].options.length;
    if (/^[1-4]$/.test(e.key) && Number(e.key) <= n) choose(exam.current, Number(e.key) - 1);
    else if (e.key === "ArrowRight") goTo(exam.current + 1);
    else if (e.key === "ArrowLeft") goTo(exam.current - 1);
  });

  return { load, reset, isRunning };
}

// ===== 태양계 페이지: 오른쪽 사이드바 =====
(function () {
  const drawer = document.getElementById("exam-drawer");
  if (!drawer) return;

  drawer.innerHTML = `
    <div class="exam-head">
      <div class="exam-head-text">
        <p class="exam-kind">📝 CBT 모의고사</p>
        <h2 class="exam-title"></h2>
      </div>
      <div class="exam-timer" title="남은 시간"></div>
      <button type="button" class="exam-close" aria-label="닫기">✕</button>
    </div>
    <div class="exam-body"></div>
  `;
  const titleEl = drawer.querySelector(".exam-title");
  const timerEl = drawer.querySelector(".exam-timer");
  const body = drawer.querySelector(".exam-body");
  const isOpen = () => drawer.classList.contains("open");

  const engine = createExam({ body, timerEl, onClose: closeExam, isActive: isOpen });
  drawer.querySelector(".exam-close").addEventListener("click", closeExam);

  function closeExam() {
    if (engine.isRunning() && !confirm("시험을 그만둘까요? 고른 답이 모두 사라져요.")) return;
    engine.reset();
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("exam-open");
  }

  async function openExam(card) {
    if (engine.isRunning() && !confirm("보고 있던 시험을 그만두고 새로 열까요?")) return;
    engine.reset();
    const icon = card.querySelector(".icon")?.textContent.trim() || "📝";
    const name = card.querySelector("h3")?.textContent.trim() || "";
    titleEl.textContent = `${icon} ${name}`;
    timerEl.textContent = "";
    timerEl.className = "exam-timer";
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("exam-open");
    body.innerHTML = '<p class="exam-msg">문제를 불러오는 중이에요…</p>';

    try {
      const groups = await loadQuizzes();
      const questions = groups[card.dataset.exam] || [];
      if (!questions.length) {
        body.innerHTML = '<p class="quiz-error">아직 이 행성의 문제가 없어요.</p>';
        return;
      }
      engine.load(questions);
    } catch (err) {
      console.error(err);
      showQuizError(body);
    }
  }

  document.addEventListener("keydown", (e) => {
    if (isOpen() && e.key === "Escape") closeExam();
  });

  document.querySelectorAll("[data-exam]").forEach((card) => {
    card.addEventListener("click", () => openExam(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openExam(card);
      }
    });
  });
})();
