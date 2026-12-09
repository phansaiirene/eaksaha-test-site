// =====================================================================
// WHAT REVIEWERS AND OWNERS SAY (shown in the Car Match results, quiz.html)
// Short, honest summaries of published reviews and owner feedback, with the
// sources, so every recommendation is backed by research, not just our word.
//
// Key = "brand key|Model name" exactly as in brands-data.js.
//   fact  : a fun fact for the profile card
//   good  : what reviewers and owners like (2–3 points)
//   watch : what to know before buying (1–2 points)
//   sources : where it comes from (shown as links)
// Models without an entry simply don't show this box (nothing is made up).
// Checked December 2026. Update when new reviews come out.
// =====================================================================

const carInsights = {
  "ford|Ranger": {
    fact: { en: "I'm one of the 3 best-selling vehicles in Thailand", th: "เป็นหนึ่งในรถ 3 อันดับขายดีที่สุดของไทย" },
    good: [
      { en: "One of Thailand's best-selling pickups, strongest in 4x4", th: "กระบะขายดีอันดับต้นของไทย โดดเด่นในรุ่นขับเคลื่อน 4 ล้อ" },
      { en: "Reviewers call the cabin and ride a class benchmark", th: "นักรีวิวยกให้ห้องโดยสารและช่วงล่างเป็นมาตรฐานของรุ่น" },
      { en: "Ranked near the top for pickups in J.D. Power's 2025 Thailand quality study", th: "ติดอันดับต้นกลุ่มกระบะในผลสำรวจคุณภาพ J.D. Power ประเทศไทย 2025" }
    ],
    watch: [
      { en: "Higher-spec versions are pricey for a pickup", th: "รุ่นสูงราคาค่อนข้างแรงเมื่อเทียบกับกระบะทั่วไป" }
    ],
    sources: [
      { label: "Thairath (EN)", url: "https://en.thairath.co.th/news/auto/testdrive/2943559" },
      { label: "Ford Authority · J.D. Power IQS 2025", url: "https://fordauthority.com/2025/04/ford-ranger-among-top-pickups-in-2025-thailand-initial-quality-study/amp" },
      { label: "CarExpert", url: "https://www.carexpert.com.au/car-reviews/2025-ford-ranger-review" }
    ]
  },
  "ford|Ranger Raptor": {
    fact: { en: "My 3.0 twin-turbo V6 is only found in the Raptor", th: "เครื่อง V6 3.0 ทวินเทอร์โบ มีเฉพาะใน Raptor เท่านั้น" },
    good: [
      { en: "Widely called the most exciting off-road pickup you can buy", th: "ได้รับคำชมว่าเป็นกระบะออฟโรดที่สนุกที่สุดในตลาด" },
      { en: "Superb at speed on dirt and rough roads, thanks to its special suspension", th: "ช่วงล่างพิเศษ ลุยทางฝุ่นและทางขรุขระได้มั่นใจแม้ใช้ความเร็ว" }
    ],
    watch: [
      { en: "Thirsty V6, and it carries less in the bed than a normal Ranger", th: "เครื่อง V6 กินน้ำมัน และบรรทุกได้น้อยกว่า Ranger ปกติ" }
    ],
    sources: [
      { label: "Parkers", url: "https://parkers.co.uk/vans-pickups/ford/ranger/2023-raptor-review" },
      { label: "Top Gear", url: "https://www.topgear.com/car-reviews/ford/ranger-raptor" },
      { label: "Edmunds", url: "https://edmunds.com/car-news/2024-ford-ranger-raptor-first-drive-review.html" }
    ]
  },
  "ford|Everest": {
    fact: { en: "600 Nm of torque: more than enough for any Thai highway", th: "แรงบิด 600 นิวตันเมตร เหลือเฟือสำหรับทุกทางหลวงในไทย" },
    good: [
      { en: "Refined and comfortable on the highway, still a real off-roader", th: "ขับทางไกลนุ่มเงียบ แต่ยังลุยออฟโรดได้จริง" },
      { en: "Ranked 3rd in J.D. Power's 2025 Thailand quality study; Thai owners praise the roomy cabin", th: "อันดับ 3 ผลสำรวจคุณภาพ J.D. Power ไทย 2025 เจ้าของชมห้องโดยสารกว้าง" }
    ],
    watch: [
      { en: "Third row is best for kids; fuel use in town is noticeable", th: "แถว 3 เหมาะกับเด็กมากกว่า และขับในเมืองค่อนข้างกินน้ำมัน" }
    ],
    sources: [
      { label: "Ford Authority · J.D. Power IQS 2025", url: "https://fordauthority.com/2025/03/ford-everest-ranked-third-in-2025-thailand-initial-quality-study" },
      { label: "Thairath (EN)", url: "https://en.thairath.co.th/news/auto/2951946" },
      { label: "CarExpert", url: "https://carexpert.com.au/car-reviews/2025-ford-everest-review" }
    ]
  },
  "mitsubishi|Xpander HEV": {
    fact: { en: "I have seven drive modes for different roads", th: "มีโหมดขับขี่ถึง 7 โหมด สำหรับทุกสภาพถนน" },
    good: [
      { en: "Seven flexible seats, with the hybrid battery under the front seats so rear space stays", th: "7 ที่นั่งปรับได้หลากหลาย แบตไฮบริดอยู่ใต้เบาะหน้า ไม่กินพื้นที่ด้านหลัง" },
      { en: "Built in Thailand (Sriracha), focused on saving fuel", th: "ผลิตในไทย (ศรีราชา) เน้นประหยัดน้ำมัน" }
    ],
    watch: [
      { en: "Reviewers find the dashboard design dated and the feature list fairly basic", th: "นักรีวิวมองว่าดีไซน์คอนโซลเริ่มเก่า และออปชันค่อนข้างพื้นฐาน" }
    ],
    sources: [
      { label: "Thairath (EN)", url: "https://en.thairath.co.th/news/auto/2925305" },
      { label: "Zigwheels TH", url: "https://www.zigwheels.co.th/new-cars/mitsubishi/xpander-hev" },
      { label: "PCAuto TH", url: "https://www.pcauto.com/th/review/mitsubishi-xpander-hev-2025-review" }
    ]
  },
  "mitsubishi|Triton": {
    fact: { en: "Made in Thailand and sold around the world", th: "ผลิตในไทยและส่งขายทั่วโลก" },
    good: [
      { en: "Strong 2.4 bi-turbo diesel and good off-road ability", th: "ดีเซล 2.4 ไบเทอร์โบแรง ลุยออฟโรดได้ดี" },
      { en: "Comfortable ride and a clean, modern cabin", th: "นั่งสบาย ห้องโดยสารเรียบร้อยทันสมัย" }
    ],
    watch: [
      { en: "Some reviewers find the driver-alert and auto-braking systems over-eager", th: "นักรีวิวบางรายมองว่าระบบเตือนผู้ขับและเบรกอัตโนมัติไวเกินไป" }
    ],
    sources: [
      { label: "Bangkok Post", url: "https://www.bangkokpost.com/business/motoring/2632913/" },
      { label: "CarExpert", url: "https://www.carexpert.com.au/car-reviews/2025-mitsubishi-triton-review" },
      { label: "Carscoops", url: "https://carscoops.com/?p=3141360" }
    ]
  },
  "mitsubishi|Pajero Sport": {
    fact: { en: "Built in Thailand and exported as far as Australia", th: "ผลิตในไทยและส่งออกไกลถึงออสเตรเลีย" },
    good: [
      { en: "Very capable off-road with its Super Select 4WD system", th: "ระบบขับเคลื่อน Super Select ลุยออฟโรดเก่งมาก" },
      { en: "Good value for a 7-seat SUV, built in Thailand", th: "SUV 7 ที่นั่งที่คุ้มค่า ผลิตในไทย" }
    ],
    watch: [
      { en: "Tech and interior feel older than newer rivals; third row is tight", th: "เทคโนโลยีและภายในดูเก่ากว่าคู่แข่งรุ่นใหม่ แถว 3 ค่อนข้างแคบ" }
    ],
    sources: [
      { label: "PCAuto TH", url: "https://www.pcauto.com/th/review/mitsubishi-pajero-sport-2025-review" },
      { label: "CarExpert", url: "https://www.carexpert.com.au/car-reviews/2025-mitsubishi-pajero-sport-review" }
    ]
  },
  "nissan|Kicks e-POWER": {
    fact: { en: "My petrol engine never turns the wheels: it only makes electricity", th: "เครื่องยนต์ไม่ได้ขับล้อ ทำหน้าที่ปั่นไฟอย่างเดียว" },
    good: [
      { en: "Drives like an EV but never needs charging (the engine only makes electricity)", th: "ขับเหมือนรถไฟฟ้า แต่ไม่ต้องชาร์จ (เครื่องยนต์ทำหน้าที่ปั่นไฟ)" },
      { en: "Thai testers praise how quiet and fun it is in town", th: "นักทดสอบไทยชมว่าเงียบและขับสนุกในเมือง" }
    ],
    watch: [
      { en: "Rear legroom is limited and some features are missing (e.g. power tailgate)", th: "ที่วางขาด้านหลังจำกัด และขาดบางออปชัน เช่น ประตูท้ายไฟฟ้า" }
    ],
    sources: [
      { label: "Thairath", url: "https://www.thairath.co.th/news/auto/testdrive/2800460" },
      { label: "Automotive World", url: "https://www.automotiveworld.com/news/impressive-first-test-drive-for-all-new-nissan-kicks-e-power-in-thailand/" },
      { label: "Zigwheels TH", url: "https://www.zigwheels.co.th/new-cars/nissan/kicks-e-power" }
    ]
  },
  "gwm|HAVAL H6": {
    fact: { en: "I'm built in Thailand at GWM's own factory", th: "ผลิตในไทยที่โรงงานของ GWM เอง" },
    good: [
      { en: "Quiet, efficient hybrid with a roomy back seat and boot", th: "ไฮบริดเงียบ ประหยัด เบาะหลังและที่เก็บของกว้าง" },
      { en: "Lots of equipment for the price; built at GWM's Thai plant", th: "ออปชันเยอะเมื่อเทียบราคา ผลิตที่โรงงาน GWM ในไทย" }
    ],
    watch: [
      { en: "Front-wheel drive only; can spin its wheels when you accelerate hard", th: "ขับเคลื่อนล้อหน้าเท่านั้น ออกตัวแรงๆ ล้ออาจหมุนฟรี" }
    ],
    sources: [
      { label: "CarExpert", url: "https://www.carexpert.com.au/car-reviews/2025-gwm-haval-h6-review" },
      { label: "Carscoops", url: "https://www.carscoops.com/2025/10/great-walls-2025-h6-is-better-but-needs-some-polish-review/" },
      { label: "Headlight Magazine", url: "https://www.headlightmag.com/first-impression-review-haval-h6-hev-2021/" }
    ]
  },
  "mg|MG4": {
    fact: { en: "The MG4s sold here are made in Thailand", th: "MG4 ที่ขายในไทยผลิตในประเทศไทย" },
    good: [
      { en: "Sporty handling and good value; the Thai cars are made in Thailand", th: "ขับสนุก คุ้มค่า รถที่ขายในไทยผลิตในประเทศ" },
      { en: "Owners like the range and running costs", th: "เจ้าของชอบระยะวิ่งและค่าใช้จ่ายที่ต่ำ" }
    ],
    watch: [
      { en: "Expect roughly 50 km less than the claimed range in real use; early software had small bugs", th: "ระยะวิ่งจริงน้อยกว่าที่เคลมราว 50 กม. ซอฟต์แวร์รุ่นแรกมีบั๊กเล็กน้อย" }
    ],
    sources: [
      { label: "Bangkok Post", url: "https://www.bangkokpost.com/business/motoring/2655927" },
      { label: "CarExpert · 10,000 km", url: "https://www.carexpert.com.au/car-reviews/2024-mg-4-review-10000km-with-an-affordable-ev" },
      { label: "What Car?", url: "https://www.whatcar.com/mg-motor-uk/mg4/hatchback/review/n24916" }
    ]
  },
  "changan|DEEPAL S05": {
    fact: { en: "In Thailand I come with a home charger and first-class insurance", th: "ในไทยแถมที่ชาร์จบ้านและประกันชั้น 1" },
    good: [
      { en: "Well equipped for the price; comes with insurance and a home charger in Thailand", th: "ออปชันครบเมื่อเทียบราคา ในไทยแถมประกันชั้น 1 และที่ชาร์จบ้าน" },
      { en: "Comfortable, roomy cabin with good build quality", th: "ห้องโดยสารกว้าง นั่งสบาย งานประกอบดี" }
    ],
    watch: [
      { en: "Some screen menus are fiddly; a few driver aids are limited in Thailand", th: "เมนูบนจอใช้ยากบางจุด ระบบช่วยขับบางอย่างจำกัดในไทย" }
    ],
    sources: [
      { label: "Sanook Auto", url: "https://www.sanook.com/auto/96292/" },
      { label: "Thairath (EN)", url: "https://en.thairath.co.th/news/auto/2933279" },
      { label: "Which?", url: "https://www.which.co.uk/news/article/changan-deepal-s05-what-surprised-delighted-and-disappointed-me-ah7RK6O7tUAy" }
    ]
  },
  "changan|DEEPAL S05 REEV": {
    fact: { en: "I can go over 1,000 km before you need to stop", th: "วิ่งได้กว่า 1,000 กม. ก่อนต้องแวะเติม" },
    good: [
      { en: "Up to about 170 km on electricity alone, over 1,000 km in total with the petrol range extender", th: "วิ่งไฟฟ้าล้วนได้ราว 170 กม. รวมเครื่องขยายระยะวิ่งได้กว่า 1,000 กม." },
      { en: "A good step for people not ready for a full EV", th: "ทางเลือกที่ดีสำหรับคนที่ยังไม่พร้อมใช้รถไฟฟ้า 100%" }
    ],
    watch: [
      { en: "Charge it often to get the savings; some menus are fiddly", th: "ต้องชาร์จบ่อยจึงจะประหยัดจริง เมนูบางส่วนใช้ยาก" }
    ],
    sources: [
      { label: "Motorist", url: "https://www.motorist.co.th/en/article/6278/reviewing-the-deepal-s05-reev-max-a-stylish-crossover-unlocking-a-total-driving-range-of-over-1-000-km" },
      { label: "Sanook Auto", url: "https://www.sanook.com/auto/97399/" }
    ]
  },
  "geely|EX5": {
    fact: { en: "Lotus engineers helped tune how I drive", th: "วิศวกร Lotus ช่วยจูนการขับขี่" },
    good: [
      { en: "Great value with a high-quality, roomy interior", th: "คุ้มค่ามาก ภายในกว้าง วัสดุดี" },
      { en: "Smooth, comfortable ride and sleek looks", th: "นั่งนุ่มสบาย ดีไซน์โฉบเฉี่ยว" }
    ],
    watch: [
      { en: "Not very exciting to drive; fast charging is slower than some rivals", th: "ไม่ได้เน้นความสนุกในการขับ ชาร์จเร็วช้ากว่าคู่แข่งบางรุ่น" }
    ],
    sources: [
      { label: "PCAuto TH", url: "https://www.pcauto.com/th/review/geely-ex5-2025-review" },
      { label: "CarExpert", url: "https://www.carexpert.com.au/car-reviews/2025-geely-ex5-review" },
      { label: "Parkers", url: "https://www.parkers.co.uk/geely/ex5/review/" },
      { label: "The Independent via AOL", url: "https://www.aol.com/news/geely-ex5-review-sensational-value-124424550.html" }
    ]
  },
  "chery|V23": {
    fact: { en: "1,337 people registered a V23 in January 2026 alone", th: "เดือนมกราคม 2026 เดือนเดียว มีคนจดทะเบียน V23 ถึง 1,337 คัน" },
    good: [
      { en: "Retro boxy look that's selling fast in Thailand", th: "ดีไซน์ทรงกล่องเรโทร ยอดขายแรงในไทย" },
      { en: "Big 15.4-inch screen and clever storage in the tailgate", th: "จอใหญ่ 15.4 นิ้ว และช่องเก็บของที่ประตูท้าย" }
    ],
    watch: [
      { en: "4 seats only, small boot, and best for city driving (range)", th: "นั่งได้ 4 คน ท้ายเล็ก และเหมาะกับการใช้ในเมือง (ระยะวิ่ง)" }
    ],
    sources: [
      { label: "Thansettakij", url: "https://www.thansettakij.com/motor/ev/642944" },
      { label: "One2Car", url: "https://www.one2car.com/ข่าว/chery-v23-launch-and-test-145316/145316" },
      { label: "Carz", url: "https://www.carz.com.my/2025/10/chery-v23-ev-debuts-in-thailand-icaur-v23-rebadge-malaysia-next?amp=1" },
      { label: "Thairath (EN)", url: "https://en.thairath.co.th/news/auto/2913239" }
    ]
  }
};
