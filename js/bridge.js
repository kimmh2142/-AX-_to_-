const native = window.Capacitor?.isNativePlatform?.(),
  plugins = window.Capacitor?.Plugins || {};
function openLink(url) {
  if (native)
    return plugins.Browser.open({ url }).catch(() =>
      toast("브라우저를 확인해 주세요."),
    );
  window.open(url, "_blank", "noopener,noreferrer");
}
async function capture() {
  if (!native) return $("#file").click();
  try {
    const p = await plugins.Camera.getPhoto({
      quality: 90,
      source: "PROMPT",
      resultType: "uri",
      saveToGallery: false,
    });
    await acceptPhoto(p.webPath);
  } catch {
    toast("사진 선택을 취소했어요.");
  }
}
async function shareCard(c) {
  if (!reviewed()) return;
  const text = "#sealookforcats",
    copy = navigator.clipboard?.writeText(text).catch(() => false);
  const blob = await new Promise((r) => c.toBlob(r, "image/png")),
    file = new File([blob], "village.png", { type: "image/png" });
  let action = "SHARE";
  try {
    if (native) {
      const { uri } = await plugins.Filesystem.writeFile({
        path: "village.png",
        directory: "CACHE",
        data: c.toDataURL().split(",")[1],
      });
      await plugins.Share.share({ title: "SEALOOK ON", text, files: [uri] });
    } else if (navigator.canShare?.({ files: [file] }))
      await navigator.share({ files: [file], text });
    else throw Error();
  } catch (e) {
    if (e.name === "AbortError" || /cancel/i.test(e.message)) return;
    const a = document.createElement("a");
    a.href = c.toDataURL();
    a.download = "village.png";
    a.click();
    action = "DOWNLOAD";
  }
  track(action);
  toast(
    (action === "DOWNLOAD" ? "카드 다운로드" : "공유 완료") +
      (copy && (await copy) !== false ? " · 태그 복사 완료" : " · " + text),
  );
}
async function enablePush() {
  if (!native || !S.url)
    return toast("Android 앱에서 프록시 연결 후 켜 주세요.");
  try {
    if (!(await plugins.VillageDevice.notificationsConfigured()).ready)
      return toast("Android Firebase 설정이 필요해요.");
    const p = plugins.PushNotifications;
    if ((await p.requestPermissions()).receive !== "granted")
      return toast("알림 권한이 필요해요.");
    await p.addListener("registration", async (t) =>
      toast(
        (await proxy("/push", { token: t.value }))?.ok
          ? "알림 등록 완료"
          : "서버 연결을 확인해 주세요.",
      ),
    );
    await p.addListener("registrationError", () =>
      toast("Firebase 설정을 확인해 주세요."),
    );
    await p.addListener("pushNotificationReceived", (n) => toast(n.body));
    await p.register();
  } catch {
    toast("알림을 등록하지 못했어요.");
  }
}
if (native)
  plugins.App.addListener("backButton", () =>
    $("#modal").open
      ? closePop()
      : page !== "home"
        ? go("home")
        : plugins.App.minimizeApp(),
  );
