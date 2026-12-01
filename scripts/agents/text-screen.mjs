// Stage 1 of reading an Internet Archive item: judge it from the archive's own text file (_djvu.txt) instead of the PDF, and from
// a few slices of that file instead of all of it. Only facts are kept (scores, years, page numbers, names the atlas already
// holds); no passage of the text is stored or shown. Pure functions, so they can be tested.
export const SLICES=[[0,98303],[null,65535,'middle'],[null,32767,'tail']]
export const sampleRanges=total=>{
  if(!Number.isFinite(total)||total<=196608)return [[0,Math.max(0,(total||196608)-1)]]
  const mid=Math.floor(total/2)-32768
  return [[0,98303],[mid,mid+65535],[total-32768,total-1]]
}
export const stripText=raw=>String(raw).replace(/\f/g,'\n')

const letters=t=>t.match(/\p{L}/gu)||[]
export const scriptShare=text=>{
  const l=letters(text),n=l.length||1,c={kn:0,dev:0,te:0,ta:0,latin:0}
  for(const ch of l){const p=ch.codePointAt(0);if(p>=0x0C80&&p<=0x0CFF)c.kn++;else if(p>=0x0900&&p<=0x097F)c.dev++;else if(p>=0x0C00&&p<=0x0C7F)c.te++;else if(p>=0x0B80&&p<=0x0BFF)c.ta++;else if(p<0x250)c.latin++}
  return Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v/n]))
}
const words=text=>text.split(/\s+/).filter(Boolean)
// Is this text readable? Share of words that look like words, and share of stray symbols that mean a bad text layer.
export const quality=text=>{
  const w=words(text);if(w.length<50)return {wordRatio:0,garbage:1,words:w.length}
  const shares=scriptShare(text),dominantKn=shares.kn>=0.5
  const good=w.filter(x=>dominantKn?/^[ಀ-೿]{2,}[.,;:]?$/.test(x):(/^\d{1,4}[.,;:]?$/.test(x)||(/^[A-Za-zÀ-ɏ][a-zÀ-ɏ'’-]*[.,;:]?$/.test(x)&&(x.replace(/[^A-Za-zÀ-ɏ]/g,'').length<=2||/[aeiouāīū]/i.test(x))))).length
  const junk=(text.match(/[|~^_=<>{}\\]/g)||[]).length
  return {wordRatio:good/w.length,garbage:junk/Math.max(1,text.length)*100,words:w.length}
}

// Kannada words are matched by stem, because endings change (ಶಾಸನ, ಶಾಸನದಲ್ಲಿ, ಶಾಸನಗಳು). A draft list; add stems as needed.
export const KANNADA_STEMS={
  epigraphy:['ಶಾಸನ','ತಾಮ್ರ','ದಾನ','ಬರಹ','ಶಕ'],
  archaeology:['ಪುರಾತತ್ವ','ಉತ್ಖನನ','ಸ್ಮಾರಕ','ಶಿಲ್ಪ','ದೇವಾಲಯ','ಗುಹೆ'],
  history:['ಇತಿಹಾಸ','ರಾಜ','ಅರಸ','ಸಾಮ್ರಾಜ್ಯ','ವಂಶ','ಯುದ್ಧ','ರಾಜಧಾನಿ','ಚರಿತ್ರೆ'],
  language:['ವ್ಯಾಕರಣ','ನಿಘಂಟು','ಭಾಷೆ','ಪದ','ಸಾಹಿತ್ಯ','ಕವಿ','ಕಾವ್ಯ']
}
export const KEYWORDS={
  epigraphy:['inscription','inscriptions','epigraph','epigraphy','grant','copper','plates','charter','donation','shasana','samvat','saka','śaka','record','records','gift','temple'],
  archaeology:['excavation','excavations','antiquities','monuments','archaeological','survey','temple','sculpture','remains','explored','stupa','megalithic','cave'],
  history:['dynasty','king','kingdom','reign','rule','empire','battle','chronicle','minister','capital','conquest'],
  language:['grammar','dictionary','verb','noun','vowel','consonant','meaning','word','words','literature','poet','poem','verse']
}
const DATE_RE=[/\b(?:saka|śaka|samvat|vikrama)\s*(?:year\s*)?(\d{3,4})\b/gi,/\b(?:a\.?\s?d\.?|ce)\s*(\d{3,4})\b/gi,/\b(\d{3,4})\s*(?:a\.?\s?d\b|ce\b)/gi]
export const findYears=text=>{const out=[];for(const re of DATE_RE){re.lastIndex=0;let m;while((m=re.exec(text)))out.push(Number(m[1]))}return out.filter(y=>y>=200&&y<=2000)}
export const atlasNames=atlas=>{
  const set=new Set()
  for(const key of ['places','polities','externalPolities'])for(const r of atlas[key]||[]){const en=r.name?.en?.toLowerCase().replace(/[^a-z ]/g,'').trim();if(en&&!en.includes(' ')&&en.length>=5)set.add(en);const kn=r.name?.kn?.trim();if(kn&&!/\s/.test(kn)&&kn.length>=3)set.add(kn)}
  return set
}
export const topicSignals=(text,{topics=[],names=new Set()}={})=>{
  const low=text.toLowerCase(),w=low.match(/[\p{L}\p{M}]+/gu)||[],n=Math.max(1,w.length),use=topics.length?topics:Object.keys(KEYWORDS)
  const keys=new Set(use.flatMap(t=>KEYWORDS[t]||[])),stems=use.flatMap(t=>KANNADA_STEMS[t]||[])
  let hits=0;const seen=new Set();for(const x of w){if(keys.has(x)||(x.charCodeAt(0)>=0x0C80&&x.charCodeAt(0)<=0x0CFF&&stems.some(st=>x.startsWith(st))))hits++;if(names.has(x))seen.add(x)}
  const years=findYears(text)
  return {density:hits/n*1000,atlasHits:seen.size,atlasNames:[...seen].slice(0,12),dates:years.length,years:years.length?[Math.min(...years),Math.max(...years)]:null,words:w.length}
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
// 0 to 100: readable text (35), on-topic (35), tied to places the atlas holds (20), dated entries (10).
export const scoreScreen=(q,s,{relevance=0}={})=>{
  const parts={quality:Math.round(clamp((q.wordRatio-0.4)/0.4)*35*(q.garbage>1.5?0.5:1)),topic:Math.round(clamp(s.density/12)*35),atlas:Math.round(clamp(s.atlasHits/8)*20),dated:Math.round(clamp(s.dates/6)*10)}
  const score=parts.quality+parts.topic+parts.atlas+parts.dated
  // Readable text alone is worth 35 points, so the score by itself cannot tell a good source from an unrelated book. The decision
  // therefore rests on relevance (on-topic words, places the atlas holds, dated entries; 65 at most): strong needs 35 of it and a score of 60.
  const relevance65=parts.topic+parts.atlas+parts.dated
  let decision=relevance65>=35&&score>=60?'strong':relevance65>=15?'maybe':'weak'
  // Good descriptions but an unusable text layer: only these go to a real OCR step.
  if(parts.quality<12&&relevance>=3)decision='needs-ocr'
  return {score,parts,relevance:relevance65,decision}
}
export const screenText=(text,payload,names)=>{
  const q=quality(text),s=topicSignals(text,{topics:payload.topics||[],names}),r=scoreScreen(q,s,{relevance:payload.relevance||0})
  return {...r,signals:{words:q.words,wordRatio:Number(q.wordRatio.toFixed(2)),garbage:Number(q.garbage.toFixed(2)),density:Number(s.density.toFixed(1)),atlasHits:s.atlasHits,atlasNames:s.atlasNames,dates:s.dates,years:s.years,script:Object.entries(scriptShare(text)).sort((a,b)=>b[1]-a[1])[0][0]}}
}

// Stage 2 works on the whole text file page by page (the archive's text uses form feeds between pages) and keeps only structure.
export const deepSummary=(raw,names)=>{
  const pages=String(raw).split('\f'),perPage=[],years=[],placeSet=new Set()
  pages.forEach((p,i)=>{const y=findYears(p),low=p.toLowerCase().match(/[\p{L}\p{M}]+/gu)||[],pl=[...new Set(low.filter(x=>names.has(x)))];if(y.length||pl.length)perPage.push({page:i+1,years:[...new Set(y)].slice(0,6),places:pl.slice(0,6)});years.push(...y);pl.forEach(x=>placeSet.add(x))})
  const heads=(String(raw).replace(/\f/g,'\n').match(/^\s*(?:no\.?|number|inscription)\s*\d{1,4}\b/gim)||[]).length
  return {pages:pages.length,pagesWithLeads:perPage.length,entryHeadings:heads,years:years.length?[Math.min(...years),Math.max(...years)]:null,places:[...placeSet].slice(0,30),leadPages:perPage.slice(0,40)}
}
