<template>
  <main class="machine" :class="`mode-${state.mode}`" @keydown="onKey" tabindex="-1">
    <section class="rack-label" aria-label="instrument label">
      <span class="plate">NOCTURNE EPHEMERIS WHEEL</span>
      <span class="subplate">synthetic planetary constraint engine · public math only · {{ verdict }}</span>
    </section>

    <svg class="wheel" viewBox="0 0 1600 900" role="img" aria-labelledby="wheelTitle wheelDesc" preserveAspectRatio="xMidYMid meet">
      <title id="wheelTitle">Nocturne ephemeris wheel</title>
      <desc id="wheelDesc">A brass black-lacquer astrolabe with animated planetary rings, gate teeth, and a harmonic sigil path.</desc>
      <defs>
        <radialGradient id="lacquer" cx="50%" cy="48%" r="68%">
          <stop offset="0%" stop-color="#1c1812" />
          <stop offset="58%" stop-color="#090907" />
          <stop offset="100%" stop-color="#020202" />
        </radialGradient>
        <linearGradient id="brass" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#7b6536" />
          <stop offset="38%" stop-color="#e0bd6a" />
          <stop offset="72%" stop-color="#6b542a" />
          <stop offset="100%" stop-color="#2f291a" />
        </linearGradient>
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="10" flood-color="#000" flood-opacity="0.72" />
        </filter>
        <pattern id="knurl" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0 L0 18" stroke="#d8bc72" stroke-width="2" opacity="0.22" />
        </pattern>
      </defs>

      <rect width="1600" height="900" fill="#050504" />
      <rect x="0" y="0" width="1600" height="900" fill="url(#lacquer)" />
      <g opacity="0.24">
        <path v-for="scratch in scratches" :key="scratch" :d="scratch" stroke="#d2b575" stroke-width="1" fill="none" />
      </g>

      <g class="left-ledger" filter="url(#shadow)">
        <rect x="58" y="145" width="246" height="600" rx="32" />
        <text x="94" y="198">CONJUNCTION TAPE</text>
        <g v-for="(row, i) in tapeRows" :key="row + i">
          <rect :x="90" :y="230 + i * 54" width="178" height="34" rx="8" />
          <text :x="106" :y="253 + i * 54" class="tape-text">{{ row }}</text>
        </g>
        <path :d="`M96 682 C156 ${635 - state.obscura * 3} 208 ${730 - state.gravity * 12} 264 680`" class="needle" />
        <text x="93" y="714" class="tiny">alignment score {{ score }}</text>
      </g>

      <g class="instrument" filter="url(#shadow)">
        <circle cx="800" cy="450" r="412" class="outer-disc" />
        <circle cx="800" cy="450" r="384" class="knurl-ring" />
        <circle cx="800" cy="450" r="544" class="halo" />
        <g class="ticks">
          <line v-for="(tick, i) in ticks" :key="i" :x1="tick.x1" :y1="tick.y1" :x2="tick.x2" :y2="tick.y2" :class="{ major: tick.major }" />
        </g>
        <circle cx="800" cy="450" r="324" class="equator" />
        <circle cx="800" cy="450" r="236" class="inner-ring" />
        <path :d="sigilPath" class="sigil" />
        <path :d="sigilPath" class="sigil-hot" />

        <g class="gate-teeth">
          <g v-for="g in gateIndices" :key="g" :transform="gateTransform(g)">
            <path d="M0 -536 L18 -488 L-18 -488 Z" />
            <text y="-462">{{ g + 1 }}</text>
          </g>
        </g>

        <g v-for="(body, i) in bodies" :key="body.name" class="orbit">
          <circle cx="800" cy="450" :r="body.radius" />
          <line :x1="800" :y1="450" :x2="bodyPoint(i).x" :y2="bodyPoint(i).y" />
          <g :transform="`translate(${bodyPoint(i).x}, ${bodyPoint(i).y})`" :class="{ selected: state.selected === i }">
            <circle :r="state.selected === i ? 24 : 18" :fill="body.hue" />
            <circle r="31" class="body-aura" />
            <text y="8">{{ body.seal }}</text>
          </g>
        </g>
        <circle cx="800" cy="450" r="78" class="hub" />
        <text x="800" y="440" class="hub-mark">{{ selectedBody.seal }}</text>
        <text x="800" y="478" class="hub-read">{{ selectedBody.name }} {{ selectedAngle }}°</text>
      </g>

      <g class="right-register" filter="url(#shadow)">
        <rect x="1296" y="176" width="236" height="548" rx="28" />
        <text x="1330" y="226">STATE REGISTER</text>
        <text x="1330" y="282" class="register-big">{{ score }}</text>
        <text x="1330" y="316" class="tiny">gate pressure</text>
        <text x="1330" y="372" class="readline">mode {{ state.mode }}</text>
        <text x="1330" y="420" class="readline">gates {{ state.gates }}</text>
        <text x="1330" y="468" class="readline">precession {{ state.precession.toFixed(2) }}</text>
        <text x="1330" y="516" class="readline">obscura {{ state.obscura }}</text>
        <text x="1330" y="564" class="readline">gravity {{ state.gravity.toFixed(2) }}</text>
        <path :d="meterPath" class="meter" />
        <circle :cx="1414 + Math.cos(meterAngle) * 68" :cy="642 + Math.sin(meterAngle) * 68" r="8" class="meter-dot" />
      </g>
    </svg>

    <section class="controls" aria-label="embedded brass wheel controls">
      <label class="dial">
        <span>precession</span>
        <input type="range" min="0.45" max="3.4" step="0.05" v-model.number="state.precession" />
        <output>{{ state.precession.toFixed(2) }}×</output>
      </label>
      <label class="dial">
        <span>obscura</span>
        <input type="range" min="0" max="18" step="1" v-model.number="state.obscura" />
        <output>{{ state.obscura }}</output>
      </label>
      <label class="dial">
        <span>gravity</span>
        <input type="range" min="0.45" max="2.2" step="0.05" v-model.number="state.gravity" />
        <output>{{ state.gravity.toFixed(2) }}</output>
      </label>
      <label class="dial">
        <span>gate teeth</span>
        <input type="range" min="5" max="13" step="1" v-model.number="state.gates" />
        <output>{{ state.gates }}</output>
      </label>
      <button class="key" @click="cycleMode">mode {{ state.mode }}</button>
      <button class="key" @click="state.frozen = !state.frozen">{{ state.frozen ? 'release' : 'clamp' }} time</button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, reactive } from 'vue';
import { angleFor, alignmentScore, bodies, buildSigilPath, conjunctions, gateAngle, makeTicks, pointOn, type WheelState } from './ephemeris';

const state = reactive<WheelState>({
  time: 316,
  precession: 1.35,
  obscura: 9,
  gravity: 1.22,
  gates: 9,
  selected: 6,
  frozen: false,
  mode: 'saturnine',
});

const ticks = makeTicks(144, 410, 18);
const scratches = Array.from({ length: 72 }, (_, i) => {
  const a = i * 1.91;
  const r = 210 + (i * 47) % 380;
  const p = pointOn(r, a, 800, 450);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)} q${(Math.sin(i) * 40).toFixed(1)} ${(Math.cos(i * 0.7) * 18).toFixed(1)} ${(Math.cos(i) * 76).toFixed(1)} ${(Math.sin(i * 1.3) * 34).toFixed(1)}`;
});

let raf = 0;
let last = performance.now();
function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) state.time += dt * 34;
  raf = requestAnimationFrame(tick);
}

onMounted(() => {
  raf = requestAnimationFrame(tick);
});

onBeforeUnmount(() => cancelAnimationFrame(raf));

const gateIndices = computed(() => Array.from({ length: state.gates }, (_, i) => i));
const sigilPath = computed(() => buildSigilPath(state));
const score = computed(() => alignmentScore(state));
const tapeRows = computed(() => {
  const rows = conjunctions(state);
  const fallback = ['☾♄ 61%', '☿☉ 43%', '♀♃ 37%', '♂♄ 29%'];
  return (rows.length ? rows : fallback).concat(['seal drift', 'no public data', 'synthetic only']).slice(0, 8);
});
const selectedBody = computed(() => bodies[state.selected]);
const selectedAngle = computed(() => Math.round(((angleFor(selectedBody.value, state) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) * 180 / Math.PI));
const verdict = computed(() => (score.value > 170 ? 'high conjunction' : score.value > 90 ? 'usable omen' : 'cold machinery'));
const meterAngle = computed(() => -Math.PI * 0.85 + Math.min(1, score.value / 210) * Math.PI * 1.7);
const meterPath = computed(() => 'M1346 642 A68 68 0 0 1 1482 642');

function bodyPoint(i: number) {
  return pointOn(bodies[i].radius, angleFor(bodies[i], state));
}

function gateTransform(i: number) {
  return `translate(800 450) rotate(${gateAngle(i, state) * 180 / Math.PI})`;
}

function cycleMode() {
  state.mode = state.mode === 'lunar' ? 'saturnine' : state.mode === 'saturnine' ? 'infernal' : 'lunar';
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') state.selected = (state.selected + 1) % bodies.length;
  if (event.key === 'ArrowLeft') state.selected = (state.selected + bodies.length - 1) % bodies.length;
  if (event.key === ' ') {
    event.preventDefault();
    state.frozen = !state.frozen;
  }
  if (event.key.toLowerCase() === 'm') cycleMode();
}
</script>
