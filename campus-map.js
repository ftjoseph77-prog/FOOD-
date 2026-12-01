// CAMPUS DATA - AJIET Campus Navigator
// Places with lat/lon = REAL GPS positions (copy from Google Maps / GPS Map Camera).
// Places with x,y     = SAMPLE positions (metres EAST / NORTH of the origin). Replace them with lat/lon.
// To make a place real: delete its x,y and write lat and lon instead.
// To add a place: add one line in "places", then add its walking links in "edges".
const CAMPUS = {
  name: "AJIET Campus Navigator",
  // DEMO floor model: each floor-to-floor stair climb/descent is estimated as 15 metres.
  floorStepMeters: 15,
  floorNames: { 0: "Ground Floor", 1: "First Floor", 2: "Second Floor", 3: "Third Floor", 4: "Fourth Floor" },
  // PLACEHOLDER origin = Boys Hostel for now. Change to the real Main Gate lat/lon when you have it.
  origin: { lat: 12.915812, lon: 74.829925 },
  places: [
    { id: "gate", name: "Main Gate", x: 0, y: 0 },                  // SAMPLE - need real lat/lon
    { id: "parking", name: "Parking", x: -50, y: 20 },              // SAMPLE
    { id: "canteen", name: "Canteen", x: 100, y: 20 },              // SAMPLE
    { id: "admin", name: "Admin Block", x: 40, y: 60 },             // SAMPLE
    { id: "aud", name: "Auditorium", x: -40, y: 90 },               // SAMPLE
    { id: "lib", name: "Library", x: 90, y: 80 },                   // SAMPLE
    { id: "cse", name: "CSE Department (3rd Floor)", floor: 3, lat: 12.915214, lon: 74.828889 },  // REAL
    { id: "ece", name: "ECE Department (2nd Floor)", floor: 2, lat: 12.915212, lon: 74.828834 },  // REAL
    { id: "aiml", name: "AIML Department", x: 110, y: 100 },        // SAMPLE
    { id: "mech", name: "Mechanical Department", x: 60, y: 140 },   // SAMPLE
    { id: "civil", name: "Civil Department", x: 200, y: 100 },      // SAMPLE
    { id: "ground", name: "Sports Ground", x: 210, y: 10 },         // SAMPLE
    { id: "hostel", name: "Boys Hostel", lat: 12.915812, lon: 74.829925 },  // REAL
    { id: "girlshostel", name: "Girls Hostel", x: 40, y: -40 }       // SAMPLE - need real lat/lon
    // Add more places here, e.g.:
    // { id: "girlshostel", name: "Girls Hostel", lat: 12.xxxxxx, lon: 74.xxxxxx },
  ],
  // Walkable paths between places
  edges: [
    ["gate", "parking"], ["gate", "admin"], ["gate", "canteen"], ["admin", "aud"],
    ["admin", "lib"], ["admin", "mech"], ["lib", "cse"], ["canteen", "cse"],
    ["cse", "ece"], ["cse", "civil"], ["ece", "mech"], ["ece", "hostel"],
    ["civil", "ground"], ["civil", "hostel"], ["canteen", "ground"],
    ["lib", "aiml"], ["aiml", "ece"],
    ["hostel", "girlshostel"]
  ]
};

// Convert real lat/lon places into x,y metres from the origin.
CAMPUS.places.forEach(p => {
  if (p.lat !== undefined) {
    p.y = (p.lat - CAMPUS.origin.lat) * 111320;
    p.x = (p.lon - CAMPUS.origin.lon) * 111320 * Math.cos(CAMPUS.origin.lat * Math.PI / 180);
  }
});

(function () {
  const byId = {};
  CAMPUS.places.forEach(p => (byId[p.id] = p));
  CAMPUS.byId = byId;
  CAMPUS.floorOf = p => Number.isFinite(Number(p.floor)) ? Number(p.floor) : 0;
  CAMPUS.floorName = floor => CAMPUS.floorNames[floor] || `Floor ${floor}`;
  CAMPUS.floorDistance = (from, to) => Math.abs(CAMPUS.floorOf(byId[from]) - CAMPUS.floorOf(byId[to])) * CAMPUS.floorStepMeters;
  const adj = {};
  CAMPUS.edges.forEach(([a, b]) => {
    const d = Math.hypot(byId[a].x - byId[b].x, byId[a].y - byId[b].y);
    (adj[a] = adj[a] || []).push([b, d]);
    (adj[b] = adj[b] || []).push([a, d]);
  });
  const R = Math.PI / 180;
  CAMPUS.ll = p => {
    const lat = CAMPUS.origin.lat + p.y / 111320;
    return { lat, lon: CAMPUS.origin.lon + p.x / (111320 * Math.cos(lat * R)) };
  };
  CAMPUS.hav = (a, b, c, d) => {
    const dl = (c - a) * R, dn = (d - b) * R;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin(dn / 2) ** 2;
    return 12742000 * Math.asin(Math.sqrt(h));
  };
  CAMPUS.bearing = (a, b, c, d) => {
    const y = Math.sin((d - b) * R) * Math.cos(c * R);
    const x = Math.cos(a * R) * Math.sin(c * R) - Math.sin(a * R) * Math.cos(c * R) * Math.cos((d - b) * R);
    return (Math.atan2(y, x) / R + 360) % 360;
  };
  CAMPUS.nearest = (lat, lon) => {
    let best = null;
    CAMPUS.places.forEach(p => {
      const q = CAMPUS.ll(p), d = CAMPUS.hav(lat, lon, q.lat, q.lon);
      if (!best || d < best.d) best = { id: p.id, d };
    });
    return best;
  };
  // Shortest walking route (Dijkstra). Returns { ids:[...], dist } or null.
  CAMPUS.route = (from, to) => {
    const dist = {}, prev = {}, todo = new Set(CAMPUS.places.map(p => p.id));
    CAMPUS.places.forEach(p => (dist[p.id] = Infinity));
    dist[from] = 0;
    while (todo.size) {
      let u = null;
      todo.forEach(i => { if (u === null || dist[i] < dist[u]) u = i; });
      if (dist[u] === Infinity) break;
      todo.delete(u);
      if (u === to) break;
      (adj[u] || []).forEach(([v, w]) => {
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      });
    }
    if (dist[to] === Infinity) return null;
    const ids = [to];
    while (ids[0] !== from) ids.unshift(prev[ids[0]]);
    return { ids, dist: dist[to] };
  };
})();
