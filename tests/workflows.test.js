import test from "node:test";
import assert from "node:assert/strict";
import { update, day, blank, vacant } from "../model.js";
import { bill } from "../billing.js";
import { answer } from "../assistant.js";
const room = update(blank("Test PG", "Test city"), {
  action: "room",
  count: 1,
  rent: 8000,
  room: "101",
});
const enquiry = {
  action: "lead",
  name: "Student",
  move: day(4),
  phone: "9000000000",
  budget: 9000,
};
const d = update(room, enquiry);
test("duplicate enquiries rejected", () =>
  assert.throws(() => update(d, enquiry)));
test("cannot double-book, notice keeps bed locked, checkout releases", () => {
  const both = update(d, { ...enquiry, phone: "9000000001" });
  const booking = { action: "book", id: d.leads[0].id, bed: "101-A" };
  const taken = update(both, booking);
  const notice = update(taken, { ...booking, action: "notice", out: day(1) });
  assert.equal(vacant(notice).length, 0);
  assert.throws(() => update(notice, { ...booking, id: both.leads[0].id }));
  assert.equal(
    vacant(update(notice, { ...booking, action: "release" })).length,
    1,
  );
});
test("failed visit leaves state intact", () => {
  assert.throws(() =>
    update(d, {
      action: "stage",
      id: d.leads[0].id,
      stage: "Visit",
      visit: "2020-01-01T10:00",
    }),
  );
  assert.equal(d.leads[0].stage, "New");
});
test("property questions respect price limits", () => {
  assert.match(answer(d, "price under 7500"), /no matching/);
  assert.match(answer(d, "where"), /Test city/);
});
test("Razorpay verification checks amount, link ownership and replay", async (t) => {
  process.env.RAZORPAY_KEY_ID = "fake";
  process.env.RAZORPAY_KEY_SECRET = "fake";
  const w = { pending: { id: "plink_123" } };
  let response = {
    id: "other",
    amount: 99900,
    currency: "INR",
    status: "paid",
    amount_paid: 99900,
  };
  t.mock.method(global, "fetch", async () => Response.json(response));
  const save = async () => {};
  await assert.rejects(bill(w, "verify", save));
  response.id = "plink_123";
  response.amount = 1;
  await assert.rejects(bill(w, "verify", save));
  assert(!w.until);
  response.amount = 99900;
  await bill(w, "verify", save);
  assert(w.until > Date.now());
  await assert.rejects(bill(w, "verify", save));
});
import { authentic } from "../api/whatsapp.js";
import { createHmac } from "node:crypto";
test("WhatsApp verifies exact incoming body", () => {
  const sig =
    "sha256=" + createHmac("sha256", "sample").update("original").digest("hex");
  assert(authentic("original", sig, "sample"));
  assert(!authentic("modified", sig, "sample"));
  assert(!authentic("original", "", "sample"));
});
test("rent drafts show inventory and prices while facilities stay separate", () => {
  assert.match(answer(d, "rent"), /8,000/);
  assert.match(answer(d, "What is included with rent?"), /facilities/);
  assert.match(answer(d, "monthly room rent"), /8,000/);
});
