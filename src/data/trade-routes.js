// Ports and trade routes of the Indian Ocean world as they bear on India and Karnataka. Every route is a SCHEMATIC line through waypoints: it shows which
// places were joined and in which years, not a surveyed track or a ship's course. Years are rounded spans from the general works listed below, not
// from a source for each line; each item is therefore marked `schematic` and awaits a reviewer who can tie it to a page. Kannada names are drafts.
export const TRADE_SOURCES=[
  {n:1,title:'K. N. Chaudhuri, Trade and Civilisation in the Indian Ocean (Cambridge University Press, 1985)',detail:'The monsoon system, the routes and the ports of the Arabian Sea and the Bay of Bengal.'},
  {n:2,title:'S. Subrahmanyam, The Portuguese Empire in Asia, 1500–1700 (Longman, 1993)',detail:'Portuguese routes, the horse trade and the western Indian ports.'},
  {n:3,title:'A. Das Gupta, Indian Merchants and the Decline of Surat, c. 1700–1750 (1979)',detail:'Surat, Gujarat and the overland routes to the Mughal interior.'},
  {n:4,title:'M. N. Pearson, Merchants and Rulers in Gujarat (University of California Press, 1976)',detail:'Gujarat ports and the Red Sea and Persian Gulf trade.'},
  {n:5,title:'S. F. Dale, Indian Merchants and Eurasian Trade, 1600–1750 (Cambridge University Press, 1994)',detail:'Overland and maritime trade networks of Indian merchants.'},
  {n:6,title:'J. E. Schwartzberg (ed.), A Historical Atlas of South Asia (1978), Plate VI.B.2',detail:'Commercial contacts and their date bands (see the trading posts register, reference 2).'},
  {n:7,title:'B. S. Shastry, “A Glimpse of the Socio-Economic Conditions of the Port-Towns of Coastal Karnataka …” (1987)',detail:'The coastal ports of Karnataka and their hinterland (trading posts register, reference 8).'}
]
export const ROUTE_KINDS={sea:{en:'Sea route (schematic)',kn:'ಸಮುದ್ರ ಮಾರ್ಗ (ಯೋಜನಾ ರೇಖೆ)',color:'#2b6fa8',dash:'7 6'},road:{en:'Overland route (schematic)',kn:'ಭೂ ಮಾರ್ಗ (ಯೋಜನಾ ರೇಖೆ)',color:'#8a5a2b',dash:null}}

const port=(id,en,kn,lat,lng,from,to,note,refs)=>({id,name:{en,kn},lat,lng,from,to,note,refs,status:'schematic'})
export const PORTS=[
  port('calicut','Calicut','ಕಲ್ಲಿಕೋಟೆ',11.25,75.77,1300,1800,'Chief pepper and spice port of the Malabar coast.',[1,2]),
  port('bhatkal','Bhatkal','ಭಟ್ಕಳ',13.97,74.56,1300,1800,'Port of the Karnataka coast serving the Vijayanagara and later inland states.',[2,7]),
  port('kumta','Kumta','ಕುಮಟಾ',14.43,74.41,1500,1800,'Small port of the Uttara Kannada coast.',[7]),
  port('malpe','Malpe (Udupi)','ಮಲ್ಪೆ (ಉಡುಪಿ)',13.35,74.70,1500,1800,'Coastal landing of the Tulu country.',[7]),
  port('belekeri','Belekeri','ಬೇಲೆಕೇರಿ',14.68,74.25,1500,1800,'Small port of the Uttara Kannada coast near Ankola.',[7]),
  port('mirjan','Mirjan','ಮಿರ್ಜಾನ್',14.49,74.50,1500,1800,'River port and fort of the Kumta area.',[7]),
  port('kundapur','Kundapur (Coondapoor)','ಕುಂದಾಪುರ',13.62,74.69,1500,1800,'River port of the Tulu country near Basrur.',[7]),
  port('barkur','Barkur','ಬಾರ್ಕೂರು',13.48,74.76,1300,1700,'Old capital and river port of the Alupas on the Sitanadi.',[7]),
  port('ullal','Ullal','ಉಳ್ಳಾಲ',12.80,74.85,1500,1800,'Port near Mangalore, seat of the Abbakka queens.',[7]),
  port('sadashivgad','Sadashivgad','ಸದಾಶಿವಗಡ',14.80,74.12,1600,1800,'Fort and landing north of Karwar.',[7]),
  port('hormuz','Hormuz','ಹೊರ್ಮುಜ್',27.06,56.46,1300,1650,'Gateway of the Persian Gulf; Portuguese fortress from 1515.',[1,2,4]),
  port('muscat','Muscat','ಮಸ್ಕತ್',23.61,58.59,1500,1800,'Arabian port on the route between the Gulf and India.',[1,2]),
  port('aden','Aden','ಏಡನ್',12.78,45.03,1300,1800,'Entrance to the Red Sea.',[1,4]),
  port('jeddah','Jeddah','ಜಿದ್ದಾ',21.49,39.17,1300,1800,'Red Sea port serving Mecca and Egypt.',[1,4]),
  port('colombo','Colombo','ಕೊಲಂಬೊ',6.93,79.85,1500,1800,'Cinnamon port of Ceylon.',[1,2]),
  port('aceh','Aceh','ಆಚೆ',5.55,95.32,1500,1800,'Northern Sumatra, a pepper port and Muslim sultanate.',[1]),
  port('malacca','Malacca','ಮಲಕ್ಕಾ',2.19,102.25,1400,1800,'The meeting point of the Indian Ocean and the South China Sea trades.',[1,2])
]
const route=(id,kind,en,kn,from,to,path,note,refs)=>({id,kind,name:{en,kn},from,to,path,note,refs,status:'schematic'})
export const ROUTES=[
  route('hormuz-goa','sea','Hormuz to Goa','ಹೊರ್ಮುಜ್‌ನಿಂದ ಗೋವಾ',1500,1650,[[27.06,56.46],[25.3,57.2],[23.61,58.59],[21.2,63],[20.7,70.98],[15.5,73.91]],'Persian horses and goods in; cloth and spices out.',[2,4]),
  route('red-sea-malabar','sea','Red Sea to Malabar','ಕೆಂಪು ಸಮುದ್ರದಿಂದ ಮಲಬಾರ್',1300,1700,[[21.49,39.17],[12.78,45.03],[12.5,52],[11.9,62],[11.25,75.77]],'Spices and cloth to the Red Sea and on to Egypt and Europe.',[1,4]),
  route('malabar-malacca','sea','Malabar to Malacca','ಮಲಬಾರ್‌ನಿಂದ ಮಲಕ್ಕಾ',1400,1800,[[9.97,76.24],[6.93,79.85],[5.55,95.32],[2.19,102.25]],'Cloth and pepper eastward; spices and tin westward.',[1,2]),
  route('coromandel-malacca','sea','Coromandel to Malacca','ಕೋರಮಂಡಲದಿಂದ ಮಲಕ್ಕಾ',1400,1800,[[13.08,80.29],[10.8,86],[7.5,92],[5.55,95.32],[2.19,102.25]],'Coromandel cotton cloth for the spice islands.',[1,6]),
  route('goa-hampi','road','Goa to Hampi (horse road)','ಗೋವಾದಿಂದ ಹಂಪಿ (ಕುದುರೆ ಮಾರ್ಗ)',1510,1565,[[15.5,73.91],[15.36,75.12],[15.34,76.46]],'Horses landed at Goa for the Vijayanagara army, until the city fell in 1565.',[2]),
  route('honnavar-ikkeri','road','Honnavar to Ikkeri and Bidnur','ಹೊನ್ನಾವರದಿಂದ ಇಕ್ಕೇರಿ, ಬಿದನೂರು',1500,1763,[[14.28,74.44],[14.17,75.0],[13.82,75.07]],'Coast to capital of the Keladi Nayakas through the Western Ghats; pepper, rice and horses.',[7]),
  route('surat-agra','road','Surat to Burhanpur and Agra','ಸೂರತ್‌ನಿಂದ ಬುರ್ಹಾನ್‌ಪುರ, ಆಗ್ರಾ',1600,1750,[[21.17,72.83],[21.31,76.23],[26.22,78.18],[27.18,78.02]],'Cloth and indigo from the interior to the port, silver and goods back.',[3,5]),
  route('masulipatam-golconda','road','Masulipatam to Golconda','ಮಚಲಿಪಟ್ಟಣದಿಂದ ಗೋಲ್ಕೊಂಡ',1580,1687,[[16.18,81.14],[16.5,80.6],[17.38,78.40]],'The port of the Qutb Shahi kingdom and its capital; cloth and diamonds.',[1,5])
]
const inYear=(x,year)=>(x.from==null||x.from<=year)&&(x.to==null||year<=x.to)
export const portsForYear=(year,ports=PORTS)=>ports.filter(p=>inYear(p,year))
export const routesForYear=(year,routes=ROUTES)=>routes.filter(r=>inYear(r,year))
export const tradeSources=item=>item.refs.map(n=>TRADE_SOURCES.find(s=>s.n===n)).filter(Boolean)
