// Broad periods named on the time ruler. The cut years are round conveniences for reading the ruler, not dated historical boundaries.
// Kannada names are a draft and need native proofreading.
export const timeEras=locale=>[
  {id:'ancient',from:-3400,to:549,label:locale==='kn'?'ಪ್ರಾಚೀನ':'Ancient'},
  {id:'early-medieval',from:550,to:1199,label:locale==='kn'?'ಆರಂಭಿಕ ಮಧ್ಯಕಾಲ':'Early medieval'},
  {id:'late-medieval',from:1200,to:1799,label:locale==='kn'?'ಮಧ್ಯಕಾಲ':'Medieval'},
  {id:'modern',from:1800,to:2100,label:locale==='kn'?'ಆಧುನಿಕ':'Modern'},
]
