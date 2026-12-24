import {
  add, animateSway, bake, box, createRandom, crownsOf, cylinder, drawTexture, earthMaterial, glass, group, instances, lathe, linear, metal,
  paint, pipe, rod, roughen, turfMaterial
} from "../models.js";
import { createPole, createPowerLines, createPylon, createTransformer, createWallBushings } from "./grid.js";
import { createHall } from "./hall.js";
import { createCustomer, createFlow, createSteam, createWorker, plantTrees, scatterGrass } from "./parts.js";
import { damp } from "../three-utils.js";

export function buildGeothermal(root) {
  const width = 7.2;
  const depth = 3.6;
  const wave = (level, x) => Math.sin(x * 0.9 + level * 1.7) * 0.09 + Math.sin(x * 2.1 + level) * 0.035;
  const layers = [
    [0, -0.18, "#64a344"], [-0.18, -0.5, "#a5774f"], [-0.5, -1.0, "#c4a57e"], [-1.0, -1.72, "#83959d"], [-1.72, -2.25, "#6d5959"], [-2.25, -2.75, "#3a2525"]
  ];
  layers.forEach(([top, bottom, color], index) => {
    const points = [];
    for (let step = 0; step <= 36; step += 1) {
      const x = (step / 36 - 0.5) * width;
      points.push(new THREE.Vector2(x, top + (index === 0 ? 0 : wave(index, x))));
    }
    for (let step = 36; step >= 0; step -= 1) {
      const x = (step / 36 - 0.5) * width;
      points.push(new THREE.Vector2(x, bottom + (index === 5 ? 0 : wave(index + 1, x))));
    }
    const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth, bevelEnabled: false });
    add(root, geometry, index === 0 ? turfMaterial() : earthMaterial(color, 0.55), [0, 0, -depth / 2]);
  });
  const front = depth / 2;
  const random = createRandom(64);

  const strata = [["#75543a", -0.34, 34, 0.026], ["#b99c77", -0.76, 40, 0.038], ["#7f9097", -1.36, 40, 0.05], ["#6c5654", -1.98, 38, 0.05]];
  strata.forEach(([color, y, count, size]) => instances(root, roughen(new THREE.IcosahedronGeometry(size, 1), 0.3, size * 90), paint("#ffffff", { flatShading: true }), Array.from({ length: count }, () => ({
    position: [(random() - 0.5) * (width - 0.3), y + (random() - 0.5) * 0.3, front],
    rotation: [0, 0, random() * 0.5],
    scale: [1.4, 0.8, 0.3],
    color
  }))));

  const lava = drawTexture(1024, 128, (context, w, h) => {
    context.fillStyle = "#e8430f";
    context.fillRect(0, 0, w, h);
    for (let index = 0; index < 190; index += 1) {
      const x = random() * w;
      const y = random() * h;
      const radius = 14 + random() * 46;
      const heat = context.createRadialGradient(x, y, 0, x, y, radius);
      const tone = ["255, 214, 92", "255, 142, 38", "150, 26, 8"][index % 3];
      heat.addColorStop(0, `rgba(${tone}, 0.85)`);
      heat.addColorStop(1, `rgba(${tone}, 0)`);
      [x - w, x, x + w].forEach((shift) => {
        context.setTransform(1, 0, 0, 1, shift - x, 0);
        context.fillStyle = heat;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      });
      context.setTransform(1, 0, 0, 1, 0, 0);
    }
  });
  lava.wrapS = THREE.RepeatWrapping;
  const lavaGeometry = new THREE.PlaneGeometry(width - 0.02, 0.4, 60, 1);
  const edge = lavaGeometry.attributes.position;
  for (let index = 0; index < edge.count; index += 1) {
    const x = edge.getX(index);
    if (edge.getY(index) > 0) edge.setY(index, 0.2 + Math.sin(x * 1.9) * 0.06 + Math.sin(x * 4.3) * 0.03);
  }
  const magma = add(root, lavaGeometry, new THREE.MeshBasicMaterial({ map: lava, toneMapped: false }), [0, -2.54, front + 0.012]);
  magma.castShadow = false;

  const pocket = new THREE.Shape();
  pocket.absellipse(0, 0, 2.5, 0.24, 0, Math.PI * 2);
  const reservoir = add(root, new THREE.ExtrudeGeometry(pocket, { depth: 0.05, bevelEnabled: false, curveSegments: 40 }), paint("#3ba4c4", { transparent: true, opacity: 0.85, roughness: 0.15, emissive: "#e0662c", emissiveIntensity: 0.12 }), [0, -1.4, front - 0.02]);
  reservoir.castShadow = false;
  const bubbles = Array.from({ length: 26 }, (_, index) => {
    const bubble = add(root, new THREE.SphereGeometry(0.028 + (index % 3) * 0.012, 12, 8), paint("#e8fbff", { transparent: true, opacity: 0.85, roughness: 0.1 }), [0, 0, 0]);
    bubble.castShadow = false;
    return bubble;
  });

  const well = (x, color, bottomX) => {
    const route = [[x, 0.1, front + 0.03], [x, -0.7, front + 0.03], [(x + bottomX) / 2, -1.12, front + 0.03], [bottomX, -1.4, front + 0.03]];
    const casing = pipe(route, 0.075, glass(color, 0.42), root);
    casing.castShadow = false;
    return route;
  };
  const productionRoute = well(-1.45, "#ff9a5c", -0.95);
  const injectionRoute = well(2.45, "#5cb8e8", 1.75);
  const production = createFlow(root, [...productionRoute].reverse(), 24, "#ff7a2e", 0.045);
  const injection = createFlow(root, injectionRoute, 20, "#2f9ee0", 0.045);

  scatterGrass(root, width, depth, 260, (x, z) => Math.abs(z) < 1.25 && x > -2.2);
  const steel = metal("#d5dddf", 0.28);
  const wellhead = (x, color) => {
    const head = group(root, [x, 0, front - 0.3]);
    add(head, box(0.5, 0.05, 0.5), paint("#a9b0aa"), [0, 0.02, 0]);
    add(head, cylinder(0.07, 0.07, 0.5, 18), steel, [0, 0.27, 0]);
    [0.12, 0.28, 0.44].forEach((y) => add(head, cylinder(0.105, 0.105, 0.035, 18), steel, [0, y, 0]));
    add(head, box(0.34, 0.07, 0.07), steel, [0, 0.36, 0]);
    const valve = add(head, new THREE.TorusGeometry(0.095, 0.016, 8, 26), paint(color, { roughness: 0.4 }), [0, 0.6, 0], [Math.PI / 2, 0, 0]);
    [0, Math.PI / 2].forEach((turn) => add(valve, box(0.18, 0.014, 0.014), paint(color), [0, 0, 0], [0, 0, turn]));
    add(head, cylinder(0.013, 0.013, 0.12, 8), steel, [0, 0.55, 0]);
    return valve;
  };
  const valves = [wellhead(-1.45, "#d4483a"), wellhead(2.45, "#2f7fc4")];

  const separator = group(root, [-0.62, 0, 0.15]);
  add(separator, lathe([[0, 0], [0.12, 0.02], [0.2, 0.1], [0.2, 0.92], [0.12, 1.02], [0, 1.04]], 32), metal("#e2e8e9", 0.3), [0, 0.22, 0]);
  [0, 1, 2].forEach((index) => add(separator, cylinder(0.018, 0.018, 0.34, 8), metal("#8f9c9f"), [Math.cos(index * 2.1) * 0.15, 0.16, Math.sin(index * 2.1) * 0.15]));
  [0.42, 0.98].forEach((y) => add(separator, new THREE.TorusGeometry(0.203, 0.012, 8, 32), metal("#8f9c9f"), [0, y, 0], [Math.PI / 2, 0, 0]));

  const pipeRoute = [[-1.45, 0.36, 1.5], [-1.45, 0.36, 0.95], [-1.45, 0.78, 0.9], [-1.45, 0.78, 0.55], [-1.45, 0.36, 0.5], [-1.35, 0.36, 0.15], [-0.8, 0.5, 0.15]];
  const steamRoute = [[-0.62, 1.26, 0.15], [-0.62, 1.5, 0.15], [0.0, 1.5, 0.15], [0.24, 1.3, 0.2], [0.24, 0.72, 0.3]];
  const returnRoute = [[1.75, 0.3, 0.2], [2.45, 0.26, 0.2], [2.45, 0.26, 0.8], [2.45, 0.36, 1.45]];
  const insulated = paint("#eef1ee", { roughness: 0.5 });
  pipe(pipeRoute, 0.058, insulated, root, 70);
  pipe(steamRoute, 0.058, insulated, root);
  pipe(returnRoute, 0.045, paint("#4b9ccf", { roughness: 0.45 }), root);
  const surfaceFlow = createFlow(root, pipeRoute.map(([x, y, z]) => [x, y + 0.062, z]), 14, "#ff9550", 0.03);
  const steamFlow = createFlow(root, steamRoute.map(([x, y, z]) => [x, y, z + 0.062]), 12, "#ffb27a", 0.03);

  const hall = group(root, [0.75, 0, 0.2]);
  add(hall, box(1.15, 0.2, 0.36), paint("#c3c7c0"), [0.08, 0.16, 0.18]);
  const turbine = group(hall, [-0.25, 0.42, 0.18]);
  add(turbine, cylinder(0.026, 0.026, 1, 14), metal(), [0.25, 0, 0], [0, 0, Math.PI / 2]);
  for (let stage = 0; stage < 5; stage += 1) {
    const radius = 0.11 + stage * 0.026;
    for (let blade = 0; blade < 14; blade += 1) {
      const arm = group(turbine, [-0.24 + stage * 0.1, 0, 0], [(blade / 14) * Math.PI * 2, 0, 0]);
      add(arm, box(0.042, radius, 0.012), metal("#dfe6e7", 0.22), [0, radius / 2 + 0.025, 0], [0, 0.5, 0]);
    }
  }
  add(hall, cylinder(0.19, 0.19, 0.4, 28), paint("#2f7d63", { roughness: 0.4, metalness: 0.2 }), [0.42, 0.42, 0.18], [0, 0, Math.PI / 2]);
  for (let ring = 0; ring < 5; ring += 1) add(hall, new THREE.TorusGeometry(0.194, 0.009, 8, 30), metal("#c77a3b", 0.3), [0.28 + ring * 0.07, 0.42, 0.18], [0, Math.PI / 2, 0]);

  const fans = [];
  const steams = [];
  const cooling = group(root, [2.35, 0, -0.75]);
  [-0.42, 0.42].forEach((x) => {
    add(cooling, box(0.78, 0.66, 0.78), paint("#d9ddd5"), [x, 0.35, 0]);
    for (let slat = 0; slat < 7; slat += 1) add(cooling, box(0.8, 0.02, 0.8), paint("#aeb9b3"), [x, 0.09 + slat * 0.08, 0]);
    add(cooling, lathe([[0.33, 0], [0.27, 0.12], [0.31, 0.3]], 30), paint("#eef1ee", { side: THREE.DoubleSide }), [x, 0.68, 0]);
    const fan = group(cooling, [x, 0.82, 0]);
    for (let blade = 0; blade < 5; blade += 1) {
      const arm = group(fan, [0, 0, 0], [0, (blade / 5) * Math.PI * 2, 0]);
      add(arm, box(0.24, 0.012, 0.08), paint("#4d6a66"), [0.13, 0, 0], [0.4, 0, 0]);
    }
    fans.push(fan);
    steams.push(createSteam(root, [2.35 + x, 1.0, -0.75], 9, 0.23, 1.5));
  });

  const volcano = group(root, [-1.75, 0, -1.0]);
  add(volcano, roughen(new THREE.CylinderGeometry(0.24, 1.35, 1.75, 40, 14), 0.075, 6).scale(1, 1, 0.58), earthMaterial("#94877a", 2.4), [0, 0.85, 0]);
  add(volcano, roughen(new THREE.CylinderGeometry(1.08, 1.5, 0.62, 40, 5), 0.045, 2).scale(1, 1, 0.57), turfMaterial(3), [0, 0.28, 0]);
  add(volcano, cylinder(0.2, 0.2, 0.05, 24), new THREE.MeshBasicMaterial({ color: linear("#ff7a2a"), toneMapped: false }), [0, 1.68, 0]).scale.z = 0.6;
  const smoke = createSteam(root, [-1.75, 1.75, -1.0], 7, 0.17, 1.1, "#dfe3e0");
  const trees = plantTrees(root, [["pine", -3.25, 0.2, 0.85], ["tree", -3.05, 0.95, 0.7], ["pine", -2.75, -1.35, 0.75], ["tree", 0.25, -1.4, 0.8], ["pine", 3.35, -1.35, 0.75]]);
  const hallDetail = createHall(root, { position: [0.75, 0, 0.15], width: 1.5, depth: 1.2, height: 0.98, label: "PLTP" });
  const transformer = createTransformer(root, [1.92, 0, 0.75], 0, 0.8);
  const { hooks } = createPylon(root, [3.0, 0, 0.3], 1.85, Math.PI * 1.25);
  const wallPoints = createWallBushings(root, [1.535, 0.62, 0.4], Math.PI / 2, 0.1);
  const customer = createCustomer(root, 3.2, 1.35, -0.2, 0.36);
  const pole = createPole(root, [3.4, 0, 1.0], 0.85, Math.PI, true);
  const electricity = createPowerLines(root, [
    [{ path: [[1.36, 0.42, 0.38], [1.45, 0.5, 0.4], [1.49, 0.62, 0.4]] }],
    wallPoints.map((point, index) => [point, transformer.low[2 - index], 0.05]),
    hooks.map((hook, index) => [transformer.high[index], hook, 0.07]),
    hooks.map((hook, index) => [hook, pole.hooks[index], 0.05]),
    [[pole.hooks[1], customer.entry, 0.04]]
  ]);
  const operator = createWorker(root, [-1.05, 0, 1.45], -1.2, "#c8e04a");
  const inspector = createWorker(root, [1.45, 0, 1.35], 0.4);

  [[-1.45, 0.72], [-1.45, 0.52], [0.0, 0.15], [2.1, 0.2], [2.45, 0.6], [2.45, 1.0]].forEach(([x, z]) => {
    const top = x === 0 ? 1.44 : 0.3;
    if (x !== 0) [-0.05, 0.05].forEach((offset) => rod(root, [x + offset, 0, z], [x + offset * 0.4, top, z], 0.01, metal("#7f8b8e")));
  });
  [[-1.45, 0.36, 1.2, 0], [-1.45, 0.78, 0.72, 0], [-0.3, 1.5, 0.15, 1], [-1.12, 0.42, 0.15, 1]].forEach(([x, y, z, turn]) => add(root, new THREE.TorusGeometry(0.062, 0.011, 8, 22), metal("#9aa9ad"), [x, y, z], [0, turn * Math.PI / 2, 0]));

  let spin = 0;
  bake(root, [...crownsOf(trees), ...hallDetail.moving, ...operator.moving, ...inspector.moving, turbine, ...fans, ...valves, magma]);
  return {
    pins: [
      { at: [0.4, -2.45, front + 0.1], title: "Sumber panas", text: "Magma dan batuan di sekitarnya memanaskan lapisan di atasnya selama ribuan tahun." },
      { at: [-0.35, -1.4, front + 0.12], title: "Reservoir air panas", text: "Air hujan yang meresap terperangkap di lapisan ini, lalu menjadi sangat panas dan bertekanan." },
      { at: [-1.45, -0.4, front + 0.12], title: "Sumur produksi", text: "Sumur ini membawa uap dan air panas naik ke permukaan." },
      { at: [2.45, -0.5, front + 0.12], title: "Sumur injeksi", text: "Air yang sudah dingin dimasukkan kembali ke bumi supaya reservoir tidak habis." },
      { at: [0.75, 0.55, 0.85], title: "Turbin uap", text: "Uap memutar sudu turbin. Generator hijau di sampingnya menghasilkan listrik." },
      { at: [3.0, 1.0, 0.36], title: "Jaringan listrik", text: "Dari generator, listrik lewat trafo dan tiang transmisi, lalu masuk ke rumah. Lampunya menyala sesuai daya." }
    ],
    glow: { color: "#ff6a1f", at: [0, -2.3, front + 0.9], strength: (level, time) => 1.5 + Math.sin(time * 1.7) * 0.35 },
    update({ delta, time, level, power }) {
      production(delta, 0.08 + level * 0.36, level);
      injection(delta, 0.06 + level * 0.28, level);
      surfaceFlow(delta, 0.1 + level * 0.4, level);
      steamFlow(delta, 0.1 + level * 0.5, level);
      spin = damp(spin, power * 11, 1.6, delta);
      turbine.rotation.x += delta * spin;
      fans.forEach((fan) => { fan.rotation.y += delta * (0.5 + spin * 0.7); });
      steams.forEach((steam) => steam(delta, Math.max(level, 0.001)));
      smoke(delta, 0.5);
      valves.forEach((valve) => { valve.rotation.z = damp(valve.rotation.z, level * 6, 3, delta); });
      lava.offset.x = time * 0.012;
      electricity(delta, power);
      hallDetail.update(time, power);
      customer.update(delta, power);
      operator.worker.rotation.y = -1.2 + Math.sin(time * 0.5) * 0.25;
      inspector.worker.position.x = 1.3 + Math.sin(time * 0.3) * 0.4;
      inspector.worker.rotation.y = Math.cos(time * 0.3) > 0 ? Math.PI / 2 : -Math.PI / 2;
      inspector.swing(time, Math.min(Math.abs(Math.cos(time * 0.3)) * 3, 1));
      bubbles.forEach((bubble, index) => {
        const ratio = (time * 0.16 + index / bubbles.length) % 1;
        bubble.position.set(-2.1 + ((index * 0.618) % 1) * 4.2, -1.56 + ratio * 0.32, front + 0.045);
        bubble.scale.setScalar(Math.sin(ratio * Math.PI) + 0.001);
      });
      animateSway(trees, time);
    }
  };
}
