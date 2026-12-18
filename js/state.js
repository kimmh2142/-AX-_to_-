const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
const day = () => new Date(Date.now() + 32400000).toISOString().slice(0, 10);
const uid = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (i) =>
    i.toString(16).padStart(2, "0"),
  ).join("");
let saved = {};
try {
  saved = JSON.parse(localStorage.getItem("village3") || "{}");
} catch {}
const S = {
  id: uid(),
  name: "보리",
  tag: "#0317",
  quiz: [4, 5, 2, 3, 4],
  counts: [0, 0, 0, 0, 0],
  records: [],
  letters: [],
  tickets: [],
  events: [],
  blocked: [],
  senior: false,
  star: false,
  date: day(),
  seconds: 0,
  progress: {},
  cost: 0,
  url: "",
  ...saved,
};
if (S.name === "두부") S.name = "보리"; // 3D 마을과 같은 이름으로 (예전 저장값 정리)
let timerToast;
function toast(msg) {
  let output = $("#toast");
  if ($("#modal").open) {
    output = $("#notice") || document.createElement("div");
    output.id = "notice";
    output.setAttribute("role", "status");
    $("#modal").prepend(output);
  }
  output.textContent = msg;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => (output.textContent = ""), 3400);
}
function save() {
  try {
    localStorage.setItem("village3", JSON.stringify(S));
  } catch {
    toast("저장 공간 부족 · 이번 세션에만 변경 사항을 유지해요.");
  }
}
function popup(title, html) {
  $("#modal").innerHTML =
    '<div class="row"><h2>' +
    title +
    '</h2><button aria-label="닫기" onclick="closePop()">✕</button></div>' +
    html;
  $("#modal").showModal();
}
function closePop() {
  $("#modal").close();
  $("#modal").innerHTML = "";
}
$("#modal").onclose = () => {
  if (!$("#modal").open) $("#modal").innerHTML = "";
};
