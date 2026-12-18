const templates = ["space.webp", "ocean.webp", "seal.webp"],
  themes = ["별빛 우주", "산호 바다", "눈꽃 빙하"];
let petImage = null,
  sceneImage = null,
  theme = 0,
  themeRun = 0,
  hillMusic = null,
  hillTimer;
function leavePlus(p) {
  clearTimeout(hillTimer);
  closeHill();
  if (p !== "star") {
    hillMusic?.pause();
    hillMusic = null;
  }
  if (p !== "studio") {
    petImage = null;
    sceneImage = null;
    themeRun++;
  }
}
function albumStudio() {
  return `<div class="row title"><h3>포토 스튜디오</h3><small>사진을 넣어 보세요</small></div><div class="frames">${themes.map((t, i) => `<button onclick="theme=${i};go('studio')"><img alt="" src="${media(templates[i])}">${t}</button>`).join("")}</div>`;
}
function studio() {
  if (S.star) {
    go("album");
    return toast("별빛 언덕 모드를 끄면 새 카드를 만들 수 있어요.");
  }
  $("#view").innerHTML =
    heading("함께 찍은 한 장", "PHOTO STUDIO") +
    `
 <div class="filters">${themes.map((n, i) => `<button onclick="chooseTheme(${i})">${n}</button>`).join("")}</div>
 <canvas id="photo5" width="900" height="900"></canvas>
 <input hidden type="file" accept="image/*" id="petfile" onchange="readPet(this.files[0])">
 <button class="primary wide" onclick="$('#petfile').click()">반려동물 사진 넣기</button>
 <div class="adjust">${["확대", "좌우", "상하"].map((n, i) => `<label>${n}<input id="pos${i}" type="range" min="${i ? -100 : 100}" max="${i ? 100 : 350}" value="${i ? 0 : 100}" oninput="paint()"></label>`).join("")}</div>
 <small>사진은 기기에서만 합성해요. 얼굴과 배경을 확인하고 저장하세요. 저장한 합성본은 이 기기에 남아요.</small>
 <button class="wide" id="keep" disabled onclick="savePet()">앨범에 합성본 저장</button>`;
  chooseTheme(theme);
}
async function chooseTheme(i) {
  const key = ++themeRun;
  theme = i;
  sceneImage = null;
  $("#keep").disabled = true;
  all(".filters button").forEach((el, j) =>
    el.classList.toggle("primary", i === j),
  );
  try {
    const im = await loadImage(media(templates[i]));
    if (key === themeRun) {
      sceneImage = im;
      paint();
    }
  } catch {
    toast("배경을 열 수 없어요.");
  }
}
async function readPet(file) {
  if (!file) return;
  const url = URL.createObjectURL(file),
    el = $("#photo5");
  try {
    const im = await loadImage(url);
    if (el.isConnected) {
      petImage = im;
      $("#pos0").value = 100;
      $("#pos1").value = $("#pos2").value = 0;
      paint();
    }
  } catch {
    toast("다른 사진을 선택해 주세요.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
function paint() {
  if (!sceneImage || !$("#photo5")) return;
  const g = $("#photo5").getContext("2d");
  g.drawImage(sceneImage, 0, 0, 900, 900);
  const [x, y, r] = [
    [203, 636, 172],
    [668, 633, 176],
    [696, 617, 170],
  ][theme];
  g.save();
  g.shadowColor = "#fff";
  g.shadowBlur = 28;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = "#ffffff88";
  g.fill();
  g.strokeStyle = "#fff";
  g.lineWidth = 11;
  g.stroke();
  g.clip();
  g.shadowBlur = 0;
  if (petImage) {
    const z =
        ((+$("#pos0").value / 100) * 2 * r) /
        Math.min(petImage.width, petImage.height),
      w = petImage.width * z,
      h = petImage.height * z;
    g.drawImage(
      petImage,
      x - w / 2 + ((w / 2 - r) * $("#pos1").value) / 100,
      y - h / 2 + ((h / 2 - r) * $("#pos2").value) / 100,
      w,
      h,
    );
  } else {
    g.fillStyle = "#244783";
    g.font = "bold 36px sans-serif";
    g.textAlign = "center";
    g.fillText("＋ 우리 아이", x, y + 10);
  }
  g.restore();
  g.fillStyle = "#0c234dcc";
  g.fillRect(0, 830, 900, 70);
  g.fillStyle = "#fff";
  g.font = "bold 30px sans-serif";
  g.fillText(S.name + "   " + S.tag, 32, 876, 450);
  g.font = "23px sans-serif";
  g.fillText("SEALOOK ON   ·   AI 생성 포함", 544, 875);
  $("#keep").disabled = !petImage;
}
function savePet() {
  if (!petImage || !sceneImage || S.star) return;
  const record = {
    composite: true,
    mode: 0,
    date: day(),
    habit_tags: [themes[theme]],
    daily_summary_ko:
      S.name + "와 함께 떠난 " + themes[theme] + " 여행 · AI 생성 포함",
    photo: $("#photo5").toDataURL("image/jpeg", 0.9),
  };
  S.records.unshift(record);
  try {
    localStorage.setItem("village3", JSON.stringify(S));
  } catch {
    S.records.shift();
    activeCard = $("#photo5");
    shareReview();
    return toast("저장 공간이 부족해요. 검수 후 내려받을 수 있어요.");
  }
  go("album");
  toast("앨범과 월별 포토북에 저장했어요.");
}
async function fromSaved(src) {
  const c = surface(900, 900);
  c.getContext("2d").drawImage(await loadImage(src), 0, 0);
  return c;
}
const friends = [
  ["뚱범", "포근한 낮잠 친구"],
  ["점박이범", "장난기 가득한 탐험가"],
  ["아기범", "마을의 귀여운 막내"],
  ["노랑범", "오늘도 명랑한 친구"],
  ["다크서클범", "밤하늘을 좋아해요"],
  ["생선범", "물고기와 단짝이에요"],
];
/* 광장 = 피피티 10장: 게시판의 '이번 주 태그 친구들' + 바다 친구 카드.
   인사·조개 반응은 극장(13장)에서만 써요. */
const tagFriends = [
  ["모카", "#0211", "느긋한 햇살 낮잠러", "어제 같이 씰룩관을 봤어요", "#B48A6A"],
  ["설기", "#0298", "수줍은 창밖 관찰자", "같은 신중형 이웃이에요", "#D9D3C4"],
  ["까미", "#0105", "밤의 우다다 라이벌", "이번 주 극장 옆자리 이웃", "#3D3D46"],
  ["치즈", "#0333", "간식 앞 직진 대장", "같은 날 태그를 받았어요", "#F7C46C"],
  ["루나", "#0276", "조용한 꾹꾹이 장인", "프리미어 상영회에 함께 왔어요", "#9FA9BA"],
  ["호두", "#0189", "호기심 많은 상자 탐험가", "놀이관 단골 이웃", "#9A7458"],
];
function plaza() {
  $("#view").innerHTML =
    heading("마을 광장", "TAG FRIENDS") +
    `<section class="board"><div class="row"><h3>📋 이번 주 태그 친구들</h3><small>${tagFriends.length}명</small></div>
 <p class="sub">직접 채팅은 없어요. 같은 마을 이웃으로 함께 지내요.</p>
 <div class="tagFriends">${tagFriends
      .map(([name, tag, trait, rel, color]) =>
        S.blocked.includes(name)
          ? ""
          : `<article><span class="ava" style="background:${color}">${icon("paw-print")}</span><div><b>${name} <small>${tag}</small></b><p>${trait}</p><em>${rel}</em></div><button class="more" aria-label="${name} 신고·차단" onclick="friendMenu('${name}')">⋯</button></article>`,
      )
      .join("")}</div></section>
 <div class="row title"><h3>바다 친구 카드</h3><small>광장 벤치의 씰룩 친구들</small></div>
 <div class="neighbors seaCards">${friends
      .map(
        ([name, bio], i) =>
          `<section><div class="face" role="img" aria-label="${name}" style="background-image:url('${media("friends.png")}');background-position:${(i % 3) * 50}% ${i < 3 ? 0 : 100}%"></div><h3>${name}</h3><small>${bio}</small></section>`,
      )
      .join("")}</div><small>참고 이미지로 만든 시연 이웃이에요. 일부 이름은 마을 별명이에요.</small>
 ${S.blocked.length ? '<button class="wide" onclick="S.blocked=[];save();plaza()">숨긴 이웃 다시 보기</button>' : ""}`;
}
function friendMenu(name) {
  popup(
    name + " 이웃",
    `<p>불편한 이웃은 숨기거나 신고할 수 있어요.</p><div class="row"><button onclick="closePop();social('REPORT','${name}')">신고</button><button onclick="closePop();social('BLOCK','${name}')">숨기기</button></div>`,
  );
}
const clinics = [
  [
    "헤이븐동물병원",
    "4.9",
    17,
    "동광로 15",
    "고양이 전용 진료실 · 노령동물 관리",
    "02-532-5119",
    "ChIJf8ND2NihfDURSyfdH321jxg",
  ],
  [
    "에이블동물병원",
    "4.8",
    57,
    "바우뫼로 211",
    "고양이 의료센터 · 노령동물 건강검진",
    "02-2058-1882",
    "ChIJOxoLHrWmfDURqWvinJsrStY",
  ],
];
function vetList() {
  popup(
    "동물병원 찾기",
    '<div id="searching" class="wait"><i></i>병원 정보를 준비하고 있어요</div>',
  );
  const node = $("#searching");
  setTimeout(() => {
    if (!node.isConnected) return;
    node.outerHTML = `<h3>서울 서초구 · ${S.senior ? "시니어 진료" : "고양이 진료"}</h3><small>2026.12.17 조회한 지도 정보예요. 현재 위치와 무관하며 진료 시간은 방문 전에 확인하세요.</small>
 ${clinics.map(([name, stars, n, addr, feat, phone, id]) => `<section class="clinic"><h3>${name}</h3><b>★ ${stars} / 5　리뷰 ${n}개</b><p>${feat}</p><small>${addr} · ${phone}</small><div class="row"><a href="tel:${phone}">전화 문의</a><button onclick="openLink('https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${id}')">지도 보기 ↗</button></div></section>`).join("")}
 <input id="region" placeholder="다른 지역 입력 (예시 송파구)"><button class="wide primary" onclick="openLink('https://map.naver.com/p/search/'+encodeURIComponent($('#region').value.trim()+' 동물병원'))">네이버 지도에서 찾기 ↗</button>`;
  }, 1100);
}
function rest() {
  $("#view").innerHTML =
    heading("쉬어 가는 곳", "REST & CARE") +
    `<section class="mint"><div class="breathe">${iconSeal()}</div><label><input id="senior" type="checkbox" ${S.senior ? "checked" : ""} onchange="toggle('senior',this.checked)">시니어 모드</label><small>놀이 속도를 절반으로 줄여요. 외부 영상은 그대로예요.</small><button id="vet" class="wide primary" onclick="vetList()">수의사 상담 · 동물병원 찾기</button></section>
 <section class="starbox" style="background-image:linear-gradient(#18204c88,#11153cd9),url('${media("space.webp")}')"><h2>별빛 언덕</h2><p>포토북을 넘기고 3D 추억 공간에서 만나요. 이 모드에서는 AI 호출과 새 기록이 중단돼요.</p>
 <label><input id="consent" type="checkbox" ${S.star ? "checked" : ""} onchange="toggle('star',this.checked)">보호자 동의 후 열기</label>${S.star ? '<button class="wide" onclick="go(\'star\')">별빛 언덕 입장</button>' : ""}</section>`;
}
function toggle(key, value) {
  S[key] = value;
  save();
  go("rest");
  void sync();
  if (key === "star" && value) go("star");
}
function musicControl() {
  if (!hillMusic) return;
  if (hillMusic.paused)
    hillMusic.play().catch(() => toast("음악을 재생할 수 없어요."));
  else hillMusic.pause();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hillMusic?.pause();
});
function catMenu() {
  return `<div class="lab">${[
    ["quiz", "성격 테스트", "paw-print"],
    ["fortune", "고양이 사주", "sparkles"],
    ["feed", "급여량 계산", "calendar-days"],
  ]
    .map(
      ([id, t, k]) =>
        `<button id="cat-${id}" onclick="go('${id}')">${icon(k)}${t}</button>`,
    )
    .join("")}</div>`;
}
function promo(i, place, desc) {
  const [id, name] = items4[i];
  return `<div class="row title"><h3>보호자 추천 굿즈 <small>광고</small></h3></div><p>${esc(desc)}</p><button data-ad="${id}" class="spot" onclick="product(${id},'${place}')"><img alt="" src="${media(id + ".jpg")}"><div><b>${name}</b><span>씰룩샵에서 보기 ↗</span></div></button>`;
}
const qs = [
  ["손님이 들어오면?", "먼저 다가가요", "멀리서 지켜봐요", 4, 2],
  ["낯선 상자를 보면?", "안에 들어가 봐요", "익숙한 자리를 찾아요", 1, 3],
  ["장난감을 꺼내면?", "바로 달려들어요", "가만히 살펴봐요", 0, 2],
  ["낮잠을 잘 때는?", "집사 곁에 붙어요", "혼자 있는 게 좋아요", 4, 3],
  ["놀이가 끝나면?", "한 판 더 뛰어요", "다른 곳을 탐색해요", 0, 1],
  ["창밖에서 소리가 나면?", "창가로 달려가요", "자리를 지켜요", 1, 2],
  ["집사가 부르면?", "다가가 얼굴을 비벼요", "내 할 일을 계속해요", 4, 3],
  ["좋아하는 놀이는?", "빠르게 쫓아가기", "숨은 간식 찾기", 0, 1],
];
let answers = [];
function quiz() {
  answers = [];
  ask();
}
function ask() {
  const n = answers.length;
  if (n === qs.length) {
    const scores = traits.map((_, i) =>
      Math.round(
        (100 * answers.filter((a, j) => qs[j][3 + a] === i).length) /
          qs.filter((q) => q.slice(3).includes(i)).length,
      ),
    );
    const i = scores.indexOf(Math.max(...scores));
    $("#view").innerHTML =
      heading(S.name + "의 성격 테스트", "CAT TYPE") +
      `<section class="profile"><div class="face" style="background-image:url('${media("friends.png")}');background-position:${(i % 3) * 50}% ${i < 3 ? 0 : 100}%"></div><div><small>오늘의 놀이 성향</small><h2>${traits[i]}</h2></div></section><section>${traits.map((t, j) => `<div class="score">${t}<meter max="100" value="${scores[j]}"></meter>${scores[j]}%</div>`).join("")}<small>관련 선택지에서 고른 비율이에요. 동점은 위 순서로 표시해요.</small></section>` +
      promo(i, "type", reason[i]) +
      `<button class="primary wide" id="applytype">우리 집 설문에 반영</button><button class="wide" onclick="quiz()">다시 하기</button>`;
    $("#applytype").onclick = () => {
      S.quiz = scores.map((s) => Math.max(1, Math.round(s / 20)));
      save();
      void sync();
      go("house");
    };
    observeAds();
    return;
  }
  const q = qs[n];
  $("#view").innerHTML =
    heading("성격 테스트", "CAT TYPE    " + (n + 1) + " / 8") +
    `<progress value="${n + 1}" max="8"></progress><section class="ask"><img src="${art([52, 49, 1, 50][n % 4])}" alt=""><h2>${q[0]}</h2>${[0, 1].map((a) => `<button class="wide choice" onclick="answers.push(${a});ask()">${q[a + 1]}</button>`).join("")}</section><small>평소 행동에 가까운 쪽을 골라 보세요. 재미용 테스트예요.</small>${n ? '<button class="wide" onclick="answers.pop();ask()">이전 질문</button>' : ""}`;
}
function fortune() {
  $("#view").innerHTML =
    heading("고양이 사주", "LUCKY PAWS") +
    `<form id="bday"><section><label>태어난 날 · 양력<input type="date" id="birth" required min="1980-01-01" max="${day()}"></label><label>태어난 시각 · 선택<input type="time" id="hour"></label><small>입력한 시각을 그대로 사용해요. 시간을 모르면 정오를 기준으로 세 기둥만 표시해요. 절기와 날짜 경계에서는 실제 사주와 차이가 날 수 있어요.</small><button class="primary wide">우리 아이 사주 보기</button></section></form><div id="result"></div>`;
  $("#bday").onsubmit = (e) => {
    e.preventDefault();
    const time = $("#hour").value;
    const b = Solar.fromYmdHms(
      ...$("#birth").value.split("-").map(Number),
      ...(time || "12:00").split(":").map(Number),
      0,
    )
      .getLunar()
      .getEightChar();
    const i = "木火土金水".indexOf(b.getDayWuXing()[0]);
    const [name, msg, idx] = [
      [
        "목 · 새싹 탐험가",
        "새로운 길을 찾는 날, 외출 가방에 작은 친구를 달아 봐요.",
        6,
      ],
      ["화 · 햇살 장난꾸러기", "반짝이는 순간을 무드 스티커로 기록해 봐요.", 9],
      ["토 · 편안한 단짝", "따뜻한 쿠션을 곁에 두고 함께 쉬어 가요.", 2],
      ["금 · 야무진 정리왕", "오늘의 소지품은 파우치에 차곡차곡 모아 봐요.", 7],
      ["수 · 잔잔한 몽상가", "맑은 유리컵에 물을 따라 여유를 즐겨 봐요.", 3],
    ][i];
    $("#bday").hidden = true;
    $("#result").innerHTML =
      `<section class="starbox" style="background-image:linear-gradient(#09205055,#0e2351ee),url('${media("space.webp")}')"><small>일간 오행 · 재미로 보는 풀이</small><h2>${name}</h2><div class="pillars">${[b.getYear(), b.getMonth(), b.getDay(), time ? b.getTime() : "—"].map((v, j) => `<div>${["년주", "월주", "일주", "시주"][j]}<b>${v}</b></div>`).join("")}</div></section>` +
      promo(idx, "fortune", msg) +
      '<button class="wide" onclick="fortune()">다시 보기</button>';
    observeAds();
  };
}
function feed() {
  $("#view").innerHTML =
    heading("급여량 계산", "DAILY MEALS") +
    `<form id="food"><small>건강하고 정상 체형인 성묘의 주식 기준 추정치예요. 성장기·임신·수유·질환·체중 조절 중이라면 수의사와 상담하세요.</small>
 <section><label>상태<select id="condition"><option value="1.2">중성화 성묘</option><option value="1.4">미중성화 성묘</option><option value="1">활동량이 적은 성묘</option></select></label>
 <div class="pair"><label>체중 (kg)<input id="kg" type="number" min="0.5" max="25" required step="0.01" placeholder="4"></label><label>하루 식사 횟수<input type="number" id="meal" value="3" min="1" max="12" required></label></div>
 <label>포장지의 대사에너지 단위<select id="unit"><option value="1000">kcal/kg</option><option value="100">kcal/100g</option></select></label>
 <div class="pair"><label>사료 열량<input type="number" id="kcal" required min="1" step="any" placeholder="3800"></label><label>간식 (kcal/일)<input type="number" id="snack" min="0" step="any" value="0" required></label></div>
 <button class="wide primary">하루 급여량 계산</button></section></form><div id="result"></div>`;
  $("#food").onsubmit = (e) => {
    e.preventDefault();
    const val = (k) => Number($("#" + k).value),
      rer = 70 * val("kg") ** 0.75,
      lo = val("condition"),
      hi = lo === 1 ? 1 : lo + 0.2,
      density = val("kcal") / val("unit"),
      other = val("snack"),
      n = val("meal");
    if (density < 0.2 || density > 9 || other >= lo * rer) {
      $("#result").innerHTML =
        "<p>사료 열량 단위와 간식 열량을 다시 확인해 주세요.</p>";
      return;
    }
    const range = (fn, d = 0) =>
      [...new Set([lo, hi].map((x) => fn(rer * x).toFixed(d)))].join(" ~ ");
    const gram = (x) => (x - other) / density;
    $("#food").hidden = true;
    $("#result").innerHTML =
      `<section class="meal"><small>하루 주식량 · ${val("kg")}kg 기준</small><h1>${range(gram, 1)} g</h1><b>${n}끼로 나누면 한 끼 ${range((x) => gram(x) / n, 1)} g</b><p>총 추정 열량 ${range((x) => x)} kcal/일<br>간식 ${other} kcal 제외 · 사료 ${density.toFixed(2)} kcal/g</p><small>70 × 체중(kg)⁰·⁷⁵ × ${lo}${lo === hi ? "" : "~" + hi}를 적용한 참고 범위예요. 실제 필요량은 달라질 수 있어요.</small><a href="https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/2021-nutrition-and-weight-management/resourcepdfs/nutritiongl_box1.pdf" target="_blank" rel="noopener"> AAHA 계산 기준 ↗</a></section>` +
      promo(
        n >= 3 ? 5 : 3,
        "meals",
        n >= 3
          ? "여러 번 나눠 먹는 날, 스티커로 급여 여부를 체크해 보세요."
          : "식사 시간을 챙기며 보호자도 물 한 잔 마셔요.",
      ) +
      '<button class="wide" onclick="feed()">다시 계산</button>';
    observeAds();
  };
}
