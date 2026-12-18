"use strict";
(function () {
  const WEEKS = 8;
  const STORE = "pk-tracker-v1";
  // days: { "YYYY-MM-DD": { protein: bool, creatine: bool } }
  let days = load();
  let selected = key(new Date());

  const $ = (id) => document.getElementById(id);
  const fmt = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long" });

  function key(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function parse(k) { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }

  function load() {
    try { const v = JSON.parse(localStorage.getItem(STORE) || "{}"); return v && typeof v === "object" ? v : {}; }
    catch (e) { return {}; }
  }
  function persist() {
    try { localStorage.setItem(STORE, JSON.stringify(days)); }
    catch (e) { status("Speichern hat nicht geklappt. Ist der Speicher voll oder der private Modus an?"); }
  }
  function status(msg) { $("status").textContent = msg; }

  // Streak counts back from today; if today is still open it starts from yesterday.
  function streak(field) {
    let d = new Date();
    if (!days[key(d)]?.[field]) d = addDays(d, -1);
    let n = 0;
    while (days[key(d)]?.[field]) { n++; d = addDays(d, -1); }
    return n;
  }
  function last30(field) {
    let hit = 0; const t = new Date();
    for (let i = 0; i < 30; i++) if (days[key(addDays(t, -i))]?.[field]) hit++;
    return hit;
  }
  const tage = (n) => n + (n === 1 ? " Tag" : " Tage");

  function setBtn(btn, on) {
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.querySelector(".txt").textContent = on ? "Genommen" : "Noch offen";
  }

  function render() {
    const today = key(new Date());
    const sel = days[selected] || {};
    const isToday = selected === today;
    $("dateLabel").textContent = (isToday ? "Heute, " : "Nachtragen: ") + fmt.format(parse(selected));
    $("backToday").hidden = isToday;
    setBtn($("btnP"), !!sel.protein);
    setBtn($("btnK"), !!sel.creatine);

    $("streakP").textContent = tage(streak("protein"));
    $("streakK").textContent = tage(streak("creatine"));
    $("rateP").textContent = last30("protein") + " von 30 Tagen";
    $("rateK").textContent = last30("creatine") + " von 30 Tagen";

    const g = $("grid");
    g.textContent = "";
    ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].forEach((w) => {
      const e = document.createElement("div"); e.className = "dow"; e.textContent = w; g.appendChild(e);
    });
    const now = new Date(); now.setHours(0, 0, 0, 0);
    const start = addDays(now, -((now.getDay() + 6) % 7) - (WEEKS - 1) * 7);
    for (let i = 0; i < WEEKS * 7; i++) {
      const d = addDays(start, i), k = key(d), v = days[k] || {};
      const b = document.createElement("button");
      b.className = "day";
      if (d > now) { b.classList.add("future"); b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
      if (k === today) b.classList.add("today");
      if (k === selected) b.classList.add("sel");
      if (v.protein && v.creatine) b.classList.add("both");
      const n = document.createElement("span"); n.className = "n"; n.textContent = d.getDate();
      const dots = document.createElement("span"); dots.className = "dots";
      const dp = document.createElement("i"); dp.className = "dot" + (v.protein ? " p" : "");
      const dk = document.createElement("i"); dk.className = "dot" + (v.creatine ? " k" : "");
      dots.append(dp, dk);
      b.append(n, dots);
      b.setAttribute("aria-label", fmt.format(d) + ": Protein " + (v.protein ? "ja" : "nein") + ", Kreatin " + (v.creatine ? "ja" : "nein"));
      b.addEventListener("click", () => { selected = k; render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      g.appendChild(b);
    }
  }

  function toggle(field) {
    const v = Object.assign({ protein: false, creatine: false }, days[selected]);
    v[field] = !v[field];
    if (v.protein || v.creatine) days[selected] = v; else delete days[selected];
    persist();
    if (navigator.vibrate && v[field]) navigator.vibrate(15);
    render();
  }

  $("btnP").addEventListener("click", () => toggle("protein"));
  $("btnK").addEventListener("click", () => toggle("creatine"));
  $("backToday").addEventListener("click", () => { selected = key(new Date()); render(); });

  // Backup: export / import as JSON file
  $("exportBtn").addEventListener("click", () => {
    const data = JSON.stringify({ app: "protein-kreatin", version: 1, days }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "protein-kreatin-" + key(new Date()) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    status("Sicherung gespeichert (" + Object.keys(days).length + " Tage).");
  });
  $("importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming = parsed && parsed.days;
      if (!incoming || typeof incoming !== "object") throw new Error("format");
      let n = 0;
      for (const [k, v] of Object.entries(incoming)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v) continue;
        const cur = days[k] || {};
        days[k] = { protein: !!(cur.protein || v.protein), creatine: !!(cur.creatine || v.creatine) };
        n++;
      }
      persist(); render();
      status(n + " Tage aus der Sicherung übernommen.");
    } catch (err) {
      status("Die Datei ist keine gültige Sicherung dieser App.");
    }
  });

  // Re-render when the app comes back after midnight
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      days = load();
      render();
    }
  });

  render();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
