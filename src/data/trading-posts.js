// European trading posts and forts on the coasts of India, as documented around 1650, with the sources each rests on. The sites, dates and
// reference keys follow a 1650 historical-atlas sheet that cites these works; the data points are facts about places and dates, and each one is
// tied to the published source below, not to the sheet. Coordinates are approximate (town centre or the harbour) and flagged so; the dates are
// the ones the sources give, a range where they disagree. Kannada names are drafts for native proofreading.
export const POWERS={
  P:{en:'Portuguese',kn:'ಪೋರ್ಚುಗೀಸ್',shape:'square',color:'#a4262c'},
  D:{en:'Dutch (VOC)',kn:'ಡಚ್ (VOC)',shape:'diamond',color:'#d97a1c'},
  E:{en:'English (East India Company, Courteen)',kn:'ಇಂಗ್ಲಿಷ್',shape:'circle',color:'#1f4fa3'},
  Da:{en:'Danish (Denmark–Norway)',kn:'ಡ್ಯಾನಿಶ್',shape:'triangle',color:'#7a3fa0'},
  Pp:{en:'Portuguese private community (not Crown possession)',kn:'ಖಾಸಗಿ ಪೋರ್ಚುಗೀಸ್ ಸಮುದಾಯ',shape:'hollow',color:'#a4262c'}
}
export const KANARA_SITES=['honnavar','gangolli','basrur','mangalore']

// References, numbered as on the sheet. Links are as cited and have not all been opened; the weekly link check will report any that fail.
export const TRADING_POST_SOURCES=[
  {n:1,title:'J. E. Schwartzberg (ed.), A Historical Atlas of South Asia (1978)',detail:'Plate VI.A.3, p. 46: political and dynastic chronology, 1605–1707.',url:'https://dsal.uchicago.edu/reference/schwartzberg/'},
  {n:2,title:'J. E. Schwartzberg (ed.), A Historical Atlas of South Asia (1978)',detail:'Plate VI.B.2, p. 50: commercial contacts and establishment date bands.',url:'https://dsal.uchicago.edu/iiif/schwartzberg/087.tif'},
  {n:3,title:'TANAP, Provisional Inventory of the Archives of the VOC, Chennai',detail:'Biographical history of the VOC in India, pp. 9–10.',url:'https://docs.globalise.huygens.knaw.nl/tanap/archival-inventories/pdf/Chennai_DutchRecordsENG.pdf'},
  {n:4,title:'W. Foster (ed.), The English Factories in India, 1646–1650 (1914)',detail:'Introduction, pp. xxiv ff.; 1650 correspondence, pp. 273–342.',url:'https://archive.org/details/englishfactories08fost'},
  {n:5,title:'British Library, India Office Records, IOR/G/31: Rajapur',detail:'Administrative context: factory 1637 and the Courteen Association.',url:'https://searcharchives.bl.uk/catalog/036-000177308'},
  {n:6,title:'S. Pendse, “The Dutch factory at Vengurla” (2018)',detail:'International Journal of Maritime History 30(4), pp. 724–732.',url:'https://doi.org/10.1177/0843871417746104'},
  {n:7,title:'The Early English Factories of South-West India',detail:'Durham University thesis, table 1, p. 44: Karwar 1638–1650.',url:'https://etheses.durham.ac.uk/id/eprint/11089/'},
  {n:8,title:'B. S. Shastry, “A Glimpse of the Socio-Economic Conditions of the Port-Towns of Coastal Karnataka …” (1987)',detail:'Studies in Karnataka History and Culture, pp. 95–103.',url:'https://irgu.unigoa.ac.in/drs/handle/unigoa/3524'},
  {n:9,title:'F. C. Danvers, Report on the Portuguese Records (1892)',detail:'p. 60. Archives: siege of Cambolim (Gangolli), surrender January 1653; Barcelor 1652.',url:'https://sabrizain.org/malaya/library/portrecords.pdf'},
  {n:10,title:'A. Paliwal, “The Port of Lahari Bandar and the English …” (1999)',detail:'Proceedings of the Indian History Congress 60, pp. 332–338; M. Ali, The English Factory in Sind (1983): firman of 11 August 1650.',url:'https://www.jstor.org/stable/44144099'},
  {n:11,title:'A. Bocarro / P. B. de Resende, Livro do Estado da Índia Oriental (1646)',detail:'Fort and settlement plans: India Office Map Room catalogue (1878), entry 953.',url:'https://pahar.in'},
  {n:12,title:'“Nagapattinam – A Strategic Port for Maritime Trade …” (2020)',detail:'South Indian History Congress, pp. 1052–1055: transfer of Nagapattinam, 1658.',url:'https://journal.southindianhistorycongress.org/journals/articles/2020/SIHC_2020_321.pdf'},
  {n:13,title:'National Museum of Denmark, “Danish Era (1620–1845)”',detail:'Treaty and trading station established at Tranquebar in 1620.',url:'https://en.natmus.dk'},
  {n:14,title:'The Cambridge History of India, Vol. V: British India (1929)',detail:'p. 37. Coromandel factories: Palakollu from 1613; village lease from 1653.',url:''},
  {n:15,title:'“Iron anchors of Northern Odisha, east coast India” (2014)',detail:'International Journal of Nautical Archaeology: maritime contacts and the historical port of Pipli.',url:''},
  {n:16,title:'“The Maritime Frontier of Burma”, “The Changing Role of Chittagong”',detail:'Arakanese control and VOC records in the 1640s, p. 156.',url:'https://dwc.knaw.nl/DL/publications/PU00010137.pdf'},
  {n:17,title:'R. M. Eaton, “The Deccan: A Golden Age”, in Sultans of Deccan India, 1500–1700 (2015)',detail:'Metropolitan Museum, p. 8: end of Nizam Shahi power in 1636.',url:'https://www.metmuseum.org'},
  {n:18,title:'Maharashtra State Gazetteer, History Part II ch. 9; Part III ch. 1',detail:'Treaty of 1636 (p. 302) and Shivaji’s emerging authority around Pune, 1646–49.',url:'https://gazetteers.maharashtra.gov.in'},
  {n:19,title:'A Handbook of Karnataka (Government of Karnataka, 2015); Census of India',detail:'Dakshina Kannada district handbook (1981): history of the Keladi conquest.',url:'https://censusindia.gov.in/nada/index.php/catalog/29160'},
  {n:20,title:'H. Shashidhar and N. S. Murty, A Historical Atlas of Karnataka (2004)',detail:'Directorate of Census Operations: greatest extent of the Keladi kingdom under Shivappa Nayaka; not the 1650 boundary.',url:''},
  {n:21,title:'“Ahom Acquisition of War Booty”, Ancient Asia 15 (2024)',detail:'p. 85: Asurar Ali treaty of 1639; Ahom king Jayadhvaj Singha, 1648–1663.',url:'https://ancient-asia-journal.com'},
  {n:22,title:'Historical Geography of India, p. 92; Pondicherry Gazetteer, p. 161',detail:'French company 1664; Surat 1668; Masulipatam 1669; Pondicherry 1673–74.',url:'https://ignca.gov.in/Asi_data/14043.pdf'},
  {n:23,title:'Imperial Gazetteer of India: Mysore and Coorg, p. 20; Census 1961',detail:'Madras General Report, p. 74: Mysore, Madurai, Tanjore and Gingee.',url:'https://censusindia.gov.in/nada/index.php/catalog/31243'},
  {n:24,title:'Banglapedia, “Danes, The”; NCERT, North East India (2017)',detail:'Danish retreat 1642; Manikya dynasty in Tripura.',url:'https://en.banglapedia.org/index.php?title=Danes,_The'}
]

// coast: 'west' or 'east'. powers: who held it. from/to: years (null = not given by the sources; the site then shows from the first date of its group). precision: 'approximate' for every coordinate.
const site=(id,coast,en,kn,alt,lat,lng,powers,from,to,status,refs,extra={})=>({id,coast,name:{en,kn},alt,lat,lng,powers,from,to,status,refs,precision:'approximate',...extra})
const RAW_POSTS=[
  site('lahari-bandar','west','Lahari Bandar','ಲಾಹರಿ ಬಂದರು','',24.84,67.43,['E'],1635,1662,'English outpost, 1630s–1662 (intermittent); firman of 1650',[2,10]),
  site('cambay','west','Cambay','ಖಂಭಾತ್','Khambhat',22.32,72.62,['E','D'],1600,null,'English and Dutch offices by the 17th century',[2,3]),
  site('broach','west','Broach','ಭರೂಚ್','Bharuch',21.70,72.99,['E','D'],1600,null,'English and Dutch offices',[2,3]),
  site('surat','west','Surat','ಸೂರತ್','',21.17,72.83,['P','E','D'],1612,null,'English 1612–13; VOC 1617; Portuguese trading agency',[2,3,4]),
  site('diu','west','Diu','ದಿಯು','',20.71,70.98,['P'],1535,null,'Portuguese fort, 1535',[2,11]),
  site('daman','west','Daman','ದಮನ್','',20.41,72.83,['P'],1559,null,'Portuguese possession, 1559',[2,11]),
  site('bassein','west','Bassein','ವಸಾಯಿ / ಬಸೇನ್','Vasai',19.35,72.82,['P'],1534,null,'Portuguese possession, 1534',[2,11]),
  site('bombay','west','Bombay and island estates','ಬೊಂಬಾಯಿ','',18.96,72.83,['P'],1534,1661,'Portuguese in 1650; ceded to the English Crown in 1661',[2,11]),
  site('chaul','west','Chaul','ಚೌಲ್','Revdanda',18.55,72.93,['P'],1521,null,'Portuguese fortified settlement, 1521',[2,11]),
  site('rajapur','west','Rajapur','ರಾಜಾಪುರ','',16.66,73.52,['E'],1637,null,'English factory from 1637; Courteen Association also',[2,5]),
  site('vengurla','west','Vengurla','ವೆಂಗುರ್ಲಾ','',15.86,73.63,['D'],1637,null,'VOC factory from 1637',[3,6]),
  site('goa','west','Goa (Old Goa)','ಗೋವಾ','',15.50,73.91,['P'],1510,null,'Portuguese headquarters in Asia, conquest 1510',[2,11]),
  site('karwar','west','Karwar','ಕಾರವಾರ','',14.81,74.13,['E'],1638,1650,'Courteen/English factory 1638–1650; seized in 1650',[4,7]),
  site('honnavar','west','Honnavar','ಹೊನ್ನಾವರ','',14.28,74.44,['P'],1568,1653,'Portuguese fort, 1568–69; lost in 1652–54',[8,9],{keladi:true}),
  site('gangolli','west','Gangolli','ಗಂಗೊಳ್ಳಿ','Cambolim',13.43,74.67,['P'],1633,1653,'Portuguese fort built by 1633; taken in 1652–53',[8,9],{keladi:true}),
  site('basrur','west','Basrur','ಬಸ್ರೂರು','Barcelor',13.63,74.70,['P'],1568,1652,'Portuguese fort, 1568–69; taken in 1652',[8,9],{keladi:true}),
  site('mangalore','west','Mangalore','ಮಂಗಳೂರು','',12.87,74.84,['P'],1568,1653,'Portuguese fort, 1568–69; taken in 1652–54',[8,9],{keladi:true}),
  site('cannanore','west','Cannanore','ಕಣ್ಣೂರು','Kannur',11.87,75.37,['P'],1505,1663,'Portuguese fort until 1663',[2,3]),
  site('cranganore','west','Cranganore','ಕೊಡುಂಗಲ್ಲೂರು','Kodungallur',10.22,76.20,['P'],1523,1662,'Portuguese fort until 1661–62',[2,3]),
  site('cochin','west','Cochin','ಕೊಚ್ಚಿ','Kochi',9.97,76.24,['P'],1503,1663,'Portuguese settlement until 1663',[2,3]),
  site('kayamkulam','west','Kayamkulam','ಕಾಯಂಕುಳಂ','',9.17,76.50,['D'],1647,null,'VOC trading post from 1647 (archive inventory)',[3]),
  site('quilon','west','Quilon','ಕೊಲ್ಲಂ','Kollam',8.88,76.59,['P'],1502,1661,'Portuguese; Dutch takeover 1661 (after conflict)',[2,3]),
  site('tuticorin','east','Tuticorin','ತೂತುಕುಡಿ','Thoothukudi',8.80,78.15,['P'],1540,1658,'Portuguese on the Fishery Coast; Dutch seizure 1658',[2,3]),
  site('kayalpatnam','east','Kayalpatnam','ಕಾಯಲ್‌ಪಟ್ಟಣಂ','',8.57,78.12,['D'],1645,null,'VOC factory established 1645',[3]),
  site('negapatam','east','Negapatam','ನಾಗಪಟ್ಟಣಂ','Nagapattinam',10.77,79.84,['P'],1550,1658,'Portuguese until Dutch seizure in 1658',[2,3,12]),
  site('tranquebar','east','Tranquebar','ತರಂಗಂಬಾಡಿ','Tharangambadi',11.03,79.85,['Da'],1620,null,'Danish fort and trading station, treaty 1620',[13]),
  site('teganapatam','east','Teganapatam','ದೇವನಾಂಪಟ್ಟಣಂ','Cuddalore',11.75,79.77,['D'],1600,null,'Dutch factory before 1650; English Fort St David later',[2,3]),
  site('sao-tome','east','São Tomé','ಸಾಂತೋಮ್ / ಮೈಲಾಪುರ','Mylapore',13.03,80.28,['P'],1520,null,'Portuguese settlement; not yet French',[2,11]),
  site('madras','east','Madras (Fort St George)','ಮದ್ರಾಸ್','',13.08,80.29,['E'],1639,null,'English grant 1639; fortified post 1640',[2,4]),
  site('pulicat','east','Pulicat (Fort Geldria)','ಪುಲಿಕಾಟ್','',13.42,80.32,['D'],1610,null,'VOC factory 1610; fort 1610s',[2,3]),
  site('nizampatnam','east','Nizampatnam','ನಿಜಾಂಪಟ್ಟಣಂ','Petapoli',15.90,80.67,['E','D'],1606,null,'Dutch factory 1606; English trading post by the 1620s',[2,3,4]),
  site('masulipatam','east','Masulipatam','ಮಚಲಿಪಟ್ಟಣಂ','Machilipatnam',16.18,81.14,['E','D'],1605,null,'VOC 1605; English 1611, returned 1630',[2,3,4]),
  site('palakollu','east','Palakollu','ಪಾಲಕೊಲ್ಲು','',16.52,81.73,['D'],1613,null,'VOC factory documented from 1613; later village lease',[2,14]),
  site('viravasaram','east','Viravasaram','ವೀರವಾಸರಂ','',16.54,81.50,['E'],1634,1663,'English factory, 1634–63',[2]),
  site('draksharama','east','Draksharama','ದ್ರಾಕ್ಷಾರಾಮ','Dracharam',16.79,82.06,['D'],1638,1680,'Dutch factory c. 1638–80, delta hinterland',[2]),
  site('balasore','east','Balasore','ಬಾಲಾಸೋರ್','',21.49,86.93,['E','D'],1633,null,'English and Dutch houses documented in the 1650 record',[3,4]),
  site('pipli','east','Pipli','ಪಿಪ್ಲಿ','Subarnarekha mouth',21.60,87.00,['E','D'],1630,null,'Dutch and English commercial posts; location approximate',[2,3,15]),
  site('hooghly','east','Hooghly / Chinsurah','ಹೂಗ್ಲಿ / ಚಿನ್ಸುರಾ','',22.90,88.39,['D'],1635,null,'VOC established 1635; the first English factory here is from 1651',[3,4]),
  site('chittagong','east','Chittagong','ಚಟ್ಟಾಗಾಂವ್','',22.34,91.83,['Pp'],1517,null,'Portuguese private community under Arakan, not Crown possession',[2,16])
]

// Where the sheet's sources give no start date, the start year is a rounded estimate used only so the post appears in a sensible span of years. These are
// marked `fromApprox` and shown as "start year approximate"; each is a task for a reviewer to replace with a cited date.
const APPROX_START=new Set(['cambay','broach','cannanore','cranganore','cochin','quilon','tuticorin','negapatam','teganapatam','sao-tome','balasore','pipli','chittagong'])
export const TRADING_POSTS=RAW_POSTS.map(p=>APPROX_START.has(p.id)?{...p,fromApprox:true}:p)

// Statements that keep a 1650 view honest: what had not happened yet, and what had already ended.
export const CHRONOLOGY_CHECKS={
  en:['Bombay was Portuguese in 1650; the English Crown acquired it in 1661.','English Hooghly (1651), French Surat (1668) and Pondicherry (1673–74) are later.','The Danes had withdrawn from Pipli and Balasore by 1642; Tranquebar is the Danish post shown.','Karwar is included because it existed during part of the calendar year 1650.'],
  kn:['೧೬೫೦ರಲ್ಲಿ ಬೊಂಬಾಯಿ ಪೋರ್ಚುಗೀಸರ ವಶದಲ್ಲಿತ್ತು; ಇಂಗ್ಲಿಷ್ ಕಿರೀಟ 1661ರಲ್ಲಿ ಪಡೆಯಿತು.','ಇಂಗ್ಲಿಷ್ ಹೂಗ್ಲಿ (1651), ಫ್ರೆಂಚ್ ಸೂರತ್ (1668) ಮತ್ತು ಪುದುಚೇರಿ (1673–74) ನಂತರದವು.','1642ರ ವೇಳೆಗೆ ಡೇನರು ಪಿಪ್ಲಿ ಮತ್ತು ಬಾಲಾಸೋರ್‌ನಿಂದ ಹಿಂದೆ ಸರಿದಿದ್ದರು; ತರಂಗಂಬಾಡಿ ಡ್ಯಾನಿಶ್ ನೆಲೆ.','೧೬೫೦ರ ಕ್ಯಾಲೆಂಡರ್ ವರ್ಷದ ಒಂದು ಭಾಗದಲ್ಲಿ ಇತ್ತೆಂಬ ಕಾರಣಕ್ಕೆ ಕಾರವಾರವನ್ನು ಸೇರಿಸಲಾಗಿದೆ.']
}

// Is the post there in `year`? An unknown end means it lasts beyond the period the sources cover; an unknown start was filled with a first documented date.
export const postsForYear=(year,posts=TRADING_POSTS)=>posts.filter(p=>(p.from==null||p.from<=year)&&(p.to==null||year<=p.to))
export const postSources=post=>post.refs.map(n=>TRADING_POST_SOURCES.find(s=>s.n===n)).filter(Boolean)
