// Small, deterministic examples for the portfolio. No model calls or customer data.
export const messages = [
  { name:'Alex Morgan', subject:'Updated payment details', time:'09:42', text:'Please send this month’s payment to the new account before noon.' },
  { name:'Jordan Bell', subject:'Sign-in verification', time:'09:18', text:'Please share your verification code so I can finish setting up your account.' },
  { name:'Taylor Reed', subject:'Design review', time:'08:56', text:'Can we move our design review to Thursday afternoon?' },
];

export function classify(text:string) {
  const rules = [
    ['Credential request', /verification code|password|login code|access token/i],
    ['Payment request', /payment|new account|bank details|wire transfer|invoice/i],
    ['Scheduling', /design review|meeting|schedule|calendar/i],
  ] as const;
  for (const [intent, pattern] of rules) {
    const match = pattern.exec(text);
    if (match) return {intent, match:match[0], start:match.index};
  }
  return {intent:'No matching rule', match:'', start:0};
}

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
