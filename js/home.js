// 홈 페이지: 사이드바 문제 카드 (문제는 data/quiz.csv의 home 줄)
const homeList = document.getElementById("quiz-list");
const homeScore = document.getElementById("score");

loadQuizzes()
  .then((groups) => renderQuiz(homeList, homeScore, groups.home || []))
  .catch((err) => {
    console.error(err);
    showQuizError(homeList);
  });
