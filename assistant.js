import { fits, money } from "./model.js";
import { classify } from "./intent.js";
export function answer(d, q, budget = 1000000, move = "") {
  const topic = classify(q);
  const amount = q
    .toLowerCase()
    .replaceAll(",", "")
    .match(
      /(?:under|below|budget|₹|rs\.?|upto|up to)\s*(\d{1,6}(?:\.\d+)?)(k)?\b/,
    );
  const limit = amount
    ? Math.min(budget, Number(amount[1]) * (amount[2] ? 1000 : 1))
    : budget;
  const beds = d.beds
    .filter((b) => fits(b, { budget: limit, move }))
    .sort((a, b) => a.rent - b.rent);
  let text = beds.length
    ? "We have " +
      beds.length +
      " matching bed" +
      (beds.length === 1 ? "" : "s") +
      " from " +
      money(beds[0].rent) +
      "/month" +
      (beds[0].person ? " after checkout on " + beds[0].out : "") +
      "."
    : "There are no matching beds right now. Ask to join our waitlist.";
  {
    if (topic === "location")
      text = "Find us in " + d.city + ". Ask the owner for directions.";
    if (topic === "amenities")
      text = d.info || "Please check facilities with the owner.";
    if (topic === "visit")
      text =
        "Please share a preferred day and time. The owner will confirm your visit.";
  }
  return text;
}
