let page = "home",
  photo = "",
  activeCard;
function heading(t, sub) {
  return (
    '<small class="eyebrow">' + esc(sub) + "</small><h1>" + esc(t) + "</h1>"
  );
}
function go(p) {
  leavePlus(p);
  cancelRound();
  adObserver?.disconnect();
  document.body.dataset.page = p;
  stop();
  closePop();
  page = p;
  window.scrollTo(0, 0);
  resetDay();
  document.body.classList.toggle("senior", S.senior);
  nav();
  status();
  const render = {
    quiz,
    fortune,
    feed,
    studio,
    home,
    explore,
    house,
    fit,
    report,
    park,
    monthly,
    gate,
    theater,
    plaza,
    shop,
    rest,
    star,
    album,
    kpi: dashboard,
  }[p];
  if (render) render();
}
function house() {
  const f = five();
  $("#view").innerHTML =
    `<div class="row"><div>${heading(S.name + "의 우리 집", "MY VILLAGE  /  " + S.tag)}</div><button onclick="go('gate')">${S.registered ? "정보 수정" : "태그 등록"} ›</button></div>
 <div class="scene"><span class="pill">✦ ${traits[f.index]} · ${["코랄", "허니", "라일락", "민트", "로지"][f.index]}</span>
 <svg viewBox="0 0 360 217" role="img" aria-label="바닷가 우리 집과 모자를 쓴 물범">
 <path fill="#a7e2d9" d="M0 0H360V217H0Z"/><circle cx="278" cy="49" r="27" fill="#ffeda8"/>
 <path d="M187 47q-1-13 12-11q11-28 30-4q17-3 17 15M9 85q3-14 16-10q12-23 26 0q12-3 15 10" fill="#fff" opacity=".85"/>
 <path fill="#64c1c1" d="M0 124Q112 91 211 117T360 104V217H0Z"/>
 <path d="M0 168Q70 102 275 144L360 179V217H0Z" fill="#ffe6b5"/>
 <path d="M61 148V91L115 55L168 91V148Z" fill="#fffaf0" stroke="#29454a" stroke-width="3"/><path d="M45 94L114 43L184 94L173 102L114 60L56 102Z" fill="#ff8c68" stroke="#29454a" stroke-width="3" stroke-linejoin="round"/>
 <path d="M79 149V120A15 15 0 0 1 109 120V149Z" fill="#489892"/><circle cx="141" cy="115" r="12" stroke="#29454a" stroke-width="3" fill="#a7e2d9"/><ellipse cx="225" cy="184" rx="93" ry="10" fill="#efc98c"/>
 <g transform="translate(130 47) scale(1.48)">${svgAsset("seal" + f.index)}</g>
 ${S.real || S.demo ? '<g transform="translate(24 109) scale(.85)">' + svgAsset("scratcher") + "</g>" : ""}
 </svg></div>
 <div class="row actions"><button class="primary" onclick="record()">＋ 오늘 기록</button><button onclick="go('album')">앨범 ${S.records.length + S.tickets.length + S.letters.length} ›</button></div>
 <section><div class="row"><h3>CAT FIVE</h3><small>습관 반영 ${Math.round(f.w * 100)}%</small></div>
 ${traits.map((t, i) => `<div class="score">${t}<meter min="0" max="100" value="${f.scores[i]}"></meter><b>${f.scores[i]}</b></div>`).join("")}</section>
 <button class="wide" onclick="compose()">✉ 기념일 편지 쓰기 ›</button>
 <button class="wide" onclick="go('report')">이번 주 놀이 리포트 ›</button>`;
}
function gate() {
  $("#view").innerHTML =
    heading("마을 입구", "WELCOME") +
    `<section><label>반려동물 이름<input id="pet" maxlength="16" value="${esc(S.name)}"></label><label>태그 번호<input id="tag" inputmode="numeric" maxlength="10" value="${esc(S.tag.slice(1))}"></label>
 <h3>우리 아이는 어떤가요?</h3><small>1점은 드물게, 5점은 자주</small>
 ${["장난감을 쫓아요", "새 물건을 살펴봐요", "낯선 곳에서 기다려요", "혼자 쉬길 좋아해요", "먼저 다가와요"].map((q, i) => `<label>${q} <output>${S.quiz[i]}</output><input type="range" min="1" max="5" value="${S.quiz[i]}" oninput="this.previousElementSibling.value=this.value"></label>`).join("")}
 <button class="primary wide" onclick="registerPet()">태그 저장</button></section>`;
}
async function registerPet() {
  const name = $("#pet").value.trim(),
    tag = $("#tag").value.trim();
  if (!/^[가-힣a-zA-Z0-9 ]{1,16}$/.test(name) || !/^\d{4,10}$/.test(tag))
    return toast("이름은 한글·영문·숫자, 태그는 숫자 4~10자리예요.");
  Object.assign(S, {
    name,
    tag: "#" + tag,
    quiz: all("[type=range]").map((x) => +x.value),
    registered: true,
  });
  save();
  go("house");
  await sync();
  track("REGISTER");
}
function settings() {
  popup(
    "API 연동",
    `<p>프록시 → 개인 키 → 로컬 순으로 연결해요. 비워 두면 로컬로 체험할 수 있어요.</p>
 <label>프록시 주소<input type="url" id="url" placeholder="https://…" value="${esc(S.url)}"></label>
 <small>신뢰하는 서버만 입력하세요. 연결 시 프로필·활동과 분석용 흐림 사진을 전송합니다.</small>
 <label>Gemini 개인 키<input type="password" autocomplete="off" id="g" placeholder="${session.gem ? "세션 연결됨" : "선택"}"></label>
 <label>모델<select id="model"><option>gemini-3.5-flash-lite</option><option>gemini-2.5-flash</option></select></label>
 <label>YouTube 개인 키<input type="password" autocomplete="off" id="y" placeholder="${session.yt ? "세션 연결됨" : "선택"}"></label>
 <label>관리자 토큰<input type="password" autocomplete="off" id="admin" placeholder="서버 KPI 전용"></label>
 <small>개인 키는 메모리에서만 사용해요. FCM 계정은 서버에서만 설정하세요.</small>
 <button class="primary wide" onclick="connect()">저장 및 연결</button><button class="wide" onclick="disconnect()">연결 해제 · 세션 키 지우기</button>
 <div class="row"><button onclick="enablePush()">푸시 허용</button><button onclick="go('kpi')">관리자 KPI ›</button></div>`,
  );
  $("#model").value = session.model;
}
function disconnect() {
  S.url = "";
  S.real = false;
  online = false;
  session.gem = session.yt = session.admin = "";
  ytCache = null;
  save();
  go("home");
}
async function connect() {
  let url = $("#url").value.trim().replace(/\/$/, "");
  if (url)
    try {
      const u = new URL(url);
      if (
        u.origin !== url ||
        !(
          u.protocol === "https:" ||
          (u.protocol === "http:" &&
            ["127.0.0.1", "localhost"].includes(u.hostname))
        )
      )
        throw Error();
    } catch {
      return toast("HTTPS 주소 또는 로컬 주소를 입력하세요.");
    }
  session.admin = $("#admin").value || (S.url === url ? session.admin : "");
  session.gem = $("#g").value.trim() || session.gem;
  session.yt = $("#y").value.trim() || session.yt;
  session.model = $("#model").value;
  ytCache = null;
  if (url !== S.url) S.real = false;
  S.url = url;
  save();
  closePop();
  const r = await sync();
  toast(
    r
      ? "프록시 연결 완료"
      : session.gem || session.yt
        ? "개인 키 모드"
        : "로컬 모드",
  );
  go("home");
}
function record() {
  if (S.star) return toast("별빛 언덕 모드를 끄면 새 기록을 만들 수 있어요.");
  photo = "";
  popup(
    "오늘 기록",
    `<input hidden id="file" type="file" accept="image/*" onchange="readFile(this)"><button class="wide" onclick="capture()">사진 촬영 또는 선택</button><div id="preview"></div>
 <small>사진 전체를 512px로 줄이고 흐리게 처리해요. 사람이나 민감한 배경이 보이면 다른 사진을 골라 주세요.</small>
 <label>직접 관찰한 습관<select id="habit">${traits.map((t, i) => "<option " + (i === five().index ? "selected" : "") + ">" + t + "</option>").join("")}</select></label>
 <button id="store" class="primary wide" onclick="storeRecord()">기록 저장</button><small>사진 선택 시 연결된 서버 또는 Google로 흐림 사진을 보내요. 로컬 모드는 직접 선택한 습관만 반영해요.</small>`,
  );
}
async function readFile(el) {
  if (!el.files[0]) return;
  const url = URL.createObjectURL(el.files[0]);
  try {
    await acceptPhoto(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function acceptPhoto(src) {
  const btn = $("#store");
  if (!btn) return;
  btn.disabled = true;
  photo = "";
  try {
    const data = await blurPhoto(src);
    if (btn.isConnected) {
      photo = data;
      $("#preview").innerHTML = '<img alt="흐림 미리보기" src="' + photo + '">';
    }
  } catch {
    toast("다른 사진을 선택해 주세요.");
  } finally {
    btn.disabled = false;
  }
}
async function storeRecord() {
  const habit = $("#habit").value,
    img = photo;
  if (busy) return toast("이전 요청이 끝날 때까지 기다려 주세요.");
  $("#store").disabled = true;
  $("#store").textContent = "기록 중…";
  const r = img
    ? await generate(img)
    : {
        mode: 0,
        daily_summary_ko: S.name + "의 " + habit + " 하루",
        habit_tags: [],
        watching_sealook: false,
      };
  if (!r || S.star) {
    closePop();
    toast("별빛 설정을 확인해 주세요.");
    return;
  }
  const tags = [...new Set([habit, ...(r.mode ? r.habit_tags : [])])];
  learn(tags);
  S.records.unshift({ ...r, habit_tags: tags, date: day(), photo: img });
  photo = "";
  save();
  go("album");
  void sync();
}
function compose() {
  if (S.star) return toast("별빛 언덕에서는 보관한 편지만 읽을 수 있어요.");
  popup(
    "축하 편지",
    `<select id="occasion"><option>입양일</option><option>생일</option><option>첫 관람</option><option>기념일</option></select><button class="wide primary" onclick="writeLetter(this)">편지 만들기</button>`,
  );
}
async function writeLetter(btn) {
  if (busy) return toast("잠시 후 다시 시도해 주세요.");
  btn.disabled = true;
  btn.textContent = "편지 쓰는 중…";
  const occasion = $("#occasion").value,
    r = await generate(null, occasion);
  if (!r || S.star) {
    closePop();
    toast("별빛 설정을 확인해 주세요.");
    return;
  }
  S.letters.unshift({ ...r, date: day(), occasion });
  save();
  go("album");
}
function entries(book = false) {
  return (
    S.records
      .map(
        (r, i) =>
          `<section><small>${r.date} · ${label(r.mode)} ${r.mode ? "· AI 생성 포함" : ""}</small>${r.photo ? '<img alt="저장한 사진" src="' + r.photo + '">' : ""}<p>${esc(r.daily_summary_ko)}</p><b>${r.habit_tags.map(esc).join(" · ")}</b>${r.watching_sealook ? " · 씰룩 시청" : ""}${!book && r.photo ? '<button class="wide" onclick="review(' + i + ')">포토카드 만들기</button>' : ""}</section>`,
      )
      .join("") +
      S.letters
        .map(
          (l) =>
            `<section><small>${l.date} · ${esc(l.occasion)} ${l.mode ? "· AI 생성 포함" : "· 로컬"}</small><p>✉ ${esc(l.letter)}</p></section>`,
        )
        .join("") +
      S.tickets
        .map((t) => `<section>🎟 ${t.date} · ${esc(t.title)}</section>`)
        .join("") || "<section>아직 보관한 추억이 없어요.</section>"
  );
}
function album() {
  $("#view").innerHTML =
    heading("우리 앨범", "MEMORIES") +
    albumStudio() +
    '<div class="row"><button onclick="record()">＋ 오늘 기록</button><button onclick="compose()">편지 쓰기</button></div>' +
    entries();
}
async function review(i) {
  try {
    activeCard = S.records[i].composite
      ? await fromSaved(S.records[i].photo)
      : await card(S.records[i].photo);
  } catch {
    return toast("사진을 불러오지 못했어요.");
  }
  shareReview();
}
function shareReview() {
  popup(
    "공유 전 확인",
    `<div id="card"></div><small>시연용 그래픽 · 공식 IP 승인 전에는 외부 게시를 보류해 주세요.</small>
 <div id="checks" onchange="$('#share').disabled=!reviewed()">${["배경과 얼굴이 가려졌어요", "AI 생성 포함 표시를 확인했어요", "사용 승인된 씰룩 이미지인지 확인했어요"].map((t) => '<label><input type="checkbox">' + t + "</label>").join("")}</div><button class="primary wide" disabled id="share" onclick="shareCard(activeCard)">공유하기</button>`,
  );
  $("#card").append(activeCard);
}
function social(name, target) {
  track(name, { target });
  if (name === "BLOCK") {
    S.blocked.push(target);
    save();
    plaza();
  }
  toast(
    {
      HELLO: "인사를 남겼어요.",
      GIFT: "조개를 보냈어요.",
      BLOCK: "이웃을 숨겼어요.",
      REPORT: "신고를 기록했어요.",
    }[name],
  );
}
function voucher() {
  return `<section><h3>우리 집 스크래처</h3><svg width="100" viewBox="0 0 110 100">${svgAsset("scratcher")}</svg>
 <p>${S.real ? "서버 인증 완료" : S.demo ? "로컬 체험 중" : "코드를 등록해 가구를 놓아 보세요."}</p>
 <input id="code" placeholder="SEALOOK-O2O-2026"><button class="wide" onclick="redeem(this)">코드 등록</button><small>서버 미연결 시 기기 내 1회 체험으로만 적용돼요.</small></section>`;
}
function shopLink() {
  track("SHOP");
  openLink(
    "https://sealookshop.com/category/all/43/?utm_source=sealook_village&tag_id=" +
      encodeURIComponent(S.tag),
  );
}
async function redeem(btn) {
  const code = $("#code").value.trim();
  btn.disabled = true;
  const r = await proxy("/o2o/redeem", { code });
  btn.disabled = false;
  if (r?.denied || (!r && (S.demo || S.real || code !== "SEALOOK-O2O-2026")))
    return toast("코드가 올바르지 않거나 이미 사용했어요.");
  if (!r?.unlocked && r) return toast("인증 실패");
  if (r) S.real = true;
  else S.demo = true;
  track("O2O_REDEEM");
  go("house");
  toast((r ? "인증 완료" : "로컬 체험") + " · 스크래처를 놓았어요!");
}
function printBook() {
  if ((S.star && page === "star") || page === "monthly") {
    if (native)
      plugins.VillageDevice.printBook().catch(() =>
        toast("인쇄 기능을 확인해 주세요."),
      );
    else window.print();
  }
}
async function boot() {
  if (S.url === null) S.url = "";
  if (
    !saved.id &&
    /^https?:$/.test(location.protocol) &&
    !native &&
    location.port === "8000" &&
    ["127.0.0.1", "localhost"].includes(location.hostname)
  )
    S.url = location.origin;
  go("home");
  await sync();
  track("VISIT");
  if (page === "home" && S.real) updateStatus();
}
boot();
