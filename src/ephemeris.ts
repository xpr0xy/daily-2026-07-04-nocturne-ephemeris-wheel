export type Body = {
  name: string;
  seal: string;
  period: number;
  radius: number;
  hue: string;
  mass: number;
  offset: number;
};

export type WheelState = {
  time: number;
  precession: number;
  obscura: number;
  gravity: number;
  gates: number;
  selected: number;
  frozen: boolean;
  mode: 'lunar' | 'saturnine' | 'infernal';
};

export const bodies: Body[] = [
  { name: 'luna', seal: '☾', period: 27.32, radius: 136, hue: '#d8d2bd', mass: 0.72, offset: 0.18 },
  { name: 'mercury', seal: '☿', period: 87.97, radius: 194, hue: '#b8a264', mass: 0.38, offset: 1.7 },
  { name: 'venus', seal: '♀', period: 224.7, radius: 250, hue: '#d3b46c', mass: 0.82, offset: 2.25 },
  { name: 'sol', seal: '☉', period: 365.24, radius: 312, hue: '#f2c872', mass: 1.0, offset: 3.12 },
  { name: 'mars', seal: '♂', period: 686.98, radius: 372, hue: '#b65b43', mass: 0.53, offset: 4.5 },
  { name: 'jupiter', seal: '♃', period: 4332.6, radius: 430, hue: '#c48f5c', mass: 1.28, offset: 5.1 },
  { name: 'saturn', seal: '♄', period: 10759, radius: 488, hue: '#9f8d62', mass: 1.16, offset: 5.86 },
];

export function angleFor(body: Body, state: WheelState) {
  const modeBias = state.mode === 'saturnine' ? 0.42 : state.mode === 'infernal' ? -0.31 : 0;
  const speed = (Math.PI * 2) / body.period;
  return body.offset + state.time * speed * state.precession + Math.sin(state.time / 190 + body.offset) * state.obscura * 0.018 + modeBias;
}

export function pointOn(radius: number, angle: number, cx = 800, cy = 450) {
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
}

export function gateAngle(index: number, state: WheelState) {
  return (Math.PI * 2 * index) / state.gates + state.time * 0.0008 * state.precession;
}

export function alignmentScore(state: WheelState) {
  let score = 0;
  for (let g = 0; g < state.gates; g++) {
    const ga = gateAngle(g, state);
    for (const body of bodies) {
      const delta = Math.abs(Math.atan2(Math.sin(angleFor(body, state) - ga), Math.cos(angleFor(body, state) - ga)));
      score += Math.max(0, 1 - delta / 0.28) * body.mass;
    }
  }
  return Math.round(score * 13);
}

export function buildSigilPath(state: WheelState) {
  const pts: string[] = [];
  const total = 84;
  for (let i = 0; i <= total; i++) {
    const t = (i / total) * Math.PI * 2;
    let pull = 0;
    for (const body of bodies) {
      const a = angleFor(body, state);
      pull += Math.cos(t * (body.mass + 1.4) - a * 2.0) * (body.mass * state.gravity);
    }
    const r = 182 + pull * 19 + Math.sin(t * state.gates + state.time * 0.018) * state.obscura * 1.8;
    const p = pointOn(r, t, 800, 450);
    pts.push(`${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  return pts.join(' ') + ' Z';
}

export function makeTicks(count: number, radius: number, length: number) {
  const ticks = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const p1 = pointOn(radius, a);
    const p2 = pointOn(radius - (i % 6 === 0 ? length * 1.8 : length), a);
    ticks.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, major: i % 6 === 0 });
  }
  return ticks;
}

export function conjunctions(state: WheelState) {
  const rows = [];
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = angleFor(bodies[i], state);
      const b = angleFor(bodies[j], state);
      const delta = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      if (delta < 0.22 + state.obscura * 0.002) {
        rows.push(`${bodies[i].seal}${bodies[j].seal} ${Math.round((1 - delta / 0.35) * 100)}%`);
      }
    }
  }
  return rows.slice(0, 8);
}
