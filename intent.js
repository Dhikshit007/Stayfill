// Small nearest-neighbour text classifier. Training phrases stay in the client.
const examples = {
  visit: [
    "visit tour walkthrough viewing appointment",
    "can I visit today tomorrow",
    "see the rooms schedule a visit",
    "when can I come and book a slot",
    "view property this weekend",
  ],
  amenities: [
    "facilities amenities services",
    "food meals dinner breakfast lunch mess included",
    "is there ac wifi internet laundry parking",
    "is it furnished air conditioning",
    "what is included with rent",
  ],
  location: [
    "where is the hostel located",
    "location area address",
    "how far from college campus distance",
    "directions map nearby near",
  ],
  rent: [
    "rent",
    "room rent",
    "bed availability",
    "monthly price fees cost rent amount charges",
    "beds rooms vacancy vacant available now availability",
    "budget under rupees sharing double triple single",
    "how much per month",
  ],
};
const terms = (text) =>
  text
    .toLowerCase()
    .replace(/wi-fi/g, "wifi")
    .match(/[a-z]{2,}/g)
    ?.filter(
      (t) =>
        ![
          "is",
          "the",
          "from",
          "it",
          "there",
          "this",
          "and",
          "to",
          "can",
          "what",
          "with",
          "are",
          "how",
        ].includes(t),
    ) || [];
const docs = Object.entries(examples).flatMap(([label, rows]) =>
  rows.map((text) => ({ label, words: new Set(terms(text)) })),
);
const df = new Map();
for (const d of docs) for (const w of d.words) df.set(w, (df.get(w) || 0) + 1);
const weight = (w) => Math.log((docs.length + 1) / (1 + df.get(w))) + 1;
export function classify(text) {
  const query = new Set(terms(text).filter((t) => df.has(t)));
  let best = 0,
    topic = "rent";
  for (const { label, words } of docs) {
    let dot = 0,
      len = 0;
    for (const w of words) {
      const sq = weight(w) ** 2;
      if (query.has(w)) dot += sq;
      len += sq;
    }
    const score = dot / Math.sqrt(len);
    if (score > best) {
      topic = label;
      best = score;
    }
  }
  return topic;
}
