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
}
const indirizzo = s => { const u = new URLSearchParams(); for (const c of CAMPI) if (s[c]) u.set(c, s[c]); return "#/catalogo" + (u.size ? "?" + u : ""); };
function cambia(s) { Object.assign(v, s); history.replaceState(history.state, "", indirizzo(v)); qui = location.hash; disegna(); }

/* ---------- Filtri ---------- */
const perLato = l => PRODOTTI.filter(p => !l || p.lato === l);
function filtrati(s = v) {
  const parole = s.cerca.toLowerCase().split(/\s+/).filter(Boolean);
  const r = perLato(s.lato).filter(p => (!s.taglia || p.numeri.map(String).includes(s.taglia)) && (!s.tipo || p.tipo === s.tipo) && (!s.marca || p.marca === s.marca)
    && (!s.stato || (p.cond && nuovo(p) === (s.stato === "nuovo"))) && parole.every(w => `${titolo(p)} ${p.marca} ${p.taglia || ""}`.toLowerCase().includes(w)));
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

// L'articolo grande in apertura: il primo di questi ancora disponibile, altrimenti il primo del catalogo
const IN_APERTURA = ["a01", "a30"];
function disegnaInizio() {
  const vivi = PRODOTTI.filter(p => !p.venduto), top = IN_APERTURA.map(trova).find(p => p && !p.venduto) || vivi.find(p => !debole(p)) || vivi[0];
  const negozio = (k, classe, testo) => `<a class="${classe}" href="${indirizzo({lato: k})}"><svg aria-hidden="true"><use href="#stelle"/></svg><h2 class="forte">${LATI[k][0]}</h2><p>${testo}</p><span class="azione">Vedi ${LATI[k][0]}</span></a>`;
  $("#inizio").innerHTML = `<div class="apertura nero"><div class="testo"><svg class="stellone" aria-hidden="true"><use href="#stelle"/></svg><h1 class="forte">Che numero porti?</h1><p>Scegli la taglia e guarda cosa c'è adesso.</p>
      <div class="numeri" role="group" aria-label="Taglie disponibili">${taglie().map(n => `<a class="taglia" href="${indirizzo({taglia: n})}">${n}</a>`).join("")}</div></div>
      ${top ? `<button class="primo-piano" data-id="${top.id}"><img src="${indirizzoFoto(top)}" alt="" width="720" height="720"><span><b>${titolo(top)}</b>${[misura(top), top.prezzo ? euro(top) : ""].filter(Boolean).join(", ")}</span></button>` : ""}</div>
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
}

function disegna() {
  document.body.dataset.lato = v.catalogo && v.lato || "tutto";
  $("#inizio").hidden = v.catalogo; $("#catalogo").hidden = !v.catalogo;
  if (!v.catalogo) disegnaInizio();
  else {
    const r = filtrati(), n = attivi();
    $("#titolo-catalogo").textContent = v.taglia ? `Taglia ${v.taglia}` : v.marca || (v.lato ? LATI[v.lato][0] : TIPI[v.tipo] || (cercando ? "Cerca" : "Tutto"));
    const insegna = v.lato && !v.taglia && !v.marca; // il nome del negozio in grande, Archive su nero
    $("#titolo-catalogo").className = insegna ? "forte" : ""; $("#capo-catalogo").className = "capo-catalogo" + (insegna ? " negozio" : "") + (v.lato === "archive" && insegna ? " nero" : "");
    const nomi = {taglia: "Taglia " + v.taglia, tipo: TIPI[v.tipo], marca: v.marca, stato: v.stato === "nuovo" ? "Nuovo" : "Usato"};
    $("#scelti").innerHTML = Object.keys(nomi).filter(c => v[c]).map(c => `<button class="pillola" data-togli="${c}" aria-label="Togli il filtro ${nomi[c]}">${nomi[c]}${icona("chiudi")}</button>`).join("");
    $("#esito").textContent = r.length === 1 ? "1 articolo" : `${r.length} articoli`;
    $("#cerca").hidden = !cercando && !v.cerca;
    if ($("#cerca").value !== v.cerca && document.activeElement !== $("#cerca")) $("#cerca").value = v.cerca;
    $("#ordine").value = v.ordine; $("#ordine-nome").textContent = v.ordine ? {su: "Prezzo più basso", giu: "Prezzo più alto"}[v.ordine] : "Ordina";
    $("#n-filtri").textContent = n; $("#n-filtri").hidden = !n;
    $("#griglia").innerHTML = r.map((p, i) => carta(p, i < 4)).join("");
    $("#vuoto").hidden = r.length > 0; $("#azzera").hidden = !n && !v.cerca;
    $("#avvisami").href = linkWa(`Ciao! Cerco: ${[v.cerca, v.marca, TIPI[v.tipo], v.taglia && "taglia " + v.taglia].filter(Boolean).join(", ")}. Mi scrivi se arriva?`);
  }
  document.querySelectorAll(".testa nav a").forEach(l => { const u = new URLSearchParams(l.hash.split("?")[1]), [c, x] = [...u][0]; v.catalogo && v[c] === x ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"); });
  aggiornaLista();
}

function aggiornaLista() {
  const n = lista.filter(id => trova(id) && !trova(id).venduto).length, tutti = lista.filter(trova).length;
  document.querySelectorAll(".salva").forEach(b => b.setAttribute("aria-pressed", lista.includes(b.dataset.salva)));
  $("#n-lista").textContent = tutti; $("#n-lista").hidden = !tutti;
  $("#barra-wa").hidden = !n; document.body.classList.toggle("con-barra", n > 0); // la barra compare solo se hai scelto qualcosa
  for (const w of ["#wa-fisso", "#wa-testa", "#wa-piede"]) $(w).href = linkWa(msgLista()); $("#wa-fisso span").textContent = scriviPer(n);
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
  else if (b.id === "apri-filtri") { disegnaFiltri(); apri("#filtri"); }
  else if (b.id === "togli-filtri") { cambia(pulito); disegnaFiltri(); }
  else if (b.id === "azzera") { $("#cerca").value = ""; cambia(pulito); }
  else if (b.id === "apri-cerca") {
    cercando = true;
    if (!v.catalogo) { history.pushState(null, "", "#/catalogo"); qui = location.hash; leggi(); }
    disegna(); scrollTo({top: 0, behavior: "instant"}); $("#cerca").focus();
  }
});
$("#cerca").addEventListener("input", e => cambia({cerca: e.target.value.trim()}));
$("#cerca").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
$("#ordine").addEventListener("change", e => cambia({ordine: e.target.value}));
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
