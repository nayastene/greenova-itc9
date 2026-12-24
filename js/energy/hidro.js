import {
  add, animateSway, bake, box, createHouse, createPine, createRandom, createRock, createTree, crownsOf, cylinder, earthMaterial,
  flowTexture, glass, group, metal, paint, pipe, rod, roundedBox, turfMaterial, waterMaterial
} from "../models.js";
import { createPole, createPowerLines, createPylon, createTransformer, createWallBushings } from "./grid.js";
import { createHall } from "./hall.js";
import { createFlow, createSteam, createWorker } from "./parts.js";
import { damp } from "../three-utils.js";

const DEPTH = 2.7;
const FRONT = DEPTH / 2;
const CREST = 2.815;
const DECK = 0.42;
const VILLAGE = 2.12;

const faceAt = (y) => 0.9 - (y - 0.3) * 0.38;

function createDamDetails(root) {
  const concrete = paint("#b2b7b0", { roughness: 0.9 });
  const joint = paint("#a3a9a2", { roughness: 1 });
  const steel = metal("#9aa9ad", 0.45);
  const yellow = paint("#e9ae24", { roughness: 0.5 });
  const moving = [];

  add(root, box(0.5, 0.012, DEPTH), paint("#5b6462", { roughness: 1 }), [-0.25, CREST, 0]);
  for (let index = 0; index < 9; index += 1) add(root, box(0.02, 0.004, 0.14), paint("#f3f0e2"), [-0.25, CREST + 0.008, -1.2 + index * 0.3]);
  [-0.64, 0.14].forEach((x) => {
    for (let index = 0; index <= 18; index += 1) add(root, box(0.014, 0.17, 0.014), steel, [x, CREST + 0.08, -1.33 + index * 0.1478]);
    [0.06, 0.115, 0.17].forEach((y) => add(root, box(0.012, 0.01, DEPTH), steel, [x, CREST + y, 0]));
  });
  const bulbs = [-1.0, 0.1, 1.15].map((z) => {
    const bulb = paint("#fff1c4", { emissive: "#ffd98a", emissiveIntensity: 0 });
    rod(root, [-0.58, CREST, z], [-0.58, CREST + 0.46, z], 0.01, steel, 8);
    rod(root, [-0.58, CREST + 0.46, z], [-0.42, CREST + 0.49, z], 0.008, steel, 6);
    add(root, roundedBox(0.09, 0.018, 0.035, 0.006), steel, [-0.4, CREST + 0.49, z]);
    add(root, box(0.07, 0.006, 0.026), bulb, [-0.4, CREST + 0.478, z]);
    return bulb;
  });

  for (let index = 0; index < 7; index += 1) {
    const y = 0.45 + index * 0.31;
    rod(root, [faceAt(y) + 0.004, y, -FRONT], [faceAt(y) + 0.004, y, FRONT], 0.006, joint, 4);
    const left = y < 1.2 ? -1.05 + (y + 0.3) * 0.18 : -0.78 + (y - 1.2) * 0.145;
    add(root, box(faceAt(y) - left, 0.008, 0.006), joint, [(faceAt(y) + left) / 2, y, FRONT + 0.001]);
  }

  const gates = [-1.12, -0.7].map((z) => {
    [-0.21, 0.21].forEach((side) => add(root, box(0.3, 0.5, 0.07), concrete, [0.17, 2.52, z + side]));
    add(root, box(0.06, 0.3, 0.35), paint("#26383a"), [0.12, 2.5, z]);
    const gate = group(root, [0.2, 2.6, z]);
    add(gate, box(0.03, 0.26, 0.33), paint("#d9662b", { roughness: 0.5 }));
    [-0.08, 0, 0.08].forEach((y) => add(gate, box(0.02, 0.02, 0.33), paint("#b14f1e"), [0.022, y, 0]));
    [-0.12, 0.12].forEach((side) => rod(gate, [0.01, 0.12, side], [0.01, 0.26, side], 0.006, steel, 5));
    moving.push(gate);
    return gate;
  });

  for (let index = 0; index < 26; index += 1) {
    const y = 0.42 + index * 0.078;
    add(root, box(0.075, 0.022, 0.2), concrete, [faceAt(y) + 0.025, y, 0.02]);
  }
  [-0.09, 0.13].forEach((z) => {
    rod(root, [faceAt(0.42) + 0.05, 0.56, z], [faceAt(2.37) + 0.05, 2.51, z], 0.007, yellow, 6);
    for (let index = 0; index < 9; index += 1) {
      const y = 0.42 + index * 0.243;
      rod(root, [faceAt(y) + 0.05, y, z], [faceAt(y) + 0.05, y + 0.14, z], 0.005, yellow, 5);
    }
  });

  const portal = group(root, [-0.25, CREST, 0.45]);
  [-0.31, 0.31].forEach((x) => {
    [-0.14, 0.14].forEach((z) => {
      rod(portal, [x, 0.03, z], [x * 0.86, 0.52, z * 0.7], 0.014, yellow, 8);
      add(portal, cylinder(0.026, 0.026, 0.024, 14), paint("#2e3638"), [x, 0.026, z], [0, 0, Math.PI / 2]);
    });
    add(portal, box(0.03, 0.03, 0.32), yellow, [x * 0.95, 0.18, 0]);
  });
  [-0.09, 0.09].forEach((z) => add(portal, box(0.68, 0.055, 0.03), yellow, [0, 0.54, z]));
  add(portal, roundedBox(0.2, 0.1, 0.24, 0.015), paint("#2f7565"), [-0.05, 0.62, 0]);
  rod(portal, [-0.05, 0.54, 0], [-0.05, 0.3, 0], 0.004, steel, 4);
  add(portal, new THREE.TorusGeometry(0.02, 0.006, 6, 14, 4.6), steel, [-0.05, 0.275, 0]);
  moving.push(portal);

  const gallery = paint("#ffdf9e", { emissive: "#ffb84d", emissiveIntensity: 0.55 });
  add(root, roundedBox(0.23, 0.29, 0.02, 0.06), paint("#7f8883"), [-0.2, 1.72, FRONT + 0.004]);
  add(root, roundedBox(0.18, 0.24, 0.024, 0.05), gallery, [-0.2, 1.72, FRONT + 0.006]);
  [-0.05, 0, 0.05].forEach((x) => add(root, box(0.006, 0.09, 0.01), steel, [-0.2 + x, 1.65, FRONT + 0.022]));
  add(root, box(0.17, 0.008, 0.01), steel, [-0.2, 1.695, FRONT + 0.022]);
  return { gates, portal, bulbs, moving };
}

function createIntake(root) {
  const steel = metal("#7d8a8d", 0.45);
  const housing = group(root, [-0.74, CREST + 0.02, FRONT - 0.32]);
  add(housing, box(0.3, 0.26, 0.42), paint("#e9e4d6"), [0, 0.13, 0]);
  add(housing, box(0.1, 0.1, 0.012), paint("#8fc3cf", { roughness: 0.1 }), [0.04, 0.16, 0.212]);
  add(housing, box(0.08, 0.17, 0.012), paint("#8b5a38"), [-0.08, 0.09, 0.212]);
  add(housing, new THREE.ConeGeometry(0.33, 0.15, 4), paint("#2f7565"), [0, 0.335, 0], [0, Math.PI / 4, 0]);
  const intake = group(root, [-0.95, 0, FRONT - 0.03]);
  [-0.2, 0.2].forEach((z) => add(intake, box(0.05, 1.95, 0.035), steel, [0, 1.75, z - 0.2]));
  for (let index = 0; index < 8; index += 1) add(intake, box(0.012, 0.56, 0.012), steel, [-0.08, 1.05, -0.37 + index * 0.05]);
  [0.78, 1.05, 1.32].forEach((y) => add(intake, box(0.016, 0.016, 0.4), steel, [-0.08, y, -0.2]));
  const door = group(intake, [-0.03, 1.05, -0.2]);
  add(door, box(0.035, 0.46, 0.36), paint("#e08a2c", { metalness: 0.3, roughness: 0.5 }));
  rod(door, [0, 0.2, 0], [0, 1.85, 0], 0.012, metal("#cfd8da", 0.3), 8);
  return door;
}

function createSwitchyard(root) {
  const concrete = paint("#aab0aa", { roughness: 0.9 });
  const steel = metal("#9aa9ad", 0.45);
  add(root, box(1.74, 0.09, 1.42), concrete, [2.92, DECK - 0.045, -0.63]);
  add(root, box(1.62, 0.02, 1.3), paint("#c9c3b2", { roughness: 1 }), [2.92, DECK, -0.63]);
  [2.2, 2.92, 3.64].forEach((x) => [-1.2, -0.06].forEach((z) => {
    add(root, cylinder(0.07, 0.08, 0.78, 16), concrete, [x, 0, z]);
    add(root, box(0.2, 0.05, 0.2), concrete, [x, DECK - 0.11, z]);
  }));
  const post = (x, z) => add(root, box(0.014, 0.24, 0.014), steel, [x, DECK + 0.12, z]);
  for (let index = 0; index <= 11; index += 1) post(2.08 + index * 0.1527, 0.06);
  for (let index = 1; index <= 8; index += 1) post(3.76, 0.06 - index * 0.17);
  [0.06, 0.12, 0.18, 0.24].forEach((y) => {
    add(root, box(1.69, 0.006, 0.006), steel, [2.92, DECK + y, 0.06]);
    add(root, box(0.006, 0.006, 1.38), steel, [3.76, DECK + y, -0.63]);
  });
  add(root, box(0.13, 0.1, 0.008), paint("#f2b705"), [3.4, DECK + 0.14, 0.072]);
  add(root, new THREE.CircleGeometry(0.03, 3), paint("#2b2521"), [3.4, DECK + 0.135, 0.078], [0, 0, Math.PI / 2]);

  const transformer = createTransformer(root, [2.66, DECK + 0.01, -0.24]);
  const { hooks } = createPylon(root, [3.42, DECK + 0.01, -0.62], 2.3, -Math.PI / 4);
  return { transformer, hooks };
}

function createVillage(root) {
  const houses = [[1.98, -2.1, 0.2], [2.7, -2.35, 0], [3.38, -2.1, -0.25]].map(([x, z, turn]) => {
    const house = createHouse({ width: 1.35, depth: 1.05, wall: 0.72 });
    house.group.position.set(x, VILLAGE, z);
    house.group.rotation.y = turn;
    house.group.scale.setScalar(0.33);
    root.add(house.group);
    return { ...house, entry: [x, VILLAGE + 0.31, z + 0.2] };
  });
  const picket = paint("#fbf7ec");
  for (let index = 0; index < 26; index += 1) {
    if (index % 9 === 4) continue;
    add(root, box(0.018, 0.075, 0.008), picket, [1.76 + index * 0.072, VILLAGE + 0.035, -1.78]);
  }
  const bush = paint("#4f9a45", { flatShading: true });
  [[1.68, -1.85], [2.34, -2.15], [3.04, -2.05], [3.7, -1.9], [2.36, -2.5]].forEach(([x, z], index) => add(root, new THREE.IcosahedronGeometry(0.075 + (index % 2) * 0.02, 1), bush, [x, VILLAGE + 0.04, z]));
  const poles = [[3.04, -1.58, Math.PI / 4], [2.16, -1.58, Math.PI / 2]].map(([x, z, turn]) => createPole(root, [x, VILLAGE - 0.02, z], 0.8, turn, true));
  return { houses, poles };
}

function createFishes(root) {
  return [0, 1, 2, 3, 4].map((index) => {
    const fish = group(root);
    const color = paint(index % 2 ? "#f2a33c" : "#e8683c", { roughness: 0.4 });
    add(fish, new THREE.SphereGeometry(0.06, 14, 10).scale(1.7, 0.85, 0.5), color);
    add(fish, new THREE.ConeGeometry(0.05, 0.09, 4).scale(1, 1, 0.3), color, [-0.125, 0, 0], [0, 0, -Math.PI / 2]);
    add(fish, new THREE.ConeGeometry(0.025, 0.05, 4).scale(1, 1, 0.3), color, [0, 0.055, 0]);
    return fish;
  });
}

export function buildHydro(root) {
  const concrete = paint("#c3c7c0", { roughness: 0.9 });
  const darkConcrete = paint("#9ea59f", { roughness: 0.9 });
  const rock = earthMaterial("#a3978a");
  const grass = turfMaterial();

  const extrude = (points, material, thickness = DEPTH, z = -DEPTH / 2) => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    return add(root, new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }), material, [0, 0, z]);
  };

  extrude([[-3.8, -0.8], [3.8, -0.8], [3.8, -0.3], [2.6, -0.34], [1.9, -0.42], [-3.8, -0.3]], earthMaterial("#80593f"));
  extrude([[-3.8, -0.3], [-0.75, -0.3], [-0.75, 0.02], [-1.8, 0.05], [-2.7, 0.3], [-3.8, 0.42]], earthMaterial("#ad8760"));
  extrude([[-1.05, -0.3], [1.0, -0.3], [0.9, 0.3], [0.12, 2.35], [0.12, 2.75], [-0.62, 2.75], [-0.62, 2.3], [-0.78, 1.2]], concrete, DEPTH + 0.02, -FRONT - 0.01);
  add(root, box(0.86, 0.07, DEPTH + 0.06), darkConcrete, [-0.25, 2.78, 0]);
  const dam = createDamDetails(root);
  const door = createIntake(root);

  const lake = add(root, box(3.12, 1.98, DEPTH - 0.02), waterMaterial("#1f86a5", 0.66), [-2.22, 1.32, 0]);
  lake.castShadow = false;
  const lakeTop = add(root, new THREE.PlaneGeometry(3.12, DEPTH), waterMaterial("#2a92b0", 0.9), [-2.22, 2.312, 0], [-Math.PI / 2, 0, 0]);
  lakeTop.castShadow = false;
  const river = add(root, box(1.76, 0.44, DEPTH - 0.02), waterMaterial("#1f86a5", 0.72), [2.9, -0.1, 0]);
  river.castShadow = false;
  const riverTop = add(root, new THREE.PlaneGeometry(1.76, DEPTH), waterMaterial("#2a92b0", 0.9), [2.9, 0.125, 0], [-Math.PI / 2, 0, 0]);
  riverTop.castShadow = false;
  const basin = add(root, new THREE.PlaneGeometry(1.2, 0.94), riverTop.material, [1.43, 0.125, -0.87], [-Math.PI / 2, 0, 0]);
  basin.castShadow = false;

  const ridge = [[-3.8, 2.75], [-3.1, 3.05], [-2.3, 2.95], [-1.4, 3.3], [-0.5, 3.2], [0.3, 3.35], [1.05, 2.95], [1.5, 2.2], [1.72, 2.0], [3.5, 1.98], [3.8, 1.85]];
  const back = -FRONT;
  extrude([[-3.8, -0.8], [3.8, -0.8], ...[...ridge].reverse()], rock, 1.5, back - 1.5);
  extrude([...ridge.map(([x, y]) => [x, y - 0.02]), ...[...ridge].reverse().map(([x, y]) => [x, y + 0.14])], grass, 1.56, back - 1.53);
  const random = createRandom(41);
  for (let index = 0; index < 26; index += 1) {
    const x = (random() - 0.5) * 7;
    const top = ridge.reduce((best, point) => (Math.abs(point[0] - x) < Math.abs(best[0] - x) ? point : best))[1];
    const stone = createRock(0.06 + random() * 0.13, index + 1);
    stone.position.set(x, random() * (top - 0.3), back + 0.01);
    stone.scale.z = 0.4;
    root.add(stone);
  }
  const trees = [["pine", -3.2, 3.12, -2.1, 0.8], ["tree", -2.5, 3.08, -2.35, 0.85], ["pine", -1.6, 3.32, -2.0, 1], ["pine", -1.05, 3.36, -2.4, 0.8], ["tree", 0.1, 3.42, -2.1, 0.9], ["pine", 0.75, 3.3, -2.35, 0.95], ["tree", 3.05, 2.1, -2.65, 0.6], ["pine", 1.55, 2.4, -2.45, 0.6]].map(([kind, x, y, z, size], index) => {
    const tree = (kind === "pine" ? createPine : createTree)(size, index + 5);
    tree.position.set(x, y, z);
    root.add(tree);
    return tree;
  });

  const face = FRONT + 0.14;
  const route = [[-0.86, 1.05, face], [-0.35, 0.98, face], [0.2, 0.55, face], [0.72, 0.03, face], [1.12, 0.0, face - 0.03], [1.4, 0.0, 1.42]];
  const spiral = Array.from({ length: 14 }, (_, index) => {
    const angle = Math.PI / 2 - index * 0.4;
    const radius = 0.47 - index * 0.007;
    return [1.48 + Math.cos(angle) * radius, 0, 0.93 + Math.sin(angle) * radius];
  });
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
  const casing = pipe(spiral, 0.1, glass("#a9e2f0", 0.3), root, 90);
  casing.castShadow = false;
  const flow = createFlow(root, [...route, ...spiral.slice(1)], 84, "#4cc4ea", 0.056);
  const outflow = createFlow(root, [[1.48, -0.18, 0.95], [1.8, -0.2, 1.2], [2.2, -0.16, 1.38], [3.7, -0.1, 1.38]], 26, "#9be4f5", 0.045);

  const station = group(root, [1.48, 0, 0]);
  add(station, box(1.04, 0.72, 0.8), concrete, [0, 0.02, 0.06]);
  add(station, box(1.1, 0.08, 1.02), darkConcrete, [0, -0.3, 0.86]);
  [-0.48, 0.48].forEach((x) => add(station, box(0.09, 0.68, 0.09), concrete, [x, 0.02, 1.26]));
  const hall = createHall(station, { position: [0, 0.34, 0.47], width: 1.04, depth: 1.66, height: 1.05, label: "PLTA" });

  const steel = metal("#cfd8da", 0.25);
  const wheel = group(station, [0, 0.0, 0.93]);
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
  const coils = group(station, [0, 0.8, 0.93]);
  for (let index = 0; index < 14; index += 1) {
    const angle = (index / 14) * Math.PI * 2;
    if (Math.sin(angle) > 0.75) continue;
    add(coils, new THREE.TorusGeometry(0.055, 0.02, 8, 18), metal("#c77a3b", 0.3), [Math.cos(angle) * 0.36, 0, Math.sin(angle) * 0.36], [0, -angle + Math.PI / 2, 0]);
  }

  add(coils, new THREE.TorusGeometry(0.37, 0.03, 10, 40), paint("#2f7d63", { roughness: 0.4, metalness: 0.2 }), [0, -0.14, 0], [Math.PI / 2, 0, 0]);
  [0, 1, 2, 3].forEach((index) => add(coils, box(0.05, 0.22, 0.05), paint("#2f7d63", { roughness: 0.4 }), [Math.cos(index * 1.57 + 0.78) * 0.37, -0.26, Math.sin(index * 1.57 + 0.78) * 0.37]));

  const texture = flowTexture();
  const spill = new THREE.PlaneGeometry(0.33, 2.75, 1, 24);
  const position = spill.attributes.position;
  for (let index = 0; index < position.count; index += 1) {
    const ratio = Math.min(Math.max(0.5 - position.getY(index) / 2.75, 0), 1);
    position.setXYZ(index, 0.17 + ratio * 0.84 + Math.sin(ratio * Math.PI) * 0.05, 2.42 - ratio * 2.3, position.getX(index));
  }
  spill.computeVertexNormals();
  const waterfall = paint("#d8f3f8", { map: texture, transparent: true, opacity: 0.95, side: THREE.DoubleSide, roughness: 0.3 });
  dam.gates.forEach((gate) => { add(root, spill, waterfall, [0, 0, gate.position.z]).castShadow = false; });
  const foam = dam.gates.map((gate) => createSteam(root, [0.98, 0.12, gate.position.z], 9, 0.1, 0.3));

  const { transformer, hooks } = createSwitchyard(root);
  const { houses, poles } = createVillage(root);
  const wallPoints = createWallBushings(root, [2.045, 0.98, -0.1], Math.PI / 2, 0.11);
  const electricity = createPowerLines(root, [
    [{ path: [[1.84, 0.62, 0.72], [1.93, 0.8, 0.5], [1.95, 0.98, 0.1], [1.99, 0.98, -0.1]] }],
    wallPoints.map((point, index) => [point, transformer.low[2 - index], 0.04]),
    hooks.map((hook, index) => [transformer.high[index], hook, 0.05]),
    hooks.map((hook, index) => [hook, poles[0].hooks[index], 0.06]),
    poles[0].hooks.map((hook, index) => [hook, poles[1].hooks[index], 0.07]),
    [[poles[0].hooks[0], houses[2].entry, 0.03], [poles[1].hooks[2], houses[0].entry, 0.03], [poles[1].hooks[2], houses[1].entry, 0.03]]
  ]);

  const patrol = createWorker(root, [-0.02, CREST, 0], 0);
  const engineer = createWorker(root, [2.24, DECK + 0.01, -0.8], 0.9, "#c8e04a");
  const operator = createWorker(root, [1.14, 0.42, 1.12], 2.4, "#f08a24");
  const fishes = createFishes(root);
  const buoys = Array.from({ length: 8 }, (_, index) => add(root, new THREE.SphereGeometry(0.045, 14, 10), paint("#ef6a2b", { roughness: 0.4 }), [-1.35, 2.32, -1.15 + index * 0.33]));
  [[2.5, 0.04, 0.62, 0.13], [3.55, 0.02, 0.85, 0.15], [3.3, 0.03, 0.45, 0.1]].forEach(([x, y, z, size], index) => {
    const stone = createRock(size, index + 4);
    stone.position.set(x, y, z);
    root.add(stone);
  });

  let spin = 0;
  let glow = 0;
  bake(root, [...crownsOf(trees), wheel, door, ...dam.moving, ...hall.moving, ...patrol.moving, ...fishes, ...buoys]);
  return {
    pins: [
      { at: [-2.3, 1.45, FRONT], title: "Waduk", text: "Air di tempat tinggi menyimpan energi potensial. Makin tinggi permukaannya, makin kuat dorongannya." },
      { at: [0.0, 0.95, FRONT + 0.15], title: "Pipa pesat", text: "Air meluncur turun lewat pipa ini. Kecepatannya bertambah sebelum sampai ke turbin." },
      { at: [1.48, 0.0, FRONT + 0.1], title: "Turbin air", text: "Sudu kuning didorong air sampai berputar. Poros di tengah meneruskan putaran ke atas." },
      { at: [1.48, 0.8, FRONT + 0.05], title: "Generator", text: "Magnet merah dan biru berputar di antara kumparan tembaga. Gerakan ini menghasilkan listrik." },
      { at: [2.66, 1.2, -0.2], title: "Trafo", text: "Trafo menaikkan tegangan supaya listrik yang hilang di kabel jadi jauh lebih sedikit." },
      { at: [3.42, 1.35, -0.55], title: "Tiang transmisi", text: "Titik kuning adalah listrik yang lewat di kabel. Ikuti alurnya dari generator, trafo, tiang, sampai ke rumah." }
    ],
    update({ delta, time, level, power }) {
      spin = damp(spin, power * 4.6, 2, delta);
      wheel.rotation.y += delta * spin;
      flow(delta, level * 0.55, level);
      outflow(delta, level * 0.4, level);
      door.position.y = 1.05 + (level - 1) * 0.02 + level * 0.42;
      texture.offset.y += delta * (0.25 + level * 0.5);
      waterfall.opacity = 0.25 + level * 0.7;
      dam.gates.forEach((gate) => { gate.position.y = 2.46 + level * 0.2; });
      foam.forEach((puff) => puff(delta, 0.1 + level * 0.9));
      dam.portal.position.z = 0.45 + Math.sin(time * 0.16) * 0.42;
      dam.bulbs.forEach((bulb) => { bulb.emissiveIntensity = power * 2.2; });

      electricity(delta, power);
      hall.update(time, power);
      glow = damp(glow, power, 0.8, delta);
      houses.forEach(({ windowGlass, lamp }) => {
        windowGlass.emissiveIntensity = glow * 1.3;
        lamp.emissiveIntensity = glow * 2.4;
      });

      const stroll = Math.sin(time * 0.22);
      patrol.worker.position.z = stroll * 1.05;
      patrol.worker.rotation.y = Math.cos(time * 0.22) > 0 ? 0 : Math.PI;
      patrol.swing(time, Math.min(Math.abs(Math.cos(time * 0.22)) * 3, 1));
      fishes.forEach((fish, index) => {
        const angle = time * (0.16 + index * 0.02) + index * 1.9;
        fish.position.set(-2.3 + Math.cos(angle) * (0.75 + index * 0.08), 0.75 + index * 0.26 + Math.sin(time * 0.7 + index) * 0.05, 0.75 + Math.sin(angle) * 0.4);
        fish.rotation.y = -angle - Math.PI / 2 + Math.sin(time * 5 + index) * 0.12;
      });
      buoys.forEach((buoy, index) => { buoy.position.y = 2.32 + Math.sin(time * 1.6 + index * 0.8) * 0.014; });
      [lake, lakeTop].forEach(({ material }) => material.normalMap.offset.set(time * 0.012, time * 0.01));
      [river, riverTop].forEach(({ material }) => material.normalMap.offset.set(time * -0.05 * (0.3 + level), 0));
      animateSway(trees, time);
    }
  };
}
