import { chromium } from "playwright-core";
import { createServer } from "vite";
import assert from "node:assert/strict";
const server = await createServer({ server: { port: 5193 } });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1360, height: 960 } });
  p.on("pageerror", (e) => console.log(e.message));
  p.setDefaultTimeout(4000);
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const fill = (name, v) => p.locator('input[name="' + name + '"]').fill(v);
  const base = "http://127.0.0.1:5193/";
  await p.goto(base);
  await p.waitForSelector("h1");
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "/tmp/stay.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.screenshot({ path: "/tmp/mob.png" });
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await p.setViewportSize({ width: 1360, height: 960 });
  await click("Start free");
  let k = "test-" + Date.now();
  for (let [name, value] of Object.entries({
    name: "House",
    city: "Chennai",
    key: k,
    password: "testpassphrase",
  }))
    await fill(name, value);
  await click("Create account");
  await p.getByText("Add your first room").waitFor();
  await click("Add room");
  for (let [name, value] of Object.entries({
    room: "102",
    count: "2",
    rent: "8800",
  }))
    await fill(name, value);
  await click("Save");
  await p.getByText("102-A").waitFor();
  await p.goto(base + "?pg=" + k);
  for (let [name, value] of Object.entries({
    name: "Test student",
    phone: "9000000000",
    budget: "9000",
    move: "2030-01-01",
  }))
    await fill(name, value);
  await p.locator("[name=consent]").check();
  await click("Send enquiry");
  await p.getByText("Enquiry received").waitFor();
  await p.goto(base);
  await p.getByText("Test student").click();
  await click("Confirm booking");
  await p.getByText("50%").waitFor();
  await click("Sign out");
  await p.getByText("Demo mode").waitFor();
  console.log("Smoke passed");
} finally {
  await browser.close();
  await server.close();
}
