export const CONFIG = Object.freeze({
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540,
  MAX_DELTA_TIME: 0.05, // Clamp frame delta (seconds) to avoid physics jumps on tab switch
  GRID_SIZE: 40,
  COLORS: {
    background: '#111827',
    grid: '#1e293b',
    player: '#38bdf8',
    playerOutline: '#0284c7',
    playerAccent: '#f8fafc',
  },
  PLAYER: {
    size: 36,
    speed: 280,
  },
});
