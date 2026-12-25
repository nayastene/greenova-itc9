import { createStage, damp } from "./three-utils.js";
import {
  add, animateSway, bake, box, createCloud, createGrass, createPine, createRandom, createTree, crownsOf, cylinder, drawTexture, group,
  instances, metal, paint, roughen, roundedBox, turfMaterial
} from "./models.js";
import { createWasteItem } from "./waste-items.js";

const BIN_COLORS = { organik: "#2f9a48", "daur-ulang": "#efb20a", residu: "#6d7479", b3: "#cf4330" };
const HOME = { x: 0, y: 3.2, z: 0.9 };

function createLabel(text, color) {
  return drawTexture(1024, 512, (context, width, height) => {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.lineWidth = 34;
    context.strokeStyle = color;
    context.strokeRect(17, 17, width - 34, height - 34);
    context.fillStyle = "#12322b";
    context.textAlign = "center";
    context.textBaseline = "middle";
    const words = text === "Daur ulang" ? ["Daur", "ulang"] : [text];
    context.font = `800 ${words.length > 1 ? 210 : 230}px 'Bricolage Grotesque', 'Trebuchet MS', sans-serif`;
    words.forEach((word, index) => context.fillText(word, width / 2, height / 2 + 14 + (index - (words.length - 1) / 2) * 196, width - 120));
  });
}

function createBin(id, name) {
  const color = BIN_COLORS[id];
  const bin = group();
  const plastic = paint(color, { roughness: 0.42, envMapIntensity: 0.6 });
  const darker = paint(`#${new THREE.Color(color).multiplyScalar(0.74).getHexString()}`, { roughness: 0.5 });
  const rubber = paint("#23292b", { roughness: 0.9 });

  const body = roundedBox(1.12, 1.35, 0.98, 0.07, 4);
  const position = body.attributes.position;
  for (let index = 0; index < position.count; index += 1) {
    const ratio = 0.8 + ((position.getY(index) + 0.675) / 1.35) * 0.2;
    position.setX(index, position.getX(index) * ratio);
    position.setZ(index, position.getZ(index) * ratio);
  }
  body.computeVertexNormals();
  add(bin, body, plastic, [0, 0.86, 0]);
  [-0.37, 0.37].forEach((x) => add(bin, box(0.05, 1.05, 0.03), darker, [x * 1.04, 0.8, 0.46], [0.07, 0, 0]));
  add(bin, roundedBox(1.22, 0.1, 1.08, 0.04), darker, [0, 1.5, 0]);
  add(bin, box(1.02, 0.02, 0.88), paint("#15201d", { roughness: 1 }), [0, 1.546, 0]);
  add(bin, cylinder(0.035, 0.035, 0.86, 14), rubber, [0, 1.46, -0.66], [0, 0, Math.PI / 2]);
  [-0.4, 0.4].forEach((x) => add(bin, box(0.07, 0.08, 0.2), darker, [x, 1.47, -0.57]));
  add(bin, cylinder(0.03, 0.03, 1.1, 12), metal(), [0, 0.17, -0.36], [0, 0, Math.PI / 2]);
  [-0.55, 0.55].forEach((x) => {
    add(bin, new THREE.TorusGeometry(0.13, 0.05, 12, 28), rubber, [x, 0.17, -0.36], [0, Math.PI / 2, 0]);
    add(bin, cylinder(0.1, 0.1, 0.07, 22), paint("#c9d1d2"), [x, 0.17, -0.36], [0, 0, Math.PI / 2]);
    add(bin, cylinder(0.035, 0.035, 0.1, 12), darker, [x, 0.17, -0.36], [0, 0, Math.PI / 2]);
  });
  [-0.32, 0.32].forEach((x) => add(bin, roundedBox(0.16, 0.2, 0.16, 0.03), darker, [x, 0.1, 0.32]));

  const label = add(bin, new THREE.PlaneGeometry(0.86, 0.43), paint("#ffffff", { map: createLabel(name, color), roughness: 0.55 }), [0, 0.98, 0.488], [0.07, 0, 0]);
  label.castShadow = false;

  const lid = group(bin, [0, 1.56, -0.52]);
  add(lid, roundedBox(1.26, 0.1, 1.12, 0.045, 4), plastic, [0, 0.05, 0.54]);
  add(lid, roundedBox(0.9, 0.05, 0.72, 0.024, 3), darker, [0, 0.11, 0.52]);
  add(lid, roundedBox(0.36, 0.07, 0.12, 0.03, 3), darker, [0, 0.05, 1.13]);
  [-0.42, 0.42].forEach((x) => add(lid, cylinder(0.045, 0.045, 0.13, 14), rubber, [x, 0.02, 0], [0, 0, Math.PI / 2]));

  bake(bin, [lid]);
  bin.userData.id = id;
  return { id, bin, lid, open: 0, hop: 0, shake: 0 };
}

function createPark(root) {
  const paving = [];
  const tones = ["#cfd3c8", "#c4c9bd", "#d9dbd0", "#bcc3b8"];
  for (let row = 0; row < 21; row += 1) {
    for (let column = 0; column < 19; column += 1) {
      paving.push({ position: [(column - 9) * 0.76 + (row % 2) * 0.38, -0.05, (row - 2.6) * 0.62], color: tones[(row * 5 + column * 3) % 4] });
    }
  }
  const tiles = instances(root, roundedBox(0.735, 0.1, 0.595, 0.02, 2), paint("#ffffff", { roughness: 0.95 }), paving);
  tiles.castShadow = false;
  add(root, box(15.4, 0.12, 13.4), paint("#8f978c", { roughness: 1 }), [0, -0.12, 3.8]).castShadow = false;
  add(root, box(15.4, 0.34, 4.6), turfMaterial(4), [0, -0.1, -4.7]).castShadow = false;

  const hedge = paint("#ffffff", { flatShading: true, roughness: 0.95 });
  const bushes = Array.from({ length: 44 }, (_, index) => ({
    position: [(index - 21.5) * 0.35, 0.32 + Math.sin(index * 2.7) * 0.04, -2.65 + Math.sin(index * 1.7) * 0.05],
    rotation: [index, index * 2, 0],
    color: ["#3f8a45", "#4c9a4c", "#357a40"][index % 3]
  }));
  instances(root, roughen(new THREE.IcosahedronGeometry(0.33, 2), 0.16, 4), hedge, bushes);

  const trees = [["tree", -6, -4.4, 2.3], ["pine", -4.4, -5.3, 2.5], ["tree", -2.7, -4.8, 1.9], ["tree", 2.9, -4.7, 2], ["pine", 4.6, -5.2, 2.6], ["tree", 6.1, -4.2, 2.2]].map(([kind, x, z, size], index) => {
    const tree = (kind === "pine" ? createPine : createTree)(size, index + 3);
    tree.position.set(x, 0.05, z);
    root.add(tree);
    return tree;
  });
  createGrass(root, 240, 61, (random) => [(random() - 0.5) * 14.5, 0.07, -3 - random() * 3.4]);

  const wood = paint("#a87143", { roughness: 0.8 });
  const iron = metal("#33423f", 0.55);
  const bench = group(root, [5.3, 0, -1.25], [0, -0.4, 0]);
  [0, 1, 2].forEach((index) => add(bench, roundedBox(1.7, 0.05, 0.14, 0.018), wood, [0, 0.46, index * 0.17 - 0.12]));
  [0, 1, 2].forEach((index) => add(bench, roundedBox(1.7, 0.12, 0.04, 0.018), wood, [0, 0.62 + index * 0.16, -0.26 - index * 0.03], [-0.15, 0, 0]));
  [-0.68, 0.68].forEach((x) => {
    add(bench, box(0.05, 0.46, 0.05), iron, [x, 0.22, 0.2]);
    add(bench, box(0.05, 1.05, 0.05), iron, [x, 0.5, -0.28], [-0.12, 0, 0]);
    add(bench, box(0.05, 0.05, 0.52), iron, [x, 0.42, -0.03]);
  });

  const lamp = group(root, [-5.4, 0, -1.7]);
  add(lamp, cylinder(0.1, 0.14, 0.24, 18), iron, [0, 0.12, 0]);
  add(lamp, cylinder(0.04, 0.055, 2.9, 14), iron, [0, 1.5, 0]);
  add(lamp, cylinder(0.24, 0.1, 0.1, 20), iron, [0, 3.36, 0]);
  add(lamp, cylinder(0.05, 0.13, 0.09, 18), iron, [0, 2.96, 0]);
  add(lamp, cylinder(0.17, 0.12, 0.34, 18), paint("#fff3cf", { emissive: "#ffd98a", emissiveIntensity: 1.2 }), [0, 3.16, 0]);

  const flowers = ["#e2607a", "#f2b705", "#ffffff"].map((tone) => paint(tone));
  for (let index = 0; index < 34; index += 1) add(root, new THREE.IcosahedronGeometry(0.06, 1), flowers[index % 3], [(index - 16.5) * 0.44, 0.24 + (index % 4) * 0.03, -2.24 - (index % 3) * 0.05]);
  return trees;
}

function createPigeon(parent, x, z, rotation, tone) {
  const bird = group(parent, [x, 0, z], [0, rotation, 0]);
  const feather = paint(tone, { roughness: 0.85 });
  const leg = paint("#e0785a");
  add(bird, new THREE.SphereGeometry(0.1, 20, 14).scale(1.45, 0.9, 0.85), feather, [0, 0.16, 0], [0, 0, 0.2]);
  add(bird, new THREE.ConeGeometry(0.05, 0.2, 10).scale(1, 1, 0.55), feather, [-0.18, 0.13, 0], [0, 0, 1.4]);
  [-1, 1].forEach((side) => {
    add(bird, new THREE.SphereGeometry(0.08, 14, 10).scale(1.5, 0.65, 0.3), paint("#7d8b96"), [-0.03, 0.17, side * 0.075], [0, 0, 0.15]);
    add(bird, cylinder(0.007, 0.007, 0.09, 6), leg, [0.01, 0.045, side * 0.03]);
    add(bird, box(0.05, 0.008, 0.03), leg, [0.025, 0.004, side * 0.03]);
  });
  const head = group(bird, [0.1, 0.2, 0]);
  add(head, cylinder(0.034, 0.05, 0.11, 14), paint("#3f8f7a", { roughness: 0.4 }), [0.02, 0.03, 0], [0, 0, -0.3]);
  add(head, new THREE.SphereGeometry(0.046, 16, 12), feather, [0.045, 0.1, 0]);
  add(head, new THREE.ConeGeometry(0.014, 0.05, 8), paint("#4a4038"), [0.1, 0.095, 0], [0, 0, -Math.PI / 2]);
  [-1, 1].forEach((side) => add(head, new THREE.SphereGeometry(0.008, 8, 6), paint("#1d2426"), [0.063, 0.11, side * 0.038]));
  return { bird, head, x, z, rotation };
}

function createLeafFall(parent) {
  const random = createRandom(271);
  const tones = ["#c9873a", "#d9b24a", "#8fae4a"];
  const leaves = Array.from({ length: 16 }, (_, index) => ({ x: (random() > 0.5 ? 1 : -1) * (2.6 + random() * 3.4), z: -1.8 + random() * 1.6, start: random() * 9, color: tones[index % 3], position: [0, -50, 0] }));
  const shape = new THREE.SphereGeometry(0.07, 8, 4).scale(1, 0.12, 0.55);
  const mesh = instances(parent, shape, paint("#ffffff"), leaves);
  const helper = new THREE.Object3D();
  return (time) => {
    leaves.forEach(({ x, z, start }, index) => {
      const age = (time + start) % 9;
      const fall = Math.min(age / 6, 1);
      const sway = 1 - fall * 0.9;
      helper.position.set(x + Math.sin(age * 1.8 + index) * 0.4 * sway, 3.7 * (1 - fall) + 0.02, z + fall * 1.5);
      helper.rotation.set(Math.sin(age * 2.4) * sway, age * sway, Math.cos(age * 2) * 0.8 * sway);
      helper.scale.setScalar(Math.max(Math.min(age * 2, (9 - age) * 1.5, 1), 0.0001));
      helper.updateMatrix();
      mesh.setMatrixAt(index, helper.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export async function createWasteScene(container, categories, onChoose) {
  const stage = createStage(container, {
    label: "Game pilah sampah 3D. Seret sampah ke tong, atau klik tongnya.",
    position: [0, 3.6, 11.6],
    target: [0, 1.95, 0],
    fov: 31,
    aspect: 1.32,
    shadow: 7.5,
    canRotate: false,
    onFrame: update
  });
  const { root, scene, canvas } = stage;
  await stage.breathe();
  const trees = createPark(root);
  await stage.breathe();

  const bins = categories.map(({ id, nama }, index) => {
    const model = createBin(id, nama);
    model.bin.position.set((index - 1.5) * 1.66, 0, 0.35);
    model.bin.userData.onPick = () => choose(id);
    root.add(model.bin);
    return model;
  });
  await stage.breathe();
  const pigeons = [[4.3, 1.5, 2.6, "#a9b4bd"], [3.75, 1.95, 0.5, "#c9ced1"], [-4.3, 1.4, 0.3, "#9aa6b0"]].map(([x, z, turn, tone]) => createPigeon(root, x, z, turn, tone));
  const dropLeaves = createLeafFall(root);
  await stage.breathe();
  bake(root, [...crownsOf(trees), ...pigeons.map(({ head }) => head), ...pigeons.map(({ bird }) => bird), ...bins.map(({ bin }) => bin), ...bins.map(({ lid }) => lid)]);

  const clouds = [[-5.2, 5.1, -9, 1.3], [4.6, 5.6, -10, 1.5]].map(([x, y, z, size]) => {
    const cloud = createCloud(size);
    cloud.position.set(x, y, z);
    scene.add(cloud);
    return { cloud, x };
  });

  const confettiColors = ["#f2b705", "#5fc79b", "#e2607a", "#4aa8cf"];
  const confetti = instances(scene, new THREE.PlaneGeometry(0.08, 0.13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), Array.from({ length: 70 }, (_, index) => ({ position: [0, -50, 0], color: confettiColors[index % 4] })));
  confetti.castShadow = false;
  const helper = new THREE.Object3D();
  const random = createRandom(909);
  const pieces = Array.from({ length: 70 }, () => ({ angle: random() * Math.PI * 2, power: 1 + random() * 2.6 }));
  let burst = null;

  let item = null;
  let locked = true;
  let hovered = null;
  let flight = null;
  let entrance = 0;
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -HOME.z - 0.6);
  const dragPoint = new THREE.Vector3();
  const goal = new THREE.Vector3();
  let dragging = false;

  function choose(id) {
    if (!locked && item && !flight) onChoose(id);
  }

  function nearestBin() {
    if (!item || item.position.y > 2.75) return null;
    return bins.reduce((best, model) => (Math.abs(model.bin.position.x - item.position.x) < Math.abs(best.bin.position.x - item.position.x) ? model : best));
  }

  stage.onHover = (node) => {
    hovered = node && !locked ? node.userData.id : null;
  };

  canvas.addEventListener("pointerdown", (event) => {
    if (locked || flight || !item) return;
    const hit = stage.getPointerRay(event).intersectObject(item, true).length > 0;
    const touchHit = event.pointerType !== "mouse" && stage.getPointerRay(event).ray.distanceToPoint(item.position) < 0.8;
    if (!hit && !touchHit) return;
    dragging = true;
    dragPoint.copy(item.position);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (dragging) stage.getPointerRay(event).ray.intersectPlane(dragPlane, dragPoint);
  });
  canvas.addEventListener("touchmove", (event) => {
    if (dragging) event.preventDefault();
  }, { passive: false });
  const release = (event) => {
    if (!dragging) return;
    dragging = false;
    const target = event.type === "pointerup" ? nearestBin() : null;
    if (target) choose(target.id);
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  function setItem({ bentuk3d, warna }) {
    if (item) scene.remove(item);
    item = createWasteItem(bentuk3d, warna);
    item.position.set(HOME.x, HOME.y + 2.2, HOME.z);
    scene.add(item);
    entrance = 0;
    flight = null;
    locked = false;
  }

  function throwInto(chosenId, correctId) {
    locked = true;
    hovered = null;
    dragging = false;
    const correct = bins.find(({ id }) => id === correctId);
    if (chosenId !== correctId) bins.find(({ id }) => id === chosenId).shake = 1;
    flight = { from: item.position.clone(), target: correct, progress: chosenId === correctId ? 0 : -0.45, celebrate: chosenId === correctId };
  }

  function startBurst(x) {
    burst = { age: 0, x };
  }

  function updateBurst(delta) {
    if (!burst) return;
    burst.age += delta;
    for (let index = 0; index < 70; index += 1) {
      const { angle, power } = pieces[index];
      const time = burst.age;
      helper.position.set(burst.x + Math.cos(angle) * power * time * 0.75, 2 + power * 1.9 * time - 3.6 * time * time, 0.6 + Math.sin(angle) * power * time * 0.5);
      helper.rotation.set(time * 7 + index, time * 5 + index, index);
      helper.scale.setScalar(Math.max(1 - time / 1.7, 0.0001));
      helper.updateMatrix();
      confetti.setMatrixAt(index, helper.matrix);
    }
    confetti.instanceMatrix.needsUpdate = true;
    if (burst.age > 1.7) burst = null;
  }

  function updateItem(delta, time) {
    if (!item) return;
    entrance = Math.min(entrance + delta * 1.7, 1);

    if (flight) {
      flight.progress += delta * 1.55;
      const ratio = Math.min(Math.max(flight.progress, 0), 1);
      const { x, z } = flight.target.bin.position;
      item.position.x = flight.from.x + (x - flight.from.x) * ratio;
      item.position.z = flight.from.z + (z - flight.from.z) * ratio;
      item.position.y = flight.from.y + (1.25 - flight.from.y) * ratio * ratio + Math.sin(ratio * Math.PI) * 1.35;
      item.rotation.y += delta * 7;
      item.rotation.z = ratio * 2.2;
      item.scale.setScalar(1.2 - ratio * 0.6);
      if (ratio === 1) {
        flight.target.hop = 1;
        if (flight.celebrate) startBurst(x);
        scene.remove(item);
        item = null;
        flight = null;
      }
      return;
    }

    if (dragging) {
      goal.copy(dragPoint);
    } else {
      const bounce = 1 - (1 - entrance) ** 3;
      goal.set(HOME.x, HOME.y + (1 - bounce) * 1.6 + Math.sin(time * 1.7) * 0.07, HOME.z);
    }
    item.position.x = damp(item.position.x, goal.x, dragging ? 22 : 8, delta);
    item.position.y = damp(item.position.y, goal.y, dragging ? 22 : 8, delta);
    item.position.z = damp(item.position.z, goal.z, 10, delta);
    item.rotation.y += delta * (dragging ? 0.2 : 0.7);
    item.rotation.z = damp(item.rotation.z, dragging ? (item.position.x - goal.x) * 0.8 : 0, 8, delta);
    item.scale.setScalar(damp(item.scale.x, dragging ? 1.32 : 1.2, 10, delta));
  }

  function update(delta, time, realDelta) {
    updateItem(realDelta, time);
    updateBurst(realDelta);
    const target = dragging ? nearestBin() : null;
    bins.forEach((model, index) => {
      const { bin, lid, id } = model;
      const receiving = flight && flight.target === model && flight.progress > -0.1;
      const wantsOpen = receiving ? 1 : target === model ? 0.75 : hovered === id ? 0.35 : 0;
      model.open = damp(model.open, wantsOpen, receiving ? 14 : 9, realDelta);
      lid.rotation.x = -model.open * 1.75;
      model.hop = Math.max(model.hop - realDelta * 2.1, 0);
      model.shake = Math.max(model.shake - realDelta * 1.7, 0);
      const squash = Math.sin(model.hop * Math.PI * 3) * model.hop * 0.09;
      bin.scale.set(1 + squash, 1 - squash, 1 + squash);
      bin.position.x = (index - 1.5) * 1.66 + Math.sin(model.shake * 34) * model.shake * 0.09;
      bin.position.y = damp(bin.position.y, hovered === id || target === model ? 0.1 : 0, 10, realDelta);
    });
    animateSway(trees, time);
    dropLeaves(time);
    pigeons.forEach(({ bird, head, x, z, rotation }, index) => {
      const cycle = (time * 0.32 + index * 0.37) % 1;
      const pecking = cycle < 0.45;
      const walk = Math.max((cycle - 0.45) / 0.55, 0);
      const step = Math.sin(walk * Math.PI * 2) * 0.28;
      bird.position.x = x + Math.cos(rotation) * step;
      bird.position.z = z - Math.sin(rotation) * step;
      bird.rotation.y = rotation + Math.sin(walk * Math.PI) * 0.8;
      head.rotation.z = pecking ? -Math.max(Math.sin(cycle * 42), 0) * 1.25 : 0;
      head.position.x = 0.1 + (pecking ? 0 : Math.sin(time * 9) * 0.015);
    });
    clouds.forEach(({ cloud, x }, index) => { cloud.position.x = x + Math.sin(time * 0.08 + index * 2) * 1.4; });
  }

  stage.finish();
  return { setItem, throwInto, clear: () => { locked = true; } };
}
