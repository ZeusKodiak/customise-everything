// "More below": a sign at the bottom of the choices whenever there are more to scroll down to, in every building, on the maps' 🎨 panels and
// in the shelf of saved ones. Tapping it scrolls. The names here start with more.
const moreLeft = el => el.scrollHeight - el.scrollTop - el.clientHeight;
// What can be scrolled just now: { box: the sign goes at the bottom middle of this, left: how much more there is, by(y): scroll it }.
function moreWhere() {
  if (document.querySelector("dialog[open]") || document.documentElement.classList.contains("intro")) return [];
  const own = el => ({ box: el.getBoundingClientRect(), left: moreLeft(el), by: y => el.scrollBy({ top: y, behavior: "smooth" }) }), out = [];
  if (document.body.classList.contains("intown")) { const p = $("townpanel"); return p && p.getClientRects().length ? [own(p)] : []; }
  const page = document.scrollingElement, r = $("options").getBoundingClientRect(), last = $("options").lastElementChild?.getBoundingClientRect();
  if (last && r.width) out.push({ box: { left: r.left, width: r.width, bottom: innerHeight }, left: Math.min(moreLeft(page), last.bottom - innerHeight), by: y => page.scrollBy({ top: y, behavior: "smooth" }) });
  const g = $("gallery"); if (g && g.getClientRects().length && getComputedStyle(g).overflowY === "auto") out.push(own(g)); return out;
}
let moreNow = [];
function moreCheck() {
  const z = +document.documentElement.style.zoom || 1, all = moreWhere(); moreNow = all;
  for (let i = 0; i < 2; i++) {
    let e = $("more" + i); if (!e) { e = document.createElement("div"); e.id = "more" + i; e.className = "more"; e.textContent = "▼ More below"; e.onclick = () => { const w = moreNow[i]; w?.by((Math.min(w.box.height || innerHeight, innerHeight) * .7) / (+document.documentElement.style.zoom || 1)); }; document.body.append(e); }
    const w = all[i], on = !!w && w.left > 26 && w.box.bottom <= innerHeight + 2; e.classList.toggle("on", on); if (on) { e.style.left = (w.box.left + w.box.width / 2) / z + "px"; e.style.top = w.box.bottom / z + "px"; }
  }
}
addEventListener("scroll", moreCheck, { capture: true, passive: true }); addEventListener("resize", moreCheck);
setInterval(moreCheck, 400);   // and whenever anything's been drawn again
