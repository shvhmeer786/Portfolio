'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowClockwise, Check, Minus, Plus } from '@phosphor-icons/react';
import { mealScore, rankMeal, tiers } from '@/lib/meal-demo';
import artwork from '@/content/entrance-art.json';

const spring = { type: 'spring', stiffness: 350, damping: 23 } as const;
const meals = [
  { file: 'bowl', dish: 'Ramen', place: 'Noodle Theory', detail: 'Spicy miso · 4 min walk' },
  { file: 'slice', dish: 'Pizza', place: 'Uptown Slice', detail: 'Pepperoni · 6 min walk' },
  { file: 'cup', dish: 'Boba', place: 'Bubble Lab', detail: 'Milk tea · 2 min walk' },
];
const previous = [
  { file: 'sushi', place: 'Sakura Sushi Bar' },
  { file: 'taco', place: 'Taco Libre' },
  { file: 'dumplings', place: 'The Dumpling Spot' },
];

function Stage({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, []);
  return <motion.div className="demo-screen" ref={panel} tabIndex={-1}
    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
    {children}
  </motion.div>;
}

function Food({file}: {file: string}) {
  return <img src={'/images/demos/' + file + '.webp'} draggable={false} alt="" />;
}

function BigBack() {
  const [dish, choose] = useState(0);
  const [rating, rate] = useState<number | null>(null);
  const [answers, answer] = useState<boolean[]>([]);
  const meal = meals[dish];
  const position = rankMeal(answers);
  const list = [...previous];
  list.splice(position, 0, meal);
  function reset() { answer([]); rate(null); }
  function move(by: number) { choose(i => (i + by + meals.length) % meals.length); }
  return <>
    <div className="demo-brand"><img src="/logos/bigback.svg" alt="" />BigBack
      {rating !== null && <button aria-label="Back one step" onClick={() => answers.length ? answer(answers.slice(0,-1)) : reset()}><ArrowLeft/></button>}
    </div>
    {rating === null ? <Stage key="tier">
      <div className="demo-segments">{meals.map((item,i)=><button key={item.file} aria-pressed={i===dish} onClick={()=>choose(i)}>{item.dish}</button>)}</div>
      <motion.div className="demo-dish" key={dish} drag="x" dragSnapToOrigin dragElastic={.55}
        dragConstraints={{left:0,right:0}} onDragEnd={(_,p)=>{if(Math.abs(p.offset.x)>35) move(p.offset.x>0?-1:1);}}
        initial={{rotate:-10,scale:.7}} animate={{rotate:0,scale:1}} whileHover={{rotate:5,scale:1.05}} transition={spring}>
        <Food file={meal.file} />
      </motion.div>
      <h3>How was {meal.place}?</h3><p>{meal.detail}</p>
      <div className="demo-tiers">{tiers.map((tier,i)=><motion.button key={tier.name} whileTap={{scale:.93}} onClick={()=>rate(i)}>
        <i/>{tier.name}<small>{tier.low/10}–{Math.ceil(tier.high/10)}</small>
      </motion.button>)}</div>
    </Stage> : answers.length < 2 ? <Stage key={answers.length}>
      <p>Comparison {answers.length+1} of 2</p><h3>Which was better?</h3>
      <div className="demo-match">
        {[meal,previous[position]].map((item,i)=><motion.button key={item.file} whileHover={{y:-5,rotate:i?3:-3}} whileTap={{scale:.94}} transition={spring}
          onClick={()=>answer([...answers,i===0])}><Food file={item.file}/>{item.place}</motion.button>)}
      </div>
      <p>Tap your favourite.</p>
    </Stage> : <Stage key="result">
      <p>Your {tiers[rating].name} list</p><h3>{meal.place} is #{position+1}</h3>
      <ol>{list.map((item,i)=><motion.li key={item.file} data-selected={i===position} initial={{x:45,opacity:0}} animate={{x:0,opacity:1}} transition={{...spring,delay:i*.055}}>
        {i+1}<Food file={item.file}/>{item.place}<span>{mealScore(tiers[rating],i)}</span>
      </motion.li>)}</ol>
      <button className="demo-primary" onClick={reset}>Rank another meal <ArrowClockwise/></button>
    </Stage>}
    <small>Sample places · Nothing is posted</small>
  </>;
}

const ideas = [
  { name: 'Founders dinner', city: 'Seattle', time: 'Thursday · 7 pm', guests: 12, agenda: 'Dinner & conversation', art: 1 },
  { name: 'Game night', city: 'Waterloo', time: 'Friday · 8 pm', guests: 8, agenda: 'Teams & first round', art: 2 },
  { name: 'Beach picnic', city: 'Toronto', time: 'Sunday · 1 pm', guests: 16, agenda: 'Picnic by the water', art: 3 },
];

function Orena() {
  const [event, change] = useState(ideas[0]);
  const [step, go] = useState(0);
  const [going, rsvp] = useState(false);
  const [cover, pick] = useState(0);
  const art = artwork[ideas[cover].art];
  function newEvent(i: number) { change(ideas[i]); pick(i); rsvp(false); }
  function swap(by: number) { pick(i => (i+by+ideas.length)%ideas.length); }
  return <>
    <div className="demo-brand"><img src="/logos/orena.svg" alt=""/>Orena
      {step > 0 && <button aria-label="Edit previous step" onClick={()=>go(step-1)}><ArrowLeft/></button>}
    </div>
    {step===0 ? <Stage key="choose">
      <motion.div className="demo-orb" animate={{y:[0,-7,0]}} transition={{duration:3,repeat:Infinity}} drag dragSnapToOrigin dragConstraints={{left:-45,right:45,top:-18,bottom:18}} whileTap={{scale:.88}} aria-hidden="true" />
      <h3>What are we planning?</h3>
      <p>Pick a gathering to get started.</p>
      <div className="demo-ideas">{ideas.map((idea,i)=><motion.button key={idea.name} whileTap={{scale:.95}}
        onClick={()=>{newEvent(i);go(1);}}>{idea.name}<ArrowRight/></motion.button>)}</div>
    </Stage> : step===1 ? <Stage key="plan">
      <p>Your event agent</p>
      <h3>Here’s a first plan.</h3>
      <p className="demo-agenda">{event.agenda} for {event.guests} in {event.city.trim() || 'your city'}. Adjust any detail below.</p>
      <label>Event name<input maxLength={32} value={event.name} onChange={e=>change({...event,name:e.target.value})}/></label>
      <label>City<input maxLength={24} value={event.city} onChange={e=>change({...event,city:e.target.value})}/></label>
      <label>When<input maxLength={30} value={event.time} onChange={e=>change({...event,time:e.target.value})}/></label>
      <div className="demo-counter"><button aria-label="Fewer guests" disabled={event.guests<=2} onClick={()=>change({...event,guests:event.guests-1})}><Minus/></button>
        {event.guests} guests<button aria-label="More guests" disabled={event.guests>=99} onClick={()=>change({...event,guests:event.guests+1})}><Plus/></button></div>
      <button className="demo-primary" disabled={![event.city,event.name,event.time].every(v=>v.trim())} onClick={()=>go(2)}>Preview invitation <ArrowRight/></button>
    </Stage> : <Stage key="invite">
      <motion.div key={cover} className="demo-ticket" drag="x" dragSnapToOrigin dragConstraints={{left:0,right:0}} dragElastic={.65}
        onDragEnd={(_,p)=>{if(Math.abs(p.offset.x)>32)swap(p.offset.x>0?-1:1);}}
        initial={{rotate:-6,scale:.92}} animate={{rotate:0,scale:1}} transition={spring}>
        <img src={art.src} alt={art.title} draggable={false}/>
        <div><small>You’re invited</small><h3>{event.name}</h3><p>{event.time} · {event.city}</p>
          <p>{event.agenda} · {event.guests} guests</p></div>
      </motion.div>
      <button className="demo-swap" onClick={()=>swap(1)}>Change cover <ArrowClockwise/></button>
      <button className="demo-primary" aria-pressed={going} onClick={()=>rsvp(!going)}>{going?<><Check/> Going · Undo</>:'RSVP as a guest'}</button>
      <button className="demo-swap" onClick={()=>go(0)}>Start over</button>
    </Stage>}
    <small>Interactive sample · No invites sent</small>
  </>;
}

export default function ProductDemo({product}: {product: 'orena'|'bigback'}) {
  return <MotionConfig reducedMotion="user"><div className="demo-phone" data-product={product}>
    {product==='orena'?<Orena/>:<BigBack/>}
  </div></MotionConfig>;
}
