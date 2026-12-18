// The Library: the shelf on the stage and the Books tab both open a book in the reader, a big open page over the
// game (#bookbox). The books are in books.js (BOOKS), made from the storybook's text by make-books.js.
// save.library: at {book: the chapter you were on}, done {book: 1 when you've reached the end}, size (of the words), book (the last one).
save.library = { at: {}, done: {}, size: 22, book: 0, ...save.library };
const BOOK_SIZES = [17, 19, 22, 26, 30];
let reading = null;   // {b: which book, c: which chapter}
const bookOf = () => BOOKS[save.library.book] ? save.library.book : 0;
// Each cover's picture, on a 200 x 280 board.
const COVER_ART = [
  h => `<path d="M42,212 Q34,104 100,96 Q166,104 158,212Z" fill="#0f2a1f"/><path d="M58,124 L36,70 L80,102Z M142,124 L164,70 L120,102Z" fill="#0f2a1f"/><path d="M62,98 L58,58 L80,78 L100,48 L120,78 L142,58 L138,98Z" fill="#f2c230" stroke="#7a5608" stroke-width="3"/><ellipse cx="78" cy="142" rx="15" ry="9" fill="#fff"/><ellipse cx="122" cy="142" rx="15" ry="9" fill="#fff"/><path d="M60,172 Q100,196 140,172 l-8,14 l-10,-5 l-9,13 l-10,-8 l-9,9 l-10,-11 l-9,6Z" fill="#fff"/><path d="M50,210 Q80,184 104,206 T160,204" stroke="${h}" stroke-width="9" fill="none" opacity=".7" stroke-linecap="round"/>`,
  h => `<circle cx="100" cy="104" r="52" fill="${h}"/><circle cx="88" cy="94" r="9" fill="#000" opacity=".18"/><circle cx="122" cy="118" r="13" fill="#000" opacity=".18"/><path d="M22,212 Q34,150 72,156 L62,122 L92,148 H108 L138,122 L128,156 Q166,150 178,212Z" fill="#170a12"/><path d="M76,172 l20,8 l-20,8Z M124,172 l-20,8 l20,8Z" fill="#ffd23f"/><path d="M70,200 l8,-10 l8,10 l8,-10 l8,10 l8,-10 l8,10 l8,-10 l6,10" stroke="#fff" stroke-width="4" fill="none"/>`,
  () => [["#3fa0ff", 52, 0], ["#ff6a3c", 148, 0], ["#8a6ad6", 100, -34]].map(([c, x, y]) => `<g transform="translate(${x} ${140 + y})"><path d="M-34,50 Q-40,-6 -10,-20 L-26,-50 L2,-28 L22,-52 L20,-18 Q42,0 34,50Z" fill="${c}" stroke="#0d0a1c" stroke-width="4"/><path d="M-14,2 l14,5 l-12,6Z M18,2 l-12,5 l10,6Z" fill="#fff"/><path d="M-10,28 h20" stroke="#0d0a1c" stroke-width="4"/></g>`).join(""),
  h => `<circle cx="100" cy="126" r="60" fill="${h}" opacity=".25"/>${Array.from({ length: 12 }, (_, i) => `<path d="M94,74 L100,40 L106,74Z" fill="${h}" transform="rotate(${i * 30} 100 126)"/>`).join("")}<circle cx="100" cy="126" r="46" fill="#05030c" stroke="${h}" stroke-width="5"/><path d="M76,126 Q100,104 124,126 Q100,148 76,126Z" fill="#e0301a"/><ellipse cx="100" cy="126" rx="5" ry="15" fill="#05030c"/><path d="M20,212 L58,170 L84,200 L120,160 L180,212Z" fill="#1a1230"/>`,
  h => `<path d="M46,190 L38,92 L72,124 L100,74 L128,124 L162,92 L154,190Z" fill="#f2c230" stroke="#7a5608" stroke-width="5" stroke-linejoin="round"/><path d="M64,158 Q100,124 136,158 Q100,192 64,158Z" fill="#fff" stroke="#3a1a08" stroke-width="4"/><circle cx="100" cy="158" r="14" fill="${h}"/><ellipse cx="100" cy="158" rx="4" ry="13" fill="#1a0a04"/>${[[38, 88], [100, 70], [162, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e04848" stroke="#7a5608" stroke-width="3"/>`).join("")}`,
  h => `<path d="M100,52 L138,108 L118,206 H82 L62,108Z" fill="${h}" stroke="#1a1030" stroke-width="5" stroke-linejoin="round"/><path d="M62,108 H138 M100,52 L88,108 L100,206 L112,108Z" stroke="#1a1030" stroke-width="3" fill="#fff" fill-opacity=".35"/><path d="M104,96 l-10,26 l14,12 l-12,28 l10,20" stroke="#1a1030" stroke-width="5" fill="none"/>${[[40, 84], [160, 96], [44, 166], [158, 172]].map(([x, y]) => star(x, y, 9, "#fff")).join("")}`,
  h => `<path d="M92,212 Q96,170 78,140 L88,134 L98,156 L100,120 H108 L108,154 L124,130 L132,138 Q108,168 112,212Z" fill="#7a4d2a" stroke="#2a180a" stroke-width="3"/>${[[100, 84, 36], [64, 112, 28], [138, 110, 28], [80, 72, 24], [124, 70, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2c230"/>`).join("")}${[[92, 78], [116, 92], [68, 108], [138, 108], [104, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff6c8"/>`).join("")}<path d="M30,206 Q60,176 74,196 Q86,214 120,198 Q150,184 170,206" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M170,206 l-4,-20 l18,10Z" fill="${h}"/>`,
];
// A title broken into short lines for the cover.
const titleLines = (t, most) => t.split(" ").reduce((L, w) => { const l = L.at(-1); if (l && (l + " " + w).length <= most) L[L.length - 1] = l + " " + w; else L.push(w); return L; }, []);
function coverArt(i) {
  const B = BOOKS[i], h = B.hue, T = titleLines(B.title, 16), fs = 17;
  return `<svg viewBox="0 0 200 280" width="100%" height="100%"><rect x="2" y="2" width="196" height="276" rx="9" fill="${shade(h, .3)}" stroke="${shade(h, .18)}" stroke-width="4"/><rect x="4" y="4" width="15" height="272" rx="5" fill="#000" opacity=".3"/><rect x="27" y="11" width="162" height="258" rx="5" fill="none" stroke="${h}" stroke-width="2.5" opacity=".8"/>
    <g transform="translate(8 -12)">${COVER_ART[i] ? COVER_ART[i](h) : ""}</g><text y="220" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${fs}" fill="#fff">${T.map((l, n) => `<tspan x="108" dy="${n ? fs + 1 : 0}">${esc(l)}</tspan>`).join("")}</text><text x="108" y="30" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="14" fill="${h}">Book ${i + 1}</text></svg>`;
}
// The stage: shelves full of books, with these seven on the lower one and the chosen one on a stand.
function drawLibrary() {
  const at = bookOf(), L = save.library;
  const spines = (y, h, seed) => { let x = 14, s = ""; for (let i = 0; x < 528; i++) { const w = 13 + srnd(i + seed) * 15, t = h * (.68 + srnd(i + seed + 40) * .3);
    s += `<rect x="${x.toFixed(1)}" y="${(y - t).toFixed(1)}" width="${w.toFixed(1)}" height="${t.toFixed(1)}" rx="2" fill="${["#7a2f3a", "#2f5a7a", "#3a6a46", "#8a6a2f", "#5a3f7a", "#4a4a5a"][Math.floor(srnd(i + seed + 80) * 6)]}" stroke="#1c1220" stroke-width="2"/><path d="M${x.toFixed(1)},${(y - t + 11).toFixed(1)} h${w.toFixed(1)}" stroke="#f2c230" stroke-width="2" opacity=".6"/>`; x += w + 1.5; } return s; };
  $("stage").style.background = "#3a2418";
  $("nametag").textContent = `📚 Book ${at + 1}: ${BOOKS[at].title}`;
  $("librarypad").innerHTML = `<svg viewBox="0 0 560 480" width="560" height="480"><rect width="560" height="480" fill="#4a2e1c"/>${[132, 268].map((y, i) => `<rect x="6" y="${y - 104}" width="548" height="104" fill="#2a180f"/>${i ? "" : spines(y, 84, 11)}<rect x="0" y="${y}" width="560" height="15" fill="#8a5a34" stroke="#2a180f" stroke-width="3"/>`).join("")}
    <rect y="283" width="560" height="197" fill="#33203a"/><ellipse cx="280" cy="478" rx="270" ry="66" fill="#7a2f3a"/><ellipse cx="280" cy="478" rx="236" ry="50" fill="none" stroke="#f2c230" stroke-width="4"/>
    <path d="M196,440 L180,480 H380 L364,440Z" fill="#8a5a34" stroke="#2a180f" stroke-width="4"/><path d="M190,432 H370 V448 H190Z" fill="#a06a3c" stroke="#2a180f" stroke-width="4"/>
    ${[[60, 410], [500, 410]].map(([x, y]) => `<circle cx="${x}" cy="${y - 62}" r="62" fill="#ffd97a" opacity=".16"/><path d="M${x - 5},${y - 44} h10 v84 h-10Z" fill="#a87a12"/><path d="M${x - 24},${y + 40} h48 v9 h-48Z" fill="#a87a12"/><rect x="${x - 8}" y="${y - 66}" width="16" height="24" fill="#f4f2ea"/><path d="M${x - 8},${y - 68} q-3,-20 8,-30 q12,10 8,30Z" fill="#ffb24a" class="tflame"/>`).join("")}</svg>
    <div class="shelf">${BOOKS.map((B, i) => `<button class="spine${i === at ? " on" : ""}" data-book="${i}" style="--h:${B.hue}" title="${esc(B.title)}"><b>${i + 1}</b><span>${L.done[i] ? "⭐" : "👑"}</span></button>`).join("")}</div>
    <button class="onstand" data-read="${at}" title="Read it">${coverArt(at)}</button>`;
}
const chapterNo = (b, c) => { const C = BOOKS[b].chapters; return C[c].next || C[c].name === "Long ago…" ? 0 : c + (C[0].name === "Long ago…" ? 0 : 1); };
function booksPanel() {
  const L = save.library;
  return `<p class="ptip">The King of the Mythical Creature Kingdom: seven books of monsters, dragons and one very brave girl called Lily. Tap a book to read it.</p><div class="books">${BOOKS.map((B, i) => { const at = L.at[i] || 0;
    return `<button class="bookcard${i === bookOf() ? " on" : ""}" data-read="${i}" style="--h:${B.hue}"><span class="bcover">${coverArt(i)}</span><span class="bname">${esc(B.tag)}</span><span class="bat">${L.done[i] ? "⭐ Finished" : at ? `🔖 Part ${at + 1} of ${B.chapters.length}` : "Start reading"}</span></button>`; }).join("")}</div>`;
}
function libraryClick(e) {
  const r = e.target.closest("[data-read]"), b = e.target.closest("[data-book]");
  if (r) openBook(+r.dataset.read);
  else if (b) { save.library.book = +b.dataset.book; store(); render(); }
}
$("librarypad").addEventListener("click", libraryClick);
function librarySurprise() { let i; do i = Math.floor(Math.random() * BOOKS.length); while (i === bookOf()); save.library.book = i; store(); render(); }

// --- The reader -----------------------------------------------------------------------------------------------------
// Capitals are how the story shouts: a line all in capitals is drawn big, and names in capitals are bold.
const isShout = s => { const l = s.replace(/[^A-Za-z]/g, ""); return l.length >= 5 && l === l.toUpperCase(); };
const bookLine = s => isShout(s) ? `<p class="shout">${esc(s)}</p>` : /^\d+\.\s+[A-Z]/.test(s) || s.length < 40 && /:$/.test(s) ? `<p class="blead">${esc(s.replace(/^\d+\.\s+/, ""))}</p>`
  : `<p>${esc(s).replace(/\b[A-Z][A-Z']+(?:\s+[A-Z][A-Z']*)*\b/g, w => w.length > 2 ? `<b>${w}</b>` : w)}</p>`;
function openBook(b, c = save.library.done[b] ? 0 : save.library.at[b] || 0) {
  save.library.book = b; reading = { b, c: Math.min(c, BOOKS[b].chapters.length - 1) };
  let d = $("bookbox");
  if (!d) {
    d = document.createElement("dialog"); d.id = "bookbox"; document.body.append(d);
    d.addEventListener("click", e => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.turn) turnPage(+t.dataset.turn);
      else if (t.dataset.chap) showPage(+t.dataset.chap);
      else if (t.dataset.size) bookSize(+t.dataset.size);
      else if ("list" in t.dataset) d.classList.toggle("contents");
      else if (t.dataset.nextbook) openBook(+t.dataset.nextbook, 0);
      else if ("padclose" in t.dataset) d.close();
    });
    d.addEventListener("close", () => { reading = null; if (area === "Library") render(); });
    d.addEventListener("keydown", e => { if (e.key === "ArrowRight") turnPage(1); else if (e.key === "ArrowLeft") turnPage(-1); else return; e.preventDefault(); });
  }
  const B = BOOKS[b]; d.style.setProperty("--h", B.hue); d.classList.remove("contents");
  d.innerHTML = `<div class="bktop"><b>Book ${b + 1}: ${esc(B.title)}</b><span><button class="big" data-list>📑 Chapters</button><button class="big" data-size="-1" title="Smaller words">A−</button><button class="big" data-size="1" title="Bigger words">A+</button><button class="big" data-padclose title="Close the book">✕</button></span></div>
    <div class="bkpage"><div class="bktext" id="bktext" tabindex="-1"></div><div class="bklist">${B.chapters.map((ch, i) => `<button class="big" data-chap="${i}">${chapterNo(b, i) ? chapterNo(b, i) + ". " : ""}${esc(ch.name)}</button>`).join("")}</div></div>
    <div class="bkfoot"><button class="big" data-turn="-1">◀ Back</button><span id="bkat"></span><button class="big go" data-turn="1">Next ▶</button></div>`;
  if (!d.open) d.showModal();
  showPage(reading.c);
}
function showPage(c) {
  const { b } = reading, B = BOOKS[b], C = B.chapters[c], n = chapterNo(b, c), last = c === B.chapters.length - 1;
  reading.c = c; save.library.at[b] = c; if (last) save.library.done[b] = 1; store();
  $("bookbox").classList.remove("contents");
  $("bktext").style.fontSize = save.library.size + "px";
  $("bktext").innerHTML = `${n ? `<p class="bkn">Chapter ${n}</p>` : ""}<h2>${esc(C.name)}</h2>${C.text.map(bookLine).join("")}${last && BOOKS[b + 1] ? `<p class="bknext"><button class="big go" data-nextbook="${b + 1}">📖 Read Book ${b + 2}: ${esc(BOOKS[b + 1].title)}</button></p>` : ""}`;
  $("bktext").scrollTop = 0; $("bktext").focus({ preventScroll: true });
  $("bkat").textContent = `${c + 1} of ${B.chapters.length}`;
  const [prev, next] = $("bookbox").querySelectorAll(".bkfoot button"); prev.disabled = !c; next.textContent = last ? "✔ The end" : "Next ▶";
  $("bookbox").querySelectorAll("[data-chap]").forEach((el, i) => el.classList.toggle("on", i === c));
}
function turnPage(step) {
  if (!reading) return;
  const c = reading.c + step;
  if (c >= BOOKS[reading.b].chapters.length) return $("bookbox").close();
  if (c >= 0) showPage(c);
}
function bookSize(step) {
  const i = BOOK_SIZES.indexOf(save.library.size), v = BOOK_SIZES[Math.max(0, Math.min(BOOK_SIZES.length - 1, (i < 0 ? 2 : i) + step))];
  save.library.size = v; store(); $("bktext").style.fontSize = v + "px";
}

// The Library on the map, with its front door at (0, 0).
BUILDING_ART.library = () => `<rect x="-130" y="-230" width="260" height="230" fill="${bc("library", "wall", "#b85a46")}" ${ol()}/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M-130,${-24 * i - 24} h260" stroke="${shade(bc("library", "wall", "#b85a46"), .82)}" stroke-width="2"/>`).join("")}
    <path d="M-145,-230 L0,-292 L145,-230Z" fill="${bc("library", "roof", "#6b3f2a")}" ${ol()}/>${signBoard(-224, 180, "LIBRARY", "#fff4e0", "#6b3f2a", 20)}
    ${[-88, 88].map(x => `<path d="M${x - 26},-60 v-70 a26,26 0 0,1 52,0 v70Z" fill="#9fd8f0" ${ol(undefined, 3)}/><path d="M${x - 20},-70 h40 M${x - 20},-100 h40" stroke="#8a5a36" stroke-width="5"/>${[0, 1, 2, 3].map(i => `<rect x="${x - 18 + i * 9}" y="-92" width="7" height="20" fill="${["#e04848", "#3f7be0", "#ffd54a", "#3fae5a"][i]}"/>`).join("")}`).join("")}
    <path d="M-34,0 v-90 a34,30 0 0,1 68,0 v90Z" fill="#3a3f8f" ${ol()}/><path d="M0,-120 V0" stroke="#2a2550" stroke-width="3"/>`;
