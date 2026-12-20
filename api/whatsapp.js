import { createHmac, timingSafeEqual } from "node:crypto";
import { read } from "../storage.js";
import { answer } from "../assistant.js";
export const config = { api: { bodyParser: false } };
export function authentic(raw, signature, secret) {
  const expected = Buffer.from(
    "sha256=" + createHmac("sha256", secret).update(raw).digest("hex"),
  );
  const actual = Buffer.from(signature || "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export default async function webhook(req, res) {
  const {
    WA_APP_SECRET,
    WA_VERIFY_TOKEN,
    WA_ACCESS_TOKEN,
    WA_PROPERTIES,
    WA_GRAPH_VERSION,
    APP_ORIGIN,
  } = process.env;
  function finish(status, text = "") {
    res.statusCode = status;
    res.setHeader("Content-Type", "text/plain");
    res.end(text);
  }
  if (
    !WA_APP_SECRET ||
    !WA_VERIFY_TOKEN ||
    !WA_PROPERTIES ||
    !WA_ACCESS_TOKEN ||
    !WA_GRAPH_VERSION ||
    !APP_ORIGIN
  )
    return finish(503);
  const q = new URL(req.url, "https://localhost").searchParams;
  if (req.method === "GET")
    return q.get("hub.mode") === "subscribe" &&
      q.get("hub.verify_token") === WA_VERIFY_TOKEN
      ? finish(200, q.get("hub.challenge"))
      : finish(403);
  if (req.method !== "POST") return finish(405);
  try {
    let raw = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 256000) return finish(413);
    }
    if (!authentic(raw, req.headers["x-hub-signature-256"], WA_APP_SECRET))
      return finish(403);
    const mapping = JSON.parse(WA_PROPERTIES);
    for (const entry of JSON.parse(raw).entry || [])
      for (const { value } of entry.changes || []) {
        const number = value.metadata?.phone_number_id;
        const key = mapping[number];
        if (!/^\d+$/.test(number) || !key || !value.messages?.length) continue;
        const [workspace] = await read(key);
        if (!workspace) continue;
        for (const message of value.messages) {
          if (
            message.type !== "text" ||
            !/^\d{8,15}$/.test(message.from) ||
            Math.abs(Date.now() / 1000 - Number(message.timestamp)) > 3600
          )
            continue;
          const body =
            answer(workspace.d, message.text.body.slice(0, 500)) +
            "\nRequest a visit or join the waitlist: " +
            APP_ORIGIN +
            "/?pg=" +
            encodeURIComponent(key);
          const r = await fetch(
            "https://graph.facebook.com/" +
              WA_GRAPH_VERSION +
              "/" +
              number +
              "/messages",
            {
              method: "POST",
              headers: {
                Authorization: "Bearer " + WA_ACCESS_TOKEN,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: message.from,
                type: "text",
                text: { body },
              }),
              signal: AbortSignal.timeout(8000),
            },
          );
          if (!r.ok) return finish(502);
        }
      }
    return finish(200, "OK");
  } catch {
    return finish(500);
  }
}
