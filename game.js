import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050611);
scene.fog = new THREE.FogExp2(0x08091a, 0.0038);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x8dcfff, 0x17091e, 1.7));
const keyLight = new THREE.DirectionalLight(0xd8efff, 2.2);
keyLight.position.set(-25, 45, 20);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
scene.add(keyLight);
const cyanGlow = new THREE.PointLight(0x00d9ff, 30, 65);
cyanGlow.position.set(-8, 9, -10);
scene.add(cyanGlow);
const pinkGlow = new THREE.PointLight(0xff126e, 24, 55);
pinkGlow.position.set(12, 8, 10);
scene.add(pinkGlow);
const ground = new THREE.Mesh(
new THREE.PlaneGeometry(500, 500),
new THREE.MeshStandardMaterial({ color: 0x10121e, roughness: 0.88, metalness: 0.12 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.receiveShadow = true;
scene.add(ground);
function material(color, emissive = 0x000000, intensity = 0.5, metalness = 0.2, roughness = 0.5) {
return new THREE.MeshStandardMaterial({
color, emissive, emissiveIntensity: intensity, metalness, roughness
});
}
function makeBox(parent, size, pos, mat, cast = true) {
const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
mesh.position.set(...pos);
mesh.castShadow = cast;
mesh.receiveShadow = true;
parent.add(mesh);
return mesh;
}
// City blocks and glowing street lines
const roadMat = material(0x13202b, 0x052a38, 0.65);
const neonCyan = material(0x12d9ff, 0x00aaff, 2);
const neonPink = material(0xff287f, 0xe9005b, 1.8);
for (let i = -12; i <= 12; i++) {
const p = i * 12;
const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.045, 500), roadMat);
vertical.position.set(p, -0.04, 0);
scene.add(vertical);
const horizontal = new THREE.Mesh(new THREE.BoxGeometry(500, 0.045, 0.10), roadMat);
horizontal.position.set(0, -0.04, p);
scene.add(horizontal);
}
for (let i = -12; i <= 12; i += 2) {
const p = i * 12;
const v = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 500), i % 4 ? neonCyan : neonPink);
v.position.set(p, -0.01, 0);
scene.add(v);
const h = new THREE.Mesh(new THREE.BoxGeometry(500, 0.035, 0.045), i % 4 ? neonPink : neonCyan);
h.position.set(0, -0.01, p);
scene.add(h);
}
for (let i = 0; i < 140; i++) {
const x = (Math.random() - 0.5) * 380;
const z = (Math.random() - 0.5) * 380;
if (Math.abs(x % 24) < 7 || Math.abs(z % 24) < 7) continue;
const h = 9 + Math.random() * 42;
const width = 7 + Math.random() * 8;
const depth = 7 + Math.random() * 8;
const baseColor = i % 2 ? 0x151b31 : 0x21162c;
const building = makeBox(
scene, [width, h, depth], [x, h / 2, z],
material(baseColor, i % 2 ? 0x071c32 : 0x24091b, 0.45, 0.25, 0.8)
);
const trimMat = i % 2 ? neonCyan : neonPink;
for (const side of [-1, 1]) {
const strip = new THREE.Mesh(
new THREE.BoxGeometry(width + 0.1, 0.12, 0.12),
trimMat
);
strip.position.set(x, h * 0.72, z + side * (depth / 2 + 0.05));
scene.add(strip);
}
for (let row = 0; row < Math.floor(h / 4); row++) {
for (let col = -1; col <= 1; col++) {
if (Math.random() < 0.27) continue;
const window = new THREE.Mesh(
new THREE.BoxGeometry(0.75, 1.25, 0.06),
material(0x9feaff, 0x28bfff, 1.2)
);
window.position.set(x + col * 2.1, 2.5 + row * 3.2, z + depth / 2 + 0.04);
scene.add(window);
}
}
building.userData.city = true;
}
function makeCar({ color, police = false }) {
const car = new THREE.Group();
const bodyMat = material(
color, police ? 0x180010 : 0x06303b, 0.6, 0.55, 0.3
);
const glassMat = material(0x15273b, 0x062039, 0.45, 0.7, 0.18);
makeBox(car, [2.35, 0.64, 4.55], [0, 0.76, 0], bodyMat);
makeBox(car, [1.72, 0.86, 2.15], [0, 1.45, -0.24], glassMat);
makeBox(car, [2.08, 0.16, 1.08], [0, 1.15, 1.54], bodyMat);
const tireMat = material(0x080b12, 0x000000, 0, 0.05, 0.92);
for (const x of [-1.18, 1.18]) {
for (const z of [-1.43, 1.43]) {
const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16), tireMat);
wheel.rotation.z = Math.PI / 2;
wheel.position.set(x, 0.45, z);
wheel.castShadow = true;
car.add(wheel);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.30, 12),
    material(0x8ca3b8, 0x16465b, 0.6, 0.8, 0.25)
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.set(x, 0.45, z);
  car.add(hub);
}

}
const headlightMat = material(0xd8fbff, 0x80eaff, 3);
for (const x of [-0.78, 0.78]) {
const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), headlightMat);
lamp.position.set(x, 0.85, 2.29);
car.add(lamp);
const light = new THREE.PointLight(0x8ceeff, 5, 23);
light.position.set(x, 0.9, 2.4);
car.add(light);

}
const tailMat = material(0xff244d, 0xff0030, 3);
for (const x of [-0.82, 0.82]) {
makeBox(car, [0.46, 0.14, 0.08], [x, 0.85, -2.31], tailMat, false);
}
if (police) {
makeBox(car, [1.12, 0.16, 0.34], [0, 1.96, -0.22],
material(0x31384b, 0x000000, 0.2), false);
const red = new THREE.PointLight(0xff1744, 17, 16);
red.position.set(-0.4, 2.25, -0.22);
car.add(red);
const blue = new THREE.PointLight(0x168cff, 17, 16);
blue.position.set(0.4, 2.25, -0.22);
car.add(blue);
} else {
// Twin forward-facing car guns
const gunMat = material(0x374659, 0x073947, 0.7, 0.82, 0.26);
for (const x of [-0.58, 0.58]) {
makeBox(car, [0.18, 0.18, 1.1], [x, 1.35, 2.37], gunMat);
const muzzle = new THREE.PointLight(0x00eaff, 0, 8);
muzzle.position.set(x, 1.35, 3.0);
car.add(muzzle);
car.userData.muzzles ||= [];
car.userData.muzzles.push(muzzle);
}
}
scene.add(car);
return car;
}
const player = makeCar({ color: 0x12cfe0 });
const policeCars = [
makeCar({ color: 0xe5eaf1, police: true }),
makeCar({ color: 0xe5eaf1, police: true }),
makeCar({ color: 0xe5eaf1, police: true })
];
policeCars[0].position.set(-10, 0, -22);
policeCars[1].position.set(11, 0, -36);
policeCars[2].position.set(0, 0, -50);
const bullets = [];
const particles = [];
const keys = {};
const clock = new THREE.Clock();
let started = false;
let speed = 0;
let heading = 0;
let health = 100;
let score = 0;
let fireCooldown = 0;
let damageCooldown = 0;
const message = document.querySelector("#message");
const status = document.querySelector("#status");
function createBullet() {
const direction = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
const bullet = new THREE.Mesh(
new THREE.SphereGeometry(0.17, 10, 8),
material(0x8dffff, 0x00eaff, 4, 0.2, 0.2)
);
bullet.position.copy(player.position).addScaledVector(direction, 3.4);
bullet.position.y = 1.45;
bullet.userData.velocity = direction.multiplyScalar(72);
bullet.userData.life = 1.2;
scene.add(bullet);
bullets.push(bullet);
}
function burst(position, color = 0xffb52e) {
for (let i = 0; i < 12; i++) {
const particle = new THREE.Mesh(
new THREE.SphereGeometry(0.12 + Math.random() * 0.12, 6, 6),
material(color, color, 2)
);
particle.position.copy(position);
particle.userData.velocity = new THREE.Vector3(
(Math.random() - 0.5) * 12,
Math.random() * 9,
(Math.random() - 0.5) * 12
);
particle.userData.life = 0.5 + Math.random() * 0.6;
scene.add(particle);
particles.push(particle);
}
}
function endGame() {
started = false;
message.innerHTML = CAR WRECKED<br><small>Score: ${score} · Press any key to restart</small>;
message.style.display = "grid";
}
function startGame() {
player.position.set(0, 0, 0);
player.rotation.set(0, 0, 0);
heading = 0;
speed = 0;
health = 100;
score = 0;
policeCars.forEach((car, i) => {
car.position.set((i - 1) * 9, 0, -22 - i * 13);
car.rotation.set(0, 0, 0);
car.userData.disabled = 0;
});
started = true;
message.style.display = "none";
}
addEventListener("keydown", event => {
keys[event.key.toLowerCase()] = true;
if (!started) startGame();
});
addEventListener("keyup", event => keys[event.key.toLowerCase()] = false);
function animate() {
requestAnimationFrame(animate);
const dt = Math.min(clock.getDelta(), 0.04);
if (started) {
const forward = keys.w || keys.arrowup;
const backward = keys.s || keys.arrowdown;
const left = keys.a || keys.arrowleft;
const right = keys.d || keys.arrowright;
const shooting = keys[" "] || keys.j;
const handbrake = keys.shift;
if (forward) speed += 22 * dt;
if (backward) speed -= 18 * dt;

speed *= Math.pow(handbrake ? 0.94 : 0.988, dt * 60);
speed = THREE.MathUtils.clamp(speed, -14, 42);

const turn = (right ? 1 : 0) - (left ? 1 : 0);
if (Math.abs(speed) > 0.6) {
  heading -= turn * dt * Math.min(Math.abs(speed) / 10, 2.1) * Math.sign(speed);
}

player.rotation.y = heading;
player.position.x += Math.sin(heading) * speed * dt;
player.position.z += Math.cos(heading) * speed * dt;

fireCooldown -= dt;
damageCooldown -= dt;

if (shooting && fireCooldown <= 0) {
  createBullet();
  fireCooldown = 0.13;
  for (const muzzle of player.userData.muzzles) {
    muzzle.intensity = 12;
    setTimeout(() => muzzle.intensity = 0, 55);
  }
}

for (const cop of policeCars) {
  if (cop.userData.disabled > 0) {
    cop.userData.disabled -= dt;
    cop.rotation.z = Math.sin(performance.now() * 0.02) * 0.16;
    continue;
  }
  cop.rotation.z = 0;

  const dx = player.position.x - cop.position.x;
  const dz = player.position.z - cop.position.z;
  const distance = Math.hypot(dx, dz);
  const target = Math.atan2(dx, dz);
  let diff = Math.atan2(Math.sin(target - cop.rotation.y), Math.cos(target - cop.rotation.y));

  const pressure = distance > 36 ? 19 : distance > 15 ? 24 : 28;
  cop.rotation.y += THREE.MathUtils.clamp(diff, -dt * 2.3, dt * 2.3);
  cop.position.x += Math.sin(cop.rotation.y) * dt * pressure;
  cop.position.z += Math.cos(cop.rotation.y) * dt * pressure;

  if (distance < 3.2 && damageCooldown <= 0) {
    health -= 12;
    damageCooldown = 0.8;
    speed *= 0.56;
    burst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff455d);
    status.textContent = `CAR DAMAGE: ${Math.max(0, health)}%`;
    if (health <= 0) endGame();
  }
}

for (let i = bullets.length - 1; i >= 0; i--) {
  const bullet = bullets[i];
  bullet.position.addScaledVector(bullet.userData.velocity, dt);
  bullet.userData.life -= dt;
  let hit = false;

  for (const cop of policeCars) {
    if (cop.userData.disabled > 0) continue;
    if (bullet.position.distanceTo(cop.position.clone().add(new THREE.Vector3(0, 1, 0))) < 2.15) {
      cop.userData.disabled = 4;
      burst(cop.position.clone().add(new THREE.Vector3(0, 1, 0)));
      hit = true;
      score += 100;
      break;
    }
  }

  if (hit || bullet.userData.life <= 0) {
    scene.remove(bullet);
    bullets.splice(i, 1);
  }
}

for (let i = particles.length - 1; i >= 0; i--) {
  const p = particles[i];
  p.position.addScaledVector(p.userData.velocity, dt);
  p.userData.velocity.y -= 12 * dt;
  p.userData.life -= dt;
  if (p.userData.life <= 0) {
    scene.remove(p);
    particles.splice(i, 1);
  }
}

score += Math.max(0, Math.floor(Math.abs(speed) * dt / 2));
const activeCops = policeCars.filter(c => c.userData.disabled <= 0).length;
if (health > 0) {
  status.textContent = `HEALTH ${health}% · SCORE ${score} · POLICE ${activeCops}`;
}

}
const behind = new THREE.Vector3(
player.position.x - Math.sin(heading) * 10,
5.2,
player.position.z - Math.cos(heading) * 10
);
camera.position.lerp(behind, 1 - Math.pow(0.001, dt));
camera.lookAt(
player.position.x + Math.sin(heading) * 3,
1.2,
player.position.z + Math.cos(heading) * 3
);
cyanGlow.position.set(player.position.x - 14, 9, player.position.z - 10);
pinkGlow.position.set(player.position.x + 14, 8, player.position.z + 10);
renderer.render(scene, camera);
}
animate();
addEventListener("resize", () => {
camera.aspect = innerWidth / innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(innerWidth, innerHeight);
});
