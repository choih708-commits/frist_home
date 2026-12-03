// 태양계 페이지: 지구형 행성 / 목성형 행성 탭 전환
const tabs = document.querySelectorAll(".tabs .tab");

function showTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on);
    document.getElementById(t.getAttribute("aria-controls"))
      .classList.toggle("active", on);
  });
  // 주소 끝에 #terrestrial / #jovian 을 남겨서 바로 그 탭으로 열 수 있게
  history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => showTab(tab));
});

// solar-system.html#jovian 처럼 열면 그 탭부터 보여 주기
const start = document.querySelector(`.tab[aria-controls="${location.hash.slice(1)}"]`);
if (start) showTab(start);


// ===== 행성 문제 팝업 =====
// 카드에 data-quiz="이름"을 붙이고, data/quiz.csv의 '구분' 칸에 같은 이름으로 문제를 넣으면 돼요.
// 팝업 제목은 카드의 아이콘과 행성 이름으로 자동으로 만들어져요. (예: 🪨 수성 문제)
const modal = document.getElementById("quiz-modal");
const modalTitle = document.getElementById("modal-title");
const modalScore = document.getElementById("modal-score");
const modalQuiz = document.getElementById("modal-quiz");

async function openQuiz(card) {
  const key = card.dataset.quiz;
  const icon = card.querySelector(".icon")?.textContent.trim() || "🧩";
  const name = card.querySelector("h3")?.textContent.trim() || "";
  modalTitle.textContent = `${icon} ${name} 문제`;

  try {
    const groups = await loadQuizzes();
    const questions = groups[key] || [];
    if (questions.length) {
      renderQuizSlides(modalQuiz, modalScore, questions, () => modal.close());
    } else {
      modalScore.textContent = "";
      modalQuiz.innerHTML = '<p class="quiz-error">아직 이 행성의 문제가 없어요.</p>';
    }
  } catch (err) {
    console.error(err);
    modalScore.textContent = "";
    showQuizError(modalQuiz);
  }

  if (!modal.open) modal.showModal();
}
// 카드를 클릭하거나, 키보드로 골라 Enter/스페이스를 누르면 열기
document.querySelectorAll("[data-quiz]").forEach((card) => {
  card.addEventListener("click", () => openQuiz(card));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openQuiz(card);
    }
  });
});

// 닫기: ✕ 버튼, 팝업 바깥 어두운 곳 클릭, Esc 키(브라우저 기본)
modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
