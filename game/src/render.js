import { CONFIG } from './config.js';

export function render(ctx, state) {
  // Clear
  ctx.fillStyle = '#050510';
  ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

  // Stars
  ctx.fillStyle = '#ffffff';
  const starRng = (state.seed * 12345) % 67890;
  for (let i = 0; i < 100; i++) {
    const sx = (starRng * (i + 1) * 7919) % CONFIG.WIDTH;
    const sy = (starRng * (i + 1) * 7919 * 1.3) % CONFIG.HEIGHT;
    ctx.fillRect(sx, sy, 1, 1);
  }

  // Hazards
  state.world.planets.forEach(p => {
    if (p.hazard === 'Solar Flare') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 100, 0, 0.1)';
      ctx.fill();
    } else if (p.hazard === 'Nebula') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(100, 0, 255, 0.1)';
      ctx.fill();
    }
  });

  // Station
  ctx.fillStyle = '#00ffcc';
  ctx.fillRect(state.world.station.x - 10, state.world.station.y - 10, 20, 20);
  ctx.strokeStyle = '#00ffcc';
  ctx.strokeRect(state.world.station.x - 15, state.world.station.y - 15, 30, 30);

  // Planets
  state.world.planets.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.scanned ? '#555577' : '#222233';
    ctx.fill();
    if (p.scanned) {
      ctx.strokeStyle = p.visited ? '#00ff00' : '#ffff00';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText(p.name, p.x - 20, p.y + p.radius + 15);
    }
  });

  // Ship
  ctx.save();
  ctx.translate(state.ship.x, state.ship.y);
  ctx.rotate(state.ship.angle);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Scan range
  ctx.beginPath();
  ctx.arc(state.ship.x, state.ship.y, CONFIG.SCAN_RANGE, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
  ctx.stroke();

  // UI
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, 200, 100);
  ctx.fillStyle = '#00ffff';
  ctx.font = '14px monospace';
  ctx.fillText(`FUEL: ${Math.ceil(state.ship.fuel)}`, 10, 20);
  ctx.fillText(`HULL: ${Math.ceil(state.ship.integrity)}`, 10, 40);
  ctx.fillText(`SAMPLES: ${state.ship.samples}/${CONFIG.SAMPLE_GOAL}`, 10, 60);

  // Log
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(CONFIG.WIDTH - 250, 0, 250, CONFIG.HEIGHT);
  ctx.fillStyle = '#00ffcc';
  ctx.fillText('MISSION LOG', CONFIG.WIDTH - 240, 20);
  state.log.slice(-15).forEach((line, i) => {
    ctx.fillText('> ' + line, CONFIG.WIDTH - 240, 45 + i * 18);
  });

  if (state.screen === 'title') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.fillStyle = '#00ffff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VOID WANDERER', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText('W/A/S/D to Fly | Click to Target', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 10);
    ctx.fillText('Collect 5 Samples & Return Home', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 40);
    ctx.fillText('Click to Start', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 80);
    ctx.textAlign = 'left';
  } else if (state.screen === 'win') {
    ctx.fillStyle = 'rgba(0, 100, 0, 0.8)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION SUCCESS', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 20);
    ctx.font = '20px monospace';
    ctx.fillText(`SCORE: ${Math.ceil(state.ship.fuel + state.ship.integrity)}`, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 20);
    ctx.fillText('Click to Restart', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 60);
    ctx.textAlign = 'left';
  } else if (state.screen === 'lose') {
    ctx.fillStyle = 'rgba(100, 0, 0, 0.8)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.fillStyle = '#ffffff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MISSION FAILED', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 20);
    ctx.font = '20px monospace';
    ctx.fillText(state.ship.fuel <= 0 ? 'Out of Fuel' : 'Hull Breached', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 20);
    ctx.fillText('Click to Restart', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 60);
    ctx.textAlign = 'left';
  }
}
