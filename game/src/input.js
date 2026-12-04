export const INPUT = {
  keys: {},
  mouse: { x: 0, y: 0, clicked: false },
  init() {
    window.addEventListener('keydown', e => this.keys[e.code] = true);
    window.addEventListener('keyup', e => this.keys[e.code] = false);
    window.addEventListener('mousemove', e => {
      const rect = document.querySelector('canvas').getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });
    window.addEventListener('mousedown', () => this.mouse.clicked = true);
    window.addEventListener('mouseup', () => this.mouse.clicked = false);
  }
};
