const faroese = {
  "Find færøske radio- og tv-kanaler. Nyheder, musik, sport og lokale udsendelser samlet ét sted.": "Finn føroyskar útvarps- og sjónvarpsrásir. Tíðindi, tónleikur, ítróttur og lokalar sendingar á einum stað.",
  "Kanaloversigter": "Rásaryvirlit",
  "Radio": "Útvarp",
  "TV": "Sjónvarp",
  "Favoritter": "Yndisrásir",
  "Sprog": "Mál",
  "FØROYAR · FÆRØERNE": "FØROYAR",
  "Alt på ét sted": "Alt á einum stað",
  "Nyheder, musik, sport og lokale udsendelser fra Færøerne. Lyt til radio, eller find en tv-kanal.": "Tíðindi, tónleikur, ítróttur og lokalar sendingar úr Føroyum. Lurta eftir útvarpi ella finn eina sjónvarpsrás.",
  "Lyt til radio": "Lurta eftir útvarpi",
  "Find tv-kanaler": "Finn sjónvarpsrásir",
  "Radiostationer": "Útvarpsrásir",
  "Søg efter en station": "Leita eftir einari útvarpsrás",
  "Filtrér efter kategori": "Síla eftir bólki",
  "Alle": "Allar",
  "Nyheder": "Tíðindi",
  "Musik": "Tónleikur",
  "Kristen radio": "Kristiligt útvarp",
  "Specialkanaler": "Serrásir",
  "Tv-kanaler": "Sjónvarpsrásir",
  "Søg efter en tv-kanal": "Leita eftir einari sjónvarpsrás",
  "Kilder": "Keldur",
  "Radioafspiller": "Útvarpsavspælari",
  "Afspil": "Spæl",
  "Luk afspilleren": "Lat avspælaran aftur",
  "Åbn lytterlink": "Opna lurtileinkið",
  "Nyheder, kultur og sport": "Tíðindi, mentan og ítróttur",
  "Nyheder, debat og sport": "Tíðindi, kjak og ítróttur",
  "Pop og aktuelle hits": "Popptónleikur og nýggj hitt",
  "Tidligere Rás 2 · hits, nyheder og sport": "Fyrr Rás 2 · hitt, tíðindi og ítróttur",
  "Kristen musik og udsendelser": "Kristiligur tónleikur og sendingar",
  "Kristen radio og bibellæsning": "Kristiligt útvarp og bíbliulestur",
  "Netradio fra Norðlýsið": "Netútvarp frá Norðlýsinum",
  "Musikradio fra Stream.fo": "Tónleikarás hjá Stream.fo",
  "Lokalradio fra Klaksvík": "Lokalt útvarp úr Klaksvík",
  "Julemusik fra Stream.fo": "Jólatónleikur frá Stream.fo",
  "Ekstra lydkanal fra KVF": "Eyka ljóðrás hjá KVF",
  "Lyd fra Lagtingets møder": "Ljóð frá tingfundum",
  "Nyheder, kultur og færøske udsendelser": "Tíðindi, mentan og føroyskar sendingar",
  "Kringvarp Føroyas anden tv-kanal": "Onnur sjónvarpsrás hjá Kringvarpi Føroya",
  "Ekstra udsendelser, når kanalen sender": "Eykasendingar, tá ið rásin sendir",
  "Møder og debatter fra Lagtinget": "Tingfundir og kjak úr Løgtinginum",
  "Kristent tv med færøske udsendelser": "Kristiligt sjónvarp við føroyskum sendingum",
  "Se live hos KVF": "Hygg beinleiðis hjá KVF",
  "Åbn hos KVF": "Opna hjá KVF",
  "Se udsendelser": "Hygg at sendingum",
  "Favorit": "Yndisrás",
  "1 tv-kanal": "1 sjónvarpsrás",
  "tv-kanaler": "sjónvarpsrásir",
  "1 station": "1 útvarpsrás",
  "stationer": "útvarpsrásir",
  "Tryk på hjertet ved en tv-kanal for at gemme den her.": "Trýst á hjartað við eina sjónvarpsrás fyri at goyma hana her.",
  "Ingen tv-kanaler matcher din søgning.": "Eingin sjónvarpsrás samsvarar við tína leiting.",
  "Tryk på hjertet ved en station for at gemme den her.": "Trýst á hjartað við eina útvarpsrás fyri at goyma hana her.",
  "Ingen stationer matcher din søgning.": "Eingin útvarpsrás samsvarar við tína leiting.",
  "Sæt på pause": "Steðga",
  "KVFs lyd kunne ikke startes. Tryk på Afspil for at prøve igen.": "Ljóðið hjá KVF fekst ikki í gongd. Trýst á Spæl fyri at royna aftur.",
  "Kunne ikke afspille. Prøv lytterlinket.": "Bar ikki til at spæla. Royn lurtileinkið.",
  "Sat på pause": "Steðgað",
  "Forbinder …": "Samband verður fingið …",
  "Spiller live": "Spælir beinleiðis"
};

const languageKey = 'oyggjar-radio-language';
let language = 'fo';
try {
  if (localStorage.getItem(languageKey) === 'da') language = 'da';
} catch {}

const t = text => language === 'fo' ? (faroese[text] || text) : text;

function applyLanguage() {
  document.documentElement.lang = language;
  for (const [name, attribute] of Object.entries({
    text: 'textContent', label: 'aria-label', placeholder: 'placeholder', description: 'content'
  })) {
    document.querySelectorAll('[data-' + name + ']').forEach(element => {
      const translated = t(element.dataset[name]);
      if (name === 'text') element.textContent = translated;
      else element.setAttribute(attribute, translated);
    });
  }
  document.title = 'Oyggjaradio - ' + t('Alt på ét sted');
  document.getElementById('language').value = language;
}
