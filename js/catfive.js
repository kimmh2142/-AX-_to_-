const traits = ["활동형", "탐험형", "신중형", "독립형", "교감형"];
const goods = [
  "놀이 공과 볼 키링",
  "터널과 산책 가방",
  "포근한 숨숨집과 담요",
  "창가 쿠션과 방석",
  "커플 스카프와 손수건",
];
function five() {
  const total = S.counts.reduce((a, b) => a + b, 0),
    w = Math.min(0.6, total * 0.06);
  const scores = S.quiz.map((n, i) =>
    Math.round(20 * n * (1 - w) + (100 * w * S.counts[i]) / (total || 1)),
  );
  return { scores, w, index: scores.indexOf(Math.max(...scores)) };
}
function learn(tags) {
  for (const t of new Set(tags)) {
    const i = traits.indexOf(t);
    if (i >= 0) S.counts[i]++;
  }
}
