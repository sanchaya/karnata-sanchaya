// Historical maps of India that the atlas can show, with their sources. Phase 1 (2026-12-08): the 33 plates of Charles Joppen, S.J., Historical Atlas of India
// (London: Longmans, Green, 1914), scanned by the Internet Archive (item historicalatlaso00jopprich, marked NOT_IN_COPYRIGHT; verify the status in India before wide
// promotion). Double-page plates were stitched and rotated upright and saved as WebP (1,500 px). `year` is the date a plate depicts (null = not dated).
// `sharedFrame` marks plates drawn on one common graticule (lat 5 to 35 N, long 70 to 90 E, Perthes, Gotha), so one georeference fits all of them.
// Not done yet: gallery page, georeferencing and the map-layer overlay, and the Commons maps listed below.
export const JOPPEN_SOURCE={title:'Historical Atlas of India, for the use of high schools, colleges and private students',author:'Charles Joppen, S.J.',publisher:'Longmans, Green & Co., London',year:1914,url:'https://archive.org/details/historicalatlaso00jopprich',licence:'Public domain (Internet Archive: NOT_IN_COPYRIGHT, US)'}
export const JOPPEN_MAPS=[
  {id:'joppen-01',plate:1,title:"Surface and Vegetation",year:null,image:'maps/joppen/m01.webp',width:1500,height:1230,sharedFrame:false},
  {id:'joppen-02',plate:2,title:"To illustrate Ancient Aryan India",year:null,image:'maps/joppen/m02.webp',width:1500,height:1230,sharedFrame:false},
  {id:'joppen-03',plate:3,title:"Alexander's Empire in 326 B.C.",year:-326,image:'maps/joppen/m03.webp',width:1500,height:1197,sharedFrame:false},
  {id:'joppen-04',plate:4,title:"To illustrate Alexander's Indian Campaign",year:-326,image:'maps/joppen/m04.webp',width:1500,height:1197,sharedFrame:false},
  {id:'joppen-05',plate:5,title:"India in 250 B.C.",year:-250,image:'maps/joppen/m05.webp',width:916,height:1500,sharedFrame:false},
  {id:'joppen-06',plate:6,title:"India in the 2nd Century A.D.",year:150,image:'maps/joppen/m06.webp',width:916,height:1500,sharedFrame:false},
  {id:'joppen-07',plate:7,title:"India in 350 A.D.",year:350,image:'maps/joppen/m07.webp',width:916,height:1500,sharedFrame:false},
  {id:'joppen-08',plate:8,title:"The Empire of the White Huns in the 6th Century A.D.",year:550,image:'maps/joppen/m08.webp',width:916,height:1500,sharedFrame:false},
  {id:'joppen-09',plate:9,title:"India in the 7th Century A.D.",year:650,image:'maps/joppen/m09.webp',width:1175,height:1500,sharedFrame:true},
  {id:'joppen-10',plate:10,title:"India in 1022 A.D.",year:1022,image:'maps/joppen/m10.webp',width:1175,height:1500,sharedFrame:true},
  {id:'joppen-11',plate:11,title:"India in 1236 A.D.",year:1236,image:'maps/joppen/m11.webp',width:1176,height:1500,sharedFrame:true},
  {id:'joppen-12',plate:12,title:"India in 1318 A.D.",year:1318,image:'maps/joppen/m12.webp',width:1189,height:1500,sharedFrame:true},
  {id:'joppen-13',plate:13,title:"India in 1398 A.D.",year:1398,image:'maps/joppen/m13.webp',width:1160,height:1500,sharedFrame:true},
  {id:'joppen-14',plate:14,title:"India in 1525 A.D.",year:1525,image:'maps/joppen/m14.webp',width:1160,height:1500,sharedFrame:true},
  {id:'joppen-15',plate:15,title:"The Portuguese Power in the East at its Zenith, 1550–1600",year:1575,image:'maps/joppen/m15.webp',width:1500,height:1160,sharedFrame:false},
  {id:'joppen-16',plate:16,title:"The Territory of Goa",year:1600,image:'maps/joppen/m16.webp',width:970,height:1500,sharedFrame:false},
  {id:'joppen-17',plate:17,title:"The Portuguese Provinces of the North",year:1600,image:'maps/joppen/m17.webp',width:970,height:1500,sharedFrame:false},
  {id:'joppen-18',plate:18,title:"India in 1605 A.D.",year:1605,image:'maps/joppen/m18.webp',width:1160,height:1500,sharedFrame:true},
  {id:'joppen-19',plate:19,title:"India in 1700 A.D.",year:1700,image:'maps/joppen/m19.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-20',plate:20,title:"To illustrate the Early Mahratta History",year:1650,image:'maps/joppen/m20.webp',width:1167,height:1500,sharedFrame:false},
  {id:'joppen-21',plate:21,title:"Mysore, the Dominions of Chick Deo Raja Wadeyar, 1704",year:1704,image:'maps/joppen/m21.webp',width:938,height:1500,sharedFrame:false},
  {id:'joppen-22',plate:22,title:"The Wars between the English and French in the Carnatic, 1746–1763",year:1755,image:'maps/joppen/m22.webp',width:938,height:1500,sharedFrame:false},
  {id:'joppen-23',plate:23,title:"India in 1751 A.D.",year:1751,image:'maps/joppen/m23.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-24',plate:24,title:"Haidar's Dominions in 1780 A.D.",year:1780,image:'maps/joppen/m24.webp',width:951,height:1500,sharedFrame:false},
  {id:'joppen-25',plate:25,title:"The Four Mysore Wars, 1784",year:1784,image:'maps/joppen/m25.webp',width:951,height:1500,sharedFrame:false},
  {id:'joppen-26',plate:26,title:"The Principal Mahratta States in 1795",year:1795,image:'maps/joppen/m26.webp',width:1500,height:1183,sharedFrame:false},
  {id:'joppen-27',plate:27,title:"India in 1795 A.D.",year:1795,image:'maps/joppen/m27.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-28',plate:28,title:"India in 1805 A.D.",year:1805,image:'maps/joppen/m28.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-29',plate:29,title:"India in 1823 A.D.",year:1823,image:'maps/joppen/m29.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-30',plate:30,title:"India in 1848 A.D.",year:1848,image:'maps/joppen/m30.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-31',plate:31,title:"India in 1856 A.D.",year:1856,image:'maps/joppen/m31.webp',width:1183,height:1500,sharedFrame:true},
  {id:'joppen-32',plate:32,title:"The Growth of British Bengal, Assam and Burma",year:1900,image:'maps/joppen/m32.webp',width:1167,height:1500,sharedFrame:false},
  {id:'joppen-33',plate:33,title:"The Indian Empire in 1914 A.D.",year:1914,image:'maps/joppen/m33.webp',width:1500,height:1169,sharedFrame:false}
]

// Wikimedia Commons, Category:1650s maps of India: the four files that Commons marks public domain, shown at 2,200 px. The category's fifth file, Sanson's 1654
// "L'Inde deça et delà le Gange" (Sorbonne library scan), is offered under CC BY-SA 4.0, which cannot be merged into this atlas's licence; it is linked, not copied.
const commons=(id,title,year,n,w,h,author,credit,page)=>({id,title,year,image:`maps/commons/c${n}.webp`,width:w,height:h,author,credit,page,licence:'Public domain (as marked on Wikimedia Commons)'})
export const COMMONS_MAPS=[
  commons('commons-sanson-mogol','L’Inde deçà et delà le Gange: the Empire of the Grand Mogul (Sanson, 1651; published 1695)',1651,1,2200,1687,'Nicolas Sanson','Image from the Brown / L. Brown collection set on Wikimedia Commons (A-3-37-08)','https://commons.wikimedia.org/wiki/File:A-3-37-08-Grand-Mogol-Empire-India.jpg'),
  commons('commons-sanson-south','Partie méridionale de l’Inde (Sanson, 1651; published 1695)',1651,2,2200,1674,'Nicolas Sanson','Image from the L. Brown collection set on Wikimedia Commons (A-3-37-09)','https://commons.wikimedia.org/wiki/File:A-3-37-09-India.jpg'),
  commons('commons-sanson-1658','L’Inde deçà et delà le Gange, in Cartes générales de toutes les parties du monde (Sanson, 1658)',1658,3,2200,1651,'Nicolas Sanson (engravers named in the catalogue record)','Bibliothèque nationale de France, Gallica, btv1b52510038g (page 35 of 388), via Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:1650s_maps_of_India'),
  commons('commons-hondius-1659','Indes orientales ou du Gange, in Trésor des cartes géographiques des principaux états de l’univers (after Hondius and Mercator, 1659)',1659,4,2200,1612,'After Henricus Hondius and Gerard Mercator','Bibliothèque nationale de France, Gallica, btv1b52511195b (page 59 of 85), via Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:1650s_maps_of_India')
]
export const COMMONS_BY_SA_POINTER={title:'Sanson, L’Inde deçà et delà le Gange (1654), Sorbonne library scan',licence:'CC BY-SA 4.0 (not copied; link only)',url:'https://commons.wikimedia.org/wiki/Category:1650s_maps_of_India'}

// Georeference of the shared-frame plates (Perthes, Gotha; conic-like projection, lat 5 to 35 N and long 70 to 90 E labelled). A rectangle of latitude and longitude
// fitted by eye against the coast and the labelled graticule; the printed projection is not Mercator, so the edges drift by up to about a degree. Shown as an approximate overlay.
export const SHARED_FRAME_BOUNDS=[[1.7,65.0],[35.7,94.4]]
export const overlayPlates=()=>JOPPEN_MAPS.filter(m=>m.sharedFrame&&m.year!=null)
// The plate to show for a year: the nearest dated plate, looking back at most 120 years or forward at most 40; null when none is that near.
export const plateForYear=(year,plates=overlayPlates())=>{
  const before=plates.filter(m=>m.year<=year).sort((a,b)=>b.year-a.year)[0],after=plates.filter(m=>m.year>year).sort((a,b)=>a.year-b.year)[0]
  const near=[before&&year-before.year<=120?[year-before.year,before]:null,after&&after.year-year<=40?[after.year-year,after]:null].filter(Boolean).sort((a,b)=>a[0]-b[0])
  return near[0]?.[1]||null
}
export const ALL_HISTORICAL_MAPS=[...JOPPEN_MAPS.map(m=>({...m,author:JOPPEN_SOURCE.author,credit:`${JOPPEN_SOURCE.title} (${JOPPEN_SOURCE.publisher}, ${JOPPEN_SOURCE.year}), Internet Archive`,page:JOPPEN_SOURCE.url,licence:JOPPEN_SOURCE.licence})),...COMMONS_MAPS]
