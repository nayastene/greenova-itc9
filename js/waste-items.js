import {
  add, bake, box, createRandom, cylinder, drawTexture, glass, group, lathe, metal, paint, roughen, roundedBox
} from "./models.js";

function printedLabel(background, accent, title, subtitle) {
  return drawTexture(512, 256, (context, width, height) => {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    context.fillStyle = accent;
    context.fillRect(0, 0, width, 26);
    context.fillRect(0, height - 26, width, 26);
    context.textAlign = "center";
    [width * 0.25, width * 0.75].forEach((x) => {
      context.font = "800 62px 'Bricolage Grotesque', sans-serif";
      context.fillText(title, x, 134, 236);
      context.font = "600 28px 'Public Sans', sans-serif";
      context.fillText(subtitle, x, 182, 230);
    });
  });
}

function createBottle(color) {
  const item = group();
  const body = add(item, lathe([[0, -0.55], [0.13, -0.55], [0.19, -0.52], [0.2, -0.44], [0.185, -0.36], [0.2, -0.28], [0.2, 0.08], [0.185, 0.14], [0.2, 0.2], [0.17, 0.34], [0.08, 0.46], [0.075, 0.52]], 40), glass(color, 0.5));
  body.renderOrder = 1;
  add(item, lathe([[0, -0.53], [0.17, -0.52], [0.18, -0.44], [0.17, -0.36], [0.18, -0.28], [0.18, -0.2], [0, -0.2]], 32), paint("#4aa8cf", { roughness: 0.1 }));
  add(item, cylinder(0.204, 0.204, 0.26, 40, true), paint("#ffffff", { map: printedLabel("#ffffff", "#2f8fc0", "SEGAR", "Air mineral 600 ml"), roughness: 0.5 }), [0, -0.09, 0]);
  add(item, cylinder(0.088, 0.088, 0.1, 28), paint("#2773b8", { roughness: 0.4 }), [0, 0.57, 0]);
  for (let ridge = 0; ridge < 20; ridge += 1) {
    const angle = (ridge / 20) * Math.PI * 2;
    add(item, box(0.008, 0.09, 0.012), paint("#1f5f9a"), [Math.cos(angle) * 0.089, 0.57, Math.sin(angle) * 0.089], [0, -angle, 0]);
  }
  add(item, cylinder(0.1, 0.1, 0.02, 28), paint("#2773b8"), [0, 0.5, 0]);
  item.rotation.z = 0.22;
  return item;
}

function createPeel(color) {
  const item = group();
  const outside = paint(color, { roughness: 0.6 });
  const inside = paint("#fbf0c4", { roughness: 0.9 });
  const strip = (offset) => {
    const geometry = new THREE.PlaneGeometry(1, 1, 8, 20);
    const position = geometry.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      const across = position.getX(index) * 2;
      const along = 0.5 - position.getY(index);
      const width = 0.2 * Math.sin(Math.min(along * 1.12 + 0.12, 1) * Math.PI * 0.95) + 0.015;
      const reach = 0.06 + Math.sin(along * Math.PI * 0.62) * 0.62;
      const height = 0.36 + Math.sin(along * Math.PI) * 0.12 - along ** 2 * 0.88 + across * across * -0.045;
      position.setXYZ(index, across * width, height - offset, reach - offset * 0.5);
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  [0, 1, 2, 3].forEach((index) => {
    const petal = group(item, [0, 0, 0], [0, (index / 4) * Math.PI * 2 + 0.3, 0]);
    add(petal, strip(0), paint(color, { roughness: 0.6, side: THREE.DoubleSide }));
    add(petal, strip(0.022), paint("#fbf0c4", { roughness: 0.9, side: THREE.DoubleSide }));
    add(petal, new THREE.IcosahedronGeometry(0.018, 1), paint("#7a5a22"), [0.05, 0.27, 0.46]);
  });
  add(item, cylinder(0.035, 0.085, 0.26, 7), outside, [0.015, 0.46, 0], [0, 0, -0.12]);
  add(item, cylinder(0.04, 0.036, 0.05, 7), paint("#5d4a22"), [0.032, 0.6, 0], [0, 0, -0.12]);
  add(item, new THREE.IcosahedronGeometry(0.1, 1), inside, [0, 0.3, 0]);
  return item;
}

function createCarton(color) {
  const item = group();
  const face = drawTexture(512, 512, (context) => {
    const random = createRandom(12);
    context.fillStyle = color;
    context.fillRect(0, 0, 512, 512);
    for (let index = 0; index < 900; index += 1) {
      context.fillStyle = `rgba(${random() > 0.5 ? "255,235,205" : "90,55,20"}, 0.09)`;
      context.fillRect(random() * 512, random() * 512, 3 + random() * 26, 1.5);
    }
    context.strokeStyle = "#5a3a1a";
    context.fillStyle = "#5a3a1a";
    context.lineWidth = 11;
    [120, 230].forEach((x) => {
      context.beginPath();
      context.moveTo(x, 420);
      context.lineTo(x, 320);
      context.stroke();
      context.beginPath();
      context.moveTo(x - 34, 338);
      context.lineTo(x, 292);
      context.lineTo(x + 34, 338);
      context.fill();
    });
    context.fillRect(76, 434, 200, 11);
    context.font = "800 46px 'Bricolage Grotesque', sans-serif";
    context.fillText("KARDUS", 300, 436, 180);
  });
  const board = paint("#ffffff", { map: face, roughness: 0.95 });
  const inner = paint("#a97a45", { roughness: 1 });
  [[0, 0.29, 0], [0, -0.29, Math.PI]].forEach(([x, z, turn]) => add(item, box(0.8, 0.58, 0.025), board, [x, 0, z], [0, turn, 0]));
  [[0.39, Math.PI / 2], [-0.39, -Math.PI / 2]].forEach(([x, turn]) => add(item, box(0.58, 0.58, 0.025), board, [x, 0, 0], [0, turn, 0]));
  add(item, box(0.78, 0.02, 0.58), inner, [0, -0.28, 0]);
  add(item, box(0.8, 0.27, 0.02), inner, [0, 0.38, 0.38], [0.85, 0, 0]);
  add(item, box(0.8, 0.27, 0.02), inner, [0, 0.37, -0.39], [-0.95, 0, 0]);
  add(item, box(0.02, 0.36, 0.56), inner, [0.51, 0.4, 0], [0, 0, -0.75]);
  add(item, box(0.02, 0.36, 0.56), inner, [-0.52, 0.38, 0], [0, 0, 0.9]);
  add(item, box(0.09, 0.3, 0.03), paint("#e8d9b0", { roughness: 0.3 }), [0, 0.14, 0.292]);
  item.rotation.x = 0.16;
  return item;
}

function createBatteries(color) {
  const item = group();
  const wrap = drawTexture(512, 256, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 512, 256);
    context.fillStyle = "#e0903a";
    context.fillRect(0, 0, 512, 62);
    context.fillStyle = "#ffffff";
    context.textAlign = "center";
    [128, 384].forEach((x) => {
      context.font = "800 74px 'Bricolage Grotesque', sans-serif";
      context.fillText("+", x, 60);
      context.fillText("AA", x, 156);
      context.font = "600 28px 'Public Sans', sans-serif";
      context.fillText("1,5 V", x, 206);
    });
  });
  const cell = (position, rotation) => {
    const battery = group(item, position, rotation);
    add(battery, cylinder(0.15, 0.15, 0.74, 36), paint("#ffffff", { map: wrap, metalness: 0.35, roughness: 0.32 }));
    add(battery, cylinder(0.148, 0.152, 0.03, 36), metal("#d6dcde", 0.25), [0, 0.385, 0]);
    add(battery, cylinder(0.055, 0.055, 0.06, 24), metal("#d6dcde", 0.25), [0, 0.42, 0]);
    add(battery, cylinder(0.152, 0.146, 0.03, 36), metal("#d6dcde", 0.25), [0, -0.385, 0]);
  };
  cell([-0.19, 0, 0], [0.1, 0.4, 0.14]);
  cell([0.2, -0.02, 0.06], [-0.12, 1.1, -0.24]);
  add(item, roughen(new THREE.SphereGeometry(0.075, 14, 10), 0.2, 3), paint("#a8c94a", { roughness: 0.2 }), [0.3, -0.42, 0.12]);
  return item;
}

function createTissue(color) {
  const item = group();
  const paper = paint(color, { roughness: 1, side: THREE.DoubleSide });
  const bunch = (size, folds, seed) => {
    const geometry = new THREE.PlaneGeometry(1, 1, 44, 44);
    const position = geometry.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const y = position.getY(index);
      const angle = Math.atan2(y, x);
      const distance = Math.hypot(x, y);
      const fold = Math.sin(angle * folds + seed + distance * 2) * 0.17 + Math.sin(angle * (folds + 3) + seed * 2 + distance * 6) * 0.09;
      const radius = Math.sin(distance * 2.3) * (0.42 + fold * 0.5);
      const height = distance * (0.78 + fold * 0.5) + Math.sin(distance * 13 + angle * 3 + seed) * 0.035;
      position.setXYZ(index, Math.cos(angle) * radius * size, height * size, Math.sin(angle) * radius * size);
    }
    geometry.computeVertexNormals();
    return geometry;
  };
  add(item, bunch(1, 3, 1), paper, [0, -0.2, 0], [0.25, 0, -0.2]);
  add(item, bunch(0.9, 4, 3), paper, [0.03, -0.12, 0], [0.5, 1.2, -1.75]);
  add(item, bunch(0.9, 3, 5), paper, [-0.03, -0.12, 0.02], [0.4, 2.4, 1.6]);
  add(item, bunch(0.85, 4, 2), paper, [0, -0.12, 0.04], [2.1, 0.4, 0.2]);
  return item;
}

function createCan(color) {
  const item = group();
  const silver = metal("#dfe4e6", 0.22);
  const label = drawTexture(1024, 512, (context, width, height) => {
    context.fillStyle = color;
    context.fillRect(0, 0, width, height);
    context.fillStyle = "#ffffff";
    [0, 512].forEach((shift) => {
      context.beginPath();
      context.moveTo(shift, 350);
      context.bezierCurveTo(shift + 170, 260, shift + 340, 460, shift + 512, 350);
      context.lineTo(shift + 512, 396);
      context.bezierCurveTo(shift + 340, 506, shift + 170, 306, shift, 396);
      context.fill();
      context.font = "800 118px 'Bricolage Grotesque', sans-serif";
      context.textAlign = "center";
      context.fillText("SODA", shift + 256, 214, 400);
      context.font = "600 40px 'Public Sans', sans-serif";
      context.fillText("rasa stroberi", shift + 256, 276, 380);
    });
  });
  add(item, lathe([[0, -0.46], [0.17, -0.46], [0.19, -0.49], [0.21, -0.47], [0.25, -0.4]], 48), silver);
  add(item, cylinder(0.25, 0.25, 0.76, 48, true), paint("#ffffff", { map: label, metalness: 0.45, roughness: 0.28, envMapIntensity: 0.8 }), [0, -0.02, 0]);
  add(item, lathe([[0.25, 0.36], [0.21, 0.44], [0.215, 0.47], [0.2, 0.47], [0.19, 0.44], [0, 0.44]], 48), silver);
  add(item, new THREE.CircleGeometry(0.075, 24), paint("#1b2022"), [0, 0.4425, 0.09], [-Math.PI / 2, 0, 0]);
  const tab = add(item, new THREE.TorusGeometry(0.05, 0.013, 8, 24), silver, [0, 0.475, -0.03], [Math.PI / 2 - 0.35, 0, 0]);
  tab.scale.set(1, 1.5, 1);
  item.rotation.z = -0.25;
  item.rotation.x = 0.28;
  return item;
}

function createLeaves(color) {
  const item = group();
  const leaf = (size, tone, position, rotation) => {
    const holder = group(item, position, rotation);
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.5);
    const lobes = 5;
    for (let index = 1; index <= lobes; index += 1) {
      const y = -0.5 + index / lobes;
      const width = Math.sin((index / lobes) * Math.PI * 0.86 + 0.18) * 0.32;
      shape.lineTo(width, y - 0.05);
      shape.lineTo(width * 0.72, y - 0.01);
    }
    shape.lineTo(0, 0.6);
    for (let index = lobes; index >= 1; index -= 1) {
      const y = -0.5 + index / lobes;
      const width = Math.sin((index / lobes) * Math.PI * 0.86 + 0.18) * 0.32;
      shape.lineTo(-width * 0.72, y - 0.01);
      shape.lineTo(-width, y - 0.05);
    }
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false, steps: 1 });
    const bend = geometry.attributes.position;
    for (let index = 0; index < bend.count; index += 1) {
      const x = bend.getX(index);
      const y = bend.getY(index);
      bend.setZ(index, bend.getZ(index) + Math.abs(x) * 0.42 + y * y * 0.34);
    }
    geometry.computeVertexNormals();
    add(holder, geometry, paint(tone, { roughness: 0.85, side: THREE.DoubleSide }));
    const vein = paint("#6d3d16");
    const rib = new THREE.CatmullRomCurve3([-0.72, -0.4, 0, 0.3, 0.56].map((y) => new THREE.Vector3(0, y, y * y * 0.34 + 0.012)));
    add(holder, new THREE.TubeGeometry(rib, 18, 0.013, 6), vein);
    [-0.2, 0.02, 0.22].forEach((y) => [-1, 1].forEach((side) => {
      const branch = new THREE.LineCurve3(new THREE.Vector3(0, y, y * y * 0.34 + 0.014), new THREE.Vector3(side * 0.2, y + 0.14, (y + 0.14) ** 2 * 0.34 + 0.1));
      add(holder, new THREE.TubeGeometry(branch, 4, 0.007, 5), vein);
    }));
    holder.scale.setScalar(size);
  };
  leaf(0.95, color, [-0.12, 0.02, 0.08], [-0.25, 0.25, 0.35]);
  leaf(0.78, "#d99a34", [0.26, -0.08, -0.06], [-0.1, -0.5, -0.6]);
  leaf(0.66, "#9c5123", [0.02, 0.26, -0.22], [0.2, 0.2, 1.5]);
  return item;
}

function createTubeLamp(color) {
  const item = group();
  const holder = group(item, [0, 0, 0], [0, 0, 0.75]);
  add(holder, cylinder(0.085, 0.085, 1.25, 30), paint(color, { roughness: 0.18, emissive: "#dff4f0", emissiveIntensity: 0.25 }));
  [-1, 1].forEach((side) => {
    add(holder, cylinder(0.087, 0.087, 0.1, 30), paint("#5b5f61", { roughness: 0.4 }), [0, side * 0.55, 0]);
    add(holder, cylinder(0.092, 0.092, 0.11, 30), metal("#cfd6d8", 0.25), [0, side * 0.655, 0]);
    [-0.035, 0.035].forEach((x) => add(holder, cylinder(0.011, 0.011, 0.09, 10), metal("#e0b45c", 0.3), [x, side * 0.75, 0]));
  });
  const print = drawTexture(256, 64, (context) => {
    context.fillStyle = "#f3f8f7";
    context.fillRect(0, 0, 256, 64);
    context.fillStyle = "#4c5a5c";
    context.font = "600 30px 'Public Sans', sans-serif";
    context.fillText("18 W  neon", 20, 42);
  });
  add(holder, new THREE.PlaneGeometry(0.34, 0.085), paint("#ffffff", { map: print }), [0, 0.15, 0.087], [0, 0, Math.PI / 2]);
  return item;
}

function createDiaper(color) {
  const item = group();
  const soft = paint(color, { roughness: 1 });
  const blue = paint("#7cc4d6", { roughness: 0.7 });
  const shape = new THREE.Shape();
  shape.moveTo(-0.46, 0.34);
  shape.lineTo(0.46, 0.34);
  shape.quadraticCurveTo(0.5, 0.2, 0.47, 0.06);
  shape.bezierCurveTo(0.3, 0.04, 0.17, -0.12, 0.17, -0.36);
  shape.quadraticCurveTo(0, -0.46, -0.17, -0.36);
  shape.bezierCurveTo(-0.17, -0.12, -0.3, 0.04, -0.47, 0.06);
  shape.quadraticCurveTo(-0.5, 0.2, -0.46, 0.34);
  add(item, new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.11, bevelSegments: 8, curveSegments: 20 }), soft, [0, 0, -0.08]);
  for (let pleat = 0; pleat < 15; pleat += 1) add(item, roundedBox(0.045, 0.12, 0.36, 0.02, 3), soft, [(pleat - 7) * 0.066, 0.37, 0]);
  [-1, 1].forEach((side) => {
    add(item, roundedBox(0.24, 0.1, 0.03, 0.014), blue, [side * 0.34, 0.24, 0.195], [0, side * 0.25, side * -0.06]);
    [0.15, -0.15].forEach((z) => {
      const cuff = new THREE.CatmullRomCurve3([[0.5, 0.03], [0.34, -0.01], [0.24, -0.12], [0.215, -0.34]].map(([x, y]) => new THREE.Vector3(side * x, y, z)));
      add(item, new THREE.TubeGeometry(cuff, 20, 0.028, 8), paint("#cfeaf0", { roughness: 0.9 }));
    });
  });
  [[-0.14, 0.06], [0, 0.12], [0.14, 0.05], [-0.07, -0.08], [0.08, -0.1], [0, -0.24]].forEach(([x, y], index) => {
    add(item, new THREE.SphereGeometry(0.034, 14, 10).scale(1, 1, 0.3), paint(index % 2 ? "#f3a9bb" : "#8fd0de"), [x, y, 0.19]);
  });
  return item;
}

function createNewspaper(color) {
  const item = group();
  const page = drawTexture(512, 640, (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 512, 640);
    context.fillStyle = "#23282a";
    context.textAlign = "center";
    context.font = "800 72px 'Bricolage Grotesque', sans-serif";
    context.fillText("KABAR BUMI", 256, 88, 450);
    context.fillRect(30, 108, 452, 5);
    context.fillStyle = "#8a938f";
    context.fillRect(30, 136, 270, 170);
    context.fillStyle = "#6b7a72";
    context.beginPath();
    context.moveTo(30, 306);
    context.lineTo(130, 190);
    context.lineTo(196, 260);
    context.lineTo(240, 220);
    context.lineTo(300, 306);
    context.fill();
    context.fillStyle = "#5d6365";
    for (let line = 0; line < 9; line += 1) context.fillRect(318, 140 + line * 19, 164 - (line % 3) * 18, 7);
    [30, 188, 346].forEach((x) => { for (let line = 0; line < 14; line += 1) context.fillRect(x, 334 + line * 20, 136 - (line % 4) * 12, 7); });
  });
  [0, 1, 2, 3].forEach((index) => {
    const layer = group(item, [Math.sin(index * 2.3) * 0.02, index * 0.075 - 0.12, 0], [0, Math.sin(index * 1.9) * 0.05, 0]);
    add(layer, roundedBox(0.76, 0.96, 0.066, 0.03), paint(index % 2 ? "#ded9ca" : "#e8e3d5", { roughness: 1 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  });
  add(item, new THREE.PlaneGeometry(0.72, 0.92), paint("#ffffff", { map: page, roughness: 1 }), [0, 0.141, 0], [-Math.PI / 2, 0, 0]);
  const rope = paint("#a9793f", { roughness: 1 });
  add(item, box(0.79, 0.35, 0.022), rope, [0, -0.01, 0]);
  add(item, box(0.022, 0.35, 0.99), rope, [0, -0.01, 0]);
  [-1, 1].forEach((side) => add(item, new THREE.TorusGeometry(0.055, 0.012, 8, 20), rope, [side * 0.055, 0.18, 0], [Math.PI / 2.4, 0, side * 0.5]));
  item.rotation.x = 0.75;
  return item;
}

const makers = {
  botol: createBottle, pisang: createPeel, kardus: createCarton, baterai: createBatteries, tisu: createTissue,
  kaleng: createCan, daun: createLeaves, neon: createTubeLamp, popok: createDiaper, koran: createNewspaper
};

export function createWasteItem(shape, color) {
  const holder = group();
  holder.add(makers[shape](color));
  return bake(holder);
}
