// =====================================================================
// 360° SHOWROOM (view360.html?b=ford&m=Ranger)
// Outside: drag to spin the car (a set of photos taken all the way round).
// Inside:  look around the cabin like a condo virtual tour, with info points.
// Which cars have photos is set in showroom-360.js.
// =====================================================================
(function () {
  const app = document.getElementById("v3-app");
  if (!app || typeof showroom360 === "undefined" || typeof brands === "undefined") return;

  const params = new URLSearchParams(location.search);
  const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lang = () => (document.documentElement.lang === "en" ? "en" : "th");
  const t = (en, th) => (lang() === "en" ? en : th);
  const T = o => (o ? o[lang()] : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ids = Object.keys(showroom360);
  let id = (params.get("b") || "") + "|" + (params.get("m") || "");
  const missing = !showroom360[id];
  if (missing) id = ids[0];
  const [key, modelName] = id.split("|");
  const entry = showroom360[id];
  const brand = brands[key] || { name: key, models: [] };
  const model = (brand.models || []).find(m => m.name === modelName) || { name: modelName, versions: [] };
  const prices = (model.versions || []).map(v => v.price).filter(Boolean);
  const fromPrice = prices.length ? Math.min.apply(null, prices) : null;

  const S = { mode: entry.spin ? "outside" : "inside", scene: 0, frame: 0 };
  let viewer = null;

  // ---------- outside: photo spin ----------
  const frameSrc = i => entry.spin.folder + String(i + 1).padStart(2, "0") + entry.spin.ext;
  const preloaded = [];
  function preload() { if (preloaded.length || !entry.spin) return; for (let i = 0; i < entry.spin.count; i++) { const im = new Image(); im.src = frameSrc(i); preloaded.push(im); } }

  function render() {
    if (viewer) { try { viewer.destroy(); } catch (e) { /* already gone */ } viewer = null; }
    const scene = entry.inside && entry.inside[S.scene];
    app.innerHTML =
      '<section class="v3-head"><p class="v3-eyebrow">' + t("360° Showroom", "โชว์รูม 360°") + "</p>" +
        "<h1>" + esc(brand.name + " " + model.name) + "</h1>" +
        '<p class="v3-sub">' + t("Walk around it and sit inside, from anywhere.", "เดินชมรอบคันและนั่งดูภายใน ได้จากทุกที่") + (fromPrice ? " · " + t("from ", "เริ่มต้น ") + "฿" + fromPrice.toLocaleString("en-US") : "") + "</p></section>" +
      (missing && params.get("b") ? '<p class="v3-note">' + t("360° photos for that car are coming soon. Here's one you can explore now.", "ภาพ 360° ของรุ่นนี้กำลังจะมา ลองชมรุ่นนี้ก่อนได้เลย") + "</p>" : "") +
      (entry.demo ? '<p class="v3-demo"><b>' + t("Demo images", "ภาพตัวอย่าง") + "</b> " + t("Real photos of this car are coming soon. This shows how the 360° showroom will work.", "ภาพจริงของรถคันนี้กำลังจะมา หน้านี้แสดงตัวอย่างการใช้งานโชว์รูม 360°") + "</p>" : "") +
      '<div class="v3-tabs" role="group" aria-label="' + t("View", "มุมมอง") + '">' +
        (entry.spin ? '<button type="button" data-mode="outside" aria-pressed="' + (S.mode === "outside") + '">' + t("Outside", "ภายนอก") + "</button>" : "") +
        (entry.inside ? '<button type="button" data-mode="inside" aria-pressed="' + (S.mode === "inside") + '">' + t("Inside", "ภายใน") + "</button>" : "") + "</div>" +
      (S.mode === "outside" ?
        '<div class="v3-stage"><div class="v3-spin" id="v3-spin" tabindex="0" role="img" aria-label="' + esc(t("Car photo, angle ", "ภาพรถ มุม ") + S.frame * Math.round(360 / entry.spin.count) + "°") + '">' +
          '<img id="v3-frame" src="' + esc(frameSrc(S.frame)) + '" alt="" draggable="false"><span class="v3-hint" aria-hidden="true">⟲ ' + t("Drag to spin", "ลากเพื่อหมุนรถ") + " ⟳</span></div>" +
          '<div class="v3-controls"><button type="button" class="v3-round" id="v3-prev" aria-label="' + t("Turn left", "หมุนซ้าย") + '">‹</button>' +
          '<input type="range" id="v3-range" min="0" max="' + (entry.spin.count - 1) + '" value="' + S.frame + '" aria-label="' + t("Angle", "มุมมอง") + '">' +
          '<button type="button" class="v3-round" id="v3-next" aria-label="' + t("Turn right", "หมุนขวา") + '">›</button></div></div>'
        :
        '<div class="v3-scenes" role="group" aria-label="' + t("Where to look from", "ตำแหน่งที่นั่ง") + '">' + entry.inside.map((sc, i) => '<button type="button" data-scene="' + i + '" aria-pressed="' + (i === S.scene) + '">' + esc(T(sc.name)) + "</button>").join("") + "</div>" +
        '<div class="v3-stage"><div class="v3-pano" id="v3-pano" aria-label="' + esc(t("360° photo inside the car. Drag to look around.", "ภาพ 360° ภายในรถ ลากเพื่อมองรอบๆ")) + '"></div>' +
          '<p class="v3-tip">' + t("Drag to look around · tap the ⓘ points · use the corner button for full screen", "ลากเพื่อมองรอบๆ · แตะจุด ⓘ เพื่อดูรายละเอียด · กดมุมจอเพื่อดูเต็มจอ") + "</p></div>" +
        (scene.spots && scene.spots.length ? '<section class="v3-features"><h2>' + t("Take a closer look", "ดูรายละเอียดใกล้ๆ") + '</h2><ul>' + scene.spots.map((sp, i) =>
          '<li><button type="button" data-spot="' + i + '"><span aria-hidden="true">ⓘ</span>' + esc(T(sp.text)) + "</button></li>").join("") + "</ul></section>" : "")) +
      '<div class="v3-cta"><a class="btn btn-primary" href="test-drive.html?b=' + encodeURIComponent(key) + "&model=" + encodeURIComponent(model.name) + '">' + t("Book a test drive", "จองทดลองขับ") + "</a>" +
        '<a class="btn btn-outline" href="brand.html?b=' + encodeURIComponent(key) + "#" + model.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + '">' + t("Prices & versions", "ราคาและรุ่นย่อย") + "</a>" +
        '<a class="btn btn-outline" href="quiz.html">' + t("Not sure? Try Car Match", "ยังไม่แน่ใจ? ลอง Car Match") + "</a></div>" +
      (ids.length > 1 ? '<section class="v3-more"><h2>' + t("More cars in 360°", "รถรุ่นอื่นแบบ 360°") + "</h2><div>" + ids.filter(x => x !== id).map(x => {
        const [k, n] = x.split("|"); return '<a href="view360.html?b=' + encodeURIComponent(k) + "&m=" + encodeURIComponent(n) + '">' + esc((brands[k] || { name: k }).name + " " + n) + "</a>"; }).join("") + "</div></section>" : "");

    app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { S.mode = b.dataset.mode; render(); });
    if (S.mode === "outside") bindSpin(); else bindInside(scene);
  }

  function bindSpin() {
    preload();
    const box = app.querySelector("#v3-spin"), img = app.querySelector("#v3-frame"), range = app.querySelector("#v3-range");
    const n = entry.spin.count, step = Math.round(360 / n);
    const show = i => {
      S.frame = ((i % n) + n) % n;
      img.src = frameSrc(S.frame); range.value = S.frame;
      box.setAttribute("aria-label", t("Car photo, angle ", "ภาพรถ มุม ") + S.frame * step + "°");
    };
    let drag = false, x0 = 0, f0 = 0;
    box.addEventListener("pointerdown", e => { drag = true; x0 = e.clientX; f0 = S.frame; box.setPointerCapture(e.pointerId); box.classList.add("dragging"); });
    box.addEventListener("pointermove", e => { if (drag) show(f0 - Math.round((e.clientX - x0) / Math.max(6, box.clientWidth / (n * 1.2)))); });
    const end = () => { drag = false; box.classList.remove("dragging"); };
    box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
    box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); show(S.frame - 1); } if (e.key === "ArrowRight") { e.preventDefault(); show(S.frame + 1); } });
    range.addEventListener("input", () => show(+range.value));
    app.querySelector("#v3-prev").onclick = () => show(S.frame - 1);
    app.querySelector("#v3-next").onclick = () => show(S.frame + 1);
  }

  function bindInside(scene) {
    app.querySelectorAll("[data-scene]").forEach(b => b.onclick = () => { S.scene = +b.dataset.scene; render(); });
    if (typeof pannellum === "undefined") {
      app.querySelector("#v3-pano").innerHTML = '<p class="v3-note">' + t("The 360° viewer couldn't load. Please check your internet and refresh.", "โหลดตัวแสดงภาพ 360° ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วรีเฟรช") + "</p>";
      return;
    }
    viewer = pannellum.viewer("v3-pano", {
      type: "equirectangular", panorama: scene.image, autoLoad: true, yaw: scene.yaw || 0, pitch: -5, hfov: 105,
      showZoomCtrl: true, showFullscreenCtrl: true, keyboardZoom: true, mouseZoom: true, compass: false,
      autoRotate: REDUCE ? 0 : -2, autoRotateInactivityDelay: 4000,
      strings: { loadingLabel: t("Loading…", "กำลังโหลด…") },
      hotSpots: (scene.spots || []).map(sp => ({ pitch: sp.pitch, yaw: sp.yaw, type: "info", text: T(sp.text) }))
    });
    app.querySelectorAll("[data-spot]").forEach(b => b.onclick = () => {
      const sp = scene.spots[+b.dataset.spot];
      if (viewer) { viewer.stopAutoRotate(); viewer.lookAt(sp.pitch, sp.yaw, 75, REDUCE ? false : 900); }
      app.querySelector("#v3-pano").scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "center" });
    });
  }

  new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render();
})();
