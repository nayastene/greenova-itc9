import {
  add, animateSway, bake, box, createGlow, createHouse, createRandom, createSolarPanel, crownsOf, cylinder, group,
  linear, metal, paint, pipe, rod, roundedBox, solarMaterial
} from "../models.js";
import { createPole, createPowerLines } from "./grid.js";
import { createGround, createFlow, createWorker, plantTrees, scatterGrass } from "./parts.js";

export function buildSolar(root) {
  createGround(root);
  const trees = plantTrees(root, [["tree", -2.3, -1.95, 1.05], ["pine", -1.55, -2.1, 0.95], ["tree", 3.2, -1.75, 1], ["palm", 3.1, 1.7, 0.85]]);
  scatterGrass(root, 7.4, 5, 420, (x, z) => (x < 1.1 && x > -3.4 && Math.abs(z - 0.45) < 1.5) || (x > 1.2 && x < 3.4 && z > -1.6 && z < 0.7));

  const surface = solarMaterial();
  const steel = metal("#aab5b8", 0.4);
  const rows = [-0.35, 1.2].map((z) => {
    const row = group(root, [-1.15, 0.74, z]);
    add(row, cylinder(0.032, 0.032, 3.9, 12), steel, [0, -0.07, 0], [0, 0, Math.PI / 2]);
    for (let index = 0; index < 5; index += 1) {
      const panel = createSolarPanel(0.72, 1.18, surface);
      panel.position.x = (index - 2) * 0.76;
      row.add(panel);
    }
    [-1.52, 0, 1.52].forEach((x) => {
      add(root, box(0.055, 0.7, 0.075), steel, [-1.15 + x, 0.33, z]);
      add(root, cylinder(0.065, 0.065, 0.06, 14), paint("#46575a"), [-1.15 + x, 0.66, z], [0, 0, Math.PI / 2]);
      add(root, cylinder(0.1, 0.12, 0.06, 14), paint("#a9b0aa"), [-1.15 + x, 0.02, z]);
    });
    return row;
  });

  const inverter = group(root, [1.42, 0, 1.25]);
  add(inverter, box(0.56, 0.07, 0.4), paint("#a9b0aa"), [0, 0.03, 0]);
  add(inverter, roundedBox(0.46, 0.78, 0.28, 0.035), paint("#eff3f1", { roughness: 0.45 }), [0, 0.46, 0]);
  add(inverter, roundedBox(0.22, 0.13, 0.02, 0.008), paint("#12332c", { emissive: "#4fd8a0", emissiveIntensity: 0.6 }), [0, 0.67, 0.145]);
  const led = add(inverter, new THREE.SphereGeometry(0.018, 10, 8), paint("#7dffb8", { emissive: "#3dff94", emissiveIntensity: 2 }), [0.16, 0.54, 0.142]);
  for (let slot = 0; slot < 6; slot += 1) add(inverter, box(0.28, 0.012, 0.012), paint("#8fa09b"), [0, 0.2 + slot * 0.035, 0.143]);

  const house = createHouse({ width: 1.9, depth: 1.5, wall: 0.85 });
  house.group.position.set(2.35, 0, -0.55);
  house.group.rotation.y = -0.12;
  root.add(house.group);

  const wire = paint("#26302f", { roughness: 0.6 });
  [-0.35, 1.2].forEach((z) => {
    rod(root, [-3.0, 0.62, z - 0.03], [0.72, 0.62, z - 0.03], 0.009, wire);
    [-1.52, 0, 1.52].forEach((x) => {
      add(root, box(0.11, 0.15, 0.06), paint("#d9ddd5"), [-1.15 + x, 0.4, z + 0.065]);
      add(root, new THREE.SphereGeometry(0.009, 8, 6), paint("#7dffb8", { emissive: "#3dff94", emissiveIntensity: 1.4 }), [-1.15 + x, 0.44, z + 0.098]);
    });
    [-1, 1].forEach((side) => rod(root, [-1.15 + side * 1.52, 0.1, z], [-1.15 + side * 0.9, 0.6, z], 0.012, steel, 6));
  });
  const robot = group(rows[1], [0, 0.075, 0]);
  add(robot, roundedBox(0.13, 0.07, 1.22, 0.02), paint("#f2f4f1", { roughness: 0.4 }));
  add(robot, box(0.05, 0.02, 1.1), paint("#2f7565"), [0, 0.042, 0]);
  const brush = add(robot, cylinder(0.035, 0.035, 1.14, 12), paint("#3b8fc4", { flatShading: true }), [0.085, -0.02, 0], [Math.PI / 2, 0, 0]);
  [[1.75, 0.62], [1.95, 0.85], [2.05, 1.12], [2.3, 1.36], [2.6, 1.52]].forEach(([x, z], index) => add(root, cylinder(0.12, 0.125, 0.025, 9), paint("#b8bbb0", { flatShading: true }), [x + 0.55, 0.01, z], [0, index, 0]));
  const technician = createWorker(root, [0.98, 0, 1.6], 1.2, "#f08a24", 1.45);

  const poles = [[1.05, -1.9], [-3.3, -2.05]].map(([x, z]) => createPole(root, [x, 0, z], 1.75, Math.PI / 2));
  const meter = [1.45, 0.72, 0.02];
  add(root, box(0.02, 0.16, 0.12), paint("#eef1ee"), [1.41, 0.62, 0.0], [0, -0.12, 0]);
  add(root, cylinder(0.04, 0.04, 0.02, 18), paint("#8fc3cf", { roughness: 0.1 }), [1.395, 0.64, 0.0], [0, 0, Math.PI / 2]);
  const exportLine = createPowerLines(root, [
    [[meter, poles[0].hooks[1], 0.02]],
    poles[0].hooks.map((hook, index) => [hook, poles[1].hooks[index], 0.12])
  ]);

  const route = [[-1.15, 0.03, 1.75], [0.6, 0.03, 1.78], [1.42, 0.03, 1.55]];
  const routeHome = [[1.62, 0.03, 1.25], [2.2, 0.03, 1.1], [2.55, 0.03, 0.4]];
  const cableMaterial = paint("#26383a", { roughness: 0.6 });
  pipe(route, 0.028, cableMaterial, root);
  pipe(routeHome, 0.028, cableMaterial, root);
  const flowIn = createFlow(root, route.map(([x, y, z]) => [x, y + 0.015, z]), 12, "#ffc928", 0.042);
  const flowOut = createFlow(root, routeHome.map(([x, y, z]) => [x, y + 0.015, z]), 8, "#58e0a0", 0.042);

  const sunBall = group(root);
  const core = add(sunBall, new THREE.SphereGeometry(0.46, 32, 24), new THREE.MeshBasicMaterial({ color: linear("#ffc62e"), toneMapped: false }));
  core.castShadow = false;
  const halo = createGlow(linear("#ffe9a3"), 2.9);
  sunBall.add(halo);
  const rays = group(sunBall);
  for (let index = 0; index < 12; index += 1) {
    const arm = group(rays, [0, 0, 0], [0, 0, (index / 12) * Math.PI * 2]);
    const ray = add(arm, new THREE.ConeGeometry(0.045, 0.24, 8), core.material, [0, 0.7, 0]);
    ray.castShadow = false;
  }

  const photons = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 1), new THREE.MeshBasicMaterial({ color: linear("#ffcc33"), toneMapped: false }), 54);
  photons.frustumCulled = false;
  root.add(photons);
  const random = createRandom(17);
  const targets = Array.from({ length: 54 }, () => [-1.15 + (random() - 0.5) * 3.6, 0.8, (random() > 0.5 ? -0.35 : 1.2) + (random() - 0.5) * 0.8, random()]);
  const helper = new THREE.Object3D();
  const goal = new THREE.Vector3();
  let travel = 0;

  bake(root, [...crownsOf(trees), robot, brush, ...technician.moving, sunBall, core, rays, led, ...rows]);
  return {
    pins: [
      { at: [-1.15, 1.05, 1.2], title: "Sel surya", text: "Tiap kotak biru adalah sel silikon. Saat terkena cahaya, elektron di dalamnya bergerak dan menimbulkan arus DC." },
      { at: [1.42, 1.05, 1.25], title: "Inverter", text: "Alat ini mengubah arus searah (DC) dari panel menjadi arus bolak-balik (AC) yang dipakai alat rumah tangga." },
      { at: [2.35, 1.95, -0.55], title: "Rumah", text: "Listrik AC menyalakan lampu dan alat lain. Turunkan cahayanya, lalu lihat jendela rumah ikut meredup." },
      { at: [1.05, 1.95, -1.9], title: "Jaringan listrik", text: "Kelebihan listrik dari atap bisa disalurkan keluar lewat tiang ini saat matahari sedang terik." }
    ],
    update({ delta, time, level, power }) {
      const swing = Math.sin(time * 0.16) * 0.55;
      sunBall.position.set(Math.sin(swing) * 3.2 - 0.3, 3.85 + Math.cos(swing) * 0.35, -1.5);
      sunBall.scale.setScalar(0.72 + level * 0.32);
      halo.material.opacity = level;
      core.material.color.copy(linear("#8d99a0")).lerp(linear("#ffc62e"), Math.min(level * 1.8, 1));
      rays.rotation.z = time * 0.2;
      rays.scale.setScalar(0.75 + level * 0.3);
      rows.forEach((row) => { row.rotation.set(0.42, 0, 0); });
      travel += delta * 0.42;
      targets.forEach(([x, y, z, start], index) => {
        const ratio = (travel + start) % 1;
        goal.set(x, y, z);
        helper.position.copy(sunBall.position).lerp(goal, ratio);
        helper.scale.setScalar(index / targets.length < level ? Math.max(Math.min(ratio * 5, (1 - ratio) * 9, 1), 0.001) : 0.0001);
        helper.updateMatrix();
        photons.setMatrixAt(index, helper.matrix);
      });
      photons.instanceMatrix.needsUpdate = true;
      flowIn(delta, 0.12 + power * 0.4, power);
      flowOut(delta, 0.16 + power * 0.5, power);
      house.windowGlass.emissiveIntensity = power * 1.5;
      house.lamp.emissiveIntensity = power * 2;
      exportLine(delta, Math.max(power - 0.35, 0) / 0.65);
      robot.position.x = Math.sin(time * 0.35) * 1.72;
      brush.rotation.y = time * 9;
      technician.worker.rotation.y = 1.2 + Math.sin(time * 0.7) * 0.2;
      led.material.emissiveIntensity = power > 0.05 ? 1.4 + Math.sin(time * 5) : 0;
      animateSway(trees, time);
    }
  };
}
