import { add, box, cylinder, group, lathe, linear, metal, paint, rod, roundedBox } from "../models.js";

function createInsulator(parent, position, length, discs = 5, radius = 0.024) {
  const points = [[0.006, 0]];
  for (let index = 0; index < discs; index += 1) {
    const y = ((index + 0.5) / discs) * length;
    points.push([radius * 0.35, y - length / discs / 3], [radius, y], [radius * 0.35, y + length / discs / 5]);
  }
  points.push([0.006, length]);
  return add(parent, lathe(points, 12), paint("#8d4a35", { roughness: 0.3 }), position);
}

const inParent = (item, [x, y, z]) => {
  item.updateMatrix();
  return new THREE.Vector3(x, y, z).applyMatrix4(item.matrix).toArray();
};

export function createPylon(parent, position, height = 2.2, rotation = 0) {
  const pylon = group(parent, position, [0, rotation, 0]);
  const steel = metal("#a3afb2", 0.5);
  const levels = [0, 0.17, 0.33, 0.47, 0.59, 0.7, 0.8, 0.9, 1];
  const halfAt = (ratio) => (ratio < 0.59 ? 0.155 - ratio * 0.18 : 0.049 - (ratio - 0.59) * 0.07) * (height / 2);
  const cornersAt = (ratio) => {
    const half = halfAt(ratio);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * half, ratio * height, z * half]);
  };

  levels.slice(1).forEach((ratio, index) => {
    const lower = cornersAt(levels[index]);
    const upper = cornersAt(ratio);
    lower.forEach((corner, side) => {
      const next = (side + 1) % 4;
      rod(pylon, corner, upper[side], 0.0085, steel, 5);
      rod(pylon, corner, upper[next], 0.0045, steel, 4);
      rod(pylon, lower[next], upper[side], 0.0045, steel, 4);
      rod(pylon, upper[side], upper[next], 0.0055, steel, 4);
    });
  });
  cornersAt(0).forEach(([x, , z]) => add(pylon, box(0.075, 0.07, 0.075), paint("#b4bab3"), [x, 0.02, z]));
  add(pylon, box(0.11, 0.075, 0.008), paint("#f2b705"), [0, height * 0.2, halfAt(0.2) + 0.008]);

  const y = height * 0.8;
  const half = halfAt(0.8);
  const reach = 0.24 * (height / 2 + 0.25);
  const sides = [-1, 1].map((side) => {
    const tip = [side * reach, y + 0.01, 0];
    [-1, 1].forEach((z) => {
      rod(pylon, [side * half, y, z * half], tip, 0.0065, steel, 4);
      rod(pylon, [side * half, y + 0.1, z * half], tip, 0.0055, steel, 4);
    });
    [0.35, 0.68].forEach((part) => rod(pylon, [tip[0] * part, y + 0.004, 0], [tip[0] * part, y + 0.1 * (1 - part) + 0.008, 0], 0.004, steel, 4));
    createInsulator(pylon, [tip[0], y - 0.115, 0], 0.12, 6, 0.02);
    return inParent(pylon, [tip[0], y - 0.12, 0]);
  });
  createInsulator(pylon, [0, height, 0], 0.1, 5, 0.02);
  return { pylon, hooks: [sides[0], inParent(pylon, [0, height + 0.1, 0]), sides[1]] };
}

export function createPole(parent, position, height = 0.95, rotation = 0, stepDown = false) {
  const pole = group(parent, position, [0, rotation, 0]);
  add(pole, cylinder(0.016, 0.026, height, 12), paint("#b9b6aa", { roughness: 0.9 }), [0, height / 2, 0]);
  const steel = metal("#7f8b8e", 0.5);
  add(pole, box(0.36, 0.022, 0.022), steel, [0, height - 0.07, 0]);
  [-1, 1].forEach((side) => rod(pole, [side * 0.12, height - 0.075, 0], [0, height - 0.18, 0], 0.005, steel, 5));
  if (stepDown) {
    add(pole, cylinder(0.042, 0.042, 0.12, 18), paint("#5d8577", { roughness: 0.5 }), [0, height - 0.26, 0.06]);
    add(pole, cylinder(0.046, 0.046, 0.01, 18), steel, [0, height - 0.196, 0.06]);
  }
  const hooks = [-0.15, 0, 0.15].map((x) => {
    const base = x === 0 ? height : height - 0.06;
    createInsulator(pole, [x, base, 0], 0.055, 3, 0.017);
    return inParent(pole, [x, base + 0.057, 0]);
  });
  return { pole, hooks };
}

export function createTransformer(parent, position, rotation = 0, size = 1) {
  const unit = group(parent, position, [0, rotation, 0]);
  unit.scale.setScalar(size);
  const body = paint("#5d8577", { roughness: 0.5 });
  const dark = paint("#3f5f55", { roughness: 0.55 });
  const steel = metal("#a3afb2", 0.45);
  add(unit, box(0.78, 0.06, 0.6), paint("#aab0aa"), [0, 0.03, 0]);
  [-0.12, 0.12].forEach((z) => add(unit, box(0.6, 0.03, 0.03), steel, [0, 0.075, z]));
  add(unit, roundedBox(0.44, 0.38, 0.28, 0.025), body, [0, 0.29, 0]);
  add(unit, box(0.48, 0.025, 0.32), dark, [0, 0.48, 0]);
  for (let bolt = 0; bolt < 7; bolt += 1) [-1, 1].forEach((side) => add(unit, cylinder(0.007, 0.007, 0.012, 6), steel, [-0.2 + bolt * 0.066, 0.497, side * 0.145]));
  [-1, 1].forEach((side) => {
    for (let fin = 0; fin < 9; fin += 1) add(unit, roundedBox(0.014, 0.3, 0.09, 0.006), body, [-0.18 + fin * 0.045, 0.27, side * 0.195]);
    [0.15, 0.39].forEach((y) => add(unit, cylinder(0.013, 0.013, 0.4, 8), dark, [0, y, side * 0.175], [0, 0, Math.PI / 2]));
  });
  add(unit, cylinder(0.048, 0.048, 0.3, 20), body, [-0.02, 0.64, 0], [Math.PI / 2, 0, 0]);
  [-0.09, 0.09].forEach((z) => add(unit, box(0.02, 0.12, 0.016), steel, [-0.02, 0.54, z]));
  add(unit, cylinder(0.02, 0.02, 0.012, 16), paint("#f7f4ea"), [-0.02, 0.64, 0.155], [Math.PI / 2, 0, 0]);
  add(unit, box(0.1, 0.16, 0.05), paint("#d9ddd5"), [-0.245, 0.26, 0.05]);
  add(unit, box(0.07, 0.06, 0.006), paint("#f2b705"), [0.02, 0.3, 0.246]);
  const low = [-0.09, 0, 0.09].map((z) => {
    createInsulator(unit, [-0.16, 0.49, z], 0.07, 3, 0.017);
    return inParent(unit, [-0.16, 0.565, z]);
  });
  const high = [-0.105, 0, 0.105].map((z) => {
    createInsulator(unit, [0.14, 0.49, z], 0.17, 7, 0.024);
    add(unit, new THREE.SphereGeometry(0.014, 10, 8), steel, [0.14, 0.665, z]);
    return inParent(unit, [0.14, 0.67, z]);
  });
  return { unit, low, high };
}

export function createWallBushings(parent, position, rotation = 0, gap = 0.13) {
  const plate = group(parent, position, [0, rotation, 0]);
  add(plate, box(gap * 3.1, 0.16, 0.02), paint("#5f6d6b"));
  return [-gap, 0, gap].map((x) => {
    createInsulator(plate, [x, 0, 0.01], 0.1, 4, 0.024).rotation.x = Math.PI / 2;
    return inParent(plate, [x, 0, 0.115]);
  });
}

function wireCurve(span) {
  if (span.path) return new THREE.CatmullRomCurve3(span.path.map((point) => new THREE.Vector3(...point)), false, "catmullrom", 0.2);
  const [from, to, sag = 0.1] = span;
  const points = Array.from({ length: 11 }, (_, index) => {
    const ratio = index / 10;
    const drop = sag * 4 * ratio * (1 - ratio);
    return new THREE.Vector3(...from).lerp(new THREE.Vector3(...to), ratio).setY(from[1] + (to[1] - from[1]) * ratio - drop);
  });
  return new THREE.CatmullRomCurve3(points);
}

export function createPowerLines(parent, stages) {
  const wire = paint("#26302f", { roughness: 0.6 });
  const pulses = [];
  let start = 0;
  stages.forEach((spans) => {
    const curves = spans.map(wireCurve);
    const longest = Math.max(...curves.map((curve) => curve.getLength()));
    curves.forEach((curve, order) => {
      const buried = Boolean(spans[order].path);
      add(parent, new THREE.TubeGeometry(curve, buried ? 40 : 16, buried ? 0.016 : 0.006, 6), wire).castShadow = false;
      const count = Math.max(1, Math.round(longest / 0.46));
      for (let index = 0; index < count; index += 1) pulses.push({ curve, offset: index / count, start, length: longest, size: buried ? 2 : 1 });
    });
    start += longest;
  });

  const spark = new THREE.SphereGeometry(0.0135, 10, 8).scale(1, 1, 3.4);
  const core = new THREE.InstancedMesh(spark, new THREE.MeshBasicMaterial({ color: linear("#ffd43a"), toneMapped: false }), pulses.length);
  const halo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 10, 8).scale(1, 1, 2.2), new THREE.MeshBasicMaterial({ color: linear("#ffc107"), transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false }), pulses.length);
  [core, halo].forEach((mesh) => {
    mesh.frustumCulled = false;
    parent.add(mesh);
  });
  const helper = new THREE.Object3D();
  const tangent = new THREE.Vector3();
  let travel = 0;
  let charge = 0;

  return (delta, power) => {
    const active = power > 0.02;
    travel += delta * (0.25 + power * 0.85);
    charge = active ? charge + delta * 3.2 : 0;
    pulses.forEach(({ curve, offset, start: begin, length, size }, index) => {
      const ratio = (travel / length + offset) % 1;
      curve.getPointAt(ratio, helper.position);
      curve.getTangentAt(ratio, tangent);
      helper.lookAt(tangent.add(helper.position));
      const arrived = charge > begin + ratio * length;
      helper.scale.setScalar(active && arrived ? (0.55 + power * 0.55) * size : 0.0001);
      helper.updateMatrix();
      core.setMatrixAt(index, helper.matrix);
      halo.setMatrixAt(index, helper.matrix);
    });
    core.instanceMatrix.needsUpdate = true;
    halo.instanceMatrix.needsUpdate = true;
  };
}
