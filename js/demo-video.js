/* 발표 영상용 자동 재생 (김민희 추가, feature/village-entry) — 기존 화면·#demo-all·#demo-enter 는 그대로
   #demo-video : 전체 시연 (챕터 01~10, 목표 약 70초)  ·  #demo-beam : 확장 클립 '빔 놀이' (약 12초)
   - 준호 앱 화면은 앱 함수(go, ask, registerPet …)를 그대로 부르고, 누르는 곳엔 탭 표시
   - 3D 마을은 들어가기 전환(enterVillage)으로 한 번만 들어가고, 이후 단계는 iframe 의 __v3dVideo 가 이어 감
   - 녹화 도구가 window.__vidReady 를 기다렸다가 window.__vidStart() 를 부름. 챕터 시작 시각은 window.__vidMarks
   - 시간 값은 아래 VID 설정에서 조절 (3D 쪽은 village/js/village3d/video3d.js 의 VIDEO) */
const VID = {
  welcome: 3000,                                           // 01 홈
  tag: { open: 250, q: 850, result: 1500, house: 650, gate: 850, card: 1800 },   // 02 성격 테스트 → 태그
  village: { map: 1000, tap: 250 },                        // 03 지도 → 들어가기 (전환 1.5초) → 광장
  cinema: { sheet: 1300, chosen: 900, toast: 1800 },       // 04 앱 '상영작 고르기' 시트 → 집 TV로 재생
  share: { album: 900 },                                   // 09 3D → 앱 앨범 → 공유
  end: 3000,                                               // 10 홈 (오늘 기록이 쌓인 상태)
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
/* 영상 시작 상태: 보리 · #0317 · 오늘 기록 0 */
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
  card.innerHTML = `<div class="th">${rec && rec.thumb ? `<img alt="" src="${rec.thumb}">` : ""}<b>▶</b><em>0:04</em></div><div><small>방금 · 3D 씰룩 마을</small><h3>${esc((rec && rec.line) || "보리의 하루")}</h3><p>${esc(S.name)} · ${esc(S.tag)}</p><button class="primary" id="vidShare">씰룩 스티커 붙여 공유</button></div>`;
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

async function demoVideo() {
  document.body.classList.add("vid");
  seed();
  go("explore");
  preloadVillage("village3d");
  const fr = preloaded.querySelector("iframe");
  await new Promise((r) => whenSmooth(fr, r));
  await until(() => fr.contentWindow.__v3dVideo && fr.contentWindow.__v3dVideo.ready());
  await v3("prepare");
  await vsleep(1200);
  measureInsets();
  window.__vidReady = true;
  await new Promise((r) => (window.__vidStart = r));

  /* 01 WELCOME [앱 홈] */
  vmark(1);
  await vsleep(VID.welcome);

  /* 02 TAG [앱 성격 테스트 → 결과 → 태그] */
  vmark(2);
  const T = VID.tag;
  tapOn("#cat-quiz");
  await vsleep(T.open);
  go("quiz");
  await vsleep(T.q);
  tapOn("#view .choice")?.click();
  await vsleep(T.q);
  tapOn("#view .choice")?.click();
  await vsleep(T.q * 0.6);
  answers = [0, 0, 0, 0, 0, 0, 0, 0];
  ask();
  await vsleep(T.result);
  tapOn("#applytype")?.click();
  await vsleep(T.house);
  tapOn([...$("#view").querySelectorAll("button")].find((b) => /태그 등록/.test(b.textContent)));
  await vsleep(250);
  go("gate");
  await vsleep(T.gate);
  tapOn([...$("#view").querySelectorAll("button")].find((b) => /태그 저장/.test(b.textContent)));
  await vsleep(250);
  registerPet().catch(() => {});
  await vsleep(150);
  popup(
    "씰룩 태그 발급",
    `<div class="vidTag"><small>SEALOOK TAG</small><b>${esc(S.tag)}</b><span>${esc(S.name)} · ${esc(traits[0])}</span><p>씰룩 마을의 새 친구가 되었어요</p></div>`,
  );
  await vsleep(T.card);

  /* 03 VILLAGE [앱 지도 → 들어가기 → 원형 전환 → 3D 광장] */
  vmark(3);
  closePop();
  go("home");
  await vsleep(VID.village.map);
  tapOn("#enterVillage");
  await vsleep(VID.village.tap);
  await enterAndSettle("village3d");
  await v3("plaza");

  /* 04 CINEMA [앱 상영작 고르기 시트 → 집 TV로 재생 → 3D 극장 옆자리] */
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

  /* 10 SEALOOK ON [앱 홈, 오늘 기록이 쌓임] */
  vmark(10);
  S.rounds = [1, 2, 3].map((i) => ({ date: day(), score: 6 + i, at: Date.now() - i * 60000 }));
  S.seconds = 252;
  save();
  go("explore");
  hideKeep();
  $("#view .brief")?.classList.add("vidGlow");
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
