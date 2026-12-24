import {
  add, animateSway, bake, box, createRandom, createTurbine, crownsOf, cylinder, group, metal, paint, rod,
  roughen, roundedBox, turfMaterial
} from "../models.js";
import { createPole, createPowerLines, createPylon, createTransformer } from "./grid.js";
import { createCustomer, createGround, createWorker, plantTrees, scatterGrass } from "./parts.js";
import { damp } from "../three-utils.js";

function createGear(parent, radius, depth, teeth, material, position) {
  const gear = group(parent, position);
  add(gear, cylinder(radius, radius, depth, 28), material, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const angle = (tooth / teeth) * Math.PI * 2;
    add(gear, box(radius * 0.2, radius * 0.22, depth), material, [Math.cos(angle) * radius * 1.05, Math.sin(angle) * radius * 1.05, 0], [0, 0, angle]);
  }
  add(gear, cylinder(radius * 0.3, radius * 0.3, depth * 1.4, 16), metal("#6f7c80"), [0, 0, 0], [Math.PI / 2, 0, 0]);
  return gear;
}

function createSheep(parent, x, z, rotation) {
  const sheep = group(parent, [x, 0, z], [0, rotation, 0]);
  const wool = paint("#fbf8ef", { flatShading: true, roughness: 1 });
  const dark = paint("#4a4038");
  add(sheep, roughen(new THREE.IcosahedronGeometry(0.16, 2), 0.14, x).scale(1.3, 0.95, 1), wool, [0, 0.24, 0]);
  const head = group(sheep, [0.22, 0.3, 0]);
  add(head, new THREE.SphereGeometry(0.07, 14, 10).scale(1.25, 1, 0.85), dark, [0.03, 0, 0]);
  add(head, new THREE.IcosahedronGeometry(0.055, 1), wool, [-0.01, 0.055, 0]);
  [-1, 1].forEach((side) => add(head, new THREE.SphereGeometry(0.03, 8, 6).scale(0.6, 0.5, 1.4), dark, [-0.01, 0.015, side * 0.08]));
  [-0.1, 0.1].forEach((dx) => [-0.07, 0.07].forEach((dz) => add(sheep, cylinder(0.016, 0.014, 0.16, 6), dark, [dx, 0.08, dz])));
  return head;
}

export function buildWind(root) {
  createGround(root);
  const hill = add(root, roughen(new THREE.SphereGeometry(2.4, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), 0.02).scale(1.2, 0.18, 0.72), turfMaterial(5), [-0.4, -0.02, -0.5]);
  hill.castShadow = false;
  const trees = plantTrees(root, [["pine", -3.2, -1.95, 1.1], ["pine", -2.65, -2.1, 0.9], ["tree", 3.2, -1.9, 0.95], ["pine", 1.3, -2.1, 0.75]]);
  scatterGrass(root, 7.4, 5, 420, (x, z) => ((x + 0.4) / 2.9) ** 2 + ((z + 0.5) / 1.8) ** 2 < 1);

  const facing = 0.95;
  const main = createTurbine(3.05, 1.55, true);
  main.group.position.set(-0.4, 0.38, -0.2);
  main.group.rotation.y = facing;
  main.head.scale.setScalar(2.1);
  main.head.position.y += 0.2;
  main.rotor.scale.setScalar(0.62);
  root.add(main.group);

  const steel = metal("#c3ccd0", 0.28);
  const inside = group(main.head, [0, 0.05, 0]);
  const slowShaft = add(inside, cylinder(0.035, 0.035, 0.32, 16), steel, [0, 0, 0.16], [Math.PI / 2, 0, 0]);
  add(inside, roundedBox(0.09, 0.09, 0.06, 0.01), paint("#4c6a72"), [0, -0.03, 0.2]);
  const bigGear = createGear(inside, 0.098, 0.05, 16, metal("#d9a441", 0.35), [0, 0, -0.02]);
  const smallGear = createGear(inside, 0.04, 0.05, 8, metal("#b9803a", 0.35), [0, 0.142, -0.02]);
  add(inside, cylinder(0.014, 0.014, 0.2, 12), steel, [0, 0.142, -0.13], [Math.PI / 2, 0, 0]);
  const generator = group(inside, [0, 0.03, -0.35]);
  add(generator, cylinder(0.108, 0.108, 0.24, 28), paint("#2f7d63", { roughness: 0.4, metalness: 0.3 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let ring = 0; ring < 5; ring += 1) add(generator, new THREE.TorusGeometry(0.111, 0.008, 8, 32), metal("#c77a3b", 0.3), [0, 0, -0.08 + ring * 0.04]);
  add(generator, box(0.2, 0.05, 0.2), paint("#46575a"), [0, -0.11, 0]);

  const others = [[2.35, -1.15, 2.3, 1.02], [-2.55, -0.85, 2.05, 0.92]].map(([x, z, height, blade]) => {
    const turbine = createTurbine(height, blade);
    turbine.group.position.set(x, x < 0 ? 0.14 : 0, z);
    turbine.group.rotation.y = facing;
    root.add(turbine.group);
    return turbine;
  });

  const heads = [createSheep(root, -0.35, 2.0, 2.6), createSheep(root, -1.35, 1.75, 0.5), createSheep(root, -2.4, 1.55, 0.3)];
  const transformer = createTransformer(root, [1.0, 0, 1.5], 0, 0.85);
  const { hooks } = createPylon(root, [2.0, 0, 1.15], 1.9, -1.15);
  const customer = createCustomer(root, 3.05, 1.65, -0.2, 0.46);
  const pole = createPole(root, [3.1, 0, 0.9], 1.05, -1.15, true);
  const hillAt = (x, z) => 0.43 * Math.sqrt(Math.max(1 - ((x + 0.4) / 2.88) ** 2 - ((z + 0.5) / 1.73) ** 2, 0)) + 0.012;
  const trench = (fromX, fromZ, toX, toZ) => ({
    path: Array.from({ length: 13 }, (_, index) => {
      const ratio = index / 12;
      const x = fromX + (toX - fromX) * ratio;
      const z = fromZ + (toZ - fromZ) * ratio;
      return [x, hillAt(x, z), z];
    })
  });
  const electricity = createPowerLines(root, [
    [trench(-0.32, 0.05, 0.5, 1.45), trench(-2.5, -0.65, 0.45, 1.55), trench(2.3, -0.95, 0.55, 1.45)],
    [{ path: [[0.5, 0.02, 1.5], [0.65, 0.02, 1.5], [0.8, 0.06, 1.5]] }],
    hooks.map((hook, index) => [transformer.high[index], hook, 0.06]),
    hooks.map((hook, index) => [hook, pole.hooks[index], 0.08]),
    [[pole.hooks[2], customer.entry, 0.04]]
  ]);
  add(root, box(0.13, 0.24, 0.1), paint("#d9ddd5"), [0.5, 0.12, 1.5]);
  add(root, box(0.06, 0.05, 0.006), paint("#f2b705"), [0.5, 0.17, 1.553]);

  const mast = group(root, [-2.75, 0, 0.75]);
  const mastSteel = metal("#9aa9ad", 0.45);
  const mastCorner = (index, y) => [Math.cos(index * 2.094) * 0.045, y, Math.sin(index * 2.094) * 0.045];
  for (let step = 0; step < 9; step += 1) {
    [0, 1, 2].forEach((index) => {
      rod(mast, mastCorner(index, step * 0.2), mastCorner(index, step * 0.2 + 0.2), 0.006, mastSteel, 5);
      rod(mast, mastCorner(index, step * 0.2), mastCorner(index + 1, step * 0.2 + 0.2), 0.0035, mastSteel, 4);
    });
  }
  [0, 1, 2].forEach((index) => rod(mast, [0, 1.6, 0], [Math.cos(index * 2.094 + 0.5) * 0.55, 0.02, Math.sin(index * 2.094 + 0.5) * 0.55], 0.0025, mastSteel, 4));
  rod(mast, [-0.16, 1.82, 0], [0.16, 1.82, 0], 0.006, mastSteel, 5);
  const cups = group(mast, [0.15, 1.9, 0]);
  add(cups, cylinder(0.007, 0.007, 0.1, 6), mastSteel, [0, -0.04, 0]);
  [0, 1, 2].forEach((index) => {
    const arm = group(cups, [0, 0, 0], [0, index * 2.094, 0]);
    add(arm, box(0.075, 0.005, 0.005), mastSteel, [0.037, 0, 0]);
    add(arm, new THREE.SphereGeometry(0.022, 12, 8, 0, Math.PI), paint("#cf4a3a", { side: THREE.DoubleSide }), [0.078, 0, 0]);
  });
  const vane = group(mast, [-0.15, 1.88, 0], [0, facing, 0]);
  add(vane, box(0.006, 0.05, 0.13), paint("#f7f4ea"), [0, 0, -0.03]);

  const wood = paint("#a5774c");
  for (let index = 0; index < 11; index += 1) add(root, cylinder(0.018, 0.022, 0.27, 7), wood, [-3.2 + index * 0.36, 0.13, 2.3]);
  [0.1, 0.2].forEach((y) => add(root, box(3.65, 0.028, 0.016), wood, [-1.4, y, 2.3]));
  const technician = createWorker(root, [0.35, 0.12, 0.75], 2.4);


  const streakMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false });
  const wind = group(root, [-0.4, 0, -0.2], [0, facing, 0]);
  const random = createRandom(29);
  const streaks = Array.from({ length: 24 }, () => {
    const points = Array.from({ length: 5 }, (_, index) => new THREE.Vector3(Math.sin(index * 1.3) * 0.035, Math.cos(index) * 0.03, index * -0.24));
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 14, 0.009, 5), streakMaterial);
    mesh.position.set((random() - 0.5) * 3.6, 1.6 + random() * 3, 0);
    mesh.raycast = () => {};
    wind.add(mesh);
    return { mesh, start: random() };
  });
  let travel = 0;
  let spin = 0;

  bake(root, [...crownsOf(trees), cups, vane, ...technician.moving, main.rotor, slowShaft, bigGear, smallGear, ...others.map(({ rotor }) => rotor), ...heads]);
  return {
    pins: [
      { at: [-1.0, 3.75, -0.6], title: "Gearbox dan generator", text: "Penutupnya dibuat tembus pandang. Roda gigi mempercepat putaran, lalu generator hijau mengubahnya menjadi listrik." },
      { at: [0.35, 4.55, 0.4], title: "Bilah turbin", text: "Bilahnya pipih di satu sisi dan melengkung di sisi lain, sehingga angin menimbulkan gaya angkat seperti pada sayap pesawat." },
      { at: [1.0, 0.85, 1.5], title: "Trafo", text: "Kabel dari tiga turbin berkumpul di sini. Trafo menaikkan tegangan supaya listrik yang hilang di jalan lebih sedikit." },
      { at: [2.0, 1.05, 1.2], title: "Tiang transmisi", text: "Titik kuning adalah listrik yang bergerak di kabel menuju rumah. Makin kencang anginnya, makin deras alirannya." }
    ],
    update({ delta, time, level, power }) {
      const speed = level * 30;
      const target = power === 0 ? 0 : 0.7 + power * 2.6;
      spin = damp(spin, target, 1.6, delta);
      main.rotor.rotation.z -= delta * spin;
      slowShaft.rotation.y += delta * spin;
      bigGear.rotation.z -= delta * spin;
      smallGear.rotation.z += delta * spin * 2.45;
      others.forEach(({ rotor }, index) => { rotor.rotation.z -= delta * spin * (1.15 + index * 0.1); });
      travel += delta * speed * 0.045;
      electricity(delta, power);
      customer.update(delta, power);
      cups.rotation.y += delta * speed * 0.6;
      vane.rotation.y = facing + Math.sin(time * 1.3) * 0.12 * Math.min(speed / 8, 1);
      technician.worker.rotation.y = 2.4 + Math.sin(time * 0.6) * 0.3;
      streakMaterial.opacity = Math.min(speed / 12, 1) * 0.65;
      streaks.forEach(({ mesh, start }) => {
        const ratio = (travel + start) % 1;
        mesh.position.z = 4 - ratio * 7.4;
        mesh.scale.z = (0.5 + speed / 20) * Math.max(Math.min(ratio * 5, (1 - ratio) * 5, 1), 0.01);
      });
      heads.forEach((head, index) => { head.rotation.z = -0.35 + Math.sin(time * 0.8 + index * 2) * 0.35; });
      animateSway(trees, time * (1 + level), 0.4 + level * 3);
    }
  };
}
