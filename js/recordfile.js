// The Record Store's files: a record as a music file (.wav, which everything can play) and its cover as a picture (.png).
// Nothing is recorded as it plays: the whole tune is worked out again, faster than it would play, by the same recStep and recChain.

// How many bars go in the file: in eights, so the tune and its chords come round to the end, and as near a minute as that allows.
const recBars = L => Math.max(8, Math.round(60 / (240 / recBpm(L)) / 8) * 8);
// The sound itself: the bars, two seconds for the last notes and echoes, with the last two bars fading out, and as loud as it goes
// without crackling.
async function recRender(L) {
  const SR = 44100, bar = 240 / recBpm(L), bars = recBars(L), end = .05 + bars * bar, ac = new OfflineAudioContext(2, Math.ceil((end + 2) * SR), SR), dry = ac.createBuffer(1, ac.length, SR), all = dry.getChannelData(0);
  // The notes first, two bars at a time and added up (a browser gets slower and slower with every note it has been given), then the effect.
  for (let b = 0; b < bars; b += 2) {
    const at = Math.round(b * bar * SR), bit = new OfflineAudioContext(1, Math.ceil((2 * bar + 3) * SR), SR);
    for (let n = 0; n < 32; n++) recStep(bit, bit.destination, L, b * 16 + n, .05 + n * bar / 16);
    const x = (await bit.startRendering()).getChannelData(0); for (let i = 0; i < x.length && at + i < all.length; i++) all[at + i] += x[i];
  }
  const src = ac.createBufferSource(); src.buffer = dry; src.connect(recChain(ac, L.fx).inn); src.start();
  const b = await ac.startRendering(), sides = [b.getChannelData(0), b.getChannelData(1)], from = (end - 2 * bar) * SR; let top = 0;
  for (const x of sides) for (let i = 0; i < x.length; i++) { if (i > from) x[i] *= Math.max(0, 1 - (i - from) / (x.length - from)) ** 1.5; top = Math.max(top, Math.abs(x[i])); }
  for (const x of sides) for (let i = 0; i < x.length; i++) x[i] *= top ? .89 / top : 0;
  return { sides: sides[0].every((v, i) => v === sides[1][i]) ? [sides[0]] : sides, SR };
}
// Sound into a .wav file; both ears the same goes in once, which halves it.
function recWav({ sides, SR }) {
  const C = sides.length, n = sides[0].length, v = new DataView(new ArrayBuffer(44 + n * C * 2)), word = (at, s) => { for (let i = 0; i < 4; i++) v.setUint8(at + i, s.charCodeAt(i)); };
  word(0, "RIFF"); v.setUint32(4, 36 + n * C * 2, true); word(8, "WAVE"); word(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, C, true); v.setUint32(24, SR, true); v.setUint32(28, SR * C * 2, true); v.setUint16(32, C * 2, true); v.setUint16(34, 16, true); word(36, "data"); v.setUint32(40, n * C * 2, true);
  for (let i = 0, at = 44; i < n; i++) for (let c = 0; c < C; c++, at += 2) v.setInt16(at, Math.max(-1, Math.min(1, sides[c][i])) * 32767, true);
  return new Blob([v.buffer], { type: "audio/wav" });
}
// The cover, 1200 across. A picture inside a picture can't use the game's fonts, so the name is written on afterwards.
async function recCoverPng(L, name) {
  const svg = recCover(L, name).replace(/<text[\s\S]*?<\/text>/, "").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" '), im = new Image();
  im.src = "data:image/svg+xml," + encodeURIComponent(svg); await im.decode(); await document.fonts.load("26px Bangers");
  const c = document.createElement("canvas"); c.width = c.height = 1200; const x = c.getContext("2d"), t = (name || REC_STYLE[L.style].name).toUpperCase(); x.drawImage(im, 0, 0, 1200, 1200);
  x.scale(6, 6); x.translate(100, 189); x.font = "26px Bangers, sans-serif"; x.fillStyle = "#fff"; x.textAlign = "center"; const w = x.measureText(t).width; if (t.length > 13 || w > 184) x.scale(184 / w, 1); x.fillText(t, 0, 0);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error("no picture")), "image/png"));
}
const recFileName = (name, end) => ((name || "My record").replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/^[. ]+|[. ]+$/g, "") || "My record") + end;

// --- The buttons, on the Listen tab ------------------------------------------------------------------------------------------
let recSaving = "";
const recFileRow = () => `<h3>Keep it outside the game</h3><div class="brow">${[["music", "🎵 Save as a music file"], ["cover", "🖼️ Save the cover picture"]].map(([k, t]) => `<button class="tbtn" data-recfile="${k}"${recSaving ? " disabled" : ""}>${recSaving === k ? "⏳ Making it…" : t}</button>`).join("")}</div><p class="ptip">They go in your downloads. The music is about a minute long, and plays on phones, tablets and computers.</p>`;
async function recFile(kind) {
  if (recSaving) return; recSaving = kind; const L = { ...save.record }, name = save.records[save.editingRecord]?.name || ""; render();
  await new Promise(r => setTimeout(r, 60));   // so the button changes first
  try {
    if (kind === "music") saveFile(recWav(await recRender(L)), recFileName(name, ".wav")); else saveFile(await recCoverPng(L, name), recFileName(name, " cover.png"));
    toast(kind === "music" ? "🎵 Your music file is in your downloads!" : "🖼️ Your cover is in your downloads!", 3200);
  } catch (e) { toast("That didn't work here. Try it on a computer, a phone or a tablet.", 3600); }
  recSaving = ""; if (area === "Records") render();
}
