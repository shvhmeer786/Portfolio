'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowClockwise, ArrowUp, CaretLeft, Check, CalendarPlus, NavigationArrow, Pause, Play, Plus, SidebarSimple, DiceFour, DiceFive, MapPin, ForkKnife, ListChecks } from '@phosphor-icons/react';
import { mealScore, rankMeal, tiers } from '@/lib/meal-demo';

const spring = { type: 'spring', stiffness: 320, damping: 25 } as const;

// One state machine drives the walkthrough and the hands-on version. The first
// interaction cancels the timer so the visitor can take over at any step.
function useWalkthrough(advance: () => void, delay: number) {
  const reduced = useReducedMotion();
  const [playing, play] = useState<boolean | null>(null);
  const running = playing ?? !reduced;
  useEffect(() => {
    if (!running) return;
    let id: number;
    const schedule = () => {
      clearTimeout(id);
      if (!document.hidden) id = window.setTimeout(advance, delay);
    };
    schedule();
    document.addEventListener('visibilitychange',schedule);
    return () => { clearTimeout(id); document.removeEventListener('visibilitychange',schedule); };
  }, [advance, delay, running]);
  return {running, play};
}

function Phone({children, product, running, play, reset, chapter, chapters, jump}: {
  chapter:number; chapters:string[]; jump:(i:number)=>void;
  children: ReactNode; product: string; running: boolean; play: (v:boolean)=>void; reset: ()=>void;
}) {
  return <div className="demo-device">
    <div className="demo-phone" data-product={product} onPointerDownCapture={()=>play(false)}
      onFocusCapture={()=>play(false)} onKeyDownCapture={()=>play(false)} onClickCapture={()=>play(false)}>
      <div className="demo-status" aria-hidden="true">9:41<i/><svg viewBox="0 0 44 12" fill="currentColor">
        <path d="M0 10V7h2v3zm4 0V5h2v5zm4 0V3h2v7zm4 0V1h2v9zM16 4q6-6 12 0l-6 7z"/><rect x="30" y="2" width="13" height="8" rx="2"/></svg></div>
      {children}
    </div>
    <div className="demo-controls">
      <button aria-label={running?'Pause walkthrough':'Play walkthrough'} onClick={()=>play(!running)}>{running?<Pause weight="fill"/>:<Play weight="fill"/>}</button>
      <div className="demo-chapters">{chapters.map((name,i)=>
        <button key={name} title={name} aria-label={'Show '+name} aria-current={i===chapter?'step':undefined}
          onClick={()=>{play(false);jump(i);}}><span/></button>)}</div>
      <button aria-label="Restart walkthrough" onClick={()=>{play(true);reset();}}><ArrowClockwise/></button>
    </div>
  </div>;
}

function Stage({children, name}: {children:ReactNode; name:string}) {
  return <motion.div className={'demo-screen '+name} initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={spring}>{children}</motion.div>;
}

const meals = [
  {file:'bowl',place:'Noodle Theory',food:'🍜 Japanese'},
  {file:'slice',place:'Uptown Slice',food:'🍕 Italian'},
  {file:'cup',place:'Bubble Lab',food:'🧋 Taiwanese'},
];
const previous = [
  {file:'sushi',place:'Sakura Sushi Bar',when:'Last week'},
  {file:'taco',place:'Taco Libre',when:'2 weeks ago'},
  {file:'dumplings',place:'The Dumpling Spot',when:'Last month'},
];
const reactions = [
  ['😍','Would go back this week','#1e7a4c'],
  ['😋','Solid. Would go again','#5e9e3a'],
  ['😐','Fine, nothing special','#d4921c'],
  ['😖','Wouldn’t go back','#c2502f'],
];
function Food({file}: {file:string}) {
  return <img src={'/images/demos/'+file+'.webp'} alt="" draggable={false}/>;
}

function BigBack() {
  const [dish, choose] = useState(0);
  const meal = meals[dish];
  const [step, go] = useState(0);
  const [rating, rate] = useState(0);
  const [tags, tag] = useState([meal.food,'🍽️ Sit-down']);
  const [answers, answer] = useState<boolean[]>([]);
  const [pick, select] = useState<number|null>(null);
  const position = rankMeal(answers);
  const places = ['🍽️ Sit-down','🌙 Late night','🥡 Takeout','☕ Café'];
  const kind = tags.find(t=>places.includes(t));
  function reset(next=dish) {
    choose(next); go(0); rate(0); select(null); answer([]); tag([meals[next].food,places[0]]);
  }
  function back() {
    select(null);
    if(step===2 && answers.length) answer(answers.slice(0,-1));
    else go(step-1);
  }
  // Match the iOS selection beat before the next card arrives.
  useEffect(()=>{
    if(pick===null) return;
    const timer = setTimeout(()=>{
      if(step===0) { rate(pick); go(1); }
      else {
        answer([...answers,pick===0]);
        if(answers.length===1) go(3);
      }
      select(null);
    },step===0?380:220);
    return ()=>clearTimeout(timer);
  },[pick,step,answers]);
  const controls = useWalkthrough(()=>{
    if(step===3) reset((dish+1)%meals.length);
    else if(step===1) { if(kind) go(2); else controls.play(false); }
    else if(pick===null) select(step===0 ? [0,1,0][dish] : Number(dish===1 && answers.length===1));
  },step===3?3700:3100);
  const [emoji, ,color] = reactions[rating];
  const opponent = previous[position];
  return <Phone product="bigback" {...controls} reset={()=>reset(0)}
    chapter={step} chapters={['rating','tags','comparisons','score']} jump={i=>{
      select(null);
      if(i<3) answer([]);
      else if(!answers.length) answer([true,true]);
      if(!kind && i>1) tag([...tags,places[0]]);
      go(i);
    }}>
    <div className="bb-tools">
      {step>0 && step<3 && <button aria-label="Back" onClick={back}><CaretLeft weight="bold"/></button>}
      {step!==3 && <><progress max={1} value={[.13,.32,.5+answers.length*.15][step]}/>
        <button onClick={e=>e.currentTarget.closest('dialog')?.close()}>Close</button></>}
    </div>
    {step===0 ? <Stage name="bb-rate" key={meal.file}>
      <motion.div className="bb-photo" drag="x" dragConstraints={{left:0,right:0}} dragSnapToOrigin
        onDragEnd={(_,p)=>{if(Math.abs(p.offset.x)>30)reset((dish+(p.offset.x>0?2:1))%3);}}>
        <Food file={meal.file}/>{pick!==null && <motion.b initial={{scale:.2}} animate={{scale:1}}>{reactions[pick][0]}</motion.b>}
      </motion.div>
      <h3>How was {meal.place}?</h3>
      <p>Go with your gut. You’ll fine-tune it next.</p>
      <button className="bb-change" onClick={()=>reset((dish+1)%3)}>⇄ Wrong place? Change it</button>
      {tiers.map((tier,i)=>{
        const [face,blurb,tint]=reactions[i];
        return <motion.button key={tier.name} className="bb-tier" disabled={pick!==null}
          style={{borderColor:tint+'48',background:pick===i?tint:undefined,color:pick===i?'white':undefined}}
          initial={{y:15,opacity:0}} animate={{y:0,opacity:pick===null || pick===i?1:.4}} transition={{...spring,delay:i*.033}}
          whileTap={{scale:.96}} onClick={()=>select(i)}>
          <span style={{background:pick===i?'#fff3':tint+'24'}}>{face}</span>
          <strong>{tier.name}<small>{blurb}</small></strong>
          {pick===i?<Check/>:<b style={{color:tint}}>{tier.low/10}–{Math.ceil(tier.high/10)}</b>}
        </motion.button>;
      })}
    </Stage> : step===1 ? <Stage name="bb-tags" key="tags">
      <h3>Does this look right?</h3><p>{meal.place}</p>
      {[[meal.food,'🍲 Asian','🍔 American'],places,['🌱 Veg-friendly','🪑 Patio','💸 Affordable']].map((group,i)=>
        <div key={i}><h4>{['Food','Place','Worth knowing'][i]}</h4>
          {group.map(label=><button key={label} aria-pressed={tags.includes(label)} onClick={()=>tag(tags.includes(label)?tags.filter(v=>v!==label):[...tags.filter(v=>i!==1||!places.includes(v)),label])}>{label}</button>)}
        </div>)}
      <button className="bb-primary" disabled={!kind} onClick={()=>go(2)}>{!kind?'Pick a kind of place':tags.length===2&&tags.includes(meal.food)&&kind===places[0]?'Looks right':'Continue'}</button>
    </Stage> : step===2 ? <Stage name="bb-compare" key={answers.length+'compare'}>
      <h3>Which was better?</h3>
      <div className="bb-stack">
        {[meal,opponent].map((item,i)=><motion.button key={item.file} disabled={pick!==null} transition={spring}
          whileTap={{scale:.97}} animate={{opacity:pick===null||pick===i?1:.35,scale:pick===null?1:pick===i?1.02:.95}}
          onClick={()=>select(i)}>
          <Food file={item.file}/><strong>{item.place}</strong><small>{i?opponent.when:'This meal'} · {kind?.split(' ').slice(1).join(' ')}</small>
        </motion.button>)}
        {pick===null&&<span>or</span>}
      </div>
      <button disabled={pick!==null} onClick={()=>go(3)}>Too close to call</button>
    </Stage> : <Stage name="bb-finish" key="score">
      <small>Saved · Demo</small>
      <h3>#{position+1} of 4 · {tiers[rating].name}</h3>
      <motion.div initial={{rotate:-12,scale:.65}} animate={{rotate:-3,scale:1}} transition={spring}>
        <Food file={meal.file}/><strong>{meal.place}</strong><small>{kind} · {emoji}</small>
        <b style={{color}}>{mealScore(tiers[rating],position)}</b>
      </motion.div>
      <button className="bb-primary" onClick={()=>reset((dish+1)%3)}>Done</button>
    </Stage>}
  </Phone>;
}

const tabs = ['Chat','Details','Studio','Agent'];
const events = [
  {name:'Game Night for 12',prompt:'game night for 12',place:'Waterloo',date:'Friday, 7 pm',plan:['Arrivals & teams','First round','Prizes & scoring'],food:'Pizza, snacks and sparkling water for twelve.',venue:'A private games room with three tables.'},
  {name:'Founders Dinner',prompt:'a founders dinner for 30 in Seattle',place:'Seattle',date:'Thursday, 7 pm',plan:['Arrivals & introductions','Dinner & conversation','One last toast'],food:'A family-style dinner with a vegetarian option.',venue:'An intimate dining room with one long table.'},
];
const colors = ['#fff','#9747ff','#388aff','#18d590','#ffb814','#ff5096','#6883ad'];
const actions = ['Find a venue','Plan the food','Plan the run of show'];
const voices = ['Balanced','Friendly','Direct','Playful','Professional'];
function Orena() {
  const [eventIndex, choose] = useState(0);
  const event = events[eventIndex];
  const [tab, setTab] = useState(-1);
  const [task, setTask] = useState(2);
  const [file, expand] = useState<number|null>(null);
  const [format, setFormat] = useState('In person');
  const [color, paint] = useState(0);
  const [voice, chooseVoice] = useState(0);
  const [look, setLook] = useState(true);
  const [date, setDate] = useState(event.date);
  const [place, setPlace] = useState(event.place);
  function reset(i=eventIndex) {
    choose(i); setTab(-1); setTask(2); expand(null); setFormat('In person');
    setDate(events[i].date); setPlace(events[i].place);
  }
  const controls = useWalkthrough(()=>{
    if(tab===3 || tab===4) reset((eventIndex+1)%events.length);
    else if(tab===5) setTab(0);
    else {expand(tab===1?2:null);setTab(tab+1);}
  },tab===-1?2400:3900);
  const rowan = <span className="rowan" style={{backgroundColor:colors[color]}}/>;
  const reply = ['Here’s a first plan to shape together.','I love this idea! Let’s bring everyone together.','Here’s the plan.','Let’s make it a night to remember!','I’ve prepared the following proposal.'][voice];
  function draft(i:number) {
    return i===2 ? <div className="or-plan">{event.plan.map((item,n)=><p key={item}><time>{['7:00','7:30','9:00'][n]}</time>{item}</p>)}</div> : <p>{i===0?event.venue:event.food}</p>;
  }
  function run(i:number) {setTask(i);setTab(0);}
  const fileIcons = [MapPin,ForkKnife,ListChecks];
  return <Phone product="orena" {...controls} reset={()=>{reset(0);paint(0);chooseVoice(0);setLook(true);}}
    chapter={tab===4?2:tab===5?0:tab+1} chapters={['planning',...tabs]} jump={i=>{setTab(i-1);expand(null);}}>
    <div className="or-bar">
      <button aria-label="Choose event" onClick={()=>setTab(tab===5?0:5)}><CaretLeft weight="bold"/></button>
      <button aria-label="Event details" onClick={()=>setTab(1)}><SidebarSimple/></button>
      {tab>=0&&<><strong>{event.name}</strong>
        <button className="or-publish" aria-label="Preview event privately" onClick={()=>setTab(tab===4?1:4)}>{tab===4?'Edit':'Preview'}</button></>}
    </div>
    {tab===-1 ? <Stage name="or-loading" key="load">
      <motion.button className="or-agent" aria-label="Open Rowan chat" onClick={()=>setTab(0)}
        animate={{y:[0,-6,0]}} transition={{duration:2.3,repeat:Infinity}}>{rowan}</motion.button>
      <p>Rowan is on it</p><h3>Planning your event</h3>
      <button className="or-card" onClick={()=>setTab(0)}><Check/> 5 steps done<br/><Check/> {event.plan[2]}</button>
      <p>Everything starts as a private draft for your review in Chat and Studio.</p>
      <button className="or-pill" onClick={()=>setTab(0)}>Open Chat</button>
    </Stage> : tab===5 ? <Stage name="or-list" key="events"><h3>Your events</h3>
      {events.map((item,i)=><button className="or-card" key={item.name} onClick={()=>reset(i)}>{item.name}<small>{item.place} · {item.date}</small></button>)}
    </Stage> : <>
      {tab!==4 && <nav aria-label="Orena workspace">{tabs.map((name,i)=><button aria-pressed={tab===i} key={name} onClick={()=>setTab(i)}>{name}</button>)}</nav>}
      {tab===0 ? <Stage name="or-chat" key="chat">
        <button className="or-contact" onClick={()=>setTab(3)}>{rowan}<strong>Rowan<small>Your event assistant</small></strong><span>Agent ···</span></button>
        <p className="or-message">{task===2?event.prompt:actions[task]}</p>
        <motion.div className="or-response" key={task} initial={{y:10,opacity:0}} animate={{y:0,opacity:1}} transition={spring}>
          {rowan}<div>{reply}{draft(task)}</div>
        </motion.div>
        <div className="or-chips">{actions.map((a,i)=><button key={a} aria-pressed={task===i} onClick={()=>run(i)}>{a}</button>)}</div>
        <button className="or-compose" onClick={()=>{expand(task);setTab(2);}}><Plus/>Review in Studio<ArrowUp/></button>
      </Stage> : tab===1||tab===4 ? <Stage name="or-details" key={tab}>
        <div className="or-cover">{eventIndex===1 ? <img src="/images/demos/founders-gathering.webp" alt="Founders gathering"/> :
          <motion.div initial={{scale:.8,rotate:-8}} animate={{scale:1,rotate:0}} transition={spring}><DiceFive weight="fill"/><DiceFour weight="fill"/></motion.div>}</div>
        <h3>{event.name}</h3>
        <label><CalendarPlus/><input aria-label="Event date" maxLength={32} readOnly={tab===4} value={date} onChange={e=>setDate(e.target.value)}/></label>
        <p>Hosted by　 Ⓖ　Guest</p>
        {tab===1?<div className="or-segment">{['In person','Online','Hybrid'].map(f=><button key={f} aria-pressed={format===f} onClick={()=>setFormat(f)}>{f}</button>)}</div>:<p>{format} · Private draft</p>}
        {format!=='Online'&&<label><NavigationArrow/><input aria-label="Location" maxLength={32} readOnly={tab===4} value={place} onChange={e=>setPlace(e.target.value)}/></label>}
        {tab===4?draft(2):<button className="or-pill" onClick={()=>setTab(2)}>Open Studio</button>}
      </Stage> : tab===2 ? <Stage name="or-list" key="studio">
        <h3>Studio</h3><p>Files · Private drafts</p>
        {['Venue research','Food & drinks','Run of show'].map((name,i)=>{
          const Icon=fileIcons[i];
          return <div key={name}>
          <button className="or-card" aria-expanded={file===i} onClick={()=>expand(file===i?null:i)}><Icon size={20}/>{name}<b>{file===i?'−':'+'}</b></button>
          {file===i&&draft(i)}</div>;})}
        <button className="or-pill" onClick={()=>run(file??task)}>Back to Chat</button>
      </Stage> : <Stage name="or-settings" key="agent">
        <div className="or-contact">{rowan}<strong>Rowan<small>Your agent · every event</small></strong></div>
        <p className="or-card">{reply} {event.venue}</p>
        <div className="or-segment">{['Look','Voice'].map((v,i)=><button key={v} aria-pressed={look===(i===0)} onClick={()=>setLook(i===0)}>{v}</button>)}</div>
        {look?<><p>Color</p><div className="or-colors">{colors.map((c,i)=><button key={c} aria-label={['Pearl','Purple','Blue','Green','Gold','Pink','Slate'][i]} aria-pressed={color===i} style={{background:c}} onClick={()=>paint(i)}/>)}</div></>:<>
          <p>Style</p><div className="or-chips">{voices.map((v,i)=><button key={v} aria-pressed={voice===i} onClick={()=>chooseVoice(i)}>{v}</button>)}</div></>}
        <button className="or-pill" onClick={()=>setTab(0)}>Back to Chat</button>
      </Stage>}
    </>}
  </Phone>;
}

export default function ProductDemo({product}: {product:'orena'|'bigback'}) {
  return <MotionConfig reducedMotion="user">{product==='orena'?<Orena/>:<BigBack/>}</MotionConfig>;
}
