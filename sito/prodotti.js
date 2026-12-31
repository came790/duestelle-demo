// CATALOGO: una riga per articolo. Per segnare un articolo venduto aggiungi  venduto:true
// lato: "archive" o "resell" · tipo: "scarpe", "abbigliamento", "accessori"
// numeri: tutte le taglie sotto cui deve comparire nella ricerca (anche quelle in cui "veste")
const CONTATTI = {
  whatsapp: "393922546093",           // numero di Fede, con 39 davanti e senza spazi
  archive: "duestelle_archive",
  resell: "duestelle_resell"
};

const PRODOTTI = [
  {id:"a31",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Skate azzurra",taglia:"7 LV",veste:"42/43",numeri:[42,43],cond:"9.5/10",con:"Scatola e scontrino",prezzo:730},
  {id:"a30",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 1 Low Travis Scott x Fragment",taglia:"45",numeri:[45],cond:"9/10",con:"Solo scarpe, con legit check",prezzo:850},
  {id:"a29",lato:"archive",tipo:"scarpe",marca:"adidas",nome:"adidas x Raf Simons Ozweego",taglia:"42.5",numeri:[42.5],cond:"8.5/10",con:"Completa di tutto, con scontrino",prezzo:170},
  {id:"a28",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer nera e grigia",taglia:"9 LV",veste:"44/45",numeri:[44,45],cond:"Nuovo",con:"Completa di tutto, con scontrino",prezzo:750},
  {id:"a27",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer denim azzurra con strap",taglia:"10 LV",veste:"45/46",numeri:[45,46],cond:"Nuovo",con:"Completa di tutto, con scontrino",prezzo:750},
  {id:"a26",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer arancione con strap",taglia:"6 LV",veste:"40/41",numeri:[40,41],cond:"Nuovo",con:"Completa di tutto, con scontrino",prezzo:750},
  {id:"a25",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer nera con strap",taglia:"10 LV",veste:"45/46",numeri:[45,46],cond:"Nuovo",con:"Completa di tutto, con scontrino",prezzo:750},
  {id:"a24",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer denim nera",taglia:"9 LV",veste:"44/45",numeri:[44,45],cond:"Nuovo",con:"Completa di tutto, con scontrino",prezzo:750},
  {id:"a23",lato:"archive",tipo:"abbigliamento",marca:"Louis Vuitton",nome:"T-shirt LVovers",taglia:"L",veste:"L/M",numeri:["L","M"],cond:"Come nuovo",con:"Completa di tutto, con scontrino",prezzo:350,listino:890},
  {id:"a22",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 4 x Levi's nera",taglia:"44.5",numeri:[44.5],cond:"Come nuovo",con:"Completa di tutto",prezzo:330},
  {id:"a21",lato:"archive",tipo:"scarpe",marca:"Nike",nome:"Nike Shox x Corteiz",taglia:"44.5",numeri:[44.5],cond:"Nuovo",con:"Completa di tutto",prezzo:290},
  {id:"a20",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 5 Laney (2013)",taglia:"43",numeri:[43],cond:"Come nuovo",con:"Completa di tutto",prezzo:150},
  {id:"a19",lato:"archive",tipo:"accessori",marca:"Apple",nome:"AirPods Max nere",numeri:[],cond:"Come nuovo",con:"Complete di tutto, con scontrino",prezzo:430},
  {id:"a18",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 3 Racer Blue",taglia:"42",numeri:[42],cond:"Come nuovo",con:"Completa di tutto",prezzo:150},
  {id:"a17",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 3 bianca e azzurra",taglia:"43",numeri:[43],cond:"9.5/10",con:"Completa di tutto",prezzo:120},
  {id:"a16",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 3 Knicks",taglia:"43",numeri:[43],cond:"9+/10",con:"Completa di tutto",prezzo:150},
  {id:"a15",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 3 Infrared 23",taglia:"44",numeri:[44],cond:"9/10",con:"Con scatola",prezzo:110},
  {id:"a14",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 3 Wolf Grey",taglia:"42.5",numeri:[42.5],cond:"9/10",con:"Scatola originale",prezzo:110},
  {id:"a13",lato:"archive",tipo:"scarpe",marca:"Valentino",nome:"Open blu con borchie",taglia:"43",veste:"43/44",numeri:[43,44],cond:"Come nuovo",con:"Completa di tutto",prezzo:350},
  {id:"a12",lato:"archive",tipo:"scarpe",marca:"Nike",nome:"Dunk SB Low Black Pigeon",taglia:"42.5",numeri:[42.5],cond:"Come nuovo",con:"Completa di tutto",prezzo:380},
  {id:"a11",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 4 nera e blu",taglia:"44",numeri:[44],cond:"Come nuovo",con:"Solo scarpe",prezzo:170},
  {id:"a10",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Skate blu e bianca",taglia:"9 LV",veste:"44/45",numeri:[44,45],cond:"8.5/10",con:"Solo dustbag e scontrino",prezzo:550,foto:2},
  {id:"a09",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer denim blu",taglia:"9 LV",veste:"44/45",numeri:[44,45],cond:"9/10",con:"Completa di tutto",prezzo:450,foto:3},
  {id:"a08",lato:"archive",tipo:"scarpe",marca:"Valentino",nome:"Open verde",taglia:"41.5",veste:"42/42.5",numeri:[41.5,42,42.5],cond:"Nuovo",con:"Completa di tutto",prezzo:400,foto:3},
  {id:"a07",lato:"archive",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer nera e panna",taglia:"8.5 LV",veste:"43/44",numeri:[43,44],cond:"9+/10",con:"Completa di tutto, con scontrino",prezzo:470,foto:3},
  {id:"a06",lato:"archive",tipo:"abbigliamento",marca:"Vlone",nome:"Felpa Fragment x Vlone",taglia:"L",veste:"corta",numeri:["L"],cond:"Buone condizioni",prezzo:110,foto:3},
  {id:"a05",lato:"archive",tipo:"scarpe",marca:"Nike",nome:"Air Max Plus TN riflettente",taglia:"44",numeri:[44],prezzo:150},
  {id:"a04",lato:"archive",tipo:"scarpe",marca:"Nike",nome:"Air Max Plus TN bianca e blu",taglia:"42 e 44",numeri:[42,44],prezzo:150},
  {id:"a03",lato:"archive",tipo:"abbigliamento",marca:"Givenchy",nome:"T-shirt fulmini riflettenti",taglia:"L",veste:"L/XL",numeri:["L","XL"],cond:"Come nuovo",prezzo:180,foto:3},
  {id:"a02",lato:"archive",tipo:"accessori",marca:"Prada",nome:"Occhiali da sole blu",numeri:[],cond:"Nuovo",con:"Completi di tutto, con scontrino",prezzo:200,listino:300},
  {id:"a01",lato:"archive",tipo:"scarpe",marca:"Jordan",nome:"Jordan 1 x Off-White Chicago",taglia:"42.5",numeri:[42.5],cond:"9.5/10",con:"Completa di tutto, solette mai usate",prezzo:2200,trattabile:true,foto:3},

  {id:"r25",lato:"resell",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer bianca e verde",taglia:"10 LV",numeri:[45,46],cond:"Nuovo",prezzo:650},
  {id:"r14",lato:"resell",tipo:"abbigliamento",marca:"Gucci",nome:"Gilet imbottito GG",taglia:"S",numeri:["S"],cond:"Nuovo con cartellino",prezzo:750},
  {id:"r15",lato:"resell",tipo:"abbigliamento",marca:"Prada",nome:"Giacca a vento bianca",taglia:"M",numeri:["M"],cond:"Nuovo",prezzo:600},
  {id:"r01",lato:"resell",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer bianca e gialla",taglia:"43",veste:"44",numeri:[43,44],cond:"9/10",prezzo:525},
  {id:"r02",lato:"resell",tipo:"scarpe",marca:"Louis Vuitton",nome:"Trainer denim blu",taglia:"44",veste:"45",numeri:[44,45],cond:"9/10",prezzo:525},
  {id:"r12",lato:"resell",tipo:"abbigliamento",marca:"Saint Laurent",nome:"Maglione con firma",taglia:"L",numeri:["L"],cond:"9.5/10",prezzo:450},
  {id:"r17",lato:"resell",tipo:"abbigliamento",marca:"Balenciaga",nome:"Felpa bianca destroyed",taglia:"S",veste:"L",numeri:["S","L"],cond:"Nuovo con cartellino",prezzo:400},
  {id:"r24",lato:"resell",tipo:"abbigliamento",marca:"Balenciaga",nome:"Felpa Paris blu",taglia:"XL",numeri:["XL"],prezzo:300,listino:895},
  {id:"r26",lato:"resell",tipo:"accessori",marca:"Louis Vuitton",nome:"Cintura con fibbia LV",taglia:"95",numeri:[],cond:"Nuovo",prezzo:300,listino:650},
  {id:"r20",lato:"resell",tipo:"abbigliamento",marca:"Balenciaga",nome:"Felpa BB bianca",taglia:"M",numeri:["M"],cond:"Nuovo con cartellino",prezzo:270},
  {id:"r08",lato:"resell",tipo:"abbigliamento",marca:"Louis Vuitton",nome:"T-shirt arcobaleno",taglia:"M",numeri:["M"],cond:"9/10",prezzo:250},
  {id:"r11",lato:"resell",tipo:"abbigliamento",marca:"Gucci",nome:"Felpa logo iridescente",taglia:"L",numeri:["L"],cond:"9/10",prezzo:250},
  {id:"r03",lato:"resell",tipo:"scarpe",marca:"Balenciaga",nome:"Ciabatte in pelliccia sintetica",taglia:"42-43",numeri:[42,43],cond:"Nuovo con cartellino",prezzo:250},
  {id:"r10",lato:"resell",tipo:"abbigliamento",marca:"Balenciaga",nome:"T-shirt con retro in raso",taglia:"L",numeri:["L"],cond:"Nuovo con cartellino",prezzo:220},
  {id:"r05",lato:"resell",tipo:"scarpe",marca:"Miu Miu",nome:"Ciabatte intrecciate blu",taglia:"38",numeri:[38],cond:"Nuovo con cartellino",prezzo:200},
  {id:"r13",lato:"resell",tipo:"abbigliamento",marca:"Miu Miu",nome:"T-shirt con cristalli",taglia:"L",veste:"M",numeri:["L","M"],cond:"Nuovo con cartellino",prezzo:200},
  {id:"r16",lato:"resell",tipo:"abbigliamento",marca:"Valentino",nome:"Felpa VLTN con cappuccio",taglia:"M",numeri:["M"],cond:"Nuovo con cartellino",prezzo:200},
  {id:"r19",lato:"resell",tipo:"abbigliamento",marca:"Valentino",nome:"Felpa VLTN girocollo",taglia:"L",numeri:["L"],cond:"Nuovo con cartellino",prezzo:200},
  {id:"r18",lato:"resell",tipo:"abbigliamento",marca:"Givenchy",nome:"Felpa logo nera",taglia:"L",numeri:["L"],cond:"9/10",prezzo:200},
  {id:"r23",lato:"resell",tipo:"abbigliamento",marca:"Balenciaga",nome:"Top sportivo bianco",taglia:"M",numeri:["M"],cond:"Nuovo con cartellino",prezzo:190},
  {id:"r22",lato:"resell",tipo:"abbigliamento",marca:"Palm Angels",nome:"Pantaloni con fiamme",taglia:"M",numeri:["M"],cond:"Nuovo con cartellino",prezzo:170},
  {id:"r04",lato:"resell",tipo:"scarpe",marca:"Balenciaga",nome:"Ciabatte bianche",taglia:"44",numeri:[44],cond:"Nuovo con cartellino",prezzo:150},
  {id:"r21",lato:"resell",tipo:"abbigliamento",marca:"Gucci",nome:"Pantaloni con banda logo",taglia:"M",numeri:["M"],cond:"9/10",prezzo:150},
  {id:"r09",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"T-shirt Eyes",taglia:"M",numeri:["M"],cond:"9/10",prezzo:130},
  {id:"r07",lato:"resell",tipo:"accessori",marca:"Balenciaga",nome:"Cappellino blu",numeri:[],cond:"Nuovo",prezzo:100},
  {id:"r06",lato:"resell",tipo:"accessori",marca:"Gucci",nome:"Portacarte GG, vari colori",numeri:[],cond:"Nuovo",prezzo:70,cad:true},
  {id:"r27",lato:"resell",tipo:"accessori",marca:"Fendi",nome:"Borsa Baguette FF con tasche",numeri:[]},
  {id:"r28",lato:"resell",tipo:"accessori",marca:"Fendi",nome:"Borsa Peekaboo FF",numeri:[]},
  {id:"r29",lato:"resell",tipo:"accessori",marca:"Fendi",nome:"Borsa Sunshine mini",numeri:[]},
  {id:"r30",lato:"resell",tipo:"accessori",marca:"Fendi",nome:"Pochette Roma in pelle",numeri:[]},
  {id:"r35",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"Abito FF azzurro",numeri:[]},
  {id:"r32",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"T-shirt FF blu",numeri:[]},
  {id:"r33",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"Polo FF nera",numeri:[]},
  {id:"r34",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"Bermuda FF nere",numeri:[]},
  {id:"r31",lato:"resell",tipo:"abbigliamento",marca:"Fendi",nome:"Pantaloni FF neri",numeri:[]}
];

// Foto principali ritagliate e centrate su fondo chiaro: stanno in foto/chiare/. L'originale resta nella scheda.
// Per tornare alla foto normale di un articolo basta aggiungere il suo codice qui sotto.
const SENZA_RITAGLIO = ["a29", "r29", "r31"];
const RITAGLIATE = new Set(PRODOTTI.map(p => p.id).filter(id => !SENZA_RITAGLIO.includes(id)));
// Articoli tagliati, dentro la scatola o con altro nell'inquadratura: nella prima pagina vanno in fondo alle file.
const FOTO_DA_RIFARE = ["a02", "a04", "a05", "a18", "a20", "a21", "a22", "a29", "r06", "r10", "r25", "r26", "r29", "r31"];
