function loadImage(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = src;
  });
}
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
async function blurPhoto(src) {
  const img = await loadImage(src),
    scale = 512 / Math.max(img.width, img.height);
  const c = surface(
      Math.max(1, Math.round(img.width * scale)),
      Math.max(1, Math.round(img.height * scale)),
    ),
    ctx = c.getContext("2d");
  const small = surface(Math.ceil(c.width / 6), Math.ceil(c.height / 6));
  small.getContext("2d").drawImage(img, 0, 0, small.width, small.height);
  ctx.filter = "blur(5px)";
  ctx.drawImage(small, -10, -10, c.width + 20, c.height + 20);
  return c.toDataURL("image/jpeg", 0.84);
}
async function card(photo) {
  const c = surface(512, 640),
    g = c.getContext("2d");
  g.fillStyle = "#fffbef";
  g.fillRect(0, 0, 512, 640);
  if (photo) {
    const im = await loadImage(photo),
      s = Math.max(464 / im.width, 460 / im.height);
    g.save();
    g.beginPath();
    g.rect(24, 60, 464, 460);
    g.clip();
    g.drawImage(
      im,
      256 - (im.width * s) / 2,
      290 - (im.height * s) / 2,
      im.width * s,
      im.height * s,
    );
    g.restore();
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640">' +
    svgAsset("frame") +
    '<g transform="translate(300 430) scale(1.65)">' +
    svgAsset("seal" + five().index) +
    "</g></svg>";
  g.drawImage(
    await loadImage(
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
    ),
    0,
    0,
  );
  g.fillStyle = "#103f42";
  g.font = "bold 19px sans-serif";
  g.fillText("SEALOOK VILLAGE  /  DEMO", 31, 44);
  g.fillRect(342, 20, 140, 32);
  g.fillStyle = "white";
  g.fillText("AI 생성 포함", 357, 43);
  g.fillStyle = "#103f42";
  g.font = "bold 33px sans-serif";
  g.fillText(S.name + " " + S.tag, 32, 559, 275);
  g.font = "20px sans-serif";
  g.fillText(day() + "    #sealookforcats", 32, 597);
  return c;
}
