import { createPowerLines } from "./energy/grid.js";
import { createStage, damp } from "./three-utils.js";
import {
  add, bake, box, createGlow, createRandom, cylinder, drawTexture, glass, group, lathe, linear, metal, paint, pipe, roughen, roundedBox
} from "./models.js";

function createShell(root) {
  const wood = drawTexture(1024, 1024, (context) => {
    const random = createRandom(23);
    const tones = ["#c4935f", "#b98652", "#cd9e6b", "#b07d4b", "#c08d58"];
    for (let row = 0; row < 12; row += 1) {
      let x = -random() * 300;
      while (x < 1024) {
        const length = 260 + random() * 260;
        context.fillStyle = tones[Math.floor(random() * 5)];
        context.fillRect(x, row * 86, length, 86);
        for (let line = 0; line < 13; line += 1) {
          context.fillStyle = `rgba(84, 48, 20, ${0.05 + random() * 0.1})`;
          context.fillRect(x + random() * 40, row * 86 + random() * 84, length - random() * 90, 1.6);
        }
        context.fillStyle = "rgba(58, 32, 12, 0.55)";
        context.fillRect(x, row * 86, 2.5, 86);
        x += length;
      }
      context.fillStyle = "rgba(58, 32, 12, 0.5)";
      context.fillRect(0, row * 86, 1024, 2.5);
    }
  });
  add(root, box(6.4, 0.16, 4.5), paint("#8c5f3a"), [0, -0.09, 0]);
  add(root, new THREE.PlaneGeometry(6.4, 4.5), paint("#ffffff", { map: wood, roughness: 0.55 }), [0, -0.005, 0], [-Math.PI / 2, 0, 0]);

  const wall = paint("#cfe0d6", { roughness: 0.96 });
  const trim = paint("#fbfaf4", { roughness: 0.6 });
  const edge = paint("#eef0e8");
  add(root, box(1.35, 3.2, 0.14), wall, [-2.525, 1.6, -2.32]);
  add(root, box(3.45, 3.2, 0.14), wall, [1.475, 1.6, -2.32]);
  add(root, box(1.6, 1.12, 0.14), wall, [-1.05, 0.56, -2.32]);
  add(root, box(1.6, 0.58, 0.14), wall, [-1.05, 2.91, -2.32]);
  add(root, box(0.14, 3.2, 4.64), paint("#e8e2d0", { roughness: 0.96 }), [-3.27, 1.6, -0.07]);
  add(root, box(6.68, 0.07, 0.18), edge, [-0.07, 3.23, -2.32]);
  add(root, box(0.18, 0.07, 4.66), edge, [-3.27, 3.23, -0.08]);
  add(root, box(6.4, 0.16, 0.04), trim, [0, 0.08, -2.23]);
  add(root, box(0.04, 0.16, 4.5), trim, [-3.18, 0.08, 0]);

  const windowFrame = group(root, [-1.05, 1.87, -2.3]);
  [-0.8, 0, 0.8].forEach((x) => add(windowFrame, box(0.06, 1.54, 0.1), trim, [x, 0, 0]));
  [-0.76, 0.1, 0.76].forEach((y) => add(windowFrame, box(1.66, y === 0.1 ? 0.04 : 0.06, 0.1), trim, [0, y, 0]));
  add(windowFrame, box(1.86, 0.06, 0.26), trim, [0, -0.8, 0.09]);
  const pane = add(windowFrame, new THREE.PlaneGeometry(1.6, 1.5), glass("#d8f0f5", 0.16), [0, 0, 0]);
  pane.castShadow = false;
  add(windowFrame, cylinder(0.022, 0.022, 2.3, 12), metal("#b98b4b"), [0, 0.92, 0.17], [0, 0, Math.PI / 2]);
  const curtains = [-1, 1].map((side) => {
    const geometry = new THREE.PlaneGeometry(0.46, 1.86, 28, 12);
    const curtain = add(windowFrame, geometry, paint("#e9a94f", { side: THREE.DoubleSide, roughness: 0.95 }), [side * 0.88, -0.02, 0.17]);
    return { curtain, base: geometry.attributes.position.array.slice() };
  });
  return curtains;
}

function createDecor(root) {
  const rug = drawTexture(512, 512, (context) => {
    context.fillStyle = "#f3ead6";
    context.beginPath();
    context.arc(256, 256, 256, 0, Math.PI * 2);
    context.fill();
    [[238, "#2f7d63"], [214, "#f3ead6"], [186, "#e9a94f"], [168, "#f3ead6"], [118, "#2f7d63"], [104, "#f3ead6"]].forEach(([radius, color]) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(256, 256, radius, 0, Math.PI * 2);
      context.fill();
    });
    context.fillStyle = "#c9573f";
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2;
      context.beginPath();
      context.arc(256 + Math.cos(angle) * 143, 256 + Math.sin(angle) * 143, 9, 0, Math.PI * 2);
      context.fill();
    }
  });
  add(root, cylinder(1.2, 1.2, 0.025, 64), paint("#e6dcc4", { roughness: 1 }), [-0.35, 0.012, 0.55]);
  add(root, new THREE.CircleGeometry(1.19, 64), paint("#ffffff", { map: rug, roughness: 1 }), [-0.35, 0.027, 0.55], [-Math.PI / 2, 0, 0]).castShadow = false;

  const fabric = paint("#3b7f74", { roughness: 0.95 });
  const lighter = paint("#4a9285", { roughness: 0.95 });
  const sofa = group(root, [-2.62, 0, 0.55], [0, Math.PI / 2, 0]);
  add(sofa, roundedBox(2.1, 0.3, 0.86, 0.08, 4), fabric, [0, 0.3, 0]);
  add(sofa, roundedBox(2.1, 0.72, 0.24, 0.1, 4), fabric, [0, 0.68, -0.38]);
  [-1, 1].forEach((side) => {
    add(sofa, roundedBox(0.24, 0.52, 0.9, 0.1, 4), fabric, [side * 1.02, 0.48, 0]);
    add(sofa, roundedBox(0.88, 0.17, 0.66, 0.07, 4), lighter, [side * 0.45, 0.51, 0.08]);
    [-0.32, 0.32].forEach((z) => add(sofa, cylinder(0.03, 0.022, 0.16, 10), paint("#8b5a38"), [side * 0.92, 0.07, z]));
  });
  add(sofa, roundedBox(0.4, 0.38, 0.13, 0.06, 4), paint("#e9a94f", { roughness: 1 }), [-0.62, 0.77, -0.13], [-0.25, 0.2, 0.12]);
  add(sofa, roundedBox(0.36, 0.34, 0.12, 0.055, 4), paint("#f3ead6", { roughness: 1 }), [0.66, 0.75, -0.14], [-0.28, -0.25, -0.1]);

  [[-3.18, 2.0, 0.05, 0.62, 0.78, "#dfeee6"], [-3.18, 1.92, 0.95, 0.5, 0.6, "#f5e6c6"]].forEach(([x, y, z, width, height, color], index) => {
    const art = drawTexture(256, 320, (context) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 256, 320);
      context.fillStyle = index ? "#c9573f" : "#e9a94f";
      context.beginPath();
      context.arc(172, 100, 42, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#2f7d63";
      context.beginPath();
      context.moveTo(0, 320);
      context.lineTo(0, 216);
      context.quadraticCurveTo(70, 130, 140, 214);
      context.quadraticCurveTo(200, 170, 256, 226);
      context.lineTo(256, 320);
      context.fill();
    });
    const frame = group(root, [x, y, z], [0, Math.PI / 2, 0]);
    add(frame, box(width + 0.08, height + 0.08, 0.04), paint("#8b5a38"));
    add(frame, new THREE.PlaneGeometry(width, height), paint("#ffffff", { map: art }), [0, 0, 0.022]);
  });

  const shelf = group(root, [0.62, 2.35, -2.12]);
  add(shelf, box(1.5, 0.045, 0.26), paint("#8b5a38"));
  const random = createRandom(19);
  const covers = ["#c9573f", "#2f7d63", "#e9a94f", "#3f6d92", "#f3ead6"];
  let x = -0.68;
  for (let index = 0; index < 11; index += 1) {
    const thickness = 0.045 + random() * 0.035;
    const height = 0.26 + random() * 0.11;
    add(shelf, box(thickness, height, 0.18), paint(covers[index % 5], { roughness: 0.9 }), [x, 0.022 + height / 2, 0], [0, 0, index === 10 ? -0.2 : 0]);
    x += thickness + 0.007;
  }
  add(shelf, lathe([[0, 0], [0.075, 0], [0.095, 0.07], [0.06, 0.15], [0.045, 0.16]], 24), paint("#f3ead6"), [0.45, 0.022, 0]);
  for (let index = 0; index < 7; index += 1) add(shelf, new THREE.SphereGeometry(0.05, 10, 8).scale(1, 1.7, 0.4), paint("#4c9a4c"), [0.45 + Math.cos(index) * 0.06, 0.26 + (index % 3) * 0.05, Math.sin(index) * 0.05], [0, index, 0.4]);

  const pot = group(root, [-2.78, 0, -1.72]);
  add(pot, lathe([[0, 0], [0.18, 0], [0.24, 0.38], [0.26, 0.4], [0.22, 0.4], [0.21, 0.34], [0, 0.34]], 32), paint("#f3ead6", { roughness: 0.5 }));
  const leaves = group(pot, [0, 0.36, 0]);
  const leafMaterial = paint("#3f8f4d", { side: THREE.DoubleSide, roughness: 0.6 });
  for (let index = 0; index < 13; index += 1) {
    const geometry = new THREE.PlaneGeometry(0.17, 0.95, 4, 12);
    const position = geometry.attributes.position;
    for (let point = 0; point < position.count; point += 1) {
      const ratio = position.getY(point) / 0.95 + 0.5;
      position.setXYZ(point, position.getX(point) * Math.sin(ratio * Math.PI * 0.92 + 0.12), ratio * 0.95 - ratio ** 3 * 0.24, ratio * ratio * (0.24 + (index % 4) * 0.12) + Math.abs(position.getX(point)) * 0.4);
    }
    geometry.computeVertexNormals();
    add(leaves, geometry, leafMaterial, [0, 0, 0], [0, index * 2.4, 0]);
  }

  const cat = group(root, [0.25, 0.03, 1.0], [0, -0.5, 0]);
  const fur = paint("#e39a4c", { roughness: 1 });
  const cream = paint("#fbecd2", { roughness: 1 });
  const body = add(cat, new THREE.SphereGeometry(0.21, 28, 18).scale(1.3, 0.72, 1), fur, [0, 0.13, 0]);
  const head = group(cat, [0.21, 0.15, 0.11]);
  add(head, new THREE.SphereGeometry(0.105, 22, 16).scale(1, 0.88, 0.95), fur);
  add(head, new THREE.SphereGeometry(0.045, 14, 10).scale(1.2, 0.7, 0.7), cream, [0.03, -0.03, 0.08]);
  add(head, new THREE.SphereGeometry(0.012, 8, 6), paint("#c9573f"), [0.035, -0.012, 0.115]);
  [-1, 1].forEach((side) => {
    add(head, new THREE.ConeGeometry(0.038, 0.075, 4), fur, [side * 0.058, 0.095, 0], [0, Math.PI / 4, side * -0.25]);
    add(head, new THREE.TorusGeometry(0.02, 0.005, 6, 12, Math.PI), paint("#5b3617"), [0.02 + side * 0.042, 0.015, 0.09], [Math.PI, 0, 0]);
  });
  const tail = pipe([[-0.25, 0.08, 0], [-0.3, 0.06, 0.16], [-0.14, 0.05, 0.26], [0.05, 0.05, 0.25]], 0.035, fur, cat, 24);
  [0, 1, 2].forEach((index) => add(cat, new THREE.TorusGeometry(0.145, 0.014, 8, 24, Math.PI), paint("#b56a24", { roughness: 1 }), [-0.1 + index * 0.085, 0.13, 0], [0, Math.PI / 2, 0]));
  bake(cat, [body, head, tail]);
  return { cat, body, tail, leaves };
}

function createLampModel(root) {
  const lamp = group(root, [-1.98, 0, -1.55]);
  const brass = metal("#c79a52", 0.3);
  add(lamp, lathe([[0, 0], [0.2, 0], [0.2, 0.03], [0.05, 0.06], [0.02, 0.09]], 36), brass);
  add(lamp, cylinder(0.018, 0.018, 1.5, 14), brass, [0, 0.8, 0]);
  add(lamp, new THREE.SphereGeometry(0.034, 14, 10), brass, [0, 0.62, 0]);
  const shade = paint("#f6dfae", { side: THREE.DoubleSide, roughness: 0.9, emissive: "#ffb648", emissiveIntensity: 0 });
  add(lamp, cylinder(0.17, 0.3, 0.38, 40, true), shade, [0, 1.66, 0]).castShadow = false;
  [[0.3, 1.47], [0.17, 1.85]].forEach(([radius, y]) => add(lamp, new THREE.TorusGeometry(radius, 0.009, 8, 44), brass, [0, y, 0], [Math.PI / 2, 0, 0]));
  const bulb = paint("#fff4d8", { emissive: "#ffd48a", emissiveIntensity: 0 });
  add(lamp, new THREE.SphereGeometry(0.065, 20, 14), bulb, [0, 1.6, 0]);
  const chain = group(lamp, [0.13, 1.49, 0.12]);
  for (let index = 0; index < 8; index += 1) add(chain, new THREE.SphereGeometry(0.008, 8, 6), brass, [0, -index * 0.024, 0]);
  add(chain, new THREE.SphereGeometry(0.019, 10, 8), brass, [0, -0.205, 0]);
  const glow = createGlow(linear("#ffd48a"), 2.3);
  glow.position.set(0, 1.64, 0);
  lamp.add(glow);
  const light = new THREE.PointLight(linear("#ffb35a"), 0, 6.5, 1.6);
  light.position.set(0, 1.62, 0.2);
  lamp.add(light);
  bake(lamp, [chain]);
  return {
    object: lamp,
    update(power, delta, time) {
      const pulse = power * (1 + Math.sin(time * 7) * 0.012);
      shade.emissiveIntensity = pulse * 1.15;
      bulb.emissiveIntensity = pulse * 4;
      glow.material.opacity = pulse * 0.75;
      light.intensity = pulse * 2.6;
      chain.rotation.z = Math.sin(time * 5) * 0.32 * power * (1 - power) * 4 + Math.sin(time * 1.3) * 0.02;
    }
  };
}

function createFanModel(root) {
  const fan = group(root, [1.02, 0, 0.5], [0, -0.55, 0]);
  const white = paint("#f7f9f7", { roughness: 0.35 });
  const mint = paint("#58b8a4", { roughness: 0.3, side: THREE.DoubleSide });
  add(fan, lathe([[0, 0], [0.27, 0], [0.28, 0.04], [0.08, 0.09], [0.045, 0.13], [0, 0.13]], 40), white);
  add(fan, cylinder(0.024, 0.03, 0.95, 18), white, [0, 0.58, 0]);
  add(fan, roundedBox(0.13, 0.17, 0.1, 0.03), white, [0, 0.86, 0.02]);
  [0, 1, 2].forEach((index) => add(fan, cylinder(0.013, 0.013, 0.02, 12), paint(index === 1 ? "#58b8a4" : "#b9c4c0"), [(index - 1) * 0.036, 0.87, 0.075], [Math.PI / 2, 0, 0]));
  const head = group(fan, [0, 1.18, 0]);
  add(head, lathe([[0, -0.2], [0.07, -0.19], [0.105, -0.1], [0.1, 0], [0, 0]], 30), white, [0, 0, -0.03], [Math.PI / 2, 0, 0]);
  const wire = metal("#dce3e4", 0.25);
  [[0.4, 0.06], [0.37, 0.115], [0.37, 0.005], [0.27, 0.15], [0.27, -0.02], [0.15, 0.168]].forEach(([radius, z]) => add(head, new THREE.TorusGeometry(radius, 0.0065, 8, 56), wire, [0, 0, z]));
  for (let index = 0; index < 30; index += 1) {
    const angle = (index / 30) * Math.PI * 2;
    const points = [[0.07, 0.17], [0.27, 0.15], [0.37, 0.115], [0.4, 0.06], [0.37, 0.005], [0.27, -0.02], [0.1, -0.03]].map(([radius, z]) => new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z));
    add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 18, 0.0032, 5), wire);
  }
  add(head, cylinder(0.075, 0.075, 0.016, 30), white, [0, 0, 0.176], [Math.PI / 2, 0, 0]);
  const leaf = new THREE.Shape();
  leaf.moveTo(0.02, 0);
  leaf.bezierCurveTo(0.18, 0.02, 0.2, 0.24, 0.1, 0.34);
  leaf.bezierCurveTo(-0.01, 0.38, -0.1, 0.29, -0.07, 0.17);
  leaf.quadraticCurveTo(-0.05, 0.06, 0.02, 0);
  const blades = group(head, [0, 0, 0.06]);
  for (let index = 0; index < 4; index += 1) {
    const arm = group(blades, [0, 0, 0], [0, 0, (index / 4) * Math.PI * 2]);
    add(arm, new THREE.ShapeGeometry(leaf, 14), mint, [0, 0.02, 0], [0, 0.42, 0]);
  }
  add(blades, lathe([[0, 0.05], [0.04, 0.04], [0.055, 0], [0.055, -0.04]], 26), white, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const ribbons = [-0.1, 0, 0.1].map((x, index) => {
    const geometry = new THREE.PlaneGeometry(0.02, 0.42, 1, 14);
    geometry.translate(0, -0.21, 0);
    const ribbon = add(head, geometry, paint(["#e2607a", "#f2b705", "#4aa8cf"][index], { side: THREE.DoubleSide }), [x, -0.02, 0.18]);
    return { ribbon, base: geometry.attributes.position.array.slice() };
  });
  bake(fan, [head, blades, ...ribbons.map(({ ribbon }) => ribbon)]);
  let spin = 0;
  let swing = 0;
  return {
    object: fan,
    update(power, delta, time) {
      spin = damp(spin, power * 19, power > 0.5 ? 1.8 : 0.9, delta);
      blades.rotation.z -= delta * spin;
      const strength = spin / 19;
      swing += delta * strength;
      head.rotation.y = Math.sin(swing * 0.75) * 0.55;
      ribbons.forEach(({ ribbon, base }, index) => {
        const { array } = ribbon.geometry.attributes.position;
        for (let point = 0; point < array.length; point += 3) {
          const length = -base[point + 1] / 0.42;
          const lift = strength * 1.35;
          array[point + 1] = base[point + 1] * Math.cos(lift * 0.95);
          array[point + 2] = length * 0.42 * Math.sin(lift * 0.95) + Math.sin(time * 17 - length * 7 + index) * 0.045 * length * strength;
          array[point] = base[point] + Math.sin(time * 11 - length * 5 + index * 2) * 0.03 * length * strength;
        }
        ribbon.geometry.attributes.position.needsUpdate = true;
      });
    }
  };
}

function createTelevision(root) {
  const set = group(root, [0.62, 0, -1.86]);
  const wood = paint("#9a6a42", { roughness: 0.6 });
  add(set, roundedBox(1.75, 0.42, 0.44, 0.03), wood, [0, 0.36, 0]);
  [-0.44, 0.44].forEach((x) => add(set, roundedBox(0.8, 0.32, 0.03, 0.012), paint("#b88658", { roughness: 0.6 }), [x, 0.36, 0.22]));
  [-0.1, 0.1].forEach((x) => add(set, cylinder(0.014, 0.014, 0.1, 10), metal("#c79a52"), [x, 0.36, 0.25]));
  [-0.72, 0.72].forEach((x) => [-0.14, 0.14].forEach((z) => add(set, cylinder(0.024, 0.016, 0.17, 10), wood, [x, 0.08, z])));
  const black = paint("#1b2022", { roughness: 0.35 });
  add(set, roundedBox(1.42, 0.84, 0.05, 0.02), black, [0, 1.1, 0.02]);
  add(set, box(0.07, 0.12, 0.05), black, [0, 0.64, 0]);
  add(set, roundedBox(0.52, 0.025, 0.24, 0.01), black, [0, 0.585, 0.02]);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const context = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  const screenMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  const screen = add(set, new THREE.PlaneGeometry(1.35, 0.76), screenMaterial, [0, 1.105, 0.047]);
  screen.castShadow = false;
  const led = paint("#ff5a4a", { emissive: "#ff3b2a", emissiveIntensity: 1.5 });
  add(set, new THREE.SphereGeometry(0.008, 8, 6), led, [0.62, 0.705, 0.047]);
  const light = new THREE.PointLight(linear("#8fd0ff"), 0, 3.6, 2);
  light.position.set(0, 1.1, 0.7);
  set.add(light);
  add(set, roundedBox(0.36, 0.055, 0.2, 0.015), black, [-0.6, 0.6, 0.04]);
  bake(set);

  function draw(time, power) {
    context.fillStyle = "#0c1113";
    context.fillRect(0, 0, 512, 288);
    if (power < 0.03) return;
    const open = Math.min(power * 1.5, 1);
    context.save();
    context.beginPath();
    context.rect(256 - 256 * open, 144 - 144 * open ** 3 - 2, 512 * open, 288 * open ** 3 + 4);
    context.clip();
    const sky = context.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, "#4bb4e6");
    sky.addColorStop(1, "#fbe7b4");
    context.fillStyle = sky;
    context.fillRect(0, 0, 512, 288);
    context.fillStyle = "#ffd34d";
    context.beginPath();
    context.arc(400, 84 + Math.sin(time * 0.6) * 9, 34, 0, Math.PI * 2);
    context.fill();
    ["#7fc08a", "#4f9f68", "#2f7d53"].forEach((color, layer) => {
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, 288);
      for (let x = 0; x <= 512; x += 16) context.lineTo(x, 172 + layer * 30 + Math.sin(x * 0.012 * (layer + 1) + time * 0.35 * (layer + 1)) * (22 - layer * 5));
      context.lineTo(512, 288);
      context.fill();
    });
    [110, 236].forEach((x, index) => {
      const size = 1 - index * 0.25;
      const top = 116 + index * 24;
      context.strokeStyle = "#ffffff";
      context.lineWidth = 7 * size;
      context.beginPath();
      context.moveTo(x, 236);
      context.lineTo(x, top);
      context.stroke();
      for (let blade = 0; blade < 3; blade += 1) {
        const angle = time * 2.1 + blade * 2.094 + index;
        context.beginPath();
        context.moveTo(x, top);
        context.lineTo(x + Math.cos(angle) * 62 * size, top + Math.sin(angle) * 62 * size);
        context.stroke();
      }
    });
    context.fillStyle = "#0f3d31";
    context.fillRect(0, 240, 512, 48);
    context.fillStyle = "#ffffff";
    context.font = "600 24px 'Public Sans', sans-serif";
    const news = "Matikan alat yang tidak dipakai      Pilih lampu LED yang hemat energi      ";
    const width = context.measureText(news).width;
    const shift = (time * 62) % width;
    context.fillText(news, -shift, 272);
    context.fillText(news, width - shift, 272);
    context.restore();
  }
  draw(0, 0);
  let clock = 0;
  return {
    object: set,
    update(power, delta, time) {
      clock += delta;
      if (clock > 0.045) {
        clock = 0;
        draw(time, power);
        texture.needsUpdate = true;
      }
      led.emissiveIntensity = 1.8 * (1 - power);
      light.intensity = power * (1.1 + Math.sin(time * 3.1) * 0.12 + Math.sin(time * 7.7) * 0.06);
    }
  };
}

function createFridge(root) {
  const fridge = group(root, [2.1, 0, -1.78]);
  const shell = metal("#d7dee0", 0.36);
  const inside = paint("#f6fafa", { roughness: 0.4, emissive: "#dff2ff", emissiveIntensity: 0 });
  add(fridge, box(0.05, 1.9, 0.68), shell, [-0.415, 1.0, 0]);
  add(fridge, box(0.05, 1.9, 0.68), shell, [0.415, 1.0, 0]);
  add(fridge, box(0.88, 0.05, 0.68), shell, [0, 1.94, 0]);
  add(fridge, box(0.88, 0.08, 0.68), shell, [0, 0.08, 0]);
  add(fridge, box(0.78, 1.82, 0.03), inside, [0, 1.0, -0.31]);
  add(fridge, box(0.78, 0.05, 0.62), inside, [0, 1.36, -0.01]);
  [0.42, 0.72, 1.03, 1.62].forEach((y) => add(fridge, box(0.77, 0.016, 0.54), glass("#d9f1f3", 0.45), [0, y, -0.03]).castShadow = false);
  [[-0.24, 0.12, "#e2607a"], [-0.02, 0.14, "#f2b705"], [0.22, 0.1, "#4c9a4c"], [-0.18, 0.43, "#c9573f"], [0.16, 0.43, "#e9a94f"], [-0.2, 0.73, "#5fc79b"], [0.1, 0.73, "#ffffff"], [0.25, 0.73, "#4aa8cf"], [-0.15, 1.04, "#f2b705"], [0.18, 1.04, "#c9573f"]].forEach(([x, y, color], index) => {
    if (index % 3 === 0) add(fridge, new THREE.SphereGeometry(0.075, 18, 12), paint(color, { roughness: 0.5 }), [x, y + 0.075, 0.08]);
    else if (index % 3 === 1) add(fridge, cylinder(0.055, 0.055, 0.2, 20), paint(color, { roughness: 0.3 }), [x, y + 0.1, 0.08]);
    else add(fridge, roundedBox(0.19, 0.13, 0.17, 0.02), paint(color, { roughness: 0.7 }), [x, y + 0.065, 0.08]);
  });
  const display = paint("#0f2430", { emissive: "#59c8ff", emissiveIntensity: 0 });
  const makeDoor = (y, height) => {
    const door = group(fridge, [0.44, y, 0.34]);
    add(door, roundedBox(0.88, height, 0.08, 0.025, 4), shell, [-0.44, 0, 0.045]);
    add(door, box(0.78, height - 0.1, 0.02), paint("#f6fafa"), [-0.44, 0, 0]);
    add(door, cylinder(0.014, 0.014, height * 0.62, 12), metal("#8f9c9f", 0.25), [-0.8, 0, 0.125]);
    [-1, 1].forEach((side) => add(door, cylinder(0.01, 0.01, 0.045, 8), metal("#8f9c9f"), [-0.8, side * height * 0.28, 0.1], [Math.PI / 2, 0, 0]));
    return door;
  };
  const lower = makeDoor(0.735, 1.21);
  const upper = makeDoor(1.65, 0.56);
  add(upper, roundedBox(0.16, 0.075, 0.012, 0.005), display, [-0.5, 0.1, 0.088]);
  [["#e2607a", -0.3, 0.35], ["#f2b705", -0.46, 0.2], ["#4c9a4c", -0.22, 0.12]].forEach(([color, x, y]) => add(lower, cylinder(0.03, 0.03, 0.012, 16), paint(color), [x, y, 0.09], [Math.PI / 2, 0, 0]));
  add(lower, box(0.2, 0.25, 0.005), paint("#fbf6ea"), [-0.36, 0.16, 0.087], [0, 0, 0.05]);
  bake(fridge, [lower, upper]);
  let peek = 0;
  let wasOn = null;
  return {
    object: fridge,
    update(power, delta, time, isOn) {
      if (wasOn === false && isOn) peek = 2.4;
      wasOn = isOn;
      peek = Math.max(peek - delta, 0);
      const target = peek > 0.7 ? 1.25 : 0;
      lower.rotation.y = damp(lower.rotation.y, target, 4.5, delta);
      display.emissiveIntensity = power * 1.7;
      inside.emissiveIntensity = power * Math.min(lower.rotation.y * 1.2, 0.8);
      fridge.position.x = 2.1 + Math.sin(time * 60) * 0.0014 * power;
    }
  };
}

function createWasher(root) {
  const washer = group(root, [2.42, 0, -0.42], [0, -Math.PI / 2 + 0.55, 0]);
  const white = paint("#f7f9f9", { roughness: 0.32 });
  add(washer, roundedBox(0.86, 0.96, 0.78, 0.045, 4), white, [0, 0.52, 0]);
  add(washer, box(0.84, 0.012, 0.012), paint("#c5d0d1"), [0, 0.84, 0.392]);
  add(washer, roundedBox(0.22, 0.095, 0.02, 0.008), paint("#e4eaea"), [-0.28, 0.915, 0.39]);
  add(washer, cylinder(0.042, 0.046, 0.03, 28), metal("#cfd8da"), [0.02, 0.915, 0.4], [Math.PI / 2, 0, 0]);
  const display = paint("#0f2430", { emissive: "#7fe3b2", emissiveIntensity: 0 });
  add(washer, roundedBox(0.19, 0.065, 0.014, 0.005), display, [0.27, 0.915, 0.392]);
  add(washer, new THREE.TorusGeometry(0.265, 0.045, 14, 52), metal("#cfd8da", 0.25), [0, 0.46, 0.395]);
  add(washer, new THREE.CircleGeometry(0.265, 48), paint("#2b3438", { roughness: 0.5 }), [0, 0.46, 0.392]);
  const drum = group(washer, [0, 0.46, 0.4]);
  for (let index = 0; index < 32; index += 1) {
    const angle = index * 2.4;
    const radius = 0.045 + Math.sqrt(index / 32) * 0.18;
    add(drum, new THREE.CircleGeometry(0.011, 10), paint("#aebabd"), [Math.cos(angle) * radius, Math.sin(angle) * radius, 0.002]);
  }
  const clothes = ["#e2607a", "#4aa8cf", "#f2b705", "#ffffff", "#5fc79b", "#8a6bbd"].map((color, index) => {
    const geometry = roughen(new THREE.IcosahedronGeometry(0.078, 3), 0.26, index * 3);
    geometry.scale(1.2, 0.85, 0.32);
    const piece = add(drum, geometry, paint(color, { roughness: 1 }), [0, 0, 0.022]);
    piece.castShadow = false;
    return piece;
  });
  const door = add(washer, new THREE.SphereGeometry(0.255, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.32, 1), glass("#bfe6f2", 0.3), [0, 0.46, 0.41], [Math.PI / 2, 0, 0]);
  door.castShadow = false;
  add(washer, roundedBox(0.05, 0.12, 0.035, 0.015), metal("#aab6b9"), [0.27, 0.46, 0.44]);
  const bubbles = Array.from({ length: 12 }, (_, index) => {
    const bubble = add(washer, new THREE.SphereGeometry(0.014 + (index % 3) * 0.007, 12, 8), glass("#ffffff", 0.7), [0, 0, 0]);
    bubble.castShadow = false;
    return bubble;
  });
  const basket = group(washer, [0.02, 1.0, -0.05]);
  add(basket, lathe([[0, 0], [0.2, 0], [0.25, 0.2], [0.27, 0.21], [0.24, 0.21], [0.19, 0.02], [0, 0.02]], 30), paint("#d8b27c", { roughness: 1 }));
  ["#4aa8cf", "#fbf6ea", "#e2607a"].forEach((color, index) => add(basket, roughen(new THREE.IcosahedronGeometry(0.12, 3), 0.2, index).scale(1.1, 0.6, 1), paint(color, { roughness: 1 }), [(index - 1) * 0.09, 0.19 + (index % 2) * 0.04, (index % 2) * 0.05]));
  bake(washer, [drum, ...clothes]);
  let spin = 0;
  let turn = 0;
  const home = washer.position.clone();
  return {
    object: washer,
    update(power, delta, time) {
      const direction = Math.sin(time * 0.55) > -0.4 ? 1 : -1;
      spin = damp(spin, power * 6.5 * direction, 1.6, delta);
      turn += delta * spin;
      drum.rotation.z = -turn;
      const speed = Math.min(Math.abs(spin) / 6.5, 1);
      clothes.forEach((piece, index) => {
        const angle = turn * 0.72 + index * 1.05 + Math.sin(turn + index) * 0.5;
        const radius = 0.125 + Math.sin(turn * 1.3 + index * 2) * 0.03;
        const restX = (index - 2.5) * 0.062;
        const restY = -0.125 + (index % 2) * 0.055;
        const x = restX + (Math.cos(angle) * radius - restX) * speed;
        const y = restY + (Math.sin(angle) * radius - restY) * speed;
        const cos = Math.cos(turn);
        const sin = Math.sin(turn);
        piece.position.set(x * cos - y * sin, x * sin + y * cos, 0.022 + index * 0.004);
        piece.rotation.z = angle * 1.4;
      });
      bubbles.forEach((bubble, index) => {
        const ratio = (time * 0.6 + index / 12) % 1;
        bubble.position.set(Math.sin(index * 2.2) * 0.17, 0.32 + ratio * 0.27, 0.46);
        bubble.scale.setScalar(Math.max(Math.sin(ratio * Math.PI) * speed, 0.0001));
      });
      display.emissiveIntensity = power * (1.3 + Math.sin(time * 4) * 0.3);
      washer.position.set(home.x + Math.sin(time * 47) * 0.0045 * speed, 0, home.z + Math.cos(time * 41) * 0.0035 * speed);
    }
  };
}

const cableRoutes = {
  lampu: [[-2.36, 0.36, -2.2], [-2.36, 0.1, -2.17], [-2.3, 0.02, -2.0], [-2.1, 0.02, -1.7], [-2.0, 0.03, -1.56]],
  tv: [[-0.3, 0.42, -2.2], [-0.3, 0.14, -2.17], [-0.16, 0.03, -2.1], [0.02, 0.05, -2.02], [0.2, 0.2, -2.0]],
  kipas: [[1.4, 0.42, -2.2], [1.4, 0.1, -2.17], [1.42, 0.015, -1.9], [1.44, 0.015, -1.0], [1.5, 0.015, -0.2], [1.3, 0.015, 0.35], [1.06, 0.03, 0.5]],
  kulkas: [[1.62, 0.42, -2.2], [1.62, 0.12, -2.17], [1.68, 0.03, -2.08], [1.86, 0.06, -2.02]],
  "mesin-cuci": [[2.86, 0.42, -2.2], [2.86, 0.1, -2.17], [2.9, 0.015, -1.9], [2.92, 0.015, -1.2], [2.78, 0.03, -0.7]]
};

function createWiring(root) {
  const plate = paint("#ffffff", { roughness: 0.4 });
  const hole = paint("#4a5551");
  return Object.entries(cableRoutes).map(([id, path]) => {
    const [x, y] = path[0];
    add(root, roundedBox(0.17, 0.17, 0.025, 0.02), plate, [x, y, -2.236]);
    add(root, cylinder(0.055, 0.055, 0.012, 24), paint("#e4e9e5"), [x, y, -2.222], [Math.PI / 2, 0, 0]);
    [-0.02, 0.02].forEach((offset) => add(root, cylinder(0.008, 0.008, 0.014, 10), hole, [x + offset, y, -2.218], [Math.PI / 2, 0, 0]));
    add(root, roundedBox(0.06, 0.07, 0.06, 0.015), paint("#26302f"), [x, y, -2.19]);
    return { id, flow: createPowerLines(root, [[{ path }]]) };
  });
}

export async function createRoomScene(container, getActive, onToggle) {
  const stage = createStage(container, {
    label: "Ruangan rumah 3D. Klik lampu, kipas, televisi, kulkas, atau mesin cuci untuk menyalakan dan mematikannya.",
    position: [3.4, 4.6, 10.6],
    target: [-0.3, 1.25, -0.3],
    fov: 31,
    aspect: 1.34,
    shadow: 5,
    onFrame: update
  });
  const { root, sun } = stage;
  await stage.breathe();
  const curtains = createShell(root);
  await stage.breathe();
  const { cat, body, tail, leaves } = createDecor(root);
  await stage.breathe();
  const wiring = createWiring(root);
  const makers = { lampu: createLampModel, kipas: createFanModel, tv: createTelevision, kulkas: createFridge, "mesin-cuci": createWasher };
  const devices = {};
  for (const [id, create] of Object.entries(makers)) {
    await stage.breathe();
    devices[id] = create(root);
  }
  await stage.breathe();
  Object.entries(devices).forEach(([id, device]) => {
    device.power = getActive(id) ? 1 : 0;
    device.lift = 1;
    device.object.userData.id = id;
    device.object.userData.onPick = () => onToggle(id);
  });
  bake(root, [cat, leaves, ...curtains.map(({ curtain }) => curtain), ...Object.values(devices).map(({ object }) => object)]);

  let hovered = null;
  stage.onHover = (node) => { hovered = node ? node.userData.id : null; };

  function update(delta, time, realDelta) {
    sun.intensity *= 0.62;
    Object.entries(devices).forEach(([id, device]) => {
      const isOn = getActive(id);
      device.power = damp(device.power, isOn ? 1 : 0, 6, realDelta);
      device.lift = damp(device.lift, hovered === id ? 1.045 : 1, 12, realDelta);
      device.object.scale.setScalar(device.lift);
      device.update(device.power, realDelta, time, isOn);
    });
    wiring.forEach(({ id, flow }) => flow(delta, devices[id].power * 0.8));
    curtains.forEach(({ curtain, base }, side) => {
      const { array } = curtain.geometry.attributes.position;
      for (let index = 0; index < array.length; index += 3) {
        const drop = 0.5 - base[index + 1] / 1.86;
        array[index + 2] = Math.sin(base[index] * 44) * 0.035 + Math.sin(time * 1.2 + drop * 3 + side) * 0.035 * drop;
      }
      curtain.geometry.attributes.position.needsUpdate = true;
    });
    const breath = 1 + Math.sin(time * 1.7) * 0.025;
    body.scale.set(1, breath, breath);
    tail.rotation.y = Math.sin(time * 0.9) * 0.09;
    leaves.rotation.z = Math.sin(time * 0.8) * 0.02;
  }

  stage.finish();
  return stage;
}
