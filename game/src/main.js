import { CONFIG } from './config.js';
import { generateWorld } from './world.js';
import { INPUT } from './input.js';
import { render } from './render.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.WIDTH;
canvas.height = CONFIG.HEIGHT;

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed')) || CONFIG.SEED;
const shot = params.get('shot');

let state = {
  seed,
  screen: 'title',
  world: generateWorld(seed),
  ship: {
    x: CONFIG.STATION_POS.x,
    y: CONFIG.STATION_POS.y,
    angle: 0,
    fuel: CONFIG.FUEL_MAX,
    integrity: CONFIG.INTEGRITY_MAX,
    samples: 0
  },
  target: null,
  log: ['Deep Space Scout "Voyager" online.', 'Seed: ' + seed],
  lastUpdate: 0
};

function init() {
  INPUT.init();
  requestAnimationFrame(loop);
}

function reset() {
  state.screen = 'play';
  state.world = generateWorld(state.seed);
  state.ship = {
    x: CONFIG.STATION_POS.x,
    y: CONFIG.STATION_POS.y,
    angle: 0,
    fuel: CONFIG.FUEL_MAX,
    integrity: CONFIG.INTEGRITY_MAX,
    samples: 0
  };
  state.target = null;
  state.log = ['Mission Restarted. Target: 5 Samples.'];
}

function loop(t) {
  const dt = (t - state.lastUpdate) / 16;
  state.lastUpdate = t;

  update(dt);
  render(ctx, state);

  if (shot) {
    import('./shots.js').then(m => m.autopilot(state, shot));
  }

  requestAnimationFrame(loop);
}

function update(dt) {
  if (state.screen !== 'play') {
    if (INPUT.mouse.clicked) {
      if (state.screen === 'title') reset();
      else if (state.screen === 'win' || state.screen === 'lose') reset();
      INPUT.mouse.clicked = false;
    }
    return;
  }

  // Movement
  let dx = 0, dy = 0;
  if (INPUT.keys['KeyW'] || INPUT.keys['ArrowUp']) dy -= 1;
  if (INPUT.keys['KeyS'] || INPUT.keys['ArrowDown']) dy += 1;
  if (INPUT.keys['KeyA'] || INPUT.keys['ArrowLeft']) dx -= 1;
  if (INPUT.keys['KeyD'] || INPUT.keys['ArrowRight']) dx += 1;

  if (INPUT.mouse.clicked) {
    state.target = { x: INPUT.mouse.x, y: INPUT.mouse.y };
  }

  if (dx !== 0 || dy !== 0) {
    state.target = null;
    const mag = Math.hypot(dx, dy);
    dx = (dx / mag) * CONFIG.SHIP_SPEED;
    dy = (dy / mag) * CONFIG.SHIP_SPEED;
  } else if (state.target) {
    const dist = Math.hypot(state.target.x - state.ship.x, state.target.y - state.ship.y);
    if (dist > 2) {
      dx = ((state.target.x - state.ship.x) / dist) * CONFIG.SHIP_SPEED;
      dy = ((state.target.y - state.ship.y) / dist) * CONFIG.SHIP_SPEED;
    } else {
      state.target = null;
    }
  }

  if (dx !== 0 || dy !== 0) {
    state.ship.angle = Math.atan2(dy, dx);
    state.ship.x += dx * dt;
    state.ship.y += dy * dt;
    state.ship.fuel -= CONFIG.FUEL_CONSUMPTION * dt;

    // Boundary
    state.ship.x = Math.max(0, Math.min(CONFIG.WIDTH, state.ship.x));
    state.ship.y = Math.max(0, Math.min(CONFIG.HEIGHT, state.ship.y));
  }

  // Scanning & Hazards
  state.world.planets.forEach(p => {
    const d = Math.hypot(state.ship.x - p.x, state.ship.y - p.y);
    if (d < CONFIG.SCAN_RANGE && !p.scanned) {
      p.scanned = true;
      state.log.push(`Scanned: ${p.name}`);
    }
    if (d < p.radius + 5 && !p.visited) {
      p.visited = true;
      let found = [];
      if (p.hasSample) {
        state.ship.samples++;
        found.push('Sample');
      }
      if (p.hasFuel) {
        state.ship.fuel = Math.min(CONFIG.FUEL_MAX, state.ship.fuel + 30);
        found.push('Fuel');
      }
      state.log.push(`Visited ${p.name}. Found: ${found.join(', ') || 'None'}`);
    }

    if (p.hazard && d < p.radius * 2) {
      if (p.hazard === 'Solar Flare') {
        state.ship.integrity -= 0.1 * dt;
      } else if (p.hazard === 'Nebula') {
        state.ship.fuel -= 0.1 * dt;
      }
    }
  });

  // Win condition: return home with samples
  const distToHome = Math.hypot(state.ship.x - CONFIG.STATION_POS.x, state.ship.y - CONFIG.STATION_POS.y);
  if (state.ship.samples >= CONFIG.SAMPLE_GOAL && distToHome < 20) {
    state.screen = 'win';
  }

  // Lose condition
  if (state.ship.fuel <= 0 || state.ship.integrity <= 0) {
    state.screen = 'lose';
  }
}

init();
