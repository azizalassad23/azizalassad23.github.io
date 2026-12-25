/* Halaman utuh tanpa berkas ini. Skrip hanya menambah: ganti bahasa, gerak, dan bagian yang bisa dicoba. */
(() => {
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const EASE = "cubic-bezier(.23,1,.32,1)";
const onLang = [];

/* ---------- bahasa: teks Indonesia ada di HTML, Inggris di data-en ---------- */
let lang = "id";
try { lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lang") || "id"; } catch {}
if (lang !== "en") lang = "id";
const L = (id, en) => lang === "en" ? en : id;

/* tiap kata judul dibungkus supaya bisa naik dari balik garis */
function splitWords(el) {
 let i = 0;
 const walk = n => [...n.childNodes].forEach(c => {
  if (c.nodeType === 1) return walk(c);
  if (c.nodeType !== 3 || !c.data.trim()) return;
  const f = document.createDocumentFragment();
  c.data.split(/(\s+)/).forEach(w => {
   if (!w.trim()) return f.append(w ? " " : "");
   const a = document.createElement("span"), b = document.createElement("span");
   a.className = "kata"; b.textContent = w; b.style.setProperty("--i", i++); a.append(b); f.append(a);
  });
  c.replaceWith(f);
 });
 walk(el);
}

function setLang(first) {
 root.lang = lang;
 if (!first || lang === "en") {
  $$("[data-en]").forEach(el => { el.dataset.id0 ??= el.innerHTML; el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.id0; });
  $$("[data-en-label]").forEach(el => { el.dataset.idLabel ??= el.getAttribute("aria-label"); el.setAttribute("aria-label", L(el.dataset.idLabel, el.dataset.enLabel)); });
  $$("[data-en-alt]").forEach(el => { el.dataset.idAlt ??= el.alt; el.alt = L(el.dataset.idAlt, el.dataset.enAlt); });
  $$("[data-href-en]").forEach(el => { el.dataset.idHref ??= el.getAttribute("href"); el.setAttribute("href", L(el.dataset.idHref, el.dataset.hrefEn)); });
  document.body.dataset.titleId ??= document.title;
  document.title = L(document.body.dataset.titleId, document.body.dataset.titleEn);
 }
 $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === lang));
 /* tautan antarhalaman membawa pilihan bahasanya */
 $$('a[href*=".html"]').forEach(a => { const [p, h] = a.getAttribute("href").split("#"); a.setAttribute("href", p.split("?")[0] + (lang === "en" ? "?lang=en" : "") + (h ? "#" + h : "")); });
 $$(".h").forEach(splitWords);
 onLang.forEach(f => f());
}
$(".lang").addEventListener("click", e => {
 const b = e.target.closest("button[data-l]");
 if (!b || b.dataset.l === lang) return;
 lang = b.dataset.l;
 try { localStorage.setItem("lang", lang); } catch {}
 try { const u = new URL(location.href); lang === "en" ? u.searchParams.set("lang", "en") : u.searchParams.delete("lang"); history.replaceState(null, "", u); } catch {}
 root.classList.add("still-lang");
 setLang();
 layout();
});

/* ---------- muncul sekali saat terlihat ---------- */
const see = (els, cb, margin = "0px 0px -12% 0px") => {
 if (!("IntersectionObserver" in window)) return els.forEach(cb);
 const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); } }), {rootMargin: margin});
 els.forEach(el => io.observe(el));
};

/* ---------- pembuka: empat layar bergantian maju ke depan ---------- */
const fan = $(".fan");
if (fan) {
 let hold = false, seen = true;
 const turn = n => $$(".sc", fan).forEach(c => c.dataset.slot = (+c.dataset.slot + n) % 4);
 setInterval(() => { if (!hold && seen && !still.matches && !document.hidden) turn(1); }, 3400);
 fan.addEventListener("pointerenter", e => { hold = e.pointerType === "mouse"; });
 fan.addEventListener("pointerleave", () => { hold = false; });
 fan.addEventListener("click", e => { const c = e.target.closest(".sc"); if (c && c.dataset.slot !== "0") turn(4 - +c.dataset.slot); });
 new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(fan);
}

/* ---------- SASMA: kalimat rapor memilih dirinya sendiri dari nilai ---------- */
const rapor = $("#coba-rapor");
if (rapor) {
 const band = v => v > 90 ? "A" : v > 80 ? "B" : v > 74 ? "C" : "D";
 const stem = {
  id: {A: "Sangat baik dalam memahami tentang", B: "Cukup baik dalam memahami tentang", C: "Perlu bimbingan dalam memahami tentang"},
  en: {A: "Has shown mastery in", B: "Has shown a good understanding of", C: "Needs further practice in understanding"}
 };
 const rap = $(".rap", rapor), log = $(".log ol", rapor), msg = $(".lock p", rapor);
 const tps = $$(".tp", rapor).map((el, i) => ({el, i, input: $("input", el), last: +$("input", el).value}));
 const entries = [];
 let kind = "id", refused = false;

 const write = move => tps.forEach(({el, i, input}) => {
  const b = band(+input.value), s = `${stem[kind][b === "D" ? "C" : b]} ${kind === "en" ? el.dataset.enTp : el.dataset.id}.`;
  $("output", el).textContent = input.value;
  input.setAttribute("aria-valuetext", `${input.value}, ${L("predikat", "grade")} ${b}`);
  $$("i", el).forEach(x => x.classList.toggle("on", x.textContent === b));
  const out = rap.children[i];
  if (out.textContent === s) return;
  out.textContent = s;
  if (move && !still.matches) out.animate([{opacity: 0, filter: "blur(3px)"}, {opacity: 1, filter: "none"}], {duration: 280, easing: EASE});
 });
 const drawLog = () => {
  log.replaceChildren(...(entries.length ? entries.slice(0, 4) : [null]).map(x => {
   const li = document.createElement("li");
   if (!x) { li.style.display = "block"; li.textContent = L("Belum ada perubahan. Geser salah satu nilai.", "No changes yet. Move one of the grades."); return li; }
   [x.at, L("Anda, ", "You, ") + $("label", tps[x.i].el).textContent.toLowerCase(), `${x.a} ${L("ke", "to")} ${x.b}`].forEach(t => { const s = document.createElement("span"); s.textContent = t; li.append(s); });
   return li;
  }));
 };
 const refusal = () => { msg.textContent = refused ? L("Ditolak. Guru hanya bisa mengisi nilai mata pelajaran yang diampunya.", "Refused. Teachers can only enter grades for the subjects they teach.") : ""; };

 tps.forEach(t => {
  t.input.addEventListener("input", () => write(true));
  t.input.addEventListener("change", () => {
   if (+t.input.value === t.last) return;
   const d = new Date(), b = +t.input.value, akhir = entries[0];
   /* panah papan ketik mengubah satu angka tiap tekan; yang beruntun dicatat sebagai satu perubahan */
   if (akhir?.i === t.i && d - akhir.ms < 1500) { if (akhir.a === b) entries.shift(); else Object.assign(akhir, {b, ms: +d}); }
   else entries.unshift({i: t.i, a: t.last, b, ms: +d, at: `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`});
   t.last = b;
   drawLog();
  });
 });
 $(".lock button", rapor).addEventListener("click", () => { refused = true; refusal(); });
 $(".seg", rapor).addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  kind = b.dataset.r;
  rap.lang = kind;
  $$(".seg button", rapor).forEach(x => x.setAttribute("aria-pressed", x === b));
  write(true);
 });
 onLang.push(() => { write(); drawLog(); refusal(); });
}

/* ---------- SSO: aturan seleksi yang sama, dengan data contoh ---------- */
const sidang = $("#coba-seleksi");
if (sidang) {
 const names = {mat: ["Matematika", "Mathematics"], fis: ["Fisika", "Physics"]};
 const fresh = () => ({
  score: {mat: {A: 92, B: 88, C: 86, D: 84, E: 81, F: 79, G: 74}, fis: {C: 90, H: 87, I: 85, J: 82, K: 80, L: 78, M: 71}},
  first: {C: "mat"}, over: null, used: []
 });
 /* lima skor teratas lolos, seri di batas ikut; lolos ganda dikunci di pilihan pertama, lalu dihitung ulang */
 const hitung = st => {
  const out = {mat: new Set(), fis: new Set()}, res = {};
  for (;;) {
   for (const s in out) {
    const ada = Object.entries(st.score[s]).filter(([k]) => !out[s].has(k)).sort((a, b) => b[1] - a[1]);
    const batas = ada[4][1];
    res[s] = {batas, lolos: ada.filter(x => x[1] >= batas).map(x => x[0])};
   }
   const ganda = res.mat.lolos.filter(k => res.fis.lolos.includes(k));
   if (!ganda.length) break;
   ganda.forEach(k => out[st.first[k] === "mat" ? "fis" : "mat"].add(k));
  }
  return {...res, out};
 };
 const runs = [];
 let view = 0;
 const verdict = $(".verdict", sidang), runBox = $(".runs", sidang), why = $("#why"), whyMsg = $(".why", sidang);
 const latest = () => runs[runs.length - 1];
 const clone = st => ({score: {mat: {...st.score.mat}, fis: {...st.score.fis}}, first: {...st.first}, over: st.over, used: [...st.used]});

 const masuk = (r, st, s) => [...r[s].lolos, ...(st.over && s === "mat" ? ["G"] : [])];
 const ringkas = i => {
  if (!i) return L("C masuk lima besar di dua mapel. Sistem menguncinya di pilihan pertama, Matematika, lalu Fisika dihitung ulang tanpa C. L naik ke tempat kelima.", "C made the top five in both subjects. The system locks C to the first choice, Mathematics, then recalculates Physics without C, so L takes the fifth place.");
  const {st, r, p} = runs[i], old = runs[i - 1];
  const head = {
   f: L("Skor F diperbaiki menjadi 81.", "F’s score is corrected to 81."),
   c: L("C sekarang dikunci di Fisika, dan kedua mapel dihitung ulang.", "C is now locked to Physics, and both subjects are recalculated."),
   g: L("G lolos karena keputusan panitia, bukan karena skor. Alasannya ikut tersimpan: ", "G passes by committee decision, not by score. The reason is stored with it: ") + `“${st.over}”.`
  }[p];
  if (p === "g") return head;
  const beda = ["mat", "fis"].map(s => {
   const a = masuk(old.r, old.st, s), b = masuk(r, st, s), plus = b.filter(k => !a.includes(k)), min = a.filter(k => !b.includes(k));
   const isi = [plus.length && `${plus.join(", ")} ${L("masuk", plus.length > 1 ? "come in" : "comes in")}`, min.length && `${min.join(", ")} ${L("keluar", min.length > 1 ? "drop out" : "drops out")}`].filter(Boolean).join(", ");
   return isi && `${L(...names[s])}: ${isi}.`;
  }).filter(Boolean).join(" ");
  const seri = r.mat.lolos.length > 5 ? L(" E dan F seri persis di batas kelima, jadi keduanya lolos.", " E and F tie exactly at fifth place, so both pass.") : "";
  return `${head} ${beda}${seri}`;
 };

 function gambar(move) {
  const {st, r} = runs[view], aktif = document.activeElement, pindah = move && (runBox.contains(aktif) || aktif.matches(".pleas button"));
  $$(".board", sidang).forEach(b => {
   const s = b.dataset.s, ol = $("ol", b), rows = new Map([...ol.children].map(li => [li.dataset.k, li]));
   const top = new Map([...rows].map(([k, li]) => [k, li.getBoundingClientRect().top]));
   $("h4+p", b).textContent = `${L("Batas lolos", "Passing score")} ${r[s].batas}`;
   Object.entries(st.score[s]).sort((x, y) => y[1] - x[1]).forEach(([k, v]) => {
    const li = rows.get(k), ok = r[s].lolos.includes(k), by = st.over && s === "mat" && k === "G", lepas = r.out[s].has(k);
    li.className = by ? "by" : ok ? "ok" : "";
    $("strong", li).textContent = v;
    $("small", li).textContent = by ? L("keputusan panitia", "committee decision") : lepas ? L("dikunci di ", "locked to ") + L(...names[s === "mat" ? "fis" : "mat"]) : st.first[k] === s && ok ? L("pilihan pertama", "first choice") : ok && v === r[s].batas && r[s].lolos.length > 5 ? L("seri di batas", "tied at the line") : "";
    ol.append(li);
   });
   if (move && !still.matches) rows.forEach((li, k) => { const d = top.get(k) - li.getBoundingClientRect().top; if (d) li.animate([{transform: `translateY(${d}px)`}, {transform: "none"}], {duration: 520, easing: "cubic-bezier(.77,0,.175,1)"}); });
  });
  verdict.textContent = (view < runs.length - 1 ? L(`Anda sedang membuka kalkulasi ${view + 1}. `, `You are viewing calculation ${view + 1}. `) : "") + ringkas(view);
  runBox.replaceChildren(...runs.map((_, i) => tombol(`${L("Kalkulasi", "Calculation")} ${i + 1}`, i === view, () => { view = i; gambar(true); })), ...(runs.length > 1 ? [tombol(L("Ulangi dari awal", "Start over"), null, mulai)] : []));
  const used = latest().st.used;
  $$(".pleas li", sidang).forEach(li => { const b = $("button", li), on = used.includes(li.dataset.p); b.disabled = on; b.textContent = on ? L("Sudah dihitung", "Recalculated") : li.dataset.p === "g" ? L("Luluskan G", "Let G pass") : L("Hitung ulang", "Recalculate"); });
  /* tombol yang baru ditekan sudah diganti atau dimatikan: fokus diteruskan ke kalkulasi yang terbuka */
  if (pindah) runBox.children[view].focus({preventScroll: true});
 }
 const tombol = (teks, on, klik) => { const b = document.createElement("button"); b.type = "button"; b.textContent = teks; if (on !== null) b.setAttribute("aria-pressed", on); b.addEventListener("click", klik); return b; };
 const simpan = (p, ubah) => { const st = clone(latest().st); ubah(st); st.used.push(p); runs.push({st, r: hitung(st), p}); view = runs.length - 1; gambar(true); };
 function mulai() { const st = fresh(); runs.length = 0; runs.push({st, r: hitung(st)}); view = 0; why.value = ""; whyMsg.textContent = ""; gambar(true); }

 $("[data-p=f] button", sidang).addEventListener("click", () => simpan("f", st => { st.score.mat.F = 81; }));
 $("[data-p=c] button", sidang).addEventListener("click", () => simpan("c", st => { st.first.C = "fis"; }));
 $("#alasan").addEventListener("submit", e => {
  e.preventDefault();
  if (latest().st.used.includes("g")) return;
  const n = why.value.trim().length;
  if (n < 10) { whyMsg.textContent = L(`Ditolak basis data: alasannya baru ${n} karakter.`, `Refused by the database: the reason is only ${n} characters long.`); why.focus(); return; }
  whyMsg.textContent = "";
  simpan("g", st => { st.over = why.value.trim(); });
 });
 { const st = fresh(); runs.push({st, r: hitung(st)}); }
 onLang.push(() => { gambar(); whyMsg.textContent = ""; });
}

/* ---------- aplikasi: scroll ke bawah menggeser deretan ke samping ---------- */
const rail = $(".rail");
let dist = 0;
const duaBaris = matchMedia("(min-width:1100px) and (min-height:820px)");
const laju = () => duaBaris.matches ? .8 : .55;   /* px scroll untuk tiap px geser */
function layout() {
 const nav = $(".nav");
 root.style.setProperty("--nav", nav.offsetHeight + (parseFloat(getComputedStyle(nav).top) || 0) + "px");
 if (!rail) return;
 rail.classList.toggle("slide", !still.matches);
 const pin = rail.firstElementChild, track = $(".track", rail);
 dist = still.matches ? 0 : Math.max(track.scrollWidth - pin.clientWidth, 0);
 rail.style.setProperty("--rh", dist ? pin.offsetHeight + dist * laju() + "px" : "auto");
 geser();
}
function geser() {
 if (!dist) { if (rail) $(".track", rail).style.transform = ""; return; }
 const nav = parseFloat(getComputedStyle(root).getPropertyValue("--nav")) || 0;
 const p = Math.min(Math.max((nav - rail.getBoundingClientRect().top) / (dist * laju()), 0), 1);
 $(".track", rail).style.transform = `translateX(${(-p * dist).toFixed(1)}px)`;
}
if (rail) {
 let raf = 0;
 addEventListener("scroll", () => { raf ||= requestAnimationFrame(() => { raf = 0; geser(); }); }, {passive: true});
 /* papan ketik: panah kiri-kanan menggeser deretan lewat scroll halaman */
 $(".track", rail).addEventListener("keydown", e => {
  const d = {ArrowRight: 1, ArrowLeft: -1}[e.key];
  if (!d || !dist) return;
  e.preventDefault();
  scrollBy({top: d * 420 * laju(), behavior: "smooth"});
 });
}
let rz = 0;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
still.addEventListener("change", layout);

/* ---------- lampu jalan: 30% saat sepi, 100% saat ada yang lewat, redup lagi 12 detik kemudian ---------- */
const lampu = $(".lampu");
if (lampu) {
 const pct = $(".pct span", lampu), say = $(".stat [role=status]", lampu), pole = $(".pole", lampu);
 let left = 0, tick = 0, now = 30, raf = 0;
 const ke = v => {
  cancelAnimationFrame(raf);
  if (still.matches) { pct.textContent = now = v; return; }
  const a = now, t0 = performance.now();
  const step = t => { const p = Math.min((t - t0) / 420, 1); pct.textContent = now = Math.round(a + (v - a) * (1 - (1 - p) ** 3)); if (p < 1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
 };
 /* hitung mundurnya di luar role=status, supaya pembaca layar tidak menyebut tiap detiknya */
 const kata = () => {
  const s = left ? L("Ada yang lewat", "Someone is passing") : L("Jalan sepi, lampu cukup 30%", "The road is quiet, the lamp stays at 30%");
  if (say.textContent !== s) say.textContent = s;
  say.nextElementSibling.textContent = left ? L(`, redup lagi dalam ${left} detik`, `, dims again in ${left} seconds`) : "";
 };
 const lewat = () => {
  if (!left) {
   const a = lampu.getBoundingClientRect(), b = $(".pct", lampu).getBoundingClientRect();
   lampu.style.setProperty("--ly", b.top - a.top + b.height * .62 + "px");
   lampu.classList.add("lit"); ke(100);
  }
  if (left === 12) return;
  left = 12; kata();
  tick ||= setInterval(() => {
   left--;
   if (!left) { clearInterval(tick); tick = 0; lampu.classList.remove("lit"); ke(30); }
   kata();
  }, 1000);
 };
 $("button", pole).addEventListener("click", lewat);
 pole.addEventListener("pointermove", e => { if (e.pointerType === "mouse") lewat(); });
 onLang.push(kata);

 /* diagnosis dua sumbu */
 const zone = $(".zone", lampu), dot = $("u", zone), arus = $("#arus"), cahaya = $("#cahaya"), hasil = $(".hasil", lampu);
 const cek = (a, c) => a < 25 ? 0 : a <= 70 ? 1 : a > 130 ? 4 : c < 70 ? 3 : 2;
 const teks = () => [
  [L("Padam", "Off"), L("Arusnya di bawah 25% dari normal. Lampunya mati dan perlu didatangi.", "The current is under 25% of normal. The lamp is dead and needs a visit.")],
  [L("Arus menurun", "Current dropping"), L("Arusnya tinggal 25–70% dari normal. Lampu masih menyala, tapi sudah melemah.", "The current is down to 25–70% of normal. The lamp still works, but it is weakening.")],
  ["Normal", L("Arus dan cahayanya di dalam batas. Tidak ada yang perlu didatangi.", "Current and light are within limits. Nobody needs to go out.")],
  [L("Cahaya turun", "Light dropping"), L("Arusnya normal, tapi cahayanya di bawah 70% dari acuan. Misalnya karena kap kotor, kerusakan yang nyaris tak pernah dilaporkan.", "The current is normal but the light is under 70% of reference. A dirty cover, for example, the fault almost nobody reports.")],
  [L("Arus berlebih", "Overcurrent"), L("Arusnya di atas 130% dari normal. Perlu diperiksa sebelum merusak lampu.", "The current is over 130% of normal. It should be checked before it damages the lamp.")]
 ];
 let zona = -1;
 const nilai = bahasa => {
  const a = +arus.value, c = +cahaya.value, z = cek(a, c);
  arus.previousElementSibling.textContent = a + "%";
  cahaya.previousElementSibling.textContent = c + "%";
  dot.style.transform = `translate(${a / 160 * zone.clientWidth}px, ${(1 - c / 120) * zone.clientHeight}px)`;
  if (z === zona && !bahasa) return;
  zona = z;
  $$("i", zone).forEach((x, i) => x.classList.toggle("on", i === z));
  const [h, p] = teks()[z], b = document.createElement("b");
  b.textContent = h; hasil.replaceChildren(b, p);
 };
 arus.addEventListener("input", () => nilai());
 cahaya.addEventListener("input", () => nilai());
 const tunjuk = e => {
  const r = zone.getBoundingClientRect(), jepit = v => Math.min(Math.max(v, 0), 1);
  arus.value = Math.round(jepit((e.clientX - r.left) / r.width) * 160);
  cahaya.value = Math.round((1 - jepit((e.clientY - r.top) / r.height)) * 120);
  nilai();
 };
 zone.addEventListener("pointerdown", e => { zone.setPointerCapture(e.pointerId); tunjuk(e); });
 zone.addEventListener("pointermove", e => { if (zone.hasPointerCapture(e.pointerId)) tunjuk(e); });
 new ResizeObserver(() => nilai()).observe(zone);
 onLang.push(() => nilai(true));
}

/* ---------- ERD: pilih kunci, pasangannya menyala ---------- */
const kunci = $("#kunci");
if (kunci) kunci.addEventListener("click", e => {
 const b = e.target.closest("button");
 if (!b) return;
 $$("button", kunci).forEach(x => x.setAttribute("aria-pressed", x === b));
 $$(".erd [data-g]").forEach(x => x.classList.toggle("on", x.dataset.g === b.dataset.g));
});

/* butir kapur dipasang setelah gambarnya ada; topeng yang gagal dimuat akan menyembunyikan judul */
{ const k = new Image(); k.onload = () => root.classList.add("kapur"); k.src = "t/kapur.webp"; }

/* ---------- mulai ---------- */
$$(".h").forEach(el => { if (!el.closest(".hero")) el.classList.add("naik"); });
setLang(true);
layout();
if (document.fonts) document.fonts.ready.then(layout);
addEventListener("load", layout);
see($$(".naik"), el => el.classList.add("in"), "0px 0px -6% 0px");
see($$(".tl.tahan, .jawab.tahan"), el => el.classList.remove("tahan"), "0px 0px -22% 0px");
$$(".seq li").forEach(el => el.classList.add("tahan"));
see($$(".seq ol"), ol => $$("li", ol).forEach((li, i) => { li.style.transitionDelay = i * 130 + "ms"; li.classList.remove("tahan"); }), "0px 0px -20% 0px");

/* menu: tandai bagian yang sedang dibaca */
const links = $$('.nav .ln a[href^="#"]');
if (links.length && "IntersectionObserver" in window) {
 const mark = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = e.target.id === "sso" ? "sasma" : e.target.id;
  links.forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
 }), {rootMargin: "-45% 0px -50% 0px"});
 $$("main > section[id]").forEach(s => mark.observe(s));
}
})();
