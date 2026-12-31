import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Study } from '../content/work-studies';

export type Role = Exclude<Study, 'orena'|'bigback'>;
type Parent = T.Object3D;
type Paint = string | T.Material;
type Position = [number,number,number];
type Scene = (root:T.Group) => (t:number) => void;
const {sin,cos,PI}=Math;
const tau=2*PI;
const ease=(p:number)=>{const v=T.MathUtils.clamp(p,0,1);return v*v*(3-2*v)};
const gate=(t:number,a:number,b:number)=>ease((t-a)/(b-a));
const beat=(t:number,a:number,b:number,c:number,d:number)=>gate(t,a,b)-gate(t,c,d);
const metal=(color:string,metalness=.72,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness});
const light=(color:string)=>new T.MeshBasicMaterial({color});
const resin=(color:string,opacity:number)=>new T.MeshStandardMaterial({color,opacity,transparent:true,depthWrite:false,roughness:.16,metalness:.15});
const silver='#c5cad0', dark='#21252a', white='#fffef9', gold='#c89c56', inkBlue='#586776', sage='#506d63';

function put<P extends Parent>(p:Parent,part:P,x:number,y:number,z:number) {
  p.add(part);
  part.position.set(x,y,z);
  return part;
}
function group(p:Parent,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
function mesh(p:Parent,g:T.BufferGeometry,color:Paint,x:number,y:number,z:number) {
  const material=typeof color==='string'?metal(color,.06,.42):color;
  const obj=put(p,new T.Mesh(g,material),x,y,z);
  obj.castShadow=!material.transparent && !(material instanceof T.MeshBasicMaterial);
  obj.receiveShadow=true;
  return obj;
}
function block(p:Parent,m:Paint,x:number,y:number,z:number,w:number,h:number,d:number,r=.035) {
  return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z);
}
function disk(p:Parent,m:Paint,x:number,y:number,z:number,r:number,h:number) {
  return mesh(p,new T.CylinderGeometry(r,r,h,36),m,x,y,z);
}
function tube(p:Parent,m:Paint,points:Position[],r:number){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  mesh(p,new T.TubeGeometry(curve,48,r,10),m,0,0,0);
  return curve;
}
// Combine repeated stationary details into one draw per finish.
function batch(p:Parent,m:Paint,parts:[number,number,number,number,number,number][]) {
  const boxes=parts.map(([x,y,z,w,h,d])=>new T.BoxGeometry(w,h,d).translate(x,y,z));
  const combined=mergeGeometries(boxes);
  boxes.forEach(b=>b.dispose());
  return mesh(p,combined,m,0,0,0);
}
function print(p:Parent,value:string,color:string,x:number,y:number,z:number,w:number,h:number,front=false){
  const canvas=document.createElement('canvas');
  canvas.height=96; canvas.width=Math.ceil(96*w/h);
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle=color;ctx.font='bold 82px Arial';ctx.textAlign='center';
  ctx.fillText(value,canvas.width/2,77,canvas.width-6);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const label=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);
  label.rotation.x=front?0:-PI/2;
  return label;
}
function screws(p:Parent,w:number,d:number,y:number) {
  const steel=metal('#92969b');
  for(const x of [-w,w]) for(const z of [-d,d]){
    disk(p,steel,x,y,z,.072,.02);
    block(p,dark,x,y+.011,z,.09,.006,.015,0).rotation.y=.64;
  }
}
function shadow(p:Parent,x:number,y:number,z:number,w:number,d:number,strength=.38) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d')!;
  const g=ctx.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'black');g.addColorStop(.54,'#0009');g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
  const obj=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,opacity:strength,depthWrite:false}),x,y,z);
  obj.rotation.x=-PI/2;
  return obj;
}

// An example message goes under a translating optical head. Only the
// flagged parts of the letter acquire the translucent annotation strips.
const mail:Scene=root=>{
  const chassis=metal(silver,.53), rail=metal('#8393aa'), enamel=metal('#40464a',.54);
  shadow(root,0,.01,0,10,7);
  block(root,chassis,0,.26,0,7.45,.5,4.16,.19);
  block(root,dark,0,.52,0,7.15,.12,3.77,.06);
  block(root,'#575859',0,.59,0,6.94,.04,3.11);
  batch(root,rail,Array.from({length:38},(_,i)=>[-3.39+i*.183,.62,0,.045,.02,3.08]));
  for(const z of [-1.73,1.73])block(root,rail,0,.65,z,6.87,.13,.105);
  const mail=group(root,0,.71,0);
  for(let i=0;i<4;i++) block(mail,i===3?white:'#d1dfec',0,.025*i,0,4.34,.02,2.96,.006).rotation.y=(3-i)*.025;
  disk(mail,inkBlue,-1.68,.095,-.98,.227,.009);
  print(mail,'A',white,-1.68,.108,-.98,.27,.29);
  print(mail,'Accounts',dark,-.76,.105,-1,1.07,.25);
  print(mail,'Re: Payment details','#171e3c',-.45,.105,-.42,2.88,.38);
  batch(mail,'#8390a2',[3.67,3,3.42,2.14].map((w,i)=>[-1.88+w/2,.102,.07+i*.27,w,.014,.084]));
  const highlights=[[-.77,-1,1.22],[-.46,-.42,3.06],[-.74,.61,2.3]].map(([u,v,w])=>{
    const mark=block(mail,resin('#ffa619',.53),u,.121,v,w,.01,.32,0);
    return {mark,u,w};
  });
  const head=group(root);
  for(const z of [-1.72,1.72]){
    block(head,enamel,0,1.03,z,.64,.95,.45,.1);
    block(head,rail,0,.68,z,.82,.24,.46);
  }
  block(head,enamel,0,1.46,0,.66,.28,3.85,.1);
  block(head,dark,0,1.36,0,.56,.09,3.38);
  block(head,light('#65edff'),.32,1.4,0,.04,.075,3.3);
  block(head,resin('#17caff',.34),.31,1.12,0,.02,.53,3.06);
  block(head,light('#6bfbff'),.31,.85,0,.062,.022,3.02);
  batch(head,'#121414',Array.from({length:9},(_,i)=>[0,1.604,-1.55+i*.079,.3,.01,.035]));
  for(const [i,color] of ['#9aedae','#505857','#505857','#505857'].entries())
    block(head,light(color),i%2*.183-.091,1.605,1.18+Math.floor(i/2)*.18,.16,.01,.16,0);
  const stamp=group(mail,1.32,.13,.87);
  block(stamp,'#cc3c21',0,0,0,1.22,.02,.58);
  print(stamp,'REVIEW',white,0,.015,0,1,.27);
  stamp.rotation.y=-.11;
  return t=>{
    mail.position.x=-1.12+gate(t,.02,.31)*1.12+gate(t,.72,.87)*1.12-gate(t,.9,1)*2.24;
    head.position.x=-2.71+5.2*beat(t,.24,.65,.85,.99);
    for(const {mark,u,w} of highlights){
      const f=gate(t,.28+(u+1)*.09,.55+(u+1)*.09)-gate(t,.87,.97);
      mark.scale.x=Math.max(.001,f);mark.position.x=u-(1-f)*w/2;
    }
    stamp.scale.setScalar(Math.max(.001,beat(t,.66,.71,.875,.91)));
  };
};

const chip:Scene=root=>{
  const board=metal('#29292e',.48),brass=metal('#bd8d52'),steel=metal(silver);
  shadow(root,0,.01,0,9.3,8.2);
  block(root,board,0,.24,0,6.36,.4,4.98,.21);
  block(root,metal('#46474b'),0,.44,0,6.23,.09,4.85,.08);
  screws(root,2.87,2.17,.5);
  for(const k of [-1,1]) {
    batch(root,brass,Array.from({length:24},(_,i)=>[2.21*k,.505,(i-11.5)*.135,1.48-(i%4)*.16,.02,.033]));
    batch(root,steel,Array.from({length:20},(_,i)=>[(i-9.5)*.152,.505,k*1.995,.08,.07,.44]));
    batch(root,board,Array.from({length:9},(_,i)=>[(i-4)*.43,.54,k*2.14,.32,.105,.18]));
  }
  block(root,brass,0,.575,0,3.72,.15,3.72,.1);
  block(root,board,0,.69,0,3.56,.2,3.56,.09);
  const layers=Array.from({length:4},(_,i)=>{
    const p=group(root);
    block(p,i===3?board:brass,0,0,0,3.25,.13,3.25,.06);
    if(i===3){
      block(p,metal('#302c28',.55),0,.074,0,3.02,.044,3.02);
      print(p,'INT8','#ffcc68',0,.108,-.1,2.05,.87);
      print(p,'EDGE   /   CNN','#fff5e0',0,.11,.67,1.81,.29);
      disk(p,brass,-1.27,.101,-1.27,.082,.01);
    }else{
      batch(p,i===1?dark:'#ffdea0',Array.from({length:100},(_,j)=>[(j%10-4.5)*.31,.083,(Math.floor(j/10)-4.5)*.31,.27,.05,.27]));
    }
    return p;
  });
  const pulses=Array.from({length:24},(_,i)=>block(root,light('#ffdd57'),0,.555,(i-11.5)*.135,.22,.04,.05));
  return t=>{
    const lift=beat(t,0,.28,.41,.64);
    layers.forEach((l,i)=>{
      l.position.y=.86+i*.134+lift*(.16+i*.49);
      l.rotation.y=.038*sin(t*tau*2+i)*lift;
    });
    pulses.forEach((part,i)=>{
      const phase=(t*4+i*.37)%1;
      part.position.x=(i%2?1:-1)*(1.84+.88*phase);
      part.scale.x=.1+sin(PI*phase)*gate(t,.48,.69)*3;
    });
  };
};

const schema:Scene=root=>{
  const metalBase=metal('#c4c3c2',.48), ink=metal('#343337',.37);
  shadow(root,0,.01,0,10,8);
  block(root,metalBase,0,.29,0,7.22,.54,4.6,.19);
  screws(root,3.33,2.08,.57);
  const rows=[['Incident ID','id','int'],['Created on','created_at','date'],['Assigned to','owner','text']];
  const keys=rows.map(([field,name,type],i)=>{
    const z=(i-1)*1.26;
    block(root,ink,0,.57,z,6.37,.05,1.13);
    block(root,'#fffaf2',-1.94,.76,z,2.4,.37,1.03,.085);
    print(root,field,dark,-1.94,.953,z,2,.35);
    const key=group(root,1.72,1,z);
    block(key,ink,0,0,0,2.81,.39,1.04,.09);
    block(key,sage,.97,.2,0,.78,.032,.76,.014);
    print(key,name,white,-.39,.21,0,1.62,.34);
    print(key,type,white,.97,.223,0,.64,.255);
    const guide=block(root,light('#ffb771'),-.21,.63,z,.84,.04,.065);
    return {key,guide};
  });
  return t=>keys.forEach(({key,guide},i)=>{
    const f=beat(t,.18*i,.18*i+.27,.81+i*.032,.93+i*.032);
    const bounce=sin(PI*f);
    key.position.y=.8+(1-f)*.48+.2*bounce;
    key.position.x=1.72-.18*(1-f);
    key.rotation.x=(1-f)*-.14;
    key.rotation.z=(1-f)*.085;
    guide.scale.x=.17+.83*f;
  });
};

// A mechanical document index. Dividers part as the matching passage is retrieved.
const retrieval:Scene=root=>{
  const steel=metal('#a6a49d'),leather=metal('#373630',.16,.67);
  shadow(root,0,.01,0,9,8);
  block(root,leather,0,.3,0,5.47,.56,4.45,.12);
  for(const s of [-1,1]){
    block(root,steel,2.64*s,.78,0,.15,.89,4.45,.07);
    block(root,steel,0,.73,s*2.15,5.37,.81,.16,.055);
    for(const x of [-2,2])block(root,steel,x,.42,-2,.16,.15,4);
  }
  block(root,metal(gold),0,.74,2.26,2.68,.57,.09);
  block(root,white,0,.74,2.32,2.47,.39,.03);
  print(root,'FAISS    /    INDEX',dark,0,.74,2.345,2.04,.285,true);
  const sheets=Array.from({length:17},(_,i)=>{
    const chosen=i===7;
    const sheet=group(root,0,.5,(i-8)*.207);
    block(sheet,chosen?white:i%2?'#d4ccba':'#ece7d9',0,1.05,0,4.74,2.1,.048,.015);
    block(sheet,chosen?'#31705c':'#baad95',-1.75+i%4*1.14,2.12,0,1,.32,.045,.02);
    print(sheet,chosen?'MATCH':'0'+(i+10),white,-1.75+i%4*1.14,2.17,.029,.79,.174,true);
    if(chosen){
      print(sheet,'Storage limits',dark,-.47,1.75,.031,3.27,.42,true);
      block(sheet,'#ffdc8a',-.36,1.18,.027,3.68,.39,.01,0);
      print(sheet,'Archive older log files',dark,-.34,1.18,.04,3.46,.32,true);
      batch(sheet,'#81796f',[4,3.1,3.66].map((w,i)=>[-2+w/2,.79-i*.2,.032,w,.05,.01]));
    }
    return sheet;
  });
  return t=>{
    const lift=beat(t,.35,.585,.84,.975);
    const split=16-9*gate(t,.01,.4)+9*gate(t,.76,.995);
    sheets.forEach((p,i)=>{
      const f=gate(i,split-2,split+2);
      p.rotation.x=-.38+.93*f;
      p.position.y=.5+.16*sin(PI*f);
      if(i===7){
        p.position.y+=1.6*lift;
        p.rotation.x+=.13*lift;
        p.rotation.z=-.05*lift;
      }
    });
  };
};

// Raised pins encode the distribution of synthetic credit-reporting records.
const risk:Scene=root=>{
  shadow(root,0,.01,0,10,7);
  block(root,metal('#404348'),0,.29,0,7,.55,4.4,.13);
  block(root,metal('#191c20'),0,.59,0,6.82,.085,4.18);
  screws(root,3.22,1.91,.64);
  const bars=put(root,new T.InstancedMesh(new RoundedBoxGeometry(.248,1,.248,1,.021),metal('#bdc4c6',.55),21*12),0,0,0);
  bars.castShadow=bars.receiveShadow=true;
  const data=new T.Object3D();
  const warning=new T.Color('#f49a32'),normal=new T.Color('#ffffff');
  const analyzer=group(root);
  block(analyzer,metal(silver),0,.72,0,.095,.14,4.39);
  block(analyzer,resin('#75a8af',.19),0,1.85,0,.03,2.14,3.77);
  block(analyzer,light('#cafffd'),0,2.92,0,.034,.04,3.8);
  const marker=mesh(root,new T.TorusGeometry(.33,.025,10,48),light('#ffb442'),0,3.12,.16);
  marker.rotation.x=PI/2;
  print(root,'IFRS 9     /     084',white,0,.29,2.21,2.16,.29,true);
  return t=>{
    const lift=beat(t,.12,.46,.81,1),detect=beat(t,.49,.61,.84,.96);
    analyzer.position.x=-3.16+4.15*gate(t,.06,.52)+2.19*gate(t,.69,.82)-6.34*gate(t,.85,1);
    for(let i=0;i<252;i++){
      const x=i%21-10,z=Math.floor(i/21)-5.5;
      const outlier=x===3&&z===.5;
      const h=.14+(.33+.2*sin(i*14.69)+.8*Math.exp(-((x+3)**2+z*z)/21))*(.45+.55*lift)+.09*sin(t*tau*2+i)+(outlier?1.9*lift:0);
      data.position.set(x*.306,.63+h/2,z*.31);
      data.scale.y=h;data.updateMatrix();
      bars.setMatrixAt(i,data.matrix);
      bars.setColorAt(i,outlier&&detect>.03?warning:normal);
      if(outlier)marker.position.set(x*.306,.87+h,z*.31);
    }
    marker.scale.setScalar(.8+.2*sin(t*tau*5));marker.visible=detect>.03;
    bars.instanceMatrix.needsUpdate=true;
    bars.instanceColor!.needsUpdate=true;
  };
};

const pipelines:Scene=root=>{
  const steel=metal('#aaaaa6'),graphite=metal('#303030',.5);
  const lines:{curve:T.CatmullRomCurve3;packet:T.Mesh;side:number;j:number}[]=[];
  for(const side of [-1,1]){
    const base=group(root,3*side,0,0);
    shadow(base,0,.01,0,3.7,6);
    block(base,graphite,0,.66,0,1.65,1.24,3.49,.15);
    block(base,steel,0,1.31,0,1.6,.13,3.42);
    screws(base,.63,1.52,1.38);
    print(base,side===1?'LOAD':'READ',dark,0,1.385,-1.12,1.02,.34);
    batch(base,dark,Array.from({length:13},(_,i)=>[0,1.38,-.65+i*.144,1,.02,.06]));
    for(let i=0;i<4;i++){
      block(base,'#161616',0,.29+i*.245,1.745,1.27,.172,.045);
      block(base,light('#83ffc7'),.45,.29+i*.245,1.77,.13,.054,.024);
    }
    for(let j=-2;j<=2;j++){
      const z=j*.56;
      const curve=tube(root,side===-1?metal('#9c988e'):metal('#668882'),[
        [2.2*side,.77,z],[1.82*side,.78,z],[1.42*side,1.12+.08*cos(j),z*.73],[.76*side,1.05,z*.47]
      ],.095);
      const socket=disk(base,steel,-side*.84,.78,z,.17,.22);
      socket.rotation.z=PI/2;
      const packet=mesh(root,new T.SphereGeometry(.122,12,10),light('#c1fff2'),0,0,0);
      lines.push({curve,packet,side,j});
    }
  }
  shadow(root,0,.01,0,4,4);
  const rings=Array.from({length:5},(_,i)=>{
    const layer=group(root,0,.26+i*.314,0);
    disk(layer,graphite,0,-.115,0,1,.14);
    disk(layer,steel,0,0,0,1.05,.166);
    block(layer,'#273335',0,0,1.047,.29,.115,.022);
    return layer;
  });
  disk(root,graphite,0,1.624,0,.87,.044);
  print(root,'SPARK',white,0,1.652,0,1.28,.35);
  const direction=new T.Vector3();
  return t=>{
    const f=beat(t,.24,.5,.86,.995);
    rings.forEach((r,i)=>{
      r.rotation.y=f*(i%2?1:-1)*PI*2;
      r.position.y=.26+i*.314+(i-2)*.09*f;
    });
    for(const {packet,curve,side,j} of lines){
      const q=(t*4-j*.09+1)%1;
      const flow=side===-1?beat(t,0,.06,.34,.48):beat(t,.5,.64,.94,1);
      curve.getPoint(side===-1?q:1-q,packet.position);
      curve.getTangent(side===-1?q:1-q,direction);
      packet.lookAt(direction.add(packet.position));
      packet.scale.set(flow,flow,flow*1.7);
    }
  };
};

export const scenes: Record<Role,Scene> = {
  microsoft:mail, remmie:chip, 'bmc-helix':schema, bmc:retrieval,
  'rbc-data-scientist':risk, 'rbc-data-engineer':pipelines,
};

const shots:Record<Role,[number,number,number,number]> = {
  // Yaw, elevation, focal height, camera distance
  microsoft:[.31,.91,.68,14.3], remmie:[-.48,.68,1.03,16.3],
  'bmc-helix':[.21,.96,.74,14.5], bmc:[.34,.4,1.67,15.05],
  'rbc-data-scientist':[.4,.57,1,15.2], 'rbc-data-engineer':[.38,.54,.83,14.7],
};

export function createStudio(canvas:HTMLCanvasElement,slug:Role){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.VSMShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.03;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(28,1.5,.2,90);
  const room=new RoomEnvironment();
  const pmrem=new T.PMREMGenerator(renderer);
  const studio=pmrem.fromScene(room,.045);
  room.dispose();pmrem.dispose();
  scene.environment=studio.texture;
  scene.environmentIntensity=.47;
  const key=put(scene,new T.DirectionalLight('#fff9ee',2.12),-5,10,2);
  key.castShadow=true;
  key.shadow.mapSize.set(768,768);
  key.shadow.radius=5;
  key.shadow.blurSamples=7;
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:25});
  key.shadow.normalBias=.018;key.shadow.bias=-.0004;
  const floor=mesh(scene,new T.PlaneGeometry(80,80),metal('#aeaca6',0,.9),0,0,0);
  floor.rotation.x=-PI/2;floor.castShadow=false;
  const root=group(scene), animate=scenes[slug](root);
  // Soft contact below the case, in addition to the moving key-light shadow.
  const bounds=new T.Box3().setFromObject(root);
  if(slug!=='rbc-data-engineer'){
    const floorShade=shadow(root,0,.018,0,bounds.max.x*2.46,bounds.max.z*2.56,.52);
    floorShade.renderOrder=1;
  }
  // Fine variation breaks up perfectly smooth reflections on the metalwork.
  const grain=new Uint8Array(256*256);
  for(let i=0;i<grain.length;i++)grain[i]=Math.floor(116+139*Math.random());
  const texture=new T.DataTexture(grain,256,256,T.RedFormat);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(2,6);
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.needsUpdate=true;
  root.traverse(obj=>{
    if(obj instanceof T.Mesh && obj.material.metalness>.3){
      obj.material.bumpMap=texture;
      obj.material.bumpScale=.0015;
    }
  });
  // A broad studio pool on the base keeps the highlights from clipping.
  const paper=document.createElement('canvas');
  paper.width=paper.height=512;
  const ctx=paper.getContext('2d')!;
  const pool=ctx.createRadialGradient(240,242,1,256,256,78);
  pool.addColorStop(0,'#fffefc');pool.addColorStop(1,'#c1c2c4');
  ctx.fillStyle=pool;ctx.fillRect(0,0,512,512);
  const finish=new T.CanvasTexture(paper);
  finish.colorSpace=T.SRGBColorSpace;
  (floor.material as T.MeshStandardMaterial).map=finish;
  const [yaw,elev,focus,r]=shots[slug];
  function render(t:number,x:number,y:number){
    const a=elev+y*.19,b=yaw+x*.44;
    camera.position.set(r*cos(a)*sin(b),focus+r*sin(a),r*cos(a)*cos(b));
    camera.lookAt(0,focus,0);
    animate(t);
    renderer.render(scene,camera);
  }
  function resize(){
    const width=Math.max(2,Math.min(1280,Math.round(canvas.clientWidth*Math.min(Math.max(1.5,window.devicePixelRatio),2))));
    renderer.setSize(width,Math.round(width/1.5),false);
  }
  function dispose(){
    scene.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return;
      if(obj instanceof T.InstancedMesh)obj.dispose();
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
    });
    texture.dispose();key.shadow.dispose();studio.dispose();renderer.dispose();
  }
  return {render,resize,dispose};
}
