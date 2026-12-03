// 태양계 3D: Three.js로 만든 우주 공간
// - 행성 겉모습(무늬)은 그림 파일 없이 코드로 직접 그려요.
// - 크기와 거리는 보기 쉽게 줄였어요 (실제 비율 아님).

// ===== 1. 천체 정보 =====
// size: 화면 속 크기, dist: 태양에서 떨어진 화면 속 거리
// orbitDays: 공전 주기(일), spinDays: 자전 주기(일), tilt: 자전축 기울기(도)
const SUN = {
  key: "sun", name: "태양", icon: "☀️", type: "항성 (스스로 빛나는 별)",
  size: 5, spinDays: 27,
  desc: "태양계의 중심에 있는 별이에요. 스스로 빛과 열을 내고, 태양계 전체 질량의 약 99.8%를 차지해요.",
  facts: [["지름", "약 139만 km"], ["표면 온도", "약 5,500°C"], ["나이", "약 46억 년"], ["자전 주기", "약 27일"]],
};

const PLANETS = [
  {
    key: "mercury", name: "수성", icon: "🪨", type: "지구형 행성 · 태양에서 1번째",
    size: 0.55, dist: 10, orbitDays: 88, spinDays: 58.6, tilt: 0.03,
    desc: "태양에 가장 가깝고 가장 작은 행성이에요. 대기가 거의 없어 낮과 밤의 온도 차가 매우 커요.",
    facts: [["지름", "4,879 km"], ["태양과의 거리", "약 5,800만 km"], ["공전 주기", "약 88일"], ["자전 주기", "약 59일"], ["위성", "0개"]],
  },
  {
    key: "venus", name: "금성", icon: "🟡", type: "지구형 행성 · 태양에서 2번째",
    size: 0.95, dist: 14, orbitDays: 225, spinDays: 243, tilt: 177.4,
    desc: "두꺼운 이산화탄소 대기 때문에 태양계에서 가장 뜨거운 행성이에요. 다른 행성과 반대 방향으로 자전해요.",
    facts: [["지름", "12,104 km"], ["태양과의 거리", "약 1억 800만 km"], ["공전 주기", "약 225일"], ["자전 주기", "약 243일 (반대 방향)"], ["위성", "0개"]],
  },
  {
    key: "earth", name: "지구", icon: "🌍", type: "지구형 행성 · 태양에서 3번째",
    size: 1, dist: 19, orbitDays: 365.25, spinDays: 1, tilt: 23.4,
    desc: "액체 상태의 물이 있고 생명체가 사는 것으로 알려진 유일한 행성이에요. 달이 지구 둘레를 돌아요.",
    facts: [["지름", "12,756 km"], ["태양과의 거리", "약 1억 5,000만 km"], ["공전 주기", "약 365일"], ["자전 주기", "약 24시간"], ["위성", "1개 (달)"]],
  },
  {
    key: "mars", name: "화성", icon: "🔴", type: "지구형 행성 · 태양에서 4번째",
    size: 0.65, dist: 24, orbitDays: 687, spinDays: 1.03, tilt: 25.2,
    desc: "표면의 산화철 때문에 붉게 보이는 '붉은 행성'이에요. 태양계에서 가장 높은 화산인 올림푸스 산이 있어요.",
    facts: [["지름", "6,792 km"], ["태양과의 거리", "약 2억 2,800만 km"], ["공전 주기", "약 687일"], ["자전 주기", "약 24시간 37분"], ["위성", "2개"]],
  },
  {
    key: "jupiter", name: "목성", icon: "🟠", type: "목성형 행성 · 태양에서 5번째",
    size: 2.9, dist: 36, orbitDays: 4333, spinDays: 0.41, tilt: 3.1,
    desc: "태양계에서 가장 큰 행성이에요. 거대한 폭풍인 대적점이 수백 년째 이어지고 있어요.",
    facts: [["지름", "142,984 km"], ["태양과의 거리", "약 7억 7,800만 km"], ["공전 주기", "약 12년"], ["자전 주기", "약 10시간"], ["위성", "90개 이상"]],
  },
  {
    key: "saturn", name: "토성", icon: "🪐", type: "목성형 행성 · 태양에서 6번째",
    size: 2.4, dist: 48, orbitDays: 10759, spinDays: 0.45, tilt: 26.7, ring: true,
    desc: "얼음과 암석 조각으로 된 아름다운 고리를 가진 행성이에요. 물에 띄우면 뜰 만큼 밀도가 낮아요.",
    facts: [["지름", "120,536 km"], ["태양과의 거리", "약 14억 3,000만 km"], ["공전 주기", "약 29년"], ["자전 주기", "약 10시간 30분"], ["위성", "140개 이상"]],
  },
  {
    key: "uranus", name: "천왕성", icon: "🩵", type: "목성형 행성 · 태양에서 7번째",
    size: 1.6, dist: 59, orbitDays: 30687, spinDays: 0.72, tilt: 97.8,
    desc: "자전축이 거의 옆으로 누워 있어 굴러가듯 태양 둘레를 도는 행성이에요. 청록색은 대기 속 메테인 때문이에요.",
    facts: [["지름", "51,118 km"], ["태양과의 거리", "약 28억 7,000만 km"], ["공전 주기", "약 84년"], ["자전 주기", "약 17시간 (반대 방향)"], ["위성", "27개 이상"]],
  },
  {
    key: "neptune", name: "해왕성", icon: "🔵", type: "목성형 행성 · 태양에서 8번째",
    size: 1.55, dist: 69, orbitDays: 60190, spinDays: 0.67, tilt: 28.3,
    desc: "태양에서 가장 먼 행성이에요. 태양계에서 가장 강한 바람이 불어요.",
    facts: [["지름", "49,528 km"], ["태양과의 거리", "약 45억 km"], ["공전 주기", "약 165년"], ["자전 주기", "약 16시간"], ["위성", "14개 이상"]],
  },
];

// ===== 2. 화면 요소 =====
const stage = document.getElementById("space-stage");
const holder = document.getElementById("space-canvas");
const loading = document.getElementById("space-loading");
const loadingText = document.getElementById("space-loading-text");
const listEl = document.getElementById("body-list");
const infoEl = document.getElementById("space-info");
const pauseBtn = document.getElementById("btn-pause");
const speedInput = document.getElementById("speed");
const speedLabel = document.getElementById("speed-label");
const simTimeEl = document.getElementById("sim-time");
const header = document.querySelector("header");

// 3D 화면이 머리글 아래 화면을 꽉 채우게
function fitStage() {
  stage.style.height = Math.max(420, window.innerHeight - header.offsetHeight) + "px";
}
fitStage();

function showError(message) {
  loading.hidden = false;
  loading.classList.add("is-error");
  loadingText.innerHTML = message;
}

// ===== 3. 코드로 그리는 무늬 (노이즈) =====
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 가로로 이어 붙여도 이음새가 없는 노이즈 (행성 겉면이 한 바퀴 이어지도록)
function makeNoise(seed) {
  const R = rng(seed);
  const g = new Float32Array(256 * 256);
  for (let i = 0; i < g.length; i++) g[i] = R();
  const at = (i, j) => g[(j & 255) * 256 + (i & 255)];
  return (x, y, per) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per;
    const a = at(x0, yi), b = at(x1, yi), c = at(x0, yi + 1), d = at(x1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(noise, x, y, octaves = 5, per = 8) {
  let value = 0, amp = 0.5, freq = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    value += amp * noise(x * freq, y * freq, per * freq);
    total += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return value / total;
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

// fn(u, v, X, Y) → [r, g, b, a?]  (u, v: 0~1 / X, Y: 노이즈 좌표)
function paint(w, h, fn) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const c = fn(u, v, u * 8, v * 4);
      const i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] ?? 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function addCraters(canvas, count, seed, maxR = 10) {
  const ctx = canvas.getContext("2d");
  const R = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = R() * canvas.width, y = canvas.height * (0.1 + R() * 0.8), r = 1 + R() * R() * maxR;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fill();
    ctx.lineWidth = Math.max(0.6, r * 0.25);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.stroke();
  }
  return canvas;
}

function bands(v, turb, freq, colors) {
  const t = Math.sin(v * Math.PI * freq + turb) * 0.5 + 0.5;
  return t < 0.5 ? mix(colors[0], colors[1], t * 2) : mix(colors[1], colors[2], (t - 0.5) * 2);
}

const PAINTERS = {
  sun(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const a = fbm(n, X * 3, Y * 3, 5, 24);
      return mix([255, 120, 20], [255, 236, 150], smooth(0.3, 0.75, a));
    });
  },
  mercury(n) {
    return addCraters(paint(512, 256, (u, v, X, Y) => mix([90, 86, 82], [178, 168, 156], fbm(n, X * 2, Y * 2, 6, 16))), 160, 11, 9);
  },
  venus(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const swirl = fbm(n, X, Y * 2, 4, 8);
      const a = fbm(n, X * 0.5 + swirl * 2, Y * 3, 5, 4);
      return mix([196, 140, 70], [246, 222, 165], a);
    });
  },
  earth(n) {
    return paint(1024, 512, (u, v, X, Y) => {
      const lat = Math.abs(v - 0.5) * 2;
      const h = fbm(n, X * 1.5, Y * 1.5, 6, 12);
      if (lat > 0.86 + (h - 0.5) * 0.15) return [236, 242, 248];
      if (h > 0.53) {
        const dry = fbm(n, X * 2 + 40, Y * 2, 4, 16) * (1 - lat);
        const land = mix([48, 104, 44], [160, 136, 86], smooth(0.35, 0.6, dry));
        return mix(land, [110, 100, 80], smooth(0.62, 0.75, h));
      }
      return mix([8, 30, 92], [28, 84, 160], smooth(0.3, 0.53, h));
    });
  },
  earthClouds(n) {
    return paint(1024, 512, (u, v, X, Y) => {
      const c = fbm(n, X * 2 + 13, Y * 3, 6, 16);
      return [255, 255, 255, smooth(0.52, 0.78, c) * 235];
    });
  },
  mars(n) {
    return addCraters(paint(512, 256, (u, v, X, Y) => {
      const lat = Math.abs(v - 0.5) * 2;
      if (lat > 0.9) return [235, 225, 215];
      return mix([110, 44, 24], [212, 116, 66], fbm(n, X * 1.5, Y * 1.5, 6, 12));
    }), 50, 7, 5);
  },
  jupiter(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const turb = fbm(n, X, Y * 6, 5, 8) * 4.5;
      let c = bands(v, turb, 18, [[150, 96, 62], [204, 156, 108], [238, 220, 190]]);
      const dx = (u - 0.65) / 0.07, dy = (v - 0.63) / 0.04;
      const spot = 1 - (dx * dx + dy * dy);
      if (spot > 0) c = mix(c, [196, 84, 52], smooth(0, 0.5, spot));
      return c;
    });
  },
  saturn(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const turb = fbm(n, X, Y * 6, 4, 8) * 2;
      return bands(v, turb, 26, [[186, 152, 98], [214, 186, 132], [234, 214, 166]]);
    });
  },
  uranus(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const turb = fbm(n, X, Y * 4, 3, 8);
      return bands(v, turb, 10, [[128, 196, 210], [152, 214, 224], [176, 228, 234]]);
    });
  },
  neptune(n) {
    return paint(512, 256, (u, v, X, Y) => {
      const turb = fbm(n, X, Y * 5, 4, 8) * 3;
      let c = bands(v, turb, 14, [[30, 62, 170], [52, 98, 206], [86, 136, 228]]);
      const dx = (u - 0.3) / 0.05, dy = (v - 0.42) / 0.03;
      const spot = 1 - (dx * dx + dy * dy);
      if (spot > 0) c = mix(c, [16, 30, 96], smooth(0, 0.5, spot));
      return c;
    });
  },
  moon(n) {
    return addCraters(paint(256, 128, (u, v, X, Y) => mix([96, 96, 98], [184, 182, 176], fbm(n, X * 2, Y * 2, 5, 16))), 70, 3, 6);
  },
  ring() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 8;
    const ctx = canvas.getContext("2d");
    const R = rng(5);
    let wobble = 0;
    for (let x = 0; x < 512; x++) {
      const r = x / 512;
      wobble += (R() - 0.5) * 0.25;
      wobble *= 0.9;
      let a = 0.55 + 0.35 * Math.sin(r * 60) * 0.5 + wobble;
      if (r > 0.6 && r < 0.66) a *= 0.12; // 카시니 간극
      a *= smooth(0, 0.08, r) * (1 - smooth(0.92, 1, r));
      const c = mix([170, 150, 120], [232, 214, 176], clamp01(0.5 + Math.sin(r * 23) * 0.5));
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a)})`;
      ctx.fillRect(x, 0, 1, 8);
    }
    return canvas;
  },
};

// 뒤쪽 우주 배경: 보라·분홍 성운과 은하수
function paintNebula() {
  const w = 2048, h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#04020c";
  ctx.fillRect(0, 0, w, h);
  const R = rng(42);
  ctx.globalCompositeOperation = "lighter";

  // 은하수 띠
  for (let i = 0; i < 260; i++) {
    const x = R() * w;
    const y = h * 0.5 + Math.sin((x / w) * Math.PI * 2) * h * 0.12 + (R() - 0.5) * h * 0.14;
    const r = 40 + R() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tint = R() < 0.5 ? "120,90,200" : "200,160,230";
    g.addColorStop(0, `rgba(${tint},0.05)`);
    g.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 성운 구름
  const clouds = [[139, 92, 246], [232, 121, 249], [80, 70, 200], [190, 80, 160]];
  for (let i = 0; i < 40; i++) {
    const x = R() * w, y = h * (0.15 + R() * 0.7), r = 120 + R() * 360;
    const c = clouds[i % clouds.length];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c},${0.05 + R() * 0.07})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 아주 작은 먼 별
  for (let i = 0; i < 5000; i++) {
    const x = R() * w;
    const band = R() < 0.4;
    const y = band ? h * 0.5 + Math.sin((x / w) * Math.PI * 2) * h * 0.12 + (R() - 0.5) * h * 0.12 : R() * h;
    ctx.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.45})`;
    ctx.fillRect(x, y, 1, 1);
  }
  return canvas;
}

function glowCanvas(inner, outer, size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

// ===== 4. 3D 장면 만들기 =====
async function start() {
  let THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, CSS2DRenderer, CSS2DObject;
  try {
    THREE = await import("three");
    ({ OrbitControls } = await import("three/addons/controls/OrbitControls.js"));
    ({ EffectComposer } = await import("three/addons/postprocessing/EffectComposer.js"));
    ({ RenderPass } = await import("three/addons/postprocessing/RenderPass.js"));
    ({ UnrealBloomPass } = await import("three/addons/postprocessing/UnrealBloomPass.js"));
    ({ OutputPass } = await import("three/addons/postprocessing/OutputPass.js"));
    ({ CSS2DRenderer, CSS2DObject } = await import("three/addons/renderers/CSS2DRenderer.js"));
  } catch (err) {
    console.error(err);
    showError("3D 도구(Three.js)를 불러오지 못했어요.<br>인터넷에 연결되어 있는지 확인한 뒤 새로고침해 주세요.");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (err) {
    console.error(err);
    showError("이 컴퓨터(브라우저)에서는 3D 화면을 그릴 수 없어요.<br>크롬 최신 버전에서 열어 주세요.");
    return;
  }

  const toTex = (canvas) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  holder.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.className = "label-layer";
  holder.appendChild(labelRenderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 5000);
  const HOME_CAM = new THREE.Vector3(0, 48, 105);
  camera.position.copy(HOME_CAM);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2;
  controls.maxDistance = 420;
  controls.rotateSpeed = 0.6;

  // 빛: 태양에서 나오는 빛 + 아주 약한 주변 빛
  scene.add(new THREE.PointLight(0xfff1dd, 5, 0, 0));
  scene.add(new THREE.AmbientLight(0x6655aa, 0.35));

  // 배경 성운
  const nebula = new THREE.Mesh(
    new THREE.SphereGeometry(1600, 64, 32),
    new THREE.MeshBasicMaterial({ map: toTex(paintNebula()), side: THREE.BackSide, depthWrite: false })
  );
  nebula.material.color.setScalar(0.85);
  nebula.rotation.z = 0.35;
  scene.add(nebula);

  // 별 (크기가 다른 세 무리, 반짝반짝)
  const starSprite = new THREE.CanvasTexture(glowCanvas("rgba(255,255,255,1)", "rgba(255,255,255,0.35)", 64));
  const starLayers = [];
  const starColors = [[1, 1, 1], [0.75, 0.82, 1], [1, 0.9, 0.75], [0.85, 0.75, 1]];
  [[5000, 1.4], [1600, 2.4], [300, 3.6]].forEach(([count, size], layer) => {
    const R = rng(100 + layer);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 700 + R() * 700;
      const th = R() * Math.PI * 2, ph = Math.acos(2 * R() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      col.set(starColors[Math.floor(R() * starColors.length)], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size, map: starSprite, vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false,
    });
    const points = new THREE.Points(geo, mat);
    points.userData.phase = layer * 2.1;
    starLayers.push(points);
    scene.add(points);
  });

  // ----- 태양 -----
  const sunMat = new THREE.MeshBasicMaterial({ map: toTex(PAINTERS.sun(makeNoise(1))) });
  sunMat.color.setRGB(1.9, 1.55, 1.2); // 빛 번짐(블룸)이 생기도록 밝게
  const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN.size, 64, 48), sunMat);
  scene.add(sunMesh);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(glowCanvas("rgba(255,220,150,0.9)", "rgba(255,150,60,0.25)")),
    blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  sunGlow.scale.setScalar(SUN.size * 6);
  scene.add(sunGlow);
  SUN.anchor = sunMesh;
  SUN.mesh = sunMesh;
  SUN.pickables = [sunMesh];

  // ----- 행성 -----
  const pickables = [sunMesh];
  const orbitLines = [];
  const labelObjects = [];
  const R0 = rng(2026);

  function makeLabel(body, offsetY) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "planet-label";
    el.textContent = body.name;
    el.addEventListener("pointerdown", (e) => e.stopPropagation());
    el.addEventListener("click", (e) => { e.stopPropagation(); select(body); });
    const obj = new CSS2DObject(el);
    obj.position.set(0, offsetY, 0);
    body.anchor.add(obj);
    body.labelEl = el;
    labelObjects.push(obj);
  }

  makeLabel(SUN, SUN.size + 1.6);

  PLANETS.forEach((p, i) => {
    p.angle = R0() * Math.PI * 2;
    p.anchor = new THREE.Object3D();
    scene.add(p.anchor);

    const tilt = new THREE.Object3D();
    tilt.rotation.z = THREE.MathUtils.degToRad(p.tilt);
    p.anchor.add(tilt);

    const mat = new THREE.MeshStandardMaterial({ map: toTex(PAINTERS[p.key](makeNoise(20 + i))), roughness: 1, metalness: 0 });
    p.mesh = new THREE.Mesh(new THREE.SphereGeometry(p.size, 64, 48), mat);
    tilt.add(p.mesh);
    p.pickables = [p.mesh];

    if (p.key === "earth") {
      const cloudMat = new THREE.MeshStandardMaterial({ map: toTex(PAINTERS.earthClouds(makeNoise(77))), transparent: true, depthWrite: false });
      p.clouds = new THREE.Mesh(new THREE.SphereGeometry(p.size * 1.015, 64, 48), cloudMat);
      tilt.add(p.clouds);

      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(p.size * 1.08, 64, 48),
        new THREE.ShaderMaterial({
          uniforms: { glowColor: { value: new THREE.Color(0x5b9dff) } },
          vertexShader: `
            varying vec3 vNormal; varying vec3 vView;
            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vView = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vView;
            void main() {
              float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.5);
              gl_FragColor = vec4(glowColor, rim * 0.85);
            }`,
          transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      tilt.add(atmosphere);

      // 달
      p.moonPivot = new THREE.Object3D();
      p.anchor.add(p.moonPivot);
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.27, 32, 24),
        new THREE.MeshStandardMaterial({ map: toTex(PAINTERS.moon(makeNoise(9))), roughness: 1 })
      );
      moon.position.set(2.2, 0, 0);
      p.moonPivot.add(moon);
      p.pickables.push(p.clouds, moon);
    }

    if (p.ring) {
      const inner = p.size * 1.25, outer = p.size * 2.3;
      const geo = new THREE.RingGeometry(inner, outer, 160, 1);
      const posAttr = geo.attributes.position;
      const uv = geo.attributes.uv;
      const v3 = new THREE.Vector3();
      for (let k = 0; k < posAttr.count; k++) {
        v3.fromBufferAttribute(posAttr, k);
        uv.setXY(k, (v3.length() - inner) / (outer - inner), 0.5);
      }
      const ring = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: toTex(PAINTERS.ring()), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1,
      }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
      p.pickables.push(ring);
    }

    p.pickables.forEach((m) => (m.userData.body = p));
    pickables.push(...p.pickables);

    // 궤도 선
    const pts = [];
    for (let k = 0; k <= 256; k++) {
      const a = (k / 256) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * p.dist, 0, Math.sin(a) * p.dist));
    }
    const line = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.32 })
    );
    line.userData.body = p;
    p.orbitLine = line;
    orbitLines.push(line);
    scene.add(line);

    makeLabel(p, p.size * (p.ring ? 1.4 : 1) + 1.1);
  });
  sunMesh.userData.body = SUN;

  // ----- 소행성대 (화성과 목성 사이) + 카이퍼 벨트 (해왕성 바깥) -----
  const belts = new THREE.Group();
  scene.add(belts);
  const asteroidCount = 1800;
  const asteroids = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0x8c8175, roughness: 1, flatShading: true }),
    asteroidCount
  );
  {
    const R = rng(8);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), t = new THREE.Vector3(), e = new THREE.Euler();
    for (let i = 0; i < asteroidCount; i++) {
      const a = R() * Math.PI * 2, r = 28 + R() * 4 + (R() - 0.5) * 1.5;
      t.set(Math.cos(a) * r, (R() - 0.5) * (R() * 1.6), Math.sin(a) * r);
      e.set(R() * 6, R() * 6, R() * 6);
      q.setFromEuler(e);
      const k = 0.04 + R() * R() * 0.2;
      s.set(k * (0.7 + R() * 0.6), k, k * (0.7 + R() * 0.6));
      asteroids.setMatrixAt(i, m.compose(t, q, s));
    }
  }
  belts.add(asteroids);

  const kuiperCount = 2600;
  {
    const R = rng(9);
    const pos = new Float32Array(kuiperCount * 3);
    for (let i = 0; i < kuiperCount; i++) {
      const a = R() * Math.PI * 2, r = 78 + R() * 16;
      pos.set([Math.cos(a) * r, (R() - 0.5) * 4 * R(), Math.sin(a) * r], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    belts.add(new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0x9fb4d8, size: 1.6, sizeAttenuation: false, map: starSprite,
      transparent: true, opacity: 0.55, depthWrite: false,
    })));
  }

  // ----- 빛 번짐 효과 (블룸) -----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.55, 0.9);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function resize() {
    fitStage();
    const w = holder.clientWidth, h = holder.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    labelRenderer.setSize(w, h);
  }
  new ResizeObserver(resize).observe(holder);
  window.addEventListener("resize", resize);
  resize();

  // ===== 5. 고르기 · 카메라 이동 =====
  const ALL = [SUN, ...PLANETS];
  const state = { follow: null, flying: false, flyHome: false, flyStart: 0, lastPos: new THREE.Vector3() };

  ALL.forEach((body) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "body-btn";
    btn.innerHTML = `<span>${body.icon}</span>${body.name}`;
    btn.addEventListener("click", () => select(body));
    body.listBtn = btn;
    listEl.appendChild(btn);
  });
  const homeBtn = document.createElement("button");
  homeBtn.type = "button";
  homeBtn.className = "body-btn home";
  homeBtn.innerHTML = "<span>🌌</span>전체 보기";
  homeBtn.addEventListener("click", goHome);
  listEl.appendChild(homeBtn);

  function showInfo(body) {
    infoEl.innerHTML = `
      <button type="button" class="info-close" aria-label="닫기">✕</button>
      <div class="info-head">
        <span class="info-icon">${body.icon}</span>
        <div><h3>${body.name}</h3><p class="info-type">${body.type}</p></div>
      </div>
      <p class="info-desc">${body.desc}</p>
      <ul class="info-facts">${body.facts.map(([k, v]) => `<li><span>${k}</span>${v}</li>`).join("")}</ul>
      <a class="info-link" href="solar-system.html">태양계 페이지에서 더 알아보기 →</a>
    `;
    infoEl.querySelector(".info-close").addEventListener("click", goHome);
    infoEl.hidden = false;
  }

  function markActive(body) {
    ALL.forEach((b) => {
      const on = b === body;
      b.listBtn.classList.toggle("active", on);
      b.labelEl.classList.toggle("selected", on);
      if (b.orbitLine) {
        b.orbitLine.material.color.set(on ? 0xe879f9 : 0x8b5cf6);
        b.orbitLine.material.opacity = on ? 0.85 : 0.32;
      }
    });
    homeBtn.classList.toggle("active", !body);
  }

  function select(body) {
    state.follow = body;
    state.flying = true;
    state.flyHome = false;
    state.flyStart = performance.now();
    body.anchor.getWorldPosition(state.lastPos);
    markActive(body);
    showInfo(body);
  }

  function goHome() {
    state.follow = null;
    state.flying = false;
    state.flyHome = true;
    state.flyStart = performance.now();
    markActive(null);
    infoEl.hidden = true;
  }

  // 사용자가 직접 돌리기 시작하면 자동 이동을 멈춰요 (따라가기는 유지)
  controls.addEventListener("start", () => {
    state.flying = false;
    state.flyHome = false;
  });

  // 행성 클릭 (끌기와 구분)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downAt = null;
  function pick(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit && hit.object.userData.body;
  }
  renderer.domElement.addEventListener("pointerdown", (e) => (downAt = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return;
    const body = pick(e);
    if (body) select(body);
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.buttons) return;
    renderer.domElement.style.cursor = pick(e) ? "pointer" : "";
  });

  // ===== 6. 시간 조절 =====
  let paused = false;
  let daysPerSecond = 10;
  let simDays = 0;

  function updateSpeed() {
    daysPerSecond = 10 * Math.pow(10, (Number(speedInput.value) - 50) / 25);
    const d = daysPerSecond;
    speedLabel.textContent = d < 1 ? `1초 = ${d.toFixed(1)}일` : d < 365 ? `1초 = ${Math.round(d)}일` : `1초 = ${(d / 365).toFixed(1)}년`;
  }
  speedInput.addEventListener("input", updateSpeed);
  updateSpeed();

  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.textContent = paused ? "▶ 움직이기" : "⏸ 멈춤";
    pauseBtn.classList.toggle("is-paused", paused);
  });

  document.getElementById("tg-orbits").addEventListener("change", (e) => orbitLines.forEach((l) => (l.visible = e.target.checked)));
  document.getElementById("tg-labels").addEventListener("change", (e) => labelObjects.forEach((o) => (o.visible = e.target.checked)));
  document.getElementById("tg-belts").addEventListener("change", (e) => (belts.visible = e.target.checked));

  function formatSimTime(days) {
    const y = Math.floor(days / 365.25);
    const d = Math.floor(days - y * 365.25);
    return `⏱ ${y ? `${y}년 ` : ""}${d}일 지남`;
  }

  // ===== 7. 움직이기 =====
  const TAU = Math.PI * 2;
  const clock = new THREE.Clock();
  const target = new THREE.Vector3();
  const desired = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const delta = new THREE.Vector3();
  const spin = (spinDays) => Math.min(daysPerSecond / spinDays * 0.05, 0.5) * TAU; // 너무 빨리 돌지 않게

  function placePlanets() {
    PLANETS.forEach((p) => {
      p.anchor.position.set(Math.cos(p.angle) * p.dist, 0, -Math.sin(p.angle) * p.dist);
    });
  }
  placePlanets();

  let firstFrame = true;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1);
    const sim = paused ? 0 : dt;
    const simDt = sim * daysPerSecond;
    simDays += simDt;

    PLANETS.forEach((p) => {
      p.angle += (simDt / p.orbitDays) * TAU;
      p.mesh.rotation.y += sim * spin(p.spinDays);
      if (p.clouds) p.clouds.rotation.y += sim * spin(p.spinDays) * 1.15;
      if (p.moonPivot) p.moonPivot.rotation.y += (simDt / 27.3) * TAU;
    });
    placePlanets();
    sunMesh.rotation.y += sim * spin(SUN.spinDays);
    belts.rotation.y += (simDt / 1700) * TAU;
    starLayers.forEach((s, i) => (s.material.opacity = 0.75 + Math.sin(clock.elapsedTime * (0.8 + i * 0.6) + s.userData.phase) * 0.25));
    simTimeEl.textContent = formatSimTime(simDays);

    // 카메라: 고른 천체로 날아가서 따라가기
    const k = 1 - Math.exp(-dt * 3);
    if (state.follow) {
      state.follow.anchor.getWorldPosition(target);
      delta.subVectors(target, state.lastPos);
      controls.target.add(delta);
      camera.position.add(delta);
      state.lastPos.copy(target);
      if (state.flying) {
        const distance = state.follow === SUN ? 32 : state.follow.size * (state.follow.ring ? 7 : 5.5) + 3;
        dir.subVectors(camera.position, controls.target).normalize();
        if (Math.abs(dir.y) < 0.15) dir.y = 0.15;
        desired.copy(target).addScaledVector(dir.normalize(), distance);
        controls.target.lerp(target, k);
        camera.position.lerp(desired, k);
        if (camera.position.distanceTo(desired) < 0.05 || performance.now() - state.flyStart > 3500) state.flying = false;
      }
    } else if (state.flyHome) {
      controls.target.lerp(target.set(0, 0, 0), k);
      camera.position.lerp(HOME_CAM, k);
      if (camera.position.distanceTo(HOME_CAM) < 0.1 || performance.now() - state.flyStart > 3500) state.flyHome = false;
    }

    controls.update();
    composer.render();
    labelRenderer.render(scene, camera);

    if (firstFrame) {
      firstFrame = false;
      loading.hidden = true;
    }
  });

  markActive(null);
  // 자동 테스트·디버깅용
  window.solar3d = { THREE, scene, camera, controls, select, goHome, bodies: ALL, renderer };
}

start().catch((err) => {
  console.error(err);
  showError("3D 화면을 만드는 중에 문제가 생겼어요.<br>새로고침해 보세요.");
});
