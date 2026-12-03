// 파일을 더블클릭해서 열면(file://) 크롬이 보안 때문에
// 문제 파일(quiz.csv)과 3D 화면 코드를 읽지 못해요.
// 그럴 때는 페이지 맨 위에 여는 방법을 크게 알려 줘요. (모든 페이지가 함께 써요)
(function () {
  if (location.protocol !== "file:") return;
  const LOCAL_SITE = "http://localhost:8080/";

  function showBar() {
    const page = location.pathname.split("/").pop() || "index.html";
    const bar = document.createElement("div");
    bar.className = "open-warning";
    bar.innerHTML = `
      <b>⚠️ 지금은 문제와 3D 화면이 나오지 않아요.</b>
      파일을 더블클릭해서 열면 크롬이 필요한 파일을 읽지 못해요.
      과학 폴더의 <b>홈페이지 열기.bat</b>을 더블클릭해서 열어 주세요.
      <a href="${LOCAL_SITE}${page}">이미 켜 두었다면 여기를 누르세요 →</a>
    `;
    document.body.prepend(bar);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showBar);
  else showBar();
})();
