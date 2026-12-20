import { check } from "./model.js";
export const enabled = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export async function bill(w, action, save) {
  check(enabled(), "Checkout is unavailable during the pilot.");
  const secret = Buffer.from(
    process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET,
  ).toString("base64");
  const create = action === "pay" && !w.pending;
  const id = w.pending?.id;
  check(create || id, "No pending payment.");
  const r = await fetch(
    "https://api.razorpay.com/v1/payment_links" +
      (create ? "" : "/" + encodeURIComponent(id)),
    {
      method: create ? "POST" : "GET",
      headers: {
        Authorization: "Basic " + secret,
        "Content-Type": "application/json",
      },
      body: create
        ? JSON.stringify({
            amount: 99900,
            currency: "INR",
            accept_partial: false,
            description: "StayFill Pro • 30 days",
            reference_id: crypto.randomUUID(),
            notify: { sms: false, email: false },
          })
        : undefined,
      signal: AbortSignal.timeout(10000),
    },
  );
  check(r.ok, "Payment provider unavailable. Please retry.");
  const data = await r.json();
  check(
    data.amount === 99900 &&
      data.currency === "INR" &&
      (create || data.id === id),
    "Payment details did not match.",
  );
  if (data.status === "paid" && data.amount_paid === 99900) {
    w.until = Math.max(Date.now(), w.until || 0) + 30 * 86400000;
    w.receipt = data.id;
    delete w.pending;
  } else if (["cancelled", "expired"].includes(data.status)) delete w.pending;
  else {
    check(/^https:\/\//.test(data.short_url));
    w.pending = { id: data.id, url: data.short_url };
  }
  await save(w);
  return { url: w.pending?.url, until: w.until, receipt: w.receipt };
}
