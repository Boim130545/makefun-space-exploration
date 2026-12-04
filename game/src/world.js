import { CONFIG } from './config.js';
import { Random } from './random.js';

export function generateWorld(seed) {
  const rng = new Random(seed);
  const planets = [];
  const sites = [
    'Ice Moon', 'Gas Giant', 'Asteroid Belt', 'Ancient Ruin',
    'Volcanic Planet', 'Crystal Desert', 'Bio-luminescent Jungle',
    'Abandoned Outpost', 'Wormhole Echo', 'Metallic Core',
    'Plasma Cloud', 'Obsidian Spire'
  ];

  for (let i = 0; i < CONFIG.PLANET_COUNT; i++) {
    let x, y;
    do {
      x = rng.range(50, CONFIG.WIDTH - 50);
      y = rng.range(50, CONFIG.HEIGHT - 50);
    } while (Math.hypot(x - CONFIG.STATION_POS.x, y - CONFIG.STATION_POS.y) < 100);

    planets.push({
      id: i,
      x, y,
      name: sites[i % sites.length],
      scanned: false,
      visited: false,
      hasSample: rng.next() > 0.3,
      hasFuel: rng.next() > 0.5,
      hazard: rng.next() > 0.8 ? (rng.next() > 0.5 ? 'Solar Flare' : 'Nebula') : null,
      radius: rng.range(10, 25)
    });
  }

  return {
    planets,
    station: CONFIG.STATION_POS
  };
}
