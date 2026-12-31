import type { Study } from '../content/work-studies';

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Scene = (c: Pen, time: number, x: number, y: number, interacting: boolean) => void;
const { sin, cos, PI } = Math;
const tau = PI * 2;

function fade(c: Pen, top: string, bottom: string, start = 0, end = 240) {
  const g = c.createLinearGradient(0, start, 0, end);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
function box(c: Pen, color: Paint, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function oval(c: Pen, color: Paint, x: number, y: number, rx: number, ry = rx) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fill();
}
type Point = [number, number];
function line(c: Pen, color: Paint, points: Point[], width=1) {
  c.beginPath();
  for(const [x,y] of points) c.lineTo(x,y);
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
}
function text(c: Pen, value:string, x:number, y:number, color='#fff', size=12, align:CanvasTextAlign='left', weight=500) {
  c.font=weight+' '+size+'px Geist, system-ui, sans-serif';
  c.textAlign=align;
  c.fillStyle=color;
  c.fillText(value,x,y);
}
function halo(c:Pen, x:number, y:number, radius:number, color:string) {
  const g=c.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,color);
  g.addColorStop(1,'transparent');
  oval(c,g,x,y,radius);
}
function surface(c:Pen, top:string, bottom:string, title:string, label:string) {
  box(c,fade(c,top,bottom),0,0,360,240);
  for(let x=4;x<360;x+=12) for(let y=8;y<240;y+=12) oval(c,'#ffffff20',x,y,.65);
  box(c,'#04081540',0,0,360,36);
  text(c,title,14,23,'#fff',12);
  text(c,label,346,23,'#ffffffce',11,'right');
}
function caption(c:Pen,left:string,right:string,color:string) {
  box(c,'#0002',0,202,360,38);
  text(c,left,14,226,'#ffffffea',12);
  text(c,right,346,226,color,13,'right',600);
}
const clamp=(v:number)=>Math.min(1,Math.max(0,v));

// Each scene has an idle sweep and a continuous inspection position.
const mail: Scene = (c,t,x,y,active)=>{
  surface(c,'#205acf','#071e55','Intent tagging','Sample email');
  const rows = [
    ['Sender','Executive identity','Impersonation'],
    ['Subject','Updated payment details','Payment change'],
    ['Timing','Immediate review requested','Urgency'],
  ];
  const f=clamp(.5+(active?y*.84:.49*sin(t*1.2)));
  const index=Math.min(2,Math.floor(f*3));
  const scan=77+84*f;
  halo(c,182,scan,148,'#52c8ff88');
  c.save();
  c.translate(x*6,3*sin(t*1.6));
  c.transform(1,x*.028,-y*.04,1,0,0);
  for(let i=2;i>0;i--) {
    c.save();c.translate(179,120);c.rotate(-.055*i-x*i*.038);
    box(c,i===2?'#5d91ef':'#aecfff',-133,-64,266,128,10);c.restore();
  }
  box(c,'#f9fcff',41,51,278,131,10);
  box(c,'#e5eefc',41,51,278,28,10);
  box(c,'#e5eefc',41,69,278,10);
  text(c,'Message analysis',54,69,'#173265',11);
  for(let i=0;i<3;i++){
    const h=99+i*27;
    if(i===index) box(c,'#c7f2ff',48,h-16,263,23,5);
    text(c,rows[i][0],55,h,'#637896',11);
    text(c,rows[i][1],116,h,'#10284a',12);
  }
  box(c,fade(c,'#00bfff00','#00bfff55',scan-13,scan),41,scan-13,278,13);
  line(c,'#039fdf',[[40,scan],[320,scan]],1.5);
  oval(c,'#fff',41,scan,4);
  c.restore();
  caption(c,'Predicted intent',rows[index][2],'#96eeff');
};

// Project a rotated 3D coordinate into the canvas with a finite camera distance.
function project(x:number,y:number,z:number,yaw:number,pitch:number,ox:number,oy:number) {
  const u=x*cos(yaw)-z*sin(yaw), d=x*sin(yaw)+z*cos(yaw);
  const depth=d*cos(pitch)-y*sin(pitch), scale=520/(520-depth);
  return {x:ox+scale*u,y:oy+scale*(y*cos(pitch)+d*sin(pitch)),depth,scale};
}
function slab(c:Pen,x:number,y:number,w:number,h:number,color:string,side:string,angle:number) {
  c.save();c.translate(x,y);c.scale(1,.51);c.rotate(angle);
  for(let i=5;i>=0;i--) box(c,i?side:color,-w/2+sin(angle)*i*2,-h/2+cos(angle)*i*2,w,h,8);
  c.restore();
}
const vision:Scene=(c,t,x,y,active)=>{
  surface(c,'#673710','#23130d','On-device CNN','Quantization');
  const f=clamp(.5+(active?x*.6:.5*sin(t*1.23)));
  const angle=.68+.23*y+.07*sin(.75*t);
  halo(c,106,127,126,'#ffab4080');
  // Four bytes collapse into the single 8-bit layer.
  for(let i=0;i<4;i++){
    const h=142-i*(26-25*f);
    slab(c,102,h,103,103,i===3?'#ffcb66':'#f89f33','#a94e16',angle);
    c.save();c.translate(102,h);c.scale(1,.51);c.rotate(angle);
    for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
      const v=.5+.5*sin(j+k+t*3);
      box(c,v>.54?'#fff2bb':'#b95610',j*12-4,k*12-4,8,8,1.6);
    }
    c.restore();
  }
  text(c,'Inference time',194,79,'#ffdfba',13);
  for(let i=0;i<2;i++){
    const h=104+i*43;
    text(c,i?'INT8':'Baseline',194,h,'#fff');
    text(c,i?'40%':'100%',341,h,'#fff',12,'right');
    box(c,'#ffffff21',194,h+9,147,8,4);
    box(c,i?'#ffb92d':'#ffeed7',194,h+9,i?58.8:147,8,4);
  }
  caption(c,'Accuracy loss < 1 point','60% lower latency','#ffca61');
};

const schema:Scene=(c,t,x,y,active)=>{
  surface(c,'#8f331c','#311310','Schema generation','Sample metadata');
  const fields=[['Incident ID','id','integer'],['Created on','created_at','date'],['Assigned to','owner','string']];
  const focus = Math.min(2,Math.floor(3*clamp(.5+(active?.85*y:.49*sin(1.25*t)))));
  halo(c,183,115,125,'#ff633875');
  const dx=x*9;
  box(c,'#150e0ce0',189+dx,50,151,138,10);
  text(c,'{  incident',200+dx,71,'#ffb98c',13);
  text(c,'}',200+dx,179,'#ffb98c',13);
  for(let i=0;i<3;i++){
    const hot=i===focus;
    const v=94+i*30, u=76+i*45+(i-1)*y*4;
    const start=115-dx,end=194+dx;
    const points:Point[]=[];
    for(let j=0;j<=30;j++){
      const a=j/30;
      points.push([start+a*(end-start),u+(v-u)*a*a*(3-2*a)]);
    }
    line(c,hot?'#ffc291':'#ffffff52',points,hot?2:1);
    const p=points[Math.floor((t*.88+i*.33)%1*30)];
    oval(c,hot?'#fff4b6':'#ffc096',...p,hot?4:2.5);
    c.save();c.translate(68-dx,u);c.rotate((i-1)*.06+x*.04);
    box(c,'#300c02a0',-50,-11,102,31,7);
    box(c,hot?'#fff8e9':'#eaa07e',-50,-15,102,31,7);
    text(c,fields[i][0],0,5,'#491c14',12,'center');
    c.restore();
    if(hot) box(c,'#ff844138',195+dx,v-12,139,24,5);
    text(c,fields[i][1],201+dx,v+4,hot?'#fff':'#ffd9c9',12);
    text(c,fields[i][2],327+dx,v+4,hot?'#ffb47c':'#d39d85',11,'right');
  }
  caption(c,'Validated field',fields[focus][0]+' → '+fields[focus][1],'#ffbc8b');
};

const search:Scene=(c,t,x,y,active)=>{
  const docs=[['Password reset','Account recovery','Send a reset link'],['Slow network','Connectivity','Check the gateway'],['Disk space','Storage','Archive old logs']];
  const i=Math.min(2,Math.floor(3*clamp(.5+(active?.62*x:.49*sin(.89*t)))));
  surface(c,'#452222','#1e1519','FAISS retrieval','Sample query');
  const yaw=.24*sin(t*.7)+x*.35;
  const clouds=docs.map((_,j)=>[[-75,-18,3],[0,23,15],[75,-18,-8]][j]);
  const dots=clouds.flatMap(([cx,cy,cz],j)=>Array.from({length:52},(_,k)=>{
    const a=k*2.4,r=30*Math.sqrt(k/52);
    return {...project(cx+r*cos(a),cy+r*sin(a),cz+18*sin(k*6.7+t*.28),yaw,y*.5,180,121),j};
  })).sort((a,b)=>a.depth-b.depth);
  const [cx,cy,cz]=clouds[i];
  const center=project(cx,cy,cz,yaw,y*.5,180,121);
  halo(c,center.x,center.y,84,'#fb5a2277');
  line(c,'#ffb38a',[[180,72],[center.x,center.y]],1.1);
  for(const d of dots){
    oval(c,d.j===i?'#ffc59e':'#b8857366',d.x,d.y,2.1*d.scale);
  }
  oval(c,'#ff5a16',center.x,center.y,7);
  oval(c,'#fff',center.x,center.y,3);
  box(c,'#fff6ee',104,46,152,27,13);
  text(c,docs[i][0],180,64,'#441e19',12,'center');
  caption(c,docs[i][1],docs[i][2],'#ffb27f');
};

const outlier:Scene=(c,t,x,y,active)=>{
  surface(c,'#002969','#071839','IFRS 9 · Outlier detection','Sample records');
  const yaw=-.36+.3*x+.08*sin(t*.8),pitch=.44+.12*y;
  const pos=(u:number,v:number,z:number):Point=>{
    const p=project(u,v,z,yaw,pitch,173,152);
    return [p.x,p.y];
  };
  const value=clamp(.5+(active?-y*.78:.49*cos(t*1.4)));
  const flagged=value>.55;
  for(let i=-4;i<=4;i++){
    line(c,'#90c9ff40',[pos(i*29,0,-56),pos(i*29,0,56)]);
    line(c,'#90c9ff40',[pos(-116,0,i*14),pos(116,0,i*14)]);
  }
  for(let z=-4;z<=4;z++)for(let u=-8;u<=8;u++){
    if(z===1&&u===2) continue;
    const h=6+26*Math.exp(-(u*u+z*z)/22)+6*sin(u*z+z*8+t*.55);
    const p=pos(u*14.5,-h,z*14);
    line(c,'#74b9ff60',[pos(u*14.5,0,z*14),p],1);
    oval(c,'#87c9ff',...p,2.1);
  }
  const p=pos(29,-29-value*74,14);
  const accent=flagged?'#ffd94f':'#7affde';
  line(c,accent,[pos(29,0,14),p],2);
  halo(c,...p,23,accent+'bb');
  oval(c,accent,...p,6);
  oval(c,'#fff',...p,2.5);
  line(c,accent,[p,[p[0]+16,p[1]-13],[p[0]+27,p[1]-13]]);
  text(c,'# 084',p[0]+31,p[1]-10,accent,12);
  caption(c,'Record 084',flagged?'Flag for review':'In range',accent);
};

const streams:Scene=(c,t,x,y,active)=>{
  surface(c,'#064888','#051933','Spark + Scala','Credit reporting');
  const emphasis=clamp(.5+(active?x*.65:.49*sin(t)));
  const index=Math.min(2,Math.floor(3*emphasis));
  const names=['Extract','Transform','Load'];
  const nodes=names.map((_,i)=>[59+121*i,118+(i===1?-20:5)+y*(i===1?-16:12)+4*sin(t*1.5+i)] as Point);
  nodes.forEach(([u,v],i)=>{
    if(!i) return;
    const [a,b]=nodes[i-1];
    for(let j=-1;j<=1;j++){
      const track:Point[]=[];
      for(let k=0;k<=44;k++){
        const q=k/44;
        track.push([a+q*(u-a),b+(v-b)*q*q*(3-2*q)+j*12+5*sin(q*PI)]);
      }
      line(c,'#89d4ff80',track,1.5);
      const p=track[Math.floor(((t*.52+j*.27+1)%1)*44)];
      box(c,j===0?'#ffdf5b':'#fff',p[0]-4,p[1]-3,8,6,2);
    }
  });
  nodes.forEach(([u,v],i)=>{
    const hot=i===index;
    if(hot) halo(c,u,v,66,'#218fffaa');
    for(let j=2;j>=0;j--){
      const h=v+j*(hot?10:6);
      slab(c,u,h,53,53,j?'#619ae2':hot?'#ffdd59':'#e6f4ff',j?'#184a9d':'#4681d7',.78+x*.24);
    }
    if(i===0)for(let j=-1;j<=1;j++) line(c,'#244e89',[[u-11,v+4*j],[u+11,v+4*j]],2);
    if(i===1)text(c,'{ }',u,v+5,'#163665',15,'center',700);
    if(i===2)line(c,'#163665',[[u-8,v],[u-2,v+5],[u+8,v-5]],2.5);
    text(c,names[i],u,187,hot?'#ffdf62':'#d7eaff',12,'center');
  });
  caption(c,'Pipeline stage',['Read source records','Clean and join fields','Write reporting tables'][index],'#ffe178');
};

export const scenes: Record<Exclude<Study, 'bigback' | 'orena'>, Scene> = {
  microsoft:mail, remmie:vision, 'bmc-helix':schema, bmc:search,
  'rbc-data-scientist':outlier, 'rbc-data-engineer':streams,
};
