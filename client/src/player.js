import * as CANNON from 'cannon-es';
import { playerBody, ballBody } from './physics.js';

const keys = { w: false, a: false, s: false, d: false };
const SPEED = 8;
const KICK_FORCE = 15;
const KICK_RANGE = 2;

let kickCallback = null;

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key in keys) keys[key] = true;
  if (key === ' ') tryKick();
});

document.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (key in keys) keys[key] = false;
});

function tryKick() {
  const dx = ballBody.position.x - playerBody.position.x;
  const dy = ballBody.position.y - playerBody.position.y;
  const dz = ballBody.position.z - playerBody.position.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (dist < KICK_RANGE) {
    const nx = dx / dist;
    const ny = dy / dist;
    const nz = dz / dist;
    const impulse = new CANNON.Vec3(
      nx * KICK_FORCE,
      Math.abs(ny) * KICK_FORCE * 0.3 + 5,
      nz * KICK_FORCE
    );
    ballBody.applyImpulse(impulse);
    if (kickCallback) kickCallback();
  }
}

function updatePlayer() {
  let vx = 0;
  let vz = 0;
  if (keys.w) vz -= SPEED;
  if (keys.s) vz += SPEED;
  if (keys.a) vx -= SPEED;
  if (keys.d) vx += SPEED;

  playerBody.velocity.x = vx;
  playerBody.velocity.z = vz;
}

function onKick(cb) {
  kickCallback = cb;
}

export { updatePlayer, onKick };
