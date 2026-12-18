function track(name, data = {}) {
  S.events.push({ name, tag_id: S.tag, at: Date.now(), ...data });
  S.stats ??= {};
  S.stats[name] = 1;
  S.events = S.events.slice(-500);
  save();
  if (!["DOWNLOAD", "O2O_REDEEM"].includes(name))
    void proxy("/events", { name, ...data });
}
async function dashboard() {
  if (page !== "kpi" || document.hidden) return;
  const result = session.admin ? await proxy("/kpi", undefined, true) : null;
  if (page !== "kpi") return;
  const stats = result?.stats || S.stats || {},
    n = stats.VISIT || 0;
  const pct = (k) => (n ? (((stats[k] || 0) / n) * 100).toFixed(1) + "%" : "—");
  $("#view").innerHTML =
    heading(
      "운영 현황",
      "KPI  /  " + (result ? "서버 집계" : "이 기기 · 시연 포함"),
    ) +
    `<section><h3>방문자 ${n}명</h3>
 ${[
   ["등록", "REGISTER"],
   ["공유", "SHARE"],
   ["O2O", "O2O_REDEEM"],
 ]
   .map(
     ([t, k]) =>
       `<p class="row">${t} <b>${stats[k] || 0}명 · ${pct(k)}</b></p>`,
   )
   .join("")}
 <p class="row">YouTube 조회수 <b>${(result ? result.views : S.views)?.toLocaleString() ?? "미연결"}</b></p><small>공식 목록 조회수 합계 · 최대 6시간 캐시</small>
 <p>누적 추정 원가 ${result?.cost ?? S.cost}원</p><small>내 기기 ${S.cost} / 300원 · 요청당 3원 가정</small></section>
 ${adPanel(result?.ads)}<section><h3>변동비 회수선</h3>${[
   ["V5", 600],
   ["V3", 330],
 ]
   .map(
     ([v, c]) =>
       `<p class="row">${v} · ${c}원 <b>${((c / 9000) * 100).toFixed(2)}%</b></p><meter min="0" max="8" value="${c / 90}"></meter>`,
   )
   .join("")}
 <p>순공헌 9,000원 × 전환율 5% 가정</p><b>V5 −150원 → V3 +120원</b></section>
 <small>고유 방문자 대비 행동 참여율 · 5초마다 갱신<br>공유 완료 기준이며 다운로드는 제외해요. ${session.admin && !result ? "관리자 연결 실패" : ""}</small>`;
}
setInterval(() => {
  if (page === "kpi") dashboard();
}, 5000);
