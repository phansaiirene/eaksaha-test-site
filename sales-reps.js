// =====================================================================
// SALES REPRESENTATIVES (shown at the end of the Car Match quiz, quiz.html)
// After the quiz, customers pick a showroom and see the sales reps there,
// with buttons to call or LINE them.
//
// One line = one sales rep. Copy the example line, remove the // at the
// start, and fill it in:
//   name     : name shown to customers, e.g. "คุณเอ (Ae)"
//   brand    : brand key, same as in brands-data.js (ford, mg, gwm, changan …)
//   showroom : branch name exactly as in showrooms-data.js, e.g. "โคราช (จอหอ)"
//              ("" = this rep covers every branch of the brand)
//   phone    : mobile number, e.g. "081-234-5678"
//   line     : LINE link (https://lin.ee/…) or LINE ID ("" if none)
//   photo    : picture path, e.g. "images/reps/ae.jpg" ("" = shows initials)
//
// While this list is empty, customers see the showroom's phone number and
// LINE instead, plus a "have a sales rep call me" form (sent to the CRM).
// =====================================================================

const salesReps = [
  // { name: "คุณเอ (Ae)", brand: "ford", showroom: "โคราช (จอหอ)", phone: "081-234-5678", line: "https://lin.ee/xxxxxxx", photo: "" },
];
