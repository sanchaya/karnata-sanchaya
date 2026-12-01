// The agent roster: ids, names and what each one does, in both languages. Kept apart from the code that runs them
// so the server and the portal can list agents without loading any of them. Kannada is a draft for native proofreading.
export const AGENT_LIST=[
  {id:'guardian',phase:0,en:['Guardian','Runs the tests, lists new Kannada needing a native reader, samples cited links, counts review status.'],kn:['ರಕ್ಷಕ','ಪರೀಕ್ಷೆ ನಡೆಸುತ್ತದೆ, ಸ್ಥಳೀಯ ಓದುಗರ ಪರಿಶೀಲನೆ ಬೇಕಾದ ಹೊಸ ಕನ್ನಡವನ್ನು ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ, ಉಲ್ಲೇಖಿತ ಕೊಂಡಿಗಳನ್ನು ಮಾದರಿಯಾಗಿ ಪರೀಕ್ಷಿಸುತ್ತದೆ.'],defaults:{days:7,links:25,skipTests:false}},
  {id:'scout-wikidata',phase:1,en:['Scout: Wikidata','Finds writers, poets and historians born inside Karnataka that the atlas does not hold yet.'],kn:['ಅನ್ವೇಷಕ: ವಿಕಿಡೇಟಾ','ಕರ್ನಾಟಕದಲ್ಲಿ ಹುಟ್ಟಿದ, ಅಟ್ಲಾಸ್‌ನಲ್ಲಿ ಇನ್ನೂ ಇಲ್ಲದ ಬರಹಗಾರರು, ಕವಿಗಳು, ಇತಿಹಾಸಕಾರರನ್ನು ಹುಡುಕುತ್ತದೆ.'],defaults:{limit:200}},
  {id:'scout-archive',phase:1,en:['Scout: Internet Archive','Lists new items in the Karnataka collections on the Internet Archive since the last run.'],kn:['ಅನ್ವೇಷಕ: ಇಂಟರ್ನೆಟ್ ಆರ್ಕೈವ್','ಕರ್ನಾಟಕ ಸಂಗ್ರಹಗಳಲ್ಲಿ ಕಳೆದ ಬಾರಿಯ ನಂತರ ಸೇರಿದ ಹೊಸ ವಸ್ತುಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡುತ್ತದೆ.'],defaults:{limit:60,days:14}},
  {id:'verify',phase:2,en:['Verifier','Checks each candidate: duplicate, outside Karnataka, licence gate. Rejects what fails and flags the rest for you.'],kn:['ಪರಿಶೀಲಕ','ಪ್ರತಿ ಅಭ್ಯರ್ಥಿಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ: ನಕಲು, ಕರ್ನಾಟಕದ ಹೊರಗೆ, ಪರವಾನಗಿ ಗೇಟ್. ವಿಫಲವಾದದ್ದನ್ನು ತಿರಸ್ಕರಿಸಿ ಉಳಿದದ್ದನ್ನು ನಿಮಗೆ ಗುರುತಿಸುತ್ತದೆ.'],defaults:{}},
  {id:'segments',phase:3,en:['Segment detector','Looks for clusters of candidates that could become a new page or tab.'],kn:['ವಿಭಾಗ ಪತ್ತೆ','ಹೊಸ ಪುಟ ಅಥವಾ ಟ್ಯಾಬ್ ಆಗಬಹುದಾದ ಅಭ್ಯರ್ಥಿಗಳ ಗುಂಪುಗಳನ್ನು ಹುಡುಕುತ್ತದೆ.'],defaults:{min:8}},
  {id:'strategist',phase:3,en:['Strategist','Ranks ideas from the data gaps, review backlog, Data wanted list and agent results.'],kn:['ತಂತ್ರಜ್ಞ','ದತ್ತಾಂಶ ಕೊರತೆ, ಪರಿಶೀಲನಾ ಬಾಕಿ, ಬೇಕಾದ ದತ್ತಾಂಶ ಪಟ್ಟಿ ಮತ್ತು ಏಜೆಂಟ್ ಫಲಿತಾಂಶಗಳಿಂದ ಆಲೋಚನೆಗಳಿಗೆ ಶ್ರೇಣಿ ನೀಡುತ್ತದೆ.'],defaults:{}},
  {id:'builder',phase:4,en:['Builder','Packs accepted candidates into a reviewable git branch. It never pushes to main.'],kn:['ನಿರ್ಮಾಪಕ','ಸ್ವೀಕರಿಸಿದ ಅಭ್ಯರ್ಥಿಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದಾದ ಗಿಟ್ ಶಾಖೆಯಾಗಿ ಕಟ್ಟುತ್ತದೆ. ಮುಖ್ಯ ಶಾಖೆಗೆ ಎಂದಿಗೂ ತಳ್ಳುವುದಿಲ್ಲ.'],defaults:{}},
  {id:'exam',phase:5,en:['Exam coach','Drafts quiz questions from atlas records, each with its source status. Nothing is public.'],kn:['ಪರೀಕ್ಷಾ ತರಬೇತಿ','ಅಟ್ಲಾಸ್ ದಾಖಲೆಗಳಿಂದ ಆಕರ ಸ್ಥಿತಿ ಸಹಿತ ರಸಪ್ರಶ್ನೆ ಕರಡು ಮಾಡುತ್ತದೆ. ಯಾವುದೂ ಸಾರ್ವಜನಿಕವಲ್ಲ.'],defaults:{limit:20,onlyVerified:false}},
]
export const AGENT_IDS=AGENT_LIST.map(a=>a.id)
