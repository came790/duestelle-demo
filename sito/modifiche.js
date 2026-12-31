// Collega il catalogo al pannello privato (solo sullo stesso browser, per la demo).
// Qui arrivano SOLO dati pubblici: costi, vendite e guadagni stanno altrove e il sito non li legge.
const CHIAVE_PUBBLICO = "duestelle-pubblico";
const ARTICOLI_BASE = PRODOTTI.slice();
const FOTO_LOCALI = {};
const SENZA_FOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" fill="#8a8a8a"/><text x="320" y="335" font-family="Arial" font-size="40" font-weight="700" fill="#fff" text-anchor="middle">Foto in arrivo</text></svg>');

function leggiPubblico() {
  const vuoto = {articoli: {}, nuovi: [], tolti: []};
  try { return {...vuoto, ...JSON.parse(localStorage.getItem(CHIAVE_PUBBLICO) || "{}")}; } catch { return vuoto; }
}

function applicaModifiche() {
  const m = leggiPubblico();
  const nuovi = m.nuovi.map(id => m.articoli[id]).filter(Boolean);
  const base = ARTICOLI_BASE.filter(p => !m.tolti.includes(p.id)).map(p => m.articoli[p.id] || p);
  PRODOTTI.splice(0, PRODOTTI.length, ...nuovi, ...base);
}

// Le foto aggiunte dal pannello stanno nell'archivio del browser, con nome "db:..."
function archivioFoto() {
  return new Promise((si, no) => {
    const r = indexedDB.open("duestelle-foto", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("foto");
    r.onsuccess = () => si(r.result);
    r.onerror = () => no(r.error);
  });
}

async function caricaFoto() {
  const mancanti = PRODOTTI.flatMap(p => p.immagini || []).filter(f => f.startsWith("db:") && !FOTO_LOCALI[f]);
  if (!mancanti.length) return;
  try {
    const db = await archivioFoto(), negozio = db.transaction("foto").objectStore("foto");
    await Promise.all(mancanti.map(f => new Promise(fine => {
      const r = negozio.get(f);
      r.onsuccess = () => { if (r.result) FOTO_LOCALI[f] = URL.createObjectURL(r.result); fine(); };
      r.onerror = fine;
    })));
    db.close();
  } catch {}
}

// Indirizzo della foto numero i (da 1) di un articolo
function indirizzoFoto(p, i = 1) {
  if (!p.immagini) return i === 1 && RITAGLIATE.has(p.id) ? `foto/chiare/${p.id}.jpg` : `foto/${p.id}${i > 1 ? "-" + i : ""}.webp`;
  const f = p.immagini[i - 1];
  return !f ? SENZA_FOTO : f.startsWith("db:") ? FOTO_LOCALI[f] || SENZA_FOTO : f;
}

// Ridisegna quando arrivano le foto e ogni volta che il pannello, in un'altra scheda, salva qualcosa
function seguiPannello(ridisegna) {
  const aggiorna = async () => { applicaModifiche(); await caricaFoto(); ridisegna(); };
  addEventListener("storage", e => { if (e.key === CHIAVE_PUBBLICO || e.key === null) aggiorna(); });
  if (PRODOTTI.some(p => p.immagini)) aggiorna();
}

applicaModifiche();
