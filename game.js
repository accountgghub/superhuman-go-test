import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
const root = document.querySelector("#game-root");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070916);
scene.fog = new THREE.FogExp2(0x080a18, 0.0038);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 650);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x8dcfff, 0x17091e, 1.5));
const sun = new THREE.DirectionalLight(0xdceeff, 2.4);
sun.position.set(-32, 54, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -75;
sun.shadow.camera.right = 75;
sun.shadow.camera.top = 75;
sun.shadow.camera.bottom = -75;
scene.add(sun);
const cyanLight = new THREE.PointLight(0x00dfff, 75, 120);
const pinkLight = new THREE.PointLight(0xff176c, 48, 100);
scene.add(cyanLight, pinkLight);
function mat(color, emissive = 0x000000, emissiveIntensity = 0.5, metalness = 0.2, roughness = 0.55) {
return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, metalness, roughness });
}
function meshBox(parent, w, h, d, x, y, z, material, cast = true) {
const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
mesh.position.set(x, y, z);
mesh.castShadow = cast;
mesh.receiveShadow = true;
parent.add(mesh);
return mesh;
}
// Environment: dark asphalt, neon avenues, lane markings, and city blocks.
const ground = new THREE.Mesh(
new THREE.PlaneGeometry(800, 800),
mat(0x121522, 0x02030a, 0.15, 0.12, 0.86)
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
ground.receiveShadow = true;
scene.add(ground);
const cyanLine = mat(0x1e8ca3, 0x00b8dc, 1.6, 0.35, 0.4);
const pinkLine = mat(0x99314f, 0xe51657, 1.35, 0.3, 0.4);
const laneMat = mat(0x94a2ad, 0x273b47, 0.5, 0.1, 0.8);
for (let i = -16; i <= 16; i++) {
const p = i * 12;
meshBox(scene, 0.09, 0.025, 800, p, -0.09, 0, i % 2 ? cyanLine : pinkLine, false);
meshBox(scene, 800, 0.025, 0.09, 0, -0.09, p, i % 2 ? pinkLine : cyanLine, false);
}
for (let p = -360; p <= 360; p += 12) {
if (Math.abs(p % 48) > 0.01) continue;
for (let z = -370; z < 370; z += 13) {
meshBox(scene, 0.12, 0.028, 5.5, p, -0.075, z, laneMat, false);
}
for (let x = -370; x < 370; x += 13) {
meshBox(scene, 5.5, 0.028, 0.12, x, -0.075, p, laneMat, false);
}
}
const buildingMats = [
mat(0x161b2a, 0x06121e, 0.45, 0.24, 0.75),
mat(0x1b1629, 0x19091b, 0.45, 0.25, 0.72),
mat(0x17202b, 0x071b26, 0.48, 0.22, 0.7)
];
const windows = [
mat(0x5ca7bb, 0x127c9b, 1.3, 0.2, 0.25),
mat(0xe883b1, 0x7d1749, 1.1, 0.15, 0.3),
mat(0xf0cd76, 0x907029, 0.9, 0.1, 0.35)
];
for (let gx = -14; gx <= 14; gx++) {
for (let gz = -14; gz <= 14; gz++) {
if (Math.random() < 0.12) continue;
const x = gx * 24 + (Math.random() - 0.5) * 5;
const z = gz * 24 + (Math.random() - 0.5) * 5;
const width = 8 + Math.random() * 5;
const depth = 8 + Math.random() * 5;
const height = 13 + Math.random() * 42;
const building = meshBox(
scene, width, height, depth, x, height / 2, z,
buildingMats[Math.floor(Math.random() * buildingMats.length)]
);
const accent = Math.random() < 0.5 ? cyanLine : pinkLine;
meshBox(scene, width + 0.12, 0.12, 0.13, x, height * 0.78, z + depth / 2 + 0.07, accent, false);
meshBox(scene, width + 0.12, 0.12, 0.13, x, height * 0.78, z - depth / 2 - 0.07, accent, false);

for (const side of [-1, 1]) {
  for (let row = 1; row < Math.floor(height / 4); row++) {
    for (let col = -1; col <= 1; col++) {
      if (Math.random() < 0.25) continue;
      meshBox(
        scene, 0.72, 1.25, 0.055,
        x + col * 2.1, row * 3.2, z + side * (depth / 2 + 0.04),
        windows[Math.floor(Math.random() * windows.length)], false
      );
    }
  }
}
building.userData.isBuilding = true;

}
}
// A sleek player car and pursuing police cruisers.
function makeCar(color, police = false) {
const car = new THREE.Group();
const bodyMat = mat(color, police ? 0x10111a : 0x06252c, 0.55, 0.62, 0.26);
const glassMat = mat(0x102032, 0x04101c, 0.45, 0.78, 0.16);
const tireMat = mat(0x080a10, 0, 0, 0.08, 0.94);
const trimMat = mat(0x485666, 0x0d2937, 0.55, 0.82, 0.24);
meshBox(car, 2.25, 0.55, 4.65, 0, 0.75, 0, bodyMat);
meshBox(car, 1.82, 0.75, 2.3, 0, 1.36, -0.28, glassMat);
meshBox(car, 2.05, 0.12, 0.9, 0, 1.06, 1.72, bodyMat);
meshBox(car, 1.95, 0.09, 0.8, 0, 1.08, -1.68, bodyMat);
// Front splitter and rear diffuser.
meshBox(car, 2.35, 0.1, 0.28, 0, 0.46, 2.28, trimMat);
meshBox(car, 1.85, 0.12, 0.28, 0, 0.44, -2.25, trimMat);
for (const x of [-1.12, 1.12]) {
for (const z of [-1.52, 1.52]) {
const wheel = new THREE.Mesh(
new THREE.CylinderGeometry(0.39, 0.39, 0.3, 20),
tireMat
);
wheel.rotation.z = Math.PI / 2;
wheel.position.set(x, 0.43, z);
wheel.castShadow = true;
car.add(wheel);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.32, 12),
    trimMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.set(x, 0.43, z);
  car.add(hub);
}

}
const headlamp = mat(0xdfffff, 0x8feaff, 3.5);
const tailLamp = mat(0xff315f, 0xff0030, 3.2);
for (const x of [-0.73, 0.73]) {
meshBox(car, 0.46, 0.15, 0.08, x, 0.83, 2.34, headlamp, false);
meshBox(car, 0.42, 0.13, 0.08, x, 0.82, -2.34, tailLamp, false);
const beam = new THREE.SpotLight(0x9deaff, 28, 36, Math.PI / 8, 0.45, 1.3);
beam.position.set(x * 0.72, 0.9, 2.25);
beam.target.position.set(x, 0.3, 18);
car.add(beam, beam.target);

}
if (police) {
meshBox(car, 1.16, 0.14, 0.32, 0, 1.86, -0.25, trimMat, false);
const red = new THREE.PointLight(0xff1744, 17, 18);
const blue = new THREE.PointLight(0x168cff, 17, 18);
red.position.set(-0.45, 2.12, -0.25);
blue.position.set(0.45, 2.12, -0.25);
car.add(red, blue);
car.userData.sirenLights = [red, blue];
} else {
// Twin forward-facing, car-mounted guns.
for (const x of [-0.55, 0.55]) {
meshBox(car, 0.17, 0.16, 0.95, x, 1.18, 2.35, trimMat);
const flash = new THREE.PointLight(0x28efff, 0, 9);
flash.position.set(x, 1.25, 3.0);
car.add(flash);
car.userData.muzzleLights ||= [];
car.userData.muzzleLights.push(flash);
}
}
scene.add(car);
return car;
}
const player = makeCar(0x13c5d0);
const cops = Array.from({ length: 3 }, (_, i) => {
const cop = makeCar(0xe0e8ed, true);
cop.position.set((i - 1) * 8, 0, -22 - i * 15);
return cop;
});
const bullets = [];
const effects = [];
const keys = {};
const clock = new THREE.Clock();
let started = false;
let speed = 0;
let heading = 0;
let health = 100;
let score = 0;
let fireTimer = 0;
let damageTimer = 0;
let elapsed = 0;
const overlay = document.querySelector("#overlay");
const startButton = document.querySelector("#start-button");
const overlayTitle = document.querySelector("#overlay-title");
const overlayCopy = document.querySelector("#overlay-copy");
const toast = document.querySelector("#toast");
const healthValue = document.querySelector("#health-value");
const healthFill = document.querySelector("#health-fill");
const scoreValue = document.querySelector("#score-value");
const wantedValue = document.querySelector("#wanted-value");
const speedValue = document.querySelector("#speed-value");
const speedFill = document.querySelector("#speed-fill");
function showStartScreen(gameOver = false) {
overlayTitle.innerHTML = gameOver ? "RUN<br><span>ENDED.</span>" : "THE CITY<br><span>IS YOURS.</span>";
overlayCopy.textContent = gameOver
? Your score: ${score.toString().padStart(6, "0")}. The city is still waiting.
: "Drive hard. Shoot straight. Don’t let the cops box you in.";
startButton.innerHTML = gameOver ? "RUN IT BACK <span>→</span>" : "START ENGINE <span>→</span>";
overlay.classList.remove("hidden");
toast.textContent = gameOver ? "PRESS START TO TRY AGAIN" : "PRESS ANY KEY TO START";
}
function startGame() {
for (const bullet of bullets) scene.remove(bullet.mesh);
bullets.length = 0;
player.position.set(0, 0, 0);
player.rotation.set(0, 0, 0);
heading = 0;
speed = 0;
health = 100;
score = 0;
elapsed = 0;
fireTimer = 0;
damageTimer = 0;
cops.forEach((cop, i) => {
cop.position.set((i - 1) * 8, 0, -22 - i * 15);
cop.rotation.set(0, 0, 0);
cop.userData.disabled = 0;
});
started = true;
overlay.classList.add("hidden");
toast.textContent = "WASD TO DRIVE  •  SPACE TO FIRE";
}
startButton.addEventListener("click", startGame);
addEventListener("keydown", event => {
const key = event.key.toLowerCase();
if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
event.preventDefault();
}
keys[key] = true;
if (!started && event.repeat === false) startGame();
});
addEventListener("keyup", event => {
keys[event.key.toLowerCase()] = false;
});
function createBullet() {
const direction = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading));
const mesh = new THREE.Mesh(
new THREE.SphereGeometry(0.13, 10, 8),
mat(0xa6fbff, 0x00eaff, 5, 0.2, 0.18)
);
mesh.position.copy(player.position).addScaledVector(direction, 3.1);
mesh.position.y = 1.32;
scene.add(mesh);
const trail = new THREE.PointLight(0x1beaff, 4, 5);
mesh.add(trail);
bullets.push({
mesh,
velocity: direction.multiplyScalar(86),
life: 1.2
});
for (const light of player.userData.muzzleLights) {
light.intensity = 16;
setTimeout(() => { light.intensity = 0; }, 60);
}
}
function makeBurst(position, color = 0xffb640) {
for (let i = 0; i < 16; i++) {
const particle = new THREE.Mesh(
new THREE.SphereGeometry(0.1 + Math.random() * 0.16, 7, 6),
mat(color, color, 2.2, 0.1, 0.35)
);
particle.position.copy(position);
scene.add(particle);
effects.push({
mesh: particle,
velocity: new THREE.Vector3(
(Math.random() - 0.5) * 15,
Math.random() * 10,
(Math.random() - 0.5) * 15
),
life: 0.45 + Math.random() * 0.6
});
}
}
function updateHud() {
const pct = Math.max(0, health);
healthValue.textContent = ${pct}%;
healthFill.style.width = ${pct}%;
healthFill.classList.toggle("low", pct < 35);
scoreValue.textContent = Math.floor(score).toString().padStart(6, "0");
const level = Math.min(5, 1 + Math.floor(elapsed / 24));
wantedValue.textContent = LEVEL 0${level};
const kmh = Math.round(Math.abs(speed) * 4.2);
speedValue.textContent = kmh.toString().padStart(3, "0");
speedFill.style.width = ${Math.min(100, kmh / 1.65)}%;
}
function damagePlayer() {
if (damageTimer > 0) return;
health = Math.max(0, health - 10);
damageTimer = 0.72;
speed *= 0.55;
makeBurst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff4468);
toast.textContent = "IMPACT — VEHICLE DAMAGED";
setTimeout(() => {
if (started) toast.textContent = "WASD TO DRIVE  •  SPACE TO FIRE";
}, 650);
if (health <= 0) {
started = false;
showStartScreen(true);
}
}
function update(dt) {
if (!started) return;
elapsed += dt;
fireTimer -= dt;
damageTimer -= dt;
const forward = keys.w || keys.arrowup;
const backward = keys.s || keys.arrowdown;
const left = keys.a || keys.arrowleft;
const right = keys.d || keys.arrowright;
const firing = keys[" "] || keys.j;
const handbrake = keys.shift;
if (forward) speed += 25 * dt;
if (backward) speed -= 19 * dt;
speed *= Math.pow(handbrake ? 0.94 : 0.989, dt * 60);
speed = THREE.MathUtils.clamp(speed, -14, 46);
const steering = (right ? 1 : 0) - (left ? 1 : 0);
if (Math.abs(speed) > 0.5) {
heading -= steering * dt * Math.min(Math.abs(speed) / 9, 2.25) * Math.sign(speed);
}
player.rotation.y = heading;
player.position.x += Math.sin(heading) * speed * dt;
player.position.z += Math.cos(heading) * speed * dt;
if (firing && fireTimer <= 0) {
createBullet();
fireTimer = 0.12;
}
const wantedLevel = Math.min(5, 1 + Math.floor(elapsed / 24));
const copSpeed = 23 + wantedLevel * 2.5;
for (const cop of cops) {
if (cop.userData.disabled > 0) {
cop.userData.disabled -= dt;
cop.rotation.z = Math.sin(elapsed * 18) * 0.18;
for (const light of cop.userData.sirenLights) light.intensity = 0.2;
continue;
}
cop.rotation.z = 0;
for (const light of cop.userData.sirenLights) {
  light.intensity = 12 + Math.sin(elapsed * 18) * 8;
}

const dx = player.position.x - cop.position.x;
const dz = player.position.z - cop.position.z;
const distance = Math.hypot(dx, dz);
const targetAngle = Math.atan2(dx, dz);
let angleDelta = Math.atan2(
  Math.sin(targetAngle - cop.rotation.y),
  Math.cos(targetAngle - cop.rotation.y)
);

cop.rotation.y += THREE.MathUtils.clamp(angleDelta, -dt * 2.7, dt * 2.7);

const catchUp = distance > 30 ? 1.18 : distance > 12 ? 1 : 0.78;
cop.position.x += Math.sin(cop.rotation.y) * copSpeed * catchUp * dt;
cop.position.z += Math.cos(cop.rotation.y) * copSpeed * catchUp * dt;

if (distance < 3.35) damagePlayer();

}
for (let i = bullets.length - 1; i >= 0; i--) {
const bullet = bullets[i];
bullet.mesh.position.addScaledVector(bullet.velocity, dt);
bullet.life -= dt;
let hit = false;
for (const cop of cops) {
  if (cop.userData.disabled > 0) continue;
  const target = cop.position.clone().add(new THREE.Vector3(0, 1, 0));
  if (bullet.mesh.position.distanceTo(target) < 2.25) {
    cop.userData.disabled = 4;
    cop.rotation.z = 0.3;
    makeBurst(target, 0xffb640);
    score += 250;
    hit = true;
    break;
  }
}

if (hit || bullet.life <= 0) {
  scene.remove(bullet.mesh);
  bullets.splice(i, 1);
}

}
for (let i = effects.length - 1; i >= 0; i--) {
const effect = effects[i];
effect.mesh.position.addScaledVector(effect.velocity, dt);
effect.velocity.y -= 12 * dt;
effect.life -= dt;
if (effect.life <= 0) {
scene.remove(effect.mesh);
effects.splice(i, 1);
}
}
score += Math.abs(speed) * dt * 0.45;
updateHud();
}
function render() {
const dt = Math.min(clock.getDelta(), 0.035);
update(dt);
const behind = new THREE.Vector3(
player.position.x - Math.sin(heading) * 10.5,
5.3,
player.position.z - Math.cos(heading) * 10.5
);
camera.position.lerp(behind, 1 - Math.pow(0.001, dt));
camera.lookAt(
player.position.x + Math.sin(heading) * 3,
1.15,
player.position.z + Math.cos(heading) * 3
);
cyanLight.position.set(player.position.x - 18, 12, player.position.z - 10);
pinkLight.position.set(player.position.x + 17, 10, player.position.z + 13);
renderer.render(scene, camera);
requestAnimationFrame(render);
}
showStartScreen();
updateHud();
render();
addEventListener("resize", () => {
camera.aspect = innerWidth / innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(innerWidth, innerHeight);
});
