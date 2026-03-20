import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import * as CANNON from 'cannon-es';

// --- Express + Socket.io ---
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: 'http://localhost:5173' },
});

// --- Physics World (server is authoritative for the ball) ---
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });

const groundMaterial = new CANNON.Material('ground');
const ballMaterial = new CANNON.Material('ball');

world.addContactMaterial(
  new CANNON.ContactMaterial(groundMaterial, ballMaterial, {
    restitution: 0.7,
    friction: 0.3,
  })
);

// Ground
const groundBody = new CANNON.Body({ mass: 0, material: groundMaterial });
groundBody.addShape(new CANNON.Plane());
groundBody.quaternion.setFromEulerAngles(-Math.PI / 2, 0, 0);
world.addBody(groundBody);

// Ball
const ballBody = new CANNON.Body({
  mass: 1,
  position: new CANNON.Vec3(0, 5, 0),
  material: ballMaterial,
});
ballBody.addShape(new CANNON.Sphere(0.5));
ballBody.linearDamping = 0.3;
world.addBody(ballBody);

// --- Players ---
const players = new Map();

// --- Socket.io ---
io.on('connection', (socket) => {
  console.log('Player connected:', socket.id);
  players.set(socket.id, { id: socket.id, position: { x: 0, y: 0.5, z: 5 } });

  socket.on('playerInput', (data) => {
    const player = players.get(socket.id);
    if (player) {
      player.position = data.position;
    }
  });

  socket.on('kickBall', (data) => {
    const player = players.get(socket.id);
    if (!player) return;

    const dx = ballBody.position.x - player.position.x;
    const dz = ballBody.position.z - player.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 3) {
      const impulse = new CANNON.Vec3(
        data.direction.x * 15,
        5,
        data.direction.z * 15
      );
      ballBody.applyImpulse(impulse);
    }
  });

  socket.on('disconnect', () => {
    console.log('Player disconnected:', socket.id);
    players.delete(socket.id);
    io.emit('playerLeft', socket.id);
  });
});

// --- Physics loop at 60Hz ---
setInterval(() => {
  world.step(1 / 60);
}, 1000 / 60);

// --- Broadcast game state at 20Hz ---
setInterval(() => {
  io.emit('ballUpdate', {
    position: {
      x: ballBody.position.x,
      y: ballBody.position.y,
      z: ballBody.position.z,
    },
    velocity: {
      x: ballBody.velocity.x,
      y: ballBody.velocity.y,
      z: ballBody.velocity.z,
    },
  });

  io.emit('playersUpdate', Array.from(players.values()));
}, 50);

// --- Start server ---
const PORT = 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
