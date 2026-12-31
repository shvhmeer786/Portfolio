// Sample the same artwork used by the project link so the two arcs and their
// small asymmetric bridges line up exactly when the particles settle.
export async function createOrenaMotion() {
  const logo = new Image();
  logo.src = '/logos/orena.svg';
  await logo.decode();
  const sample = document.createElement('canvas');
  const n = sample.width = sample.height = 168;
  const mask = sample.getContext('2d')!;
  mask.drawImage(logo, 0, 0, n, n);
  const pixels = mask.getImageData(0, 0, n, n).data;
  const { sin, cos, PI } = Math;
  const tau = PI * 2;
  const points: {
    depth: number; angle: number; r: number;
    dx: number; dy: number; vx: number; vy: number;
  }[] = [];
  for (let i = 0; i < n*n; i++) {
    if (pixels[4*i] < 125) continue;
    const x = (i%n + .5 - n/2)*1.32;
    const y = (Math.floor(i/n) + 2 - n/2)*1.32;
    // Stable variation in depth and release times keeps every cycle seamless.
    const seed = sin(i*78.233)*43758.5453;
    const depth = seed - Math.floor(seed);
    points.push({ depth, angle: Math.atan2(y,x), r: Math.hypot(x,y),
      dx:0, dy:0, vx:0, vy:0 });
  }

  let last = 0, attraction = 0;
  return (c: CanvasRenderingContext2D, time: number, mx: number, my: number, hover: boolean) => {
    const dt = Math.min(1/30, time-last);
    last = time;
    const phase = tau*time/9;
    // Hover calls the dispersed mark back under the cursor.
    attraction += (Number(hover) - attraction)*(1 - Math.exp(-6*dt));
    const sweep = (.5 - .5*cos(phase))*(1-attraction);
    c.translate(180,120);
    const light = c.createRadialGradient(0,0,0,0,0,178);
    light.addColorStop(0, '#16181b');
    light.addColorStop(.55, '#070809');
    light.addColorStop(1, '#010101');
    c.fillStyle = light;
    c.fillRect(-180,-120,360,240);

    // Silvery currents flow through the open seam in the mark.
    c.fillStyle = '#f4f7ff';
    for (let i = 0; i < 24; i++) {
      const z = i/23 - .5;
      for (let j = 0; j < 120; j++) {
        const x = (j*3 + time*12 + i*1.37)%360 - 180;
        const u = x/180;
        const edge = Math.abs(u);
        const pull = (x - mx*180)/52;
        const y = u*(32*sin(4*u - phase*2) + 65*z*cos(5*u+phase) - 16)
          + 8*sin(phase*2 + 3*u)*sweep + my*12*edge
          + attraction*(my*36 + z*20)/(1+pull*pull);
        c.globalAlpha = (.04 + .46*edge*edge)*(.68 + .32*cos(i*.6 + phase*2));
        c.fillRect(x, y, .85, .85);
      }
    }

    // Each point follows an expanding spiral, then a damped spring restores
    // the shape wherever the pointer has brushed it aside.
    for (const p of points) {
      const k = Math.max(0, (sweep - .36 - .22*p.depth)/(.64 - .22*p.depth));
      const spread = k*k*(3-2*k);
      const a = p.angle + spread*(.6 + p.depth*2.9) + .03*sin(phase*2);
      const r = p.r + spread*(12 + 32*p.depth + 8*sin(p.angle*3+phase*2));
      const x = r*cos(a)*(1 + spread*.48) + mx*10;
      const y = r*sin(a)*(.99 - spread*.32) + my*8 + 2*sin(phase*2);
      const rx = x - mx*180, ry = y - my*120;
      const distance = rx*rx + ry*ry;
      const force = hover && distance < 2200 ? (1-distance/2200)**2 * (1.3+p.depth) : 0;
      p.vx += (145*(rx*force - p.dx) - 16*p.vx)*dt;
      p.vy += (145*(ry*force - p.dy) - 16*p.vy)*dt;
      p.dx += p.vx*dt;
      p.dy += p.vy*dt;
      const shine = .5 + .5*cos(a*2 - 3*phase + p.r*.08);
      const size = (1.48 + .21*shine) * (1 - spread*(.78 - .52*p.depth));
      c.globalAlpha = (.57 + .4*shine + .03*p.depth)*(1-spread*.4);
      c.fillRect(x+p.dx-size/2, y+p.dy-size/2, size, size);
    }
  };
}
