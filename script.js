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
const floorEl = sel("currentFloor");
const P = CAMPUS.places, B = CAMPUS.byId, NS = "http://www.w3.org/2000/svg";

P.forEach(p => {
  fromEl.add(new Option(p.name, p.id));
  toEl.add(new Option(p.name, p.id));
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
  const target = B[to];
  const selectedFloor = Number(floorEl.value);
  const targetFloor = Number.isFinite(target.floor) ? target.floor : 0;
  const steps = r.ids.slice(1).map((id, i) => {
    const a = B[r.ids[i]], b = B[id];
    return `<li>Walk from <b>${a.name}</b> to <b>${b.name}</b> (about ${Math.round(Math.hypot(a.x - b.x, a.y - b.y))} m)</li>`;
  }).join("");
  let floorGuide = "";
  if (targetFloor > selectedFloor) {
    floorGuide = `<section class="card" style="border:2px solid var(--accent);margin-top:12px">
      <p class="sum">Floor guidance</p>
      <p><b>You are on Floor ${selectedFloor}.</b></p>
      <p>Go to <b>Floor ${targetFloor}</b> for ${target.name}.</p>
      <p>Do not turn into the department corridor before reaching Floor ${targetFloor}. Once you reach Floor ${targetFloor}, select that floor in the floor selector and follow the final direction.</p>
    </section>`;
  } else if (targetFloor < selectedFloor) {
    floorGuide = `<section class="card" style="border:2px solid var(--accent);margin-top:12px">
      <p class="sum">Floor guidance</p>
      <p>Go down to <b>Floor ${targetFloor}</b> for ${target.name}. Follow the final direction only after reaching that floor.</p>
    </section>`;
  } else if (target.floor !== undefined) {
    floorGuide = `<section class="card" style="border:2px solid var(--accent);margin-top:12px">
      <p class="sum">Floor ${targetFloor} selected</p>
      <p>You are on the destination floor. Follow the route to ${target.name}.</p>
    </section>`;
  }
  out.innerHTML = `<p class="sum">${Math.round(r.dist)} m · about ${walkText(r.dist)} walk</p>${floorGuide}<ol>${steps}</ol>
   <a class="btn alt" href="ar-navigation.html#to=${to}&floor=${selectedFloor}">Open AR navigation</a>`;
}

sel("go").onclick = find;
sel("swap").onclick = () => { const t = fromEl.value; fromEl.value = toEl.value; toEl.value = t; find(); };
floorEl.onchange = find;
drawMap();
find();
