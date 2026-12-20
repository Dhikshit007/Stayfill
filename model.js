export const day = (n = 0) =>
  new Date(Date.now() + 19800000 + n * 86400000).toISOString().slice(0, 10);
export const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const stages = ["New", "Contacted", "Visit", "Waitlist", "Closed"];
export const active = (l) => stages.slice(0, 4).includes(l.stage);
export const state = (b) =>
  b.out ? "Notice" : b.person ? "Occupied" : "Vacant";
export const vacant = (d) => d.beds.filter((b) => !b.person);
export const fits = (b, l) =>
  (!b.person || (b.out && b.out <= l.move)) && b.rent <= l.budget;
export function check(x, msg = "Check the details and try again.") {
  if (!x) throw new Error(msg);
}
function field(x, n = 80, min = 1) {
  check(
    typeof x === "string" && x.trim().length >= min && x.trim().length <= n,
  );
  return x.trim();
}
function num(x, max = 1000000) {
  check(
    +x > 0 && Number.isInteger(+x) && +x <= max,
    "Enter a valid amount or count.",
  );
  return +x;
}
function date(x) {
  check(
    typeof x === "string" &&
      /^\d{4}-\d\d-\d\d$/.test(x) &&
      Number.isFinite(Date.parse(x)) &&
      new Date(x).toISOString().startsWith(x),
    "Choose a valid date.",
  );
  return x;
}
export const blank = (name, city) => ({
  name: field(name),
  city: field(city),
  info: "",
  beds: [],
  leads: [],
  rev: 0,
});
export function update(input, p) {
  const d = structuredClone(input),
    l = d.leads.find((x) => x.id === p.id),
    b = d.beds.find((x) => x.id === p.bed);
  switch (p.action) {
    case "profile":
      Object.assign(d, {
        name: field(p.name),
        city: field(p.city),
        info: field(p.info, 500, 0),
      });
      break;
    case "room": {
      const room = field(p.room, 20);
      check(
        !d.beds.some((x) => x.room.toLowerCase() === room.toLowerCase()),
        "Room already exists.",
      );
      const count = num(p.count, 12);
      check(d.beds.length + count <= 500, "500 beds maximum.");
      for (let i = 0; i < count; i++)
        d.beds.push({
          room,
          id: room + "-" + String.fromCharCode(65 + i),
          rent: num(p.rent),
          count,
          person: "",
        });
      break;
    }
    case "lead": {
      check(
        d.leads.length < 1500,
        "Enquiry capacity reached. Please contact the property.",
      );
      check(
        typeof p.phone === "string" && /^[6-9]\d{9}$/.test(p.phone),
        "Enter a 10-digit Indian mobile number.",
      );
      check(date(p.move) >= day(), "Move-in cannot be in the past.");
      check(
        !d.leads.some((x) => active(x) && x.phone === p.phone),
        "An enquiry is already open for this number.",
      );
      d.leads.unshift({
        id: crypto.randomUUID(),
        name: field(p.name, 50),
        phone: p.phone,
        budget: num(p.budget),
        move: p.move,
        stage: "New",
        created: day(),
        due: day(),
        note: field(p.note || "", 250, 0),
        consent: p.consent === true,
      });
      break;
    }
    case "stage":
      check(l && stages.includes(p.stage) && stages.includes(l.stage));
      if (p.stage === "Visit")
        check(
          typeof p.visit === "string" &&
            /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(p.visit) &&
            Date.parse(p.visit + ":00+05:30") > Date.now(),
          "Choose a future visit time in IST.",
        );
      Object.assign(l, {
        stage: p.stage,
        visit: p.stage === "Visit" ? p.visit : "",
        due: p.stage === "Visit" ? p.visit.slice(0, 10) : date(p.due),
        note: field(p.note || "", 250, 0),
      });
      break;
    case "book":
      check(
        b && !b.person && l && active(l),
        "This bed or enquiry is no longer available.",
      );
      b.person = l.name;
      b.lead = l.id;
      l.stage = "Booked";
      l.bed = b.id;
      break;
    case "occupy":
      check(b && !b.person);
      b.person = field(p.person);
      break;
    case "notice":
      check(b?.person);
      if (p.out) check(date(p.out) >= day(), "Choose today or later.");
      b.out = p.out || "";
      break;
    case "release": {
      check(b?.person);
      const old = d.leads.find((x) => x.id === b.lead);
      if (old) old.stage = "Moved out";
      Object.assign(b, { person: "", out: "", lead: "" });
      break;
    }
    case "remove":
      check(b && !b.person);
      d.beds = d.beds.filter((x) => x.id !== b.id);
      break;
    case "forget":
      check(l && l.stage !== "Booked");
      d.leads = d.leads.filter((x) => x.id !== l.id);
      break;
    default:
      throw Error("Unknown action.");
  }
  d.rev++;
  return d;
}
export function sample() {
  const d = blank("Palm House PG", "Kattankulathur, Chennai");
  d.info =
    "Furnished rooms with Wi-Fi, meals, laundry and two-wheeler parking. A short walk from campus.";
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 3; j++) {
      const n = i * 3 + j,
        room = String((i < 4 ? 100 : 200) + (i % 4) + 1);
      d.beds.push({
        id: room + "-" + "ABC"[j],
        room,
        count: 3,
        rent: i < 4 ? 8500 : 9500,
        person: [2, 10, 16, 22].includes(n) ? "" : "Resident " + (n + 1),
        out: [7, 18].includes(n) ? day(n) : "",
      });
    }
  d.leads = [
    "Ananya Rao",
    "Karthik S",
    "Meera Nair",
    "Vikram Shah",
    "Isha Patel",
    "Arjun Reddy",
  ].map((name, i) => ({
    name,
    id: String(i),
    phone: "Demo contact",
    budget: [9000, 10000, 8500, 12000, 8000, 9500][i],
    stage: ["New", "Visit", "Contacted", "New", "Waitlist", "Visit"][i],
    created: day(-i),
    move: day(i + 4),
    due: day(i % 2),
    visit: i % 4 === 1 ? day(1) + "T1" + i + ":30" : "",
    note: i === 0 ? "Is a triple-sharing room available with meals?" : "",
  }));
  return d;
}
