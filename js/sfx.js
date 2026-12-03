// 효과음(SFX): 소리 파일 없이 브라우저가 직접 소리를 만들어요 (Web Audio API)
// 카드에 data-sfx="이름"을 붙이면, 클릭할 때 아래 sounds의 같은 이름 소리가 나요.

let audioCtx = null;

function getAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null; // 소리를 지원하지 않는 브라우저
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

// 바람 소리처럼 '쉭' 지나가는 소리 (잡음 + 움직이는 필터)
function whoosh(ctx, t, { from = 400, to = 3000, length = 0.6, volume = 0.25 } = {}) {
  const size = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 4;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + length * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(t);
  noise.stop(t + length);
}

// 음 하나 (부드럽게 울리고 사라짐)
function tone(ctx, t, { freq, type = "sine", length = 0.4, volume = 0.15, slideTo } = {}) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

// 행성별 효과음
const sounds = {
  // 수성: 태양계에서 가장 빠른 행성 → 빠르게 '슝' 날아가는 소리 + 반짝이는 차임
  mercury(ctx) {
    const t = ctx.currentTime + 0.01;
    whoosh(ctx, t, { from: 300, to: 4000, length: 0.45, volume: 0.22 });
    tone(ctx, t, { freq: 180, type: "sine", length: 0.45, volume: 0.18, slideTo: 900 });
    [1046.5, 1318.5, 1568, 2093].forEach((freq, i) => {
      tone(ctx, t + 0.28 + i * 0.07, { freq, type: "triangle", length: 0.5, volume: 0.09 });
    });
  },
};

function playSfx(name) {
  const play = sounds[name];
  const ctx = play && getAudio();
  if (!ctx) return;
  try {
    play(ctx);
  } catch (err) {
    console.warn("효과음을 재생하지 못했어요:", err);
  }
}

// 카드를 클릭하거나 Enter/스페이스로 고를 때 소리 내기
document.querySelectorAll("[data-sfx]").forEach((el) => {
  el.addEventListener("click", () => playSfx(el.dataset.sfx));
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") playSfx(el.dataset.sfx);
  });
});
