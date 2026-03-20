import * as THREE from 'three';
import './style.css';
import { ballBody, playerBody, stepPhysics } from './physics.js';
import { updatePlayer } from './player.js';
import { initNetwork } from './network.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 15, 20);
camera.lookAt(0, 0, 0);

// Renderer
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;

// Lights
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
scene.add(dirLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

// Green field
const fieldGeo = new THREE.PlaneGeometry(40, 60);
const fieldMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57 });
const field = new THREE.Mesh(fieldGeo, fieldMat);
field.rotation.x = -Math.PI / 2;
field.receiveShadow = true;
scene.add(field);

// Football (brown ellipsoid)
const ballGeo = new THREE.SphereGeometry(0.5, 16, 12);
const ballMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
const ballMesh = new THREE.Mesh(ballGeo, ballMat);
ballMesh.scale.set(1, 1.3, 1);
ballMesh.castShadow = true;
scene.add(ballMesh);

// Player cube
const playerGeo = new THREE.BoxGeometry(1, 1, 1);
const playerMat = new THREE.MeshStandardMaterial({ color: 0x4444ff });
const playerMesh = new THREE.Mesh(playerGeo, playerMat);
playerMesh.castShadow = true;
scene.add(playerMesh);

// Network
initNetwork(scene);

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Game loop
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);

  const now = performance.now();
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  updatePlayer();
  stepPhysics(dt);

  // Sync meshes with physics bodies
  ballMesh.position.set(ballBody.position.x, ballBody.position.y, ballBody.position.z);
  ballMesh.quaternion.set(
    ballBody.quaternion.x,
    ballBody.quaternion.y,
    ballBody.quaternion.z,
    ballBody.quaternion.w
  );

  playerMesh.position.set(
    playerBody.position.x,
    playerBody.position.y,
    playerBody.position.z
  );

  renderer.render(scene, camera);
}

animate();
