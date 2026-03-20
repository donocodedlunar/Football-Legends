import { io } from 'socket.io-client';
import * as THREE from 'three';
import { ballBody, playerBody } from './physics.js';
import { onKick } from './player.js';

const socket = io('http://localhost:3000');
const remotePlayers = new Map();

let scene = null;
let sendInterval = null;

function initNetwork(threeScene) {
  scene = threeScene;

  socket.on('connect', () => {
    console.log('Connected:', socket.id);
  });

  // Receive authoritative ball state from server
  socket.on('ballUpdate', (data) => {
    ballBody.position.set(data.position.x, data.position.y, data.position.z);
    ballBody.velocity.set(data.velocity.x, data.velocity.y, data.velocity.z);
  });

  // Receive other players' positions
  socket.on('playersUpdate', (players) => {
    const activeIds = new Set();
    for (const p of players) {
      if (p.id === socket.id) continue;
      activeIds.add(p.id);

      if (!remotePlayers.has(p.id)) {
        const geo = new THREE.BoxGeometry(1, 1, 1);
        const mat = new THREE.MeshStandardMaterial({ color: 0xff4444 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        scene.add(mesh);
        remotePlayers.set(p.id, mesh);
      }
      const mesh = remotePlayers.get(p.id);
      mesh.position.set(p.position.x, p.position.y, p.position.z);
    }

    // Remove disconnected players
    for (const [id, mesh] of remotePlayers) {
      if (!activeIds.has(id)) {
        scene.remove(mesh);
        remotePlayers.delete(id);
      }
    }
  });

  socket.on('playerLeft', (id) => {
    const mesh = remotePlayers.get(id);
    if (mesh) {
      scene.remove(mesh);
      remotePlayers.delete(id);
    }
  });

  // Send player position at ~20Hz
  sendInterval = setInterval(() => {
    socket.emit('playerInput', {
      position: {
        x: playerBody.position.x,
        y: playerBody.position.y,
        z: playerBody.position.z,
      },
    });
  }, 50);

  // Send kick events to server
  onKick(() => {
    const dx = ballBody.position.x - playerBody.position.x;
    const dz = ballBody.position.z - playerBody.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz) || 1;
    socket.emit('kickBall', {
      direction: { x: dx / dist, z: dz / dist },
    });
  });
}

export { socket, initNetwork };
