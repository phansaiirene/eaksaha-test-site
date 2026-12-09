// =====================================================================
// CAR MATCH · หารถที่ใช่  (quiz.html)
// A short, swipe-style questionnaire, like a dating app for cars.
// The answers are scored against every model in brands-data.js
// (body type, fuel, seats and starting price), so recommendations are
// always cars Eaksaha actually sells. At the end the customer picks a
// showroom and meets a sales rep (sales-reps.js) or leaves their number
// for a call back (sent to the test-drive CRM when it is connected).
//
// Showroom tablet: open quiz.html?kiosk=1 – the results page starts over
// by itself after 3 minutes without a touch, ready for the next customer.
// =====================================================================

(function () {
  const app = document.getElementById("cm-app");
  if (!app || typeof brands === "undefined") return;

  const params = new URLSearchParams(location.search);
  const KIOSK = params.get("kiosk") === "1";
  const LINE_LINK = "https://lin.ee/zeSHGfB";
  const HQ_PHONE = "044-049888";
  const REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const REPS = typeof salesReps !== "undefined" ? salesReps : [];
  const LOG_ENDPOINT = typeof BOARD_ENDPOINT !== "undefined" && BOARD_ENDPOINT ? BOARD_ENDPOINT : "";
  const LOG_KEY = "eaksaha-carmatch-log";
  let logId = null, lastLog = "", logTimer = null;
  const ROOMS = typeof showrooms !== "undefined" ? showrooms : [];

  // ---------- language: the page shows one language at a time ----------
  const lang = () => (document.documentElement.lang === "en" ? "en" : "th");
  const t = (en, th) => (lang() === "en" ? en : th);
  const T = o => (o ? (lang() === "en" ? o.en : o.th) : "");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const baht = n => "฿" + Math.round(n).toLocaleString("en-US");

  // ---------- every car we sell, with what it is good at ----------
  const CHINESE = ["mg", "gwm", "geely", "changan", "omoda-jaecoo", "gac-aion", "lepas", "riddara", "wuling", "chery", "avatr"];
  const LOGOS = { "omoda-jaecoo": "omoda-jaecoo.svg", mg: "mg.svg" };
  const logoOf = key => "images/logos/clean/" + (LOGOS[key] || key + ".png");
  const cars = [];
  Object.keys(brands).forEach(key => (brands[key].models || []).forEach(m => {
    const type = (m.type || "").toLowerCase();
    const prices = (m.versions || []).map(v => v.price).filter(Boolean);
    let body = "suv";
    if (/pickup|กระบะ/.test(type)) body = "pickup";
    else if (/mpv/.test(type)) body = "mpv";
    else if (/roadster/.test(type)) body = "roadster";
    else if (/sedan|เก๋ง/.test(type)) body = "sedan";
    else if (/city car|hatch|wagon/.test(type)) body = "small";
    else if (/off-road/.test(type)) body = "offroad";
    const fuel = m.fuel === "EV" ? "ev" : (m.fuel === "PHEV" || m.fuel === "REEV") ? "plugin" : m.fuel === "Hybrid" ? "hybrid" : m.fuel === "Diesel" ? "diesel" : "petrol";
    const price = prices.length ? Math.min.apply(null, prices) : null;
    const name = m.name;
    cars.push({
      id: key + "|" + name, key: key, brand: brands[key].name, name: name,
      full: name.toUpperCase().indexOf(brands[key].name.toUpperCase()) === 0 ? name : brands[key].name + " " + name, type: m.type || "", fuelLabel: m.fuel || "",
      image: m.image || "", fit: m.imageFit === "cover", seats: m.seats || 5, price: price, body: body, fuel: fuel,
      perf: /performance|roadster|raptor|3\.0t/i.test(type + " " + name),
      premium: /premium|luxury/i.test(type) || key === "avatr" || (price || 0) >= 1450000,
      rugged: body === "pickup" || body === "offroad" || /V23|PAJERO|EVEREST|HUNTER/i.test(name),
      cute: body === "small" || /CHERY Q|LUMIN|URBAN|BINGO|EX2|AION UT/i.test(name),
      tech: fuel === "ev" || fuel === "plugin" || CHINESE.indexOf(key) !== -1
    });
  }));

  // ---------- the questions ----------
  // kinds: pick (one tile), multi (up to `max`), slider (budget), swipe (this or that), text
  const QUESTIONS = [
    { id: "riders", kind: "pick", q: { en: "Who's usually in the car with you?", th: "ปกติใครนั่งไปด้วยบ่อยที่สุด?" },
      options: [
        { v: "solo", e: "🧍", en: "Just me", th: "ฉันคนเดียว" },
        { v: "duo", e: "💑", en: "Me + one", th: "สองคนกับแฟน/เพื่อน" },
        { v: "family", e: "👨‍👩‍👧", en: "Small family (3–5)", th: "ครอบครัวเล็ก 3–5 คน" },
        { v: "big", e: "👨‍👩‍👧‍👦", en: "Big family (6–7)", th: "ครอบครัวใหญ่ 6–7 คน" },
        { v: "crew", e: "🧰", en: "Work crew & cargo", th: "ทีมงานและขนของ" }
      ] },
    { id: "budget", kind: "slider", q: { en: "What's your budget?", th: "งบประมาณประมาณเท่าไหร่?" },
      hint: { en: "Starting price of the car. You can change it later.", th: "ราคาเริ่มต้นของรถ ปรับทีหลังได้" } },
    { id: "life", kind: "swipe", q: { en: "Your perfect weekend?", th: "วันหยุดในฝันของคุณ?" },
      hint: { en: "Swipe or tap", th: "ปัดหรือแตะเลือก" },
      left: { v: "city", e: "🏙️", en: "City life", th: "เดินห้าง คาเฟ่ ในเมือง" },
      right: { v: "adventure", e: "⛰️", en: "Road trips & adventure", th: "ขับเที่ยว ลุยต่างจังหวัด" } },
    { id: "distance", kind: "pick", q: { en: "How far do you drive on a normal day?", th: "วันธรรมดาขับวันละกี่กิโล?" },
      options: [
        { v: "short", e: "🛵", en: "Under 30 km", th: "ไม่ถึง 30 กม." },
        { v: "mid", e: "🚙", en: "30–100 km", th: "30–100 กม." },
        { v: "long", e: "🛣️", en: "More than 100 km", th: "มากกว่า 100 กม." },
        { v: "trips", e: "🧳", en: "Often long trips upcountry", th: "ขับทางไกลต่างจังหวัดบ่อย" }
      ] },
    { id: "charge", kind: "pick", q: { en: "Could you charge a car where you live?", th: "ที่บ้านชาร์จรถไฟฟ้าได้ไหม?" },
      options: [
        { v: "yes", e: "🏡", en: "Yes, at my house", th: "ได้ ที่บ้านมีที่จอด" },
        { v: "maybe", e: "🏢", en: "Maybe (condo or office)", th: "อาจจะ (คอนโด/ที่ทำงาน)" },
        { v: "no", e: "🚫", en: "No", th: "ไม่ได้" }
      ] },
    { id: "ev", kind: "swipe", q: { en: "Electric cars: how do you feel?", th: "รถยนต์ไฟฟ้า คุณรู้สึกยังไง?" },
      hint: { en: "Swipe or tap", th: "ปัดหรือแตะเลือก" },
      left: { v: "no", e: "⛽", en: "Not for me yet", th: "ยังไม่ใช่ตอนนี้" },
      mid: { v: "mix", e: "🔋", en: "Hybrid sounds good", th: "ไฮบริดก็ดีนะ" },
      right: { v: "love", e: "⚡", en: "Love it!", th: "ชอบมาก!" } },
    { id: "vibe", kind: "pick", q: { en: "Pick your vibe", th: "สไตล์ไหนคือคุณ?" },
      options: [
        { v: "rugged", e: "💪", en: "Tough & rugged", th: "แกร่ง ลุยได้" },
        { v: "sleek", e: "✨", en: "Sleek & modern", th: "เท่ ทันสมัย" },
        { v: "cute", e: "🎀", en: "Cute & compact", th: "น่ารัก คันเล็ก" },
        { v: "premium", e: "💎", en: "Premium & classy", th: "หรูหรา มีระดับ" },
        { v: "fast", e: "🏁", en: "Fast & fun", th: "แรง สนุก" }
      ] },
    { id: "pri", kind: "multi", max: 3, q: { en: "What matters most to you?", th: "อะไรสำคัญที่สุดสำหรับคุณ?" },
      hint: { en: "Pick up to 3", th: "เลือกได้สูงสุด 3 ข้อ" },
      options: [
        { v: "save", e: "💰", en: "Saving on fuel", th: "ประหยัดค่าน้ำมัน" },
        { v: "power", e: "🐎", en: "Power", th: "แรง อัตราเร่งดี" },
        { v: "tech", e: "📱", en: "Tech & big screens", th: "เทคโนโลยี จอใหญ่" },
        { v: "safety", e: "🛡️", en: "Safety", th: "ความปลอดภัย" },
        { v: "comfort", e: "🛋️", en: "Comfort", th: "นั่งสบาย" },
        { v: "space", e: "🧳", en: "Space", th: "พื้นที่กว้าง" },
        { v: "tough", e: "🔧", en: "Tough & reliable", th: "ทนทาน ใช้งานหนักได้" },
        { v: "looks", e: "😍", en: "Good looks", th: "หน้าตาสวย" }
      ] },
    { id: "carry", kind: "swipe", q: { en: "Do you carry big things often?", th: "ขนของใหญ่บ่อยไหม?" },
      hint: { en: "Tools, goods for the shop, bikes, camping gear", th: "เครื่องมือ ของไปร้าน จักรยาน อุปกรณ์แคมป์" },
      left: { v: "no", e: "🛍️", en: "Not really", th: "ไม่ค่อย" },
      right: { v: "yes", e: "📦", en: "All the time", th: "บ่อยมาก" } },
    { id: "nick", kind: "text", q: { en: "Last one! What should we call you?", th: "ข้อสุดท้าย! ให้เราเรียกคุณว่าอะไรดี?" },
      hint: { en: "Your nickname (you can skip this)", th: "ชื่อเล่น (ข้ามได้)" } }
  ];

  // ---------- state ----------
  const BUDGET_MIN = 300000, BUDGET_MAX = 2500000;
  let S;
  function reset() {
    logId = null;
    S = { phase: "intro", step: 0, answers: { budget: 900000, pri: [] }, results: [], deck: [], liked: [], passed: [], room: "", pi: 0, loc: null, geoErr: "", form: { name: "", phone: "", lineId: "", contactBy: "Phone", consent: false }, sent: null };
  }
  reset();
  // Arrived from the question on the home page, e.g. quiz.html?riders=family
  const pre = params.get("riders");
  if (pre && QUESTIONS[0].options.some(o => o.v === pre)) { S.answers.riders = pre; S.phase = "quiz"; S.step = 1; }

  // ---------- scoring ----------
  const NEED_SEATS = { solo: 1, duo: 2, family: 5, big: 7, crew: 2 };
  function score(c) {
    const a = S.answers, why = [];
    const add = (pts, weight, en, th) => { if (en) why.push({ w: weight, en: en, th: th }); return pts; };
    let s = 0;
    const budget = a.budget;
    // budget (25)
    let over = false;
    if (c.price == null) s += 5;          // price not published: keep it, but behind cars we can price
    else if (budget === "any" || c.price <= budget) s += c.price < budget * 0.45 ? 17 : add(25, 3, "Fits your budget", "อยู่ในงบของคุณ");
    else if (c.price <= budget * 1.12) s += add(9, 0, "", "");
    else over = true;
    // seats (20)
    const need = NEED_SEATS[a.riders] || 2;
    let seatsOk = c.seats >= need;
    if (seatsOk) s += a.riders === "big" ? add(20, 5, c.seats + " seats for the whole family", c.seats + " ที่นั่ง ทั้งครอบครัวไปด้วยกันได้") : 20;
    // body & use (20)
    let b = 0;
    const work = a.riders === "crew" || a.carry === "yes";
    if (work) { if (c.body === "pickup") b += add(20, 5, "A pickup for work and cargo", "กระบะ ขนของ ใช้งานได้จริง"); else if (c.body === "offroad") b += 10; else if (c.body === "mpv" || c.body === "suv") b += 6; }
    else if (a.riders === "big") { if (c.body === "mpv") b += add(20, 4, "Easy to get in, room for everyone", "ขึ้นลงสะดวก นั่งสบายทั้งบ้าน"); else if (c.seats >= 7) b += 18; else b += 2; }
    else if (a.riders === "family") { if (c.body === "suv" || c.body === "offroad") b += add(16, 2, "Family-size SUV", "SUV ขนาดพอดีครอบครัว"); else if (c.body === "mpv") b += 10; else if (c.body === "sedan") b += 9; else if (c.body === "small") b += 4; else if (c.body === "pickup") b += 4; }
    else { if (c.body === "small") b += add(16, 2, "Small and easy to park", "คันเล็ก ขับง่าย จอดสบาย"); else if (c.body === "sedan") b += 14; else if (c.body === "roadster") b += 18; else if (c.body === "suv") b += 12; else if (c.body === "pickup" || c.body === "offroad") b += 6; else b += 4; }
    if (a.life === "adventure") { if (c.body === "offroad" || c.body === "pickup") b += add(6, 3, "Ready for road trips and rough roads", "พร้อมลุย ขับเที่ยวทางไกล"); else if (c.body === "suv") b += 4; }
    if (a.life === "city") { if (c.body === "small" || c.body === "sedan") b += 4; if (c.fuel === "ev") b += 2; }
    s += Math.min(20, b);
    // engine / electric (20)
    let p = 0;
    const charge = a.charge;
    if (a.ev === "love") {
      if (c.fuel === "ev") p += charge === "yes" ? add(20, 4, "Electric: charge at home, pay much less", "รถไฟฟ้า ชาร์จที่บ้าน ค่าใช้จ่ายต่ำ") : charge === "maybe" ? add(13, 2, "Electric, with fast charging nearby", "รถไฟฟ้า ชาร์จเร็วนอกบ้านได้") : 5;
      else if (c.fuel === "plugin") p += add(15, 2, "Plug-in: electric daily, petrol for long trips", "ปลั๊กอิน ใช้ไฟฟ้าทุกวัน ไปไกลก็ไม่ห่วง");
      else if (c.fuel === "hybrid") p += 8;
    } else if (a.ev === "mix") {
      if (c.fuel === "hybrid") p += add(18, 3, "Hybrid: saves fuel, no charging needed", "ไฮบริด ประหยัด ไม่ต้องชาร์จ");
      else if (c.fuel === "plugin") p += add(18, 3, "Plug-in hybrid: the best of both", "ปลั๊กอินไฮบริด ได้ทั้งสองแบบ");
      else if (c.fuel === "ev") p += charge === "yes" ? 9 : 3; else p += 8;
    } else if (a.ev === "no") {
      if (c.fuel === "diesel" || c.fuel === "petrol") p += add(18, 2, c.fuel === "diesel" ? "Proven diesel engine" : "Simple petrol engine", c.fuel === "diesel" ? "เครื่องดีเซล ทนทาน คุ้นเคย" : "เครื่องเบนซิน ใช้ง่าย");
      else if (c.fuel === "hybrid") p += add(14, 2, "Hybrid: saves fuel, works like a normal car", "ไฮบริด ประหยัด ใช้งานเหมือนรถทั่วไป");
      else if (c.fuel === "plugin") p += 7;
    } else p += 10;
    if (a.distance === "long" || a.distance === "trips") { if (c.fuel === "ev") p -= charge === "yes" ? 2 : 7; else if (c.fuel === "diesel" || c.fuel === "hybrid" || c.fuel === "plugin") p += 4; }
    if (a.distance === "short" && c.fuel === "ev") p += 4;
    s += Math.max(0, Math.min(20, p));
    // vibe (10)
    const v = a.vibe;
    if (v === "rugged" && c.rugged) s += add(10, 2, "Tough look, just your style", "ดีไซน์แกร่ง ตรงสไตล์คุณ");
    else if (v === "sleek" && (c.fuel === "ev" || c.fuel === "plugin") && c.body !== "pickup") s += add(10, 2, "Sleek, modern design", "ดีไซน์โฉบเฉี่ยว ทันสมัย");
    else if (v === "sleek" && c.body === "suv") s += 5;
    else if (v === "cute" && c.cute) s += add(10, 2, "Cute and compact", "น่ารัก กะทัดรัด");
    else if (v === "premium" && c.premium) s += add(15, 3, "Premium feel inside and out", "หรูหรา มีระดับ");
    else if (v === "fast" && c.perf) s += add(15, 4, "Seriously fun to drive", "แรง ขับสนุก");
    else if (v === "fast" && c.fuel === "ev") s += add(5, 1, "Quick electric acceleration", "อัตราเร่งไฟฟ้าทันใจ");
    // what matters most (up to 15)
    let q = 0;
    (a.pri || []).forEach(k => {
      if (k === "save" && (c.fuel === "ev" || c.fuel === "plugin" || c.fuel === "hybrid")) q += add(5, 1, "Low running costs", "ค่าใช้จ่ายต่อเดือนต่ำ");
      if (k === "power" && (c.perf || c.fuel === "ev" || c.body === "offroad")) q += 5;
      if (k === "tech" && c.tech) q += add(5, 1, "Lots of tech and big screens", "เทคโนโลยีครบ จอใหญ่");
      if (k === "safety" && (c.body === "suv" || c.body === "mpv" || c.body === "offroad" || (c.price || 0) >= 900000)) q += 4;
      if (k === "comfort" && (c.body === "mpv" || c.body === "suv" || c.premium)) q += 5;
      if (k === "space" && (c.seats >= 7 || c.body === "pickup" || c.body === "mpv")) q += add(5, 1, "Plenty of room", "พื้นที่กว้างขวาง");
      if (k === "tough" && c.rugged) q += add(5, 1, "Built tough", "แข็งแรง ทนทาน");
      if (k === "looks" && (c.premium || c.cute || c.fuel === "ev")) q += 5;
    });
    s += Math.min(15, q);
    why.sort((x, y) => y.w - x.w);
    return { car: c, raw: s, pct: Math.round(52 + 47 * Math.min(1, s / 112)), why: why.slice(0, 3), over: over, seatsOk: seatsOk };
  }

  function computeResults() {
    const all = cars.map(score).sort((x, y) => y.raw - x.raw);
    let ok = all.filter(r => !r.over && r.seatsOk);
    if (ok.length < 6) ok = all.filter(r => r.seatsOk);
    if (ok.length < 6) ok = all;
    // variety: at most 2 cars of the same brand
    const perBrand = {}, picked = [];
    ok.forEach(r => { if (picked.length < 10 && (perBrand[r.car.key] || 0) < 2) { perBrand[r.car.key] = (perBrand[r.car.key] || 0) + 1; picked.push(r); } });
    S.results = picked;
    S.deck = picked.slice(1);
    S.liked = picked.length ? [picked[0].car.id] : [];
    S.passed = [];
    S.room = ""; S.pi = 0;
  }

  // ---------- drawing ----------
  let lastFocus = null;
  function render() {
    if (S.phase === "intro") renderIntro();
    else if (S.phase === "quiz") renderQuestion();
    else if (S.phase === "reveal") renderReveal();
    else renderResults();
    const h = app.querySelector("[data-focus]");
    if (h && lastFocus !== S.phase + S.step) { h.focus({ preventScroll: true }); lastFocus = S.phase + S.step; }
  }

  function renderIntro() {
    app.innerHTML =
      '<section class="cm-intro">' +
        '<div class="cm-hearts" aria-hidden="true"><span>💘</span><span>🚗</span><span>💞</span></div>' +
        '<p class="cm-eyebrow">' + t("Car Match", "Car Match · หารถที่ใช่") + "</p>" +
        '<h1 tabindex="-1" data-focus>' + t("Find the car that's right for you", "หารถที่ใช่สำหรับคุณ") + "</h1>" +
        "<p>" + t("Like a dating app, but for cars. Answer 10 quick questions and we'll match you with cars from our 13 brands.",
          "เหมือนแอปหาคู่ แต่สำหรับรถ ตอบคำถามสั้นๆ 10 ข้อ แล้วเราจะจับคู่รถที่ใช่จาก 13 แบรนด์ให้คุณ") + "</p>" +
        '<button type="button" class="cm-btn cm-btn-love cm-big" id="cm-start">' + t("Start matching", "เริ่มจับคู่เลย") + ' <span aria-hidden="true">♥</span></button>' +
        '<p class="cm-small">' + t("About 1 minute · no sign-up", "ใช้เวลาประมาณ 1 นาที · ไม่ต้องสมัคร") + "</p>" +
      "</section>";
    app.querySelector("#cm-start").onclick = () => { S.phase = "quiz"; S.step = 0; render(); };
  }

  function progress() {
    const n = QUESTIONS.length, i = S.step;
    return '<div class="cm-top"><button type="button" class="cm-back" id="cm-back" aria-label="' + t("Back", "ย้อนกลับ") + '">‹</button>' +
      '<div class="cm-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + i + '" aria-label="' + t("Progress", "ความคืบหน้า") + '"><i style="width:' + Math.round(i / n * 100) + '%"></i></div>' +
      '<span class="cm-count">' + (i + 1) + " / " + n + "</span></div>";
  }

  function next() {
    if (S.step < QUESTIONS.length - 1) { S.step++; render(); }
    else { S.phase = "reveal"; computeResults(); render(); }
  }

  function renderQuestion() {
    const Q = QUESTIONS[S.step], a = S.answers;
    let body = "";
    if (Q.kind === "pick") {
      body = '<div class="cm-tiles' + (Q.options.length > 4 ? " five" : "") + '">' + Q.options.map(o =>
        '<button type="button" class="cm-tile" data-v="' + o.v + '" aria-pressed="' + (a[Q.id] === o.v) + '"><span class="e" aria-hidden="true">' + o.e + "</span><span>" + esc(T(o)) + "</span></button>").join("") + "</div>";
    } else if (Q.kind === "multi") {
      const sel = a[Q.id] || [];
      body = '<div class="cm-chips">' + Q.options.map(o =>
        '<button type="button" class="cm-chip" data-v="' + o.v + '" aria-pressed="' + (sel.indexOf(o.v) !== -1) + '"><span aria-hidden="true">' + o.e + "</span> " + esc(T(o)) + "</button>").join("") + "</div>" +
        '<button type="button" class="cm-btn cm-btn-dark cm-next" id="cm-next"' + (sel.length ? "" : " disabled") + ">" + t("Next", "ต่อไป") + " (" + sel.length + "/" + Q.max + ")</button>";
    } else if (Q.kind === "slider") {
      const v = a.budget === "any" ? BUDGET_MAX : a.budget;
      body = '<div class="cm-budget"><output id="cm-bval" class="cm-bval" for="cm-range">' + budgetText(v) + "</output>" +
        '<p class="cm-monthly" id="cm-monthly">' + monthlyText(v) + "</p>" +
        '<input type="range" id="cm-range" min="' + BUDGET_MIN + '" max="' + BUDGET_MAX + '" step="50000" value="' + v + '" aria-label="' + t("Budget", "งบประมาณ") + '">' +
        '<div class="cm-scale"><span>฿300k</span><span>฿2.5M+</span></div>' +
        '<div class="cm-quick">' + [[600000, "≤ ฿600k"], [900000, "~ ฿900k"], [1300000, "~ ฿1.3M"], [1800000, "฿1.8M+"]].map(x =>
          '<button type="button" class="cm-chip" data-b="' + x[0] + '">' + x[1] + "</button>").join("") +
          '<button type="button" class="cm-chip" data-b="any">' + t("Not sure yet", "ยังไม่แน่ใจ") + "</button></div>" +
        '<button type="button" class="cm-btn cm-btn-dark cm-next" id="cm-next">' + t("Next", "ต่อไป") + "</button></div>";
    } else if (Q.kind === "swipe") {
      body = '<div class="cm-swipe-wrap"><div class="cm-swipecard" id="cm-card" tabindex="0" aria-label="' + esc(T(Q.left) + " / " + T(Q.right)) + '">' +
          '<span class="cm-stamp left">' + esc(T(Q.left)) + '</span><span class="cm-stamp right">' + esc(T(Q.right)) + "</span>" +
          '<div class="cm-vs"><div><span class="e" aria-hidden="true">' + Q.left.e + "</span>" + esc(T(Q.left)) + '</div><b aria-hidden="true">' + t("or", "หรือ") + '</b><div><span class="e" aria-hidden="true">' + Q.right.e + "</span>" + esc(T(Q.right)) + "</div></div>" +
          '<p class="cm-drag-hint" aria-hidden="true">← ' + t("swipe", "ปัด") + " →</p>" +
        "</div></div>" +
        '<div class="cm-swipe-btns">' +
          '<button type="button" class="cm-round" data-side="left"><span aria-hidden="true">' + Q.left.e + "</span>" + esc(T(Q.left)) + "</button>" +
          (Q.mid ? '<button type="button" class="cm-round mid" data-side="mid"><span aria-hidden="true">' + Q.mid.e + "</span>" + esc(T(Q.mid)) + "</button>" : "") +
          '<button type="button" class="cm-round love" data-side="right"><span aria-hidden="true">' + Q.right.e + "</span>" + esc(T(Q.right)) + "</button></div>";
    } else if (Q.kind === "text") {
      body = '<form class="cm-nick" id="cm-nick"><label class="visually-hidden" for="cm-nick-in">' + esc(T(Q.hint)) + "</label>" +
        '<input id="cm-nick-in" maxlength="30" autocomplete="nickname" value="' + esc(a.nick || "") + '" placeholder="' + t("e.g. Am", "เช่น น้องแอม") + '">' +
        '<button type="submit" class="cm-btn cm-btn-love cm-big">' + t("Show my matches", "ดูรถที่แมตช์กับฉัน") + ' <span aria-hidden="true">♥</span></button>' +
        '<button type="button" class="cm-link" id="cm-skip">' + t("Skip", "ข้าม") + "</button></form>";
    }
    app.innerHTML = '<section class="cm-q">' + progress() +
      '<h2 tabindex="-1" data-focus>' + esc(T(Q.q)) + "</h2>" + (Q.hint ? '<p class="cm-hint">' + esc(T(Q.hint)) + "</p>" : "") + body + "</section>";

    app.querySelector("#cm-back").onclick = () => { if (S.step === 0) { S.phase = "intro"; } else S.step--; render(); };
    if (Q.kind === "pick") app.querySelectorAll(".cm-tile").forEach(b => b.onclick = () => {
      a[Q.id] = b.dataset.v;
      app.querySelectorAll(".cm-tile").forEach(x => x.setAttribute("aria-pressed", x === b));
      b.classList.add("pop");
      setTimeout(next, REDUCE ? 60 : 260);
    });
    if (Q.kind === "multi") app.querySelectorAll(".cm-chip").forEach(b => b.onclick = () => {
      const sel = a[Q.id] || (a[Q.id] = []);
      const i = sel.indexOf(b.dataset.v);
      if (i !== -1) sel.splice(i, 1); else if (sel.length < Q.max) sel.push(b.dataset.v); else { b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 400); return; }
      renderQuestion();
    });
    if (Q.kind === "slider") {
      const r = app.querySelector("#cm-range");
      const show = v => { app.querySelector("#cm-bval").textContent = budgetText(v); app.querySelector("#cm-monthly").textContent = monthlyText(v); };
      r.addEventListener("input", () => { a.budget = +r.value >= BUDGET_MAX ? "any" : +r.value; show(+r.value); });
      app.querySelectorAll("[data-b]").forEach(b => b.onclick = () => { a.budget = b.dataset.b === "any" ? "any" : +b.dataset.b; r.value = a.budget === "any" ? BUDGET_MAX : a.budget; show(+r.value); });
    }
    if (Q.kind === "multi" || Q.kind === "slider") app.querySelector("#cm-next").onclick = next;
    if (Q.kind === "swipe") bindSwipe(app.querySelector("#cm-card"), side => { a[Q.id] = (Q[side] || Q.left).v; next(); });
    if (Q.kind === "text") {
      app.querySelector("#cm-nick").addEventListener("submit", e => { e.preventDefault(); a.nick = app.querySelector("#cm-nick-in").value.trim().slice(0, 30); S.form.name = S.form.name || a.nick; next(); });
      app.querySelector("#cm-skip").onclick = () => { a.nick = ""; next(); };
    }
  }
  function budgetText(v) { return v >= BUDGET_MAX ? t("฿2.5M or more / not sure", "฿2.5 ล้านขึ้นไป / ยังไม่แน่ใจ") : t("Up to ", "ไม่เกิน ") + baht(v); }
  // rough guide: 25% down, 5 years, about 2.5% a year flat (Thai hire purchase)
  function monthlyText(v) { if (v >= BUDGET_MAX) return t("We'll show cars at every price", "แสดงรถทุกช่วงราคา"); const m = v * 0.75 * (1 + 0.025 * 5) / 60; return t("About " + baht(m) + " a month*", "ผ่อนประมาณ " + baht(m) + " ต่อเดือน*"); }

  // drag a card left / right (mouse, finger or pen); buttons and arrow keys do the same
  function bindSwipe(card, decide) {
    if (!card) return;
    let x0 = 0, dx = 0, drag = false, done = false;
    const go = side => {
      if (done) return; done = true;
      if (side === "mid" || REDUCE) { card.style.transition = "opacity .15s"; card.style.opacity = "0"; }
      else { card.style.transition = "transform .3s ease-in, opacity .3s"; card.style.transform = "translateX(" + (side === "right" ? 140 : -140) + "%) rotate(" + (side === "right" ? 18 : -18) + "deg)"; card.style.opacity = "0"; }
      setTimeout(() => decide(side), REDUCE ? 80 : 280);
    };
    card.addEventListener("pointerdown", e => { drag = true; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.style.transition = "none"; });
    card.addEventListener("pointermove", e => {
      if (!drag) return; dx = e.clientX - x0;
      card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)";
      card.classList.toggle("go-right", dx > 40); card.classList.toggle("go-left", dx < -40);
    });
    const end = () => {
      if (!drag) return; drag = false;
      if (Math.abs(dx) > 90) go(dx > 0 ? "right" : "left");
      else { card.style.transition = "transform .25s"; card.style.transform = ""; card.classList.remove("go-left", "go-right"); }
    };
    card.addEventListener("pointerup", end); card.addEventListener("pointercancel", end);
    card.addEventListener("keydown", e => { if (e.key === "ArrowRight") go("right"); if (e.key === "ArrowLeft") go("left"); });
    app.querySelectorAll("[data-side]").forEach(b => b.onclick = () => go(b.dataset.side));
  }

  function renderReveal() {
    const nick = S.answers.nick;
    app.innerHTML = '<section class="cm-reveal" aria-live="polite"><div class="cm-burst" aria-hidden="true">💘</div>' +
      '<h2 tabindex="-1" data-focus>' + (nick ? t("It's a match, " + esc(nick) + "!", "แมตช์แล้ว คุณ" + esc(nick) + "!") : t("It's a match!", "แมตช์แล้ว!")) + "</h2>" +
      "<p>" + t("We found " + S.results.length + " cars that suit you.", "เราเจอรถที่ใช่สำหรับคุณ " + S.results.length + " รุ่น") + "</p></section>";
    setTimeout(() => { if (S.phase === "reveal") { S.phase = "results"; render(); window.scrollTo(0, 0); } }, REDUCE ? 700 : 1500);
  }

  // ---------- results: Hinge-style car profiles ----------
  const INSIGHTS = typeof carInsights !== "undefined" ? carInsights : {};
  function carImg(c, cls) {
    return c.image ? '<img class="' + cls + (c.fit ? " fill" : "") + '" src="' + esc(c.image) + '" alt="' + esc(c.full) + '" loading="lazy">'
      : '<div class="' + cls + ' nophoto"><img src="' + logoOf(c.key) + '" alt="' + esc(c.brand) + '"><span>' + esc(c.name) + "</span></div>";
  }
  function priceText(c) { return c.price ? t("from ", "เริ่มต้น ") + baht(c.price) : t("Price: ask our team", "สอบถามราคา"); }
  const byId = id => S.results.find(r => r.car.id === id);
  function testDriveLink(c) { return "test-drive.html?b=" + encodeURIComponent(c.key) + "&model=" + encodeURIComponent(c.name); }
  const FUEL = { ev: { en: "Electric", th: "ไฟฟ้า 100%" }, plugin: { en: "Plug-in hybrid", th: "ปลั๊กอินไฮบริด" }, hybrid: { en: "Hybrid", th: "ไฮบริด" }, diesel: { en: "Diesel", th: "ดีเซล" }, petrol: { en: "Petrol", th: "เบนซิน" } };
  const BODY = { pickup: { en: "Pickup", th: "กระบะ" }, mpv: { en: "MPV", th: "รถครอบครัว MPV" }, roadster: { en: "Sports car", th: "รถสปอร์ต" }, sedan: { en: "Sedan", th: "เก๋ง" }, small: { en: "Compact", th: "รถคันเล็ก" }, offroad: { en: "Off-road SUV", th: "SUV ออฟโรด" }, suv: { en: "SUV", th: "SUV" } };
  // Facts we know from our own data (used when a car has no researched review yet)
  function bestQuality(c) {
    if (c.seats >= 7) return { en: "Room for " + c.seats + ": nobody gets left behind", th: "นั่งได้ " + c.seats + " คน ไม่ต้องทิ้งใครไว้" };
    if (c.body === "pickup") return { en: "Tough and ready to work hard", th: "แกร่ง พร้อมลุยงานหนัก" };
    if (c.fuel === "ev") return { en: "No fuel stops, and quiet as a whisper", th: "ไม่ต้องเติมน้ำมัน เงียบกริบ" };
    if (c.fuel === "hybrid") return { en: "Saves fuel without ever plugging in", th: "ประหยัดน้ำมัน ไม่ต้องเสียบชาร์จ" };
    if (c.fuel === "plugin") return { en: "Electric for daily trips, petrol for long ones", th: "ใช้ไฟฟ้าวันธรรมดา ไปไกลใช้น้ำมัน" };
    if (c.premium) return { en: "Premium inside and out", th: "หรูหราทั้งภายนอกและภายใน" };
    return { en: "Easy to live with, every single day", th: "ใช้ง่าย อยู่ด้วยกันได้ทุกวัน" };
  }
  function lookingFor(c) {
    if (c.body === "pickup") return { en: "needs a partner for work days and weekend adventures", th: "ต้องการคู่หูทั้งวันทำงานและวันเที่ยว" };
    if (c.seats >= 7) return { en: "has a big family or a big group of friends", th: "มีครอบครัวใหญ่ หรือแก๊งเพื่อนเยอะ" };
    if (c.body === "offroad") return { en: "dreams about mountain roads and camping trips", th: "ชอบขับขึ้นเขา ไปแคมป์ปิ้ง" };
    if (c.body === "roadster") return { en: "wants every drive to feel like a day out", th: "อยากให้ทุกการขับเป็นวันพิเศษ" };
    if (c.body === "small") return { en: "lives in the city and hates hunting for parking", th: "ใช้ชีวิตในเมือง และไม่อยากวนหาที่จอด" };
    if (c.fuel === "ev") return { en: "can charge at home and loves new tech", th: "ชาร์จที่บ้านได้ และชอบเทคโนโลยีใหม่ๆ" };
    if (c.premium) return { en: "appreciates the finer things", th: "ชอบความหรูหรา มีระดับ" };
    if (c.body === "sedan") return { en: "wants comfort and style every day", th: "อยากได้ความสบายและสไตล์ทุกวัน" };
    return { en: "wants one car that does it all", th: "อยากได้รถคันเดียวที่ครบทุกการใช้งาน" };
  }
  function showroomCount(key) { return ROOMS.filter(s => s.brand === key).length; }
  function prompt(label, body, carId) {
    return '<div class="hp-prompt"><p class="hp-label">' + label + "</p>" + body +
      '<button type="button" class="hp-like" data-like="' + esc(carId) + '" aria-label="' + t("Like this car", "ถูกใจรถคันนี้") + '" aria-pressed="' + (S.liked.indexOf(carId) !== -1) + '">♥</button></div>';
  }
  function profileHtml(r, isTop) {
    const c = r.car, ins = INSIGHTS[c.id];
    const vitals = [T(BODY[c.body]), T(FUEL[c.fuel]), c.seats + t(" seats", " ที่นั่ง"), priceText(c)];
    const rooms = showroomCount(c.key);
    const fact = ins && ins.fact ? T(ins.fact) : (rooms ? t("You can test drive me at " + rooms + " Eaksaha showrooms", "ทดลองขับได้ที่โชว์รูมเอกสห " + rooms + " แห่ง") : t("I'm one of 13 brands at Eaksaha", "หนึ่งใน 13 แบรนด์ของเอกสห"));
    const best = ins ? T(ins.good[0]) : T(bestQuality(c));
    const others = ins ? ins.good.slice(1) : [];
    return '<article class="hp' + (isTop ? " hp-top" : "") + '" data-car="' + esc(c.id) + '">' +
      '<div class="hp-photo">' + carImg(c, "hp-img") + '<span class="cm-badge">' + r.pct + "% " + t("match", "แมตช์") + "</span>" +
        '<div class="hp-namebar"><p>' + esc(c.brand) + "</p><h3>" + esc(c.name) + "</h3></div></div>" +
      '<ul class="hp-vitals">' + vitals.map(v => "<li>" + esc(v) + "</li>").join("") + "</ul>" +
      prompt(t("Why we matched", "ทำไมเราถึงแมตช์กัน"), '<ul class="cm-why">' + (r.why.length ? r.why : [{ en: "Suits how you drive", th: "เหมาะกับการใช้งานของคุณ" }]).map(w => "<li>" + esc(T(w)) + "</li>").join("") + "</ul>", c.id) +
      prompt(t("My best quality is…", "ข้อดีที่สุดของฉันคือ…"), '<p class="hp-answer">' + esc(best) + "</p>", c.id) +
      prompt(t("Fun fact about me", "เรื่องน่ารู้เกี่ยวกับฉัน"), '<p class="hp-answer">' + esc(fact) + "</p>", c.id) +
      (others.length ? prompt(t("Reviewers and owners say", "นักรีวิวและเจ้าของรถบอกว่า"), '<ul class="hp-list">' + others.map(g => "<li>" + esc(T(g)) + "</li>").join("") + "</ul>", c.id) : "") +
      (ins && ins.watch && ins.watch.length ? prompt(t("You should know…", "สิ่งที่ควรรู้ก่อนตัดสินใจ…"), '<ul class="hp-list watch">' + ins.watch.map(w => "<li>" + esc(T(w)) + "</li>").join("") + "</ul>", c.id) : "") +
      prompt(t("I'm looking for someone who…", "ฉันกำลังมองหาคนที่…"), '<p class="hp-answer">' + esc(T(lookingFor(c))) + "</p>", c.id) +
      (ins ? '<p class="hp-src">' + t("Based on reviews from ", "อ้างอิงรีวิวจาก ") + ins.sources.map(s => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + "</a>").join(", ") + "</p>"
        : '<p class="hp-src">' + t("Owner reviews for this model are coming soon. Ask our team for real owner feedback.", "รีวิวจากเจ้าของรถรุ่นนี้กำลังจะมา สอบถามทีมงานได้เลย") + "</p>") +
      '<div class="cm-actions"><a class="cm-btn cm-btn-love" href="' + testDriveLink(c) + '">' + t("Book a test drive", "จองทดลองขับ") + '</a><a class="cm-btn cm-btn-ghost" href="brand.html?b=' + esc(c.key) + '">' + t("See prices & details", "ดูราคาและรายละเอียด") + "</a></div>" +
    "</article>";
  }

  function renderResults() {
    const top = S.results[0];
    if (!top) { app.innerHTML = '<section class="cm-q"><h2 tabindex="-1" data-focus>' + t("No match yet", "ยังไม่เจอรถที่ใช่") + "</h2></section>"; return; }
    const nick = S.answers.nick, c = top.car;
    const others = S.results.slice(1);
    const cur = others[S.pi];
    const liked = S.liked.map(byId).filter(Boolean);
    app.innerHTML =
      '<section class="cm-res-head"><p class="cm-eyebrow">💘 ' + t("Your top match", "รถที่แมตช์กับคุณที่สุด") + '</p><h1 tabindex="-1" data-focus>' +
        (nick ? t(esc(nick) + ", meet the " + esc(c.name), "คุณ" + esc(nick) + " นี่คือ " + esc(c.name)) : t("Meet the " + esc(c.full), "นี่คือ " + esc(c.full))) + "</h1></section>" +
      profileHtml(top, true) +

      (others.length ? '<section class="cm-more"><h2>' + t("Your other matches", "รถที่แมตช์กับคุณอีก") + '</h2><p class="cm-hint">' + t("Have a look, then ♥ the ones you like or ✕ to see the next.", "ดูโปรไฟล์ แล้วกด ♥ คันที่ชอบ หรือ ✕ เพื่อดูคันถัดไป") + "</p>" +
        (cur ? '<p class="cm-small cm-counter">' + (S.pi + 1) + " / " + others.length + "</p>" + profileHtml(cur, false) +
          '<div class="hp-decide"><button type="button" class="cm-round nope" id="hp-pass" aria-label="' + t("Next", "ถัดไป") + '">✕</button><button type="button" class="cm-round love" id="hp-love" aria-label="' + t("Like", "ถูกใจ") + '">♥</button></div>'
          : '<p class="cm-done">' + t("You've seen all your matches!", "ดูครบทุกคันแล้ว!") + ' <button type="button" class="cm-link" id="cm-again">' + t("Start from the first again", "ดูคันแรกอีกครั้ง") + "</button></p>") +
        "</section>" : "") +

      '<section class="cm-all"><h2>' + t("All your matches", "รถที่แมตช์ทั้งหมด") + "</h2><ol>" + S.results.map((r, i) =>
        '<li><button type="button" data-open="' + i + '"><span class="n">' + (i + 1) + "</span>" + carImg(r.car, "cm-allimg") + '<span class="t"><b>' + esc(r.car.full) + "</b><small>" + esc(T(BODY[r.car.body]) + " • " + T(FUEL[r.car.fuel]) + " • " + priceText(r.car)) + '</small></span><span class="p">' + r.pct + "%" +
          (S.liked.indexOf(r.car.id) !== -1 ? ' <i aria-label="' + t("liked", "ถูกใจแล้ว") + '">♥</i>' : "") + "</span></button></li>").join("") + "</ol></section>" +

      '<section class="cm-short"><h2>♥ ' + t("Your shortlist", "รถที่คุณถูกใจ") + " (" + liked.length + ")</h2>" +
        '<div class="cm-shortlist">' + liked.map(r => '<div class="cm-mini">' + carImg(r.car, "cm-miniimg") + '<div><b>' + esc(r.car.full) + "</b><span>" + priceText(r.car) + " • " + r.pct + "%</span>" +
          '<a href="' + testDriveLink(r.car) + '">' + t("Test drive →", "ทดลองขับ →") + '</a></div><button type="button" class="cm-x" data-unlike="' + esc(r.car.id) + '" aria-label="' + t("Remove", "ลบ") + '">×</button></div>').join("") + "</div></section>" +

      matchmaker(liked) +

      '<div class="cm-restart"><button type="button" class="cm-btn cm-btn-ghost" id="cm-restart">' + (KIOSK ? t("Next customer: start over", "ลูกค้าคนถัดไป เริ่มใหม่") : t("Start over", "เริ่มใหม่")) + "</button>" +
        '<button type="button" class="cm-link" id="cm-edit">' + t("Change my answers", "แก้คำตอบ") + "</button></div>" +
      '<p class="cm-foot">* ' + t("Monthly payment is a rough guide only (25% down, 5 years). Our team will give you the real offer. Reviews are short summaries of the linked sources.", "ค่างวดเป็นการประมาณเท่านั้น (ดาวน์ 25% ผ่อน 5 ปี) ทีมงานจะแจ้งข้อเสนอจริงอีกครั้ง รีวิวเป็นการสรุปจากแหล่งที่ลิงก์ไว้") + "</p>";

    const toggleLike = id => { const i = S.liked.indexOf(id); if (i === -1) S.liked.push(id); else S.liked.splice(i, 1); };
    app.querySelectorAll("[data-like]").forEach(b => b.onclick = () => {
      const id = b.dataset.like, had = S.liked.indexOf(id) !== -1;
      toggleLike(id);
      if (!had && !REDUCE) { b.classList.add("pop"); setTimeout(renderResultsKeep, 260); } else renderResultsKeep();
    });
    const pass = app.querySelector("#hp-pass"), love = app.querySelector("#hp-love");
    if (pass) pass.onclick = () => { S.pi++; renderResultsKeep(".cm-more"); };
    if (love) love.onclick = () => { if (cur && S.liked.indexOf(cur.car.id) === -1) S.liked.push(cur.car.id); S.pi++; renderResultsKeep(".cm-more"); };
    const again = app.querySelector("#cm-again"); if (again) again.onclick = () => { S.pi = 0; renderResultsKeep(".cm-more"); };
    app.querySelectorAll("[data-open]").forEach(b => b.onclick = () => {
      const i = +b.dataset.open;
      if (i === 0) { window.scrollTo({ top: 0, behavior: REDUCE ? "auto" : "smooth" }); return; }
      S.pi = i - 1; renderResultsKeep(".cm-more");
    });
    app.querySelectorAll("[data-unlike]").forEach(b => b.onclick = () => { toggleLike(b.dataset.unlike); renderResultsKeep(); });
    app.querySelector("#cm-restart").onclick = () => { reset(); render(); window.scrollTo(0, 0); };
    app.querySelector("#cm-edit").onclick = () => { S.phase = "quiz"; S.step = 0; render(); window.scrollTo(0, 0); };
    bindMatchmaker(liked);
    logVisit();
  }
  // redraw without jumping to the top (optionally scroll to a section)
  function renderResultsKeep(sel) {
    const y = window.scrollY;
    renderResults();
    const el = sel && app.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: REDUCE ? "auto" : "smooth", block: "start" }); else window.scrollTo(0, y);
  }

  // ---------- talk to a sales rep: nearest to where the customer is ----------
  // Province capitals (approximate) so we can find the closest showroom
  const PROVINCES = [
    ["กรุงเทพมหานคร", "Bangkok", 13.75, 100.50, "c"], ["นนทบุรี", "Nonthaburi", 13.86, 100.51, "c"], ["ปทุมธานี", "Pathum Thani", 14.02, 100.53, "c"], ["สมุทรปราการ", "Samut Prakan", 13.60, 100.60, "c"],
    ["สมุทรสาคร", "Samut Sakhon", 13.55, 100.27, "c"], ["สมุทรสงคราม", "Samut Songkhram", 13.41, 100.00, "c"], ["นครปฐม", "Nakhon Pathom", 13.82, 100.06, "c"], ["พระนครศรีอยุธยา", "Ayutthaya", 14.35, 100.57, "c"],
    ["อ่างทอง", "Ang Thong", 14.59, 100.45, "c"], ["ลพบุรี", "Lopburi", 14.80, 100.65, "c"], ["สิงห์บุรี", "Sing Buri", 14.89, 100.40, "c"], ["ชัยนาท", "Chai Nat", 15.19, 100.13, "c"], ["สระบุรี", "Saraburi", 14.53, 100.91, "c"],
    ["นครนายก", "Nakhon Nayok", 14.20, 101.21, "c"], ["สุพรรณบุรี", "Suphan Buri", 14.47, 100.12, "c"], ["นครสวรรค์", "Nakhon Sawan", 15.70, 100.14, "c"], ["อุทัยธานี", "Uthai Thani", 15.38, 100.02, "c"],
    ["กำแพงเพชร", "Kamphaeng Phet", 16.48, 99.52, "c"], ["พิจิตร", "Phichit", 16.44, 100.35, "c"], ["พิษณุโลก", "Phitsanulok", 16.82, 100.26, "c"], ["สุโขทัย", "Sukhothai", 17.01, 99.82, "c"], ["เพชรบูรณ์", "Phetchabun", 16.42, 101.16, "c"],
    ["ชลบุรี", "Chonburi", 13.36, 100.98, "e"], ["ระยอง", "Rayong", 12.68, 101.27, "e"], ["จันทบุรี", "Chanthaburi", 12.61, 102.10, "e"], ["ตราด", "Trat", 12.24, 102.52, "e"], ["ฉะเชิงเทรา", "Chachoengsao", 13.69, 101.07, "e"],
    ["ปราจีนบุรี", "Prachin Buri", 14.05, 101.37, "e"], ["สระแก้ว", "Sa Kaeo", 13.82, 102.06, "e"],
    ["นครราชสีมา", "Nakhon Ratchasima (Korat)", 14.97, 102.10, "ne"], ["บุรีรัมย์", "Buriram", 14.99, 103.10, "ne"], ["สุรินทร์", "Surin", 14.88, 103.49, "ne"], ["ศรีสะเกษ", "Sisaket", 15.12, 104.32, "ne"],
    ["อุบลราชธานี", "Ubon Ratchathani", 15.24, 104.85, "ne"], ["ยโสธร", "Yasothon", 15.79, 104.15, "ne"], ["อำนาจเจริญ", "Amnat Charoen", 15.86, 104.63, "ne"], ["ชัยภูมิ", "Chaiyaphum", 15.81, 102.03, "ne"],
    ["ขอนแก่น", "Khon Kaen", 16.43, 102.84, "ne"], ["มหาสารคาม", "Maha Sarakham", 16.18, 103.30, "ne"], ["ร้อยเอ็ด", "Roi Et", 16.05, 103.65, "ne"], ["กาฬสินธุ์", "Kalasin", 16.43, 103.51, "ne"],
    ["อุดรธานี", "Udon Thani", 17.41, 102.79, "ne"], ["หนองบัวลำภู", "Nong Bua Lamphu", 17.20, 102.44, "ne"], ["เลย", "Loei", 17.49, 101.72, "ne"], ["หนองคาย", "Nong Khai", 17.88, 102.74, "ne"],
    ["บึงกาฬ", "Bueng Kan", 18.36, 103.65, "ne"], ["สกลนคร", "Sakon Nakhon", 17.16, 104.15, "ne"], ["นครพนม", "Nakhon Phanom", 17.41, 104.78, "ne"], ["มุกดาหาร", "Mukdahan", 16.54, 104.72, "ne"],
    ["เชียงใหม่", "Chiang Mai", 18.79, 98.98, "n"], ["เชียงราย", "Chiang Rai", 19.91, 99.83, "n"], ["ลำพูน", "Lamphun", 18.58, 99.01, "n"], ["ลำปาง", "Lampang", 18.29, 99.49, "n"], ["แพร่", "Phrae", 18.14, 100.14, "n"],
    ["น่าน", "Nan", 18.78, 100.78, "n"], ["พะเยา", "Phayao", 19.17, 99.90, "n"], ["แม่ฮ่องสอน", "Mae Hong Son", 19.30, 97.97, "n"], ["อุตรดิตถ์", "Uttaradit", 17.62, 100.10, "n"], ["ตาก", "Tak", 16.88, 99.13, "n"],
    ["ราชบุรี", "Ratchaburi", 13.54, 99.82, "w"], ["กาญจนบุรี", "Kanchanaburi", 14.02, 99.53, "w"], ["เพชรบุรี", "Phetchaburi", 13.11, 99.94, "w"], ["ประจวบคีรีขันธ์", "Prachuap Khiri Khan", 11.81, 99.80, "w"],
    ["ชุมพร", "Chumphon", 10.49, 99.18, "s"], ["ระนอง", "Ranong", 9.96, 98.64, "s"], ["สุราษฎร์ธานี", "Surat Thani", 9.14, 99.33, "s"], ["นครศรีธรรมราช", "Nakhon Si Thammarat", 8.43, 99.96, "s"],
    ["กระบี่", "Krabi", 8.09, 98.91, "s"], ["พังงา", "Phang Nga", 8.45, 98.53, "s"], ["ภูเก็ต", "Phuket", 7.88, 98.39, "s"], ["ตรัง", "Trang", 7.56, 99.61, "s"], ["พัทลุง", "Phatthalung", 7.62, 100.08, "s"],
    ["สงขลา", "Songkhla (Hat Yai)", 7.19, 100.60, "s"], ["สตูล", "Satun", 6.62, 100.07, "s"], ["ปัตตานี", "Pattani", 6.87, 101.25, "s"], ["ยะลา", "Yala", 6.54, 101.28, "s"], ["นราธิวาส", "Narathiwat", 6.43, 101.82, "s"]
  ];
  const REGION_NAMES = [["c", "Bangkok & Central", "กรุงเทพฯ และภาคกลาง"], ["e", "East", "ภาคตะวันออก"], ["ne", "Northeast (Isan)", "ภาคอีสาน"], ["n", "North", "ภาคเหนือ"], ["w", "West", "ภาคตะวันตก"], ["s", "South", "ภาคใต้"]];
  function km(a, b, c2, d) {
    const R = 6371, toR = x => x * Math.PI / 180;
    const dLat = toR(c2 - a), dLng = toR(d - b);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a)) * Math.cos(toR(c2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const roomId = s => s.brand + "|" + s.name;
  // nearest showroom for each brand the customer liked
  function nearest(liked) {
    if (!S.loc) return [];
    const keys = []; (liked.length ? liked : S.results.slice(0, 1)).forEach(r => { if (keys.indexOf(r.car.key) === -1) keys.push(r.car.key); });
    return keys.map(k => {
      const rooms = ROOMS.filter(s => s.brand === k && s.lat).map(s => ({ s: s, d: km(S.loc.lat, S.loc.lng, s.lat, s.lng) })).sort((x, y) => x.d - y.d);
      return rooms[0] ? { key: k, brand: brands[k] ? brands[k].name : k, room: rooms[0].s, d: rooms[0].d } : null;
    }).filter(Boolean).slice(0, 4);
  }
  function matchmaker(liked) {
    const near = nearest(liked);
    if (near.length && !near.some(n => roomId(n.room) === S.room)) S.room = roomId(near[0].room);
    const pick = near.find(n => roomId(n.room) === S.room);
    const tel = p => "tel:" + String(p).replace(/[^0-9+]/g, "");
    const lineHref = l => /^https?:/i.test(l) ? l : "https://line.me/R/ti/p/~" + encodeURIComponent(l);
    const provSel = '<select id="cm-prov" aria-label="' + t("Your province", "จังหวัดของคุณ") + '"><option value="">' + t("Choose your province…", "เลือกจังหวัดของคุณ…") + "</option>" +
      REGION_NAMES.map(rg => '<optgroup label="' + esc(t(rg[1], rg[2])) + '">' + PROVINCES.filter(p => p[4] === rg[0]).map(p => '<option value="' + esc(p[0]) + '"' + (S.loc && S.loc.prov === p[0] ? " selected" : "") + ">" + esc(t(p[1], p[0])) + "</option>").join("") + "</optgroup>").join("") + "</select>";
    let who = "";
    if (pick) {
      const room = pick.room;
      const reps = REPS.filter(r => r.brand === room.brand && (!r.showroom || r.showroom === room.name));
      const phone = room.phone || HQ_PHONE;
      const options = near.length > 1 ? '<div class="cm-near">' + near.map(n => '<button type="button" data-room="' + esc(roomId(n.room)) + '" aria-pressed="' + (roomId(n.room) === S.room) + '"><b>' + esc(n.brand) + "</b><span>" + esc(n.room.name) + " • " + (n.d < 5 ? t("nearby", "ใกล้คุณ") : "~" + Math.round(n.d) + t(" km", " กม.")) + "</span></button>").join("") + "</div>" : "";
      const people = reps.length ? reps.map(r => '<div class="cm-rep">' + (r.photo ? '<img src="' + esc(r.photo) + '" alt="">' : '<span class="cm-av" aria-hidden="true">' + esc((r.name || "?").replace(/^คุณ/, "").trim().charAt(0)) + "</span>") +
          "<div><b>" + esc(r.name) + "</b><span>" + esc(pick.brand) + " • " + esc(room.name) + "</span></div>" +
          '<div class="cm-rep-btns">' + (r.phone ? '<a class="cm-btn cm-btn-dark" href="' + tel(r.phone) + '">' + t("Call", "โทร") + "</a>" : "") + (r.line ? '<a class="cm-btn cm-btn-line" href="' + esc(lineHref(r.line)) + '" target="_blank" rel="noopener">LINE</a>' : "") + "</div></div>").join("")
        : '<div class="cm-rep"><span class="cm-av" aria-hidden="true">🤝</span><div><b>' + t("Your " + esc(pick.brand) + " sales team", "ทีมขาย " + esc(pick.brand)) + "</b><span>" + esc(room.name) + " • " + esc(phone) + "</span></div>" +
          '<div class="cm-rep-btns"><a class="cm-btn cm-btn-dark" href="' + tel(phone) + '">' + t("Call", "โทร") + '</a><a class="cm-btn cm-btn-line" href="' + LINE_LINK + '" target="_blank" rel="noopener">LINE</a></div></div>';
      who = '<p class="cm-near-title">' + t("Closest to you", "ใกล้คุณที่สุด") + "</p>" + options + people;
    }
    const f = S.form;
    const form = S.sent ? '<div class="cm-sent" role="status"><span aria-hidden="true">✓</span><div><b>' + esc(S.sent.title) + "</b><p>" + esc(S.sent.text) + "</p>" +
        (S.sent.ref ? '<p class="cm-ref">' + t("Reference", "เลขอ้างอิง") + ": <b>" + esc(S.sent.ref) + "</b></p>" : "") + "</div></div>" :
      '<form class="cm-form" id="cm-form" novalidate><h3>' + t("Or have a sales rep contact you", "หรือให้พนักงานขายติดต่อกลับ") + "</h3>" +
        '<div class="cm-grid"><label>' + t("Name", "ชื่อ") + '<input name="name" autocomplete="name" required value="' + esc(f.name) + '"></label>' +
        "<label>" + t("Phone", "เบอร์โทร") + '<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="08x-xxx-xxxx" value="' + esc(f.phone) + '"></label>' +
        "<label>" + t("Contact me by", "ติดต่อทาง") + '<select name="contactBy"><option value="Phone"' + (f.contactBy === "Phone" ? " selected" : "") + ">" + t("Phone call", "โทรศัพท์") + '</option><option value="LINE"' + (f.contactBy === "LINE" ? " selected" : "") + ">LINE</option></select></label>" +
        "<label>" + t("LINE ID (optional)", "LINE ID (ถ้ามี)") + '<input name="lineId" value="' + esc(f.lineId) + '"></label></div>' +
        '<label class="cm-consent"><input type="checkbox" name="consent"' + (f.consent ? " checked" : "") + "> " + t("I agree that Eaksaha Group may contact me about these cars.", "ยินยอมให้เอกสหกรุ๊ปติดต่อกลับเกี่ยวกับรถที่สนใจ") + "</label>" +
        '<p class="cm-err" id="cm-err" role="alert" hidden></p>' +
        '<button type="submit" class="cm-btn cm-btn-love">' + t("Send my matches to the team", "ส่งรถที่ถูกใจให้ทีมขาย") + "</button></form>";
    return '<section class="cm-mm"><p class="cm-eyebrow">🤝 ' + t("Meet your matchmaker", "พบผู้ช่วยหารถของคุณ") + "</p><h2>" + t("Talk to a sales rep", "คุยกับพนักงานขาย") + "</h2>" +
      '<p class="cm-hint">' + t("Tell us where you are and we'll connect you with the nearest sales rep for the cars you liked. 46 showrooms in 12 provinces.", "บอกเราว่าคุณอยู่ที่ไหน แล้วเราจะเชื่อมต่อคุณกับพนักงานขายที่ใกล้ที่สุด สำหรับรถที่คุณถูกใจ (46 โชว์รูม 12 จังหวัด)") + "</p>" +
      '<div class="cm-where"><button type="button" class="cm-btn cm-btn-dark" id="cm-geo">📍 ' + t("Use my location", "ใช้ตำแหน่งของฉัน") + '</button><span class="cm-or">' + t("or", "หรือ") + "</span>" + provSel + "</div>" +
      '<p class="cm-err" id="cm-geo-err" role="alert"' + (S.geoErr ? "" : " hidden") + ">" + esc(S.geoErr || "") + "</p>" +
      who + form + "</section>";
  }
  function bindMatchmaker(liked) {
    const prov = app.querySelector("#cm-prov");
    if (prov) prov.onchange = () => {
      saveForm();
      const p = PROVINCES.find(x => x[0] === prov.value);
      S.loc = p ? { lat: p[2], lng: p[3], prov: p[0] } : null; S.room = ""; S.geoErr = "";
      renderResultsKeep(".cm-mm");
    };
    const geo = app.querySelector("#cm-geo");
    if (geo) geo.onclick = () => {
      saveForm();
      if (!navigator.geolocation) { S.geoErr = t("Your browser can't share location. Please choose your province.", "เบราว์เซอร์ไม่รองรับ กรุณาเลือกจังหวัด"); renderResultsKeep(".cm-mm"); return; }
      geo.disabled = true; geo.textContent = t("Finding you…", "กำลังหาตำแหน่ง…");
      navigator.geolocation.getCurrentPosition(pos => {
        S.loc = { lat: pos.coords.latitude, lng: pos.coords.longitude, prov: "" }; S.room = ""; S.geoErr = "";
        renderResultsKeep(".cm-mm");
      }, () => { S.geoErr = t("We couldn't get your location. Please choose your province instead.", "หาตำแหน่งไม่ได้ กรุณาเลือกจังหวัดแทน"); renderResultsKeep(".cm-mm"); }, { timeout: 10000, maximumAge: 600000 });
    };
    app.querySelectorAll("[data-room]").forEach(b => b.onclick = () => { saveForm(); S.room = b.dataset.room; renderResultsKeep(".cm-mm"); });
    const form = app.querySelector("#cm-form");
    if (!form) return;
    form.addEventListener("input", saveForm);
    form.addEventListener("change", saveForm);
    form.addEventListener("submit", e => { e.preventDefault(); saveForm(); send(liked); });
  }
  function saveForm() {
    const form = app.querySelector("#cm-form"); if (!form) return;
    S.form = { name: form.name.value, phone: form.phone.value, lineId: form.lineId.value, contactBy: form.contactBy.value, consent: form.consent.checked };
  }
  function send(liked) {
    const f = S.form, err = app.querySelector("#cm-err");
    const phone = f.phone.replace(/\D/g, "");
    const problems = [];
    if (!f.name.trim()) problems.push(t("your name", "ชื่อ"));
    if (!/^0\d{8,9}$/.test(phone)) problems.push(t("a phone number like 081-234-5678", "เบอร์โทร เช่น 081-234-5678"));
    if (!f.consent) problems.push(t("tick the box so we may contact you", "ติ๊กยินยอมให้ติดต่อกลับ"));
    if (problems.length) { err.textContent = t("Please add ", "กรุณากรอก ") + problems.join(", "); err.hidden = false; return; }
    const room = ROOMS.find(s => roomId(s) === S.room);
    const cars = (liked.length ? liked : S.results.slice(0, 1)).map(r => r.car);
    const brandKey = room ? room.brand : cars[0].key;
    const a = S.answers;
    const d = new Date();
    const ref = "CM-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + Math.floor(1000 + Math.random() * 9000);
    const lead = {
      ref: ref, brandKey: brandKey, brand: brands[brandKey] ? brands[brandKey].name : brandKey,
      model: cars.map(c => c.full).join(", ").slice(0, 300),
      branch: room ? room.name : "", date: "", time: "Any time",
      name: f.name.trim(), phone: phone, lineId: f.lineId.trim(), contactBy: f.contactBy,
      note: ("Car Match quiz. Area: " + (S.loc ? (S.loc.prov || "GPS location") : "not given") + " | riders: " + (a.riders || "-") + ", budget: " + (a.budget === "any" ? "not sure" : a.budget) + ", weekend: " + (a.life || "-") +
        ", per day: " + (a.distance || "-") + ", can charge: " + (a.charge || "-") + ", EV: " + (a.ev || "-") + ", vibe: " + (a.vibe || "-") +
        ", matters: " + (a.pri || []).join("/") + ", carries: " + (a.carry || "-")).slice(0, 900),
      consent: "Yes", page: location.href, submittedAt: d.toISOString()
    };
    if (typeof CRM_ENDPOINT === "undefined" || !CRM_ENDPOINT) {
      S.sent = { ref: ref, title: t("Show this to our team, or call / LINE us", "แสดงหน้านี้ให้พนักงาน หรือโทร / LINE หาเรา"),
        text: t("Online sending is being set up. Give our team your reference number and they'll help you straight away.", "ระบบส่งข้อมูลออนไลน์กำลังเปิดใช้งาน แจ้งเลขอ้างอิงนี้กับทีมงานได้เลย") };
      renderResultsKeep(".cm-mm"); return;
    }
    const btn = app.querySelector("#cm-form button[type=submit]"); btn.disabled = true; btn.textContent = t("Sending…", "กำลังส่ง…");
    fetch(CRM_ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(lead) })
      .then(() => { S.sent = { ref: ref, title: t("Sent! A sales rep will contact you soon.", "ส่งแล้ว! พนักงานขายจะติดต่อกลับเร็วๆ นี้"), text: (typeof CRM_REPLY_TIME_EN !== "undefined" ? t(CRM_REPLY_TIME_EN, CRM_REPLY_TIME_TH) : "") }; renderResultsKeep(".cm-mm"); })
      .catch(() => { btn.disabled = false; btn.textContent = t("Try again", "ลองอีกครั้ง"); err.textContent = t("Couldn't send. Please check your internet, or call / LINE us.", "ส่งไม่สำเร็จ กรุณาลองใหม่ หรือโทร / LINE หาเรา"); err.hidden = false; });
  }

  // ---------- anonymous visit record for the staff board (admin.html → Car Match) ----------
  // No names or phone numbers: those only go to the CRM when the customer asks for a call.
  function logVisit() {
    if (!S.results.length) return;
    if (!logId) { logId = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); S.startedAt = new Date().toISOString(); }
    const a = S.answers;
    const rec = {
      at: S.startedAt, riders: a.riders || "", budget: a.budget === "any" ? "any" : String(a.budget || ""), life: a.life || "", distance: a.distance || "",
      charge: a.charge || "", ev: a.ev || "", vibe: a.vibe || "", pri: (a.pri || []).join(","), carry: a.carry || "",
      top: S.results[0].car.id, matches: S.results.slice(0, 5).map(r => r.car.id).join(","), liked: S.liked.join(","),
      area: S.loc ? (S.loc.prov || "GPS") : "", lead: S.sent ? "yes" : "no", kiosk: KIOSK ? "yes" : "no", lang: lang()
    };
    const sig = JSON.stringify(rec);
    if (sig === lastLog) return;
    lastLog = sig;
    clearTimeout(logTimer);
    logTimer = setTimeout(() => {
      if (LOG_ENDPOINT) {
        fetch(LOG_ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "set", col: "matches", id: logId, data: rec }) }).catch(() => {});
      } else {
        // demo mode: keep it in this browser, so the staff board on the same device can show it
        try {
          const list = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
          const i = list.findIndex(x => x.id === logId);
          const row = Object.assign({ id: logId }, rec);
          if (i === -1) list.push(row); else list[i] = row;
          localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(-1500)));
        } catch (e) { /* private mode: nothing saved */ }
      }
    }, 700);
  }

  // ---------- language switch & showroom tablet ----------
  new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (KIOSK) {
    let idle;
    const arm = () => { clearTimeout(idle); idle = setTimeout(() => { if (S.phase !== "intro") { reset(); render(); window.scrollTo(0, 0); } }, 180000); };
    ["pointerdown", "keydown", "scroll"].forEach(ev => window.addEventListener(ev, arm, { passive: true }));
    arm();
  }
  render();
})();
