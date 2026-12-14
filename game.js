import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080a1b);
scene.fog = new THREE.Fog(0x080a1b, 45, 180);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x79dfff, 0x17122d, 2));
const moon = new THREE.DirectionalLight(0xffffff, 2);
moon.position.set(-20, 40, 20);
scene.add(moon);
const ground = new THREE.Mesh(
new THREE.PlaneGeometry(400, 400),
new THREE.MeshStandardMaterial({ color: 0x101427, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
scene.add(ground);
function box(x, y, z, sx, sy, sz, color, emissive = 0x000000) {
const mesh = new THREE.Mesh(
new THREE.BoxGeometry(sx, sy, sz),
new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1 })
);
mesh.position.set(x, y, z);
scene.add(mesh);
return mesh;
}
// Neon road grid
for (let i = -10; i <= 10; i++) {
const laneA = box(i * 8, 0, 0, 0.08, 0.04, 400, 0x15344a, 0x073344);
const laneB = box(0, 0, i * 8, 400, 0.04, 0.08, 0x15344a, 0x073344);
}
// Simple low-poly city blocks
for (let i = 0; i < 90; i++) {
const x = (Math.random() - 0.5) * 300;
const z = (Math.random() - 0.5) * 300;
if (Math.abs(x) < 16 || Math.abs(z) < 16) continue;
const height = 5 + Math.random() * 28;
const building = box(x, height / 2, z, 5 + Math.random() * 8, height, 5 + Math.random() * 8,
i % 2 ? 0x161b38 : 0x201638, i % 2 ? 0x07152a : 0x210b2c);
building.userData.city = true;
}
function makeCar(color, police = false) {
const car = new THREE.Group();
const bodyMat = new THREE.MeshStandardMaterial({
color,
emissive: police ? 0x140010 : 0x052a40,
emissiveIntensity: 0.8,
metalness: 0.35,
roughness: 0.35
});
const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 4), bodyMat);
body.position.y = 0.7;
car.add(body);
const cabin = new THREE.Mesh(
new THREE.BoxGeometry(1.6, 0.75, 1.8),
new THREE.MeshStandardMaterial({ color: 0x11182c, metalness: 0.6, roughness: 0.2 })
);
cabin.position.set(0, 1.35, -0.25);
car.add(cabin);
for (const x of [-1.05, 1.05]) {
for (const z of [-1.25, 1.25]) {
const wheel = new THREE.Mesh(
new THREE.BoxGeometry(0.35, 0.55, 0.75),
new THREE.MeshStandardMaterial({ color: 0x08090f })
);
wheel.position.set(x, 0.42, z);
car.add(wheel);
}
}
if (police) {
const light = new THREE.Mesh(
new THREE.BoxGeometry(1.1, 0.18, 0.3),
new THREE.MeshStandardMaterial({ color: 0xff2266, emissive: 0xff0044, emissiveIntensity: 3 })
);
light.position.set(0, 1.8, -0.25);
car.add(light);
}
scene.add(car);
return car;
}
const player = makeCar(0x16d9df);
player.position.set(0, 0, 0);
const cops = [makeCar(0xf4f5ff, true), makeCar(0xf4f5ff, true)];
cops[0].position.set(-12, 0, 18);
cops[1].position.set(12, 0, 28);
const keys = {};
let started = false;
let speed = 0;
let heading = 0;
const message = document.querySelector("#message");
const status = document.querySelector("#status");
addEventListener("keydown", e => {
keys[e.key.toLowerCase()] = true;
if (!started) {
started = true;
message.style.display = "none";
}
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);
const clock = new THREE.Clock();
function animate() {
requestAnimationFrame(animate);
const dt = Math.min(clock.getDelta(), 0.04);
if (started) {
const forward = keys.w || keys.arrowup;
const backward = keys.s || keys.arrowdown;
const left = keys.a || keys.arrowleft;
const right = keys.d || keys.arrowright;
const handbrake = keys[" "];
if (forward) speed += 18 * dt;
if (backward) speed -= 14 * dt;
speed *= Math.pow(handbrake ? 0.91 : 0.985, dt * 60);
speed = THREE.MathUtils.clamp(speed, -12, 34);

const steering = (right ? 1 : 0) - (left ? 1 : 0);
if (Math.abs(speed) > 0.5) heading -= steering * dt * Math.min(Math.abs(speed) / 12, 1.8) * Math.sign(speed);

player.rotation.y = heading;
player.position.x += Math.sin(heading) * speed * dt;
player.position.z += Math.cos(heading) * speed * dt;

for (const cop of cops) {
  const dx = player.position.x - cop.position.x;
  const dz = player.position.z - cop.position.z;
  const distance = Math.hypot(dx, dz);
  const targetAngle = Math.atan2(dx, dz);
  let diff = targetAngle - cop.rotation.y;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  cop.rotation.y += THREE.MathUtils.clamp(diff, -dt * 1.7, dt * 1.7);
  cop.position.x += Math.sin(cop.rotation.y) * dt * (distance > 7 ? 12 : 4);
  cop.position.z += Math.cos(cop.rotation.y) * dt * (distance > 7 ? 12 : 4);
}

const nearest = Math.min(...cops.map(c => c.position.distanceTo(player.position)));
status.textContent = nearest < 8 ? "警察 are closing in!" : "Evade the police!";

}
const follow = new THREE.Vector3(
player.position.x - Math.sin(heading) * 9,
6,
player.position.z - Math.cos(heading) * 9
);
camera.position.lerp(follow, 1 - Math.pow(0.001, dt));
camera.lookAt(player.position.x, 1, player.position.z);
renderer.render(scene, camera);
}
animate();
addEventListener("resize", () => {
camera.aspect = innerWidth / innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(innerWidth, innerHeight);
});
