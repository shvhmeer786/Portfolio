'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, ArrowsOutCardinal } from '@phosphor-icons/react';
import type { Role, createStudio } from '@/lib/work-art';

const scripts:Record<Role,[string,string][]> = {
  microsoft:[
    ['Read','An incoming message enters the intent classifier.'],
    ['Tag','Message tags guided the creation of 40,000 synthetic examples.'],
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
    ['Compare','Each pin represents a sample credit record.'],
    ['Detect','One record departs from the surrounding pattern.'],
    ['Flag','The model flags the unusual record for review.'],
  ],
  'rbc-data-engineer':[
    ['Extract','Spark reads credit data from source systems.'],
    ['Transform','Scala jobs clean and combine the records.'],
    ['Load','The pipeline delivers data for credit reporting.'],
  ],
};

export function WorkStudio({slug}:{slug:Role}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const range=useRef<HTMLInputElement>(null);
  const clock=useRef(.1);
  const [playing,play]=useState<boolean|null>(null);
  const [chapter,setChapter]=useState(0);
  const [failed,fail]=useState(false);
  const [ready,setReady]=useState(false);
  const run=useRef(false);
  const request=useRef<()=>void>(()=>{});
  const script=scripts[slug];

  useEffect(()=>{
    const el=canvas.current!;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const preference=()=>play(!reduce.matches);
    preference();
    reduce.addEventListener('change',preference);
    let studio:ReturnType<typeof createStudio>|undefined;
    let visible=false,disposed=false,id=0,last=0,rendered=false;
    let x=0,y=0,vx=0,vy=0,tx=0,ty=0;
    let drag:{x:number;y:number;id:number}|undefined;
    function start(){
      if(!disposed && studio && visible && !document.hidden && !id) id=requestAnimationFrame(frame);
    }
    request.current=start;
    function frame(now:number){
      id=0;
      if(!studio||!visible||document.hidden)return;
      if(now-last<1000/48 && run.current && !drag){start();return;}
      const dt=Math.min(.05,(now-last)/1000);
      last=now;
      if(run.current)clock.current=(clock.current+dt/12)%1;
      if(reduce.matches){x=tx;y=ty;vx=vy=0;}
      else{
        vx+=((tx-x)*155-vx*19)*dt;vy+=((ty-y)*155-vy*19)*dt;
        x+=vx*dt;y+=vy*dt;
      }
      studio.render(clock.current,x,y);
      if(!rendered){ rendered=true;setReady(true); }
      const slider=range.current!;
      slider.value=String(Math.round(clock.current*1000));
      slider.style.setProperty('--position',clock.current*100+'%');
      setChapter(Math.min(2,Math.floor(clock.current*3)));
      if(run.current||Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(vx)+Math.abs(vy)>.002)start();
    }
    function down(e:PointerEvent){
      if(!e.isPrimary || e.button!==0)return;
      el.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    }
    function move(e:PointerEvent){
      if(!drag || e.pointerId!==drag.id)return;
      tx=Math.max(-1,Math.min(1,(drag.x-e.clientX)*3/el.clientWidth));
      ty=Math.max(-1,Math.min(1,(e.clientY-drag.y)*3/el.clientHeight));
      start();
    }
    function rotate(e:KeyboardEvent){
      if(e.key==='Home')tx=ty=0;
      else if(e.key==='ArrowLeft')tx=Math.min(1,tx+.25);
      else if(e.key==='ArrowRight')tx=Math.max(-1,tx-.25);
      else if(e.key==='ArrowUp')ty=Math.min(1,ty+.25);
      else if(e.key==='ArrowDown')ty=Math.max(-1,ty-.25);
      else return;
      e.preventDefault();
      e.stopPropagation();
      start();
    }
    function release(){drag=undefined;tx=ty=0;start();}
    function resize(){studio?.resize();start();}
    function lost(){disposed=true;cancelAnimationFrame(id);fail(true);}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();});
    const size=new ResizeObserver(resize);
    size.observe(el);observer.observe(el);
    document.addEventListener('visibilitychange',start);
    el.addEventListener('keydown',rotate);
    el.addEventListener('blur',release);
    el.addEventListener('pointerdown',down);
    el.addEventListener('pointermove',move);
    el.addEventListener('lostpointercapture',release);
    el.addEventListener('webglcontextlost',lost);
    import('@/lib/work-art').then(({createStudio})=>{
      if(disposed)return;
      studio=createStudio(el,slug);
      resize();
    }).catch(()=>{if(!disposed)fail(true);});
    return ()=>{
      disposed=true;
      cancelAnimationFrame(id);
      size.disconnect();observer.disconnect();
      reduce.removeEventListener('change',preference);
      el.removeEventListener('keydown',rotate);
      el.removeEventListener('blur',release);
      el.removeEventListener('pointerdown',down);
      el.removeEventListener('pointermove',move);
      el.removeEventListener('lostpointercapture',release);
      el.removeEventListener('webglcontextlost',lost);
      document.removeEventListener('visibilitychange',start);
      studio?.dispose();
    };
  },[slug]);
  useEffect(()=>{run.current=!!playing; request.current();},[playing]);
  function seek(position:number){
    play(false);run.current=false;clock.current=position;
    setChapter(Math.min(2,Math.floor(position*3)));request.current();
  }
  return <div className="work-studio">
    <div className="work-table" data-ready={ready&&!failed}>
      {(!ready||failed)&&<img alt="Illustrative workflow model" src={'/images/studies/'+slug+'.jpg'}/>}
      <canvas ref={canvas} width={900} height={600} tabIndex={ready&&!failed?0:-1} aria-hidden={!ready||failed}
        aria-label="Illustrative 3D model. Drag or use arrow keys to rotate. Press Home to reset."/>
      {ready&&!failed&&<span><ArrowsOutCardinal/> Drag to rotate</span>}
    </div>
    {!failed&&<div className="work-transport">
      <button aria-label={playing?'Pause animation':'Play animation'} onClick={()=>play(!playing)}>{playing?<Pause weight="fill"/>:<Play weight="fill"/>}</button>
      <input type="range" ref={range} min="0" max="1000" defaultValue="100" aria-label="Workflow timeline" onChange={e=>seek(Number(e.target.value)/1000)}/>
    </div>}
    <div className="work-steps">{script.map(([title],i)=><button key={title} aria-pressed={chapter===i}
      onClick={()=>seek([.195,.51,.763][i])}><span>0{i+1}</span>{title}</button>)}</div>
    <p>{script[chapter][1]}</p>
  </div>;
}
