const $ = s => document.querySelector(s);
const WA = '<svg class="ico" aria-hidden="true"><use href="#wa"/></svg>';
const icona = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
let lista = [];
try { lista = JSON.parse(localStorage.getItem("duestelle-lista") || "[]"); } catch {}

/* ---------- Come si leggono gli articoli ---------- */
const euro = p => p.prezzo ? p.prezzo.toLocaleString("it-IT", {useGrouping: "always"}) + "\u00a0€" + (p.cad ? " l'uno" : "") : "Da chiedere";
const nuovo = p => (p.cond || "").startsWith("Nuovo");
const titolo = p => p.nome.toLowerCase().includes(p.marca.toLowerCase()) ? p.nome : `${p.marca} ${p.nome}`;
const vesteTesto = p => p.veste ? (/^[\dSMLX]/.test(p.veste) ? "veste " : "vestibilità ") + p.veste : "";
const trova = id => PRODOTTI.find(p => p.id === id);
const TIPI = {scarpe: "Scarpe", abbigliamento: "Abbigliamento", accessori: "Borse e accessori"};
const LATI = {archive: ["Archive", "Bergamo"], resell: ["Resell", "Milano"]};
const TAGLIE_VESTITI = ["XS", "S", "M", "L", "XL", "XXL"];
// Foto ritagliata per prima, poi la foto originale e le altre angolazioni
function galleria(p) {
  const f = Array.from({length: p.immagini ? p.immagini.length : p.foto || 1}, (_, i) => indirizzoFoto(p, i + 1));
  if (!p.immagini && RITAGLIATE.has(p.id)) f.splice(1, 0, `foto/${p.id}.webp`);
  return f.length ? f : [SENZA_FOTO];
}

/* ---------- WhatsApp ---------- */
const linkWa = t => `https://wa.me/${CONTATTI.whatsapp}?text=${encodeURIComponent(t)}`;
const rigaMsg = p => `${titolo(p)}${p.taglia ? `, taglia ${p.taglia}` : ""}${p.prezzo ? `, ${euro(p)}` : ""}`;
const msgArticolo = p => p.venduto ? `Ciao! Ho visto che ${rigaMsg({...p, prezzo: 0})} è venduto. Mi scrivi se arriva qualcosa di simile?` : `Ciao! Mi interessa: ${rigaMsg(p)}. ${p.prezzo ? "È ancora disponibile?" : "È disponibile? Quanto costa?"}`;
function msgLista() {
  const l = lista.map(trova).filter(p => p && !p.venduto), tot = l.reduce((s, p) => s + (p.prezzo || 0), 0);
  if (!l.length) return "Ciao! Ho visto il sito DueStelle e cerco: ";
  if (l.length === 1) return msgArticolo(l[0]);
  return `Ciao! Mi interessano:\n${l.map(p => "- " + rigaMsg(p)).join("\n")}\n${tot ? `Totale ${tot.toLocaleString("it-IT", {useGrouping: "always"})}\u00a0€${l.some(p => !p.prezzo) ? " più quelli da chiedere" : ""}. ` : ""}Sono ancora disponibili?`;
}
const scriviPer = n => n > 1 ? `Scrivi per ${n} articoli` : n ? "Scrivi per questo articolo" : "Scrivi su WhatsApp";

/* ---------- Indirizzo della pagina: così il tasto Indietro funziona ---------- */
const CAMPI = ["lato", "taglia", "tipo", "marca", "stato", "cerca", "ordine"];
let v = {};
function leggi() {
  const [dove, q] = location.hash.replace(/^#\/?/, "").split("?"), u = new URLSearchParams(q);
  v = {catalogo: dove === "catalogo"};
  for (const c of CAMPI) v[c] = u.get(c) || "";
  // Un indirizzo scritto male non deve bloccare la pagina: i valori che non esistono si ignorano
  const valido = {lato: x => Object.hasOwn(LATI, x), tipo: x => Object.hasOwn(TIPI, x), marca: x => PRODOTTI.some(p => p.marca === x),
    taglia: x => /^(\d{2}(\.5)?|X{0,2}[SL]|M)$/.test(x), stato: x => ["nuovo", "usato"].includes(x), ordine: x => ["su", "giu"].includes(x)};
  for (const c in valido) if (v[c] && !valido[c](v[c])) v[c] = "";
}
const indirizzo = s => { const u = new URLSearchParams(); for (const c of CAMPI) if (s[c]) u.set(c, s[c]); const q = u.toString(); return "#/catalogo" + (q ? "?" + q : ""); };
function cambia(s) { Object.assign(v, s); history.replaceState(history.state, "", indirizzo(v)); qui = location.hash; disegna(); }

/* ---------- Filtri ---------- */
const perLato = l => PRODOTTI.filter(p => !l || p.lato === l);
const semplice = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/(\d),(\d)/g, "$1.$2");
// Un numero cercato deve essere preciso: "jordan 4" trova le Jordan 4, non tutte le Jordan taglia 44
function corrisponde(p, parole) {
  const testo = semplice(`${titolo(p)} ${p.marca} ${TIPI[p.tipo]} ${LATI[p.lato][0]} ${p.taglia || ""}`), pezzi = testo.split(/[^a-z0-9.]+/).concat(p.numeri.map(n => semplice(String(n)))), unito = testo.replace(/\s+/g, "");
  return parole.every(w => /^(\d+(\.\d+)?|x{0,2}[sl]|m)$/.test(w) ? pezzi.includes(w) : testo.includes(w) || unito.includes(w));
}
function filtrati(s = v) {
  const parole = semplice(s.cerca).split(/\s+/).filter(Boolean);
  const r = perLato(s.lato).filter(p => (!s.taglia || p.numeri.map(String).includes(s.taglia)) && (!s.tipo || p.tipo === s.tipo) && (!s.marca || p.marca === s.marca)
    && (!s.stato || (p.cond && nuovo(p) === (s.stato === "nuovo"))) && corrisponde(p, parole));
  if (!s.ordine) r.sort((a, b) => debole(a) - debole(b)); // in evidenza: prima gli articoli con una bella foto
  if (s.ordine) r.sort((a, b) => !a.prezzo ? 1 : !b.prezzo ? -1 : s.ordine === "su" ? a.prezzo - b.prezzo : b.prezzo - a.prezzo);
  return r.sort((a, b) => !!a.venduto - !!b.venduto); // i venduti sempre in fondo
}
function taglie(l) {
  const t = [...new Set(perLato(l).filter(p => !p.venduto).flatMap(p => p.numeri))];
  return [...t.filter(n => typeof n === "number").sort((a, b) => a - b), ...TAGLIE_VESTITI.filter(x => t.includes(x))].map(String);
}
const marche = l => { const n = {}; perLato(l).filter(p => !p.venduto).forEach(p => n[p.marca] = (n[p.marca] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b)); };
const attivi = () => ["taglia", "tipo", "marca", "stato"].filter(c => v[c]).length;

const debole = p => !p.immagini && FOTO_DA_RIFARE.includes(p.id); // foto da rifare: vanno in fondo

/* ---------- Schede articolo ---------- */
const misura = p => [p.taglia && "Taglia " + p.taglia, vesteTesto(p)].filter(Boolean).join(", ");
const cuore = (p, c = "") => `<button class="salva ${c}" data-salva="${p.id}" aria-pressed="${lista.includes(p.id)}" aria-label="Metti in lista ${titolo(p)}"><i>${icona("cuore")}</i></button>`;
const carta = (p, presto) => `<article class="carta${p.venduto ? " venduto" : ""}">
  <button class="apri" data-id="${p.id}"><img src="${indirizzoFoto(p)}" alt="" width="720" height="720" ${presto ? "" : 'loading="lazy"'} decoding="async">
  <span class="stato${nuovo(p) ? " nuovo" : ""}">${!p.cond ? "Condizioni da chiedere" : /^\d/.test(p.cond) ? "Usato, " + p.cond : p.cond}</span>
  <span class="modello">${titolo(p)}</span>${misura(p) ? `<span class="misura">${misura(p)}</span>` : ""}
  <span class="prezzo">${p.venduto ? "Venduto" : p.prezzo ? euro(p) : "Prezzo da chiedere"}</span></button>${cuore(p)}</article>`;

function fila(nome, scelta, dove, presto) {
  const r = PRODOTTI.filter(p => !p.venduto && scelta(p)); if (!r.length) return "";
  const belle = [...r.filter(p => !debole(p)), ...r.filter(debole)].slice(0, 8);
  return `<section class="blocco largo-max"><div class="capo-fila"><h2>${nome}</h2><a href="${indirizzo(dove)}" aria-label="Vedi tutto: ${nome}">Vedi tutto</a></div><div class="fila">${belle.map((p, i) => carta(p, presto && i < 3)).join("")}</div></section>`;
}

/* ---------- La ruota delle taglie, in apertura ---------- */
const inTaglia = n => PRODOTTI.filter(p => !p.venduto && p.numeri.map(String).includes(n));
const quanti = n => n === 1 ? "1 articolo" : `${n} articoli`;
const gruppi = () => { const t = taglie(); return {scarpe: t.filter(n => /^\d/.test(n)), vestiti: t.filter(n => !/^\d/.test(n))}; };
const piuFornita = t => t.reduce((a, b) => inTaglia(b).length > inTaglia(a).length ? b : a, t[0]); // la ruota parte da qui
const RUOTA = `<div class="apertura nero"><h1 class="forte">Che numero porti?</h1>
  <div class="interruttore" role="group" aria-label="Cosa cerchi"><button data-gruppo="scarpe" aria-pressed="true">Scarpe</button><button data-gruppo="vestiti" aria-pressed="false">Vestiti</button></div>
  <div class="ruota"><button class="freccia" data-passo="-1" aria-label="Taglia precedente">${icona("destra")}</button><div class="nastro" tabindex="0" role="group" aria-label="Scorri le taglie"></div><button class="freccia" data-passo="1" aria-label="Taglia successiva">${icona("destra")}</button></div>
  <div class="ruota-foto"></div><a class="azione" aria-live="polite"></a></div>`;
let ruotaScelta = {}; // ricorda la taglia quando si torna indietro
function avviaRuota(dove) {
  const nastro = dove.querySelector(".nastro"), vai = dove.querySelector(".apertura > .azione"), quadro = dove.querySelector(".ruota-foto");
  let voci = [], ora = -1;
  const centra = (i, dolce = true) => { const b = voci[Math.max(0, Math.min(voci.length - 1, i))]; if (b) nastro.scrollTo({left: b.offsetLeft + b.offsetWidth / 2 - nastro.clientWidth / 2, behavior: dolce && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant"}); };
  const guarda = () => {
    if (!voci.length || !nastro.clientWidth) return;
    const meta = nastro.scrollLeft + nastro.clientWidth / 2;
    let i = 0, min = Infinity;
    voci.forEach((b, k) => { const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - meta); b.style.setProperty("--k", Math.max(0, 1 - d / b.offsetWidth).toFixed(3)); if (d < min) { min = d; i = k; } });
    if (i === ora) return;
    ora = i; const n = voci[i].dataset.numero, r = inTaglia(n);
    voci.forEach((b, k) => b.setAttribute("aria-pressed", k === i)); ruotaScelta.numero = n;
    vai.href = indirizzo({taglia: n}); vai.textContent = `Guarda ${quanti(r.length)}`;
    quadro.innerHTML = [...r].sort((a, b) => debole(a) - debole(b)).slice(0, 4).map(p => `<button class="foto-taglia" data-id="${p.id}" aria-label="${titolo(p)}"><img src="${indirizzoFoto(p)}" alt="" width="640" height="640"></button>`).join("");
  };
  const riempi = g => {
    const t = gruppi()[g], prima = t.includes(ruotaScelta.numero) ? ruotaScelta.numero : piuFornita(t); ora = -1; ruotaScelta.gruppo = g;
    dove.querySelectorAll("[data-gruppo]").forEach(x => x.setAttribute("aria-pressed", x.dataset.gruppo === g));
    nastro.innerHTML = t.map(n => `<button class="forte" data-numero="${n}">${n}</button>`).join("");
    voci = [...nastro.children]; voci.forEach((b, i) => b.addEventListener("click", () => centra(i)));
    centra(t.indexOf(prima), false); guarda();
    if (!t.length) { quadro.innerHTML = ""; vai.href = "#/catalogo"; vai.textContent = "Guarda il catalogo"; }
  };
  nastro.addEventListener("scroll", () => requestAnimationFrame(guarda), {passive: true});
  nastro.addEventListener("keydown", e => { const p = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (p) { e.preventDefault(); centra(ora + p); } });
  dove.querySelectorAll("[data-passo]").forEach(b => b.addEventListener("click", () => centra(ora + +b.dataset.passo)));
  dove.querySelectorAll("[data-gruppo]").forEach(b => b.addEventListener("click", () => riempi(b.dataset.gruppo)));
  riempi(ruotaScelta.gruppo || (gruppi().scarpe.length ? "scarpe" : "vestiti"));
  // se il telefono viene girato, la taglia scelta resta al centro
  let largo = nastro.clientWidth;
  new ResizeObserver(() => { if (nastro.clientWidth && nastro.clientWidth !== largo) { largo = nastro.clientWidth; centra(ora, false); } }).observe(nastro);
}

function disegnaInizio() {
  const negozio = (k, classe, testo) => `<a class="${classe}" href="${indirizzo({lato: k})}"><svg aria-hidden="true"><use href="#stelle"/></svg><h2 class="forte">${LATI[k][0]}</h2><p>${testo}</p><span class="azione">Vedi ${LATI[k][0]}</span></a>`;
  $("#inizio").innerHTML = `${RUOTA}
    ${fila("Sneaker nuove", p => p.lato === "archive" && p.tipo === "scarpe" && nuovo(p), {lato: "archive", tipo: "scarpe", stato: "nuovo"}, true)}
    ${fila("Sneaker usate", p => p.lato === "archive" && p.tipo === "scarpe" && p.cond && !nuovo(p), {lato: "archive", tipo: "scarpe", stato: "usato"})}
    <section class="blocco largo-max" aria-label="I due negozi"><div class="negozi">${negozio("archive", "nero", "Sneaker usate e nuove, da Bergamo.")}${negozio("resell", "", "Vestiti, borse e accessori, da Milano.")}</div></section>
    ${fila("Vestiti", p => p.lato === "resell" && p.tipo === "abbigliamento", {lato: "resell", tipo: "abbigliamento"})}
    ${fila("Borse e accessori", p => p.lato === "resell" && p.tipo === "accessori", {lato: "resell", tipo: "accessori"})}
    <section class="blocco largo-max"><div class="capo-fila"><h2>Marche</h2></div><div class="marche">${marche().map(m => `<a class="pillola" href="${indirizzo({marca: m})}">${m}</a>`).join("")}</div></section>
    <section class="blocco largo-max"><div class="capo-fila"><h2>Come si compra</h2></div><ol class="passi">
      <li><b>Scegli</b><span>Apri un articolo, o salvane più di uno nella lista con il cuore.</span></li>
      <li><b>Scrivi</b><span>Il messaggio WhatsApp è già pronto con modello, taglia e prezzo.</span></li>
      <li><b>Ricevi</b><span>Spedizione in tutto il mondo, oppure ritiro a mano: Archive a Bergamo, Resell a Milano.</span></li></ol></section>`;
  avviaRuota($("#inizio"));
}

function disegna() {
  document.body.dataset.lato = v.catalogo && v.lato || "tutto";
  $("#inizio").hidden = v.catalogo; $("#catalogo").hidden = !v.catalogo;
  if (!v.catalogo) disegnaInizio();
  else {
    const r = filtrati(), n = attivi();
    $("#titolo-catalogo").textContent = v.taglia ? `Taglia ${v.taglia}` : v.marca || (v.lato ? LATI[v.lato][0] : TIPI[v.tipo] || (cercando || v.cerca ? "Cerca" : "Tutto"));
    const insegna = v.lato && !v.taglia && !v.marca; // il nome del negozio in grande, Archive su nero
    $("#titolo-catalogo").className = insegna ? "forte" : ""; $("#capo-catalogo").className = "capo-catalogo" + (insegna ? " negozio" : "") + (v.lato === "archive" && insegna ? " nero" : "");
    const nomi = {taglia: "Taglia " + v.taglia, tipo: TIPI[v.tipo], marca: v.marca, stato: v.stato === "nuovo" ? "Nuovo" : "Usato"};
    $("#scelti").innerHTML = Object.keys(nomi).filter(c => v[c]).map(c => `<button class="pillola" data-togli="${c}" aria-label="Togli il filtro ${nomi[c]}">${nomi[c]}${icona("chiudi")}</button>`).join("");
    $("#esito").textContent = r.length === 1 ? "1 articolo" : `${r.length} articoli`;
    $("#cerca").hidden = !cercando && !v.cerca;
    if ($("#cerca").value !== v.cerca && document.activeElement !== $("#cerca")) $("#cerca").value = v.cerca;
    $("#ordine-nome").textContent = v.ordine ? ORDINI[v.ordine] : "Ordina";
    $("#n-filtri").textContent = n; $("#n-filtri").hidden = !n;
    $("#griglia").innerHTML = r.map((p, i) => carta(p, i < 4)).join("");
    $("#vuoto").hidden = r.length > 0; $("#azzera").hidden = !n && !v.cerca && !v.lato; $("#azzera").textContent = n ? "Togli i filtri" : "Vedi tutto";
    $("#avvisami").href = linkWa(`Ciao! Cerco: ${[v.cerca, v.marca, TIPI[v.tipo], v.taglia && "taglia " + v.taglia].filter(Boolean).join(", ")}. Mi scrivi se arriva?`);
  }
  document.querySelectorAll(".testa nav a").forEach(l => { const u = new URLSearchParams(l.hash.split("?")[1]), [c, x] = [...u][0]; v.catalogo && v[c] === x ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"); });
  aggiornaLista();
}

function aggiornaLista() {
  const tutti = lista.filter(trova).length;
  document.querySelectorAll(".salva").forEach(b => b.setAttribute("aria-pressed", lista.includes(b.dataset.salva)));
  $("#n-lista").textContent = tutti; $("#n-lista").hidden = !tutti;
  for (const w of ["#wa-testa", "#wa-piede"]) $(w).href = linkWa(msgLista());
}

/* ---------- Finestre: scheda, lista, menu, filtri ---------- */
const chiudi = '<button class="chiudi" data-chiudi aria-label="Chiudi"><svg class="ico" aria-hidden="true"><use href="#i-chiudi"/></svg></button>';
function apri(id) { // il tasto Indietro chiude la finestra invece di lasciare la pagina
  const d = $(id); if (d.open) return;
  d.tabIndex = -1; d.showModal(); d.focus(); d.scrollTop = 0; document.documentElement.classList.add("fermo"); history.pushState({finestra: id}, "");
}
let dopo = null; // cosa fare quando la finestra si è chiusa
function chiudiTutto(poi) { dopo = poi || null; if (history.state?.finestra) history.back(); else nascondi(); }
function nascondi() {
  document.querySelectorAll("dialog[open]").forEach(d => d.close()); document.documentElement.classList.remove("fermo");
  if (location.hash !== qui) history.replaceState(null, "", qui || "#/"); // i filtri scelti nella finestra restano
  const f = dopo; dopo = null; f?.();
}

function apriScheda(id) {
  const p = trova(id); if (!p) return;
  const f = galleria(p), [negozio, citta] = LATI[p.lato];
  const voci = [["Taglia", p.taglia ? p.taglia + (p.veste ? `, ${vesteTesto(p)}` : "") : p.tipo === "accessori" ? "" : "Da chiedere"], ["Condizioni", p.cond || "Da chiedere"], ["Include", p.con],
    ["Ritiro", `A mano a ${citta}, o spedizione`], ["Negozio", `DueStelle ${negozio}`]].filter(x => x[1]);
  $("#scheda-dentro").innerHTML = `${chiudi}
    <div class="foto-fila" id="foto-fila">${f.map((u, i) => `<img src="${u}" alt="${titolo(p)}, foto ${i + 1} di ${f.length}" width="720" height="720">`).join("")}</div>
    ${f.length > 1 ? `<div class="miniature">${f.map((u, i) => `<button data-foto="${i}" aria-label="Foto ${i + 1}" ${i ? "" : 'aria-current="true"'}><img src="${u}" alt="" width="64" height="64"></button>`).join("")}</div>` : ""}
    <div class="scheda-testo"><p class="tenue">${[TIPI[p.tipo], negozio].join(", ")}</p><h2 id="scheda-nome">${titolo(p)}</h2>
      <p class="scheda-prezzo">${p.venduto ? "Venduto" : p.prezzo ? euro(p) : "Prezzo da chiedere"}${p.trattabile ? "<small>trattabile</small>" : ""}${p.listino ? `<small>di listino ${p.listino}\u00a0€</small>` : ""}</p>
      <dl>${voci.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></div>
    <div class="piede"><a class="azione verde" target="_blank" rel="noopener" href="${linkWa(msgArticolo(p))}">${WA}${p.venduto ? "Chiedi se arriva" : "Scrivi su WhatsApp"}</a>
      ${cuore(p, "tondo")}</div>`;
  const fl = $("#foto-fila");
  fl.addEventListener("scroll", () => { const i = Math.round(fl.scrollLeft / fl.clientWidth); $("#scheda-dentro").querySelectorAll("[data-foto]").forEach((b, k) => k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); }, {passive: true});
  apri("#scheda");
}

function disegnaLista() {
  const l = lista.map(trova).filter(Boolean), vivi = l.filter(p => !p.venduto), tot = vivi.reduce((s, p) => s + (p.prezzo || 0), 0);
  $("#lista-dentro").innerHTML = `${chiudi}<div class="interno-sito"><h2 id="lista-titolo">La tua lista</h2>${l.length ? l.map(p => `<div class="voce-lista"><img src="${indirizzoFoto(p)}" alt="" width="80" height="80"><div><b>${titolo(p)}</b><small>${misura(p)}</small>${p.venduto ? "Venduto" : p.prezzo ? euro(p) : "Prezzo da chiedere"}</div><button data-salva="${p.id}" aria-label="Togli ${titolo(p)}">${icona("chiudi")}</button></div>`).join("")
      + (vivi.length > 1 && tot ? `<p class="totale"><span>Totale${vivi.some(p => !p.prezzo) ? ", più quelli da chiedere" : ""}</span><b>${tot.toLocaleString("it-IT", {useGrouping: "always"})}\u00a0€</b></p>` : "")
      : `<p class="tenue">Tocca il cuore su un articolo per metterlo qui. Poi scrivi un solo messaggio per tutti.</p>`}</div>
    ${vivi.length ? `<div class="piede"><a class="azione verde" target="_blank" rel="noopener" href="${linkWa(msgLista())}">${WA}${scriviPer(vivi.length)}</a></div>` : ""}`;
}

function disegnaMenu() {
  const voce = (n, s, c = "") => `<a class="${c}" data-vai href="${indirizzo(s)}">${n}${c ? icona("destra") : ""}</a>`;
  $("#menu-dentro").innerHTML = `${chiudi}<nav class="interno-sito" aria-label="Menu">${voce("Archive", {lato: "archive"}, "forte")}${voce("Resell", {lato: "resell"}, "forte")}${voce("Tutto", {}, "forte")}
    <h3>Tipo</h3>${Object.entries(TIPI).map(([k, n]) => voce(n, {tipo: k})).join("")}<h3>Marche</h3><div class="due-colonne">${marche().map(m => voce(m, {marca: m})).join("")}</div></nav>`;
}

function disegnaFiltri() {
  const gruppo = (nome, campo, voci) => `<fieldset${campo === "taglia" ? ' class="misure"' : ""}><legend>${nome}</legend>${voci.map(([k, n]) => `<button type="button" class="${campo === "taglia" ? "taglia" : "pillola"}" data-campo="${campo}" data-valore="${k}" aria-pressed="${v[campo] === k}">${n}</button>`).join("")}</fieldset>`;
  const n = filtrati().length, d = $("#filtri-dentro"), su = d.parentElement.scrollTop;
  d.innerHTML = `${chiudi}<div class="interno-sito"><h2>Filtri</h2>
    ${gruppo("Taglia", "taglia", taglie(v.lato).map(x => [x, x]))}${gruppo("Condizioni", "stato", [["nuovo", "Nuovo"], ["usato", "Usato"]])}${gruppo("Tipo", "tipo", Object.entries(TIPI))}
    ${gruppo("Negozio", "lato", [["archive", "Archive"], ["resell", "Resell"]])}${gruppo("Marca", "marca", marche(v.lato).map(x => [x, x]))}</div>
    <div class="piede"><button class="azione sec" id="togli-filtri">Togli</button><button class="azione" data-chiudi>${n ? `Mostra ${n} ${n === 1 ? "articolo" : "articoli"}` : "Nessun articolo"}</button></div>`;
  d.parentElement.scrollTop = su;
}

// Ordina: sul telefono sale dal basso, sul computer si apre sotto al pulsante
const ORDINI = {"": "In evidenza", su: "Prezzo più basso", giu: "Prezzo più alto"};
function apriOrdina() {
  $("#ordina-dentro").innerHTML = `<h2>Ordina per</h2>${Object.entries(ORDINI).map(([k, n]) => `<button data-ordine="${k}" aria-pressed="${v.ordine === k}">${n}${icona("spunta")}</button>`).join("")}`;
  apri("#ordina");
  const r = $("#apri-ordina").getBoundingClientRect(), d = $("#ordina").style;
  d.setProperty("--su", r.bottom + 8 + "px"); d.setProperty("--destra", document.documentElement.clientWidth - r.right + "px");
}

/* ---------- Tocchi ---------- */
let cercando = false;
const pulito = {taglia: "", tipo: "", marca: "", stato: "", cerca: ""};
document.addEventListener("click", e => {
  if (e.target.tagName === "DIALOG") return chiudiTutto();
  const b = e.target.closest("button, a"); if (!b) return; const d = b.dataset;
  if ("vai" in d) { e.preventDefault(); const h = b.getAttribute("href"); chiudiTutto(() => { nuova = location.hash !== h; location.hash = h; }); }
  else if (b.getAttribute("href")?.startsWith("#/")) nuova = location.hash !== b.getAttribute("href");
  else if (d.id) apriScheda(d.id);
  else if (d.salva) {
    lista = lista.includes(d.salva) ? lista.filter(x => x !== d.salva) : [...lista, d.salva];
    try { localStorage.setItem("duestelle-lista", JSON.stringify(lista)); } catch {}
    aggiornaLista(); if ($("#lista").open) disegnaLista();
  }
  else if (d.foto) { const f = $("#foto-fila"); f.scrollTo({left: d.foto * f.clientWidth}); }
  else if (d.campo) { cambia({[d.campo]: v[d.campo] === d.valore ? "" : d.valore}); disegnaFiltri(); $(`[data-campo="${d.campo}"][data-valore="${d.valore}"]`)?.focus({preventScroll: true}); }
  else if (d.togli) { cambia({[d.togli]: ""}); $("#apri-filtri").focus({preventScroll: true}); }
  else if ("chiudi" in d) chiudiTutto();
  else if (b.id === "apri-menu") { disegnaMenu(); apri("#menu"); }
  else if (b.id === "apri-lista") { disegnaLista(); apri("#lista"); }
  else if (b.id === "apri-ordina") apriOrdina();
  else if ("ordine" in d) { cambia({ordine: d.ordine}); chiudiTutto(); }
  else if (b.id === "apri-filtri") { disegnaFiltri(); apri("#filtri"); }
  else if (b.id === "togli-filtri") { cambia(pulito); disegnaFiltri(); }
  else if (b.id === "azzera") { $("#cerca").value = ""; cercando = false; cambia({...pulito, lato: ""}); }
  else if (b.id === "apri-cerca") {
    cercando = true;
    if (!v.catalogo) { history.pushState(null, "", "#/catalogo"); qui = location.hash; leggi(); }
    cambia({...pulito, lato: "", cerca: v.cerca}); // si cerca sempre in tutto il catalogo, non solo nella sezione aperta
    scrollTo({top: 0, behavior: "instant"}); $("#cerca").focus();
  }
});
$("#cerca").addEventListener("input", e => cambia({cerca: e.target.value.trim()}));
$("#cerca").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
document.querySelectorAll("dialog").forEach(d => d.addEventListener("cancel", e => { e.preventDefault(); chiudiTutto(); }));

// Ricorda dove eri nella pagina quando torni indietro; una pagina nuova parte dall'alto
history.scrollRestoration = "manual";
const altezze = {}; let qui = location.hash, nuova = false;
addEventListener("scroll", () => { if (location.hash === qui && !document.documentElement.classList.contains("fermo")) altezze[qui] = scrollY; }, {passive: true});
addEventListener("popstate", () => { if (document.querySelector("dialog[open]")) nascondi(); });
addEventListener("hashchange", () => {
  if (location.hash === qui) return;
  const y = nuova ? 0 : altezze[location.hash] || 0;
  qui = location.hash; nuova = false; cercando = false; leggi(); disegna(); scrollTo({top: y, behavior: "instant"});
});
if (history.state?.finestra) history.replaceState(null, "");
leggi(); disegna();
seguiPannello(disegna);
