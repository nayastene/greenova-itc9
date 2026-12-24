import {
  add, animateSway, bake, box, createPine, createRandom, createRock, createTree, crownsOf, cylinder, flowTexture, glass, group,
  metal, paint, pipe, roundedBox, waterMaterial
} from "../models.js";
import { createFlow, createPylon } from "./parts.js";
import { damp } from "../three-utils.js";

export function buildHydro(root) {
  const concrete = paint("#c3c7c0", { roughness: 0.9 });
  const darkConcrete = paint("#9ea59f", { roughness: 0.9 });
  const rock = paint("#847b6d", { flatShading: true, roughness: 1 });
  const grass = paint("#64a344", { roughness: 0.95 });
  const depth = 2.7;

  const extrude = (points, material, thickness = depth, z = -depth / 2) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return add(root, new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }), material, [0, 0, z]);
  };

  extrude([[-3.8, -0.8], [3.8, -0.8], [3.8, -0.3], [2.6, -0.34], [1.9, -0.42], [-3.8, -0.3]], paint("#6c4d37", { flatShading: true }));
  extrude([[-3.8, -0.3], [-0.75, -0.3], [-0.75, 0.02], [-1.8, 0.05], [-2.7, 0.3], [-3.8, 0.42]], paint("#937250", { flatShading: true }));
  extrude([[-1.05, -0.3], [1.0, -0.3], [0.9, 0.3], [0.12, 2.35], [0.12, 2.75], [-0.62, 2.75], [-0.62, 2.3], [-0.78, 1.2]], concrete);
  add(root, box(0.86, 0.07, depth + 0.06), darkConcrete, [-0.25, 2.78, 0]);
  for (let index = 0; index < 9; index += 1) {
    [-0.62, 0.12].forEach((x) => add(root, box(0.03, 0.18, 0.03), darkConcrete, [x, 2.9, -1.28 + index * 0.32]));
  }
  [-0.62, 0.12].forEach((x) => add(root, box(0.035, 0.03, depth), darkConcrete, [x, 2.99, 0]));

  const lake = add(root, box(3.12, 1.98, depth - 0.02), waterMaterial("#1f86a5", 0.66), [-2.22, 1.32, 0]);
  lake.castShadow = false;
  const lakeTop = add(root, new THREE.PlaneGeometry(3.12, depth), waterMaterial("#2a92b0", 0.9), [-2.22, 2.312, 0], [-Math.PI / 2, 0, 0]);
  lakeTop.castShadow = false;
  const river = add(root, box(1.92, 0.44, depth - 0.02), waterMaterial("#1f86a5", 0.72), [2.82, -0.1, 0]);
  river.castShadow = false;
  const riverTop = add(root, new THREE.PlaneGeometry(1.92, depth), waterMaterial("#2a92b0", 0.9), [2.82, 0.125, 0], [-Math.PI / 2, 0, 0]);
  riverTop.castShadow = false;

  const ridge = [[-3.8, 2.75], [-3.1, 3.05], [-2.3, 2.95], [-1.4, 3.3], [-0.5, 3.2], [0.3, 3.35], [1.1, 2.95], [1.7, 2.35], [2.4, 2.05], [3.1, 1.45], [3.8, 1.2]];
  const back = -depth / 2;
  extrude([[-3.8, -0.8], [3.8, -0.8], ...[...ridge].reverse()], rock, 1.5, back - 1.5);
  extrude([...ridge.map(([x, y]) => [x, y - 0.02]), ...[...ridge].reverse().map(([x, y]) => [x, y + 0.14])], grass, 1.56, back - 1.53);
  const random = createRandom(41);
  for (let index = 0; index < 26; index += 1) {
    const x = (random() - 0.5) * 7;
    const top = ridge.reduce((best, point) => (Math.abs(point[0] - x) < Math.abs(best[0] - x) ? point : best))[1];
    const stone = createRock(0.12 + random() * 0.2, index + 1);
    stone.position.set(x, random() * (top - 0.3), back + 0.01);
    stone.scale.z = 0.4;
    root.add(stone);
  }
  const trees = [["pine", -3.2, 3.12, -2.1, 0.8], ["tree", -2.5, 3.08, -2.35, 0.85], ["pine", -1.6, 3.32, -2.0, 1], ["pine", -1.05, 3.36, -2.4, 0.8], ["tree", 0.1, 3.42, -2.1, 0.9], ["pine", 0.75, 3.3, -2.35, 0.95], ["tree", 2.05, 2.3, -1.9, 0.65]].map(([kind, x, y, z, size], index) => {
    const tree = (kind === "pine" ? createPine : createTree)(size, index + 5);
    tree.position.set(x, y, z);
    root.add(tree);
    return tree;
  });

  const front = depth / 2;
  const face = front + 0.14;
  const route = [[-0.86, 1.05, face], [-0.35, 0.98, face], [0.2, 0.55, face], [0.75, 0.02, face], [1.32, -0.02, face]];
  const tunnel = pipe(route, 0.2, paint("#39535c", { side: THREE.BackSide }), root);
  tunnel.castShadow = false;
  const tube = pipe(route, 0.215, glass("#a9e2f0", 0.36), root);
  tube.castShadow = false;
  [0.04, 0.3, 0.56, 0.82].forEach((ratio) => {
    const point = tube.userData.curve.getPointAt(ratio);
    const direction = tube.userData.curve.getTangentAt(ratio);
    const ring = add(root, new THREE.TorusGeometry(0.22, 0.025, 10, 30), metal("#9aa9ad"), point.toArray());
    ring.lookAt(point.clone().add(direction));
  });
  const flow = createFlow(root, route, 46, "#4cc4ea", 0.062);
  const outflow = createFlow(root, [[1.5, -0.12, front], [2.1, -0.16, front + 0.02], [3.7, -0.1, front + 0.02]], 22, "#9be4f5", 0.05);

  const gate = group(root, [-0.92, 1.05, front - 0.02]);
  add(gate, box(0.05, 1.8, 0.5), metal("#7d8a8d", 0.5), [0, 0.95, -0.02]);
  const door = add(gate, box(0.045, 0.46, 0.44), paint("#e08a2c", { metalness: 0.3, roughness: 0.5 }), [-0.035, 0, 0.03]);
  add(root, roundedBox(0.34, 0.26, 0.36, 0.03), paint("#2f6e62"), [-0.72, 2.95, front - 0.35]);

  const station = group(root, [1.48, 0, 0]);
  add(station, box(1.02, 0.75, depth), concrete, [0, -0.0, -0.28]);
  add(station, box(1.0, 1.12, depth - 0.75), paint("#e9e2d2"), [0, 0.93, -0.36]);
  add(station, box(1.14, 0.08, depth - 0.3), paint("#38786a"), [0, 1.53, -0.2]);
  for (let index = 0; index < 5; index += 1) add(station, box(0.02, 0.32, 0.22), paint("#8fc3cf", { emissive: "#ffd27a", emissiveIntensity: 0.5, roughness: 0.1 }), [0.505, 1.05, -1.2 + index * 0.38]);
  const room = add(station, box(0.98, 1.06, 0.66), glass("#d9f1f3", 0.2), [0, 0.94, 0.94]);
  room.castShadow = false;
  [-0.49, 0.49].forEach((x) => add(station, box(0.035, 1.1, 0.035), paint("#38786a"), [x, 0.94, 1.27]));
  add(station, box(1.0, 0.06, 0.66), darkConcrete, [0, 0.4, 0.94]);

  const steel = metal("#cfd8da", 0.25);
  const wheel = group(station, [0, 0.02, front - 0.05]);
  add(wheel, cylinder(0.12, 0.16, 0.24, 24), steel);
  add(wheel, new THREE.TorusGeometry(0.31, 0.025, 10, 40), metal("#e0a63a", 0.35), [0, 0.09, 0], [Math.PI / 2, 0, 0]);
  add(wheel, new THREE.TorusGeometry(0.29, 0.02, 10, 40), metal("#e0a63a", 0.35), [0, -0.1, 0], [Math.PI / 2, 0, 0]);
  for (let index = 0; index < 12; index += 1) {
    const arm = group(wheel, [0, 0, 0], [0, (index / 12) * Math.PI * 2, 0]);
    add(arm, roundedBox(0.19, 0.2, 0.014, 0.006), metal("#e0a63a", 0.35), [0.215, 0, 0], [0, 0.55, 0.25]);
  }
  add(wheel, cylinder(0.035, 0.035, 0.78, 16), steel, [0, 0.45, 0]);
  const rotor = group(wheel, [0, 0.8, 0]);
  add(rotor, cylinder(0.2, 0.2, 0.2, 28), metal("#8b979a", 0.35));
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    add(rotor, box(0.05, 0.18, 0.08), paint(index % 2 ? "#cf4a3a" : "#3b6fc4"), [Math.cos(angle) * 0.215, 0, Math.sin(angle) * 0.215], [0, -angle, 0]);
  }
  const coils = group(station, [0, 0.82, front - 0.05]);
  for (let index = 0; index < 14; index += 1) {
    const angle = (index / 14) * Math.PI * 2;
    if (Math.sin(angle) > 0.75) continue;
    add(coils, new THREE.TorusGeometry(0.055, 0.02, 8, 18), metal("#c77a3b", 0.3), [Math.cos(angle) * 0.36, 0, Math.sin(angle) * 0.36], [0, -angle + Math.PI / 2, 0]);
  }

  const texture = flowTexture();
  const spill = new THREE.PlaneGeometry(0.62, 2.75, 1, 20);
  const position = spill.attributes.position;
  for (let index = 0; index < position.count; index += 1) {
    const ratio = Math.min(Math.max(0.5 - position.getY(index) / 2.75, 0), 1);
    position.setXYZ(index, 0.16 + ratio * 0.86 + Math.sin(ratio * Math.PI) * 0.05, 2.42 - ratio * 2.2, position.getX(index));
  }
  spill.computeVertexNormals();
  const waterfall = add(root, spill, paint("#d8f3f8", { map: texture, transparent: true, opacity: 0.95, side: THREE.DoubleSide, roughness: 0.3 }), [0, 0, -0.98]);
  waterfall.castShadow = false;

  createPylon(root, 3.05, -2.1, 1.7).position.y = 1.55;
  [[2.3, 0.1, -1.05, 0.2], [3.4, 0.08, -1.1, 0.26], [3.55, 0.02, 0.85, 0.15]].forEach(([x, y, z, size], index) => {
    const stone = createRock(size, index + 4);
    stone.position.set(x, y, z);
    root.add(stone);
  });

  let spin = 0;
  bake(root, [...crownsOf(trees), wheel, door]);
  return {
    pins: [
      { at: [-2.3, 1.45, front], title: "Waduk", text: "Air di tempat tinggi menyimpan energi potensial. Makin tinggi permukaannya, makin kuat dorongannya." },
      { at: [0.0, 0.95, front + 0.15], title: "Pipa pesat", text: "Air meluncur turun lewat pipa ini. Kecepatannya bertambah sebelum sampai ke turbin." },
      { at: [1.48, 0.0, front + 0.3], title: "Turbin air", text: "Sudu kuning didorong air sampai berputar. Poros di tengah meneruskan putaran ke atas." },
      { at: [1.48, 0.98, front + 0.1], title: "Generator", text: "Magnet merah dan biru berputar di antara kumparan tembaga. Gerakan ini menghasilkan listrik." }
    ],
    update({ delta, time, level, power }) {
      spin = damp(spin, power * 4.6, 2, delta);
      wheel.rotation.y += delta * spin;
      flow(delta, level * 0.55, level);
      outflow(delta, level * 0.4, level);
      door.position.y = 0.5 * (1 - level);
      texture.offset.y += delta * (0.25 + level * 0.5);
      [lake, lakeTop].forEach(({ material }) => material.normalMap.offset.set(time * 0.012, time * 0.01));
      [river, riverTop].forEach(({ material }) => material.normalMap.offset.set(time * -0.05 * (0.3 + level), 0));
      animateSway(trees, time);
    }
  };
}
