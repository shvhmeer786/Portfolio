'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowRight, MagnifyingGlass, Pause, Play, DownloadSimple } from '@phosphor-icons/react';
import { motion, useReducedMotion, useMotionValue, useTransform } from 'motion/react';
import { Inbox } from './mail-study';
import { studies, type Study } from '@/content/work-studies';
import type { ExperienceEntry } from '@/content/portfolio';
import { messages, cycleMs, fields, retrieve, records, batch, sources } from '@/lib/work-examples';

type Role = Exclude<Study,'orena'|'bigback'>;
type SceneProps = { step:number; running:boolean; pick:(index:number)=>void };
const fmt = (n:number) => n.toLocaleString('en-US');
const pad = (n:number) => String(n).padStart(2,'0');

// A synthetic feature map. The same samples are rounded to signed 8-bit values
// in INT8 mode. Dragging changes the camera, not the underlying weights.
function Surface({quantized,running}:{quantized:boolean;running:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const camera=useRef({angle:-.56,time:0,tilt:.47});
  const reduced=useReducedMotion();

  useEffect(()=>{
    const el=ref.current!,ctx=el.getContext('2d')!;
    const view=camera.current;
    let target=view.angle, id=0, last=0, from=0, top=0, tilt=view.tilt;
    function draw(now:number) {
      if(running||Math.abs(view.angle-target)+Math.abs(view.tilt-tilt)>.001)id=requestAnimationFrame(draw);
      else id=0;
      if(!ctx)return;
      const dt=Math.min(.05,(now-last)/1000);
      if(running&&now-last<30)return;
      last=now;
      if(running)view.time+=dt;
      const blend=reduced?1:1-Math.exp(-12*dt);
      view.angle+=(target-view.angle)*blend;
      view.tilt+=(tilt-view.tilt)*blend;
      // One complete wave per baseline/INT8 comparison, including the exported loop.
      const time=view.time*Math.PI*1000/cycleMs.remmie;
      const a=view.angle+.2*Math.sin(time),c=Math.cos(a),s=Math.sin(a);
      ctx.clearRect(0,0,960,760);
      const n=86;
      for(let j=0;j<n;j++){
        const z=j/n*2-1;
        ctx.fillStyle=j%6===0?'#ffd19d':'#ff922c';
        ctx.beginPath();
        for(let i=0;i<n;i++){
          const x=i/n*2-1;
          const u=c*x-s*z,v=s*x+c*z;
          const w=Math.sin(4*x+time)*Math.cos(3*z+.48*Math.sin(time))*Math.exp(-.8*(x*x+z*z));
          const h=quantized?Math.round(w*127)/127:w;
          const scale=1/(1-.14*v);
          const px=480+u*328*scale,py=373+(v*328*view.tilt-h*212)*scale;
          const size=(2.7+1.7*h)*scale;
          ctx.rect(px,py,size,size);
        }
        ctx.fill();
      }
    }
    const wake=()=>{if(!id)id=requestAnimationFrame(draw)};
    function down(e:PointerEvent){el.setPointerCapture(e.pointerId);from=target-e.clientX*.012;top=tilt-e.clientY*.004}
    function move(e:PointerEvent){if(el.hasPointerCapture(e.pointerId)){target=from+e.clientX*.012;tilt=Math.max(.05,Math.min(.72,top+e.clientY*.004));wake()}}
    function key(e:KeyboardEvent){
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.stopPropagation();target+=e.key==='ArrowLeft'?-.3:.3;wake();
    }
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('keydown',key);
    wake();
    return ()=>{cancelAnimationFrame(id);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('keydown',key)};
  },[running,reduced,quantized]);
  return <canvas ref={ref} width="960" height="760" tabIndex={0} aria-label="Sample feature map. Drag or use left and right arrows to turn." />;
}

function Vision({step,pick,running}:SceneProps){
  return <div className="vision">
    <div><small>On-device inference</small>
      <h3 key={step}>{step===0?'100':'40'}<em>%</em></h3>
      <p>Relative inference time</p>
      <div className="latency"><i style={{width:step===0?'100%':'40%'}}/></div>
      <div className="precision">{['Baseline','INT8'].map((s,i)=><button key={s} aria-pressed={step===i} onClick={()=>pick(i)}>{s}</button>)}</div>
    </div>
    <Surface quantized={step===1} running={running}/>
  </div>;
}

function Schema({step,pick,running}:SceneProps){
  const [included,set]=useState(fields.map(()=>true));
  const reduced=useReducedMotion();
  return <div className="schema">
    <section><small>Incident metadata</small><h3>Choose fields</h3>
      {fields.map(([label,,,example],i)=><label key={label} data-highlight={running&&step===i}>
        <input type="checkbox" checked={included[i]} onChange={()=>{pick(i);set(included.map((v,j)=>j===i?!v:v))}}/>
        {label}<span>{example}</span>
      </label>)}
    </section>
    <section><small>incident.py</small>
      <code><span><i>class</i> Incident(BaseModel):</span>
        {fields.map(([,key,type],i)=>included[i]&&<motion.span key={key} layout={!reduced?'position':false} data-current={step===i}>
          <span className="field-name" key={String(running&&step===i)}>{'    '}{key}: <b>{type}</b></span>
        </motion.span>)}
        {!included.some(Boolean)&&<span>{'    '}pass</span>}
      </code>
      <div className="schema-count">{included.filter(Boolean).length} of 5 fields included</div>
    </section>
  </div>;
}

const questions=['How long are logs stored?','Who grants account access?','How do I restore a backup?','Why is the service slow?'];
function Search({step,pick,running}:SceneProps){
  const [custom,set]=useState<string|null>(null);
  useEffect(()=>{if(running)set(null)},[running]);
  const query=custom??questions[step];
  const hit=retrieve(query)[0];
  const offset=useMotionValue(0);
  const rotation=useTransform(offset,[-240,0,240],[-13,0,13]);
  const reduced=useReducedMotion();
  return <div className="retrieval">
    <div className="query">
      <small>Knowledge base</small>
      <label><MagnifyingGlass size={23}/><input type="search" aria-label="Search sample articles" value={query} placeholder="Search the archive"
        onFocus={e=>{pick(step);e.target.select()}} onChange={e=>{pick(step);set(e.target.value)}}/></label>
      {questions.map((q,i)=><button key={q} aria-pressed={query===q} onClick={()=>{set(null);pick(i)}}>{q}<ArrowRight/></button>)}
    </div>
    <div className="archive">
      <motion.div key={hit?.title??'none'} drag="x" dragConstraints={{left:0,right:0}}
        dragElastic={.7} dragMomentum={false} style={{x:offset,rotate:rotation}}
        onDragStart={()=>pick(step)}
        onDragEnd={(_e,{offset:delta,velocity})=>{
          if(Math.abs(delta.x)<45 && Math.abs(velocity.x)<450)return;
          offset.set(0);
          set(null);
          pick((step+(delta.x<0?1:-1)+questions.length)%questions.length);
        }}
        initial={reduced?false:{y:34,opacity:0,scale:.96}} animate={{y:0,opacity:1,scale:1}} transition={{type:'spring',stiffness:155,damping:20}}>
        <small>{hit?'Retrieved passage':'Search'}</small>
        <h3>{hit?.title??'No match'}</h3>
        <p>{hit?.body??'Try a keyword like “logs”, “access” or “backup”.'}</p>
        {hit&&<footer>Cosine similarity <b>{hit.score.toFixed(3)}</b></footer>}
      </motion.div>
    </div>
  </div>;
}

const trace=(key:'expected'|'value',offset=0)=>records.map((d,i)=>[i*10,310-2.45*(d[key]+offset)].join(','));
const band=[...trace('expected',12),...trace('expected',-12).reverse()].join(' ');
const line=trace('value').join(' ');
const stops=[15,24,44,58,78];
function Risk({step,pick,running}:SceneProps){
  const [selection,select]=useState<number|null>(null);
  useEffect(()=>{if(running)select(null)},[running]);
  const [index,setIndex]=useState(stops[step]);
  const previous=useRef(index);
  const reduced=useReducedMotion();
  useEffect(()=>{
    const end=selection??stops[step],start=previous.current;
    if(!running||reduced||start===end){
      previous.current=end;
      setIndex(end);
      return;
    }
    let id=0;
    const now=performance.now();
    function sweep(time:number){
      const t=Math.min(1,Math.max(0,(time-now)/1450));
      previous.current=Math.round(start+(end-start)*t*t*(3-2*t));
      setIndex(previous.current);
      if(t<1)id=requestAnimationFrame(sweep);
    }
    id=requestAnimationFrame(sweep);
    return ()=>cancelAnimationFrame(id);
  },[step,selection,running,reduced]);
  const i=index;
  const r=records[i], flagged=Math.abs(r.delta)>12;
  return <div className="risk">
    <div className="risk-heading"><div><small>IFRS 9 / Record {String(i+1).padStart(3,'0')}</small>
      <h3>{flagged?'Review required':'Within range'}</h3></div>
      <div>Observed <b>{r.value}</b>Expected <b>{r.expected-12}–{r.expected+12}</b></div>
    </div>
    <div className="risk-plot">
      <svg viewBox="0 0 890 240" preserveAspectRatio="none" aria-hidden="true">
        {[15,65,115,165,215].map(y=><path key={y} d={'M0 '+y+'H890'} stroke="#ffffff2e"/>)}
        <polygon points={band} fill="#78afe54d"/>
        <polyline points={line} stroke="#ebf6ff" strokeWidth="2.5" strokeLinejoin="round" fill="none"/>
        {records.map((rec,k)=>Math.abs(rec.delta)>12&&<circle key={k} cx={k*10} cy={310-rec.value*2.45} r="6" fill="#ffcf64"/>)}
      </svg>
      <div style={{left:i/89*100+'%'}}><i style={{top:(310-r.value*2.45)/2.4+'%'}}/></div>
      <input type="range" min={1} max={90} value={i+1} aria-label="Inspect credit record" onChange={e=>{pick(step);select(Number(e.target.value)-1)}}/>
    </div>
    <div className="flag-nav"><span>Expected range</span>{[24,58].map(k=>
      <button key={k} aria-pressed={i===k} onClick={()=>{pick(stops.indexOf(k));select(k)}}>Flag {k+1}<ArrowUpRight/></button>)}</div>
  </div>;
}

const phases=['Extract','Validate','Publish'];
function Ledger({step,pick}:SceneProps){
  const [enabled,set]=useState(sources.map(()=>true));
  const total=batch(enabled);
  return <div className="ledger">
    <div className="ledger-title"><small>Credit reporting / Daily batch</small><h3 key={total.written}>{fmt(total.written)} <em>records to publish</em></h3></div>
    <div className="ledger-grid">
      <section><small>Source portfolios</small>
        {sources.map((source,i)=><label key={source.code}><input type="checkbox" checked={enabled[i]}
          onChange={()=>{set(enabled.map((v,j)=>i===j?!v:v));pick(0)}}/>{source.name}<b>{fmt(source.rows)}</b></label>)}
      </section>
      <section><small>Pipeline stages</small>
        {phases.map((name,i)=><button key={name} onClick={()=>pick(i)} aria-pressed={i===step}>
          <i>{pad(i+1)}</i>{name}<span><b style={{width:total.rows?((i===0?total.rows:total.written)/total.rows*100)+'%':'0%'}}/></span>
        </button>)}
      </section>
    </div>
    <footer key={step+'-'+total.rows}>{[fmt(total.rows)+' records across '+enabled.filter(Boolean).length+' sources.',fmt(total.rejects)+' records set aside for review.',fmt(total.written)+' records in the reporting table.'][step]}</footer>
  </div>;
}

const cases={
  microsoft: [Inbox, messages.length, 'Simulated agent · Edit the email to see how phrase weights change its tag.'],
  remmie: [Vision, 2, 'Switch precision to compare latency. Drag to rotate the sample feature map.'],
  'bmc-helix': [Schema, fields.length, 'Choose which source fields become part of the Python model.'],
  bmc: [Search, questions.length, 'Search the sample articles by keyword or swipe the result to try another query.'],
  'rbc-data-scientist': [Risk, stops.length, 'Drag across the chart or select a flagged record.'],
  'rbc-data-engineer': [Ledger, phases.length, 'Change the source portfolios to recalculate the batch.'],
} as const;

export default function WorkStudio({slug,entry}:{slug:Role;entry:ExperienceEntry}){
  const [View,count,hint]=cases[slug];
  const [step,setStep]=useState(slug==='remmie'?1:slug==='rbc-data-scientist'?3:0);
  const reduced=useReducedMotion();
  const [play,setPlay]=useState<boolean|null>(null);
  const [visible,setVisible]=useState(true);
  const art=useRef<HTMLDivElement>(null);
  const running=(play??!reduced)&&visible;
  const elapsed=useRef<number|null>(0);
  function pick(next:number){
    // Manual inspection (including edits to the current step) restarts its timeline.
    elapsed.current=null;
    setStep(next);
    setPlay(false);
  }
  useEffect(()=>{
    let inView=true;
    const sync=()=>setVisible(inView&&!document.hidden);
    document.addEventListener('visibilitychange',sync);
    const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()});
    observer.observe(art.current!);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync)};
  },[]);
  // Preserve the time left in the current scene across pauses and hidden tabs.
  useEffect(()=>{
    if(!running)return;
    elapsed.current??=0;
    const started=performance.now();
    let done=false;
    const id=setTimeout(()=>{
      done=true;
      elapsed.current=0;
      setStep(i=>(i+1)%count);
    },cycleMs[slug]-elapsed.current);
    return ()=>{
      clearTimeout(id);
      if(!done&&elapsed.current!==null)elapsed.current+=performance.now()-started;
    };
  },[count,running,slug,step]);
  return <article className="case-file" data-role={slug}>
    <header>
      <h2 id="study-title">{studies[slug].title}</h2>
      <div><strong>{entry.title}</strong><br/>{entry.team}</div>
      <div>{entry.date}<br/>{entry.location}</div>
    </header>
    <div ref={art} className="case-media" data-running={running}>
      <View step={step} running={running} pick={pick}/>
    </div>
    <div className="case-caption">
      <button aria-label={running?'Pause animation':'Play animation'} onClick={()=>setPlay(!running)}>
        {running?<Pause size={14} weight="fill"/>:<Play size={14} weight="fill"/>}
      </button>
      <span>{hint}</span><small>Interactive example · Sample data</small>
      <a className="case-gif" download href={'/images/studies/'+slug+'.gif'} aria-label={'Download '+entry.organization+' '+entry.title+' GIF'}><DownloadSimple size={16}/> GIF</a>
    </div>
    <div className="case-story"><p>{studies[slug].story}</p>
      <a className="text-link" href={entry.href} target="_blank" rel="noopener noreferrer">Visit {entry.organization}<ArrowUpRight size={16}/></a>
    </div>
  </article>;
}
