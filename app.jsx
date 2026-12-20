import React, { useState as use, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  BedDouble,
  Inbox,
  CalendarDays,
  Plus,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  RefreshCw,
  ChevronRight,
  X,
  LogOut,
  Building2,
  Sparkles,
  Link2,
  IndianRupee,
  Users,
  Menu,
  ExternalLink,
  Copy,
  MessageCircle,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import Skyline from "./skyline";
import {
  sample,
  update,
  day,
  active,
  state,
  money,
  stages,
  vacant,
  fits,
} from "./model";
import { answer } from "./assistant";
const pages = [
    "Overview",
    "Enquiries",
    "Rooms & beds",
    "Visits",
    "Property",
    "Billing",
  ],
  icons = [
    LayoutDashboard,
    Inbox,
    BedDouble,
    CalendarDays,
    Building2,
    IndianRupee,
  ];
const short = (s) =>
  s
    ? new Date(s.slice(0, 10) + "T12:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "—";
const route = new URLSearchParams(location.search).get("pg");
async function api(p) {
  const r = await fetch("/api/stay", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Stayfill": "1" },
    body: JSON.stringify(p),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Please retry.");
  return data;
}
function Brand() {
  return (
    <div className="brand">
      <span>
        <Building2 size={23} />
      </span>
      StayFill
    </div>
  );
}
function Field({ title, name, type = "text", value, optional, ...props }) {
  return (
    <label>
      {title}
      <input
        name={name}
        type={type}
        required={!optional}
        defaultValue={value}
        {...props}
      />
    </label>
  );
}
function Contact({ publicForm = false }) {
  return (
    <>
      <Field name="name" title="Full name" maxLength={50} />
      <Field
        name="phone"
        title="Mobile number (+91)"
        type="tel"
        pattern="[6-9][0-9]{9}"
        placeholder="10-digit number"
      />
      <div className="pair">
        <Field
          title="Budget (₹/month)"
          name="budget"
          type="number"
          min="1"
          max="1000000"
        />
        <Field title="Move-in date" name="move" type="date" min={day()} />
      </div>
      <Field
        name="note"
        title="Message or preferred visit time (optional)"
        maxLength={250}
        optional
      />
      <label className="tick">
        <input type="checkbox" name="consent" required={publicForm} />
        {publicForm
          ? "I agree to share these details with this property for follow-up by phone or WhatsApp."
          : "Permission to follow up on WhatsApp obtained"}
      </label>
    </>
  );
}
function Form({ on, children, submit = "Save", ...props }) {
  return (
    <form
      {...props}
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        on({ ...data, consent: data.consent === "on" });
      }}
    >
      {children}
      <button className="primary">
        {submit}
        <ArrowRight />
      </button>
    </form>
  );
}
function Badge({ s }) {
  return <span className={"badge " + s.split(" ")[0]}>{s}</span>;
}
function Listing() {
  const [d, set] = use(),
    [err, error] = use(""),
    [sent, done] = use(false),
    [reply, tell] = use(""),
    [busy, wait] = use(false);
  useEffect(() => {
    if (route === "demo") set(sample());
    else
      api({ key: route, action: "public" })
        .then(set)
        .catch((e) => error(e.message));
  }, []);
  return (
    <main className="listing">
      <a href="/">
        <Brand />
      </a>
      {d && (
        <>
          <div className="hero">
            <div>
              <small>PROPERTY LISTING {route === "demo" ? "· DEMO" : ""}</small>
              <h1>{d.name}</h1>
              <p>
                <MapPin />
                {d.city}
              </p>
            </div>
            <Skyline />
          </div>
          <div className="columns">
            <section>
              <h2>Available beds</h2>
              <p>{d.info}</p>
              {!vacant(d).length && (
                <p>No vacancies today. Send an enquiry to join the waitlist.</p>
              )}
              {Object.entries(
                Object.groupBy(
                  d.beds.filter((b) => !b.person || b.out),
                  (b) => b.count + " sharing · " + money(b.rent) + "/mo",
                ),
              ).map(([k, v]) => (
                <div className="line" key={k}>
                  <b>{k}</b>
                  <span>
                    {v.filter((b) => !b.person).length} open{" "}
                    {v.some((b) => b.out) &&
                      " · upcoming " + short(v.find((b) => b.out).out)}
                  </span>
                </div>
              ))}
              <h3>Quick answers</h3>
              <Form on={(p) => tell(answer(d, p.q))} submit="Ask">
                <Field
                  title="Ask about rent, facilities or visits"
                  name="q"
                  maxLength={160}
                  placeholder="Anything under ₹9,000?"
                />
              </Form>
              <p role="status">{reply}</p>
            </section>
            <section>
              {sent ? (
                <>
                  <h2>
                    {route === "demo" ? "Demo complete" : "Enquiry received"}
                  </h2>
                  <p>
                    {route === "demo"
                      ? "No details were sent."
                      : "The property owner can now follow up. A bed is only reserved after confirmation."}
                  </p>
                </>
              ) : (
                <>
                  <h2>Request a visit</h2>
                  <p>Leave your details for the owner. All times are IST.</p>
                  <Form
                    on={async (p) => {
                      if (busy) return;
                      wait(true);
                      error("");
                      try {
                        if (route !== "demo")
                          await api({ ...p, action: "enquire", key: route });
                        done(true);
                      } catch (e) {
                        error(e.message);
                      } finally {
                        wait(false);
                      }
                    }}
                    submit={busy ? "Sending…" : "Send enquiry"}
                  >
                    <Contact publicForm />
                  </Form>
                </>
              )}
            </section>
          </div>
        </>
      )}
      {err && <p role="alert">{err}</p>}
    </main>
  );
}
function App() {
  const [session, set] = use(() => ({ d: sample() })),
    [page, go] = use(0),
    [modal, open] = use(""),
    [pick, select] = use(""),
    [filter, show] = use("All"),
    [term, search] = use(""),
    [menu, toggle] = use(false),
    [msg, say] = use(""),
    [busy, wait] = use(false),
    [draft, write] = use(""),
    [stage, change] = use(""),
    [label, source] = use("");
  const { d, key } = session,
    demo = !key,
    free = vacant(d),
    notice = d.beds.filter((b) => b.out),
    taken = d.beds.length - free.length,
    pct = d.beds.length ? Math.round((100 * taken) / d.beds.length) : 0;
  const leads = d.leads.filter(active),
    visits = leads
      .filter((l) => l.stage === "Visit")
      .sort((a, b) => a.visit.localeCompare(b.visit)),
    due = leads.filter((l) => l.due <= day()),
    l = d.leads.find((x) => x.id === pick),
    b = d.beds.find((x) => x.id === pick),
    url = location.origin + "/?pg=" + (key || "demo");
  const nav = (i, f = "All") => {
    go(i);
    show(f);
    search("");
    toggle(false);
    open("");
    window.scrollTo(0, 0);
  };
  function modalFor(m, id = "") {
    select(id);
    open(m);
    say("");
    if (m === "Enquiry") {
      const x = d.leads.find((t) => t.id === id);
      change(x.stage);
      write("");
      source("");
    }
  }
  async function run(fn) {
    if (busy) return;
    wait(true);
    say("");
    try {
      await fn();
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  const sync = async (k) => {
    const x = await api({ key: k, action: "get" });
    set(x);
  };
  useEffect(() => {
    const k = localStorage.getItem("sf");
    if (k) run(() => sync(k));
  }, []);
  useEffect(() => {
    if (!key || modal || busy) return;
    const t = setInterval(() => {
      if (!document.hidden) sync(key).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [key, modal, busy]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => say(""), 5500);
    return () => clearTimeout(t);
  }, [msg]);
  const save = (action, p = {}) =>
    run(async () => {
      const q = { ...p, action, key, rev: d.rev };
      set(demo ? { d: update(d, q) } : await api(q));
      open("");
      say(demo ? "Updated sample workspace" : "Saved");
    });
  const auth = (p) =>
    run(async () => {
      if (p.key === "demo") throw Error("Choose another property ID.");
      const x = await api({
        ...p,
        action: modal === "Sign in" ? "login" : "register",
      });
      localStorage.setItem("sf", p.key);
      set(x);
      nav(x.d.beds.length ? 0 : 2);
    });
  const logout = () =>
    run(async () => {
      try {
        if (key) await api({ key, action: "logout" });
      } finally {
        localStorage.removeItem("sf");
        set({ d: sample() });
        nav(0);
      }
    });
  const copy = (s) =>
    run(async () => {
      await navigator.clipboard.writeText(s);
      say("Copied to clipboard");
    });
  const pay = (action) =>
    run(async () => {
      const x = await api({ action, key });
      await sync(key);
      if (action === "pay" && x.url) location.href = x.url;
      else say(x.url ? "Awaiting payment" : "Billing updated");
    });
  function row(x) {
    return (
      <button
        className="lead"
        key={x.id}
        onClick={() => modalFor("Enquiry", x.id)}
      >
        <span className="avatar">
          {x.name
            .split(" ")
            .slice(0, 2)
            .map((s) => s[0])
            .join("")}
        </span>
        <span className="who">
          {x.name}
          <small>{money(x.budget)} / mo</small>
        </span>
        <span className="when">
          {page === 3
            ? short(x.visit) + " · " + x.visit.slice(11)
            : short(x.move)}
        </span>
        <Badge s={x.stage} />
        <ChevronRight />
      </button>
    );
  }
  const add = () => modalFor(page === 2 ? "Add room" : "Add enquiry");
  const list = d.leads.filter(
    (x) =>
      (filter === "All" ||
        filter === x.stage ||
        (filter === "Open" && active(x)) ||
        (filter === "Due" && due.includes(x))) &&
      (x.name + " " + x.phone).toLowerCase().includes(term.toLowerCase()),
  );
  return (
    <div className="shell">
      {menu && <div className="overlay" onClick={() => toggle(false)} />}
      <aside className={menu ? "expanded" : ""}>
        <Brand />
        <div className="property">
          <Building2 />
          <div>
            {d.name}
            <small>{d.city}</small>
          </div>
        </div>
        <small>WORKSPACE</small>
        {pages.map((s, i) => {
          const Icon = icons[i];
          return (
            <button
              key={s}
              className={page === i ? "current" : ""}
              onClick={() => nav(i)}
            >
              <Icon />
              {s}
              {i === 1 && leads.length > 0 && <em>{leads.length}</em>}
            </button>
          );
        })}
        <div className="bottom">
          {demo ? (
            <>
              <strong>Explore the demo</strong>
              <p>
                Try every workflow with sample data. Changes reset on reload.
              </p>
              <button
                className="primary"
                onClick={() => modalFor("Create account")}
              >
                Start free <ArrowUpRight />
              </button>
            </>
          ) : (
            <>
              <small>PROPERTY ID</small>
              <h3>{key}</h3>
            </>
          )}
        </div>
        <button onClick={demo ? () => modalFor("Sign in") : logout}>
          <LogOut />
          {demo ? "Sign in" : "Sign out"}
        </button>
      </aside>
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Show navigation"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <h2>{pages[page]}</h2>
          {demo ? (
            <button className="demo" onClick={() => modalFor("Create account")}>
              Demo mode
            </button>
          ) : (
            <button title="Refresh" onClick={() => run(() => sync(key))}>
              <RefreshCw />
            </button>
          )}
          <button
            className="secondary share"
            onClick={() => modalFor("Share listing")}
          >
            <Link2 />
            <span>Share listing</span>
          </button>
          <button className="primary" onClick={add}>
            <Plus />
            {page === 2 ? "Add room" : "Add enquiry"}
          </button>
        </header>
        <article>
          {page === 0 && (
            <>
              <div className="hero">
                <div>
                  <small>
                    <MapPin />
                    {d.city}
                  </small>
                  <h1>{d.name}</h1>
                  <p>
                    {free.length
                      ? free.length + " beds available today"
                      : taken
                        ? "All beds are taken"
                        : "Add rooms to start tracking occupancy"}
                    {notice.length ? " · " + notice.length + " on notice" : ""}
                  </p>
                  <button onClick={() => nav(2)}>
                    Manage beds <ArrowRight />
                  </button>
                </div>
                <Skyline />
              </div>
              <div className="stats">
                {[
                  [
                    BedDouble,
                    "Occupancy",
                    pct + "%",
                    taken + " of " + d.beds.length + " beds",
                    2,
                  ],
                  [
                    Users,
                    "Open enquiries",
                    leads.length,
                    due.length + " due today or earlier",
                    1,
                  ],
                  [
                    CalendarDays,
                    "Visits",
                    visits.length,
                    visits.length
                      ? "Next listed · " + short(visits[0].visit)
                      : "No visits listed",
                    3,
                  ],
                  [
                    IndianRupee,
                    "Vacancy cost",
                    money(free.reduce((t, b) => t + b.rent, 0)),
                    "Potential rent / month",
                    2,
                  ],
                ].map(([Icon, s, n, t, i], j) => (
                  <button
                    key={s}
                    onClick={() =>
                      nav(i, j === 3 ? "Vacant" : j === 1 ? "Open" : "All")
                    }
                  >
                    <span>
                      <i>
                        <Icon />
                      </i>
                      {s}
                    </span>
                    <strong>{n}</strong>
                    <small>{t}</small>
                  </button>
                ))}
              </div>
              <div className="columns">
                <section>
                  <div className="between">
                    <h2>Recent enquiries</h2>
                    <button onClick={() => nav(1)}>
                      View all <ArrowRight />
                    </button>
                  </div>
                  {!!leads.length && (
                    <div className="lead headings">
                      <span />
                      <span>Prospect</span>
                      <span className="when">Move-in</span>
                      <span>Status</span>
                    </div>
                  )}
                  {leads.slice(0, 5).map(row)}
                  {!leads.length && (
                    <p>Share your listing or add an enquiry to start.</p>
                  )}
                </section>
                <section>
                  <div className="between">
                    <h2>Bed availability</h2>
                    <button onClick={() => nav(2)} aria-label="View beds">
                      <ArrowUpRight />
                    </button>
                  </div>
                  <div className="grid">
                    {d.beds.slice(0, 48).map((x) => (
                      <button
                        title={x.id + " · " + state(x)}
                        key={x.id}
                        className={state(x)}
                        onClick={() => modalFor("Manage bed", x.id)}
                      >
                        {x.id}
                      </button>
                    ))}
                  </div>
                  {["Occupied", "Vacant", "Notice"].map((s) => (
                    <div className="legend" key={s}>
                      <i className={s} />
                      {s === "Notice" ? "On notice" : s}
                      <b>{d.beds.filter((x) => state(x) === s).length}</b>
                    </div>
                  ))}
                  <button className="secondary wide" onClick={() => nav(2)}>
                    View all beds <ArrowRight />
                  </button>
                </section>
              </div>
            </>
          )}
          {page === 1 && (
            <section>
              <div className="between">
                <h2>All enquiries</h2>
                <select
                  aria-label="Stage"
                  value={filter}
                  onChange={(e) => show(e.target.value)}
                >
                  {["All", "Open", "Due", ...stages, "Booked", "Moved out"].map(
                    (s) => (
                      <option key={s}>{s}</option>
                    ),
                  )}
                </select>
              </div>
              <input
                placeholder="Search by name or mobile"
                value={term}
                onChange={(e) => search(e.target.value)}
              />
              {list.map(row)}
              {!list.length && <p>No matching enquiries.</p>}
            </section>
          )}
          {page === 2 && (
            <>
              <div className="tabs">
                {["All", "Vacant", "Occupied", "Notice"].map((s) => (
                  <button
                    className={filter === s ? "primary" : "secondary"}
                    key={s}
                    onClick={() => show(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="rooms">
                {d.beds
                  .filter((x) => filter === "All" || filter === state(x))
                  .map((x) => (
                    <button
                      className="bed"
                      key={x.id}
                      onClick={() => modalFor("Manage bed", x.id)}
                    >
                      <div className="between">
                        <h2>{x.id}</h2>
                        <Badge s={state(x)} />
                      </div>
                      <p>
                        {x.person || "Ready to book"}{" "}
                        {x.out && " · leaves " + short(x.out)}
                      </p>
                      <small>
                        {x.count} sharing · {money(x.rent)} / month
                      </small>
                    </button>
                  ))}
              </div>
              {!d.beds.length && (
                <section>
                  <h2>Add your first room</h2>
                  <p>
                    Enter the room number, bed count and rent per bed. Assign
                    current residents before sharing your listing.
                  </p>
                  <button className="primary" onClick={add}>
                    Add room
                  </button>
                </section>
              )}
            </>
          )}
          {page === 3 && (
            <section>
              <h2>Visit schedule · IST</h2>
              <p>
                Open an enquiry to set a visit or update its status after the
                tour.
              </p>
              {visits.map(row)}
              {!visits.length && (
                <button onClick={() => nav(1)}>
                  View enquiries <ArrowRight />
                </button>
              )}
            </section>
          )}
          {page === 4 && (
            <section>
              <h2>Public property details</h2>
              <p>
                Students see these details and available beds. Leave private
                contact information out.
              </p>
              <Form on={(p) => save("profile", p)}>
                <Field title="Property name" name="name" value={d.name} />
                <Field title="Location" name="city" value={d.city} />
                <label>
                  Facilities & directions
                  <textarea name="info" defaultValue={d.info} maxLength="500" />
                </label>
              </Form>
              <a className="line" target="_blank" rel="noopener" href={url}>
                View listing <ExternalLink />
              </a>
              <button
                className="secondary"
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(d, null, 2)], {
                      type: "application/json",
                    }),
                  );
                  a.download = "stayfill-backup.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
                }}
              >
                Export private records
              </button>
            </section>
          )}
          {page === 5 && (
            <section>
              <h2>StayFill Pro</h2>
              <h1>
                ₹999 <small>/ 30 days</small>
              </h1>
              <p>
                Keep using the free bed tracker and enquiry inbox. Pro includes
                up to 20 AI drafts per day. One payment covers 30 days without
                automatic renewal.
              </p>
              {demo ? (
                <button
                  className="primary"
                  onClick={() => modalFor("Create account")}
                >
                  Try Pro free for 14 days
                </button>
              ) : (
                <>
                  <p>
                    {Math.max(session.until || 0, session.trial) > Date.now()
                      ? "Access through " +
                        new Date(
                          Math.max(session.until || 0, session.trial),
                        ).toLocaleDateString("en-IN")
                      : "Pro access ended"}
                  </p>
                  {session.receipt && (
                    <p>Last payment link · {session.receipt}</p>
                  )}
                  {session.billing ? (
                    <>
                      <button className="primary" onClick={() => pay("pay")}>
                        {session.pending
                          ? "Continue checkout"
                          : "Pay ₹999 with Razorpay"}
                      </button>
                      {session.pending && (
                        <button onClick={() => pay("verify")}>
                          Verify payment
                        </button>
                      )}
                      <p>
                        After checkout, return here and select Verify payment.
                      </p>
                    </>
                  ) : (
                    <p>
                      Paid upgrades are currently unavailable. No payment will
                      be taken.
                    </p>
                  )}
                </>
              )}
            </section>
          )}
        </article>
      </main>
      {modal && (
        <div
          className="overlay dialog"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open("");
          }}
        >
          <section role="dialog" aria-modal="true" aria-label={modal}>
            <div className="between">
              <h2>{modal}</h2>
              <button aria-label="Close" onClick={() => open("")}>
                <X />
              </button>
            </div>
            {["Create account", "Sign in"].includes(modal) && (
              <>
                <p>
                  Use your property ID and password. Save them safely. Automated
                  password recovery is unavailable during the pilot.
                </p>
                <Form on={auth} submit={modal}>
                  {modal === "Create account" && (
                    <>
                      <Field title="Property name" name="name" />
                      <Field title="Location" name="city" />
                    </>
                  )}
                  <Field
                    name="key"
                    title="Property ID · lowercase letters, digits and hyphens"
                    pattern="[a-z0-9\-]{4,40}"
                    placeholder="palm-house-01"
                    autoComplete="username"
                  />
                  <Field
                    title="Password · at least 10 characters"
                    name="password"
                    type="password"
                    minLength="10"
                    maxLength="128"
                    autoComplete={
                      modal === "Sign in" ? "current-password" : "new-password"
                    }
                  />
                </Form>
                <button
                  className="wide"
                  onClick={() =>
                    modalFor(modal === "Sign in" ? "Create account" : "Sign in")
                  }
                >
                  {modal === "Sign in" ? "Create account" : "Sign in instead"}
                </button>
              </>
            )}
            {modal === "Share listing" && (
              <>
                <p>
                  {demo
                    ? "This sample listing does not store enquiries. Create an account for your own link."
                    : "Anyone with this link can view vacancies and send you enquiries."}
                </p>
                <input readOnly value={url} />
                <div className="line">
                  <button className="primary" onClick={() => copy(url)}>
                    <Copy />
                    Copy link
                  </button>
                  <a href={url} target="_blank" rel="noopener">
                    Preview <ExternalLink />
                  </a>
                </div>
              </>
            )}
            {modal === "Add room" && (
              <Form on={(p) => save("room", p)}>
                <Field title="Room number" name="room" maxLength="20" />
                <Field
                  title="Number of beds"
                  name="count"
                  type="number"
                  min="1"
                  max="12"
                />
                <Field
                  title="Monthly rent per bed (₹)"
                  name="rent"
                  type="number"
                  min="1"
                />
              </Form>
            )}
            {modal === "Add enquiry" && (
              <Form on={(p) => save("lead", p)}>
                <Contact />
              </Form>
            )}
            {modal === "Manage bed" && b && (
              <>
                <h3>
                  {b.id} · {money(b.rent)}/mo
                </h3>
                {b.person ? (
                  <>
                    <p>{b.person}</p>
                    <Form
                      on={(p) => save("notice", { ...p, bed: b.id })}
                      submit="Update notice"
                    >
                      <Field
                        title="Move-out date · clear to cancel notice"
                        name="out"
                        type="date"
                        min={day()}
                        value={b.out}
                        optional
                      />
                    </Form>
                    <button
                      className="danger"
                      onClick={() =>
                        confirm("Confirm checkout and release bed?") &&
                        save("release", { bed: b.id })
                      }
                    >
                      Check out resident
                    </button>
                  </>
                ) : (
                  <>
                    <Form
                      on={(p) => save("occupy", { ...p, bed: b.id })}
                      submit="Assign resident"
                    >
                      <Field name="person" title="Current resident" />
                    </Form>
                    <h3>Matching enquiries</h3>
                    {leads.filter((x) => fits(b, x)).map(row)}
                    <button
                      className="danger"
                      onClick={() =>
                        confirm("Remove this vacant bed?") &&
                        save("remove", { bed: b.id })
                      }
                    >
                      Remove bed
                    </button>
                  </>
                )}
              </>
            )}
            {modal === "Enquiry" && l && (
              <>
                <h3>
                  {l.name} · {l.phone}
                </h3>
                <p>
                  {money(l.budget)} / mo · Move-in {short(l.move)}{" "}
                  {l.bed && " · " + l.bed}
                </p>
                {stages.includes(l.stage) && (
                  <>
                    <Form
                      on={(p) =>
                        save("stage", {
                          ...p,
                          id: l.id,
                          stage,
                          due: p.due || day(),
                        })
                      }
                      submit="Update enquiry"
                    >
                      <label>
                        Status
                        <select
                          value={stage}
                          onChange={(e) => change(e.target.value)}
                        >
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                      {stage === "Visit" ? (
                        <Field
                          title="Visit time · IST"
                          type="datetime-local"
                          name="visit"
                          value={l.visit}
                        />
                      ) : (
                        <Field
                          title="Follow up on"
                          name="due"
                          type="date"
                          value={l.due}
                        />
                      )}
                      <label>
                        Notes
                        <textarea
                          name="note"
                          defaultValue={l.note}
                          maxLength="250"
                        />
                      </label>
                    </Form>
                    {active(l) && (
                      <>
                        <h3>Reserve a vacant bed</h3>
                        {free.some((x) => fits(x, l)) ? (
                          <Form
                            on={(p) => save("book", { ...p, id: l.id })}
                            submit="Confirm booking"
                          >
                            <select aria-label="Available bed" name="bed">
                              {free
                                .filter((x) => fits(x, l))
                                .map((x) => (
                                  <option value={x.id} key={x.id}>
                                    {x.id} · {money(x.rent)}
                                  </option>
                                ))}
                            </select>
                          </Form>
                        ) : (
                          <p>
                            No vacant beds within budget. Use Waitlist to keep
                            this enquiry open.
                          </p>
                        )}
                        <h3>Follow-up message</h3>
                        <button
                          className="secondary"
                          onClick={() =>
                            run(async () => {
                              const r = demo
                                ? {
                                    text: answer(
                                      d,
                                      l.note || "rent",
                                      l.budget,
                                      l.move,
                                    ),
                                  }
                                : await api({ action: "draft", key, id: l.id });
                              write("Hi " + l.name + ", " + r.text);
                              source(
                                r.ai
                                  ? "AI draft · review before sending"
                                  : "Local reply based on property details",
                              );
                            })
                          }
                        >
                          <Sparkles />
                          {demo ? "Preview reply" : "Draft with AI"}
                        </button>
                        {draft && (
                          <>
                            <p>{label}</p>
                            <textarea
                              aria-label="Reply"
                              value={draft}
                              onChange={(e) => write(e.target.value)}
                            />
                            <button onClick={() => copy(draft)}>
                              Copy reply
                            </button>
                            {l.consent && !demo ? (
                              <a
                                target="_blank"
                                rel="noreferrer"
                                href={
                                  "https://wa.me/91" +
                                  l.phone +
                                  "?text=" +
                                  encodeURIComponent(draft)
                                }
                              >
                                <MessageCircle />
                                Open WhatsApp
                              </a>
                            ) : (
                              <p>
                                WhatsApp requires consent and a live enquiry.
                              </p>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </>
                )}
                {l.stage !== "Booked" && (
                  <button
                    className="danger"
                    onClick={() =>
                      confirm("Delete this enquiry permanently?") &&
                      save("forget", { id: l.id })
                    }
                  >
                    Delete enquiry
                  </button>
                )}
              </>
            )}
          </section>
        </div>
      )}
      {(msg || busy) && (
        <div role="status" className="toast">
          {busy ? "Working…" : msg}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  route ? <Listing /> : <App />,
);
