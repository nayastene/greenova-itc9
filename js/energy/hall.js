import { add, box, cylinder, drawTexture, glass, group, lathe, metal, paint, rod, roundedBox } from "../models.js";

function signMaterial(text) {
  const map = drawTexture(256, 72, (context) => {
    context.fillStyle = "#17704f";
    context.fillRect(0, 0, 256, 72);
    context.strokeStyle = "#ffffff";
    context.lineWidth = 4;
    context.strokeRect(6, 6, 244, 60);
    context.fillStyle = "#ffffff";
    context.font = "bold 44px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 128, 39);
  });
  return paint("#ffffff", { map, roughness: 0.5 });
}

export function createWall(parent, position, rotation, length, height, lit, windows = true) {
  const wall = group(parent, position, [0, rotation, 0]);
  const trim = paint("#f7f4ea");
  add(wall, box(length, height, 0.035), paint("#e9e4d6", { roughness: 0.75 }), [0, height / 2, 0]);
  add(wall, box(length + 0.02, 0.13, 0.05), paint("#8f9a95"), [0, 0.065, 0]);
  const ribs = Math.round(length / 0.06);
  for (let index = 0; index <= ribs; index += 1) add(wall, box(0.012, height - 0.13, 0.014), paint("#d3cdbc"), [(index / ribs - 0.5) * length, height / 2 + 0.065, 0.022]);
  if (!windows) return wall;
  const count = Math.max(1, Math.floor(length / 0.31));
  for (let index = 0; index < count; index += 1) {
    const x = ((index + 0.5) / count - 0.5) * length;
    const y = height * 0.64;
    add(wall, box(0.23, 0.29, 0.066), trim, [x, y, 0]);
    add(wall, box(0.19, 0.25, 0.076), lit, [x, y, 0]);
    add(wall, box(0.012, 0.25, 0.084), trim, [x, y, 0]);
    [-0.045, 0.045].forEach((offset) => add(wall, box(0.19, 0.01, 0.084), trim, [x, y + offset, 0]));
    add(wall, box(0.27, 0.018, 0.09), trim, [x, y - 0.155, 0.012]);
  }
  return wall;
}

function createRoof(hall, width, depth, height, lit) {
  const pitch = 0.4;
  const run = width / 2 + 0.09;
  const length = run / Math.cos(pitch);
  const rise = (width / 2) * Math.tan(pitch);
  const green = paint("#2f7565", { roughness: 0.45, metalness: 0.15 });
  const seam = paint("#3b8976", { roughness: 0.45, metalness: 0.15 });
  const trim = paint("#f7f4ea");
  const steel = metal("#b8c3c5", 0.4);
  const peak = height + rise + 0.045;
  const roofDepth = depth + 0.2;

  [-1, 1].forEach((side) => {
    const slope = group(hall, [(side * run) / 2, peak - (run * Math.tan(pitch)) / 2, 0], [0, 0, -side * pitch]);
    add(slope, box(length, 0.03, roofDepth), green);
    const seams = Math.round(roofDepth / 0.1);
    for (let index = 0; index <= seams; index += 1) add(slope, box(length, 0.022, 0.012), seam, [0, 0.022, (index / seams - 0.5) * roofDepth]);
    add(slope, box(length * 0.5, 0.03, 0.16), lit, [0, 0.012, -depth * 0.22]);
    [-1, 1].forEach((end) => add(slope, box(length, 0.055, 0.02), trim, [0, -0.005, (end * roofDepth) / 2]));
    add(hall, cylinder(0.02, 0.02, roofDepth, 10), trim, [side * (run + 0.012), height - 0.02, 0], [Math.PI / 2, 0, 0]);
    [-1, 1].forEach((end) => {
      rod(hall, [side * (run + 0.01), height - 0.03, end * depth * 0.46], [side * (width / 2 + 0.035), height - 0.12, end * depth * 0.46], 0.011, trim, 8);
      rod(hall, [side * (width / 2 + 0.035), height - 0.12, end * depth * 0.46], [side * (width / 2 + 0.035), 0.1, end * depth * 0.46], 0.011, trim, 8);
    });
  });
  add(hall, box(0.1, 0.028, roofDepth + 0.02), seam, [0, peak + 0.012, 0]);
  [-0.3, 0.18].forEach((ratio) => {
    add(hall, cylinder(0.035, 0.045, 0.07, 14), steel, [0, peak + 0.045, ratio * depth]);
    add(hall, lathe([[0.03, 0], [0.062, 0.02], [0.066, 0.05], [0.045, 0.085], [0, 0.1]], 16), steel, [0, peak + 0.075, ratio * depth]);
  });

  const gable = new THREE.Shape();
  gable.moveTo(-width / 2, 0);
  gable.lineTo(width / 2, 0);
  gable.lineTo(0, rise);
  add(hall, new THREE.ExtrudeGeometry(gable, { depth: 0.035, bevelEnabled: false }), paint("#e9e4d6", { roughness: 0.75 }), [0, height, -depth / 2 - 0.018]);

  const front = depth / 2;
  const frame = paint("#1f5a4c", { roughness: 0.5 });
  const top = [0, height + rise, front];
  [-1, 1].forEach((side) => {
    rod(hall, [side * width * 0.5, height, front], top, 0.016, frame);
    rod(hall, [0, height, front], [side * width * 0.25, height + rise / 2, front], 0.01, frame);
    rod(hall, [side * width * 0.25, height, front], [side * width * 0.25, height + rise / 2, front], 0.01, frame);
  });
  rod(hall, [0, height, front], top, 0.01, frame);
  return peak;
}

export function createHall(parent, { position, width, depth, height, label }) {
  const hall = group(parent, position);
  const frame = paint("#1f5a4c", { roughness: 0.5 });
  const yellow = paint("#e9ae24", { roughness: 0.5 });
  const steel = metal("#b8c3c5", 0.4);
  const lit = paint("#8fc3cf", { emissive: "#ffd27a", emissiveIntensity: 0.1, roughness: 0.12, metalness: 0.2 });
  const [halfW, halfD] = [width / 2, depth / 2];

  add(hall, box(width + 0.18, 0.08, depth + 0.18), paint("#aab0aa"), [0, 0.04, 0]);
  add(hall, box(width + 0.184, 0.018, 0.03), yellow, [0, 0.074, halfD + 0.077]);
  createWall(hall, [0, 0.08, -halfD], Math.PI, width, height - 0.08, lit);
  createWall(hall, [-halfW, 0.08, 0], -Math.PI / 2, depth, height - 0.08, lit);
  createWall(hall, [halfW, 0.08, 0], Math.PI / 2, depth, height - 0.08, lit);
  [-1, 1].forEach((x) => [-1, 0, 1].forEach((z) => {
    if (z !== 0) add(hall, box(0.05, height, 0.05), frame, [x * halfW, height / 2, z * halfD]);
    else add(hall, box(0.03, height, 0.05), frame, [x * (halfW - 0.03), height / 2, 0]);
  }));
  add(hall, box(width, 0.04, 0.04), frame, [0, height, halfD]);

  const pane = add(hall, box(width - 0.05, height - 0.1, 0.012), glass("#d9f1f3", 0.12), [0, height / 2 + 0.04, halfD]);
  pane.castShadow = false;
  [-1 / 6, 1 / 6].forEach((ratio) => add(hall, box(0.014, height - 0.1, 0.02), frame, [ratio * width, height / 2 + 0.04, halfD]));

  const peak = createRoof(hall, width, depth, height, lit);
  add(hall, box(0.5, 0.14, 0.03), frame, [0, height + 0.02, halfD + 0.022]);
  add(hall, new THREE.PlaneGeometry(0.48, 0.125), signMaterial(label), [0, height + 0.02, halfD + 0.039]);

  const railY = height - 0.17;
  [-1, 1].forEach((side) => add(hall, box(0.03, 0.035, depth - 0.1), frame, [side * (halfW - 0.045), railY, 0]));
  const crane = group(hall, [0, railY + 0.05, 0]);
  [-0.05, 0.05].forEach((z) => add(crane, box(width - 0.08, 0.05, 0.022), yellow, [0, 0, z]));
  const trolley = group(crane, [0.12, 0.03, 0]);
  add(trolley, box(0.11, 0.045, 0.14), paint("#46575a"));
  add(trolley, cylinder(0.02, 0.02, 0.1, 12), steel, [0, 0.03, 0], [Math.PI / 2, 0, 0]);
  add(trolley, cylinder(0.003, 0.003, 0.13, 4), steel, [0, -0.08, 0]);
  add(trolley, new THREE.TorusGeometry(0.016, 0.005, 6, 14, 4.6), steel, [0, -0.16, 0]);

  const cabinets = Math.max(2, Math.floor(width / 0.24) - 1);
  const signals = ["#3dff94", "#ffd23c", "#ff6a4a"].map((color) => paint(color, { emissive: color, emissiveIntensity: 1.6 }));
  for (let index = 0; index < cabinets; index += 1) {
    const cabinet = group(hall, [(index - (cabinets - 1) / 2) * 0.2, 0.08, -halfD + 0.1]);
    add(cabinet, roundedBox(0.18, 0.36, 0.11, 0.01), paint("#cdd6d2", { roughness: 0.5 }), [0, 0.18, 0]);
    add(cabinet, box(0.13, 0.07, 0.006), paint("#12332c"), [0, 0.29, 0.057]);
    signals.forEach((material, light) => add(cabinet, new THREE.SphereGeometry(0.009, 8, 6), material, [-0.04 + light * 0.04, 0.22, 0.058]));
    add(cabinet, box(0.008, 0.07, 0.012), steel, [0.06, 0.12, 0.058]);
  }

  const unit = group(hall, [-halfW - 0.075, 0.2, -depth * 0.12]);
  add(unit, roundedBox(0.1, 0.15, 0.2, 0.012), paint("#eef1ee"));
  add(unit, cylinder(0.055, 0.055, 0.012, 18), paint("#5f6d6b"), [-0.05, 0, 0], [0, 0, Math.PI / 2]);
  const lamps = [-1, 1].map((side) => {
    const lamp = paint("#fff1c4", { emissive: "#ffc861", emissiveIntensity: 0.4 });
    rod(hall, [side * halfW * 0.72, height + 0.03, halfD + 0.02], [side * halfW * 0.72, height + 0.05, halfD + 0.11], 0.007, frame);
    add(hall, new THREE.ConeGeometry(0.035, 0.045, 14, 1, true), paint("#1f5a4c", { side: THREE.DoubleSide }), [side * halfW * 0.72, height + 0.035, halfD + 0.11]);
    add(hall, new THREE.SphereGeometry(0.017, 10, 8), lamp, [side * halfW * 0.72, height + 0.02, halfD + 0.11]);
    return lamp;
  });

  return {
    hall,
    peak,
    moving: [crane, trolley],
    update(time, power) {
      crane.position.z = Math.sin(time * 0.25) * depth * 0.26;
      trolley.position.x = Math.sin(time * 0.37) * width * 0.28;
      lit.emissiveIntensity = 0.06 + power * 0.95;
      lamps.forEach((lamp) => { lamp.emissiveIntensity = power * 2.4; });
    }
  };
}
