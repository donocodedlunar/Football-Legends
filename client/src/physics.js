import * as CANNON from 'cannon-es';

// World
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });

// Materials
const groundMaterial = new CANNON.Material('ground');
const ballMaterial = new CANNON.Material('ball');

world.addContactMaterial(
  new CANNON.ContactMaterial(groundMaterial, ballMaterial, {
    restitution: 0.7,
    friction: 0.3,
  })
);

// Ground plane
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

// Player
const playerBody = new CANNON.Body({
  mass: 5,
  position: new CANNON.Vec3(0, 0.5, 5),
  fixedRotation: true,
});
playerBody.addShape(new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5)));
playerBody.linearDamping = 0.9;
world.addBody(playerBody);

function stepPhysics(dt) {
  world.step(1 / 60, dt, 3);
}

export { world, ballBody, playerBody, stepPhysics };
