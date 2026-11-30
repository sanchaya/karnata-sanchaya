// Kannada poets and writers, men and women, with their works and birthplaces.
// Sources: English Wikipedia (the pages named in `evidence` were opened) and Wikidata (birthplace, dates, gender and the point used on the map).
// `birth.precision`: place = a town or village point; district = the district's central point (only the district is known or a town point was not found);
// disputed = writers disagree on the place, shown with a note. Dates before the modern period are traditional estimates.
// Works are those named on the cited pages, not complete bibliographies. Kannada text is a draft and needs a native proofreading.
const WP=(title,locator)=>({title:`Wikipedia, “${title}” (en.wikipedia.org)`,locator,status:'read'})
const WD=(q,locator='birthplace, dates, gender and coordinates')=>({title:`Wikidata ${q} (wikidata.org/wiki/${q})`,locator,status:'read'})
const P=(en,kn)=>({en,kn})
const w=(en,kn,year)=>({en,...(kn?{kn}:{}),...(year?{year}:{})})
const a=(id,q,gender,en,kn,born,died,role,birth,works,evidence,note,extra)=>({id,q,gender,name:{en,kn},born,died,role,birth,works,evidence,note:note||null,...(extra||{}),review:{status:'needs-review'}})
const at=(place,district,lat,lng,precision,doubt)=>({place,district,lat,lng,precision,...(doubt?{doubt}:{})})
export const AUTHOR_ROLES={poet:P('Poet','ಕವಿ'),novelist:P('Novelist','ಕಾದಂಬರಿಕಾರ'),playwright:P('Playwright','ನಾಟಕಕಾರ'),story:P('Short-story writer','ಕಥೆಗಾರ'),vachana:P('Vachana poet','ವಚನಕಾರ'),haridasa:P('Haridasa poet-composer','ಹರಿದಾಸ ಕವಿ'),critic:P('Critic and scholar','ವಿಮರ್ಶಕ'),humour:P('Humorist','ಹಾಸ್ಯ ಲೇಖಕ'),yakshagana:P('Yakshagana poet','ಯಕ್ಷಗಾನ ಕವಿ'),tatvapada:P('Tatvapada poet','ತತ್ವಪದಕಾರ')}
const KW=(title,locator)=>({title:`Kannada Wikipedia, “${title}” (kn.wikipedia.org)`,locator,status:'read'})
// Sarvamangala Sakri's 2008 Kannada University thesis on the tatvapada poets of Raichur district, read on archive.org (kuh.246.sar.049139), chapter 3.
const TH=locator=>({title:'Sarvamangala Sakri, “Raichur jilleya tatvapadakararu mattu avara sahitya” (Kannada University, Hampi, 2008; archive.org kuh.246.sar.049139)',locator,status:'read'})
const RC=(en,kn)=>at(P(en,kn),P('Raichur','ರಾಯಚೂರು'),16.2,77.37,'district',P('The exact village is not given or has no point here; the map point is the centre of Raichur.','ನಿಖರ ಗ್ರಾಮ ತಿಳಿಸಿಲ್ಲ ಅಥವಾ ಬಿಂದು ಸಿಗಲಿಲ್ಲ; ನಕ್ಷೆಯ ಬಿಂದು ರಾಯಚೂರಿನ ಕೇಂದ್ರ.'))
const RAW=[
  a('pampa','Q1611385','male','Pampa','ಪಂಪ',902,975,['poet'],at(P('Annigeri','ಅಣ್ಣಿಗೇರಿ'),P('Dharwad region','ಧಾರವಾಡ ಪ್ರದೇಶ'),15.43,75.43,'disputed',P('One Wikipedia page puts his birth in the Vengi region (now Andhra Pradesh); the scholar Hampa Nagarajaiah places it at Annigeri. Annigeri is shown.','ವೆಂಗಿ ಪ್ರದೇಶದಲ್ಲಿ (ಈಗಿನ ಆಂಧ್ರಪ್ರದೇಶ) ಜನನ ಎಂದು ಒಂದು ವಿಕಿಪೀಡಿಯಾ ಪುಟ ಹೇಳುತ್ತದೆ; ವಿದ್ವಾಂಸ ಹಂ.ಪ. ನಾಗರಾಜಯ್ಯ ಅಣ್ಣಿಗೇರಿ ಎನ್ನುತ್ತಾರೆ. ಇಲ್ಲಿ ಅಣ್ಣಿಗೇರಿ ತೋರಿಸಲಾಗಿದೆ.')),
    [w('Adipurana','ಆದಿಪುರಾಣ',941),w('Vikramarjuna Vijaya (Pampa Bharata)','ವಿಕ್ರಮಾರ್ಜುನ ವಿಜಯ (ಪಂಪಭಾರತ)')],[WP('Adikavi Pampa','lead and birth section'),WD('Q1611385')],
    P('Dates are traditional estimates.','ವರ್ಷಗಳು ಸಾಂಪ್ರದಾಯಿಕ ಅಂದಾಜು.')),
  a('ranna','Q7293381','male','Ranna','ರನ್ನ',949,null,['poet'],at(P('Mudhol','ಮುಧೋಳ'),P('Bagalkot','ಬಾಗಲಕೋಟೆ'),16.3333,75.2833,'disputed',P('His birthplace is not certain; tradition suggests Mudhol.','ಜನ್ಮಸ್ಥಳ ಖಚಿತವಿಲ್ಲ; ಮುಧೋಳ ಎಂದು ಸಂಪ್ರದಾಯ.')),
    [w('Sahasabhima Vijaya (Gadayuddha)','ಸಾಹಸಭೀಮ ವಿಜಯ (ಗದಾಯುದ್ಧ)'),w('Ajitha Purana','ಅಜಿತಪುರಾಣ')],[WP('Ranna (Kannada poet)','birth and works sections'),WD('Q7293381')],P('Born around 949; death year not stated.','ಜನನ ಸುಮಾರು ೯೪೯; ನಿಧನ ವರ್ಷ ತಿಳಿಸಿಲ್ಲ.')),
  a('basavanna','Q771686','male','Basavanna (Basava)','ಬಸವಣ್ಣ',1131,1196,['vachana'],at(P('Basavana Bagewadi','ಬಸವನ ಬಾಗೇವಾಡಿ'),P('Vijayapura','ವಿಜಯಪುರ'),16.5833,75.967,'place'),
    [w('Vachanas, among them the Shat-sthala, Kala-jnana, Ghatachakra and Raja-yoga vachanas (attributed)','ವಚನಗಳು: ಷಟ್‌ಸ್ಥಲ, ಕಾಲಜ್ಞಾನ, ಘಟಚಕ್ರ, ರಾಜಯೋಗ ವಚನ (ಆರೋಪಿತ)')],[WP('Basava','birth and works sections'),WD('Q771686')]),
  a('allama-prabhu','Q13158193','male','Allama Prabhu','ಅಲ್ಲಮಪ್ರಭು',null,null,['vachana'],at(P('Balligavi','ಬಳ್ಳಿಗಾವೆ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),14.3939,75.2439,'place'),
    [w('Vachanas (Vachana Sahitya)','ವಚನಗಳು'),w('Prabhulingalile (Chamarasa, 1430, a life of Allama, not by him)','ಪ್ರಭುಲಿಂಗಲೀಲೆ (ಚಾಮರಸ, ೧೪೩೦; ಅಲ್ಲಮನ ಜೀವನ, ಅವನ ಕೃತಿಯಲ್ಲ)')],[WP('Allama Prabhu','lead, birth and works sections'),WD('Q13158193')],P('Twelfth century; exact years unknown.','೧೨ನೇ ಶತಮಾನ; ನಿಖರ ವರ್ಷ ತಿಳಿದಿಲ್ಲ.'),{sortYear:1150}),
  a('akka-mahadevi','Q3518406','female','Akka Mahadevi','ಅಕ್ಕಮಹಾದೇವಿ',1130,1160,['vachana'],at(P('Udutadi, near Shivamogga','ಉಡುತಡಿ, ಶಿವಮೊಗ್ಗ ಸಮೀಪ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.9332,75.5676,'district',P('The map point is the centre of Shivamogga district; no point for Udutadi was found.','ನಕ್ಷೆಯ ಬಿಂದು ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆಯ ಕೇಂದ್ರ; ಉಡುತಡಿಗೆ ಬಿಂದು ಸಿಗಲಿಲ್ಲ.')),
    [w('430 vachanas','೪೩೦ ವಚನಗಳು'),w('Mantrogopya','ಮಂತ್ರಗೋಪ್ಯ'),w('Yogangatrividhi','ಯೋಗಾಂಗತ್ರಿವಿಧಿ')],[WP('Akka Mahadevi','lead and birth section'),WD('Q3518406')],P('Lived c. 1130 to c. 1160 (traditional).','ಸುಮಾರು ೧೧೩೦–೧೧೬೦ (ಸಾಂಪ್ರದಾಯಿಕ).')),
  a('kanaka-dasa','Q6360377','male','Kanaka Dasa','ಕನಕದಾಸ',1509,1606,['haridasa'],at(P('Baada, near Bankapura','ಬಾಡ, ಬಂಕಾಪುರ ಸಮೀಪ'),P('Haveri','ಹಾವೇರಿ'),14.9503,75.2191,'place'),
    [w('Nalacharithre','ನಳಚರಿತ್ರೆ'),w('Haribhakthisara','ಹರಿಭಕ್ತಿಸಾರ'),w('Nrusimhastava','ನೃಸಿಂಹಸ್ತವ'),w('Ramadhanyacharithe','ರಾಮಧಾನ್ಯಚರಿತೆ'),w('Mohanatarangini','ಮೋಹನತರಂಗಿಣಿ')],[WP('Kanaka Dasa','birth and major-works sections'),WD('Q6360377')]),
  a('purandara-dasa','Q2350157','male','Purandara Dasa','ಪುರಂದರದಾಸ',1470,1564,['haridasa'],at(P('Tirthahalli (disputed)','ತೀರ್ಥಹಳ್ಳಿ (ವಿವಾದ)'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.7,75.23,'disputed',P('Inscriptional evidence is cited for Purandaragad near Pune (now Maharashtra). A five-member committee of the Karnataka government in 2018 called Tirthahalli the likeliest place. Tirthahalli is shown.','ಪುಣೆ ಸಮೀಪದ ಪುರಂದರಗಡ (ಈಗಿನ ಮಹಾರಾಷ್ಟ್ರ) ಎಂದು ಶಾಸನ ಆಧಾರ ಉಲ್ಲೇಖಿತ. ೨೦೧೮ರಲ್ಲಿ ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಐವರ ಸಮಿತಿ ತೀರ್ಥಹಳ್ಳಿ ಹೆಚ್ಚು ಸಂಭವನೀಯ ಎಂದಿತು. ಇಲ್ಲಿ ತೀರ್ಥಹಳ್ಳಿ ತೋರಿಸಲಾಗಿದೆ.')),
    [w('Keertanas and other devotional compositions for Carnatic music','ಕರ್ನಾಟಕ ಸಂಗೀತಕ್ಕೆ ಕೀರ್ತನೆಗಳು ಮತ್ತು ಇತರ ಭಕ್ತಿಗೀತೆಗಳು')],[WP('Purandara Dasa','lead and birth section'),WD('Q2350157')],P('Dates c. 1470 to c. 1564.','ಸುಮಾರು ೧೪೭೦–೧೫೬೪.')),
  a('muddana','Q4111526','male','Muddana (Nandalike Lakshminaranappa)','ಮುದ್ದಣ (ನಂದಳಿಕೆ ಲಕ್ಷ್ಮೀನಾರಣಪ್ಪ)',1870,1901,['poet','yakshagana'],at(P('Nandalike','ನಂದಳಿಕೆ'),P('Udupi','ಉಡುಪಿ'),13.1833,74.9,'place'),
    [w('Ratnavati Kalyana (Yakshagana)','ರತ್ನಾವತೀ ಕಲ್ಯಾಣ (ಯಕ್ಷಗಾನ)'),w('Sri Rama Pattabhisheka','ಶ್ರೀರಾಮ ಪಟ್ಟಾಭಿಷೇಕ'),w('Adbhuta Ramayana','ಅದ್ಭುತ ರಾಮಾಯಣ'),w('Sri Ramashwamedha','ಶ್ರೀ ರಾಮಾಶ್ವಮೇಧ')],[WP('Muddana','lead and life sections'),WD('Q4111526')]),
  a('govinda-pai','Q3595272','male','M. Govinda Pai','ಎಂ. ಗೋವಿಂದ ಪೈ',1883,1963,['poet'],at(P('Manjeshwar (now in Kasaragod district, Kerala)','ಮಂಜೇಶ್ವರ (ಈಗ ಕೇರಳದ ಕಾಸರಗೋಡು ಜಿಲ್ಲೆ)'),P('Kasaragod','ಕಾಸರಗೋಡು'),12.7264,74.8869,'place'),
    [w('Gilivindu','ಗಿಳಿವಿಂಡು',1930),w('Nandadeepa','ನಂದಾದೀಪ')],[WP('M. Govinda Pai','lead and works sections'),WD('Q3595272')]),
  a('dvg','Q5203844','male','D. V. Gundappa','ಡಿ.ವಿ. ಗುಂಡಪ್ಪ',1887,1975,['poet','critic'],at(P('Mulbagal','ಮುಳಬಾಗಿಲು'),P('Kolar','ಕೋಲಾರ'),13.1667,78.4,'place'),
    [w('Mankuthimmana Kagga','ಮಂಕುತಿಮ್ಮನ ಕಗ್ಗ'),w('Srimad Bhagavadgita Tatparya athava Jeevana Dharmayoga','ಶ್ರೀಮದ್ ಭಗವದ್ಗೀತಾ ತಾತ್ಪರ್ಯ ಅಥವಾ ಜೀವನ ಧರ್ಮಯೋಗ')],[WD('Q5203844','birthplace, dates, gender, coordinates and notable works')]),
  a('bm-srikantaiah','Q4834111','male','B. M. Srikantaiah','ಬಿ.ಎಂ. ಶ್ರೀಕಂಠಯ್ಯ',1884,1946,['poet'],at(P('Sampige','ಸಂಪಿಗೆ'),P('Tumakuru','ತುಮಕೂರು'),13.4219,76.8678,'place'),
    [w('Gadayuddha Nataka','ಗದಾಯುದ್ಧ ನಾಟಕ')],[WD('Q4834111','birthplace, dates, gender, coordinates and notable works')]),
  a('bendre',null,'male','D. R. Bendre','ದ.ರಾ. ಬೇಂದ್ರೆ',1896,1981,['poet'],at(P('Dharwad','ಧಾರವಾಡ'),P('Dharwad','ಧಾರವಾಡ'),15.4583,75.0083,'place'),
    [w('Gari','ಗರಿ',1932),w('Moorthi mattu Kaamakastoori','ಮೂರ್ತಿ ಮತ್ತು ಕಾಮಕಸ್ತೂರಿ',1934),w('Sakheegeeta','ಸಖೀಗೀತ',1937),w('Uyyaale','ಉಯ್ಯಾಲೆ',1938),w('Naadaleele','ನಾದಲೀಲೆ',1938)],[WP('D. R. Bendre','birth and life sections')]),
  a('kuvempu','Q3351108','male','Kuvempu (K. V. Puttappa)','ಕುವೆಂಪು (ಕೆ.ವಿ. ಪುಟ್ಟಪ್ಪ)',1904,1994,['poet','novelist','playwright'],at(P('Hirekodige (raised at Kuppalli)','ಹಿರೇಕೊಡಿಗೆ (ಬೆಳೆದದ್ದು ಕುಪ್ಪಳ್ಳಿ)'),P('Chikkamagaluru','ಚಿಕ್ಕಮಗಳೂರು'),13.58,75.31,'district',P('Born at Hirekodige, Koppa taluk; no point for Hirekodige was found, so the map shows Kuppalli, where he grew up.','ಕೊಪ್ಪ ತಾಲ್ಲೂಕಿನ ಹಿರೇಕೊಡಿಗೆಯಲ್ಲಿ ಜನನ; ಹಿರೇಕೊಡಿಗೆಗೆ ಬಿಂದು ಸಿಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಬೆಳೆದ ಕುಪ್ಪಳ್ಳಿಯನ್ನು ತೋರಿಸಲಾಗಿದೆ.')),
    [w('Sri Ramayana Darshanam','ಶ್ರೀ ರಾಮಾಯಣ ದರ್ಶನಂ'),w('Malegalalli Madumagalu','ಮಲೆಗಳಲ್ಲಿ ಮದುಮಗಳು'),w('Kanuru Heggaditi','ಕಾನೂರು ಹೆಗ್ಗಡಿತಿ')],[WP('Kuvempu','lead, drama and birth sections'),WD('Q3351108','works')]),
  a('masti','Q3595269','male','Masti Venkatesha Iyengar','ಮಾಸ್ತಿ ವೆಂಕಟೇಶ ಅಯ್ಯಂಗಾರ್',1891,1986,['story','novelist'],at(P('Malur','ಮಾಲೂರು'),P('Kolar','ಕೋಲಾರ'),13.021,77.938,'place'),
    [w('Chikaveera Rajendra','ಚಿಕವೀರ ರಾಜೇಂದ್ರ'),w('Subbanna','ಸುಬ್ಬಣ್ಣ'),w('Sanna Kathegalu (short stories)','ಸಣ್ಣ ಕತೆಗಳು')],[WD('Q3595269','birthplace, dates, gender, coordinates and notable works')]),
  a('karanth','Q3536450','male','K. Shivaram Karanth','ಕೆ. ಶಿವರಾಮ ಕಾರಂತ',1902,1997,['novelist','playwright'],at(P('Udupi district','ಉಡುಪಿ ಜಿಲ್ಲೆ'),P('Udupi','ಉಡುಪಿ'),13.35,74.75,'district',P('Only the district is given in the data used; the map point is the centre of Udupi district.','ಬಳಸಿದ ದತ್ತಾಂಶದಲ್ಲಿ ಜಿಲ್ಲೆ ಮಾತ್ರ ಇದೆ; ನಕ್ಷೆಯ ಬಿಂದು ಉಡುಪಿ ಜಿಲ್ಲೆಯ ಕೇಂದ್ರ.')),
    [w('Mookajjiya Kanasugalu','ಮೂಕಜ್ಜಿಯ ಕನಸುಗಳು'),w('Chomana Dudi','ಚೋಮನ ದುಡಿ'),w('Yakshagana Bayalata','ಯಕ್ಷಗಾನ ಬಯಲಾಟ')],[WD('Q3536450','birthplace, dates, gender, coordinates and notable works')]),
  a('gokak','Q3595870','male','V. K. Gokak','ವಿ.ಕೃ. ಗೋಕಾಕ',1909,1992,['poet','critic'],at(P('Savanur','ಸವಣೂರು'),P('Haveri','ಹಾವೇರಿ'),14.967,75.35,'place'),
    [w('Dyava Pruthvi','ದ್ಯಾವಾಪೃಥಿವೀ')],[WD('Q3595870','birthplace, dates, gender, coordinates and notable works')]),
  a('kambara','Q3595865','male','Chandrashekhara Kambara','ಚಂದ್ರಶೇಖರ ಕಂಬಾರ',1937,null,['poet','playwright'],at(P('Gokak','ಗೋಕಾಕ'),P('Belagavi','ಬೆಳಗಾವಿ'),16.169,74.824,'place'),
    [w('Sirisampige','ಸಿರಿಸಂಪಿಗೆ')],[WD('Q3595865','birthplace, dates, gender, coordinates and notable works')]),
  a('karnad','Q3518444','male','Girish Karnad','ಗಿರೀಶ್ ಕಾರ್ನಾಡ್',1938,2019,['playwright'],at(P('Matheran (now in Maharashtra)','ಮಾಥೆರಾನ್ (ಈಗ ಮಹಾರಾಷ್ಟ್ರ)'),P('Raigad, Maharashtra','ರಾಯಗಡ, ಮಹಾರಾಷ್ಟ್ರ'),18.9889,73.2708,'place'),
    [w('Tughlaq','ತುಘಲಕ್'),w('Tale-Danda','ತಲೆದಂಡ'),w('Hayavadana','ಹಯವದನ')],[WD('Q3518444','birthplace, dates, gender, coordinates and notable works')]),
  a('ur-ananthamurthy','Q724089','male','U. R. Ananthamurthy','ಯು.ಆರ್. ಅನಂತಮೂರ್ತಿ',1932,2014,['novelist','critic'],at(P('Thirthahalli','ತೀರ್ಥಹಳ್ಳಿ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.7,75.23,'place'),
    [w('Samskara','ಸಂಸ್ಕಾರ'),w('Bara','ಬರ')],[WD('Q724089','birthplace, dates, gender, coordinates and notable works')]),
  a('bhyrappa','Q5246375','male','S. L. Bhyrappa','ಎಸ್.ಎಲ್. ಭೈರಪ್ಪ',1931,2025,['novelist'],at(P('Hassan district','ಹಾಸನ ಜಿಲ್ಲೆ'),P('Hassan','ಹಾಸನ'),13.0,76.0,'district',P('Only the district is given in the data used.','ಬಳಸಿದ ದತ್ತಾಂಶದಲ್ಲಿ ಜಿಲ್ಲೆ ಮಾತ್ರ ಇದೆ.')),
    [w('Daatu','ದಾಟು'),w('Kavalu','ಕವಲು'),w('Saartha','ಸಾರ್ಥ'),w('Yaana','ಯಾನ')],[WD('Q5246375','birthplace, dates, gender, coordinates and notable works')]),
  a('tejaswi','Q7228864','male','Poornachandra Tejaswi','ಪೂರ್ಣಚಂದ್ರ ತೇಜಸ್ವಿ',1938,2007,['novelist','story'],at(P('Kuppalli','ಕುಪ್ಪಳ್ಳಿ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.58,75.31,'place'),
    [w('Karvalo','ಕರ್ವಾಲೊ'),w('Chidambara Rahasya','ಚಿದಂಬರ ರಹಸ್ಯ'),w('Jugari Cross','ಜುಗಾರಿ ಕ್ರಾಸ್')],[WD('Q7228864','birthplace, dates, gender, coordinates and notable works')]),
  a('lankesh','Q7117401','male','P. Lankesh','ಪಿ. ಲಂಕೇಶ್',1935,2000,['story','playwright'],at(P('Shivamogga district','ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.9332,75.5676,'district',P('Only the district is given in the data used.','ಬಳಸಿದ ದತ್ತಾಂಶದಲ್ಲಿ ಜಿಲ್ಲೆ ಮಾತ್ರ ಇದೆ.')),
    [w('Kallu Karaguva Samaya','ಕಲ್ಲು ಕರಗುವ ಸಮಯ')],[WD('Q7117401','birthplace, dates, gender, coordinates and notable works')]),
  a('devanur-mahadeva','Q12434032','male','Devanur Mahadeva','ದೇವನೂರ ಮಹಾದೇವ',1948,null,['novelist','story'],at(P('Devanur, Mysuru district','ದೇವನೂರು, ಮೈಸೂರು ಜಿಲ್ಲೆ'),P('Mysuru','ಮೈಸೂರು'),12.21,76.49,'district',P('The map point is the centre of Mysuru district.','ನಕ್ಷೆಯ ಬಿಂದು ಮೈಸೂರು ಜಿಲ್ಲೆಯ ಕೇಂದ್ರ.')),
    [w('Kusumabale','ಕುಸುಮಬಾಲೆ')],[WD('Q12434032','birthplace, dates, gender, coordinates and notable works')]),
  a('narasimhaswamy','Q6323946','male','K. S. Narasimhaswamy','ಕೆ.ಎಸ್. ನರಸಿಂಹಸ್ವಾಮಿ',1915,2003,['poet'],at(P('Mandya district','ಮಂಡ್ಯ ಜಿಲ್ಲೆ'),P('Mandya','ಮಂಡ್ಯ'),12.5833,76.6667,'district',P('Only the district is given in the data used.','ಬಳಸಿದ ದತ್ತಾಂಶದಲ್ಲಿ ಜಿಲ್ಲೆ ಮಾತ್ರ ಇದೆ.')),
    [w('Mysooru Mallige','ಮೈಸೂರು ಮಲ್ಲಿಗೆ'),w('Tereda Baagilu','ತೆರೆದ ಬಾಗಿಲು')],[WD('Q6323946','birthplace, dates, gender, coordinates and notable works')]),
  a('shivarudrappa','Q5512471','male','G. S. Shivarudrappa','ಜಿ.ಎಸ್. ಶಿವರುದ್ರಪ್ಪ',1926,2013,['poet','critic'],at(P('Shikaripur','ಶಿಕಾರಿಪುರ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),14.27,75.35,'place'),
    [w('Kavyartha Chintana','ಕಾವ್ಯಾರ್ಥ ಚಿಂತನ')],[WD('Q5512471','birthplace, dates, gender, coordinates and notable works')]),
  a('adiga','Q5584216','male','Gopalakrishna Adiga','ಗೋಪಾಲಕೃಷ್ಣ ಅಡಿಗ',1918,1992,['poet'],at(P('Kundapura','ಕುಂದಾಪುರ'),P('Udupi','ಉಡುಪಿ'),13.6314,74.6903,'place'),
    [w('Vardhamana','ವರ್ಧಮಾನ')],[WD('Q5584216','birthplace, dates, gender, coordinates and notable works')]),
  a('kanavi','Q13159219','male','Chennaveera Kanavi','ಚೆನ್ನವೀರ ಕಣವಿ',1928,2022,['poet'],at(P('Hombal','ಹೊಂಬಳ'),P('Gadag','ಗದಗ'),15.5164,75.5556,'place'),
    [w('Jeevadhvani','ಜೀವಧ್ವನಿ')],[WD('Q13159219','birthplace, dates, gender, coordinates and notable works')]),
  a('chittal','Q8049771','male','Yashwant Chittal','ಯಶವಂತ ಚಿತ್ತಾಲ',1928,2014,['novelist','story'],at(P('Uttara Kannada district','ಉತ್ತರ ಕನ್ನಡ ಜಿಲ್ಲೆ'),P('Uttara Kannada','ಉತ್ತರ ಕನ್ನಡ'),14.6833,74.5833,'district',P('Only the district is given in the data used.','ಬಳಸಿದ ದತ್ತಾಂಶದಲ್ಲಿ ಜಿಲ್ಲೆ ಮಾತ್ರ ಇದೆ.')),
    [w('Shikari','ಶಿಕಾರಿ'),w('Katheyaadalu Hudugi','ಕತೆಯಾದಳು ಹುಡುಗಿ')],[WD('Q8049771','birthplace, dates, gender, coordinates and notable works')]),
  a('shantinath-desai','Q31320126','male','Shantinath Desai','ಶಾಂತಿನಾಥ ದೇಸಾಯಿ',1929,1998,['novelist'],at(P('Haliyal','ಹಳಿಯಾಳ'),P('Uttara Kannada','ಉತ್ತರ ಕನ್ನಡ'),15.3286,74.7564,'place'),
    [w('Om Namo','ಓಂ ನಮೋ')],[WD('Q31320126','birthplace, dates, gender, coordinates and notable works')]),
  // Women writers
  a('triveni','Q4751996','female','Triveni (Anasuya Shankar)','ತ್ರಿವೇಣಿ (ಅನಸೂಯಾ ಶಂಕರ್)',1928,1963,['novelist'],at(P('Mandya','ಮಂಡ್ಯ'),P('Mandya','ಮಂಡ್ಯ'),12.5242,76.8958,'place'),
    [w('Belli Moda','ಬೆಳ್ಳಿ ಮೋಡ'),w('Sharapanjara','ಶರಪಂಜರ'),w('Sothu Geddavalu','ಸೋತು ಗೆದ್ದವಳು',1953),w('Hoovu Hannu','ಹೂವು ಹಣ್ಣು',1953)],[WP('Anasuya Shankar','life and works sections'),WD('Q4751996')]),
  a('mk-indira','Q6712749','female','M. K. Indira','ಎಂ.ಕೆ. ಇಂದಿರಾ',1917,1994,['novelist'],at(P('Thirthahalli','ತೀರ್ಥಹಳ್ಳಿ'),P('Shivamogga','ಶಿವಮೊಗ್ಗ'),13.7,75.23,'place'),
    [w('Phaniyamma','ಫಣಿಯಮ್ಮ')],[WP('M. K. Indira','lead'),WD('Q6712749')],P('She began writing novels at forty-five.','ನಲವತ್ತೈದರ ಹರೆಯದಲ್ಲಿ ಕಾದಂಬರಿ ಬರೆಯಲು ಆರಂಭಿಸಿದರು.')),
  a('vani','Q7914881','female','Vani','ವಾಣಿ',1912,1988,['novelist'],at(P('Srirangapatna','ಶ್ರೀರಂಗಪಟ್ಟಣ'),P('Mandya','ಮಂಡ್ಯ'),12.4181,76.6947,'place'),
    [w('Shubhamangala','ಶುಭಮಂಗಳ'),w('Eradu Kanasu','ಎರಡು ಕನಸು'),w('Hosa Belaku','ಹೊಸ ಬೆಳಕು')],[WP('Vani (writer)','whole page'),WD('Q7914881')]),
  a('kodagina-gowramma','Q13158971','female','Kodagina Gowramma','ಕೊಡಗಿನ ಗೌರಮ್ಮ',1912,1939,['story'],at(P('Madikeri','ಮಡಿಕೇರಿ'),P('Kodagu','ಕೊಡಗು'),12.4167,75.7333,'place'),
    [w('Manuvina Rani','ಮನುವಿನ ರಾಣಿ'),w('Gowramma Kathegalu','ಗೌರಮ್ಮ ಕತೆಗಳು'),w('Mareyalagada Kathegalu','ಮರೆಯಲಾಗದ ಕತೆಗಳು')],[WP('Kodagina Gowramma','life and works sections'),WD('Q13158971')]),
  a('t-sunandamma','Q13159401','female','T. Sunandamma','ಟಿ. ಸುನಂದಮ್ಮ',1917,2006,['humour'],at(P('Tumakuru','ತುಮಕೂರು'),P('Tumakuru','ತುಮಕೂರು'),13.3422,77.1017,'place'),
    [w('Jambada Cheela'),w('Bannada Chitte'),w('Muttina Chenda'),w('Nanna Attegiri')],[WP('T. Sunandamma','life and works sections'),WD('Q13159401')]),
  a('vaidehi','Q7908699','female','Vaidehi (Janaki Srinivasa Murthy)','ವೈದೇಹಿ (ಜಾನಕಿ ಶ್ರೀನಿವಾಸ ಮೂರ್ತಿ)',1945,null,['story','poet'],at(P('Kundapura','ಕುಂದಾಪುರ'),P('Udupi','ಉಡುಪಿ'),13.6314,74.6903,'place'),
    [w('Krauncha Pakshigalu','ಕ್ರೌಂಚ ಪಕ್ಷಿಗಳು'),w('Gola','ಗೋಲ',1986),w('Antharangada Putagalu','ಅಂತರಂಗದ ಪುಟಗಳು',1984),w('Asprushyaru','ಅಸ್ಪೃಶ್ಯರು',1992)],[WP('Vaidehi (Kannada writer)','lead and works sections'),WD('Q7908699')]),
  a('sara-aboobacker','Q13161431','female','Sara Aboobacker','ಸಾರಾ ಅಬೂಬಕರ್',1936,2023,['novelist'],at(P('Kasaragod (now in Kerala)','ಕಾಸರಗೋಡು (ಈಗ ಕೇರಳ)'),P('Kasaragod','ಕಾಸರಗೋಡು'),12.5,75.0,'place'),
    [w('Chandragiriya Teeradalli','ಚಂದ್ರಗಿರಿಯ ತೀರದಲ್ಲಿ',1981),w('Sahana','ಸಹನಾ',1985),w('Vajragalu','ವಜ್ರಗಳು',1988),w('Chappaligalu','ಚಪ್ಪಲಿಗಳು',1989)],[WP('Sara Aboobacker','early-life and works sections'),WD('Q13161431')]),
  a('kamala-hampana',null,'female','Kamala Hampana','ಕಮಲಾ ಹಂಪನಾ',1935,2024,['critic','story','poet'],at(P('Devanahalli','ದೇವನಹಳ್ಳಿ'),P('Bengaluru Rural','ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ'),13.23,77.7,'place'),
    [w('Nekkitu Haalina Battalu','ನಕ್ಕಿತು ಹಾಲಿನ ಬಟ್ಟಲು'),w('Rekke Muriditthu','ರೆಕ್ಕೆ ಮುರಿದಿತ್ತು'),w('Chandana','ಚಂದನಾ'),w('Bavane','ಬವಣೆ')],[WP('Kamala Hampana','background and works sections')],P('A scholar of old Kannada literature and Jainism.','ಹಳೆಗನ್ನಡ ಸಾಹಿತ್ಯ ಮತ್ತು ಜೈನ ಧರ್ಮದ ವಿದ್ವಾಂಸರು.')),
  a('sudha-murthy','Q3520225','female','Sudha Murty','ಸುಧಾ ಮೂರ್ತಿ',1950,null,['story','novelist'],at(P('Shiggaon','ಶಿಗ್ಗಾಂವ'),P('Haveri','ಹಾವೇರಿ'),14.9906,75.225,'place'),
    [w('Computer Lokadalli','ಕಂಪ್ಯೂಟರ್ ಲೋಕದಲ್ಲಿ',2000),w('Runa','ಋಣ',2008),w('How I Taught My Grandmother to Read and Other Stories (English)',null,2004)],[WP('Sudha Murty','books section'),WD('Q3520225')],P('Writes in Kannada and English.','ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಬರೆಯುತ್ತಾರೆ.')),
  a('banu-mushtaq','Q15719655','female','Banu Mushtaq','ಬಾನು ಮುಷ್ತಾಕ್',1948,null,['story','novelist'],at(P('Hassan','ಹಾಸನ'),P('Hassan','ಹಾಸನ'),13.005,76.1028,'place'),
    [w('Heart Lamp: Selected Stories (tr. Deepa Bhasthi; International Booker Prize 2025)',null,2025)],[WP('Banu Mushtaq','lead'),WD('Q15719655')],P('Six story collections, a novel, an essay collection and a poetry collection.','ಆರು ಕಥಾಸಂಕಲನ, ಒಂದು ಕಾದಂಬರಿ, ಒಂದು ಪ್ರಬಂಧ ಸಂಕಲನ ಮತ್ತು ಒಂದು ಕವನ ಸಂಕಲನ.')),
  // ---- Tatvapada poets (folk-mystic verse) and other historical poets
  a('shishunala-sharif',null,'male','Shishunala Sharif','ಶಿಶುನಾಳ ಶರೀಫ',1819,1889,['tatvapada'],at(P('Shishuvinahala','ಶಿಶುವಿನಹಾಳ'),P('Haveri','ಹಾವೇರಿ'),15.0956,75.3232,'place'),
    [w('Tatvapadas, for example “Nanniolage naa tilakonde” and “Nadeyo devara chakarige”','ತತ್ವಪದಗಳು, ಉದಾ. “ನನ್ನೊಳಗೆ ನಾ ತಿಳಕೊಂಡೆ”, “ನಡೆಯೋ ದೇವರ ಚಾಕರಿಗೆ”')],[WP('Shishunala Sharif','lead'),KW('ಶಿಶುನಾಳ ಶರೀಫರು','birth, teacher and tatvapada passages')],
    P('Born Muhammad Sharif; his teacher was Govindabhatta of Kalasa. A Muslim by birth, he sang in the Vedanta tradition and honoured the mosque and the temple alike.','ಹುಟ್ಟುಹೆಸರು ಮಹಮ್ಮದ್ ಶರೀಫ; ಗುರು ಕಳಸದ ಗೋವಿಂದಭಟ್ಟ. ಹುಟ್ಟಿನಿಂದ ಮುಸ್ಲಿಂ, ವೇದಾಂತ ಪರಂಪರೆಯಲ್ಲಿ ಹಾಡಿದರು; ಮಸೀದಿ, ದೇವಾಲಯ ಎರಡನ್ನೂ ಗೌರವಿಸಿದರು.')),
  a('nijaguna-shivayogi',null,'male','Nijaguna Shivayogi','ನಿಜಗುಣ ಶಿವಯೋಗಿ',null,null,['tatvapada'],at(P('Kollegal (tradition)','ಕೊಳ್ಳೇಗಾಲ (ಸಂಪ್ರದಾಯ)'),P('Chamarajanagar','ಚಾಮರಾಜನಗರ'),12.1532,77.1105,'disputed',P('Tradition says he was a small chieftain of Kollegal taluk who took to renunciation and lived in a cave on Shambulingana Betta; no document fixes the place.','ಕೊಳ್ಳೇಗಾಲ ತಾಲೂಕಿನ ಸಣ್ಣ ಅರಸ, ವೈರಾಗ್ಯ ತಾಳಿ ಶಂಭುಲಿಂಗನ ಬೆಟ್ಟದ ಗುಹೆಯಲ್ಲಿ ತಪಸ್ಸು ಮಾಡಿದನೆಂದು ಸಂಪ್ರದಾಯ; ಸ್ಥಳವನ್ನು ಯಾವ ದಾಖಲೆಯೂ ಖಚಿತಪಡಿಸಿಲ್ಲ.')),
    [w('Vivekachintamani (encyclopaedic prose)','ವಿವೇಕಚಿಂತಾಮಣಿ'),w('Kaivalya Paddhati (songs)','ಕೈವಲ್ಯ ಪದ್ಧತಿ'),w('“Kogile, chelva kogile” (a well-known tatvapada)','“ಕೋಗಿಲೆ, ಚೆಲ್ವ ಕೋಗಿಲೆ” (ಜನಪ್ರಿಯ ತತ್ವಪದ)')],[WP('Nijaguna Shivayogi','lead'),KW('ನಿಜಗುಣ ಶಿವಯೋಗಿ','works and tatvapada passages')],
    P('Three poets of this name are recorded; the Kannada page places the second at about 1500, the English page in the 15th century.','ಈ ಹೆಸರಿನ ಮೂವರು ಕವಿಗಳಿದ್ದರೆಂದು ದಾಖಲೆ; ಕನ್ನಡ ಪುಟ ಎರಡನೆಯವರನ್ನು ಸುಮಾರು ೧೫೦೦ ಎನ್ನುತ್ತದೆ, ಇಂಗ್ಲಿಷ್ ಪುಟ ೧೫ನೇ ಶತಮಾನ.'),{sortYear:1500}),
  a('sarvajna',null,'male','Sarvajna','ಸರ್ವಜ್ಞ',null,null,['poet'],at(P('Abalur','ಅಬಲೂರು'),P('Haveri','ಹಾವೇರಿ'),14.518,75.4061,'place'),
    [w('Tripadi (three-line verses), known as Sarvajna’s vachanas','ತ್ರಿಪದಿಗಳು (ಸರ್ವಜ್ಞನ ವಚನಗಳು)')],[WP('Sarvajna','lead'),KW('ಸರ್ವಜ್ಞ','birth section')],
    P('Dated to the 16th century by the English page; the Kannada page gives Abalur in Hirekerur taluk as his birthplace. Not a tatvapada poet; included as a folk-wisdom poet of the same period and people.','ಇಂಗ್ಲಿಷ್ ಪುಟ ೧೬ನೇ ಶತಮಾನ ಎನ್ನುತ್ತದೆ; ಕನ್ನಡ ಪುಟ ಹಿರೇಕೆರೂರು ತಾಲೂಕಿನ ಅಬಲೂರನ್ನು ಜನ್ಮಸ್ಥಳ ಎನ್ನುತ್ತದೆ. ತತ್ವಪದಕಾರನಲ್ಲ; ಅದೇ ಜನಪದ ಪರಂಪರೆಯ ನೀತಿ ಕವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ.'),{sortYear:1550}),
  a('kaivara-tatayya',null,'male','Kaivara Tatayya (Yogi Nareyana)','ಕೈವಾರ ತಾತಯ್ಯ (ಯೋಗಿ ನಾರೇಯಣ)',1726,1836,['tatvapada'],at(P('Kaivara','ಕೈವಾರ'),P('Chikkaballapura','ಚಿಕ್ಕಬಳ್ಳಾಪುರ'),13.35,77.9833,'place'),
    [w('Kirtanas and songs of devotion and Vedanta','ಕೀರ್ತನೆಗಳು, ಭಕ್ತಿ ಮತ್ತು ವೇದಾಂತದ ಹಾಡುಗಳು'),w('Kalajnana (prophecies, attributed)','ಕಾಲಜ್ಞಾನ (ಭವಿಷ್ಯವಾಣಿ, ಆರೋಪಿತ)')],[KW('ಕೈವಾರ ತಾತಯ್ಯ ಯೋಗಿನಾರೇಯಣರು','birth, years and kirtana passages')],
    P('Birth name Narayanappa, born to a Balija family. The Kannada page gives 1726 to 1836 and calls his songs kirtanas; he is counted among the folk-mystic singers.','ಹುಟ್ಟುಹೆಸರು ನಾರಾಣಪ್ಪ, ಬಲಿಜ ಕುಟುಂಬ. ಕನ್ನಡ ಪುಟ ೧೭೨೬–೧೮೩೬ ಎನ್ನುತ್ತದೆ ಮತ್ತು ಹಾಡುಗಳನ್ನು ಕೀರ್ತನೆ ಎನ್ನುತ್ತದೆ; ಜನಪದ ಅನುಭಾವಿ ಗಾಯಕರಲ್ಲಿ ಎಣಿಕೆ.')),
  a('ibrahim-sutar',null,'male','Ibrahim N. Sutar','ಇಬ್ರಾಹಿಂ ಎನ್. ಸುತಾರ್',1940,2022,['tatvapada'],at(P('Mahalingapura','ಮಹಾಲಿಂಗಪುರ'),P('Bagalkot','ಬಾಗಲಕೋಟೆ'),16.38,75.12,'place'),
    [w('Tatvapada and bhajan recordings','ತತ್ವಪದ, ಭಜನೆಗಳ ಧ್ವನಿಮುದ್ರಣಗಳು'),w('Naavella Bharatiyaru (poems)','ನಾವೆಲ್ಲಾ ಭಾರತೀಯರು (ಕವನ ಸಂಕಲನ)')],[KW('ಇಬ್ರಾಹಿಂ ಎನ್. ಸುತಾರ್','life, works and awards')],
    P('A weaver who learned tatvapadas and vachanas in the village bhajan group; Rajyotsava Prashasti 1995 and Padma Shri 2018 are named on the page. Born 10 May 1940; died 5 February 2022. The page names his father as of Mahalingapura; the birth village itself is taken to be Mahalingapura.','ನೇಕಾರ; ಊರಿನ ಭಜನಾ ಸಂಘದಲ್ಲಿ ತತ್ವಪದ, ವಚನ ಕಲಿತರು; ೧೯೯೫ರ ರಾಜ್ಯೋತ್ಸವ ಪ್ರಶಸ್ತಿ, ೨೦೧೮ರ ಪದ್ಮಶ್ರೀ ಪುಟದಲ್ಲಿದೆ. ಜನನ ೧೦ ಮೇ ೧೯೪೦, ನಿಧನ ೫ ಫೆಬ್ರವರಿ ೨೦೨೨. ತಂದೆ ಮಹಾಲಿಂಗಪುರದವರೆಂದು ಪುಟ ಹೇಳುತ್ತದೆ; ಹುಟ್ಟೂರು ಮಹಾಲಿಂಗಪುರವೆಂದು ಪರಿಗಣಿಸಲಾಗಿದೆ.')),
  a('gudibande-ramachar',null,'male','Gudibande Ramachar','ಗುಡಿಬಂಡೆ ರಾಮಾಚಾರ್',1917,2010,['tatvapada'],at(P('Gudibande','ಗುಡಿಬಂಡೆ'),P('Chikkaballapura','ಚಿಕ್ಕಬಳ್ಳಾಪುರ'),13.67,77.7,'place'),
    [w('Patriotic songs, lavanis and tatvapadas (as singer; no printed work is named on the page)','ಸ್ವಾತಂತ್ರ್ಯ ಗೀತೆ, ಲಾವಣಿ, ತತ್ವಪದ ಗಾಯನ (ಮುದ್ರಿತ ಕೃತಿ ಪುಟದಲ್ಲಿ ಹೆಸರಿಸಿಲ್ಲ)')],[KW('ಗುಡಿಬಂಡೆ ರಾಮಾಚಾರ್','life section')],
    P('Born 14 September 1917; died 11 December 2010. A singer and gamaki who roused people to the freedom movement with songs, and also sang tatvapadas.','ಜನನ ೧೪ ಸೆಪ್ಟೆಂಬರ್ ೧೯೧೭, ನಿಧನ ೧೧ ಡಿಸೆಂಬರ್ ೨೦೧೦. ಗಾಯಕ, ಗಮಕಿ; ಹಾಡುಗಳ ಮೂಲಕ ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿಗೆ ಉತ್ಸಾಹ ತುಂಬಿದರು; ತತ್ವಪದಗಳನ್ನೂ ಹಾಡಿದರು.')),
  a('kudaluru-basavalinga',null,'male','Kudaluru Basavalinga','ಕೂಡಲೂರು ಬಸವಲಿಂಗ',1770,1850,['tatvapada'],RC('Kudaluru, Raichur district','ಕೂಡಲೂರು, ರಾಯಚೂರು ಜಿಲ್ಲೆ'),
    [w('Tatvapadas (songs named after his ankita)','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 1 (his dates and the question of the first tatvapada poet of the district)')],
    P('Regarded by later researchers as the first tatvapada poet of Raichur district; one scholar guesses 1725 to 1796 instead of 1770 to 1850.','ನಂತರದ ಸಂಶೋಧಕರು ರಾಯಚೂರು ಜಿಲ್ಲೆಯ ಮೊದಲ ತತ್ವಪದಕಾರನೆನ್ನುತ್ತಾರೆ; ಒಬ್ಬ ವಿದ್ವಾಂಸರು ೧೭೭೦–೧೮೫೦ ಬದಲು ೧೭೨೫–೧೭೯೬ ಎಂದು ಊಹಿಸುತ್ತಾರೆ.')),
  a('googallu-parappayya',null,'male','Googallu Parappayya','ಗೂಗಲ್ಲು ಪರಪ್ಪಯ್ಯ',1780,1850,['tatvapada'],RC('Googallu, Raichur district','ಗೂಗಲ್ಲು, ರಾಯಚೂರು ಜಿಲ್ಲೆ'),
    [w('Tatvapadas that mention the Googallu Prabhu cave-shrine','ತತ್ವಪದಗಳು (ಗೂಗಲ್ಲು ಪ್ರಭುವಿನ ಉಲ್ಲೇಖ)')],[TH('chapter 3, poet 2')],
    P('A contemporary of Kudaluru Basavalinga; Googallu lies beside Gobburu.','ಕೂಡಲೂರು ಬಸವಲಿಂಗರ ಸಮಕಾಲೀನ; ಗೂಗಲ್ಲು ಗೊಬ್ಬೂರಿನ ಪಕ್ಕದಲ್ಲಿದೆ.')),
  a('gobburu-hampanna',null,'male','Gobburu Hampanna','ಗೊಬ್ಬೂರು ಹಂಪಣ್ಣ',1793,1878,['tatvapada'],RC('Gobburu, Raichur district','ಗೊಬ್ಬೂರು, ರಾಯಚೂರು ಜಿಲ್ಲೆ'),
    [w('Tatvapadas','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 3')],P('Said to have lived about 80 years; teacher of Aiyappa Panthoji.','ಸುಮಾರು ೮೦ ವರ್ಷ ಬದುಕಿದನೆಂದು ತಿಳಿದುಬರುತ್ತದೆ; ಅಯ್ಯಪ್ಪ ಪಂಥೋಜಿಯ ಗುರು.')),
  a('aiyappa-panthoji',null,'male','Aiyappa Panthoji','ಅಯ್ಯಪ್ಪ ಪಂಥೋಜಿ',1852,1923,['tatvapada'],at(P('Hosapete (Raichur taluk)','ಹೊಸಪೇಟೆ (ರಾಯಚೂರು ತಾಲೂಕು)'),P('Raichur','ರಾಯಚೂರು'),16.2,77.37,'district',P('The village is placed about 20 km north-east of Raichur city; no point was found, so the map shows the centre of Raichur.','ಗ್ರಾಮ ರಾಯಚೂರು ನಗರದ ಈಶಾನ್ಯಕ್ಕೆ ಸುಮಾರು ೨೦ ಕಿ.ಮೀ.; ಬಿಂದು ಸಿಗಲಿಲ್ಲ, ನಕ್ಷೆಯಲ್ಲಿ ರಾಯಚೂರಿನ ಕೇಂದ್ರ.')),
    [w('Tatvapadas','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 10')],P('Born in the washerman (Madiwala) community; a village schoolteacher who left government service for a life of spiritual practice. Disciple of Gobburu Hampanna.','ಮಡಿವಾಳ ಕುಲ; ಹಳ್ಳಿಯ ಶಾಲಾ ಶಿಕ್ಷಕ, ಸರಕಾರಿ ಕೆಲಸ ಬಿಟ್ಟು ಪಾರಮಾರ್ಥಿಕ ಜೀವನ. ಗೊಬ್ಬೂರು ಹಂಪಣ್ಣನ ಶಿಷ್ಯ.')),
  a('devadurga-chennamalla',null,'male','Devadurga Chennamalla','ದೇವದುರ್ಗದ ಚೆನ್ನಮಲ್ಲ',1850,1920,['tatvapada'],RC('Devadurga, Raichur district','ದೇವದುರ್ಗ, ರಾಯಚೂರು ಜಿಲ್ಲೆ'),
    [w('Tatvapadas with the ankita “Surdurganatha”','“ಸುರದುರ್ಗನಾಥ” ಅಂಕಿತದ ತತ್ವಪದಗಳು'),w('Karuneshapurana, Bhikshavritti, Shivapurana','ಕರುಣೇಶಪುರಾಣ, ಭಿಕ್ಷಾವೃತ್ತಿ, ಶಿವಪುರಾಣ')],[TH('chapter 3, poet 9')],P('A schoolteacher at Satkampete, Surapur taluk; Virashaiva by upbringing.','ಸುರಪುರ ತಾಲೂಕಿನ ಸತ್ಕಂಪೇಟೆಯ ಶಾಲಾ ಶಿಕ್ಷಕ; ವೀರಶೈವ.')),
  a('devadurga-adi-amatyappa',null,'male','Devadurga Adi Amatyappa','ದೇವದುರ್ಗದ ಆದಿ ಅಮಾತ್ಯಪ್ಪ',1845,1927,['tatvapada'],RC('Devadurga, Raichur district','ದೇವದುರ್ಗ, ರಾಯಚೂರು ಜಿಲ್ಲೆ'),
    [w('Tatvapadas','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 11')],P('A weaver of the Devanga community. In the drought of 1914 he had a well dug near Gaurampete road to give work to the hungry, and he sat on the Nizam government’s Local Fund committee. His son gave the years 1845 to 1927; another scholar says 1865 to 1935.','ದೇವಾಂಗ ಜಾತಿಯ ನೇಕಾರ. ೧೯೧೪ರ ಬರದಲ್ಲಿ ಹಸಿದವರಿಗೆ ಕೆಲಸ ನೀಡಲು ಗೌರಂಪೇಟೆ ರಸ್ತೆ ಬಳಿ ಬಾವಿ ತೋಡಿಸಿದರು; ನಿಜಾಂ ಸರಕಾರದ ಲೋಕಲ್ ಫಂಡ್ ಸಮಿತಿ ಸದಸ್ಯ. ಮಗ ೧೮೪೫–೧೯೨೭ ಎಂದರು; ಇನ್ನೊಬ್ಬ ವಿದ್ವಾಂಸ ೧೮೬೫–೧೯೩೫.')),
  a('talapalli-venkayya',null,'male','Talapalli Venkayya','ತಾಳಪಲ್ಲಿ ವೆಂಕಯ್ಯ',1858,1925,['tatvapada'],at(P('Hokrani','ಹೊಕ್ರಾಣಿ'),P('Raichur','ರಾಯಚೂರು'),15.9833,77.05,'district',P('Born at Hokrani in Manvi taluk; the map point is Manvi town, as no point for the village was found.','ಮಾನ್ವಿ ತಾಲೂಕಿನ ಹೊಕ್ರಾಣಿಯಲ್ಲಿ ಜನನ; ಗ್ರಾಮದ ಬಿಂದು ಸಿಗದ ಕಾರಣ ನಕ್ಷೆಯಲ್ಲಿ ಮಾನ್ವಿ ಪಟ್ಟಣ.')),
    [w('Tatvapadas with the ankitas “Nagaresha”, “Bola Basava” and “Venkataramana”','“ನಗರೇಶ”, “ಬೋಳ ಬಸವ”, “ವೆಂಕಟರಮಣ” ಅಂಕಿತದ ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 12')],P('A cotton trader of a family from Andhra; after his wife’s death he took up spiritual life and Virashaiva initiation while keeping both Hari and Hara. Died at Dinni, Raichur taluk.','ಆಂಧ್ರದಿಂದ ಬಂದ ಹತ್ತಿ ವ್ಯಾಪಾರಿ ಮನೆತನ; ಪತ್ನಿಯ ಸಾವಿನ ನಂತರ ಆಧ್ಯಾತ್ಮಿಕ ಜೀವನ, ವೀರಶೈವ ದೀಕ್ಷೆ; ಹರಿ–ಹರ ಇಬ್ಬರನ್ನೂ ಮನ್ನಿಸಿದರು. ರಾಯಚೂರು ತಾಲೂಕಿನ ದಿನ್ನಿಯಲ್ಲಿ ನಿಧನ.')),
  a('aravali-bijali-vastad',null,'male','Aravali Bijali Vastad','ಅರವಲಿ ಬಿಜಲಿ ವಸ್ತಾದ್',1840,1900,['tatvapada'],at(P('Aravali, Manvi taluk','ಅರವಲಿ, ಮಾನ್ವಿ ತಾಲೂಕು'),P('Raichur','ರಾಯಚೂರು'),15.9833,77.05,'district',P('His birthplace is not known; he lived at Aravali in Manvi taluk. The map point is Manvi town.','ಹುಟ್ಟಿದ ಸ್ಥಳ ತಿಳಿದಿಲ್ಲ; ಮಾನ್ವಿ ತಾಲೂಕಿನ ಅರವಲಿಯಲ್ಲಿ ಬದುಕಿದ್ದ. ನಕ್ಷೆಯಲ್ಲಿ ಮಾನ್ವಿ ಪಟ್ಟಣ.')),
    [w('Tatvapadas','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 6')],P('A Muslim tatvapada poet. One scholar dates him 1860 to 1900, another 1840 to 1900.','ಮುಸ್ಲಿಂ ತತ್ವಪದಕಾರ. ಒಬ್ಬ ವಿದ್ವಾಂಸ ೧೮೬೦–೧೯೦೦, ಇನ್ನೊಬ್ಬ ೧೮೪೦–೧೯೦೦ ಎನ್ನುತ್ತಾರೆ.')),
  a('manjarla-khadar-saab',null,'male','Manjarla Khadar Saab','ಮಂಜರ್ಲಾ ಖಾದರ್ ಸಾಬ್',1930,1975,['tatvapada'],RC('Vaddavatti, Raichur taluk','ವಡ್ಡವಟ್ಟಿ, ರಾಯಚೂರು ತಾಲೂಕು'),
    [w('Tatvapadas','ತತ್ವಪದಗಳು')],[TH('chapter 3, poet 22')],P('Born in 1930, the fifth child of a family of bronze traders from Ambavaram in Kadapa district who came to Vaddavatti. A Muslim poet who took initiation from Siddaramayya of Purtipalli, in the line of the Kallur Adiveshwara math.','೧೯೩೦ರಲ್ಲಿ ಜನನ; ಕಡಪ ಜಿಲ್ಲೆಯ ಅಂಬಾವರಂನ ಕಂಚಿನ ವ್ಯಾಪಾರಿ ಕುಟುಂಬ ವಡ್ಡವಟ್ಟಿಗೆ ಬಂದಿತ್ತು. ಮುಸ್ಲಿಂ ಕವಿ; ಪೂರತಿಪ್ಲಿಯ ಸಿದ್ದರಾಮಯ್ಯನಿಂದ ದೀಕ್ಷೆ, ಕಲ್ಲೂರು ಅಡಿವೇಂದ್ರ ಮಠ ಪರಂಪರೆ.')),
]

// Links to the atlas's own records, by id: the person record and the work records that are the same work as one named above.
// A writer or work is linked only when the atlas record is clearly the same one; the test checks that every id exists.
const LINKS={
  pampa:{person:'person-pampa',works:{'Adipurana':'work-adipurana','Vikramarjuna Vijaya (Pampa Bharata)':'work-vikramarjuna-vijaya'}},
  ranna:{person:'person-ranna',works:{'Sahasabhima Vijaya (Gadayuddha)':'work-gadayuddha','Ajitha Purana':'work-ajitapurana'}},
  basavanna:{person:'person-basavanna',works:{}},
  'allama-prabhu':{person:'person-allama-prabhu',works:{'Vachanas (Vachana Sahitya)':'work-allama-prabhu-vachanas'}},
  'akka-mahadevi':{person:'person-akka-mahadevi',works:{'430 vachanas':'work-akka-mahadevi-vachanas'}},
  'kanaka-dasa':{person:'person-kanakadasa',works:{'Mohanatarangini':'work-mohana-tarangini'}},
  dvg:{person:'person-dvg',works:{'Mankuthimmana Kagga':'work-mankuthimmana-kagga'}},
  bendre:{person:'person-ff-18',works:{}},
  karanth:{person:'person-ff-19',works:{}},
}
// Basavanna's vachanas are one atlas work for the whole collection.
LINKS.basavanna.works[RAW.find(x=>x.id==='basavanna').works[0].en]='work-basavanna-vachanas'
export const kannadaAuthors=RAW.map(x=>{
  const link=LINKS[x.id]
  if(!link)return x
  return {...x,personId:link.person,works:x.works.map(work=>link.works[work.en]?{...work,workId:link.works[work.en]}:work)}
})
export const authorByPersonId=Object.fromEntries(kannadaAuthors.filter(x=>x.personId).map(x=>[x.personId,x]))
// People records get a reviewed-by-source gender from the matching writer: Wikidata says so; it is not an inference from the name.
export const writerGender=personId=>{const g=authorByPersonId[personId]?.gender;return g==='female'?'woman':g==='male'?'man':null}
