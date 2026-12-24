import {
  add, box, createGrass, createPalm, createPine, createTree, cylinder, group, instances, lathe, linear, metal, paint,
  pipe, roundedBox
} from "../models.js";

export function createSlab(parent, width, depth, height, material, y = 0, radius = 0.5) {
  return add(parent, roundedBox(width, depth, height, Math.min(radius, height / 2 - 0.001), 4), material, [0, y, 0], [-Math.PI / 2, 0, 0]);
}

export function createGround(parent, width = 7.4, depth = 5) {
  createSlab(parent, width, depth, 0.3, paint("#64a344", { roughness: 0.95 }), -0.15);
  createSlab(parent, width - 0.08, depth - 0.08, 0.42, paint("#8a6242", { roughness: 1 }), -0.42);
  createSlab(parent, width - 0.3, depth - 0.3, 0.3, paint("#6c4d37", { roughness: 1 }), -0.68);
}

export function createFlow(parent, points, count, color, size) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), false, "catmullrom", 0.15);
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 1), new THREE.MeshBasicMaterial({ color: linear(color), toneMapped: false }), count);
  mesh.frustumCulled = false;
  parent.add(mesh);
  const helper = new THREE.Object3D();
  let progress = 0;
  return (delta, speed, amount = 1) => {
    progress += delta * speed;
    for (let index = 0; index < count; index += 1) {
      const ratio = (progress + index / count) % 1;
      curve.getPointAt(ratio, helper.position);
      const visible = (index * 0.618) % 1 < amount ? Math.min(ratio * 12, (1 - ratio) * 12, 1) : 0;
      helper.scale.setScalar(Math.max(visible, 0.0001));
      helper.updateMatrix();
      mesh.setMatrixAt(index, helper.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export function createSteam(parent, position, count, size, rise, color = "#ffffff") {
  const puffs = instances(parent, new THREE.IcosahedronGeometry(size, 2), paint(color, { roughness: 1, transparent: true, opacity: 0.82 }), Array.from({ length: count }, () => ({ position: [0, 0, 0] })));
  puffs.receiveShadow = false;
  const helper = new THREE.Object3D();
  let progress = 0;
  return (delta, strength) => {
    progress += delta * (0.12 + strength * 0.16);
    for (let index = 0; index < count; index += 1) {
      const ratio = (progress + index / count) % 1;
      helper.position.set(position[0] + Math.sin(ratio * 5 + index * 2) * 0.1 + ratio * 0.35, position[1] + ratio * rise, position[2] + Math.cos(index * 3) * 0.08);
      helper.scale.setScalar(Math.max(Math.sin(Math.sqrt(ratio) * Math.PI) * (0.5 + ratio) * Math.sqrt(strength), 0.0001));
      helper.updateMatrix();
      puffs.setMatrixAt(index, helper.matrix);
    }
    puffs.instanceMatrix.needsUpdate = true;
  };
}

export function createPylon(parent, x, z, height = 1.9) {
  const pylon = group(parent, [x, 0, z]);
  const steel = metal("#8d999b", 0.5);
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => add(pylon, cylinder(0.012, 0.018, height, 6), steel, [sx * 0.11, height / 2, sz * 0.11], [-sz * 0.095, 0, sx * 0.095])));
  for (let level = 1; level < 5; level += 1) {
    const y = (height / 5) * level;
    const half = 0.2 * (1 - level / 6) + 0.02;
    [-1, 1].forEach((sign) => {
      add(pylon, box(half * 2, 0.012, 0.012), steel, [0, y, sign * half * 0.9]);
      add(pylon, box(0.012, 0.012, half * 2), steel, [sign * half * 0.9, y, 0]);
      add(pylon, cylinder(0.006, 0.006, Math.hypot(half * 2, height / 5), 5), steel, [0, y + height / 10, sign * half * 0.8], [0, 0, sign * Math.atan((half * 2) / (height / 5))]);
    });
  }
  [0.78, 0.96].forEach((ratio) => {
    add(pylon, box(0.8 - ratio * 0.2, 0.025, 0.03), steel, [0, height * ratio, 0]);
    [-1, 1].forEach((sign) => add(pylon, cylinder(0.018, 0.018, 0.09, 8), paint("#7b4a3a"), [sign * (0.36 - ratio * 0.09), height * ratio - 0.055, 0]));
  });
  return pylon;
}

export function createCable(parent, from, to, sag = 0.18) {
  const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - sag, (from[2] + to[2]) / 2];
  const cable = pipe([from, middle, to], 0.008, paint("#2c3a3a"), parent, 20);
  cable.castShadow = false;
}

export function createTransformer(parent, x, z, rotation = 0) {
  const unit = group(parent, [x, 0, z], [0, rotation, 0]);
  const body = paint("#5d8577", { roughness: 0.55 });
  add(unit, box(0.66, 0.06, 0.5), paint("#aab0aa"), [0, 0.03, 0]);
  add(unit, roundedBox(0.46, 0.42, 0.32, 0.03), body, [0, 0.27, 0]);
  [-1, 1].forEach((side) => {
    for (let fin = 0; fin < 6; fin += 1) add(unit, box(0.012, 0.3, 0.07), body, [-0.18 + fin * 0.072, 0.27, side * 0.19]);
  });
  [-0.13, 0, 0.13].forEach((offset) => {
    add(unit, lathe([[0.03, 0], [0.03, 0.02], [0.015, 0.03], [0.028, 0.05], [0.014, 0.06], [0.026, 0.08], [0.012, 0.09], [0.012, 0.13], [0, 0.13]], 14), paint("#8d4a35", { roughness: 0.35 }), [offset, 0.48, 0]);
  });
  return unit;
}

export function plantTrees(parent, list) {
  return list.map(([kind, x, z, size], index) => {
    const tree = { tree: createTree, pine: createPine, palm: createPalm }[kind](size, index + 2);
    tree.position.set(x, 0, z);
    parent.add(tree);
    return tree;
  });
}

export function scatterGrass(parent, width, depth, count, blocked) {
  createGrass(parent, count, 431, (random) => {
    const x = (random() - 0.5) * (width - 0.5);
    const z = (random() - 0.5) * (depth - 0.5);
    return blocked(x, z) ? null : [x, 0, z];
  });
}
