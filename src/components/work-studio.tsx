'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, ArrowsOutSimple } from '@phosphor-icons/react';
import { drawStudy, type Role } from '@/lib/work-art';

const scripts:Record<Role,[string,string][]> = {
  microsoft:[
    ['Read','The agent splits an incoming message into tokens.'],
    ['Tag','The agent infers intent from the message. Its tags informed 40,000 synthetic examples.'],
    ['Review','Recall rose from 69% to 81% on held-out real emails.'],
  ],
  remmie:[
    ['Compare','I benchmarked YOLO, ResNet and MobileNet.'],
    ['Quantize','The model weights are converted to 8-bit values.'],
    ['Measure','Inference took 60% less time on the device.'],
  ],
  'bmc-helix':[
    ['Read','The agent reads field names and types from metadata.'],
    ['Map','Embeddings help match different names for the same field.'],
    ['Validate','Pydantic checks the generated schema.'],
  ],
  bmc:[
    ['Embed','A text query becomes a vector.'],
    ['Search','FAISS finds passages close to the query vector.'],
    ['Retrieve','The selected passage provides context for the answer.'],
  ],
  'rbc-data-scientist':[
    ['Compare','The shaded band shows the expected range for sample records.'],
    ['Detect','One record departs from the surrounding pattern.'],
    ['Flag','The model flags the unusual record for review.'],
  ],
  'rbc-data-engineer':[
    ['Extract','Spark reads credit data from source systems.'],
    ['Transform','Scala jobs clean and combine the records.'],
    ['Load','The pipeline delivers data for credit reporting.'],
  ],
};

type FilmProps = {slug:Role;label:string;active:boolean;onOpen:()=>void};

export function WorkFilm({slug,label,active,onOpen}:FilmProps){
  const ref=useRef<HTMLDivElement>(null);
  const [near,setNear]=useState(false);
  const [paused,setPaused]=useState(false);
  const [hidden,setHidden]=useState(false);

  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const preference=()=>setPaused(reduced.matches);
    const visibility=()=>setHidden(document.hidden);
    preference();
    visibility();
    const observer=new IntersectionObserver(([entry])=>setNear(entry.isIntersecting),{rootMargin:'320px 0px'});
    observer.observe(ref.current!);
    reduced.addEventListener('change',preference);
    document.addEventListener('visibilitychange',visibility);
    return ()=>{
      observer.disconnect();
      reduced.removeEventListener('change',preference);
      document.removeEventListener('visibilitychange',visibility);
    };
  },[]);

  const animate=near&&!active&&!hidden&&!paused;
  const base='/images/studies/'+slug;
  return <div className="film-frame study-film" ref={ref}>
    <button type="button" className="study-preview" onClick={onOpen} aria-haspopup="dialog"
      aria-label={'View work at '+label}>
      <span className="study-display" data-study={slug}>
        <img src={base+'.jpg'} width={432} height={288} loading="lazy" alt=""/>
        {animate&&<img src={base+'.gif'} width={432} height={288} alt=""/>}
      </span>
      <span><ArrowsOutSimple size={15} aria-hidden="true"/></span>
    </button>
    <button type="button" className="film-toggle" aria-label={(paused?'Play ':'Pause ')+label+' preview'}
      onClick={()=>setPaused(!paused)}>
      {paused?<Play size={13} weight="fill"/>:<Pause size={13} weight="fill"/>}
    </button>
  </div>;
}

export function WorkStudio({slug}:{slug:Role}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const range=useRef<HTMLInputElement>(null);
  const clock=useRef(.1);
  const [playing,play]=useState(false);
  const [chapter,setChapter]=useState(0);
  const request=useRef<()=>void>(()=>{});
  const running=useRef(false);
  const script=scripts[slug];

  useEffect(()=>{
    const el=canvas.current!;
    const ctx=el.getContext('2d');
    if(!ctx)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const preference=()=>play(!reduced.matches);
    preference();
    reduced.addEventListener('change',preference);
    let id=0,last=0,dragging=false,visible=true;
    function start(){
      if(!document.hidden&&visible&&!id)id=requestAnimationFrame(frame);
    }
    request.current=start;
    function frame(now:number){
      id=0;
      if(!ctx||!visible||document.hidden)return;
      const moving=running.current&&!dragging;
      if(moving&&last&&now-last<1000/45){start();return;}
      if(moving)clock.current=(clock.current+Math.min(80,now-last)/8000)%1;
      last=now;
      const t=clock.current;
      drawStudy(ctx,slug,t);
      const slider=range.current!;
      slider.value=String(Math.round(t*1000));
      slider.style.setProperty('--position',t*100+'%');
      setChapter(Math.min(2,Math.floor(t*3)));
      if(moving)start();
    }
    function seek(e:PointerEvent){
      if(!dragging||!el.hasPointerCapture(e.pointerId))return;
      const box=el.getBoundingClientRect();
      clock.current=Math.max(0,Math.min(.9999,(e.clientX-box.left)/box.width));
      start();
    }
    function down(e:PointerEvent){
      if(!e.isPrimary||e.button!==0)return;
      dragging=true;
      el.setPointerCapture(e.pointerId);
      seek(e);
    }
    function release(){dragging=false;start();}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
    observer.observe(el);
    el.addEventListener('pointerdown',down);
    el.addEventListener('pointermove',seek);
    el.addEventListener('lostpointercapture',release);
    document.addEventListener('visibilitychange',start);
    start();
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(id);
      reduced.removeEventListener('change',preference);
      el.removeEventListener('pointerdown',down);
      el.removeEventListener('pointermove',seek);
      el.removeEventListener('lostpointercapture',release);
      document.removeEventListener('visibilitychange',start);
    };
  },[slug]);
  useEffect(()=>{running.current=playing;request.current()},[playing]);
  function seek(position:number){
    clock.current=Math.min(.9999,position);
    request.current();
  }
  return <div className="work-studio">
    <div className="study-display" data-study={slug}>
      <canvas ref={canvas} width={1440} height={960} aria-label="Illustrative workflow. Drag to scrub or use the timeline below."/>
    </div>
    <div className="work-transport">
      <button aria-label={playing?'Pause animation':'Play animation'} onClick={()=>play(!playing)}>{playing?<Pause weight="fill"/>:<Play weight="fill"/>}</button>
      <input type="range" ref={range} min="0" max="1000" defaultValue="100" aria-label="Workflow timeline" onChange={e=>seek(Number(e.target.value)/1000)}/>
    </div>
    <div className="work-steps">{script.map(([title],i)=><button key={title} aria-pressed={chapter===i}
      onClick={()=>seek([.12,.42,.71][i])}><span>0{i+1}</span>{title}</button>)}</div>
    <p>{script[chapter][1]}</p>
    <small>Sample workflow · Drag to scrub</small>
  </div>;
}
