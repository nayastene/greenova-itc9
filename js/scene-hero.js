import { createStage, damp } from "./three-utils.js";
import {
  add, animateSway, bake, box, createCloud, createGlow, createGrass, createHouse, createPalm, createPine, createRandom, createRock,
  createSolarPanel, createTree, createTurbine, createWaterTank, crownsOf, cylinder, flowTexture, group, linear, metal, paint, roughen,
  roundedBox, solarMaterial, waterMaterial
} from "./models.js";
import { clamp } from "./ui.js";

const RADIUS = 5;
const POND = { x: -2.35, z: 2.05, radius: 1.35 };
const HILL = { x: -1.5, z: -2.3 };

const smooth = (from, to, value) => {
  const ratio = clamp((value - from) / (to - from), 0, 1);
  return ratio * ratio * (3 - 2 * ratio);
};

const edgeAt = (angle) => RADIUS + Math.sin(angle * 3 + 1) * 0.2 + Math.sin(angle * 7) * 0.09 + Math.sin(angle * 13 + 2) * 0.05;

function streamDistance(x, z) {
  const along = clamp((x - POND.x) * -0.62 + (z - POND.z) * 0.78, 0, 4);
  return Math.hypot(x - (POND.x - 0.62 * along), z - (POND.z + 0.78 * along));
}

function groundHeight(x, z) {
  const hill = Math.exp(-((x - HILL.x) ** 2 * 0.36 + (z - HILL.z) ** 2 * 0.62)) * 0.95;
  const bumps = Math.sin(x * 1.7 + z) * 0.035 + Math.sin(z * 2.3 - x * 0.8) * 0.03;
  const pondDistance = Math.hypot(x - POND.x, z - POND.z) / POND.radius;
  const bed = -0.42 * (1 - smooth(0.62, 1.12, pondDistance));
  const stream = -0.36 * (1 - smooth(0.2, 0.52, streamDistance(x, z)));
  const lowland = 1 - smooth(0.9, 1.5, pondDistance) * smooth(0.4, 0.9, streamDistance(x, z));
  return hill + bumps * (1 - lowland) + Math.min(bed, stream);
}

function createIsland(parent) {
  const segments = 112;
  const rings = 40;
  const vertices = [];
  const colors = [];
  const indices = [];
  const color = new THREE.Color();
  const random = createRandom(77);
  const grassTones = ["#5b9a3f", "#69a946", "#4f8d3a", "#79b550"].map(linear);
  const sand = linear("#e3cf9b");
  const path = linear("#cdb68a");

  for (let ring = 0; ring <= rings; ring += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2;
      const radius = (ring / rings) * edgeAt(angle);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = groundHeight(x, z) - smooth(0.93, 1, ring / rings) * 0.08;
      vertices.push(x, y, z);
      color.copy(grassTones[Math.floor(random() * grassTones.length)]);
      const shore = Math.min(Math.hypot(x - POND.x, z - POND.z) / POND.radius, streamDistance(x, z) + 0.62);
      color.lerp(sand, 1 - smooth(1.02, 1.2, shore));
      const pathX = 1.55 + Math.sin(z * 1.1) * 0.22;
      if (z > 0.9) color.lerp(path, 1 - smooth(0.2, 0.36, Math.abs(x - pathX)));
      colors.push(color.r, color.g, color.b);
    }
  }
  for (let ring = 0; ring < rings; ring += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const next = (segment + 1) % segments;
      const a = ring * segments + segment;
      const b = ring * segments + next;
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  top.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  top.setIndex(indices);
  top.computeVertexNormals();
  const surface = add(parent, top, paint("#ffffff", { vertexColors: true, roughness: 0.96 }));
  surface.castShadow = false;

  const layers = [
    [1, -0.04, "#5b9446"], [1.012, -0.16, "#578b42"], [0.985, -0.3, "#8a6040"], [0.965, -0.62, "#7b5438"], [0.9, -0.95, "#6d4c36"],
    [0.83, -1.2, "#8f8a7c"], [0.7, -1.65, "#7d7a70"], [0.54, -2.15, "#6f6d66"], [0.36, -2.7, "#615f5b"], [0.17, -3.2, "#55534f"], [0.02, -3.55, "#4b4a47"]
  ];
  const cliff = [];
  const cliffColors = [];
  const pointAt = (layer, segment) => {
    const [scale, height] = layers[layer];
    const angle = (segment / segments) * Math.PI * 2;
    const noise = layer < 2 ? 0 : Math.sin(angle * 9 + layer * 2.1) * 0.06 + Math.sin(angle * 17 + layer) * 0.045 + Math.sin(angle * 5 - layer) * 0.07;
    const radius = edgeAt(angle) * (scale + noise * scale);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = layer === 0 ? groundHeight(x, z) - 0.08 : height + Math.sin(angle * 11 + layer * 3) * 0.05 * layer + Math.min(groundHeight(x, z), 0) * (layer < 3 ? 1 : 0);
    return [x, y, z];
  };
  for (let layer = 0; layer < layers.length - 1; layer += 1) {
    const tone = linear(layers[layer][2]);
    for (let segment = 0; segment < segments; segment += 1) {
      const a = pointAt(layer, segment);
      const b = pointAt(layer, (segment + 1) % segments);
      const c = pointAt(layer + 1, segment);
      const d = pointAt(layer + 1, (segment + 1) % segments);
      [a, b, c, b, d, c].forEach((point) => cliff.push(...point));
      const shade = 0.88 + random() * 0.2;
      for (let index = 0; index < 6; index += 1) cliffColors.push(tone.r * shade, tone.g * shade, tone.b * shade);
    }
  }
  const side = new THREE.BufferGeometry();
  side.setAttribute("position", new THREE.Float32BufferAttribute(cliff, 3));
  side.setAttribute("color", new THREE.Float32BufferAttribute(cliffColors, 3));
  side.computeVertexNormals();
  add(parent, side, paint("#ffffff", { vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide }));
}

function createWaterfall(parent) {
  const water = waterMaterial("#1d7f9c", 0.94);
  const pond = add(parent, new THREE.CircleGeometry(POND.radius * 1.12, 48), water, [POND.x, -0.17, POND.z], [-Math.PI / 2, 0, 0]);
  pond.castShadow = false;

  const direction = Math.atan2(0.78, -0.62);
  const mouth = { x: POND.x, z: POND.z };
  while (Math.hypot(mouth.x, mouth.z) < edgeAt(Math.atan2(mouth.z, mouth.x)) + 0.02) {
    mouth.x += Math.cos(direction) * 0.02;
    mouth.z += Math.sin(direction) * 0.02;
  }
  const length = Math.hypot(mouth.x - POND.x, mouth.z - POND.z);
  const stream = add(parent, new THREE.PlaneGeometry(0.72, length), water, [(mouth.x + POND.x) / 2, -0.166, (mouth.z + POND.z) / 2], [-Math.PI / 2, 0, -direction + Math.PI / 2]);
  stream.castShadow = false;

  const flow = flowTexture();
  const geometry = new THREE.PlaneGeometry(0.66, 3.4, 8, 26);
  const position = geometry.attributes.position;
  const fade = [];
  for (let index = 0; index < position.count; index += 1) {
    const ratio = clamp(0.5 - position.getY(index) / 3.4, 0, 1);
    const x = position.getX(index);
    position.setXYZ(index, x * (1 + ratio * 0.45), -ratio * ratio * 3.2 - ratio * 0.12, Math.sqrt(ratio) * 0.55 + Math.sin(x * 14) * 0.02);
    const light = 1 - smooth(0.35, 1, ratio);
    fade.push(light, light, light, light);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(fade, 4));
  geometry.computeVertexNormals();
  const fallMaterial = paint("#e2f6fa", { map: flow, transparent: true, vertexColors: true, side: THREE.DoubleSide, roughness: 0.3, depthWrite: false });
  const fall = add(parent, geometry, fallMaterial, [mouth.x, -0.16, mouth.z], [0, Math.PI / 2 - direction, 0]);
  fall.castShadow = false;

  const drops = [];
  const dropMaterial = paint("#ffffff", { transparent: true, opacity: 0.75, roughness: 0.4 });
  for (let index = 0; index < 26; index += 1) {
    const drop = add(fall, new THREE.IcosahedronGeometry(0.03 + (index % 4) * 0.012, 1), dropMaterial);
    drop.castShadow = false;
    drops.push(drop);
  }
  return {
    anchor: fall,
    update(time) {
      water.normalMap.offset.set(time * 0.018, time * -0.03);
      flow.offset.y = time * 0.55;
      drops.forEach((drop, index) => {
        const phase = (time * 0.55 + index / drops.length) % 1;
        drop.position.set(Math.sin(index * 5.3) * 0.36 * (1 + phase * 0.4), -phase * phase * 3 - 0.05, Math.sqrt(phase) * 0.55 + 0.05 + (index % 3) * 0.04);
        drop.scale.setScalar(1 - phase * 0.8);
      });
    }
  };
}

function createDock(parent) {
  const dock = group(parent, [-1.42, -0.04, 2.1], [0, 0.28, 0]);
  const wood = paint("#a87a51");
  const dark = paint("#74502f");
  for (let index = 0; index < 8; index += 1) add(dock, box(0.12, 0.035, 0.5), wood, [-index * 0.135, 0, 0], [0, (index % 3) * 0.02, 0]);
  [0, -0.5, -0.95].forEach((x) => [-0.22, 0.22].forEach((z) => add(dock, cylinder(0.026, 0.026, 0.5, 8), dark, [x, -0.08, z])));

  const boat = group(parent, [-2.75, -0.12, 2.45], [0, 0.7, 0]);
  const hull = new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  hull.scale(1.5, 0.55, 0.62);
  add(boat, hull, paint("#d9583f", { side: THREE.DoubleSide, roughness: 0.5 }), [0, 0.08, 0]);
  const rim = add(boat, new THREE.TorusGeometry(0.3, 0.016, 8, 36), paint("#fbf6ea"), [0, 0.08, 0], [Math.PI / 2, 0, 0]);
  rim.scale.set(1.5, 0.62, 1);
  [-0.16, 0.14].forEach((x) => add(boat, box(0.07, 0.018, 0.33), wood, [x, 0.06, 0]));
  add(boat, cylinder(0.01, 0.01, 0.66, 6), wood, [0.05, 0.11, 0.02], [0.3, 0, 1.25]);
  return boat;
}

function createLamp(parent, x, z) {
  const post = group(parent, [x, groundHeight(x, z), z]);
  const dark = metal("#35504a", 0.5);
  add(post, cylinder(0.05, 0.06, 0.07, 12), dark, [0, 0.03, 0]);
  add(post, cylinder(0.018, 0.024, 1.05, 10), dark, [0, 0.55, 0]);
  add(post, box(0.26, 0.02, 0.02), dark, [0.11, 1.07, 0]);
  const panel = createSolarPanel(0.2, 0.28, paint("#17346a", { roughness: 0.2 }));
  panel.position.set(0, 1.17, 0);
  panel.rotation.x = 0.45;
  post.add(panel);
  const bulb = paint("#fff4d0", { emissive: "#ffcf70", emissiveIntensity: 0 });
  add(post, roundedBox(0.13, 0.03, 0.07, 0.012), bulb, [0.2, 1.05, 0]);
  const glow = createGlow(linear("#ffbe55"), 0.95);
  glow.position.set(0.2, 1.0, 0);
  post.add(glow);
  return { bulb, glow };
}

function createBirds(parent) {
  const material = paint("#ffffff", { side: THREE.DoubleSide, roughness: 0.9 });
  return [0, 1, 2, 3].map((index) => {
    const bird = group(parent);
    const body = add(bird, new THREE.ConeGeometry(0.035, 0.26, 7), material, [0, 0, 0], [Math.PI / 2, 0, 0]);
    body.castShadow = false;
    const wings = [-1, 1].map((sideSign) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, -0.05);
      shape.lineTo(sideSign * 0.26, -0.08);
      shape.lineTo(sideSign * 0.12, 0.05);
      shape.lineTo(0, 0.06);
      const wing = add(bird, new THREE.ShapeGeometry(shape), material, [0, 0, 0], [Math.PI / 2, 0, 0]);
      wing.castShadow = false;
      return wing;
    });
    return { bird, wings, index };
  });
}

function createSky(parent) {
  const sun = group(parent);
  add(sun, new THREE.SphereGeometry(0.55, 32, 20), new THREE.MeshBasicMaterial({ color: linear("#ffcf3f"), toneMapped: false })).castShadow = false;
  const sunGlow = createGlow(linear("#fff0b8"), 3.8);
  sun.add(sunGlow);

  const moon = group(parent);
  const moonFace = add(moon, roughen(new THREE.SphereGeometry(0.42, 32, 20), 0.012), paint("#f3f1e2", { emissive: "#dfe6ea", emissiveIntensity: 1.6, roughness: 1 }));
  moonFace.castShadow = false;
  [[0.12, 0.14, 0.36, 0.09], [-0.15, -0.05, 0.36, 0.07], [0.05, -0.2, 0.34, 0.055]].forEach(([x, y, z, size]) => {
    add(moon, new THREE.CircleGeometry(size, 16), paint("#cfd2ca", { emissive: "#a3adb8", emissiveIntensity: 1.1 }), [x, y, z + 0.04]).castShadow = false;
  });

  const random = createRandom(311);
  const points = [];
  for (let index = 0; index < 170; index += 1) points.push((random() - 0.5) * 44, random() * 22 - 6, -14 - random() * 6);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0, depthWrite: false }));
  parent.add(stars);
  return { sun, moon, stars };
}

const skyStops = [
  [0, "#0d1f38", "#1c3a44"], [4.8, "#16294a", "#3b4a5c"], [6.2, "#7d97b8", "#f5b98a"], [8, "#93cfe9", "#f7ecd2"],
  [12, "#74c3e8", "#e9f6ec"], [16, "#93cbe2", "#f7ebcb"], [17.9, "#7f86ae", "#f79d6a"], [19.2, "#25355c", "#7d5a70"], [21, "#10233e", "#1f3f49"], [24, "#0d1f38", "#1c3a44"]
];

function skyAt(hour) {
  const index = Math.max(1, skyStops.findIndex(([time]) => time >= hour));
  const [fromTime, fromTop, fromBottom] = skyStops[index - 1];
  const [toTime, toTop, toBottom] = skyStops[index];
  const ratio = (hour - fromTime) / (toTime - fromTime);
  const mix = (from, to) => `#${new THREE.Color(from).lerp(new THREE.Color(to), ratio).getHexString()}`;
  return [mix(fromTop, toTop), mix(fromBottom, toBottom)];
}

export function islandPower(hour) {
  const altitude = Math.sin(((hour - 6) / 12) * Math.PI);
  return {
    solar: 6 * Math.max(0, altitude) ** 1.15,
    wind: 3.4 + Math.sin(hour * 0.8 + 1) * 1.1 - Math.max(0, altitude) * 0.5
  };
}

export function createHeroScene(container, getHour) {
  const palette = { day: linear("#fff3dc"), dusk: linear("#ff9d57"), night: linear("#9db9ff") };
  const swaying = [];
  let hour = getHour();

  const stage = createStage(container, {
    label: "Diorama 3D pulau energi hijau dengan turbin angin, panel surya, rumah, dan air terjun. Geser untuk memutar.",
    position: [0, 7.6, 18.6],
    target: [0, 0.95, 0],
    fov: 35,
    aspect: 1.02,
    shadow: 7,
    onFrame: update
  });
  stage.manualLight = true;
  const { root, scene, sun, sky, renderer } = stage;

  createIsland(root);
  const waterfall = createWaterfall(root);
  const boat = createDock(root);

  const place = (item, x, z, sink = 0) => {
    item.position.set(x, groundHeight(x, z) - sink, z);
    root.add(item);
    if (item.userData.sway) swaying.push(item);
    return item;
  };

  const turbines = [[-1.75, -2.1, 3.5, 1.5], [0.75, -3.15, 2.95, 1.22]].map(([x, z, height, blade], index) => {
    const turbine = createTurbine(height, blade);
    place(turbine.group, x, z, 0.03);
    turbine.head.rotation.y = 0.32 - index * 0.2;
    turbine.rotor.rotation.z = index * 0.9;
    return turbine;
  });

  const house = createHouse();
  house.group.scale.setScalar(0.92);
  house.group.rotation.y = -0.22;
  place(house.group, 2.25, -0.75, 0.05);
  const tank = createWaterTank();
  tank.scale.setScalar(1.25);
  place(tank, 3.9, -1.35, 0.03);

  const surface = solarMaterial();
  const steel = metal("#aeb8ba", 0.45);
  const arrays = group(root);
  [0, 1, 2, 3].forEach((index) => {
    const x = -1.05 + (index % 2) * 1.12;
    const z = 0.05 + Math.floor(index / 2) * 1.12;
    const mount = group(arrays, [x + 0.05, groundHeight(x, z), z]);
    const tilt = group(mount, [0, 0.36, 0], [0.5, 0, 0]);
    [-0.255, 0.255].forEach((offset) => {
      const panel = createSolarPanel(0.5, 0.86, surface);
      panel.position.x = offset;
      tilt.add(panel);
    });
    add(tilt, box(1.02, 0.03, 0.04), steel, [0, -0.045, -0.2]);
    add(tilt, box(1.02, 0.03, 0.04), steel, [0, -0.045, 0.2]);
    [-0.36, 0.36].forEach((offset) => {
      add(mount, cylinder(0.018, 0.018, 0.5, 8), steel, [offset, 0.2, -0.19]);
      add(mount, cylinder(0.018, 0.018, 0.24, 8), steel, [offset, 0.1, 0.2]);
    });
  });

  [[-3.6, -1.15, 1.25], [-3.95, -0.1, 0.95], [3.6, -2.5, 1.2], [2.6, -3.35, 1.1], [3.95, 0.75, 0.85], [-3.2, -2.55, 1.05]].forEach(([x, z, size], index) => place(createTree(size, index + 1), x, z, 0.03));
  [[-0.5, -3.95, 1.25], [-2.55, -3.6, 1.35], [-3.35, 0.65, 0.85], [1.75, -4, 1.15]].forEach(([x, z, size], index) => place(createPine(size, index + 3), x, z, 0.03));
  [[3.25, 2.35, 1.2], [2.55, 3.35, 0.95]].forEach(([x, z, size], index) => {
    const palm = createPalm(size, index + 2);
    palm.rotation.y = index * 2.4 + 0.4;
    place(palm, x, z, 0.03);
  });

  [[-0.95, 2.85, 0.2], [-1.1, 3.15, 0.12], [-3.75, 1.65, 0.17], [-3.6, 2.3, 0.14], [0.45, 3.9, 0.16], [4.3, 1.5, 0.14], [-2.3, 0.62, 0.13], [-0.3, -2.3, 0.18]].forEach(([x, z, size], index) => place(createRock(size, index + 1), x, z, -size * 0.25));

  const fence = paint("#fbf7ec");
  for (let index = 0; index < 9; index += 1) {
    const x = 2.35 + index * 0.21;
    const z = 1.05 - index * 0.045;
    add(root, roundedBox(0.075, 0.34, 0.03, 0.012), fence, [x, groundHeight(x, z) + 0.16, z], [0, 0.2, 0]);
  }
  [0.1, 0.24].forEach((height) => add(root, box(1.75, 0.03, 0.022), fence, [3.19, groundHeight(3.2, 0.9) + height, 0.86], [0, 0.21, 0]));

  const lamps = [createLamp(root, 1.02, 1.85), createLamp(root, 2.1, 3.0)];

  const isOpenField = (x, z) =>
    Math.hypot(x, z) < 4.75 && Math.hypot(x - POND.x, z - POND.z) > POND.radius * 1.18 && streamDistance(x, z) > 0.62 &&
    !(Math.abs(x - 2.25) < 1.55 && Math.abs(z + 0.75) < 1.25) && !(z > 0.7 && Math.abs(x - 1.55) < 0.55);
  createGrass(root, 950, 901, (random) => {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 4.8;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    return isOpenField(x, z) ? [x, groundHeight(x, z), z] : null;
  });
  const random = createRandom(55);
  const petals = ["#f7d046", "#ffffff", "#e97f9b"].map((color) => paint(color));
  for (let index = 0; index < 46; index += 1) {
    const x = (random() - 0.5) * 9;
    const z = (random() - 0.5) * 9;
    if (!isOpenField(x, z)) continue;
    add(root, new THREE.IcosahedronGeometry(0.04, 0), petals[index % 3], [x, groundHeight(x, z) + 0.13, z]).castShadow = false;
  }

  const clouds = [[-4.3, 4.7, -2.6, 1.05], [4.1, 4.9, -3.4, 1.25], [1.2, 6.3, -6, 0.9]].map(([x, y, z, size]) => {
    const cloud = createCloud(size);
    cloud.position.set(x, y, z);
    scene.add(cloud);
    return { cloud, x };
  });
  const birds = createBirds(scene);
  const { sun: sunBall, moon, stars } = createSky(scene);

  const anchorAt = (x, y, z) => group(root, [x, y, z]);
  const pick = (id) => ({ href: "#energi", label: "Lihat cara kerjanya", onClick: () => document.dispatchEvent(new CustomEvent("pilihenergi", { detail: { id } })) });
  stage.addPin(anchorAt(-1.75, 4.85, -2.1), { title: "Turbin angin", text: "Angin mendorong bilah, poros berputar, lalu generator di kepala turbin menghasilkan listrik.", link: pick("angin") });
  stage.addPin(anchorAt(-0.45, 0.95, 0.5), { title: "Panel surya", text: "Sel silikon mengubah cahaya matahari langsung menjadi listrik. Malam hari produksinya nol.", link: pick("surya") });
  stage.addPin(anchorAt(2.25, 2.45, -0.75), { title: "Rumah hemat energi", text: "Rumah ini memakai listrik dari pulau. Coba hitung kebutuhan listrik rumahmu sendiri.", link: { href: "#kalkulator", label: "Buka kalkulator" } });
  stage.addPin(anchorAt(-4.05, 0.25, 3.55), { title: "Aliran air", text: "Air yang jatuh dari tempat tinggi menyimpan energi yang bisa memutar turbin.", link: pick("hidro") });

  function updateLight() {
    const angle = ((hour - 6) / 12) * Math.PI;
    const altitude = Math.sin(angle);
    const day = smooth(-0.08, 0.3, altitude);
    const dusk = smooth(-0.2, 0.05, altitude) * (1 - smooth(0.1, 0.55, altitude));
    const night = 1 - day;

    sunBall.position.set(-Math.cos(angle) * 9.4, altitude * 6.4 - 0.4, -7);
    sunBall.visible = altitude > -0.35;
    const moonAngle = angle - Math.PI;
    moon.position.set(-Math.cos(moonAngle) * 7.6, Math.sin(moonAngle) * 5.8 + 0.6, -7);
    moon.visible = Math.sin(moonAngle) > -0.35;
    stars.material.opacity = night * 0.9;

    if (day > 0.02) sun.position.set(-Math.cos(angle) * 9, Math.max(altitude, 0.16) * 11, 6.5);
    else sun.position.set(-5, 9, 6);
    sun.color.copy(palette.day).lerp(palette.dusk, dusk * 0.85).lerp(palette.night, night);
    sun.intensity = 0.75 + day * 1.4 + dusk * 0.2;
    sky.intensity = 0.22 + day * 0.33;
    renderer.toneMappingExposure = 0.42 + day * 0.5 + dusk * 0.12;

    house.windowGlass.emissiveIntensity = night * 3.4;
    house.lamp.emissiveIntensity = night * 6;
    lamps.forEach(({ bulb, glow }) => {
      bulb.emissiveIntensity = night * 6;
      glow.material.opacity = night;
    });
    turbines.forEach(({ beacon }) => { beacon.material.emissiveIntensity = 0.4 + night * 6; });

    const [top, bottom] = skyAt(hour);
    container.style.setProperty("--sky-top", top);
    container.style.setProperty("--sky-bot", bottom);
  }

  function update(delta, time, realDelta) {
    hour = damp(hour, getHour(), 5, realDelta);
    updateLight();
    const { wind } = islandPower(hour);
    turbines.forEach(({ rotor }, index) => { rotor.rotation.z -= delta * wind * (0.36 + index * 0.08); });
    waterfall.update(time);
    animateSway(swaying, time);
    boat.position.y = -0.12 + Math.sin(time * 1.4) * 0.014;
    boat.rotation.z = Math.sin(time * 1.1) * 0.035;
    root.position.y = Math.sin(time * 0.55) * 0.07;
    clouds.forEach(({ cloud, x }, index) => { cloud.position.x = x + Math.sin(time * 0.09 + index * 2) * 1.5; });
    birds.forEach(({ bird, wings, index }) => {
      const angle = time * 0.24 + index * 0.17;
      const radius = 5.6 + (index % 2) * 0.35;
      bird.position.set(Math.cos(angle) * radius, 4.5 + Math.sin(time * 0.7 + index) * 0.22 + index * 0.13, Math.sin(angle) * radius * 0.6 - 1);
      bird.rotation.y = -angle;
      const flap = Math.sin(time * 9 + index * 1.4) * 0.55;
      wings[0].rotation.y = flap;
      wings[1].rotation.y = -flap;
      bird.visible = sun.intensity > 1;
    });
  }

  bake(root, [...crownsOf(swaying), ...turbines.map(({ rotor }) => rotor), boat]);
  updateLight();
  return stage;
}
