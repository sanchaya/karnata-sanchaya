// Historical and current educational institutions and universities in Karnataka, as sourced records.
//  - Current universities and institutes come from Wikipedia's "List of universities in Karnataka" through scripts/import-karnataka-universities.mjs
//    (name, town, kind, founding year; points from Wikipedia and Wikidata; districts worked out from the district boundary file).
//  - Historical institutions are written by hand, each from a page that was opened (`evidence`), with the atlas's own records linked where they exist.
// Founding years are as the sources give them: a year in a list is not a verified date. Colleges and schools are not yet included
// beyond the historical ones named here; the official lists (UGC, AISHE) are the source for those and are still to be added.
// Kannada notes are drafts and need a native proofreading.
import { educationUniversityRows, educationUniversitiesAccessed } from './education-universities.generated.js'

const P=(en,kn)=>({en,kn})
const ev=(title,locator,status='read')=>({title,locator,status})
const LIST=(row)=>ev('Wikipedia, “List of universities in Karnataka” (en.wikipedia.org)',`${row.category} table, row “${row.name}”`)
const h=(id,en,kn,kind,status,founded,foundedText,sortYear,place,district,lat,lng,precision,note,evidence,atlas)=>({id,name:{en,kn},kind,era:'historic',status,category:null,field:null,founded,foundedText,sortYear,place,district,lat,lng,precision,note,evidence,atlas:atlas||null,review:{status:'needs-review'}})

export const EDUCATION_KINDS=['university','institute','college','sanskrit-college','madrasa','matha','society']
export const EDUCATION_CATEGORIES={'national-importance':P('Institute of National Importance','ರಾಷ್ಟ್ರೀಯ ಪ್ರಾಮುಖ್ಯದ ಸಂಸ್ಥೆ'),eminence:P('Institute of Eminence','ಶ್ರೇಷ್ಠತೆಯ ಸಂಸ್ಥೆ'),central:P('Central university','ಕೇಂದ್ರೀಯ ವಿಶ್ವವಿದ್ಯಾಲಯ'),state:P('State university','ರಾಜ್ಯ ವಿಶ್ವವಿದ್ಯಾಲಯ'),private:P('Private university','ಖಾಸಗಿ ವಿಶ್ವವಿದ್ಯಾಲಯ'),deemed:P('Deemed university','ಪರಿಗಣಿತ ವಿಶ್ವವಿದ್ಯಾಲಯ'),open:P('Open university','ಮುಕ್ತ ವಿಶ್ವವಿದ್ಯಾಲಯ')}

const historic=[
  h('salotgi-college','Sanskrit college at Salotgi','ಸಾಲೋಟಗಿಯ ಸಂಸ್ಕೃತ ಕಾಲೇಜು','sanskrit-college','historic',null,P('10th–11th century','೧೦–೧೧ನೇ ಶತಮಾನ'),1000,P('Salotgi','ಸಾಲೋಟಗಿ'),'Vijayapura',17.132,76.0201,'place',
    P('A famous centre of learning, probably of Vedic study, in the tenth and eleventh centuries, according to A. S. Altekar’s Education in Ancient India as quoted on Wikipedia. The college sat in a large hall attached to the Tray-Purusha temple built by Narayana, a minister of the Rashtrakuta emperor Krishna III. The village name Salotgi is said to come from the college itself (from Sala, “college”, and the older name Pavittage). Altekar’s figures: 27 houses for the students, an endowment of 12 nivartanas of land for the lamps of the boarding houses, and an endowment of 500 nivartanas for free boarding, which suggests at least 200 students received free board, lodging and teaching.','ಎ.ಎಸ್. ಅಲ್ಟೇಕರರ ಎಜುಕೇಶನ್ ಇನ್ ಏನ್ಷಿಯಂಟ್ ಇಂಡಿಯಾ (ವಿಕಿಪೀಡಿಯಾ ಉಲ್ಲೇಖ) ಪ್ರಕಾರ ೧೦–೧೧ನೇ ಶತಮಾನಗಳಲ್ಲಿ ಇದು ಪ್ರಸಿದ್ಧ, ಬಹುಶಃ ವೇದಾಧ್ಯಯನದ, ವಿದ್ಯಾ ಕೇಂದ್ರ. ಕಾಲೇಜು ರಾಷ್ಟ್ರಕೂಟ ಚಕ್ರವರ್ತಿ ಮೂರನೇ ಕೃಷ್ಣನ ಮಂತ್ರಿ ನಾರಾಯಣ ಕಟ್ಟಿಸಿದ ತ್ರಿಪುರುಷ ದೇವಾಲಯಕ್ಕೆ ಜೋಡಿಸಿದ ವಿಶಾಲ ಸಭಾಂಗಣದಲ್ಲಿತ್ತು. ಸಾಲೋಟಗಿ ಎಂಬ ಹೆಸರು ಕಾಲೇಜಿನಿಂದಲೇ (ಸಾಲ ಮತ್ತು ಹಳೆಯ ಹೆಸರು ಪವಿತ್ತಗೆ) ಬಂದಿದೆ ಎನ್ನಲಾಗಿದೆ. ಅಲ್ಟೇಕರರ ಅಂಕಿಗಳು: ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ೨೭ ಮನೆ, ವಸತಿ ಗೃಹಗಳ ದೀಪಕ್ಕೆ ೧೨ ನಿವರ್ತನ ಭೂದತ್ತಿ, ಉಚಿತ ಊಟಕ್ಕೆ ೫೦೦ ನಿವರ್ತನ ದತ್ತಿ; ಕನಿಷ್ಠ ೨೦೦ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಉಚಿತ ಊಟ, ವಸತಿ, ಶಿಕ್ಷಣ ಸಿಗುತ್ತಿತ್ತು.'),
    [ev('Wikipedia, “Salotgi” (en.wikipedia.org), quoting A. S. Altekar, Education in Ancient India','section “Salotgi as a centre of learning in the 11th century”'),ev('Altekar, Education in Ancient India (the book itself)','not opened','lead')]),
  h('sringeri-sharada-peetham','Sringeri Sharada Peetham','ಶೃಂಗೇರಿ ಶಾರದಾ ಪೀಠ','matha','current',null,P('traditionally ascribed to Adi Shankara (8th century)','ಸಂಪ್ರದಾಯದಂತೆ ಆದಿ ಶಂಕರರಿಗೆ ಆರೋಪ (೮ನೇ ಶತಮಾನ)'),800,P('Sringeri','ಶೃಂಗೇರಿ'),'Chikkamagaluru',13.42,75.25,'place',
    P('A matha (monastic seat) on the Tunga river, the southern of the four cardinal peethams of the Dashanami order, traditionally believed to have been set up by Adi Shankara to preserve and teach Advaita Vedanta. It still runs the Sadvidya Sanjivini Samskrita Mahapathashala on the southern bank. The founding date is a tradition, not a documented year.','ತುಂಗಾ ನದಿಯ ದಡದಲ್ಲಿರುವ ಮಠ; ದಶನಾಮಿ ಸಂಪ್ರದಾಯದ ನಾಲ್ಕು ಪೀಠಗಳಲ್ಲಿ ದಕ್ಷಿಣದ್ದು. ಅದ್ವೈತ ವೇದಾಂತವನ್ನು ಕಾಪಾಡಿ ಬೋಧಿಸಲು ಆದಿ ಶಂಕರರು ಸ್ಥಾಪಿಸಿದರು ಎಂದು ಸಂಪ್ರದಾಯ. ದಕ್ಷಿಣ ದಡದಲ್ಲಿ ಸದ್ವಿದ್ಯಾ ಸಂಜೀವಿನೀ ಸಂಸ್ಕೃತ ಮಹಾಪಾಠಶಾಲೆ ಈಗಲೂ ನಡೆಯುತ್ತಿದೆ. ಸ್ಥಾಪನೆಯ ವರ್ಷ ಸಂಪ್ರದಾಯ, ದಾಖಲೆಯ ವರ್ಷ ಅಲ್ಲ.'),
    [ev('Wikipedia, “Sringeri Sharada Peetham” (en.wikipedia.org)','lead and the paragraph on the Tunga banks')],{placeId:'place-sringeri'}),
  h('mahmud-gawan-madrasa','Mahmud Gawan Madrasa, Bidar','ಮಹಮೂದ್ ಗವಾನ್ ಮದರಸಾ, ಬೀದರ್','madrasa','historic',1472,P('completed 1471/72 (876 AH)','ಪೂರ್ಣ ೧೪೭೧/೭೨ (೮೭೬ ಹಿಜರಿ)'),1472,P('Bidar','ಬೀದರ್'),'Bidar',17.914,77.5203,'place',
    P('Built by Mahmud Gawan, prime minister of the Bahmani Sultanate, who came from Gilan in Iran and moved to Bidar in 1453. It reportedly functioned like a residential university modelled on the madrasa of Khurasan, paid for with his own money. Now a mosque in partial ruins, a Monument of National Importance under the Archaeological Survey of India since 1914, on UNESCO’s tentative list since 2014.','ಬಹಮನಿ ಸುಲ್ತಾನರ ಪ್ರಧಾನಿ ಮಹಮೂದ್ ಗವಾನ್ ಕಟ್ಟಿಸಿದರು; ಇರಾನಿನ ಗಿಲಾನ್‌ನವರಾದ ಅವರು ೧೪೫೩ರಲ್ಲಿ ಬೀದರ್‌ಗೆ ಬಂದರು. ಖುರಾಸಾನ್ ಮದರಸಾ ಮಾದರಿಯ ವಸತಿ ವಿಶ್ವವಿದ್ಯಾಲಯದಂತೆ ನಡೆಯುತ್ತಿತ್ತು, ಅವರ ಸ್ವಂತ ಹಣದಿಂದ. ಈಗ ಭಾಗಶಃ ಹಾಳಾದ ಮಸೀದಿ; ೧೯೧೪ರಿಂದ ಭಾರತೀಯ ಪುರಾತತ್ವ ಸರ್ವೇಕ್ಷಣದ ರಾಷ್ಟ್ರೀಯ ಪ್ರಾಮುಖ್ಯದ ಸ್ಮಾರಕ; ೨೦೧೪ರಿಂದ ಯುನೆಸ್ಕೋದ ತಾತ್ಕಾಲಿಕ ಪಟ್ಟಿಯಲ್ಲಿದೆ.'),
    [ev('Wikipedia, “Mahmud Gawan Madrasa” (en.wikipedia.org)','lead')],{placeId:'place-bidar-mahmud-gawan'}),
  h('samskrita-college-melukote','Government Samskrita College, Melukote','ಸರ್ಕಾರಿ ಸಂಸ್ಕೃತ ಕಾಲೇಜು, ಮೇಲುಕೋಟೆ','sanskrit-college','current',1854,P('1854 (Wikidata inception)','೧೮೫೪ (ವಿಕಿಡೇಟಾ)'),1854,P('Melukote','ಮೇಲುಕೋಟೆ'),'Mandya',12.6594,76.6483,'town',
    P('A Sanskrit college at Melukote; Wikidata gives its founding as 1854. Melukote is also home to the Academy of Sanskrit Research. Only the founding year was read; the history behind it has not been.','ಮೇಲುಕೋಟೆಯಲ್ಲಿರುವ ಸಂಸ್ಕೃತ ಕಾಲೇಜು; ವಿಕಿಡೇಟಾ ಸ್ಥಾಪನೆ ೧೮೫೪ ಎನ್ನುತ್ತದೆ. ಮೇಲುಕೋಟೆಯಲ್ಲಿ ಸಂಸ್ಕೃತ ಸಂಶೋಧನಾ ಅಕಾಡೆಮಿಯೂ ಇದೆ. ಸ್ಥಾಪನೆಯ ವರ್ಷವನ್ನು ಮಾತ್ರ ಓದಿದ್ದೇವೆ; ಹಿನ್ನೆಲೆ ಇತಿಹಾಸ ಓದಿಲ್ಲ.'),
    [ev('Wikidata query, educational institutions in the Karnataka area (inception 1854)','item for the college','read'),ev('Wikipedia, “Melukote” (en.wikipedia.org)','lead (Academy of Sanskrit Research; the map point is the town’s)')]),
  h('central-college-bengaluru','Central College, Bengaluru','ಸೆಂಟ್ರಲ್ ಕಾಲೇಜು, ಬೆಂಗಳೂರು','college','current',1858,P('1858 (as Central High School)','೧೮೫೮ (ಸೆಂಟ್ರಲ್ ಹೈಸ್ಕೂಲ್ ಆಗಿ)'),1858,P('Bengaluru','ಬೆಂಗಳೂರು'),'Bengaluru Urban',12.9716,77.5946,'town',
    P('One of the oldest colleges in India. Rev. John Garrett founded it and was the first principal of the Central High School, later renamed Central College. It was first affiliated to the University of Mysore and in 1964 moved to the new Bangalore University. The map point is the city’s, not the campus.','ಭಾರತದ ಅತ್ಯಂತ ಹಳೆಯ ಕಾಲೇಜುಗಳಲ್ಲಿ ಒಂದು. ರೆವ. ಜಾನ್ ಗ್ಯಾರೆಟ್ ಇದನ್ನು ಸ್ಥಾಪಿಸಿ ಸೆಂಟ್ರಲ್ ಹೈಸ್ಕೂಲಿನ ಮೊದಲ ಪ್ರಾಂಶುಪಾಲರಾದರು; ಅದು ನಂತರ ಸೆಂಟ್ರಲ್ ಕಾಲೇಜು ಆಯಿತು. ಮೊದಲು ಮೈಸೂರು ವಿಶ್ವವಿದ್ಯಾಲಯಕ್ಕೆ ಸಂಯೋಜಿತ; ೧೯೬೪ರಲ್ಲಿ ಹೊಸ ಬೆಂಗಳೂರು ವಿಶ್ವವಿದ್ಯಾಲಯಕ್ಕೆ ವರ್ಗ. ನಕ್ಷೆಯ ಬಿಂದು ನಗರದ್ದು, ಆವರಣದ್ದಲ್ಲ.'),
    [ev('Wikipedia, “Central College, Bengaluru” (en.wikipedia.org)','lead')]),
  h('maharajas-college-mysuru','Maharaja’s College, Mysuru','ಮಹಾರಾಜಾಸ್ ಕಾಲೇಜು, ಮೈಸೂರು','college','current',1889,P('1889 (as Wikipedia gives it)','೧೮೮೯ (ವಿಕಿಪೀಡಿಯಾ ಪ್ರಕಾರ)'),1889,P('Mysuru','ಮೈಸೂರು'),'Mysuru',12.3053,76.6408,'place',
    P('A constituent college of the University of Mysore. Wikipedia’s short page gives 1889; earlier schools of the same name are not covered there and have not been read.','ಮೈಸೂರು ವಿಶ್ವವಿದ್ಯಾಲಯದ ಘಟಕ ಕಾಲೇಜು. ವಿಕಿಪೀಡಿಯಾದ ಚಿಕ್ಕ ಪುಟ ೧೮೮೯ ಎನ್ನುತ್ತದೆ; ಅದೇ ಹೆಸರಿನ ಹಿಂದಿನ ಶಾಲೆಗಳ ಬಗ್ಗೆ ಅಲ್ಲಿ ಇಲ್ಲ, ಓದಿಲ್ಲ.'),
    [ev('Wikipedia, “Maharaja’s College, Mysore” (en.wikipedia.org)','lead')]),
  h('vidyavardhaka-sangha-dharwad','Karnataka Vidyavardhaka Sangha, Dharwad','ಕರ್ನಾಟಕ ವಿದ್ಯಾವರ್ಧಕ ಸಂಘ, ಧಾರವಾಡ','society','current',1890,'1890',1890,P('Dharwad','ಧಾರವಾಡ'),'Dharwad',15.4589,75.0078,'town',
    P('A society founded at Dharwad to spread learning in Kannada, one of the early institutions of the movement for a united Karnataka. This entry rests on the atlas’s own event record.','ಕನ್ನಡದಲ್ಲಿ ವಿದ್ಯೆ ಹರಡಲು ಧಾರವಾಡದಲ್ಲಿ ಸ್ಥಾಪಿತವಾದ ಸಂಘ; ಕರ್ನಾಟಕ ಏಕೀಕರಣ ಚಳವಳಿಯ ಆರಂಭಿಕ ಸಂಸ್ಥೆಗಳಲ್ಲೊಂದು. ಈ ದಾಖಲೆ ಅಟ್ಲಸ್‌ನ ಸ್ವಂತ ಘಟನೆ ದಾಖಲೆಯನ್ನು ಆಧರಿಸಿದೆ.'),
    [ev('Karnataka Historical Atlas event record “Karnataka Vidyavardhaka Sangha is founded at Dharwad”','event-unification-vidyavardhaka-sangha-1890','read')],{eventId:'event-unification-vidyavardhaka-sangha-1890'}),
  h('karnataka-vidyalaya-bidar','Karnataka Vidyalaya, Bidar','ಕರ್ನಾಟಕ ವಿದ್ಯಾಲಯ, ಬೀದರ್','college','historic',1941,P('March 1941','೧೯೪೧ರ ಮಾರ್ಚ್'),1941,P('Bidar','ಬೀದರ್'),'Bidar',17.9085,77.5259,'town',
    P('Founded at Bidar in March 1941. This entry rests on the atlas’s own event record; the atlas also lists two Bidar colleges (B. V. Bhoomaraddi College and Karnataka Arts, Science and Commerce College) as places.','೧೯೪೧ರ ಮಾರ್ಚ್‌ನಲ್ಲಿ ಬೀದರ್‌ನಲ್ಲಿ ಸ್ಥಾಪನೆ. ಈ ದಾಖಲೆ ಅಟ್ಲಸ್‌ನ ಸ್ವಂತ ಘಟನೆ ದಾಖಲೆಯನ್ನು ಆಧರಿಸಿದೆ; ಅಟ್ಲಸ್‌ನಲ್ಲಿ ಬೀದರ್‌ನ ಎರಡು ಕಾಲೇಜುಗಳೂ (ಬಿ.ವಿ. ಭೂಮರಡ್ಡಿ ಕಾಲೇಜು ಮತ್ತು ಕರ್ನಾಟಕ ಕಲಾ, ವಿಜ್ಞಾನ ಮತ್ತು ವಾಣಿಜ್ಯ ಕಾಲೇಜು) ಸ್ಥಳಗಳಾಗಿ ಇವೆ.'),
    [ev('Karnataka Historical Atlas event record “Karnataka Vidyalaya founded in Bidar, March 1941”','event-karnataka-vidyalaya-bidar-founded-1941','read')],{eventId:'event-karnataka-vidyalaya-bidar-founded-1941'}),
]

const CITY_KN={}
// The list's own name, tidied; two institutions with the same name (the IIITs at Dharwad and Raichur) get their town added.
const cleanName=(row,rows)=>{const base=row.name.replace(/\s*\((IISc|MAHE)\)/,'').replace(/\s+\)/,')').replace(/\s{2,}/g,' ').trim();return rows.filter(x=>x.name===row.name).length>1?`${base}, ${row.location}`:base}
// The list's year is the founding year of the institution or of an older body; for a university that was a college first it is the college's year.
const universityNote=row=>{
  const parts=[],kn=[]
  if(row.deemedYear){parts.push(`Deemed university status from ${row.deemedYear}.`);kn.push(`${row.deemedYear}ರಿಂದ ಪರಿಗಣಿತ ವಿಶ್ವವಿದ್ಯಾಲಯ ಸ್ಥಾನಮಾನ.`)}
  if(row.founded&&row.founded<1960&&['private','deemed','national-importance','state'].includes(row.category)){parts.push('The year is the list’s founding year, which for an older institution can be that of the college or body it grew from, not of its university status; that earlier history has not been read.');kn.push('ವರ್ಷ ಪಟ್ಟಿ ಕೊಟ್ಟ ಸ್ಥಾಪನಾ ವರ್ಷ; ಹಳೆಯ ಸಂಸ್ಥೆಗೆ ಇದು ಅದು ಬೆಳೆದ ಕಾಲೇಜು ಅಥವಾ ಸಂಸ್ಥೆಯ ವರ್ಷವಾಗಿರಬಹುದು, ವಿಶ್ವವಿದ್ಯಾಲಯ ಸ್ಥಾನಮಾನದ ವರ್ಷ ಅಲ್ಲ; ಆ ಹಿಂದಿನ ಇತಿಹಾಸ ಓದಿಲ್ಲ.')}
  return parts.length?{en:parts.join(' '),kn:kn.join(' ')}:null
}
const universities=educationUniversityRows.filter(row=>row.district&&row.lat!=null).map((row,i)=>{
  const en=cleanName(row,educationUniversityRows),slug=en.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
  return {id:`edu-${slug}`,name:{en,kn:row.kn||null},kind:['national-importance','eminence'].includes(row.category)||/research/i.test(row.kind||'')?'institute':'university',era:row.founded&&row.founded<1900?'historic':'modern',status:'current',category:row.category,field:row.kind||null,founded:row.founded,foundedText:row.foundedText,sortYear:row.founded,place:{en:row.location,kn:CITY_KN[row.location]||null},district:row.district,lat:row.lat,lng:row.lng,precision:row.precision,note:universityNote(row),
    evidence:[LIST(row),...(row.q?[ev(`Wikidata ${row.q} (wikidata.org/wiki/${row.q})`,'Kannada name and, where the article had none, the point')]:[])],atlas:null,review:{status:'needs-review'}}
})
// A deemed or state university already written by hand is not listed twice.
const handIds=new Set(historic.map(x=>x.id))
export const educationInstitutions=[...historic,...universities.filter(u=>!handIds.has(u.id))].sort((a,b)=>(a.sortYear??9999)-(b.sortYear??9999)||a.name.en.localeCompare(b.name.en))
export const educationAccessed=educationUniversitiesAccessed
