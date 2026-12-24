import {
  add, animateSway, bake, box, createRandom, crownsOf, cylinder, glass, group, instances, lathe, linear, metal,
  paint, pipe, roughen, roundedBox
} from "../models.js";
import { createSlab, createGround, createFlow, createSteam, createPylon, createCable, createTransformer, plantTrees, scatterGrass } from "./parts.js";
import { damp } from "../three-utils.js";

function createSilo(parent, x, z, height) {
  const silo = group(parent, [x, 0, z]);
  const steel = metal("#d2dadb", 0.38);
  const rings = [[0.44, 0]];
  const count = Math.round(height / 0.09);
  for (let index = 0; index < count; index += 1) rings.push([0.45, ((index + 0.25) / count) * height], [0.43, ((index + 0.75) / count) * height]);
  rings.push([0.44, height]);
  add(silo, lathe(rings, 40), steel);
  add(silo, cylinder(0.5, 0.52, 0.09, 36), paint("#a9b0aa"), [0, 0.04, 0]);
  add(silo, cylinder(0.08, 0.49, 0.28, 40), metal("#b5c0c2", 0.4), [0, height + 0.13, 0]);
  add(silo, cylinder(0.09, 0.09, 0.1, 18), metal("#8f9c9f"), [0, height + 0.3, 0]);
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    add(silo, box(0.018, height, 0.03), metal("#b5c0c2"), [Math.cos(angle) * 0.455, height / 2, Math.sin(angle) * 0.455], [0, -angle, 0]);
  }
  const ladder = group(silo, [0, 0, 0.5]);
  [-0.06, 0.06].forEach((offset) => add(ladder, box(0.014, height, 0.014), paint("#e0a52c"), [offset, height / 2, 0]));
  for (let step = 0; step < height / 0.11; step += 1) add(ladder, box(0.12, 0.012, 0.012), paint("#e0a52c"), [0, 0.08 + step * 0.11, 0]);
}

function createTruck(parent, x, z, rotation) {
  const truck = group(parent, [x, 0, z], [0, rotation, 0]);
  const red = paint("#2d7f74", { roughness: 0.4 });
  const black = paint("#23292b", { roughness: 0.9 });
  add(truck, box(1.2, 0.06, 0.3), black, [0, 0.2, 0]);
  add(truck, roundedBox(0.34, 0.42, 0.44, 0.04), red, [0.45, 0.43, 0]);
  add(truck, box(0.02, 0.16, 0.36), paint("#9fd0da", { roughness: 0.08 }), [0.625, 0.51, 0]);
  [-1, 1].forEach((side) => {
    add(truck, box(0.17, 0.14, 0.015), paint("#9fd0da", { roughness: 0.08 }), [0.48, 0.51, side * 0.222]);
    add(truck, box(0.02, 0.05, 0.07), paint("#fff2c0", { emissive: "#ffe28a", emissiveIntensity: 0.6 }), [0.625, 0.3, side * 0.15]);
    add(truck, box(0.78, 0.25, 0.025), paint("#caa35c"), [-0.18, 0.38, side * 0.22]);
  });
  add(truck, box(0.78, 0.03, 0.44), paint("#a5834a"), [-0.18, 0.25, 0]);
  add(truck, box(0.025, 0.25, 0.44), paint("#caa35c"), [-0.57, 0.38, 0]);
  const load = roughen(new THREE.IcosahedronGeometry(0.3, 2), 0.18, 2).scale(1.2, 0.55, 0.68);
  add(truck, load, paint("#b98d4d", { flatShading: true }), [-0.18, 0.46, 0]);
  [0.42, -0.2, -0.45].forEach((wheelX) => [-1, 1].forEach((side) => {
    add(truck, cylinder(0.115, 0.115, 0.09, 22), black, [wheelX, 0.115, side * 0.2], [Math.PI / 2, 0, 0]);
    add(truck, cylinder(0.055, 0.055, 0.095, 14), metal(), [wheelX, 0.115, side * 0.2], [Math.PI / 2, 0, 0]);
  }));
}

export function buildBiomass(root) {
  createGround(root, 7.8, 5);
  const trees = plantTrees(root, [["tree", -3.4, -1.9, 1.1], ["palm", -2.6, -2.05, 0.95], ["tree", 3.45, -1.95, 1], ["pine", 3.45, 1.85, 0.8]]);
  scatterGrass(root, 7.8, 5, 360, (x, z) => (Math.abs(x) < 3 && z < 1.4 && z > -1.7) || Math.abs(z - 1.75) < 0.45);
  add(root, box(6.5, 0.02, 0.72), paint("#8b9290", { roughness: 1 }), [0, 0.008, 1.75]).castShadow = false;
  for (let index = 0; index < 9; index += 1) add(root, box(0.3, 0.004, 0.035), paint("#f3f0e2"), [-2.8 + index * 0.7, 0.021, 1.75]).castShadow = false;
  createSlab(root, 5.9, 2.9, 0.06, paint("#b9bfb8", { roughness: 1 }), 0, 0.03);

  const random = createRandom(88);
  const chipColors = ["#c79a55", "#a87c42", "#d9b26c", "#8f6a3c", "#9aa04e"];
  const pile = group(root, [-2.65, 0, 0.55]);
  add(pile, roughen(new THREE.ConeGeometry(0.68, 0.62, 28, 5), 0.07, 3), paint("#b08648", { flatShading: true }), [0, 0.3, 0]);
  instances(pile, box(0.09, 0.022, 0.035), paint("#ffffff"), Array.from({ length: 260 }, () => {
    const radius = Math.sqrt(random()) * 0.68;
    const angle = random() * Math.PI * 2;
    return { position: [Math.cos(angle) * radius, 0.63 * (1 - radius / 0.7) + 0.02, Math.sin(angle) * radius], rotation: [random() * 2, random() * 6, random() * 2], color: chipColors[Math.floor(random() * 5)] };
  }));
  createTruck(root, -1.5, 1.75, 0);

  const from = new THREE.Vector3(-2.25, 0.35, 0.55);
  const to = new THREE.Vector3(-0.42, 1.72, 0.2);
  const conveyor = group(root);
  conveyor.position.copy(from).lerp(to, 0.5);
  conveyor.lookAt(to);
  const beltLength = from.distanceTo(to);
  add(conveyor, box(0.26, 0.035, beltLength), paint("#2e3638", { roughness: 0.95 }));
  [-0.15, 0.15].forEach((x) => add(conveyor, box(0.025, 0.09, beltLength), paint("#e0a52c", { roughness: 0.5 }), [x, 0, 0]));
  for (let index = 0; index < 12; index += 1) add(conveyor, cylinder(0.022, 0.022, 0.29, 10), metal(), [0, -0.035, (index / 11 - 0.5) * beltLength], [0, 0, Math.PI / 2]);
  [0.32, 0.66].forEach((ratio) => {
    const point = from.clone().lerp(to, ratio);
    [-0.12, 0.12].forEach((z) => add(root, cylinder(0.018, 0.018, point.y, 8), metal("#8f9c9f"), [point.x, point.y / 2 - 0.02, point.z + z]));
  });
  const chunks = instances(conveyor, roughen(new THREE.IcosahedronGeometry(0.055, 1), 0.3, 1), paint("#ffffff", { flatShading: true }), Array.from({ length: 24 }, (_, index) => ({ position: [0, 0, 0], color: chipColors[index % 5] })));
  const helper = new THREE.Object3D();

  createSilo(root, -1.65, -1.0, 1.6);
  createSilo(root, -0.62, -1.15, 1.85);

  const boiler = group(root, [0.25, 0, 0.05]);
  const wall = paint("#d9ddd5", { roughness: 0.7 });
  add(boiler, box(1.3, 1.8, 1.15), wall, [0, 0.93, -0.12]);
  add(boiler, box(1.42, 0.08, 1.4), paint("#38786a"), [0, 1.86, 0]);
  for (let index = 0; index < 16; index += 1) add(boiler, box(0.02, 1.76, 0.02), paint("#c2c8c0"), [-0.61 + index * 0.081, 0.93, 0.455]);
  add(boiler, cylinder(0.2, 0.12, 0.26, 4), paint("#e0a52c"), [-0.66, 1.72, 0.15], [0, Math.PI / 4, 0]);
  add(boiler, box(0.94, 0.92, 0.14), paint("#4a4f4e"), [0, 0.6, 0.45]);
  add(boiler, box(0.82, 0.8, 0.05), paint("#2b1a14", { emissive: "#ff5a1a", emissiveIntensity: 0.4 }), [0, 0.6, 0.505]);
  const fire = group(boiler, [0, 0.24, 0.56]);
  const flames = Array.from({ length: 11 }, (_, index) => {
    const outer = index < 6;
    const flame = add(fire, new THREE.ConeGeometry(outer ? 0.085 : 0.05, outer ? 0.52 : 0.34, 10).translate(0, outer ? 0.26 : 0.17, 0), new THREE.MeshBasicMaterial({ color: linear(outer ? "#ff7a1f" : "#ffd44a"), toneMapped: false, transparent: true, opacity: 0.92 }), [(outer ? index - 2.5 : (index - 8) * 1.2) * 0.125, 0, outer ? 0 : 0.05]);
    flame.castShadow = false;
    return flame;
  });
  const door = add(boiler, box(0.86, 0.84, 0.02), glass("#ffd9b8", 0.14), [0, 0.6, 0.66]);
  door.castShadow = false;

  const chimney = group(root, [0.95, 0, -1.2]);
  [["#e8ebe6", 0, 1.35], ["#cf4a3a", 1.35, 0.4], ["#e8ebe6", 1.75, 0.4], ["#cf4a3a", 2.15, 0.4], ["#e8ebe6", 2.55, 0.3]].forEach(([color, start, height]) => {
    const radiusAt = (y) => 0.2 - y * 0.028;
    add(chimney, cylinder(radiusAt(start + height), radiusAt(start), height, 28), paint(color, { roughness: 0.7 }), [0, start + height / 2, 0]);
  });
  add(chimney, new THREE.TorusGeometry(0.135, 0.02, 8, 28), metal(), [0, 2.85, 0], [Math.PI / 2, 0, 0]);
  const steam = createSteam(root, [0.95, 2.95, -1.2], 11, 0.2, 1.5, "#f4f6f4");

  const hall = group(root, [2.05, 0, -0.1]);
  add(hall, box(1.55, 0.1, 1.4), paint("#8f9a95"), [0, 0.05, 0]);
  add(hall, box(1.5, 1.15, 0.05), wall, [0, 0.65, -0.65]);
  const shell = add(hall, box(1.5, 1.12, 1.3), glass("#d9f1f3", 0.16), [0, 0.66, 0]);
  shell.castShadow = false;
  add(hall, box(1.66, 0.07, 0.75), paint("#38786a"), [0, 1.25, -0.4]);
  [[-0.75, 0.65], [0.75, 0.65]].forEach(([x, z]) => add(hall, box(0.035, 1.14, 0.035), paint("#38786a"), [x, 0.66, z]));
  const turbine = group(hall, [-0.3, 0.52, 0.1]);
  add(hall, box(1.2, 0.14, 0.4), paint("#c3c7c0"), [0, 0.17, 0.1]);
  add(turbine, cylinder(0.03, 0.03, 1.1, 14), metal(), [0.3, 0, 0], [0, 0, Math.PI / 2]);
  for (let stage = 0; stage < 5; stage += 1) {
    const disk = group(turbine, [-0.28 + stage * 0.12, 0, 0]);
    const radius = 0.13 + stage * 0.028;
    for (let blade = 0; blade < 16; blade += 1) {
      const arm = group(disk, [0, 0, 0], [(blade / 16) * Math.PI * 2, 0, 0]);
      add(arm, box(0.05, radius, 0.012), metal("#dfe6e7", 0.22), [0, radius / 2 + 0.03, 0], [0, 0.5, 0]);
    }
  }
  const generator = group(hall, [0.45, 0.52, 0.1]);
  add(generator, cylinder(0.22, 0.22, 0.46, 28), paint("#2f7d63", { roughness: 0.4, metalness: 0.2 }), [0, 0, 0], [0, 0, Math.PI / 2]);
  for (let ring = 0; ring < 6; ring += 1) add(generator, new THREE.TorusGeometry(0.224, 0.01, 8, 32), metal("#c77a3b", 0.3), [-0.17 + ring * 0.068, 0, 0], [0, Math.PI / 2, 0]);

  const steel = metal("#d5dddf", 0.25);
  const steamRoute = [[0.55, 1.9, 0.1], [0.55, 2.15, 0.1], [1.4, 2.15, 0.1], [1.5, 1.7, 0.1], [1.5, 0.78, 0.1]];
  pipe(steamRoute, 0.05, steel, root);
  const steamFlow = createFlow(root, steamRoute.map(([x, y, z]) => [x, y, z + 0.055]), 16, "#ff9d4d", 0.032);
  createTransformer(root, 3.25, 0.55, 0);
  createPylon(root, 3.3, -0.75, 2);
  createCable(root, [3.25, 0.62, 0.55], [3.05, 1.5, -0.75], 0.05);

  let travel = 0;
  let spin = 0;
  bake(root, [...crownsOf(trees), turbine, ...flames]);
  return {
    pins: [
      { at: [-2.65, 0.85, 0.55], title: "Bahan baku", text: "Serpihan kayu, sekam padi, dan ampas tebu dikeringkan dulu supaya terbakar lebih sempurna." },
      { at: [0.25, 0.62, 0.8], title: "Tungku dan ketel", text: "Panas dari tungku mendidihkan air di ketel. Hasilnya uap bertekanan tinggi." },
      { at: [1.95, 0.9, 0.35], title: "Turbin uap", text: "Uap mendorong barisan sudu sampai poros berputar cepat dan menggerakkan generator." },
      { at: [0.95, 2.6, -1.2], title: "Cerobong dan penyaring", text: "Gas buang disaring sebelum dilepas supaya debu dan abu tidak mencemari udara." }
    ],
    glow: { color: "#ff8a3c", at: [0.25, 0.6, 1.15], strength: (level, time) => level * (1.5 + Math.sin(time * 11) * 0.25) },
    update({ delta, time, level, power }) {
      travel += delta * level * 0.22;
      for (let index = 0; index < 24; index += 1) {
        const ratio = (travel + index / 24) % 1;
        helper.position.set(Math.sin(index * 4.7) * 0.07, 0.055, (ratio - 0.5) * beltLength);
        helper.rotation.set(index, index * 2, 0);
        helper.scale.setScalar(index / 24 < level ? 0.8 + (index % 3) * 0.25 : 0.0001);
        helper.updateMatrix();
        chunks.setMatrixAt(index, helper.matrix);
      }
      chunks.instanceMatrix.needsUpdate = true;
      flames.forEach((flame, index) => {
        const flicker = 0.75 + Math.sin(time * 9 + index * 1.9) * 0.2 + Math.sin(time * 15 + index) * 0.1;
        flame.scale.set(1, Math.max(flicker * level * 1.25, 0.001), 1);
      });
      spin = damp(spin, power * 11, 1.6, delta);
      turbine.rotation.x += delta * spin;
      steam(delta, Math.max(level, 0.001));
      steamFlow(delta, 0.15 + power * 0.5, power);
      animateSway(trees, time);
    }
  };
}
