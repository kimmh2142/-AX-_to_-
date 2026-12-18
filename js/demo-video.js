/* 발표 영상용 자동 재생 (김민희 추가, feature/village-entry) — 기존 화면·#demo-all·#demo-enter 는 그대로
   #demo-video : 전체 시연 (챕터 01~11, 목표 약 80초) — 2차: 앱 홈 → 3D 입구 등록 → … → 공유 → 생애주기 → 홈  ·  #demo-beam : 확장 클립 '빔 놀이' (약 12초)
   - 준호 앱 화면은 앱 함수(go, ask, registerPet …)를 그대로 부르고, 누르는 곳엔 탭 표시
   - 3D 마을은 들어가기 전환(enterVillage)으로 한 번만 들어가고, 이후 단계는 iframe 의 __v3dVideo 가 이어 감
   - 녹화 도구가 window.__vidReady 를 기다렸다가 window.__vidStart() 를 부름. 챕터 시작 시각은 window.__vidMarks
   - 시간 값은 아래 VID 설정에서 조절 (3D 쪽은 village/js/village3d/video3d.js 의 VIDEO) */
const VID = {
  welcome: { look: 2600, tap: 400 },                       // 01 홈(지도) → '마을 입구 · 태그 등록' 탭 (+ 3D 준비 확인)
  cinema: { sheet: 1300, chosen: 900, toast: 1800 },       // 04 3D 위 앱 극장 패널 → 집 TV로 재생
  share: { album: 900 },                                   // 09 3D → 앱 앨범 → 공유
  life: { open: 350, studio: 1550, fortune: 1550, feed: 1550, vet: 2700 },   // 10 생애주기 4화면 (각 약 2~2.5초)
  end: 3000,                                               // 11 홈 + 알림
  beam: { fit: 800, pick: 600, send: 600, toast: 500 }     // 확장: 빔 놀이 앱 쪽
};
const vsleep = (ms) => new Promise((r) => setTimeout(r, ms));
window.__vidMarks = [];
function vmark(ch) {
  window.__vidMarks.push({ ch, t: Date.now() / 1000 });
}
/* 누르는 곳에 탭 표시 (#demo-enter 와 같은 고리) */
function tapOn(el) {
  if (typeof el === "string") el = $(el);
  if (!el) return null;
  const r = el.getBoundingClientRect(),
    ring = document.createElement("i");
  ring.className = "tapRing";
  ring.style.left = r.left + r.width / 2 + "px";
  ring.style.top = r.top + r.height / 2 + "px";
  document.body.append(ring);
  el.classList.add("vidPressed");
  setTimeout(() => {
    ring.remove();
    el.classList.remove("vidPressed");
  }, 600);
  return el;
}
function vtoast(text, ms) {
  const t = document.createElement("p");
  t.className = "vidToast";
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.classList.add("out"), ms - 250);
  setTimeout(() => t.remove(), ms);
}
function vframe() {
  const b = villageBox || preloaded;
  return b && b.querySelector("iframe");
}
function v3(name, arg) {
  const w = vframe()?.contentWindow;
  return w && w.__v3dVideo ? w.__v3dVideo.run(name, arg) : Promise.resolve(false);
}
async function until(fn, max = 30000) {
  const t0 = performance.now();
  while (!fn() && performance.now() - t0 < max) await vsleep(50);
}
/* 3D 가 앱 상단 바와 하단 탭 사이에 보이게 (영상에서도 한 앱처럼) */
function measureInsets() {
  const h = $("#phone > header").getBoundingClientRect(),
    n = $("#phone > nav").getBoundingClientRect();
  document.body.style.setProperty("--vidTop", Math.round(h.bottom) + "px");
  document.body.style.setProperty("--vidBot", Math.round(innerHeight - n.top) + "px");
}
/* 들어가기 전환이 끝나면 앱 화면 확대를 풀어 둠 (상단 바·하단 탭이 그대로 보이게) */
async function enterAndSettle(hash) {
  enterVillage(hash);
  await until(() => villageBox && villageBox.classList.contains("opening"), 12000);
  await until(() => !villageBox.classList.contains("opening"), 4000);
  const p = $("#phone");
  p.style.transition = "transform .35s ease, filter .35s ease";
  p.classList.remove("v3dZoom", "v3dReady");
  setTimeout(() => (p.style.transition = ""), 400);
}
/* 3D → 앱: 닫히는 원형 전환 (iframe 은 지우지 않고 숨겨 둠 → 공유 화면을 바로 다시 띄움) */
async function leaveKeep() {
  const box = villageBox;
  const cap = irisCaption("SEALOOK ON으로 돌아가는 중…");
  box.classList.add("closing");
  await vsleep(IRIS_MS);
  box.classList.add("vidHidden");
  box.classList.remove("closing");
  cap.remove();
}
function showKeep() {
  const box = villageBox;
  box.classList.remove("vidHidden");
  box.classList.add("vidFade");
  setTimeout(() => box.classList.remove("vidFade"), 400);
}
function hideKeep() {
  villageBox.classList.add("vidFadeOut");
  setTimeout(() => {
    villageBox.classList.add("vidHidden");
    villageBox.classList.remove("vidFadeOut");
  }, 320);
}
/* 영상 시작 상태: 보리 · 태그는 3D 입구에서 받음(#0317) · 오늘 기록 0 */
function seed() {
  Object.assign(S, { name: "보리", tag: "#0317", rounds: [], seconds: 0, records: [], letters: [], tickets: [], registered: false, date: day() });
  save();
}

/* ---- 04: 앱의 '씰룩 극장' 상영작 목록을 3D 극장 위 시트로 ---- */
function cinemaSheet() {
  theater(); // 준호 앱 극장 화면을 그대로 그려서 (3D 뒤에 가려짐) 목록만 가져옴
  const list = $("#view .queue52")?.cloneNode(true);
  const s = document.createElement("div");
  s.className = "vidSheet";
  s.innerHTML = heading("씰룩 극장", "SEALOOK CINEMA") + '<p class="vidSub">상영작을 고르면 우리 집 TV에서 재생돼요</p>';
  if (list) {
    list.querySelectorAll("[onclick]").forEach((b) => b.removeAttribute("onclick"));
    [...list.children].slice(3).forEach((c) => c.remove());
    s.append(list);
  }
  document.body.append(s);
  requestAnimationFrame(() => s.classList.add("on"));
  return s;
}
/* ---- 09: 앱 앨범에 방금 남긴 영상 ---- */
function albumWithClip(rec) {
  go("album");
  const card = document.createElement("section");
  card.className = "vidClip";
  card.innerHTML = `<div class="th">${rec && rec.thumb ? `<img alt="" src="${rec.thumb}">` : ""}<b>▶</b><em>0:04</em></div><div><small>방금 · 3D 씰룩 마을</small><h3>${esc((rec && rec.line) || "앨범")}</h3><p>${esc(S.name)} · ${esc(S.tag)}</p><button class="primary" id="vidShare">씰룩 스티커 붙여 공유</button></div>`;
  /* 포토 스튜디오(AI 배경 합성)는 영상에 넣지 않음 → 영상 중에만 그 묶음을 뺌 */
  const st = [...$("#view").querySelectorAll("h3")].find((x) => x.textContent === "포토 스튜디오");
  if (st) {
    st.closest(".row")?.nextElementSibling?.classList.contains("frames") && st.closest(".row").nextElementSibling.remove();
    st.closest(".row")?.remove();
  }
  const h = $("#view h1");
  h.after(card);
  [...$("#view").querySelectorAll("section")].forEach((x) => {
    if (x !== card && /아직 보관한 추억이 없어요/.test(x.textContent)) x.remove();
  });
}

/* ---- 10: 생애주기 기능 (준호 앱 화면 4개, 바뀔 때 가볍게 슬라이드) ---- */
window.__vidSubs = [];
function vsub(n) {
  window.__vidSubs.push({ sub: n, t: Date.now() / 1000 });
}
function slideIn() {
  const v = $("#view");
  v.classList.remove("vidSlide");
  void v.offsetWidth;
  v.classList.add("vidSlide");
  window.scrollTo(0, 0);
}
function dropPromos() {
  // 결과 아래 '보호자 추천 굿즈(광고) · 씰룩샵에서 보기'는 영상에서 뺌
  $("#view").querySelectorAll(".spot").forEach((b) => {
    const p = b.previousElementSibling, t = p && p.previousElementSibling;
    if (t && t.classList.contains("title")) t.remove();
    if (p && p.tagName === "P") p.remove();
    b.remove();
  });
}
async function lifeCycle(rec) {
  const L = VID.life;
  /* 1) 포토 스튜디오: 우리 아이 사진(방금 남긴 보리 장면) 합성 결과 */
  vsub(1);
  theme = 1;
  go("studio");
  slideIn();
  const pet = rec && rec.thumb ? await loadImage(rec.thumb).catch(() => null) : null;
  await until(() => sceneImage, 1500);
  await vsleep(L.open);
  tapOn([...$("#view").querySelectorAll("button")].find((b) => /사진 넣기/.test(b.textContent)));
  await vsleep(250);
  if (pet && $("#photo5")) {
    petImage = pet;
    $("#pos0").value = 120;
    $("#pos2").value = -15;
    paint();
  }
  await vsleep(L.studio);
  /* 2) 고양이 사주 (재미로) */
  vsub(2);
  go("fortune");
  slideIn();
  $("#birth").value = "2021-03-17";
  $("#hour").value = "09:30";
  await vsleep(L.open);
  tapOn("#bday button");
  await vsleep(250);
  $("#bday").requestSubmit();
  dropPromos();
  await vsleep(L.fortune);
  /* 3) 급여량 계산 (참고용) */
  vsub(3);
  go("feed");
  slideIn();
  $("#kg").value = "4.2";
  $("#kcal").value = "3800";
  await vsleep(L.open);
  tapOn("#food button");
  await vsleep(250);
  $("#food").requestSubmit();
  dropPromos();
  await vsleep(L.feed);
  /* 4) 시니어 모드 · 병원 찾기 (병원은 예시 이름, 평점·주소·전화는 흐림) */
  vsub(4);
  S.senior = true;
  go("rest");
  slideIn();
  $("#view .starbox")?.remove(); // 별빛 언덕은 영상에서 뺌
  await vsleep(L.open);
  tapOn("#vet");
  await vsleep(200);
  vetList();
  await vsleep(L.vet);
  closePop();
}
/* 영상에서만: 병원 목록은 예시로 (실제 이름·주소·전화·평점이 나오지 않게) */
function sampleClinics() {
  clinics.splice(0, clinics.length,
    ["○○동물병원", "4.9", 0, "○○로 00", "고양이 전용 진료실 · 노령동물 관리", "02-000-0000", ""],
    ["△△동물병원", "4.8", 0, "△△로 00", "고양이 의료센터 · 노령동물 건강검진", "02-000-0000", ""],
  );
}

async function demoVideo() {
  document.body.classList.add("vid");
  seed();
  sampleClinics();
  go("home");
  preloadVillage("entrance3d");
  const fr = preloaded.querySelector("iframe");
  await new Promise((r) => whenSmooth(fr, r));
  await until(() => fr.contentWindow.__v3dVideo && fr.contentWindow.__v3dVideo.ready());
  await v3("prepare", { fresh: true });
  await vsleep(1200);
  measureInsets();
  window.scrollTo(0, 0);
  window.__vidReady = true;
  await new Promise((r) => (window.__vidStart = r));

  /* 01 WELCOME [앱 홈: 지도] → '마을 입구 · 태그 등록' 탭 */
  vmark(1);
  await vsleep(VID.welcome.look);
  tapOn([...$("#view").querySelectorAll("button")].find((b) => /마을 입구/.test(b.textContent)));
  await vsleep(VID.welcome.tap);
  const settled = enterAndSettle("entrance3d"); // 앱의 '들어가기'는 이 한 번뿐

  /* 02 TAG [원형 전환 → 3D 입구: 사진 → 질문 → #0317 태그 → 태그 카드] */
  await until(() => villageBox && villageBox.classList.contains("opening"), 12000);
  vmark(2);
  await settled;
  await v3("entrance");

  /* 03 VILLAGE [입구 → 광장 (하얀 전환), 이웃들] */
  vmark(3);
  await v3("toPlaza");
  await v3("plaza");

  /* 04 CINEMA [3D 위 앱 극장 패널: 상영작 고르기 → 집 TV로 재생 → 3D 극장 옆자리] */
  vmark(4);
  await v3("cinemaEnter");
  const sh = cinemaSheet();
  await vsleep(VID.cinema.sheet);
  const film = sh.querySelector(".queue52 > *");
  tapOn(film);
  film?.setAttribute("aria-pressed", "true");
  await vsleep(300);
  vtoast("📺 집 TV로 재생 중 · 보리는 극장 옆자리에서 함께 봐요", VID.cinema.toast + 400);
  await vsleep(VID.cinema.chosen);
  sh.classList.remove("on");
  setTimeout(() => sh.remove(), 400);
  await vsleep(350);
  await v3("cinemaSit");

  /* 05 SHOP · 06 MY HOME · 07 GROW · 08 RECORD [3D] */
  vmark(5);
  await v3("shop");
  vmark(6);
  await v3("home");
  vmark(7);
  await v3("grow");
  vmark(8);
  const rec = await v3("record");
  albumWithClip(rec); // 3D 뒤에서 앱 앨범을 미리 그려 둠 (닫히는 전환이 멈추지 않게)
  await vsleep(400);

  /* 09 SHARE [3D → 앱 앨범 → 스티커 공유] */
  vmark(9);
  await leaveKeep();
  const opening = v3("shareOpen");
  await vsleep(VID.share.album);
  tapOn("#vidShare");
  await opening;
  await vsleep(200);
  showKeep();
  await v3("share");

  /* 10 LIFE CYCLE [앱: 포토 스튜디오 → 사주 → 급여량 → 시니어·병원 찾기] */
  vmark(10);
  hideKeep();
  await lifeCycle(rec);

  /* 11 SEALOOK ON [앱 홈 + 작은 알림] */
  vmark(11);
  go("home");
  slideIn();
  const n = document.createElement("p");
  n.className = "vidNote";
  n.textContent = "📒 오늘의 추억이 앨범에 저장됐어요";
  document.body.append(n);
  await vsleep(VID.end);
  vmark("end");
  window.__vidDone = true;
}

/* ---- 확장: 빔 놀이 ---- */
function beamPanel() {
  const s = document.createElement("div");
  s.className = "vidSheet beam";
  s.innerHTML = `<small class="eyebrow">BEAM PLAY · 추후 확장</small><h2>빔으로 보낼 놀잇감</h2><div class="vidChips"><button data-k="fish">🐟 물고기</button><button data-k="ribbon">🎀 태그 리본</button></div><button class="primary wide" id="vidBeam">빔으로 보내기</button><small>우리 집 빔프로젝터 · 5분 놀이</small>`;
  document.body.append(s);
  requestAnimationFrame(() => s.classList.add("on"));
  return s;
}
async function demoBeam() {
  document.body.classList.add("vid");
  seed();
  go("fit");
  preloadVillage("myroom3d");
  const fr = preloaded.querySelector("iframe");
  await new Promise((r) => whenSmooth(fr, r));
  await until(() => fr.contentWindow.__v3dVideo && fr.contentWindow.__v3dVideo.ready());
  await v3("prepare", { noWarm: true });
  await v3("beamPrepare");
  await vsleep(1200);
  measureInsets();
  window.__vidReady = true;
  await new Promise((r) => (window.__vidStart = r));

  vmark("b1");
  await vsleep(VID.beam.fit);
  const p = beamPanel();
  await vsleep(VID.beam.pick);
  tapOn(p.querySelector('[data-k="fish"]')).classList.add("sel");
  await vsleep(VID.beam.send);
  tapOn("#vidBeam");
  vtoast("우리 집 빔프로젝터로 보내는 중…", 1400);
  await vsleep(VID.beam.toast);
  await enterAndSettle("myroom3d");
  p.remove();
  await v3("beam");
  vmark("end");
  window.__vidDone = true;
}

addEventListener("load", () => {
  if (location.hash === "#demo-video") demoVideo();
  else if (location.hash === "#demo-beam") demoBeam();
});
