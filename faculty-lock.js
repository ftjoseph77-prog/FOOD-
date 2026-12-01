// FACULTY LOCK: sections with class "fac-only" stay hidden until the faculty password is entered.
const FACULTY_HASH = "c8af662ff787429f1beb5407f34c2f45377f2ff6fbf4b8c4c4052c4cdb73ce6c";
(async function () {
  const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
  const open = () => { document.body.classList.add("fac"); const l = document.getElementById("faclogin"); if (l) l.remove(); };
  if (sessionStorage.getItem("fac") === FACULTY_HASH) { open(); return; }
  const box = document.createElement("section");
  box.className = "card"; box.id = "faclogin";
  box.innerHTML = '<h2>Faculty login</h2><p class="muted">Enter the faculty password to mark attendance.</p><input type="password" id="facpw" placeholder="Faculty password" autocomplete="off"><button type="button" id="facgo">Unlock</button><p id="facmsg" role="status"></p>';
  document.querySelector("main").prepend(box);
  const go = async () => {
    const h = await sha("ajiet-faculty:" + document.getElementById("facpw").value);
    if (h === FACULTY_HASH) { sessionStorage.setItem("fac", h); open(); }
    else document.getElementById("facmsg").textContent = "Wrong password.";
  };
  document.getElementById("facgo").onclick = go;
  document.getElementById("facpw").onkeydown = e => { if (e.key === "Enter") go(); };
})();
