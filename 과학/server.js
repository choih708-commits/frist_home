// 내 컴퓨터에서 홈페이지를 여는 작은 서버
// 파일을 더블클릭해서 열면 브라우저가 data/quiz.csv를 읽지 못해서 필요해요.
// 실행: node server.js  →  브라우저에서 http://localhost:8080
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT) || 8080;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
    let urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (urlPath.endsWith("/")) urlPath += "index.html";
    const file = path.join(root, urlPath);
    if (!file.startsWith(root)) {
      res.writeHead(403);
      return res.end();
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("파일을 찾을 수 없어요: " + urlPath);
      }
      res.writeHead(200, {
        "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-cache",
      });
      res.end(data);
    });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`홈페이지 서버가 이미 켜져 있어요. 크롬에서 http://localhost:${port} 을 열면 돼요.`);
  } else {
    console.log("서버를 켜지 못했어요:", err.message);
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`홈페이지가 http://localhost:${port} 에서 열려 있어요.`);
  console.log("이 검은 창을 닫으면 홈페이지도 꺼져요. 다 보면 닫아 주세요.");
});
