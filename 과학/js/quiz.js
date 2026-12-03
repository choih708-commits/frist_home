// 문제 파일(data/quiz.csv)을 읽어서 문제를 보여 주는 공통 코드 (목록형 / 슬라이드형)
// 홈(index.html)과 태양계(solar-system.html)가 함께 써요.

const QUIZ_CSV = "data/quiz.csv";
// CSV 글자를 줄과 칸으로 나누기 ("..."로 감싼 칸 안의 쉼표도 처리해요)
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row);
      row = []; field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

// CSV를 읽어서 { home: [...], mercury: [...], venus: [...] } 처럼 구분별로 묶기
let quizCache = null;
async function loadQuizzes() {
  if (quizCache) return quizCache;
  const res = await fetch(QUIZ_CSV);
  if (!res.ok) throw new Error("문제 파일을 찾지 못했어요: " + res.status);
  const rows = parseCSV(await res.text());
  rows.shift(); // 첫 줄은 제목 줄

  const groups = {};
  rows.forEach((cols, n) => {
    const [group, q, o1, o2, o3, o4, ans, explain, why] = cols.map((v) => (v || "").trim());
    const options = [o1, o2, o3, o4].filter(Boolean);
    const answer = Number(ans) - 1; // CSV는 1~4, 코드는 0부터
    if (!group || !q || !options[answer]) {
      console.warn(`quiz.csv ${n + 2}번째 줄을 건너뛰었어요. 구분·문제·정답 번호를 확인해 주세요.`, cols);
      return;
    }
    (groups[group] ||= []).push({ q, options, answer, explain, why });
  });

  quizCache = groups;
  return groups;
}

// 문제 카드 하나 만들기. 보기를 고르면 onAnswer(맞았는지, 고른 보기 번호)를 불러요.
function buildQuizCard(item, i, onAnswer) {
  const card = document.createElement("div");
  card.className = "quiz";
  card.innerHTML = `
    <div class="q-num">문제 ${i + 1}</div>
    <div class="q-text"></div>
    <div class="options"></div>
    <div class="explain"></div>
  `;
  card.querySelector(".q-text").textContent = item.q;
  card.querySelector(".explain").textContent = item.explain ? "💡 " + item.explain : "";

  const opts = card.querySelector(".options");
  item.options.forEach((text, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    btn.addEventListener("click", () => {
      const buttons = opts.querySelectorAll("button");
      buttons.forEach((b) => (b.disabled = true));
      buttons[item.answer].classList.add("correct");
      const correct = idx === item.answer;
      if (!correct) btn.classList.add("wrong");
      card.classList.add("done");
      onAnswer(correct, idx);
    });
    opts.appendChild(btn);
  });
  return card;
}

// 목록형: 문제를 모두 한 번에 보여 주기 (홈 사이드바)
function renderQuiz(container, scoreEl, questions) {
  let score = 0;
  const total = questions.length;
  scoreEl.textContent = `점수 0 / ${total}`;
  container.innerHTML = "";
  questions.forEach((item, i) => {
    container.appendChild(
      buildQuizCard(item, i, (correct) => {
        if (correct) scoreEl.textContent = `점수 ${++score} / ${total}`;
      })
    );
  });
}

// 슬라이드형: 한 문제씩 보여 주고, 풀면 '다음 문제'로 넘어가기 (태양계 팝업)
function renderQuizSlides(container, scoreEl, questions, onClose) {
  const total = questions.length;
  let index = 0;
  let score = 0;
  let picks = []; // 문제마다 내가 고른 보기 번호

  container.innerHTML = `
    <div class="slide-progress">
      <span class="slide-count"></span>
      <div class="slide-bar"><div class="slide-bar-fill"></div></div>
    </div>
    <div class="slide-stage"></div>
    <div class="slide-nav">
      <span class="slide-hint">보기를 고르면 다음으로 넘어갈 수 있어요.</span>
      <button type="button" class="btn slide-next" disabled>다음 문제 →</button>
    </div>
  `;
  const countEl = container.querySelector(".slide-count");
  const fill = container.querySelector(".slide-bar-fill");
  const stage = container.querySelector(".slide-stage");
  const nav = container.querySelector(".slide-nav");
  const hint = container.querySelector(".slide-hint");
  const nextBtn = container.querySelector(".slide-next");

  const updateScore = () => (scoreEl.textContent = `점수 ${score} / ${total}`);

  function show(i) {
    index = i;
    const card = buildQuizCard(questions[i], i, (correct, picked) => {
      picks[i] = picked;
      if (correct) { score++; updateScore(); }
      nextBtn.disabled = false;
      hint.textContent = correct ? "정답이에요! 🎉" : "아쉬워요. 해설을 읽어 보세요.";
      nextBtn.focus();
    });
    card.classList.add("slide-in");
    stage.replaceChildren(card);
    countEl.textContent = `${i + 1} / ${total}`;
    fill.style.width = `${(i / total) * 100}%`;
    nav.hidden = false;
    nextBtn.disabled = true;
    hint.textContent = "보기를 고르면 다음으로 넘어갈 수 있어요.";
    nextBtn.textContent = i === total - 1 ? "결과 보기 🏁" : "다음 문제 →";
  }

  function showResult() {
    fill.style.width = "100%";
    countEl.textContent = "완료!";
    nav.hidden = true;
    const icon = score === total ? "🏆" : score * 2 >= total ? "🌟" : "🚀";
    const message = score === total ? "모두 맞혔어요! 우주 박사네요."
      : score * 2 >= total ? "잘했어요! 조금만 더 하면 만점이에요."
      : "괜찮아요. 해설을 보고 다시 도전해 봐요.";
    const wrong = questions.map((_, i) => i).filter((i) => picks[i] !== questions[i].answer);
    const result = document.createElement("div");
    result.className = "quiz-result slide-in";
    result.innerHTML = `
      <div class="result-icon">${icon}</div>
      <p class="result-score">${total}문제 중 <b>${score}문제</b>를 맞혔어요</p>
      <p class="result-text">${message}</p>
      <div class="result-actions">
        ${wrong.length ? `<button type="button" class="btn review-open">📝 오답풀이 보기 (${wrong.length}문제)</button>` : ""}
        <button type="button" class="btn ${wrong.length ? "btn-ghost" : ""} retry">🔄 다시 풀기</button>
        <button type="button" class="btn btn-ghost close">닫기</button>
      </div>
    `;
    result.querySelector(".review-open")?.addEventListener("click", () => showReview(wrong, 0));
    result.querySelector(".retry").addEventListener("click", () => {
      score = 0;
      picks = [];
      updateScore();
      show(0);
    });
    result.querySelector(".close").addEventListener("click", () => onClose && onClose());
    stage.replaceChildren(result);
    (result.querySelector(".review-open") || result.querySelector(".retry")).focus();
  }

  // 오답풀이: 틀린 문제를 한 장씩 (내가 고른 답, 정답, 해설, 왜 틀렸을까)
  function showReview(wrong, k) {
    const i = wrong[k];
    const item = questions[i];
    countEl.textContent = `오답 ${k + 1} / ${wrong.length}`;

    const box = document.createElement("div");
    box.className = "review slide-in";
    box.innerHTML = `
      <div class="q-num">📝 오답풀이 · 문제 ${i + 1}</div>
      <div class="q-text"></div>
      <div class="review-row is-wrong"><span>✗ 내가 고른 답</span><b class="mine"></b></div>
      <div class="review-row is-correct"><span>✓ 정답</span><b class="right"></b></div>
      <div class="review-box explain-box"><div class="review-label">💡 해설</div><p class="explain-text"></p></div>
      <div class="review-box why-box"><div class="review-label">🔍 왜 틀렸을까?</div><p class="why-text"></p></div>
      <div class="review-nav">
        <button type="button" class="btn btn-ghost prev">← 이전</button>
        <button type="button" class="btn btn-ghost back">결과로</button>
        <button type="button" class="btn next"></button>
      </div>
    `;
    box.querySelector(".q-text").textContent = item.q;
    box.querySelector(".mine").textContent = item.options[picks[i]] ?? "-";
    box.querySelector(".right").textContent = item.options[item.answer];
    box.querySelector(".explain-text").textContent = item.explain || "";
    box.querySelector(".explain-box").hidden = !item.explain;
    box.querySelector(".why-text").textContent = item.why || "";
    box.querySelector(".why-box").hidden = !item.why;

    const prev = box.querySelector(".prev");
    const next = box.querySelector(".next");
    prev.disabled = k === 0;
    next.textContent = k === wrong.length - 1 ? "다 봤어요 ✔" : "다음 →";
    prev.addEventListener("click", () => showReview(wrong, k - 1));
    next.addEventListener("click", () => (k === wrong.length - 1 ? showResult() : showReview(wrong, k + 1)));
    box.querySelector(".back").addEventListener("click", showResult);

    stage.replaceChildren(box);
    next.focus();
  }

  nextBtn.addEventListener("click", () => {
    if (index < total - 1) show(index + 1);
    else showResult();
  });

  updateScore();
  show(0);
}

// 문제 파일을 못 읽었을 때 안내
function showQuizError(container) {
  container.innerHTML = `
    <p class="quiz-error">
      문제 파일(data/quiz.csv)을 불러오지 못했어요.<br>
      과학 폴더의 <b>홈페이지 열기.bat</b>을 더블클릭해서 열어 주세요.
      검은 창이 켜져 있는 동안만 문제가 나와요.
    </p>`;
}
