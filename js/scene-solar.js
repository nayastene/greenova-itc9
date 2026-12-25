import { createStage, damp, isDark } from "./three-utils.js";
import {
  add, animateSway, bake, box, createCloud, createGlow, createGrass, createHouse, createPalm, createRock, createTree, createWaterTank, crownsOf,
  cylinder, group, instances, linear, metal, paint, roundedBox, solarMaterial, turfMaterial
} from "./models.js";
import { createPole, createPowerLines } from "./energy/grid.js";
import { createWorker } from "./energy/parts.js";

const PANEL_LIMIT = 192;
const PANEL_RATIO = 0.5;

function fitGrid(count, width, length) {
  let best = { size: 0, columns: 1, rows: 1 };
  for (let columns = 1; columns <= Math.max(count, 1); columns += 1) {
    const rows = Math.ceil(count / columns);
    const size = Math.min(width / (columns * PANEL_RATIO), length / rows);
    if (size > best.size) best = { size, columns, rows };
  }
  return best;
}

function createScooter(parent, x, z, rotation) {
  const scooter = group(parent, [x, 0, z], [0, rotation, 0]);
  const body = paint("#2f8f86", { roughness: 0.3, envMapIntensity: 0.8 });
  const dark = paint("#23292b", { roughness: 0.8 });
  [-0.3, 0.31].forEach((wheelX) => {
    add(scooter, new THREE.TorusGeometry(0.095, 0.03, 10, 26), dark, [wheelX, 0.12, 0]);
    add(scooter, cylinder(0.055, 0.055, 0.05, 16), metal(), [wheelX, 0.12, 0], [Math.PI / 2, 0, 0]);
  });
  add(scooter, roundedBox(0.36, 0.16, 0.16, 0.06), body, [-0.2, 0.28, 0]);
  add(scooter, roundedBox(0.34, 0.05, 0.16, 0.02), dark, [0.06, 0.17, 0]);
  add(scooter, roundedBox(0.36, 0.07, 0.15, 0.03), paint("#5a4634"), [-0.2, 0.4, 0]);
  add(scooter, roundedBox(0.06, 0.36, 0.17, 0.025), body, [0.23, 0.33, 0], [0, 0, 0.25]);
  add(scooter, cylinder(0.014, 0.014, 0.34, 8), metal(), [0.17, 0.58, 0], [Math.PI / 2, 0, 0]);
  add(scooter, new THREE.SphereGeometry(0.045, 14, 10), paint("#fff3cf", { emissive: "#ffe7a6", emissiveIntensity: 0.4 }), [0.24, 0.5, 0]);
}

export async function createSolarScene(container, getState) {
  const stage = createStage(container, {
    label: "Rumah 3D dengan panel surya di atap. Jumlah panel mengikuti hitungan simulator.",
    position: [2.6, 6.1, 11.3],
    target: [0, 0.75, 0],
    fov: 32,
    aspect: 1.12,
    shadow: 5.5,
    onFrame: update
  });
  const { root, scene, sun: sunLight } = stage;

  await stage.breathe();
  const lawn = add(root, cylinder(3.75, 3.62, 0.26, 72), turfMaterial(3), [0, -0.13, 0]);
  lawn.castShadow = false;
  add(root, cylinder(3.6, 3.3, 0.42, 72), paint("#8a6242", { roughness: 1 }), [0, -0.46, 0]);
  add(root, cylinder(3.3, 2.7, 0.34, 72), paint("#6c4d37", { roughness: 1 }), [0, -0.83, 0]);

  const house = createHouse({ width: 3.5, depth: 2.6, wall: 1.15, pitch: 0.46 });
  house.group.position.set(-0.15, 0, -0.55);
  root.add(house.group);
  const { slope, width: roofWidth, length: roofLength } = house.roof;

  await stage.breathe();
  const tank = createWaterTank();
  tank.scale.setScalar(1.35);
  tank.position.set(2.35, 0, -1.55);
  root.add(tank);

  const stone = paint("#c9ccc2", { roughness: 1 });
  for (let index = 0; index < 7; index += 1) add(root, cylinder(0.2, 0.21, 0.04, 9), stone, [-0.15 + Math.sin(index * 1.4) * 0.09, 0.015, 1.05 + index * 0.36], [0, index, 0]);
  add(root, box(1.15, 0.03, 1.5), paint("#b4b9b0", { roughness: 1 }), [1.65, 0.012, 1.75]);
  createScooter(root, 1.62, 1.7, 1.25);

  const meter = group(root, [0.95, 0, 1.22]);
  add(meter, roundedBox(0.3, 0.4, 0.09, 0.03), paint("#eef2ef", { roughness: 0.4 }), [0, 0.86, 0]);
  add(meter, roundedBox(0.19, 0.1, 0.02, 0.008), paint("#12332c", { emissive: "#4fd8a0", emissiveIntensity: 0.7 }), [0, 0.93, 0.045]);
  const dial = group(meter, [0, 0.79, 0.055]);
  add(dial, new THREE.TorusGeometry(0.05, 0.008, 8, 28), metal("#8b9799"));
  const needle = add(dial, box(0.008, 0.045, 0.008), paint("#d4483a"), [0, 0.018, 0]);
  const pointer = group(dial);
  pointer.add(needle);
  add(meter, cylinder(0.014, 0.014, 0.75, 8), metal("#8b9799"), [0, 0.38, -0.01]);

  const battery = group(root, [-1.4, 0, 0.98]);
  add(battery, roundedBox(0.46, 0.72, 0.2, 0.05, 4), paint("#f4f6f4", { roughness: 0.35 }), [0, 0.4, 0]);
  add(battery, box(0.5, 0.05, 0.26), paint("#a9b0aa"), [0, 0.025, 0]);
  const cells = [0, 1, 2, 3].map((index) => add(battery, roundedBox(0.2, 0.055, 0.015, 0.006), paint("#58d69a", { emissive: "#3fe08f", emissiveIntensity: 1 }), [0, 0.26 + index * 0.085, 0.103]));

  await stage.breathe();
  const trees = [[-2.85, -1.5, 1.35, createTree], [-3.05, 0.35, 0.85, createTree], [2.85, 0.3, 1.05, createPalm], [-1.6, -2.75, 1.1, createTree]].map(([x, z, size, create], index) => {
    const tree = create(size, index + 6);
    tree.position.set(x, 0, z);
    root.add(tree);
    return tree;
  });
  [[-2.5, 1.7, 0.17], [2.55, 2.05, 0.13], [-2.25, 1.95, 0.11]].forEach(([x, z, size], index) => {
    const rock = createRock(size, index + 2);
    rock.position.set(x, 0.02, z);
    root.add(rock);
  });
  await stage.breathe();
  createGrass(root, 420, 77, (random) => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 3.55;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const blocked = (Math.abs(x + 0.15) < 1.95 && Math.abs(z + 0.55) < 1.6) || (Math.abs(x + 0.15) < 0.35 && z > 0.8) || (Math.abs(x - 1.65) < 0.65 && Math.abs(z - 1.75) < 0.85);
    return blocked ? null : [x, 0, z];
  });
  const petals = ["#f2b705", "#e2607a", "#ffffff"].map((color) => paint(color));
  for (let index = 0; index < 20; index += 1) {
    const angle = 0.75 + index * 0.084;
    add(root, new THREE.IcosahedronGeometry(0.045, 1), petals[index % 3], [Math.cos(angle) * 3.35, 0.1, Math.sin(angle) * 3.35]);
  }
  await stage.breathe();
  bake(root, [...crownsOf(trees), pointer, ...cells]);

  const holder = group(slope, [0, 0.13, 0]);
  const blank = Array.from({ length: PANEL_LIMIT }, () => ({ position: [0, 0, 0] }));
  const frames = instances(holder, box(1, 0.05, 1), metal("#dfe5e8", 0.35), blank);
  const faceGeometry = new THREE.PlaneGeometry(0.94, 0.965);
  faceGeometry.rotateX(-Math.PI / 2);
  const faces = instances(holder, faceGeometry, solarMaterial(), blank);
  faces.castShadow = false;
  const helper = new THREE.Object3D();
  const states = Array.from({ length: PANEL_LIMIT }, () => ({ size: 0, x: 0, z: 0, scale: 0 }));
  let layoutKey = "";
  let changeAge = 0;

  root.updateMatrixWorld(true);
  const onRoof = (x, y, z) => root.worldToLocal(slope.localToWorld(new THREE.Vector3(x, y, z))).toArray();
  const edge = roofLength / 2;
  const flow = createPowerLines(root, [
    [{ path: [onRoof(-0.1, 0.1, 0), onRoof(-0.9, 0.1, 0), onRoof(-1.22, 0.1, 0.06), onRoof(-1.25, 0.1, 0.35), onRoof(-1.25, 0.1, edge - 0.06), onRoof(-1.25, 0.03, edge + 0.05), [-1.4, 1.02, 1.03], [-1.4, 0.76, 0.98]] }],
    [{ path: [[-1.16, 0.2, 1.0], [-1.06, 0.05, 1.12], [-0.9, 0.05, 1.25], [0.0, 0.055, 1.27], [0.75, 0.05, 1.26], [0.92, 0.1, 1.24], [0.95, 0.4, 1.22], [0.95, 0.66, 1.23]] }]
  ]);
  const pole = createPole(root, [2.72, 0, 1.3], 2.15, -1.2, true);
  const gridLine = createPowerLines(root, [[[pole.hooks[0], [1.06, 1.05, 1.24], 0.16]]]);
  const outdoorUnit = group(root, [1.83, 0.62, -0.2], [0, Math.PI / 2, 0]);
  add(outdoorUnit, roundedBox(0.52, 0.36, 0.2, 0.025), paint("#f4f6f4", { roughness: 0.4 }));
  add(outdoorUnit, cylinder(0.14, 0.14, 0.01, 28), paint("#39474a"), [-0.08, 0, 0.102], [Math.PI / 2, 0, 0]);
  const fan = group(outdoorUnit, [-0.08, 0, 0.112]);
  [0, 1, 2, 3].forEach((index) => add(fan, box(0.24, 0.035, 0.004), paint("#8b9799"), [0, 0, 0], [0, 0, (index * Math.PI) / 4]));
  [-0.18, 0.18].forEach((x) => add(outdoorUnit, box(0.03, 0.03, 0.24), metal("#8b9799"), [x, -0.195, -0.02]));
  const resident = createWorker(root, [-0.72, 0.02, 1.85], 0.4, "#4aa8cf", 2.1);

  const sun = group(scene);
  const disc = add(sun, new THREE.SphereGeometry(0.5, 30, 20), new THREE.MeshBasicMaterial({ color: linear("#ffcf3f"), toneMapped: false }));
  disc.castShadow = false;
  const halo = createGlow(linear("#fff0b8"), 3.2);
  sun.add(halo);
  sun.position.set(2.4, 2.95, -5);
  const dayColor = linear("#ffcf3f");
  const moonColor = linear("#e9edda");
  let night = isDark() ? 1 : 0;

  const clouds = [[-3.9, 2.9, -5, 1.1], [1.4, 3.2, -4.4, 0.85], [3.6, 2.4, -4.4, 0.75]].map(([x, y, z, size]) => {
    const cloud = createCloud(size);
    cloud.position.set(x, y, z);
    scene.add(cloud);
    return { cloud, x, size };
  });

  function layoutPanels({ installed, maximum }) {
    const { size, columns } = fitGrid(Math.max(Math.min(maximum, PANEL_LIMIT), 4), roofWidth - 0.3, roofLength - 0.3);
    const panelSize = Math.min(size, 0.98);
    const count = Math.min(installed, PANEL_LIMIT);
    const rows = Math.ceil(count / columns);
    states.forEach((state, index) => {
      const row = Math.floor(index / columns);
      const inRow = Math.min(columns, count - row * columns);
      state.visible = index < count;
      if (!state.visible) return;
      state.targetX = ((index % columns) - (inRow - 1) / 2) * panelSize * PANEL_RATIO;
      state.targetZ = (row - (rows - 1) / 2) * panelSize;
      state.panelSize = panelSize;
      if (state.size < 0.02) Object.assign(state, { x: state.targetX, z: state.targetZ, scale: panelSize });
    });
  }

  function updatePanels(delta) {
    const state = getState();
    const key = `${state.installed}-${state.maximum}`;
    if (key !== layoutKey) {
      layoutKey = key;
      changeAge = 0;
      layoutPanels(state);
    }
    changeAge += delta;
    states.forEach((item, index) => {
      const ready = changeAge > Math.min(index * 0.035, 0.7);
      if (ready) item.size = damp(item.size, item.visible ? 1 : 0, 8, delta);
      if (item.visible) {
        item.x = damp(item.x, item.targetX, 9, delta);
        item.z = damp(item.z, item.targetZ, 9, delta);
        item.scale = damp(item.scale, item.panelSize, 9, delta);
      }
      const size = item.size < 0.01 ? 0.0001 : item.size;
      const lift = (1 - item.size) * 0.7;
      helper.position.set(item.x, lift, item.z);
      helper.rotation.set((1 - item.size) * -0.8, 0, 0);
      helper.scale.set(item.scale * PANEL_RATIO * 0.93 * size, size, item.scale * 0.95 * size);
      helper.updateMatrix();
      frames.setMatrixAt(index, helper.matrix);
      helper.position.y += 0.028;
      helper.updateMatrix();
      faces.setMatrixAt(index, helper.matrix);
    });
    frames.instanceMatrix.needsUpdate = true;
    faces.instanceMatrix.needsUpdate = true;
  }

  let brightness = 0.5;
  let coverage = 0;
  stage.addPin(group(slope, [roofWidth * 0.36, 0.35, -roofLength * 0.2]), { title: "Panel di atap", text: "Satu panel berdaya 550 Wp dan luasnya sekitar 2,6 m². Saat luas atap berubah, ukuran panel di gambar ikut menyesuaikan skalanya." });
  stage.addPin(group(root, [-1.4, 1.0, 1.0]), { title: "Baterai", text: "Garis hijau menunjukkan seberapa besar kebutuhanmu yang terpenuhi. Baterai menyimpan listrik siang untuk dipakai malam hari." });
  stage.addPin(group(root, [0.95, 1.28, 1.25]), { title: "Meteran listrik", text: "Kalau listrik dari atap belum cukup, sisanya dibeli dari jaringan. Lihat titik kuning di kabel yang datang dari tiang." });

  function update(delta, time, realDelta) {
    const state = getState();
    updatePanels(realDelta);
    brightness = damp(brightness, state.sunLevel, 4, realDelta);
    coverage = damp(coverage, Math.min(state.coverage, 1), 4, realDelta);
    sun.scale.setScalar(0.72 + brightness * 0.42);
    night = damp(night, isDark() ? 1 : 0, 4, realDelta);
    disc.material.color.copy(dayColor).lerp(moonColor, night);
    halo.material.opacity = (0.35 + brightness * 0.65) * (1 - night * 0.75);
    sunLight.intensity *= 0.78 + brightness * 0.3;
    clouds.forEach(({ cloud, x, size }, index) => {
      cloud.position.x = x + Math.sin(time * 0.12 + index * 2) * 0.7 - brightness * (index === 1 ? 1.2 : 0);
      cloud.scale.setScalar(size * (1.35 - brightness * 0.55));
    });
    flow(delta, state.installed ? 0.2 + coverage * 0.8 : 0);
    gridLine(delta, Math.max(1 - coverage, 0));
    fan.rotation.z -= delta * 7;
    resident.worker.rotation.y = 0.4 + Math.sin(time * 0.6) * 0.35;
    resident.swing(time * 0.35, 0.25);
    pointer.rotation.z = 1.9 - coverage * 3.8 + Math.sin(time * 3) * 0.03;
    cells.forEach((cell, index) => {
      cell.scale.x = damp(cell.scale.x, coverage > index / 4 + 0.02 ? 1 : 0.25, 7, realDelta);
      cell.visible = cell.scale.x > 0.27;
    });
    house.windowGlass.emissiveIntensity = coverage * 0.9;
    animateSway(trees, time);
  }

  stage.finish();
  return stage;
}
