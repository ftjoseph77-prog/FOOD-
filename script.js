// WALK TIME SETTING
// The time is calculated from each route's real distance, so every route shows its own time.
// Set FIXED_WALK_SECONDS to a number (e.g. 30) only if you want the same time on every route.
const FIXED_WALK_SECONDS = null;
const WALK_METRES_PER_MIN = 80;

function walkText(dist) {
  const secs = FIXED_WALK_SECONDS != null ? FIXED_WALK_SECONDS : Math.round(dist / WALK_METRES_PER_MIN * 60);
  if (secs < 60) return `${Math.max(5, secs)} sec`;
  const m = Math.floor(secs / 60), r = secs % 60;
  return r ? `${m} min ${r} sec` : `${m} min`;
}

const sel = id => document.getElementById(id);
const fromEl = sel("from"), toEl = sel("to"), out = sel("result"), svg = sel("map");
const P = CAMPUS.places, B = CAMPUS.byId, NS = "http://www.w3.org/2000/svg";

P.forEach(p => {
  const floorLabel = CAMPUS.floorName(CAMPUS.floorOf(p));
  fromEl.add(new Option(`${p.name} — ${floorLabel}`, p.id));
  toEl.add(new Option(`${p.name} — ${floorLabel}`, p.id));
});
fromEl.value = "gate";
toEl.value = "lib";

function el(name, attrs, text) {
  const e = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (text) e.textContent = text;
  return e;
}

function drawMap(ids) {
  const xs = P.map(p => p.x), ys = P.map(p => -p.y), pad = 45;
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
  const w = Math.max(...xs) + pad - minX, h = Math.max(...ys) + pad - minY;
  svg.setAttribute("viewBox", `${minX} ${minY} ${w} ${h}`);
  svg.innerHTML = "";
  CAMPUS.edges.forEach(([a, b]) =>
    svg.appendChild(el("line", { class: "edge", x1: B[a].x, y1: -B[a].y, x2: B[b].x, y2: -B[b].y })));
  if (ids) svg.appendChild(el("polyline", { class: "route", points: ids.map(i => `${B[i].x},${-B[i].y}`).join(" ") }));
  P.forEach(p => {
    const on = ids && ids.includes(p.id);
    svg.appendChild(el("circle", { class: "node" + (on ? " on" : ""), cx: p.x, cy: -p.y, r: on ? 7 : 5 }));
    svg.appendChild(el("text", { class: "lbl", x: p.x, y: -p.y - 10 }, p.name));
  });
}

function find() {
  const from = fromEl.value, to = toEl.value;
  if (from === to) { out.innerHTML = '<p class="muted">You are already there.</p>'; drawMap([from]); return; }
  const r = CAMPUS.route(from, to);
  if (!r) { out.innerHTML = "<p>No walking route found.</p>"; return; }

  drawMap(r.ids);
  const fromFloor = CAMPUS.floorOf(B[from]);
  const toFloor = CAMPUS.floorOf(B[to]);
  const floorDistance = CAMPUS.floorDistance(from, to);
  const totalDistance = r.dist + floorDistance;

  const horizontalSteps = r.ids.slice(1).map((id, i) => {
    const a = B[r.ids[i]], b = B[id];
    const metres = Math.round(Math.hypot(a.x - b.x, a.y - b.y));
    return `<li>Walk from <b>${a.name}</b> to <b>${b.name}</b> (about ${metres} m)</li>`;
  }).join("");

  let floorSteps = "";
  if (fromFloor !== toFloor) {
    const direction = toFloor > fromFloor ? 1 : -1;
    const verb = direction > 0 ? "Go up" : "Go down";
    const parts = [];
    for (let f = fromFloor; f !== toFloor; f += direction) {
      const next = f + direction;
      parts.push(`<li>${verb} the stairs from <b>${CAMPUS.floorName(f)}</b> to <b>${CAMPUS.floorName(next)}</b> (estimated ${CAMPUS.floorStepMeters} m)</li>`);
    }
    floorSteps = `<li><b>Floor change — use the staircase:</b><ol>${parts.join("")}</ol><small class="muted">The 15 m per floor value is the demo estimate you requested. Change it in campus-map.js after measuring.</small></li>`;
  }

  const floorSummary = fromFloor === toFloor
    ? `${CAMPUS.floorName(toFloor)} (same floor)`
    : `${CAMPUS.floorName(fromFloor)} → ${CAMPUS.floorName(toFloor)} (${floorDistance} m estimated stair distance)`;

  out.innerHTML = `<p class="sum">About ${Math.round(totalDistance)} m · ${walkText(totalDistance)} walk</p>
    <p><b>Floor route:</b> ${floorSummary}</p>
    <p><b>Distance breakdown:</b> campus-map route ${Math.round(r.dist)} m + floor change ${floorDistance} m</p>
    <ol>${horizontalSteps}${floorSteps}</ol>
    <p class="muted">Floor is based on the selected start and destination points. GPS coordinates alone cannot detect which floor you are standing on.</p>
    <a class="btn alt" href="ar-navigation.html#to=${to}&fromFloor=${fromFloor}">Open AR navigation</a>`;
}

sel("go").onclick = find;
sel("swap").onclick = () => { const t = fromEl.value; fromEl.value = toEl.value; toEl.value = t; find(); };
drawMap();
find();
