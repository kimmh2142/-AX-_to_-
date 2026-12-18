const icon = (k) => icons[k] || "";
const art = (i) => media("art" + i + ".jpg");
const shortcuts = [
  ["theater", "극장", "clapperboard"],
  ["fit", "빔 놀이", "gamepad-2"],
  ["record", "오늘 기록", "camera"],
  ["album", "앨범", "book-heart"],
  ["shop", "씰룩샵", "shopping-bag"],
  ["report", "리포트", "chart-no-axes-column"],
  ["plaza", "광장", "users"],
  ["monthly", "포토북", "book-open"],
  ["rest", "쉼터", "moon-star"],
  ["house", "우리 집", "house"],
];
const menu = [
  ["explore", "둘러보기", "sparkles"],
  shortcuts[1],
  ["home", "씰룩 마을", "map-pin"],
  shortcuts[4],
  ["house", "마이", "circle-user-round"],
];
S.rounds ??= [];
S.likes ??= [];
S.adStats ??= {};
function nav() {
  $("nav").innerHTML = menu
    .map(
      ([k, t, i]) =>
        `<button class="${k === page ? "active" : ""}" onclick="go('${k}')">${icon(i)}${t}</button>`,
    )
    .join("");
  $("header button:last-child").innerHTML = icon("settings-2");
}
function updateStatus() {
  if ($("#today"))
    $("#today").textContent =
      "오늘 " +
      S.rounds.filter((x) => x.date === day()).length +
      "판  ·  관람 " +
      displayTime(S.seconds) +
      " / 15:00";
}
function explore() {
  $("#view").innerHTML = `<div class="hero scene">
 <video id="intro" playsinline muted autoplay preload="metadata" poster="${media("poster.jpg")}"><source src="${media("intro.mp4")}" type="video/mp4"><source src="${media("intro.webm")}" type="video/webm"></video>
 <div class="overlay"><div><small>SEALOOK ON</small><h2>우리 아이의 작은 모험</h2></div>
 <button id="motion" aria-label="재생 전환" onclick="motion()">${icon("play")}</button><button id="sound" aria-label="소리 전환" onclick="sound()">${icon("volume-x")}</button></div><div id="line"></div></div>
 ${demoButton()}
 <div class="shortcuts">${shortcuts.map(([k, t, i]) => `<button data-go="${k}" onclick="${k === "record" ? "record()" : "go('" + k + "')"}"><span>${icon(i)}</span>${t}</button>`).join("")}</div>
 ${catMenu()}<button class="brief" onclick="go('report')"><span>${icon("paw-print")}</span><div><small>${esc(S.name)}의 하루 · Lv.${1 + Math.floor(S.rounds.length / 3)}</small><b id="today"></b></div>${icon("chevron-right")}</button>
 <div class="row title"><h3>오늘의 씰룩샵 <small>광고</small></h3><button onclick="go('shop')">전체 보기 ›</button></div>
 ${banner("home")}
 <div class="row title"><h3>마을 둘러보기</h3><button onclick="go('home')">지도 열기 ›</button></div>
 <div class="stories">${[
   ["fit", 1, "20초 빔 놀이"],
   ["theater", 52, "우리 집 극장"],
   ["star", 49, "별빛 언덕"],
 ]
   .map(
     ([k, i, t]) =>
       `<button onclick="go('${k}')"><img src="${art(i)}" alt="">${t}</button>`,
   )
   .join("")}</div>`;
  updateStatus();
  observeAds();
  const v = $("#intro");
  v.onplay =
    v.onpause =
    v.onended =
      () => {
        if ($("#motion"))
          $("#motion").innerHTML = icon(v.paused ? "play" : "pause");
      };
  v.ontimeupdate = () => {
    if ($("#line"))
      $("#line").style.width = (100 * v.currentTime) / (v.duration || 20) + "%";
  };
  if (S.senior || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    v.autoplay = false;
    v.pause();
  } else v.play().catch(() => {});
}
function motion() {
  const v = $("#intro");
  if (v.paused)
    v.play().catch(() => toast("영상 재생을 지원하는 브라우저로 열어 주세요."));
  else v.pause();
}
function sound() {
  const v = $("#intro");
  v.muted = !v.muted;
  $("#sound").innerHTML = icon(v.muted ? "volume-x" : "volume-2");
  if (!v.muted && v.paused) motion();
}
/* 씰룩 마을 = 메인 화면. 지도 번호는 피피티 10장과 같은 순서이고,
   번호 원 위치는 지도 그림(art46, 1920×1080) 속 빨간 번호에 맞춘 % 좌표예요. */
const villagePins = [
  ["gate", "입구", 39.6, 78.7],
  ["house", "우리 집", 56.8, 37.0],
  ["theater", "극장", 62.5, 60.2],
  ["plaza", "광장", 50.5, 48.1],
  ["shop", "상점", 29.7, 51.9],
  ["rest", "쉼터", 37.5, 37.0],
  ["star", "별빛 언덕", 50.5, 14.4],
];
function home() {
  $("#view").innerHTML =
    heading("씰룩 마을", "SEALOOK VILLAGE  /  " + S.tag) +
    `<div class="vmap" id="vmap"><div class="vmap-in"><img src="${art(46)}" alt="씰룩 마을 전경">${villagePins
      .map(
        ([k, t, x, y], i) =>
          `<button class="pin" style="left:${x}%;top:${y}%" onclick="go('${k}')"><b>${i + 1}</b>${t}${k === "star" && !S.star ? " 🔒" : ""}</button>`,
      )
      .join("")}</div></div>
 <button class="wide primary walk3d" onclick="enter3d('village3d')">${icon("paw-print")} 3D 마을로 걸어 들어가기</button>
 <p class="vhint">번호를 눌러 장소로 가거나, 3D 마을에서 ${esc(S.name)}와 직접 걸어 보세요. 지도는 좌우로 밀 수 있어요.</p>
 <button class="brief" onclick="go('report')"><span>${icon("paw-print")}</span><div><small>${esc(S.name)}의 하루 · Lv.${1 + Math.floor(S.rounds.length / 3)}</small><b id="today"></b></div>${icon("chevron-right")}</button>
 <div class="row vrow"><button onclick="showVillageDemo()">▶ 마을 시연 <small>1:44</small></button><button onclick="go('gate')">마을 입구 · 태그 등록 ›</button></div>`;
  const m = $("#vmap");
  m.scrollLeft = (m.scrollWidth - m.clientWidth) / 2;
  updateStatus();
}
function park() {
  home();
}
/* 3D 씰룩 마을(김민희 버전)을 village/ 폴더에서 전체 화면으로 열어요 */
function enter3d(hash) {
  const box = document.createElement("div");
  box.className = "v3dOverlay";
  box.innerHTML = `<iframe src="village/index.html#${hash}" title="3D 씰룩 마을" allow="autoplay; fullscreen"></iframe><button class="v3dClose" aria-label="SEALOOK ON으로 돌아가기">✕ 닫기</button>`;
  box.querySelector("button").onclick = () => box.remove();
  document.body.append(box);
}
function showVillageDemo() {
  popup(
    "씰룩 마을 시연",
    `<video id="villageFilm" controls playsinline preload="metadata" src="${media("villageDemo.mp4")}" style="width:100%;border-radius:14px;max-height:70vh;background:#000"></video>
 <p><small>입구 → 극장 → 상점 → 우리 집 → 영상 남기기 → 스티커 공유까지 한 번에 보여 줘요.</small></p>`,
  );
  $("#villageFilm").play().catch(() => {});
}
let adObserver,
  shopFilter = "추천";
const category = [
  "토이",
  "토이",
  "리빙",
  "리빙",
  "토이",
  "문구",
  "토이",
  "리빙",
  "리빙",
  "문구",
];
const reason = [
  "함께 외출할 때 가방에 달아 보세요.",
  "새로운 친구를 만나는 재미를 담았어요.",
  "조용한 휴식 시간에 손을 따뜻하게 해줘요.",
  "혼자만의 티타임에 잘 어울려요.",
  "포근한 인형과 함께 하루를 마무리해요.",
];
function banner(place) {
  const [id, name] = items4[five().index];
  return `<button class="spot" data-ad="${id}" onclick="product(${id},'${place}')"><img src="${media(id + ".jpg")}" alt=""><div><small>${traits[five().index]} · 보호자 추천</small><b>${name.replace("씰룩 ", "")}</b><span>공식몰에서 보기 ↗</span></div></button>`;
}
function observeAds() {
  adObserver?.disconnect();
  if (!window.IntersectionObserver) return;
  adObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (
          e.intersectionRatio >= 0.5 &&
          e.target.isConnected &&
          !document.hidden
        ) {
          adObserver.unobserve(e.target);
          countAd(Number(e.target.dataset.ad), "AD_VIEW");
        }
      }),
    { threshold: [0.5] },
  );
  all("[data-ad]").forEach((el) => adObserver.observe(el));
}
function countAd(id, name) {
  const stat = (S.adStats[id] ??= { views: 0, clicks: 0 });
  stat[name === "AD_VIEW" ? "views" : "clicks"]++;
  track(name, { target: String(id) });
}
function product(id, place) {
  if (!items4.some((x) => x[0] === id)) return;
  const url = new URL("https://sealookshop.com/product/detail.html");
  url.search = new URLSearchParams({
    product_no: id,
    utm_source: "sealook_village",
    utm_medium: "app",
    utm_campaign: "pet_lab",
    utm_content: place + "_" + id,
    tag_id: S.tag,
  });
  countAd(id, "AD_CLICK");
  track("SHOP", { target: String(id) });
  openLink(url.href);
}
function like(id, btn) {
  S.likes = S.likes.includes(id)
    ? S.likes.filter((n) => n !== id)
    : [...S.likes, id];
  save();
  if (shopFilter === "찜") shop();
  else btn.classList.toggle("liked", S.likes.includes(id));
}
function filterShop(k) {
  shopFilter = k;
  shop();
}
function shop() {
  const i = five().index;
  const products = items4
    .filter(
      ([id], n) =>
        shopFilter === "추천" ||
        category[n] === shopFilter ||
        (shopFilter === "찜" && S.likes.includes(id)),
    )
    .sort((a, b) => Number(b === items4[i]) - Number(a === items4[i]));
  $("#view").innerHTML =
    heading("씰룩샵", "SEALOOK SHOP  /  광고") +
    `
 <div class="filters">${["추천", "토이", "리빙", "문구", "찜"].map((k) => `<button class="${k === shopFilter ? "primary" : ""}" onclick="filterShop('${k}')">${k}</button>`).join("")}</div>
 ${shopFilter === "추천" ? '<p class="why">' + esc(S.name) + " · " + traits[i] + " 추천<br>" + reason[i] + "</p>" : ""}
 <div class="catalog">${products.map(([id, name]) => `<div class="sku" data-ad="${id}"><button onclick="product(${id},'shop')"><img src="${media(id + ".jpg")}" alt=""><b>${name.replace("씰룩 ", "")}</b><small>공식몰 상세 보기 ↗</small></button><button aria-label="찜" class="like ${S.likes.includes(id) ? "liked" : ""}" onclick="like(${id},this)">${icon("heart")}</button></div>`).join("") || "<p>하트를 눌러 마음에 드는 상품을 모아 보세요.</p>"}</div>
 <p><small>보호자용 캐릭터 상품이에요. 가격과 재고는 공식몰에서 확인해 주세요. 이동 시 태그 번호와 유입 정보가 전달돼요.</small></p>
 <button class="wide" onclick="shopLink()">씰룩샵 전체 상품 ↗</button>${voucher()}`;
  observeAds();
}
function adPanel(rows) {
  rows ??= Object.entries(S.adStats).map(([product, stat]) => ({
    product,
    ...stat,
  }));
  const totals = rows.reduce(
    (a, r) => [a[0] + r.views, a[1] + r.clicks],
    [0, 0],
  );
  return `<section><h3>추천 광고 성과</h3><p>노출 ${totals[0]}회 · 클릭 ${totals[1]}회 · ${totals[0] ? ((totals[1] * 100) / totals[0]).toFixed(1) + "%" : "—"}</p><small>상품이 절반 이상 보일 때 화면당 한 번 집계해요. 클릭은 상세 페이지 이동 요청 횟수예요.</small>${rows.map((r) => `<p class="row">${items4.find((x) => x[0] === +r.product)?.[1] || "기타"}<b>${r.views} / ${r.clicks}</b></p>`).join("")}</section>`;
}
let round = null,
  roundClock,
  roundTarget;
function cancelRound() {
  clearInterval(roundClock);
  clearTimeout(roundTarget);
  round = null;
}
function usedPlay() {
  return S.rounds.filter((r) => r.date === day()).length * 20;
}
function fit() {
  $("#view").innerHTML =
    heading("씰룩 빔 놀이", "PLAY LAB  /  20 SEC") +
    `
 <div class="row fitbar"><b id="seconds">20초</b><span id="pace">${S.senior ? "시니어" : "보통"}</span><b id="caught">0번 터치</b></div>
 <div id="board">${Array.from({ length: 9 }, (_, i) => `<button disabled aria-label="빙하 ${i + 1}" onclick="hit(${i})"></button>`).join("")}</div>
 <div id="playbox"><button class="wide primary" id="start" onclick="startRound()">놀이 시작</button>
 <label><input type="checkbox" ${S.senior ? "checked" : ""} onchange="S.senior=this.checked;save();go('fit');sync()">시니어 모드 · 속도 절반</label>
 <small>물범이 나타나는 자리를 누르세요. 화면 터치 기록으로 다음 속도를 조절해요. 실제 레이저나 카메라는 사용하지 않아요.</small></div>
 <button class="wide" onclick="go('report')">나의 놀이 리포트 ›</button>`;
  if (S.star || usedPlay() >= 900) {
    $("#start").disabled = true;
    $("#start").textContent = S.star
      ? "별빛 언덕 모드에서 쉬는 중"
      : "오늘은 15분 놀이를 마쳤어요";
  }
}
function startRound() {
  if (round || S.star || usedPlay() >= 900) return;
  round = { start: performance.now(), targets: 0, taps: [], spot: -1 };
  $("#playbox").innerHTML =
    '<button class="wide" onclick="go(\'fit\')">중단하기</button>';
  roundClock = setInterval(() => {
    const left = 20 - Math.floor((performance.now() - round.start) / 1000);
    if (left <= 0) return finishRound();
    $("#seconds").textContent = left + "초";
  }, 80);
  spawn();
}
function clearSpots() {
  for (const btn of all("#board button")) {
    btn.disabled = true;
    btn.className = "";
    btn.innerHTML = "";
  }
}
function spawn() {
  if (!round) return;
  if (performance.now() - round.start >= 20000) return finishRound();
  clearSpots();
  const ratio = round.taps.length / (round.targets || 1),
    speed =
      round.targets < 3
        ? 1300
        : ratio > 0.65
          ? 930
          : ratio < 0.35
            ? 1700
            : 1300;
  $("#pace").textContent =
    (S.senior ? "시니어 · " : "") +
    (speed === 930 ? "빠르게" : speed === 1700 ? "천천히" : "보통");
  round.spot = (round.spot + 1 + Math.floor(Math.random() * 8)) % 9;
  round.targets++;
  round.at = performance.now();
  const btn = all("#board button")[round.spot];
  btn.className = "up";
  btn.disabled = false;
  btn.innerHTML = '<img alt="물범" src="' + art(5 + (round.targets % 3)) + '">';
  roundTarget = setTimeout(spawn, speed * (S.senior ? 2 : 1));
}
function hit(i) {
  if (!round || round.spot !== i || performance.now() - round.start >= 20000)
    return;
  clearTimeout(roundTarget);
  const btn = all("#board button")[i];
  btn.disabled = true;
  btn.className = "pop";
  btn.innerHTML = "✦";
  round.taps.push([
    Math.round(performance.now() - round.start),
    Math.round(performance.now() - round.at),
    i,
  ]);
  $("#caught").textContent = round.taps.length + "번 터치";
  roundTarget = setTimeout(spawn, S.senior ? 850 : 420);
}
function finishRound() {
  if (!round) return;
  const { targets, taps } = round,
    n = taps.length;
  const r = {
    date: day(),
    targets,
    taps,
    mean: n ? Math.round(taps.reduce((a, x) => a + x[1], 0) / n) : null,
    senior: S.senior,
  };
  cancelRound();
  clearSpots();
  S.rounds.push(r);
  if (n)
    learn([
      n / targets > 0.65
        ? "활동형"
        : new Set(taps.map((x) => x[2])).size >= 4
          ? "탐험형"
          : "신중형",
    ]);
  track("ROUND");
  void sync();
  $("#seconds").textContent = "완료";
  $("#playbox").innerHTML =
    `<h2>오늘의 오운완!</h2><p>${targets}번 중 ${n}번 터치 · 평균 ${reaction(r)}</p><button class="primary wide" onclick="fitCard()">오운완 카드 만들기</button><button class="wide" onclick="record()">사진으로 오늘 기록하기</button>`;
}
const reaction = (r) =>
  r?.mean != null ? (r.mean / 1000).toFixed(2) + "초" : "기록 없음";
document.addEventListener("visibilitychange", () => {
  if (document.hidden && round) {
    cancelRound();
    fit();
  }
});
async function fitCard() {
  const r = S.rounds.at(-1);
  if (!r) return toast("먼저 놀이 한 판을 완료해 주세요.");
  const c = surface(512, 640),
    g = c.getContext("2d");
  const gradient = g.createLinearGradient(0, 0, 0, 640);
  gradient.addColorStop(0, "#082974");
  gradient.addColorStop(1, "#248aff");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 512, 640);
  g.fillStyle = "white";
  g.textAlign = "center";
  g.font = "bold 21px sans-serif";
  g.fillText("SEALOOK ON    ✦    PLAY LAB", 256, 60);
  g.font = "bold 43px sans-serif";
  g.fillText(S.name + "의 오운완", 256, 130, 460);
  const seal = await loadImage(
    "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        iconSeal().replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="204" ',
        ),
      ),
  );
  g.drawImage(seal, 136, 145, 240, 204);
  g.fillStyle = "#fff4ae";
  g.font = "bold 34px sans-serif";
  g.fillText("20초 · " + r.taps.length + "번 터치", 256, 410);
  g.fillStyle = "white";
  g.font = "24px sans-serif";
  g.fillText(
    "평균 반응 " + reaction(r) + "  /  " + traits[five().index],
    256,
    463,
  );
  g.fillText(r.date + "    " + S.tag, 256, 528);
  g.font = "18px sans-serif";
  g.fillText("#sealookforcats   ·   AI 생성 포함   ·   DEMO", 256, 594);
  activeCard = c;
  shareReview();
}
function report() {
  const r = S.rounds.at(-1),
    n = r?.taps.length || 0;
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.parse(day()) - (6 - i) * 86400000).toISOString().slice(0, 10),
  );
  const seconds = week.map(
    (d) => 20 * S.rounds.filter((x) => x.date === d).length,
  );
  $("#view").innerHTML =
    heading(S.name + "의 놀이 리포트", "CAT FIVE  /  WEEKLY") +
    `
 <section class="profile"><img src="${art(5 + (five().index % 3))}" alt=""><div><small>Lv.${1 + Math.floor(S.rounds.length / 3)} · ${esc(S.tag)}</small><h2>${traits[five().index]}</h2><small>설문 + 습관 ${Math.round(five().w * 100)}% 반영</small></div></section>
 <section><h3>최근 놀이</h3><div class="metrics"><div>터치 수<b>${r ? n + "회" : "—"}</b></div><div>성공률<b>${r ? Math.round((100 * n) / r.targets) + "%" : "—"}</b></div><div>평균 반응<b>${reaction(r)}</b></div></div>
 <small>보호자의 터치도 포함하는 놀이 기록이에요.</small>
 <h3>최근 7일 · ${displayTime(seconds.reduce((a, x) => a + x, 0))}</h3>
 <div class="bars">${week.map((d, i) => `<div><b>${seconds[i] / 20}판</b><i style="height:${Math.max(3, (64 * seconds[i]) / Math.max(...seconds, 1))}px"></i>${d.slice(5)}</div>`).join("")}</div></section>
 <button class="primary wide" onclick="${r ? "fitCard()" : "go('fit')"}">${r ? "오운완 카드 만들기" : "첫 놀이 시작"}</button>
 ${r?.taps.length ? '<button class="wide" onclick="replay()">놀이 하이라이트 다시 보기</button>' : ""}
 <div class="title row"><h3>성향별 추천 <small>광고</small></h3><button onclick="go('shop')">더 보기 ›</button></div>${banner("report")}<button class="wide" onclick="go('gate')">성향 설문 수정</button>`;
  observeAds();
}

function monthly() {
  const months = [
    ...new Set(
      [
        day(),
        ...S.records.map((x) => x.date),
        ...S.tickets.map((x) => x.date),
        ...S.letters.map((x) => x.date),
        ...S.rounds.map((x) => x.date),
      ].map((x) => x.slice(0, 7)),
    ),
  ]
    .sort()
    .reverse();
  $("#view").innerHTML =
    heading(S.name + "의 포토북", "MEMORIES") +
    '<select onchange="showMonth(this.value)">' +
    months.map((m) => "<option>" + m + "</option>").join("") +
    '</select><div id="book"></div><button class="wide primary" onclick="printBook()">인쇄 · PDF 저장</button>';
  showMonth(months[0]);
}
function showMonth(m) {
  const records = [...S.records, ...S.tickets, ...S.letters, ...S.rounds]
    .filter((x) => x.date.startsWith(m))
    .sort((a, b) => a.date.localeCompare(b.date));
  $("#book").innerHTML =
    "<h3>" +
    esc(m) +
    " · 추억 " +
    records.length +
    "개</h3>" +
    records
      .map(
        (r) =>
          `<section><small>${r.date} ${r.mode ? "· AI 생성 포함" : ""}</small>${r.photo ? '<img src="' + r.photo + '" alt="저장한 사진">' : ""}<p>${esc(r.taps ? "빔 놀이 20초 · " + r.taps.length + "번 터치" : r.letter || r.daily_summary_ko || "관람 티켓 · " + r.title)}</p></section>`,
      )
      .join("") +
    (records.length ? "" : "<p>사진이나 놀이 기록을 남기면 이곳에 모여요.</p>");
}
// Replay the actual touch coordinates without capturing a room or a face.
function replay() {
  const last = S.rounds.at(-1);
  if (!last?.taps.length) return toast("터치한 기록이 없어요.");
  popup(
    "놀이 하이라이트",
    '<p>최근 한 판의 터치 위치를 빠르게 다시 봐요.</p><div id="board">' +
      Array.from({ length: 9 }, () => "<button disabled></button>").join("") +
      '</div><p id="stamp"></p>',
  );
  const cells = all("#modal #board button"),
    stamp = $("#stamp");
  last.taps.forEach(([ms, delay, spot], i) =>
    setTimeout(
      () => {
        if (!stamp.isConnected) return;
        for (const btn of cells) btn.innerHTML = "";
        cells[spot].innerHTML =
          '<img alt="터치" src="' + art(5 + (i % 3)) + '">';
        stamp.textContent =
          (ms / 1000).toFixed(1) +
          "초 지점 · 반응 " +
          (delay / 1000).toFixed(2) +
          "초 · " +
          (i + 1) +
          " / " +
          last.taps.length;
      },
      i * (S.senior ? 720 : 360),
    ),
  );
}
