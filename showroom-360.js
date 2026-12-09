// =====================================================================
// 360° SHOWROOM (view360.html) – which cars have 360° photos
// Customers spin the car from outside and look around inside, like a
// condo virtual tour. See SHOWROOM-360.md for how to take the photos.
//
// Key = "brand key|Model name" exactly as in brands-data.js.
//   demo     : true while the pictures are only the labelled demo images.
//              Change to false when you put in the real photos.
//   spin     : outside photos taken all the way round the car
//              folder = where they are, count = how many (36 = one every 10°),
//              ext = file type, so photo 1 is folder + "01" + ext
//   inside   : one 360° photo per spot inside the car
//              name    = button label
//              image   = the 360° photo (2:1 "equirectangular" from a 360 camera)
//              yaw     = which way to face first (0 = straight ahead)
//              spots   = info points: pitch (up/down, degrees), yaw (left/right),
//                        text = what the customer sees when they tap it
// A model card on the brand page shows a "360° view" button only when the
// model is listed here.
// =====================================================================

const showroom360 = {
  "ford|Ranger": {
    demo: true,
    spin: { folder: "images/360/ford/ranger/spin/", count: 36, ext: ".webp" },
    inside: [
      {
        name: { en: "Front seats", th: "เบาะหน้า" },
        image: "images/360/ford/ranger/inside-front.jpg",
        yaw: 0,
        spots: [
          { pitch: -8, yaw: 0, text: { en: "Big portrait touchscreen (10–12 inch) with SYNC 4A", th: "จอสัมผัสแนวตั้งขนาดใหญ่ 10–12 นิ้ว พร้อม SYNC 4A" } },
          { pitch: -20, yaw: 30, text: { en: "Steering wheel controls and digital driver display", th: "ปุ่มควบคุมบนพวงมาลัย และหน้าจอแสดงผลดิจิทัล" } },
          { pitch: -30, yaw: 0, text: { en: "Wireless phone charger (selected versions)", th: "แท่นชาร์จโทรศัพท์ไร้สาย (บางรุ่นย่อย)" } },
          { pitch: -4, yaw: -22, text: { en: "360° camera view on the screen helps you park and drive off-road", th: "กล้องรอบคัน 360° ช่วยจอดและลุยออฟโรด" } }
        ]
      },
      {
        name: { en: "Back seats", th: "เบาะหลัง" },
        image: "images/360/ford/ranger/inside-back.jpg",
        yaw: 0,
        spots: [
          { pitch: -25, yaw: 0, text: { en: "Rear air vents for the back seats (selected versions)", th: "ช่องแอร์สำหรับผู้โดยสารด้านหลัง (บางรุ่นย่อย)" } },
          { pitch: -15, yaw: 180, text: { en: "Storage under the rear seat cushions", th: "ช่องเก็บของใต้เบาะนั่งด้านหลัง" } }
        ]
      }
    ]
  }
};
