const $ = s => document.querySelector(s);
const STELLE = '<svg aria-hidden="true"><use href="#stelle"/></svg>';
const stato = {lato:"tutto", numero:null};
let lista = [];
try { lista = JSON.parse(localStorage.getItem("duestelle-lista") || "[]").filter(id => PRODOTTI.some(p => p.id === id)); } catch {}

const euro = p => p.prezzo ? p.prezzo.toLocaleString("it-IT") + "€" + (p.cad ? " l'uno" : "") : "Prezzo da chiedere";
const nuovo = p => (p.cond || "").startsWith("Nuovo");
const foto = indirizzoFoto;
const titolo = p => p.nome.toLowerCase().includes(p.marca.toLowerCase()) ? p.nome : `${p.marca} ${p.nome}`;
const taglia = p => p.taglia ? p.taglia + (p.veste ? `, veste ${p.veste}` : "") : "";
const delLato = () => PRODOTTI.filter(p => stato.lato === "tutto" || p.lato === stato.lato);

const INFO = {
  tutto: "I numeri tengono conto della calzata: una Louis Vuitton 9 che veste 44/45 la trovi sotto 44 e sotto 45.",
  archive: "Archive: soprattutto sneaker, usate e nuove. Ritiro a mano a Bergamo o spedizione.",
  resell: "Resell: soprattutto abbigliamento e accessori, quasi tutto nuovo. Ritiro a mano a Milano o spedizione."
};

function disegnaNumeri() {
  const tutte = [...new Set(delLato().filter(p => !p.venduto).flatMap(p => p.numeri))];
  const scarpe = tutte.filter(n => typeof n === "number").sort((a, b) => a - b);
  const vestiti = ["XS", "S", "M", "L", "XL", "XXL"].filter(t => tutte.includes(t));
  if (!tutte.includes(stato.numero)) stato.numero = null;
  const b = n => `<button data-n="${n}" aria-pressed="${stato.numero === n}">${n}</button>`;
  $("#numeri").innerHTML = scarpe.map(b).join("") + "<i></i>" + vestiti.map(b).join("");
  $("#lato-info").textContent = INFO[stato.lato];
}

function disegnaMarche() {
  const scelta = $("#marca").value;
  const marche = [...new Set(delLato().map(p => p.marca))].sort((a, b) => a.localeCompare(b));
  $("#marca").innerHTML = '<option value="">Tutte le marche</option>' + marche.map(m => `<option>${m}</option>`).join("");
  if (marche.includes(scelta)) $("#marca").value = scelta;
}

function filtrati() {
  const parole = $("#cerca").value.toLowerCase().split(/\s+/).filter(Boolean);
  let r = delLato().filter(p =>
    (stato.numero === null || p.numeri.includes(stato.numero)) &&
    (!$("#tipo").value || p.tipo === $("#tipo").value) &&
    (!$("#marca").value || p.marca === $("#marca").value) &&
    (!$("#stato").value || (p.cond && nuovo(p) === ($("#stato").value === "nuovo"))) &&
    parole.every(w => titolo(p).toLowerCase().includes(w)));
  const o = $("#ordine").value;
  if (o) r = [...r].sort((a, b) => !a.prezzo ? 1 : !b.prezzo ? -1 : o === "su" ? a.prezzo - b.prezzo : b.prezzo - a.prezzo);
  return r;
}

const attivi = () => stato.numero !== null || ["#cerca", "#tipo", "#marca", "#stato"].some(s => $(s).value);

function disegna() {
  const r = filtrati();
  $("#griglia").innerHTML = r.map((p, i) => `
    <article class="pezzo${p.venduto ? " venduto" : ""}">
      <button class="apri" data-id="${p.id}">
        <span class="foto"><img src="${foto(p)}" alt="" width="640" height="640" ${i > 7 ? 'loading="lazy"' : ""}>
          <span class="sticker">${p.taglia ? `<span>${p.taglia}</span>` : ""}<span>${p.venduto ? "Venduto" : euro(p)}</span></span></span>
        <span class="didascalia"><b>${titolo(p)}</b><small>${[p.cond, p.veste && `veste ${p.veste}`].filter(Boolean).join(", ") || "Condizioni da chiedere"}</small></span>
      </button>
      <button class="salva" data-salva="${p.id}" aria-pressed="${lista.includes(p.id)}" aria-label="Metti in lista ${titolo(p)}">${STELLE}</button>
    </article>`).join("");
  $("#esito").textContent = (r.length === 1 ? "1 articolo" : r.length + " articoli") + (stato.numero !== null ? ` nella taglia ${stato.numero}` : "");
  $("#azzera").hidden = !attivi();
  $("#vuoto").hidden = r.length > 0;
  $("#n-lista").textContent = lista.length;
}

function tuttoDaCapo() { disegnaNumeri(); disegnaMarche(); disegna(); }

function cambiaLato(l) {
  stato.lato = l;
  document.body.dataset.lato = l;
  document.querySelectorAll("[data-vai]").forEach(b => b.setAttribute("aria-pressed", b.dataset.vai === l));
  tuttoDaCapo();
}

const rigaMsg = p => `${titolo(p)}${p.taglia ? `, taglia ${p.taglia}` : ""}${p.prezzo ? `, ${euro(p)}` : ""}`;

function pulsanti(account, idTesto) {
  return CONTATTI.whatsapp
    ? `<button class="azione" data-invia="wa" data-testo="${idTesto}">Scrivi su WhatsApp</button>`
    : `<button class="azione" data-invia="${account}" data-testo="${idTesto}">Copia e apri Instagram</button>
       <p class="aiuto">Il messaggio viene copiato: nella chat con @${account} ti basta incollarlo.</p>`;
}

function apriScheda(id) {
  const p = PRODOTTI.find(x => x.id === id); if (!p) return;
  const n = p.foto || 1;
  const voci = [["Taglia", taglia(p) || (p.tipo === "accessori" ? "" : "Da chiedere")], ["Condizioni", p.cond || "Da chiedere"], ["Include", p.con],
    ["Ritiro", p.lato === "archive" ? "A mano a Bergamo, o spedizione" : "A mano a Milano, o spedizione"]].filter(v => v[1]);
  $("#scheda-dentro").innerHTML = `
    <button class="chiudi" data-chiudi>Chiudi</button>
    <div class="foto-fila${n > 1 ? " piu" : ""}">${Array.from({length: n}, (_, i) => `<img src="${foto(p, i + 1)}" alt="${titolo(p)}, foto ${i + 1}">`).join("")}</div>
    <div class="scheda-testo">
      <h2 id="scheda-nome">${titolo(p)}</h2>
      <p class="scheda-marca">${p.lato === "archive" ? "DueStelle Archive" : "DueStelle Resell"}</p>
      <p class="scheda-prezzo">${p.venduto ? "Venduto" : euro(p)}${p.trattabile ? "<small>trattabile</small>" : ""}${p.listino ? `<small>di listino ${p.listino}€</small>` : ""}</p>
      <dl>${voci.map(v => `<dt>${v[0]}</dt><dd>${v[1]}</dd>`).join("")}</dl>
      <label for="msg">Il tuo messaggio</label>
      <textarea class="messaggio" id="msg">Ciao! Mi interessa: ${rigaMsg(p)}. È ancora disponibile?</textarea>
      <div class="bottoni">${pulsanti(CONTATTI[p.lato], "msg")}
        <button class="azione sec" data-salva="${p.id}" aria-pressed="${lista.includes(p.id)}">${lista.includes(p.id) ? "Togli dalla lista" : "Metti in lista"}</button></div>
    </div>`;
  if (!$("#scheda").open) $("#scheda").showModal();
  $("#scheda").scrollTop = 0;
}

function disegnaLista() {
  const pezzi = lista.map(id => PRODOTTI.find(p => p.id === id)).filter(Boolean);
  // Un messaggio per ciascun account, perché le chat sono separate
  const gruppi = CONTATTI.whatsapp ? [["tutti", pezzi]] : ["archive", "resell"].map(l => [l, pezzi.filter(p => p.lato === l)]).filter(g => g[1].length);
  $("#lista-dentro").innerHTML = `<button class="chiudi" data-chiudi>Chiudi</button><h2 id="lista-titolo">La tua lista</h2>` +
    (pezzi.length ? gruppi.map(([l, g]) => {
      const tot = g.reduce((s, p) => s + (p.prezzo || 0), 0);
      return `<div>${g.map(p => `<div class="riga"><img src="${foto(p)}" alt=""><div>${titolo(p)}<small>${[taglia(p), euro(p)].filter(Boolean).join(", ")}</small></div><button data-salva="${p.id}">Togli</button></div>`).join("")}
      <label for="msg-${l}">Il tuo messaggio</label>
      <textarea class="messaggio" id="msg-${l}" rows="${g.length + 4}">Ciao! Mi interessano:\n${g.map(p => "- " + rigaMsg(p)).join("\n")}\n${g.length > 1 && tot ? `Totale ${tot.toLocaleString("it-IT")}€${g.some(p => !p.prezzo) ? " più quelli da chiedere" : ""}. ` : ""}Sono ancora disponibili?</textarea>
      <div class="bottoni">${pulsanti(CONTATTI[l] || "", "msg-" + l)}</div></div>`;
    }).join("<br>") : "<p>Tocca le due stelle su un articolo per aggiungerlo qui. Poi mandi un solo messaggio per tutto.</p>");
}

async function copia(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {}
  const a = Object.assign(document.createElement("textarea"), {value: t});
  (document.querySelector("dialog[open]") || document.body).append(a); a.select();
  const ok = document.execCommand("copy"); a.remove(); return ok;
}

let timer;
function avvisa(t) {
  const a = $("#avviso"); (document.querySelector("dialog[open]") || document.body).append(a);
  a.textContent = t; requestAnimationFrame(() => a.classList.add("su"));
  clearTimeout(timer); timer = setTimeout(() => a.classList.remove("su"), 2600);
}

async function invia(dove, testo) {
  if (dove === "wa") return window.open(`https://wa.me/${CONTATTI.whatsapp}?text=${encodeURIComponent(testo)}`, "_blank", "noopener");
  const fatto = copia(testo);
  window.open(`https://ig.me/m/${dove}`, "_blank", "noopener");
  avvisa(await fatto ? "Messaggio copiato: incollalo nella chat" : "Copia il messaggio a mano, poi incollalo nella chat");
}

document.addEventListener("click", e => {
  const b = e.target.closest("button, a");
  if (e.target.tagName === "DIALOG") return e.target.close();
  if (!b) return;
  const d = b.dataset;
  if (d.vai) cambiaLato(d.vai);
  else if (d.n) {
    const n = isNaN(d.n) ? d.n : +d.n;
    stato.numero = stato.numero === n ? null : n;
    disegnaNumeri(); disegna();
    $(`[data-n="${d.n}"]`).focus({preventScroll: true});
    if (stato.numero !== null) $("#catalogo").scrollIntoView();
  }
  else if (d.id) apriScheda(d.id);
  else if (d.salva) {
    const dentro = lista.includes(d.salva);
    lista = dentro ? lista.filter(x => x !== d.salva) : [...lista, d.salva];
    try { localStorage.setItem("duestelle-lista", JSON.stringify(lista)); } catch {}
    document.querySelectorAll(`.salva[data-salva="${d.salva}"]`).forEach(x => x.setAttribute("aria-pressed", !dentro));
    $("#n-lista").textContent = lista.length;
    if ($("#lista").open) disegnaLista();
    else if (b.classList.contains("sec")) { b.textContent = dentro ? "Metti in lista" : "Togli dalla lista"; b.setAttribute("aria-pressed", !dentro); }
  }
  else if (d.invia) invia(d.invia, document.getElementById(d.testo).value);
  else if ("chiudi" in d) b.closest("dialog").close();
  else if (b.id === "apri-lista") { disegnaLista(); $("#lista").showModal(); }
  else if (b.id === "azzera") {
    stato.numero = null; ["#cerca", "#tipo", "#marca", "#stato"].forEach(s => $(s).value = ""); tuttoDaCapo();
  }
  else if (b.id === "avvisami") {
    const cosa = [$("#cerca").value, $("#marca").value, $("#tipo").selectedOptions[0].value, stato.numero !== null ? "taglia " + stato.numero : ""].filter(Boolean).join(", ");
    invia(CONTATTI.whatsapp ? "wa" : CONTATTI[stato.lato] || CONTATTI.archive, `Ciao! Cerco: ${cosa}. Mi scrivi se ti arriva?`);
  }
  else if (b.id === "home") { e.preventDefault(); scrollTo({top: 0}); }
});
["#tipo", "#marca", "#stato", "#ordine"].forEach(s => $(s).addEventListener("change", disegna));
$("#cerca").addEventListener("input", disegna);
tuttoDaCapo();
seguiPannello(tuttoDaCapo);
