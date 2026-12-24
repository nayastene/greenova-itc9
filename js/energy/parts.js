import {
  add, box, createGrass, createHouse, createPalm, createPine, createTree, cylinder, earthMaterial, group, instances, linear,
  paint, roundedBox, turfMaterial
} from "../models.js";

export function createSlab(parent, width, depth, height, material, y = 0, radius = 0.5) {
  return add(parent, roundedBox(width, depth, height, Math.min(radius, height / 2 - 0.001), 4), material, [0, y, 0], [-Math.PI / 2, 0, 0]);
}

export function createGround(parent, width = 7.4, depth = 5) {
  createSlab(parent, width, depth, 0.3, turfMaterial(), -0.15);
  createSlab(parent, width - 0.08, depth - 0.08, 0.42, earthMaterial("#a3754f"), -0.42);
  createSlab(parent, width - 0.3, depth - 0.3, 0.3, earthMaterial("#80593f"), -0.68);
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

export function createWorker(parent, position, rotation = 0, vest = "#f08a24", size = 1) {
  const worker = group(parent, position, [0, rotation, 0]);
  worker.scale.setScalar(size);
  const trousers = paint("#2f4858");
  const skin = paint("#c98d62");
  const boots = paint("#2b2521");
  const limb = (x, y, z, length, material, end) => {
    const joint = group(worker, [x, y, z]);
    add(joint, cylinder(0.016, 0.014, length, 8), material, [0, -length / 2, 0]);
    add(joint, end === boots ? roundedBox(0.03, 0.022, 0.05, 0.008) : new THREE.SphereGeometry(0.015, 8, 6), end, [0, -length, end === boots ? 0.008 : 0]);
    return joint;
  };
  const legs = [-0.021, 0.021].map((x) => limb(x, 0.14, 0, 0.13, trousers, boots));
  const arms = [-0.052, 0.052].map((x) => limb(x, 0.235, 0, 0.1, paint(vest), skin));
  add(worker, roundedBox(0.086, 0.115, 0.054, 0.018), paint(vest), [0, 0.19, 0]);
  add(worker, box(0.088, 0.012, 0.056), paint("#f7f3d0", { roughness: 0.4 }), [0, 0.175, 0]);
  add(worker, new THREE.SphereGeometry(0.032, 16, 12), skin, [0, 0.282, 0]);
  add(worker, new THREE.SphereGeometry(0.036, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), paint("#f5c518", { roughness: 0.35 }), [0, 0.288, 0]);
  add(worker, cylinder(0.044, 0.044, 0.006, 18), paint("#f5c518", { roughness: 0.35 }), [0, 0.288, 0.008]);
  const swing = (time, amount) => {
    const angle = Math.sin(time * 6) * 0.6 * amount;
    legs[0].rotation.x = angle;
    legs[1].rotation.x = -angle;
    arms[0].rotation.x = -angle;
    arms[1].rotation.x = angle;
  };
  return { worker, moving: [worker, ...legs, ...arms], swing };
}

export function createCustomer(parent, x, z, rotation = 0, size = 0.42) {
  const house = createHouse({ width: 1.5, depth: 1.15, wall: 0.76 });
  house.group.position.set(x, 0, z);
  house.group.rotation.y = rotation;
  house.group.scale.setScalar(size);
  parent.add(house.group);
  let glow = 0;
  return {
    entry: [x, 0.98 * size, z + 0.5 * size],
    update(delta, power) {
      glow += (power - glow) * Math.min(delta * 1.2, 1);
      house.windowGlass.emissiveIntensity = glow * 1.3;
      house.lamp.emissiveIntensity = glow * 2.4;
    }
  };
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
