import type { Study } from '../content/work-studies';

export type Role = Exclude<Study, 'orena'|'bigback'>;
type Scene = (g: Graphics, time: number) => void;
const {sin,cos,PI,exp}=Math;
const tau=PI*2;
const ease=(x:number)=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
const gate=(t:number,a:number,b:number)=>ease((t-a)/(b-a));
const pulse=(t:number,a:number,b:number,c:number,d:number)=>gate(t,a,b)-gate(t,c,d);
const ink='#141619', muted='#61656c', line='#d8dadd', paper='#fcfcfb';
const chalk='#f6f7f8', steel='#a6afb9', mint='#85e7c2';
const mono='ui-monospace, "SFMono-Regular", Menlo, monospace';
const sans='Geist, "Helvetica Neue", Arial, sans-serif';

// Both the motion studies and their short films use this 720 × 480 artboard.
// t is a normalized loop phase. Every frame can also be drawn out of order.
class Graphics {
  constructor(readonly c:CanvasRenderingContext2D, readonly small:boolean){}
  box(x:number,y:number,w:number,h:number,color:string|CanvasGradient,r=0){
    const c=this.c;
    c.fillStyle=color;
    if(!r){c.fillRect(x,y,w,h);return;}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  dot(x:number,y:number,r:number,color:string){
    const c=this.c;
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  label(s:string,x:number,y:number,size:number,color=ink,weight=400,align:CanvasTextAlign='left',family=sans){
    const c=this.c;
    c.font=weight+' '+size+'px '+family;
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
    return c.measureText(s).width;
  }
  code(s:string,x:number,y:number,color=muted,size=17,align:CanvasTextAlign='left'){
    this.label(s,x,y,size,color,500,align,mono);
  }
  stroke(color:string,width=1.5){
    this.c.strokeStyle=color;this.c.lineWidth=width;this.c.stroke();
  }
  line(x:number,y:number,u:number,v:number,color=line,width=1.5){
    const c=this.c;
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);this.stroke(color,width);
  }
  layer(alpha:number,dy:number,fn:()=>void){
    if(alpha<=0)return;
    this.c.save();this.c.globalAlpha*=alpha;this.c.translate(0,dy);fn();this.c.restore();
  }
  // The animated highlight follows the same cubic as the underlying connection.
  wire(x:number,y:number,u:number,v:number,t:number,base:string,accent:string,width=2){
    const c=this.c,m=(x+u)/2;
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(m,y,m,v,u,v);
    this.stroke(base,width);
    const p=t%1, q=1-p;
    const cx=x*q*q*q+3*m*p*q+u*p*p*p,cy=y+(v-y)*ease(p);
    const ramp=c.createLinearGradient(cx-74,0,cx+10,0);
    ramp.addColorStop(0,accent+'00');ramp.addColorStop(.88,accent);ramp.addColorStop(1,accent+'00');
    c.strokeStyle=ramp;c.lineWidth=width+1;c.stroke();
    this.dot(cx,cy,width+1,accent);
  }
}

// Example message and token activations. Only the held-out recall is a reported result.
const mail:Scene=(g,t)=>{
  const {small,c}=g;
  g.box(0,0,720,480,'#101112');
  g.code(['01   /   INCOMING MAIL','02   /   TOKEN ANALYSIS','03   /   INTENT REVIEW'][Math.floor(t*3)],32,36,steel,small?24:17);
  if(!small)g.code('NLP    /    INTENT',688,36,steel,17,'right');
  g.line(32,65,688,65,'#393a3b');
  const reveal=pulse(t,0,.075,.94,1);
  const tag=pulse(t,.18,.36,.89,.98);
  const result=pulse(t,.54,.68,.9,.99);
  g.layer(reveal,14*(1-reveal),()=>{
    g.label('Re: Payment details',32,111,small?45:35,chalk,500);
    g.label('Please update the bank account today.',32,166,small?33:27,'#e2e2e2');
    const w=c.measureText('Please ').width;
    const hit=c.measureText('update the bank account').width;
    c.save();c.beginPath();c.rect(31+w,139,hit*tag,54);c.clip();
    g.box(32+w,145,hit,43,chalk);
    g.label('Please update the bank account today.',32,166,small?33:27,ink);
    c.restore();
  });
  // Token spans converge on a vector, then fan out to candidate intents.
  const y=small?260:251;
  for(let i=0;i<7;i++){
    const dy=(i-3)*16;
    g.wire(32,y+dy,220,y+dy*.6,t*3+i*.123,'#3a3b3e','#f7f7f7',small?3:1.5);
  }
  for(let i=0;i<48;i++){
    const h=9+(18+55*tag)*(.55+.45*sin(i*1.77+t*tau*3))*(.8+.2*cos(i*2.1));
    g.box(230+i*4.5,y-h/2,2.8,h,i%5?'#fcfcfc':'#878889');
  }
  for(let i=0;i<3;i++){
    const v=y+(i-1)*44;
    g.wire(454,y+(i-1)*12,526,v,3*t+i*.23,'#434448',i===1?chalk:'#8d9296');
    g.label(['Identity','Payment','Access'][i],541,v,small?26:20,i===1&&tag>.45?chalk:'#888c92',i===1&&tag>.45?600:400);
  }
  if(!small){
    g.code('Tokens',32,330,steel);
    g.code('Embedding',332,330,steel,17,'center');
    g.code('Intent',541,330,steel);
  }
  g.line(32,363,688,363,'#393a3b');
  g.layer(1-gate(result,0,.5),0,()=>{
    g.code('p(y | x) = softmax(W h + b)',32,415,chalk,small?29:24);
    if(!small)g.code('CLASSIFY',688,415,steel,16,'right');
  });
  g.layer(gate(result,.5,1),8*(1-result),()=>{
    g.label('Review payment request',32,415,small?30:25,chalk,500);
    g.label('81% recall',688,415,small?27:22,chalk,500,'right');
  });
};

// Illustrative timing distributions normalized to the measured 60% improvement.
const device:Scene=(g,t)=>{
  const {c,small}=g;
  g.box(0,0,720,480,'#101719');
  g.label('Inference latency',32,45,small?37:27,chalk,500);
  g.code('INT8',small?607:685,45,mint,small?28:20,'right');
  g.label('−60%',26,132,small?101:86,mint,500);
  if(!small)g.code('On-device benchmark',684,144,steel,18,'right');
  const left=40,base=401;
  for(let i=0;i<5;i++)g.line(left,base-i*53,684,base-i*53,'#303b40');
  const pos=.5-.5*cos(t*tau);
  for(const [mu,sd,h,col] of [[.72,.106,138,'#a1b1c2'],[.288,.063,190,mint]] as const){
    const curve=(u:number)=>base-h*exp(-(((u-mu)/sd)**2)/2)*(1+.03*sin(39*u+t*tau*2));
    const gradient=c.createLinearGradient(0,188,0,base);
    gradient.addColorStop(0,col+'b0');gradient.addColorStop(1,col+'08');
    c.beginPath();c.moveTo(left,base);
    for(let i=0;i<=250;i++)c.lineTo(left+i/250*640,curve(i/250));
    g.stroke(col,small?5:3);c.fillStyle=gradient;c.fill();
    g.label(mu>.5?'Baseline':'INT8',left+mu*640,curve(mu)-23,small?29:22,col,500,'center');
    g.dot(left+pos*640,curve(pos),6,col);
  }
  g.line(left+pos*640,180,left+pos*640,base,'#ffffff88',2);
  g.code('Relative latency',360,441,steel,small?23:18,'center');
  g.code('0',left,441,steel);g.code('1.4×',682,441,steel,18,'right');
};

const schema:Scene=(g,t)=>{
  const {small}=g;
  g.box(0,0,720,480,'#f6f7f9');
  g.label('Schema mapping',30,44,small?41:32,ink,500);
  if(!small)g.code('PYDANTIC',689,44,muted,17,'right');
  g.line(30,83,690,83);
  const rows=[
    ['Incident ID','id','int',0],['Created on','created_at','date',3],
    ['Assigned to','owner','str',1],['Priority','severity','int',4],['Status','state','str',2]
  ] as const;
  const blue='#2a55c5';
  g.code('Source',32,115,muted,small?25:18);
  g.code('Field',451,115,muted,small?25:18);
  if(!small)g.code('Type',689,115,muted,18,'right');
  rows.forEach(([src,key,kind,j],i)=>{
    const y=168+i*57,v=168+j*57;
    const active=.5+.5*cos((t-i/5)*tau);
    const color=active>.69?blue:muted;
    g.label(src,32,y,small?28:22,ink,500);
    g.wire(207,y,433,v,3*t+i/5,'#c3cbda',blue,2+active*2);
    g.dot(207,y,5,color);g.dot(433,v,5,color);
    g.code(key,451,v,color,small?28:22);
    if(!small)g.code(kind,689,v,muted,18,'right');
  });
  g.line(30,425,690,425);
  const p=5*t;
  g.code('Validation',32,452,muted,small?20:17);
  for(let i=0;i<5;i++)g.box(451+i*48,447,40,8,i<p?'#307557':'#d7d9dc',2);
};

// A fixed, synthetic embedding set keeps neighbours stable between frames.
function sample(i:number){
  const n=sin(i*127.1+311.7)*43758.5453;
  return n-Math.floor(n);
}
const vectors=Array.from({length:520},(_,i)=>{
  const cluster=i%5;
  const radius=Math.sqrt(-2*Math.log(.001+.998*sample(i)));
  const angle=sample(i+710)*tau;
  return {
    x:[-187,109,14,191,-81][cluster]+56*cos(angle)*radius,
    y:[-34,22,-50,-48,53][cluster]+26*sin(angle)*radius,
    z:sample(i+1010)*230-115,
    match:cluster===1&&radius<.54
  };
});
const retrieval:Scene=(g,t)=>{
  const {small,c}=g;
  g.box(0,0,720,480,'#101218');
  g.code('FAISS   /   VECTOR SEARCH',32,39,steel,small?24:17);
  g.label('How long are logs retained?',30,93,small?43:34,chalk,500);
  const angle=.36*sin(t*tau),green='#91e7c9';
  const project=(x:number,y:number,z:number)=>{
    const depth=z*cos(angle)-x*sin(angle),scale=700/(780-depth);
    return {x:360+(x*cos(angle)+z*sin(angle))*scale,y:253+(y+depth*.18)*scale,scale};
  };
  const q=project(109,22,0);
  const strength=pulse(t,.4,.61,.9,1);
  c.save();c.beginPath();c.rect(0,128,720,246);c.clip();
  for(const v of vectors){
    const p=project(v.x,v.y,v.z);
    if(v.match)g.line(q.x,q.y,p.x,p.y,'#91e7c957',1.5);
    g.dot(p.x,p.y,(small?3.8:2.5)*p.scale,v.match?green:v.z>0?'#9daec6':'#59667b');
  }
  for(let i=0;i<3;i++){
    const r=(t*2+i/3)%1;
    g.layer(1-r,0,()=>{
      c.beginPath();c.arc(q.x,q.y,120*r,0,tau);g.stroke(green,1.6);
    });
  }
  g.dot(q.x,q.y,7,green);
  c.restore();
  g.line(32,380,688,380,'#363c46');
  g.layer(1-gate(strength,0,.5),0,()=>g.code('cos(q, d) = q · d / (‖q‖ ‖d‖)',32,426,steel,small?28:21));
  g.layer(gate(strength,.5,1),12*(1-strength),()=>{
    g.label('Archive logs after 30 days.',32,426,small?35:25,green,500);
    if(!small)g.code('MATCH   /   01',688,426,steel,16,'right');
  });
};

const series=Array.from({length:121},(_,i)=>{
  const mid=285+27*cos(.12*i)+12*sin(i*.34)+16*cos(.041*i);
  return {mid,y:mid+44*(sample(i+1600)-.5)-141*exp(-(((i-79)/1.25)**2))};
});
const risk:Scene=(g,t)=>{
  const {c,small}=g;
  const red='#bf4331',blue='#245677';
  g.box(0,0,720,480,paper);
  g.label('Credit risk',32,49,small?45:34,ink,500);
  g.code('IFRS 9',small?600:685,49,muted,small?26:18,'right');
  g.line(32,92,688,92);
  const step=650/120;
  for(let i=0;i<6;i++)g.line(34,133+i*53,684,133+i*53,line,1);
  c.beginPath();series.forEach(({mid},i)=>c.lineTo(34+step*i,mid-45));
  for(let i=120;i>=0;i--)c.lineTo(34+step*i,series[i].mid+45);
  c.fillStyle='#e1ecf3';c.fill();
  c.beginPath();series.forEach(({y},i)=>c.lineTo(34+step*i,y));g.stroke(blue,small?5:3);
  const x=34+step*79,y=series[79].y;
  const position=t<.62?79*ease(t/.62):79+41*ease((t-.62)/.38);
  const k=Math.floor(position);
  const v=series[k].y+(series[Math.min(120,k+1)].y-series[k].y)*(position-k);
  const cursor=34+step*position;
  const focus=pulse(t,.49,.59,.81,.97);
  g.layer(pulse(t,0,.03,.97,1),0,()=>{
    g.line(cursor,110,cursor,398,muted,1.6);
    g.dot(cursor,v,8,blue);g.dot(cursor,v,4,paper);
  });
  g.dot(x,y,7,red);
  g.layer(focus,0,()=>{
    g.dot(x,y,15+12*sin(t*tau*3)**2,'#cf56302a');
    g.box(x+20,y-9,187,50,red,6);
    g.label('Outlier',x+113,y+16,small?30:23,paper,500,'center');
  });
  g.box(34,434,20,12,'#c8ddec');
  g.label('Expected range',66,440,small?24:19,muted);
  g.dot(444,440,6,blue);
  g.label('Observed',461,440,small?24:19,muted);
};

// Parallel input partitions converge in a join before being written to the report.
const pipelines:Scene=(g,t)=>{
  const {small}=g;
  g.box(0,0,720,480,'#121415');
  g.label('Credit reporting',30,46,small?41:31,chalk,500);
  if(!small)g.code('SPARK   /   SCALA',688,46,steel,17,'right');
  g.line(32,86,688,86,'#353839');
  const stages=['Extract','Transform','Load'];
  stages.forEach((stage,i)=>{
    g.code(stage,[32,360,688][i],122,Math.floor(t*3)===i?mint:steel,small?26:18,(['left','center','right'] as const)[i]);
  });
  for(let i=0;i<21;i++){
    const y=168+i*11+Math.floor(i/7)*8;
    const join=248+i*3.7;
    const dest=214+i*7;
    const phase=3*t+i*.164;
    g.wire(39,y,354,join,phase,'#435158',i%3===0?'#d0f0ff':'#8aafc1',2);
    g.wire(366,join,681,dest,phase+.2,'#345a4f',mint,2);
  }
  for(let i=0;i<3;i++)g.box(31,163+85*i,8,77,'#b4c8ce',2);
  g.box(354,235,12,101,chalk,2);
  g.box(681,209,8,152,mint,2);
  if(!small){
    g.code('Partitions',32,434,steel);g.code('Join',360,434,steel,17,'center');g.code('Report',688,434,steel,17,'right');
  }
};

export const scenes:Record<Role,Scene>={
  microsoft:mail,remmie:device,'bmc-helix':schema,bmc:retrieval,
  'rbc-data-scientist':risk,'rbc-data-engineer':pipelines,
};

export function drawStudy(c:CanvasRenderingContext2D,role:Role,time:number,small=false){
  c.save();
  c.scale(c.canvas.width/720,c.canvas.height/480);
  c.lineJoin='round';
  scenes[role](new Graphics(c,small),time%1);
  c.restore();
}
