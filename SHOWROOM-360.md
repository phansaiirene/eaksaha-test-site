# 360° Showroom: how to take the photos
# โชว์รูม 360°: วิธีถ่ายภาพ

The page **view360.html** lets customers spin a car from outside and look around inside it,
like a condo virtual tour. The Ford Ranger has **demo pictures** for now. Follow this guide to
replace them with real photos of the car in the showroom.

หน้า view360.html ให้ลูกค้าหมุนดูรถรอบคันและมองรอบๆ ภายในรถ เหมือนชมห้องตัวอย่างคอนโด
ตอนนี้ Ford Ranger ใช้ภาพตัวอย่าง ทำตามคู่มือนี้เพื่อเปลี่ยนเป็นภาพจริง

---

## What you need · อุปกรณ์
- **Inside:** a 360° camera, e.g. Insta360 X4 or Ricoh Theta (about ฿15,000–20,000), plus a small tripod or selfie stick.
- **Outside:** any good phone or camera on a tripod, and tape to mark the floor.
- A clean car, a tidy showroom background, and even lighting (no strong sun patches).

## 1. Outside: the spin (36 photos) · ภายนอก: ถ่าย 36 ภาพรอบคัน
1. Park the car in the middle of a clear space, wheels straight.
2. Mark a circle on the floor around the car (about 2.5 times the car's length across). Put a tape mark every 10°: 36 marks.
3. Set the camera on the tripod at about headlight height. Use the **same height, zoom and distance** for every photo.
4. Start **in front of the car** (photo 1 = the front). Then move one mark at a time **towards the car's right side** (the driver's side in Thailand; clockwise when seen from above) and take photo 2, and so on all the way round. Photo 10 is the right side, photo 19 the back, photo 28 the left side.
   The demo pictures show where to stand for each photo.
5. Landscape, the same size every time, e.g. 1600 × 933 px. Save as JPG or WEBP.
6. Name them `01.jpg` … `36.jpg` and put them in `images/360/ford/ranger/spin/`.

> Tip: a motorised turntable (rotating floor plate) makes this much faster, and the background stays the same.

## 2. Inside: 360° photos · ภายใน: ภาพ 360°
1. Front seats: put the 360 camera **between the two front seats at head height**, lens facing the windscreen.
2. Back seats: the middle of the back seat, at head height.
3. Doors closed, screen switched on (a nice home screen), seats clean, nothing on the dashboard.
4. Export from the camera app as a flat **2:1 "equirectangular" JPG** (e.g. 5760 × 2880). Keep each file under about 3 MB.
5. Save as `inside-front.jpg` and `inside-back.jpg` in `images/360/ford/ranger/`.

## 3. Turn it on · เปิดใช้งาน
Open **showroom-360.js**:
- change `demo: true` to `demo: false` (the "demo images" note disappears);
- if you used `.jpg` for the spin, change `ext: ".webp"` to `ext: ".jpg"`;
- move the info points (`spots`) so they sit on the real screen, steering wheel and so on.
  `yaw` = left/right in degrees (0 = straight ahead, 90 = right, -90 = left),
  `pitch` = up/down (negative = down).
  To find the numbers: open the page, look at the thing, and ask Claude to read them for you.

## 4. Add more cars · เพิ่มรุ่นอื่น
Copy the `"ford|Ranger"` block in **showroom-360.js**, change the key to the new model
(for example `"ford|Everest"`), and point it at the new folder. The **360° view** button then appears
on that model's card on the brand page automatically.

---

**Later, if you want a true 3D model** (rotate freely, zoom, and "place it in my driveway" on phones):
ask Ford Thailand marketing whether they can share official 3D files with authorised dealers,
or buy a licensed model from a 3D marketplace (check the licence allows use on a commercial website).
The page can show a `.glb` 3D file next to the photos.
