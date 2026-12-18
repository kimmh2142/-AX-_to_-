/* 씰룩 마을(3D) 들어가기 · 나오기 전환 (김민희 추가, feature/village-entry)
   - 메인(씰룩 마을 지도)의 "🏝️ 씰룩 마을 들어가기" → 3D 마을이 준비되면 화면 가운데가 동그랗게 열리며 줌인 (1.5초)
   - 3D 마을의 "← 앱으로" → 부모(이 앱)에게 메시지 → 반대 전환으로 메인에 돌아옴
   - 3D 마을이 다른 주소에서 열렸다가 돌아오면 (#from-village) 이쪽에서 반대 전환의 뒷부분을 이어서 보여 줌
   - #demo-enter: 녹화용 자동 재생 (메인 2초 → 버튼 탭 → 전환 → 3D 광장 도착) */
const VILLAGE_URL = "village/index.html?from=on#";
const IRIS_MS = 1500;
let villageBox = null;

function irisCaption(text) {
  const c = document.createElement("p");
  c.className = "v3dCap";
  c.setAttribute("role", "status");
  c.textContent = text;
  document.body.append(c);
  return c;
}
/* 메인 화면을 가운데로 확대(줌인). instant: 애니메이션 없이 바로 확대된 상태로 (돌아올 때 시작점) */
function zoomPhone(on, instant) {
  const p = $("#phone");
  p.style.transformOrigin = `50% ${window.scrollY + innerHeight / 2}px`;
  if (instant) p.style.transition = "none";
  p.classList.toggle("v3dZoom", on);
  if (instant) {
    p.offsetWidth;
    p.style.transition = "";
  }
}
/* 3D 마을 파일을 미리 조용히 불러 둠 (3D 장면은 아직 만들지 않음 → 메인 화면 성능엔 영향 없음) */
let preloaded = null;
function preloadVillage(hash) {
  if (preloaded || villageBox) return;
  const box = (preloaded = document.createElement("div"));
  box.className = "v3dOverlay waiting";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<iframe src="${VILLAGE_URL}${hash || ""}" title="3D 씰룩 마을" allow="autoplay; fullscreen" tabindex="-1"></iframe>`;
  document.body.append(box);
  whenSmooth(box.querySelector("iframe"), () => warmVillage(box));
}
/* 3D 화면을 처음 화면에 그릴 때(GPU) 0.4~0.9초 멈춰서, 들어가는 전환이 끊겼음 → 미리 불러 둔 뒤 거의 투명하게 0.6초 한 번 그려 둠
   (눈에 안 보이고 누를 수도 없음, 들어가기를 누르기 전이면 그대로 원래 상태로) */
function warmVillage(box) {
  if (box !== preloaded || !box.classList.contains("waiting")) return;
  box.style.clipPath = "none";
  box.style.opacity = "0.01";
  setTimeout(() => {
    box.style.clipPath = "";
    box.style.opacity = "";
  }, 600);
}
/* 같은 주소의 iframe 은 이 화면과 같은 스레드에서 돌아서, 3D 를 처음 준비하는 동안엔 이 화면도 멈춤.
   → 3D 가 그려지기 시작하고, 이 화면도 다시 부드럽게(연속 8프레임 < 40ms) 그려질 때 전환을 시작 (멈춘 사이에 전환이 지나가 버리지 않게) */
function whenSmooth(frame, done) {
  const t0 = performance.now();
  let ok = 0,
    last = t0;
  (function tick(now) {
    let v = null;
    try {
      v = frame.contentWindow.__v3d;
    } catch {}
    ok = v && v.frameNo > 3 && now - last < 40 ? ok + 1 : 0;
    last = now;
    if (ok >= 8 || now - t0 > 9000) done();
    else requestAnimationFrame(tick);
  })(t0);
}
function enterVillage(hash) {
  if (villageBox) return;
  hash = hash || "village3d";
  preloadVillage();
  const box = (villageBox = preloaded);
  preloaded = null;
  box.style.clipPath = box.style.opacity = ""; // 미리 그려 두는 중이었으면 바로 원래대로
  box.removeAttribute("aria-hidden");
  const frame = box.querySelector("iframe");
  frame.removeAttribute("tabindex");
  /* 아직 불러오는 중(about:blank)이면 주소째로, 다 불렀으면 해시만 바꿈 (3D 마을은 해시로 장면을 엶) */
  let w = null;
  try {
    w = frame.contentWindow;
    if (w.location.href.startsWith("about:")) w = null;
  } catch {}
  if (w) w.location.hash = hash;
  else frame.src = VILLAGE_URL + hash;
  const cap = irisCaption("씰룩 마을로 들어가는 중…");
  $("#phone").classList.add("v3dReady");
  whenSmooth(frame, () => {
    box.classList.replace("waiting", "opening");
    try { frame.contentWindow.postMessage({ sealook: "iris" }, location.origin); } catch {}   // 3D 마을: 위에서 광장으로 내려오는 카메라 시작
    zoomPhone(true);
    setTimeout(() => {
      box.classList.remove("opening");
      cap.remove();
      frame.focus();
    }, IRIS_MS);
  });
}
function leaveVillage() {
  const box = villageBox;
  if (!box || box.classList.contains("closing")) return;
  if (page !== "home") go("home");
  const cap = irisCaption("SEALOOK ON으로 돌아가는 중…");
  box.classList.add("closing");
  $("#phone").classList.remove("v3dReady");
  zoomPhone(true, true);
  zoomPhone(false);
  setTimeout(() => {
    box.remove();
    cap.remove();
    villageBox = null;
    setTimeout(preloadVillage, 1500);
  }, IRIS_MS);
}
addEventListener("message", (e) => {
  if (e.origin === location.origin && e.data && e.data.sealook === "leave-village") leaveVillage();
});

/* 다른 주소의 3D 마을에서 "← 앱으로"로 돌아왔을 때: 닫히는 동그라미의 나머지 절반 */
function backFromVillage() {
  history.replaceState(null, "", location.pathname + location.search);
  const box = document.createElement("div");
  box.className = "v3dOverlay sky closing";
  document.body.append(box);
  const cap = irisCaption("SEALOOK ON으로 돌아가는 중…");
  zoomPhone(true, true);
  zoomPhone(false);
  setTimeout(() => {
    box.remove();
    cap.remove();
  }, IRIS_MS);
}

/* #demo-enter: 녹화용 (약 10초). 메인 화면을 띄운 채 3D 를 뒤에서 미리 준비하고,
   준비가 끝나 화면이 부드러워지면 그때부터 메인 2초 → 버튼 탭 → 전환(1.5초) → 광장 도착.
   녹화 시작점: window.__demoEnterStart (performance.now 기준, 이 순간부터 메인 2초) */
function demoEnter() {
  if (page !== "home") go("home");
  preloadVillage("village3d");
  whenSmooth(preloaded.querySelector("iframe"), () => {
    window.__demoEnterStart = performance.now();
    setTimeout(() => {
      const b = $("#enterVillage");
      if (!b || location.hash !== "#demo-enter") return;
      const r = b.getBoundingClientRect(),
        ring = document.createElement("i");
      ring.className = "tapRing";
      ring.style.left = r.left + r.width / 2 + "px";
      ring.style.top = r.top + r.height / 2 + "px";
      document.body.append(ring);
      b.classList.add("pressed");
      setTimeout(() => {
        b.classList.remove("pressed");
        ring.remove();
        enterVillage("demo-arrive3d");
      }, 260);
    }, 2000);
  });
}
addEventListener("load", () => {
  if (location.hash === "#from-village") backFromVillage();
  else if (location.hash === "#demo-enter") return demoEnter();
  setTimeout(preloadVillage, 300);
});
