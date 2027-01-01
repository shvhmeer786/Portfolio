'use client';

import { Fragment, useState, useEffect, type CSSProperties } from 'react';
import { CaretLeft, CaretRight, Check, CheckCircle, EnvelopeSimple, Flag, PencilSimple, Tag } from '@phosphor-icons/react';
import { useReducedMotion } from 'motion/react';
import { classify, messages } from '@/lib/work-examples';

type Props = { step:number; running:boolean; pick:(index:number)=>void };

// Each highlighted phrase sends a pulse to the score display. The SVG and
// message share a clock so pausing also freezes highlights and incoming cues.
function Signals(){
  return <svg className="mail-signals" viewBox="0 0 200 160" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({length:11},(_,i)=>{
      const d='M0 '+(10+14*i)+' C75 '+(10+14*i)+' 100 80 200 80';
      return <g key={i}>
        <path d={d} stroke="#7096cb" opacity=".32"/>
        <path d={d} pathLength={1} className="mail-pulse" style={{animationDelay:(.98+Math.abs(5-i)*.116)+'s'}}/>
      </g>;
    })}
  </svg>;
}

export function Inbox({step,pick,running}:Props){
  const [drafts,setDrafts]=useState(messages.map(m=>m.text));
  const [editing,edit]=useState(false);
  const reduced=useReducedMotion();
  const [inspect,setInspect]=useState(false);
  const mail=messages[step],text=drafts[step];
  const {intent,cues,scores,flagged}=classify(text);
  const max=Math.max(7,...scores.map(s=>s.value));
  const still=inspect||reduced;
  useEffect(()=>{
    if(running){edit(false);setInspect(false)}
  },[running,step]);

  function select(delta:number){
    pick((step+delta+messages.length)%messages.length);
    setInspect(true);
    edit(false);
  }

  return <div className="mail-study" data-still={!!still}>
    <header>
      <span><EnvelopeSimple size={21}/> Message analysis</span>
      <nav aria-label="Sample messages">
        <button aria-label="Previous message" onClick={()=>select(-1)}><CaretLeft/></button>
        <span>0{step+1} / 0{messages.length}</span>
        <button aria-label="Next message" onClick={()=>select(1)}><CaretRight/></button>
      </nav>
    </header>
    <div className="mail-flow" key={step}>
      <section className="letter">
        <div className="letter-head">
          <i>{mail.name.split(' ').map(s=>s[0]).join('')}</i>
          <div>{mail.name}<small>To me · {mail.time}</small></div>
          <button onClick={()=>{pick(step);setInspect(true);edit(!editing)}}>
            {editing?<Check/>:<PencilSimple/>}{editing?'Done':'Edit text'}
          </button>
        </div>
        <h3>{mail.subject}</h3>
        {editing?<textarea aria-label="Sample message" autoFocus maxLength={160} value={text}
          onChange={e=>setDrafts(drafts.map((d,i)=>i===step?e.target.value:d))}/>:
          <p>{cues.map(({match,start},i)=>{
            const prior=cues[i-1];
            return <Fragment key={start}>
              {text.slice(prior?prior.start+prior.match.length:0,start)}
              <mark style={{animationDelay:(.94+1.68*i/Math.max(cues.length-1,1))+'s'}}>{match}</mark>
            </Fragment>;
          })}{text.slice(cues.length?cues.at(-1)!.start+cues.at(-1)!.match.length:0)||(!text?'Empty message':'')}</p>}
      </section>
      <Signals/>
      <section className="mail-analysis">
        <h4>NLP intent model<small>Cue points</small></h4>
        {scores.map(s=><div className="signal-score" key={s.name}>
          <span>{s.name}</span>
          <div><i style={{'--strength':s.value/max} as CSSProperties}/></div>
          <b>{s.value}</b>
        </div>)}
        <div className="mail-decision" data-flag={flagged}>
          <h4><Tag/> LLM tagging agent</h4>
          <div className="agent-pending" aria-hidden="true"><i/><i/><i/> Evaluating cues</div>
          <div className="agent-output">
            <span>{intent}</span>
            <strong>{flagged?<Flag weight="fill"/>:<CheckCircle/>}{flagged?'Flag for review':'No flag'}</strong>
          </div>
        </div>
      </section>
    </div>
    <ol className="mail-progress" key={'track'+step} aria-label="Analysis stages">
      {['Receive','Find cues','Score intent','Tag & route'].map((name,i)=><li key={name}
        style={{animationDelay:[0,.9,2.9,4.65][i]+'s',animationDuration:[.9,2,1.75,2.55][i]+'s'}}>
        {name}
      </li>)}
    </ol>
  </div>;
}
