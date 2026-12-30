'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const columns = 15;
const rows = 12;
const gap = 1.4;
const separation = 4;
const width = 2 * columns + separation;
const stride = Math.ceil(columns * rows / 8);
const frameCount = window.clockFrames.length / stride;
const epoch = Date.UTC(2026, 11, 29);
let timer;

function drawFrame(index, offset, step) {
  const start = ((index % frameCount + frameCount) % frameCount) * stride;
  const radius = 0.42 * step;
  for (let i = 0; i < columns * rows; i++) {
    const byte = window.clockFrames.charCodeAt(start + (i >> 3));
    if (!(byte & (1 << (i & 7)))) continue;
    const row = Math.floor(i / columns);
    const x = (offset + i % columns + 0.5) * step;
    const y = (row + 0.5 + (row >= rows / 2 ? gap : 0)) * step;
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
  }
}

function paint(ms) {
  const step = canvas.width / width;
  const elapsed = ms - epoch;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  ctx.beginPath();
  drawFrame(Math.floor(elapsed / 60000), 0, step);
  // SECONDS starts halfway through the sequence, as in the original edition.
  drawFrame(Math.floor(elapsed / 1000) + frameCount / 2, columns + separation, step);
  ctx.fill();
  const time = new Date(ms).toISOString().slice(11, 19);
  canvas.setAttribute('aria-label', 'MINUTES SECONDS ' + time + ' UTC');
}

function tick() {
  const now = Date.now();
  paint(now);
  timer = setTimeout(tick, 1000 - now % 1000 + 1);
}

function resume() {
  clearTimeout(timer);
  if (document.hidden) return;
  const step = Math.ceil(canvas.clientWidth * devicePixelRatio / width);
  canvas.width = width * step;
  canvas.height = Math.round((rows + gap) * step);
  tick();
}

document.addEventListener('visibilitychange', resume);
window.addEventListener('resize', resume);
window.addEventListener('pageshow', resume);
window.addEventListener('pagehide', () => clearTimeout(timer));
resume();
