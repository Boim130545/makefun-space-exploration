export function autopilot(state, shot) {
  if (shot === 'start') {
    state.screen = 'title';
  } else if (shot === 'play') {
    state.screen = 'play';
    state.ship.x = 200;
    state.ship.y = 200;
    state.ship.fuel = 75;
    state.ship.samples = 2;
    state.world.planets[0].scanned = true;
    state.world.planets[0].visited = true;
    state.log.push('Autopilot: Exploring sector...');
  } else if (shot === 'end') {
    state.screen = 'win';
    state.ship.samples = 5;
    state.ship.fuel = 45;
  }
}
