// Small, deterministic examples for the portfolio. No model calls or customer data.
export const messages = [
  { name:'Alex Morgan', subject:'Updated payment details', time:'09:42', text:'Please send this month’s payment to the new account before noon.' },
  { name:'Jordan Bell', subject:'Sign-in verification', time:'09:18', text:'Please share your verification code so I can finish setting up your account.' },
  { name:'Taylor Reed', subject:'Design review', time:'08:56', text:'Can we move our design review to Thursday afternoon?' },
];

// A miniature linear text classifier for the public demo. The weights are
// illustrative, not fitted on company data. Scores are evidence, not probabilities.
const intents = [
  ['Payment request', /\b(payment|new account|bank details|wire transfer|invoice|before noon)\b/gi],
  ['Credential request', /\b(share your|verification code|password|login code|access token|setting up your account)\b/gi],
  ['Scheduling', /\b(design review|meeting|schedule|calendar|thursday|afternoon)\b/gi],
] as const;

export function classify(text:string) {
  const cues = intents.flatMap(([,pattern],category) =>
    Array.from(text.matchAll(pattern), m => ({
      start:m.index, match:m[0], category,
      weight:/^(before noon|share your|setting up your account|thursday|afternoon)$/i.test(m[0]) ? 1 : 3,
    }))
  ).sort((a,b)=>a.start-b.start);
  const scores = intents.map(([name],i)=>({
    name, value:cues.reduce((sum,cue)=>sum+(cue.category===i?cue.weight:0),0)
  }));
  const best = scores.reduce((a,b)=>a.value>=b.value?a:b);
  const enoughEvidence = best.value>=3;
  const intent = enoughEvidence?best.name:'Unclassified';
  const flagged = scores[0].value>=3||scores[1].value>=3;
  return {intent, cues, scores, flagged, match:cues[0]?.match??''};
}

export const cycleMs = {
  microsoft:7200, remmie:2800, 'bmc-helix':1700, bmc:3000,
  'rbc-data-scientist':2350, 'rbc-data-engineer':2300,
};

export const fields = [
  ['Incident ID','incident_id','int','4286'],
  ['Assigned to','owner','str','A. Morgan'],
  ['Created on','created_at','date','2026-03-12'],
  ['Priority','priority','int','2'],
  ['Resolved','is_resolved','bool','false'],
];

export const articles = [
  {title:'Log retention', body:'Archive application logs after 30 days. Keep compressed archives for one year.', terms:'storage history logs stored save kept long delete days'},
  {title:'Restoring a backup', body:'Select a recovery point, restore to a staging environment, then verify the record count.', terms:'backup restore backups recover data loss rollback'},
  {title:'Account access', body:'Request permission from the workspace owner. Access expires after 24 hours.', terms:'login permissions role grant user accounts sign in'},
  {title:'Service health', body:'Check queue depth and request latency before restarting a worker.', terms:'slow service performance speed down restart delays'},
];
const tokens = (s:string) => s.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>2&&!['the','how','are','can','for','our','and','does','what'].includes(w)) ?? [];
export function retrieve(query:string) {
  const words = new Set(tokens(query));
  return articles.map(article=>{
    const corpus=new Set(tokens(article.title+' '+article.body+' '+article.terms));
    const hits=[...words].filter(w=>corpus.has(w)).length;
    return {...article,score:hits/Math.sqrt(words.size*corpus.size||1)};
  }).filter(a=>a.score>0).sort((a,b)=>b.score-a.score);
}

export const records = Array.from({length:90},(_,i)=>{
  const expected = Math.round(74+8*Math.sin(i*.16)+6*Math.cos(i*.31));
  const delta=i===58?32:i===24?-17:Math.round(4*Math.cos(i*4.7)+3*Math.sin(i*1.83));
  return { expected, value:expected+delta, delta };
});

export const sources = [
  {name:'Mortgages', code:'MTG', rows:18420, rejects:12},
  {name:'Credit cards', code:'CRD', rows:32670, rejects:28},
  {name:'Personal loans', code:'PLN', rows:12600, rejects:6},
];
export function batch(enabled:boolean[]) {
  return sources.reduce((sum,source,i)=>enabled[i]?{
    rows:sum.rows+source.rows, rejects:sum.rejects+source.rejects,
    written:sum.written+source.rows-source.rejects,
  }:sum,{rows:0,rejects:0,written:0});
}
