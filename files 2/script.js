/* Campus Event Management System - plain JavaScript, no build step. */

// ---------- Sample data (dates are relative to today so events are always "upcoming") ----------
const daysFromNow = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

const EVENTS = [
  { id: 1, title: "Hack the Campus 24h", category: "Technical", date: daysFromNow(5), time: "9:00 AM", venue: "CS Block, Lab 3", seats: 60, desc: "A 24-hour hackathon where teams build solutions for real campus problems. Mentors from industry will guide you." },
  { id: 2, title: "Intro to Cloud Deployment", category: "Workshop", date: daysFromNow(3), time: "2:00 PM", venue: "Seminar Hall A", seats: 40, desc: "Hands-on session on deploying web apps to Vercel and other cloud platforms. Bring your laptop." },
  { id: 3, title: "Inter-Department Cricket", category: "Sports", date: daysFromNow(9), time: "8:00 AM", venue: "Main Ground", seats: 120, desc: "Knockout cricket tournament between departments. Teams of 11 plus 2 substitutes." },
  { id: 4, title: "Annual Cultural Fest: Utsav", category: "Cultural", date: daysFromNow(14), time: "5:00 PM", venue: "Open Air Auditorium", seats: 300, desc: "Dance, music, drama and food stalls. Perform or just enjoy the evening with friends." },
  { id: 5, title: "Career Talk: Cracking Placements", category: "Career", date: daysFromNow(7), time: "11:00 AM", venue: "Auditorium", seats: 200, desc: "Alumni working at top companies share resume tips, interview strategies and aptitude preparation." },
  { id: 6, title: "AI & Machine Learning Bootcamp", category: "Workshop", date: daysFromNow(11), time: "10:00 AM", venue: "IT Lab 2", seats: 30, desc: "A beginner-friendly bootcamp covering Python, data handling and training your first model." },
  { id: 7, title: "Photography Walk", category: "Cultural", date: daysFromNow(4), time: "6:30 AM", venue: "Campus Lake", seats: 25, desc: "Golden-hour photo walk around campus with the Photography Club. Phone cameras are welcome." },
  { id: 8, title: "Quiz Mania", category: "Technical", date: daysFromNow(2), time: "3:30 PM", venue: "Room 204", seats: 50, desc: "Tech, general knowledge and current affairs quiz in teams of three." }
];

const STORE_KEY = "campusEventRegistrations";

// ---------- State ----------
let registrations = loadRegistrations();
let activeCategory = "All";
let searchText = "";
let openEvent = null;

// ---------- Helpers ----------
const $ = id => document.getElementById(id);

function loadRegistrations() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch { return []; }
}
function saveRegistrations() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(registrations)); }
  catch { toast("Could not save. Browser storage is unavailable."); }
}
const fmtDate = iso => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const seatsLeft = ev => ev.seats - registrations.filter(r => r.eventId === ev.id).length;
const isRegistered = (ev, email) => registrations.some(r => r.eventId === ev.id && r.email === email.toLowerCase());
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const t = $("toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), 2800);
}

// ---------- Events list: upcoming, search, category filter ----------
function renderChips() {
  const cats = ["All", ...new Set(EVENTS.map(e => e.category))];
  $("chips").innerHTML = cats.map(c =>
    `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}" aria-pressed="${c === activeCategory}">${c}</button>`).join("");
}

function renderEvents() {
  const today = daysFromNow(0);
  const q = searchText.trim().toLowerCase();
  const list = EVENTS
    .filter(e => e.date >= today)
    .filter(e => activeCategory === "All" || e.category === activeCategory)
    .filter(e => !q || [e.title, e.venue, e.desc, e.category].some(f => f.toLowerCase().includes(q)))
    .sort((a, b) => a.date.localeCompare(b.date));

  $("resultInfo").textContent = `${list.length} upcoming event${list.length === 1 ? "" : "s"}`;

  if (!list.length) {
    $("eventList").innerHTML = `<div class="empty" style="grid-column:1/-1">No events match your search. Try a different keyword or choose "All".</div>`;
    return;
  }

  $("eventList").innerHTML = list.map(e => {
    const left = seatsLeft(e);
    const mine = registrations.some(r => r.eventId === e.id);
    const status = left <= 0 ? `<span class="status full">Full</span>`
      : `<span class="status ${mine ? "done" : ""}">${mine ? "Registered" : left + " seats left"}</span>`;
    return `
      <article class="card">
        <p class="tag">${esc(e.category)}</p>
        <h3>${esc(e.title)}</h3>
        <div class="when">${fmtDate(e.date)}, ${esc(e.time)}</div>
        <div class="muted">${esc(e.venue)}</div>
        <p>${esc(e.desc.length > 90 ? e.desc.slice(0, 90) + "…" : e.desc)}</p>
        <div class="card-foot">${status}<button class="btn ghost" data-open="${e.id}">View details</button></div>
      </article>`;
  }).join("");
}

// ---------- Event details modal + registration form ----------
function openModal(id) {
  openEvent = EVENTS.find(e => e.id === id);
  const e = openEvent, left = seatsLeft(e);
  $("mCategory").textContent = e.category;
  $("mTitle").textContent = e.title;
  $("mDate").textContent = fmtDate(e.date);
  $("mTime").textContent = e.time;
  $("mVenue").textContent = e.venue;
  $("mSeats").textContent = left > 0 ? `${left} of ${e.seats}` : "Full";
  $("mDesc").textContent = e.desc;
  $("regForm").reset();
  clearErrors();
  $("formMsg").textContent = left <= 0 ? "Registrations are closed. This event is full." : "";
  $("submitBtn").disabled = left <= 0;
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
  $("fName").focus();
}
function closeModal() {
  $("modal").hidden = true;
  document.body.style.overflow = "";
  openEvent = null;
}

function clearErrors() {
  document.querySelectorAll(".err").forEach(s => (s.textContent = ""));
  document.querySelectorAll(".invalid").forEach(i => i.classList.remove("invalid"));
}
function setError(fieldId, msg) {
  $(fieldId).classList.add("invalid");
  document.querySelector(`.err[data-for="${fieldId}"]`).textContent = msg;
}

function validate() {
  clearErrors();
  let ok = true;
  const name = $("fName").value.trim(), email = $("fEmail").value.trim();
  if (name.length < 3) { setError("fName", "Enter your full name (at least 3 characters)."); ok = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("fEmail", "Enter a valid email address."); ok = false; }
  if (!$("fDept").value.trim()) { setError("fDept", "Enter your department."); ok = false; }
  if (!$("fYear").value) { setError("fYear", "Select your year."); ok = false; }
  return ok;
}

function submitRegistration(ev) {
  ev.preventDefault();
  if (!openEvent || !validate()) return;
  if (seatsLeft(openEvent) <= 0) return toast("Sorry, this event is full.");

  const email = $("fEmail").value.trim().toLowerCase();
  if (isRegistered(openEvent, email)) {
    setError("fEmail", "This email is already registered for this event.");
    return;
  }

  registrations.push({
    id: Date.now(),
    eventId: openEvent.id,
    name: $("fName").value.trim(),
    email,
    dept: $("fDept").value.trim(),
    year: $("fYear").value,
    registeredAt: new Date().toISOString()
  });
  saveRegistrations();
  const title = openEvent.title;
  closeModal();
  refresh();
  toast(`Registered for ${title}`);
}

// ---------- Registrations view ----------
function renderRegistrations() {
  $("regCount").textContent = registrations.length;
  if (!registrations.length) {
    $("regList").innerHTML = `<div class="empty">You have not registered for any events yet. Open the Events tab and pick one.</div>`;
    return;
  }
  $("regList").innerHTML = [...registrations].reverse().map(r => {
    const e = EVENTS.find(x => x.id === r.eventId);
    return `
      <div class="reg">
        <div>
          <h3>${esc(e ? e.title : "Event")}</h3>
          <p>${e ? fmtDate(e.date) + ", " + esc(e.time) + " at " + esc(e.venue) : ""}</p>
          <p>${esc(r.name)} (${esc(r.email)}), ${esc(r.dept)}, ${esc(r.year)}</p>
        </div>
        <button class="btn ghost" data-cancel="${r.id}">Cancel registration</button>
      </div>`;
  }).join("");
}

function cancelRegistration(id) {
  registrations = registrations.filter(r => r.id !== id);
  saveRegistrations();
  refresh();
  toast("Registration cancelled");
}

function refresh() { renderEvents(); renderRegistrations(); }

function showView(view) {
  $("eventsView").hidden = view !== "events";
  $("registrationsView").hidden = view !== "registrations";
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.view === view));
}

// ---------- Events wiring ----------
$("search").addEventListener("input", e => { searchText = e.target.value; renderEvents(); });
$("chips").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  activeCategory = b.dataset.cat;
  renderChips(); renderEvents();
});
$("eventList").addEventListener("click", e => {
  const b = e.target.closest("[data-open]");
  if (b) openModal(Number(b.dataset.open));
});
$("regList").addEventListener("click", e => {
  const b = e.target.closest("[data-cancel]");
  if (b) cancelRegistration(Number(b.dataset.cancel));
});
document.querySelector("nav").addEventListener("click", e => {
  const b = e.target.closest("[data-view]");
  if (b) showView(b.dataset.view);
});
$("closeModal").addEventListener("click", closeModal);
$("modal").addEventListener("click", e => { if (e.target === $("modal")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });
$("regForm").addEventListener("submit", submitRegistration);

// ---------- Start ----------
renderChips();
refresh();
