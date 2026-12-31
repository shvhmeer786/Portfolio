import type { Study } from '../content/work-studies';

type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Scene = (c: Pen, time: number, x: number, y: number) => void;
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
function path(c: Pen, color: Paint, d: string) {
  c.fillStyle = color;
  c.fill(new Path2D(d));
}
function paper(c: Pen, color: Paint) { box(c, color, 0, 0, 360, 240); }
function grid(c: Pen, step: number, color: string) {
  for (let i = 0; i < 360; i += step) {
    box(c, color, i, 0, .7, 240);
    box(c, color, 0, i, 360, .7);
  }
}

const invitation: Scene = (c, t, x, y) => {
  paper(c, fade(c, '#393939', '#0a0a0a'));
  c.translate(180, 120);
  c.strokeStyle = '#ffffff36';
  for (let i = 0; i < 20; i++) {
    c.beginPath();
    c.ellipse(0, 0, 188, 78, -.64 + i * .038 + sin(t) * .06, 0, tau);
    c.stroke();
  }
  c.translate(x * 45, y * 34 + 5 * sin(t * 2));
  c.rotate(-.19 + x * .24 + .045 * cos(t * 2));
  box(c, '#0006', -104, -50, 214, 118, 9);
  box(c, fade(c, '#fffef9', '#cccac3', -58, 58), -107, -58, 214, 116, 8);
  for (const side of [-1, 1]) oval(c, '#1c1c1c', 51, 58 * side, 9);
  for (let i = -42; i < 45; i += 8) box(c, '#777', 50, i, 1, 4);
  for (let i = -40; i < 40; i += 5) box(c, '#131313', 65, i, 28, i % 3 ? 2 : 4);
  c.translate(-28, 0);
  c.lineWidth = 6;
  c.strokeStyle = '#121212';
  for (let i = 0; i < 2; i++) {
    c.rotate(PI);
    c.beginPath();
    c.arc(0, 0, 36, .1, PI - .1);
    c.arc(0, 0, 25, PI - .144, .144, true);
    c.stroke();
  }
};


const mail: Scene = (c, t, x, y) => {
  paper(c, fade(c, '#162d91', '#4386ff'));
  grid(c, 24, '#ffffff18');
  c.translate(180, 125);
  c.rotate(-.09 + .07 * x);
  path(c, '#a4caff', 'M-93 -35 L-8 -96 Q0 -101 8 -96 L93 -35 V71 H-93Z');
  c.save();
  c.translate(0, y * 20 + 7 * sin(t * 2));
  box(c, '#fffcf6', -75, -76, 150, 110, 5);
  ['#f35325','#81bc06','#05a6f0','#ffba08'].forEach((color,i)=>box(c,color,-60 + i%2*11,-61 + Math.floor(i/2)*11,10,10));
  for (let i = 0; i < 3; i++) box(c, '#95a7cc', -59, -28 + i * 10, i === 2 ? 68 : 116, 4, 2);
  c.restore();
  path(c, '#71b3ff', 'M-93 -35L0 21L93 -35V71H-93Z');
  path(c, fade(c, '#def5ff', '#91bfff', 14, 72), 'M-93 71L-6 10Q0 6 6 10L93 71Z');
  const scan = 56 * sin(t * 1.9) + x * 66;
  box(c, '#87ffff36', scan - 18, -108, 36, 201);
  box(c, '#ecffff', scan, -108, 2, 201);
  oval(c, '#fff', scan, 0, 4);
};

// A tiny landscape acts as a resolution comparison, with no patient imagery.
const vision: Scene = (c, t, x, y) => {
  const edge = 180 + sin(t * 1.7) * 48 + x * 115;
  paper(c, fade(c, '#6cc4dc', '#fff3ca', 0, 145));
  oval(c, '#fff6c2', 218, 80 + 14 * y, 40);
  path(c, '#478f90', 'M0 127L40 112L83 60L94 65L139 28L205 116L248 86L311 120L360 74V240H0Z');
  path(c, '#fff7e1', 'M80 64L139 28L177 79L146 61L140 80L124 54L106 71L108 60Z');
  path(c, '#145a55', 'M0 96Q46 90 133 155Q205 92 256 129L360 75V240H0Z');
  path(c, '#98b841', 'M0 135Q58 117 165 166Q260 199 360 126V240H0Z');
  path(c, '#0e453e', 'M0 227 Q136 191 213 161Q273 139 360 148V240H0Z');
  c.save();
  c.beginPath();
  c.rect(0, 0, edge, 240);
  c.clip();
  c.imageSmoothingEnabled = false;
  // Downsample in the corner of a separate cached buffer.
  const tiny = pixelBuffer ??= document.createElement('canvas');
  const p = tiny.getContext('2d')!;
  p.drawImage(c.canvas, 0, 0, 30, 20);
  c.drawImage(tiny, 0, 0, 30, 20, 0, 0, 360, 240);
  c.restore();
  box(c, '#fff', edge - 1, 0, 2, 240);
  oval(c, '#fff', edge, 120, 12);
  path(c, '#185c52', `M${edge-8} 120l5 -4v8Z M${edge+8} 120l-5 -4v8Z`);
};
let pixelBuffer: HTMLCanvasElement | undefined;

const helix: Scene = (c, t, x, y) => {
  paper(c, fade(c, '#ffad70', '#fa5428'));
  c.translate(180, 120);
  c.rotate(-.36 + y * .26);
  const beads = [];
  for (let i = -12; i <= 12; i++) {
    const a = t * 1.65 + i * .34 + x * 3;
    const h = cos(a) * 64;
    box(c, '#84231585', i * 11, -Math.abs(h), 2, 2 * Math.abs(h));
    for (const s of [1, -1]) beads.push({ x: i * 11, y: s * h, z: s * sin(a), light: s > 0 });
  }
  for (const b of beads.sort((a,b)=>a.z-b.z)) {
    const r = 8 + 3 * b.z;
    oval(c, b.light ? '#fff3d4' : '#4a1a1a', b.x, b.y, r);
    oval(c, b.light ? '#fff' : '#ff957598', b.x - r*.25, b.y - r*.32, r*.34);
  }
};

const search: Scene = (c, t, x, y) => {
  paper(c, '#f2c9a3');
  grid(c, 18, '#ad714430');
  c.translate(180, 199);
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.rotate(i * (.22 + .045 * sin(t * 1.75) - y * .08) + x * .28);
    c.translate(i * 17, i === 0 ? -18 - 7 * cos(t * 2) : 0);
    box(c, '#66321438', -50, -134, 108, 149, 6);
    box(c, ['#924129','#ff7236','#fff9ec','#ff7236','#924129'][i+2], -54, -138, 108, 149, 6);
    box(c, '#311805', -41, -119, 39, 7, 2);
    if (i === 0) box(c, '#ffc33d', -43, -81, 86, 15);
    for (let n = 0; n < 7; n++) box(c, '#472318a6', -39, -101 + 13*n, n%3 ? 77 : 53, 3, 1);
    c.restore();
  }
};

const outlier: Scene = (c, t, x, y) => {
  paper(c, fade(c, '#091b47', '#063e85'));
  grid(c, 30, '#d0deff21');
  const u = 264 + 66*x + 11*sin(t), v = 62 + 51*y + 6*cos(t * 2);
  for (let i = 0; i < 190; i++) {
    const a = i * 2.4 + .06 * t, r = Math.pow(i/190, .78);
    const px = 143 + 110*r*cos(a), py = 128 + 69*r*sin(a) + .16*(px - 143);
    const d = Math.hypot(px-u,py-v);
    if (d > 22) oval(c, i%4 ? '#a9dcff' : '#6099f3', px, py, 1.4 + i%4 * .55);
  }
  c.translate(u, v);
  c.strokeStyle = '#ffe151';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, 17 + 4*sin(t * 3), 0, tau);
  c.stroke();
  oval(c, '#ffe151', 0, 0, 7);
  for(let i=0;i<4;i++){c.rotate(PI/2);box(c,'#ffe151',23,-.75,13,1.5);}
};

const streams: Scene = (c, t, x, y) => {
  paper(c, fade(c, '#bedcff', '#f9f5e0'));
  for (let i = -4; i <= 4; i++) {
    const height = (u: number) => 120 + i*17 + (47 + y*30)*sin(u/65 + i*.29 - .6*t + x*1.7);
    c.beginPath();
    for(let u=-5;u<366;u+=2) c.lineTo(u,height(u));
    c.lineWidth = 10;
    c.strokeStyle = i === 0 ? '#ffb800' : i%2 ? '#1557b8' : '#002e72';
    c.stroke();
    for(let j=0;j<3;j++) {
      const u = ((i+4)*71 + j*130 + t*81)%390 - 15;
      oval(c, '#fffefa', u, height(u), 4);
    }
  }
};

export const scenes: Record<Exclude<Study, "bigback">, Scene> = {
  orena: invitation, microsoft: mail, remmie: vision,
  'bmc-helix': helix, bmc: search, 'rbc-data-scientist': outlier, 'rbc-data-engineer': streams,
};
