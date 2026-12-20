import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import handler from "../api/stay.js";
import { day } from "../model.js";
test("owner session, privacy, conflicts and logout", async (t) => {
  const s = createServer(handler);
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  t.after(() => s.close());
  const key = crypto.randomUUID(),
    password = crypto.randomUUID();
  let cookie = "";
  async function call(action, p = {}, session = cookie) {
    const r = await fetch("http://127.0.0.1:" + s.address().port, {
      method: "POST",
      headers: {
        "X-Stayfill": "1",
        "content-type": "application/json",
        cookie: session,
      },
      body: JSON.stringify({ key, action, ...p }),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    return r.json();
  }
  assert((await call("register", { password, name: "Test", city: "City" })).d);
  assert((await call("get", {}, "")).error);
  assert((await call("room", { room: "A", rent: 100, count: 2, rev: 0 })).d);
  assert((await call("occupy", { bed: "A-A", person: "Private", rev: 1 })).d);
  assert(
    (
      await call(
        "enquire",
        {
          name: "Tester",
          consent: true,
          move: day(2),
          budget: 100,
          phone: "9000000000",
        },
        "",
      )
    ).ok,
  );
  assert((await call("release", { bed: "A-A", rev: 2 })).error);
  const publicView = await call("public", {}, "");
  assert(!publicView.leads && !JSON.stringify(publicView).includes("Private"));
  assert.equal(publicView.beds.length, 1);
  const old = cookie;
  await call("logout");
  assert((await call("get", {}, old)).error);
  assert((await call("login", { password })).d);
});
