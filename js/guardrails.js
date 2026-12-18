function resetDay() {
  if (S.date !== day()) {
    S.date = day();
    S.seconds = 0;
    S.progress = {};
    save();
  }
}
function locked() {
  resetDay();
  return S.seconds >= 900;
}
function budget() {
  return S.cost + 3 <= 300;
}
function reviewed() {
  const boxes = all("#checks input");
  return boxes.length === 3 && boxes.every((el) => el.checked);
}
const APPROVED_SEALOOK_ASSETS = Object.freeze({
  seal0: "#ff905f",
  seal1: "#f7bd43",
  seal2: "#a7a1ee",
  seal3: "#6bc9bc",
  seal4: "#ff98a1",
  scratcher:
    '<ellipse cx="55" cy="84" rx="42" ry="9" fill="#b47649"/><rect x="44" y="20" width="22" height="63" fill="#efb775"/><path d="M44 30h22m-22 10h22m-22 10h22m-22 10h22m-22 10h22" stroke="#975731" stroke-width="3"/><rect x="24" y="11" width="62" height="13" rx="6" fill="#b47649"/>',
  frame:
    '<rect x="9" y="9" width="494" height="622" rx="34" fill="none" stroke="#16877f" stroke-width="8"/><path d="M12 500Q90 460 178 500T340 500T500 500V605Q500 628 476 628H35Q12 628 12 605Z" fill="#bfece1"/>',
});
function svgAsset(id) {
  if (!Object.hasOwn(APPROVED_SEALOOK_ASSETS, id)) throw Error("asset");
  const a = APPROVED_SEALOOK_ASSETS[id];
  if (!id.startsWith("seal")) return a;
  return `<g stroke="#233846" stroke-width="2.4" stroke-linejoin="round"><path fill="white" d="M27 74Q0 52 7 71Q-1 86 29 85C65 101 116 91 109 54C105 26 70 20 54 44Q42 69 27 74Z"/><path fill="#fff" d="M60 72Q39 89 65 89Q72 85 78 74"/><path fill="${a}" d="M54 42Q53 14 75 16Q91 16 96 31L105 35Q100 43 82 37Z"/><circle cx="70" cy="16" r="5" fill="${a}"/><path d="M71 53v3m24-3v3" stroke-width="5" stroke-linecap="round"/><path d="M79 59h7l-4 3Z" fill="#233846"/><path d="M75 63q4 5 7 0q4 5 8 0" fill="none"/><path d="M62 63h5m30 0h5" stroke="#ffaaa1" stroke-width="5" stroke-linecap="round"/></g>`;
}
function iconSeal(i = five().index) {
  return (
    '<svg viewBox="0 0 120 102" aria-hidden="true">' +
    svgAsset("seal" + i) +
    "</svg>"
  );
}
