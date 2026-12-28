// The screens shown when the game opens: first the TMSG company logo, then the title screen with a Play button.
// Clicking (or a key) skips the logo. Not shown for the self-check or when a page address picks an area (?check, ?area=…);
// ?intro=title opens straight on the title screen (the header's player button uses it); ?play skips both (after picking a player).
// The TMSG logo: a hexagon holding an atom (science), with circuit lines off its corners (technology), over the letters.
const TMSG_LOGO = `<svg class="tmsg" viewBox="0 0 420 440" width="420" height="440">
  <defs>
    <linearGradient id="tmsgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ee6c5"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
    <linearGradient id="tmsgT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d6ff"/></linearGradient>
  </defs>
  <g class="trace" stroke="#2ee6c5" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7">
    <path d="M118,92 L78,70 L46,70"/><circle cx="40" cy="70" r="6"/>
    <path d="M302,92 L342,70 L374,70"/><circle cx="380" cy="70" r="6"/>
    <path d="M118,248 L78,270 L78,296"/><circle cx="78" cy="302" r="6"/>
    <path d="M302,248 L342,270 L342,296"/><circle cx="342" cy="302" r="6"/>
  </g>
  <polygon class="hex" points="210,10 330,80 330,240 210,310 90,240 90,80" fill="#141038" stroke="url(#tmsgA)" stroke-width="8" stroke-linejoin="round"/>
  <g transform="translate(210 160)">
    ${[0, 60, 120].map((a, i) => `<g transform="rotate(${a})"><ellipse class="orbit o${i}" rx="92" ry="34" fill="none" stroke="url(#tmsgA)" stroke-width="6"/>
      <circle r="9" fill="#ffc83d"><animateMotion dur="${2.4 + i * .5}s" begin="-${i * .9}s" repeatCount="indefinite" path="M92,0 A92,34 0 1,1 -92,0 A92,34 0 1,1 92,0"/></circle></g>`).join("")}
    <circle class="core" r="20" fill="#ffc83d"/><circle r="8" cx="-6" cy="-6" fill="#fff" opacity=".6"/>
  </g>
  <text class="word" x="210" y="410" text-anchor="middle" font-size="98" font-weight="800" letter-spacing="20" fill="url(#tmsgT)"
        font-family="Segoe UI Variable Display, Segoe UI, system-ui, sans-serif">TMSG</text>
</svg>`;

function startIntro() {
  const q = new URLSearchParams(location.search);
  if (q.has("check") || q.has("play") || (q.has("area") && !q.has("intro"))) return;
  const box = document.createElement("div");
  box.id = "intro";
  document.body.append(box);
  // 1. The company logo, for about three seconds.
  box.innerHTML = `<div class="screen logo">${TMSG_LOGO}<div class="presents">presents</div></div>`;
  let step = 0;
  const title = () => {
    if (step) return;
    step = 1; clearTimeout(timer);
    // 2. The title screen: the name, a parade of the game's characters, and Play.
    const p = titleLook(), pet = (pet, pcolour = "natural") => `<div class="star a">${animalArt(pet, pcolour).replace('width="200" height="200"', 'width="150" height="150"')}</div>`;
    box.innerHTML = `<div class="screen title"><div class="tbox">
      <img src="logo.svg" alt="" class="tlogo">
      <h1>Customise <span>Everything!</span></h1>
      <div class="parade">
        ${pet("cat")}
        <div class="star m"><div>${monsterArt(p)}</div></div>
        <div class="star p"><div>${personArt(p)}</div></div>
        ${pet("dog")}
        ${pet("bunny", "rainbow")}
      </div>
      <div id="players"></div>
      <div id="sync" class="pback"></div>
      <div class="prow"><button class="pmore" data-padset>🎮 Controller</button><button class="pmore" data-more>More ▾</button></div>
      <div id="backup" class="pback" hidden></div>
      <div class="by">A TMSG game</div>
    </div></div>`;
    players(); showSync(); showBackup(); fitTitle();
  };
  // Who is playing: a card per profile (the current one first, with the big Play), then buttons to add one.
  // Test profiles are marked 🧪 and have a ✕ to delete them.
  // The players' cards; sync.js redraws them when a name changed on another computer (showPlayers).
  const players = () => {
    const list = [profile, ...profiles.list.filter(x => x !== profile)];
    $("players").innerHTML = `<div class="plist">${list.map(x => `<div class="pcard${x.test ? " test" : ""}${x === profile ? " now" : ""}">
        <button class="pgo" data-id="${x.id}">${x === profile ? "▶ " : ""}${x.test ? "🧪 " : ""}${esc(x.name)}${facesOf(x.id) ? `<span class="pfaces">${facesOf(x.id)}</span>` : madeAny(x.id) ? "" : "<small>Brand new</small>"}</button>
        <button class="pren" data-ren="${x.id}" title="Change the name">✎</button>
        ${x.test ? `<button class="pdel" data-del="${x.id}" title="Delete this test profile">✕</button>` : ""}</div>`).join("")}</div>
      <div class="padd"><button data-add="player">+ New player</button><button data-add="test">🧪 New test profile</button></div>
      <form class="pnew" hidden><input maxlength="${PLAYER_MAX}" placeholder="Name" required><button>Start</button><button type="button" class="pcancel">Cancel</button></form>`;
    $("players").querySelector(".pgo").focus();
  };
  window.showPlayers = () => { if ($("players")) { players(); fitTitle(); } };
  // Fit the title screen to the screen: a phone's small zoom (index.html's fit) is undone here, so it uses the whole
  // screen, then the content (.tbox, at its natural size) shrinks until it fits both ways. Never bigger than natural.
  const fitTitle = () => {
    const t = box.querySelector(".tbox"); if (!t) return;
    const hz = +document.documentElement.style.zoom || 1;
    box.style.zoom = hz < 1 ? (1 / hz).toFixed(4) : "";
    t.style.zoom = 1;
    const W = box.clientWidth, H = box.clientHeight, w = t.offsetWidth, h = t.offsetHeight;
    t.style.zoom = Math.min(1, (W - 16) / w, (H - 16) / h).toFixed(3);
  };
  addEventListener("resize", () => setTimeout(fitTitle, 50));
  const go = () => { document.documentElement.classList.remove("intro"); if (townLocked()) toast(TOWN_LOCK_SAYS, 4200); box.classList.add("out"); setTimeout(() => box.remove(), 500); };
  box.addEventListener("click", async e => {
    const t = e.target.closest("button"); if (!t || !step) return;
    const form = box.querySelector(".pnew");
    if (t.hasAttribute("data-padset")) padSetup();   // pad.js
    else if (t.hasAttribute("data-more")) { const b = $("backup"); b.hidden = !b.hidden; t.textContent = b.hidden ? "More ▾" : "Less ▴"; fitTitle(); }
    else if (t.dataset.id) { if (!playAs(t.dataset.id)) go(); }
    else if (t.dataset.del) {
      const x = profiles.list.find(x => x.id === t.dataset.del);
      if (await ask(`Delete the test profile "${x.name}" and everything in it?`, "Delete")) { deleteProfile(x.id); if (x === profile) location.replace(location.pathname + "?intro=title"); else players(); }
    }
    else if (t.dataset.ren) {
      const x = profiles.list.find(x => x.id === t.dataset.ren), name = ((await ask("New name:", "Rename", "Cancel", x.name, PLAYER_MAX)) || "").trim().slice(0, PLAYER_MAX);
      if (name) { x.name = name; storeProfiles(); players(); syncRename(x.id, name); }
    }
    else if (t.dataset.add) { form.hidden = false; form.dataset.test = t.dataset.add === "test" ? "1" : ""; form.querySelector("input").value = t.dataset.add === "test" ? "Test " + (profiles.list.filter(x => x.test).length + 1) : ""; form.querySelector("input").focus(); }
    else if (t.classList.contains("pcancel")) form.hidden = true;
  });
  box.addEventListener("submit", e => {
    e.preventDefault();
    const name = e.target.querySelector("input").value.trim();
    if (name) playAs(addProfile(name, !!e.target.dataset.test));
  });
  const timer = setTimeout(title, 3200);
  if (q.get("intro") === "title") title();
  box.onclick = e => { if (!step) title(); };
  addEventListener("keydown", e => { if (!step) { e.preventDefault(); title(); } }, { once: true });
}
startIntro();
