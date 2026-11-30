// Pages of Palimpsest (palimpsest.world) about Karnataka's dynasties and India's connections, offered as links only.
// Palimpsest's writing and compiled data are CC BY-SA 4.0, which cannot be merged into this atlas's non-commercial terms, so nothing is copied; see LICENSING.md 3.18.
// Titles are the pages' own titles; every URL was opened on 2026-11-30. The pages are in English.
const link=(path,title)=>({url:`https://palimpsest.world/${path}`,title})
export const PALIMPSEST_LINKS={
  dynasties:[
    link('polity/maurya-empire','Maurya Empire, 318–171 BCE'),
    link('polity/satavahana-dynasty','Satavahana Dynasty, 225 BCE–223 CE'),
    link('polity/kadamba-empire','Kadamba Empire, 353–554 CE'),
    link('polity/chalukya-dynasty','Chalukya Dynasty, 555–756 CE'),
    link('polity/rashtrakuta-dynasty','Rashtrakuta Dynasty, 755–989 CE'),
    link('polity/western-chalukya-empire','Western Chalukya Empire, 980–1187 CE'),
    link('polity/hoysala-kingdom','Hoysala Kingdom, 1111–1351 CE'),
    link('polity/vijayanagara-empire','Vijayanagara Empire, 1344–1571 CE'),
    link('polity/bahmani-sultanate','Bahmani Sultanate, 1352–1491 CE'),
    link('polity/kingdom-of-mysore','Kingdom of Mysore, 1572–1799 CE'),
    link('polity/chola-empire','Chola Empire, 850–1259 CE'),
    link('polity/late-pallava-empire','Late Pallava Empire, 283–805 CE'),
  ],
  stories:[
    link('dossier/alexandria-maurya-250bce','Alexandria & Pataliputra: Hellenistic Egypt Meets Mauryan India (250 BCE)'),
    link('dossier/mamallapuram-pallava-shankara-720','Mamallapuram & Kanchipuram: Pallava Shore Temples, Grantha & Adi Shankara (720 CE)'),
    link('dossier/ellora-rashtrakuta-deccan-780','Ellora & the Rashtrakuta Three-Faith Rock Temples (780 CE)'),
    link('dossier/srivijaya-chola-1025','Palembang & Nagapattinam: Srivijaya & the Chola Seas (1025 CE)'),
    link('dossier/vijayanagara-1520','Vijayanagara at Its Zenith'),
    link('dossier/indian-ocean-1607','The Monsoon Web: Aceh, Bantam & Mughal Ports'),
    link('dossier/mysore-malabar-1792',"Seringapatam: Tipu Sultan's Chanceries, Mysorean Rockets & District Looms (1792)"),
    link('trail/how-zero-reached-you','How Zero (0) Reached Your Keyboard'),
    link('trail/chili-pepper-plot','The Chili Pepper Plot'),
  ],
}
