// QR ATTENDANCE SETTINGS
// Paste your Firebase Realtime Database URL between the quotes, e.g. "https://ajiet-att-default-rtdb.firebaseio.com"
// Leave it empty ("") to TEST on one browser only (teacher and student pages must be in the same browser).
const DB_URL = "https://ajiet-4cd2f-default-rtdb.firebaseio.com";

// LOCATION CHECK: attendance records where the student was when tapping Present.
// A student within CAMPUS_RADIUS metres of CAMPUS_CENTER is shown as "On campus", anyone else as "Outside campus".
// Set CAMPUS_CENTER to the middle of the campus (lat, lon from Google Maps). Make CAMPUS_RADIUS bigger if students on campus show as outside.
const CAMPUS_CENTER = { lat: 12.915665, lon: 74.829983 };
const CAMPUS_RADIUS = 300;

const DB = {
  tree() { try { return JSON.parse(localStorage.getItem("qr")) || {}; } catch (e) { return {}; } },
  async get(p) {
    if (DB_URL) return (await fetch(DB_URL + "/" + p + ".json")).json();
    return p.split("/").reduce((o, k) => (o == null ? null : o[k]), DB.tree()) ?? null;
  },
  async put(p, v) {
    if (DB_URL) { await fetch(DB_URL + "/" + p + ".json", { method: "PUT", body: JSON.stringify(v) }); return; }
    const t = DB.tree(), ks = p.split("/");
    let o = t;
    ks.slice(0, -1).forEach(k => (o = o[k] = o[k] || {}));
    o[ks[ks.length - 1]] = v;
    localStorage.setItem("qr", JSON.stringify(t));
  }
};
