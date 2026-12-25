export function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export const linear = (color) => new THREE.Color(color).convertSRGBToLinear();

const sharedPaints = new Map();

export function paint(color, options = {}) {
  const canShare = !options.emissive && Object.values(options).every((value) => typeof value !== "object");
  const key = canShare && `${color}${JSON.stringify(options)}`;
  if (sharedPaints.has(key)) return sharedPaints.get(key);
  const { emissive, flatShading = false, side = THREE.FrontSide, ...rest } = options;
  const material = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, envMapIntensity: 0.45, side: THREE.DoubleSide, ...rest });
  material.shadowSide = side === THREE.FrontSide ? THREE.BackSide : side;
  material.userData.isFaceted = flatShading;
  material.color.copy(linear(color));
  if (emissive) material.emissive.copy(linear(emissive));
  if (canShare) sharedPaints.set(key, material);
  material.userData.isPlain = canShare;
  return material;
}

const blends = new Map();

function blendMaterial(shadowSide) {
  if (blends.has(shadowSide)) return blends.get(shadowSide);
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.shadowSide = shadowSide;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute vec3 surface;\nvarying vec3 vSurface;\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSurface = surface;");
    shader.fragmentShader = `varying vec3 vSurface;\n${shader.fragmentShader}`
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vSurface.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vSurface.y;")
      .replace("#include <envmap_physical_pars_fragment>", THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapIntensity/g, "vSurface.z"));
  };
  blends.set(shadowSide, material);
  return material;
}

export function glass(color, opacity = 0.35) {
  const material = new THREE.MeshPhysicalMaterial({
    transparent: true, opacity, roughness: 0.06, metalness: 0, clearcoat: 1, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false
  });
  material.color.copy(linear(color));
  return material;
}

export const metal = (color = "#c9d1d4", roughness = 0.32) => paint(color, { metalness: 0.85, roughness, envMapIntensity: 1 });

function facet(geometry, material) {
  if (!material.userData.isFaceted) return geometry;
  const faceted = geometry.index ? geometry.toNonIndexed() : geometry;
  faceted.computeVertexNormals();
  return faceted;
}

export function add(parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(facet(geometry, material), material);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function group(parent, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const item = new THREE.Group();
  item.position.set(...position);
  item.rotation.set(...rotation);
  if (parent) parent.add(item);
  return item;
}

export const box = (width, height, depth) => new THREE.BoxGeometry(width, height, depth);

export const cylinder = (top, bottom, height, sides = 24, open = false) => new THREE.CylinderGeometry(top, bottom, height, sides, 1, open);

export function roundedBox(width, height, depth, radius = 0.04, smooth = 3) {
  const bevel = Math.min(radius, depth / 2 - 0.001);
  const w = width / 2 - bevel;
  const h = height / 2 - bevel;
  const r = Math.max(Math.min(radius, w, h), 0.0001);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(depth - bevel * 2, 0.001), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: smooth, curveSegments: smooth + 1
  });
  geometry.center();
  return geometry;
}

export function lathe(points, segments = 32) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
}

export function pipe(points, radius, material, parent, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), false, "catmullrom", 0.15);
  const mesh = add(parent, new THREE.TubeGeometry(curve, segments, radius, 12), material);
  mesh.userData.curve = curve;
  return mesh;
}

export function rod(parent, from, to, radius, material, sides = 6) {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  const direction = end.clone().sub(start);
  const mesh = add(parent, cylinder(radius, radius, direction.length(), sides), material, start.add(end).multiplyScalar(0.5).toArray());
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function instances(parent, geometry, material, items) {
  const mesh = new THREE.InstancedMesh(facet(geometry, material), material, items.length);
  const helper = new THREE.Object3D();
  items.forEach((item, index) => {
    helper.position.set(...item.position);
    helper.rotation.set(...(item.rotation || [0, 0, 0]));
    helper.scale.set(...(item.scale || [1, 1, 1]));
    helper.updateMatrix();
    mesh.setMatrixAt(index, helper.matrix);
    if (item.color) mesh.setColorAt(index, linear(item.color));
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}

function mergeGeometries(meshes, toRoot, isPlain) {
  const countOf = ({ index, attributes }) => (index ? index.count : attributes.position.count);
  const total = meshes.reduce((sum, { geometry }) => sum + countOf(geometry), 0);
  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  const uvs = isPlain ? null : new Float32Array(total * 2);
  const colors = isPlain || meshes[0].geometry.attributes.color ? new Float32Array(total * 3) : null;
  const surfaces = isPlain ? new Float32Array(total * 3) : null;
  const matrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();
  let target = 0;

  meshes.forEach(({ geometry, material, matrixWorld }) => {
    const { position, normal, uv, color } = geometry.attributes;
    const m = matrix.multiplyMatrices(toRoot, matrixWorld).elements;
    const n = normalMatrix.getNormalMatrix(matrix).elements;
    const count = countOf(geometry);
    const tint = isPlain ? material.color : { r: 1, g: 1, b: 1 };
    const hasColor = color && (!isPlain || material.vertexColors);
    for (let step = 0; step < count; step += 1, target += 1) {
      const source = geometry.index ? geometry.index.array[step] : step;
      const [from, to] = [source * 3, target * 3];
      const x = position.array[from];
      const y = position.array[from + 1];
      const z = position.array[from + 2];
      positions[to] = m[0] * x + m[4] * y + m[8] * z + m[12];
      positions[to + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      positions[to + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      const a = normal.array[from];
      const b = normal.array[from + 1];
      const c = normal.array[from + 2];
      const nx = n[0] * a + n[3] * b + n[6] * c;
      const ny = n[1] * a + n[4] * b + n[7] * c;
      const nz = n[2] * a + n[5] * b + n[8] * c;
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      normals[to] = nx / length;
      normals[to + 1] = ny / length;
      normals[to + 2] = nz / length;
      if (uvs && uv) {
        uvs[target * 2] = uv.array[source * 2];
        uvs[target * 2 + 1] = uv.array[source * 2 + 1];
      }
      if (colors) {
        colors[to] = tint.r * (hasColor ? color.array[from] : 1);
        colors[to + 1] = tint.g * (hasColor ? color.array[from + 1] : 1);
        colors[to + 2] = tint.b * (hasColor ? color.array[from + 2] : 1);
      }
      if (surfaces) {
        surfaces[to] = material.roughness;
        surfaces[to + 1] = material.metalness;
        surfaces[to + 2] = material.envMapIntensity;
      }
    }
  });

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  if (colors) merged.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  if (surfaces) merged.setAttribute("surface", new THREE.BufferAttribute(surfaces, 3));
  return merged;
}

export function bake(root, moving = []) {
  root.updateMatrixWorld(true);
  const keep = new Set(moving);
  const batches = new Map();

  const collect = (node) => {
    [...node.children].forEach((child) => {
      if (keep.has(child)) bake(child, moving);
      else collect(child);
    });
    const canMerge = node !== root && node.isMesh && !node.isInstancedMesh && !node.children.length && !node.material.transparent;
    if (!canMerge) return;
    const { material, castShadow, receiveShadow, geometry } = node;
    const look = material.userData.isPlain ? `plain${material.shadowSide}` : `${material.uuid}${Boolean(geometry.attributes.color)}`;
    const key = `${look}${castShadow}${receiveShadow}`;
    if (batches.has(key)) batches.get(key).push(node);
    else batches.set(key, [node]);
  };
  collect(root);

  const toRoot = root.matrixWorld.clone().invert();
  batches.forEach((meshes) => {
    if (meshes.length < 2) return;
    const { isPlain } = meshes[0].material.userData;
    const material = isPlain ? blendMaterial(meshes[0].material.shadowSide) : meshes[0].material;
    const merged = add(root, mergeGeometries(meshes, toRoot, isPlain), material);
    merged.castShadow = meshes[0].castShadow;
    merged.receiveShadow = meshes[0].receiveShadow;
    meshes.forEach((mesh) => mesh.parent.remove(mesh));
  });
  return root;
}

export function drawTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  texture.anisotropy = 8;
  return texture;
}

export function createGlow(color, size) {
  const map = drawTexture(128, 128, (context) => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map, color, transparent: true, depthWrite: false, toneMapped: false
  }));
  sprite.scale.setScalar(size);
  sprite.raycast = () => {};
  return sprite;
}

const wobble = (x, y, z) => Math.sin(x * 7.1 + y * 3.7) * 0.5 + Math.sin(y * 6.3 + z * 5.9) * 0.3 + Math.sin(z * 8.3 + x * 4.1) * 0.2;

export function roughen(geometry, amount, offset = 0) {
  const position = geometry.attributes.position;
  const point = new THREE.Vector3();
  for (let index = 0; index < position.count; index += 1) {
    point.fromBufferAttribute(position, index);
    const scale = 1 + wobble(point.x + offset, point.y + offset, point.z) * amount;
    position.setXYZ(index, point.x * scale, point.y * scale, point.z * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function shadeByHeight(geometry, bottom, top) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox;
  const position = geometry.attributes.position;
  const low = linear(bottom);
  const high = linear(top);
  const color = new THREE.Color();
  const colors = [];
  for (let index = 0; index < position.count; index += 1) {
    color.copy(low).lerp(high, (position.getY(index) - min.y) / (max.y - min.y));
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

export function createTree(size = 1, seed = 1) {
  const random = createRandom(seed * 7919);
  const tree = group();
  const bark = paint("#7a5a40", { flatShading: true });
  const leaves = paint("#ffffff", { vertexColors: true, flatShading: true, roughness: 0.9 });
  const trunk = add(tree, cylinder(0.05, 0.1, 0.7, 7), bark, [0, 0.35, 0], [0, random() * 3, 0.05]);
  trunk.geometry.translate(0, 0, 0);
  add(tree, cylinder(0.025, 0.045, 0.4, 6), bark, [0.12, 0.68, 0], [0, 0, -0.75]);
  add(tree, cylinder(0.025, 0.04, 0.36, 6), bark, [-0.09, 0.72, 0.05], [0.3, 0, 0.7]);

  const crown = group(tree, [0, 0.72, 0]);
  const hue = random() > 0.5 ? ["#2f7442", "#8fc45c"] : ["#246848", "#6fb866"];
  [[0, 0.34, 0, 0.42], [0.28, 0.16, 0.08, 0.3], [-0.27, 0.2, 0.06, 0.31], [0.04, 0.14, -0.28, 0.29], [0.02, 0.1, 0.27, 0.27], [0.12, 0.6, -0.04, 0.26]].forEach(([x, y, z, radius], index) => {
    const geometry = shadeByHeight(roughen(new THREE.IcosahedronGeometry(radius, 2), 0.16, index + seed), ...hue);
    add(crown, geometry, leaves, [x, y, z], [0, random() * 6, 0]);
  });
  tree.scale.setScalar(size * (0.9 + random() * 0.2));
  tree.userData.sway = crown;
  return tree;
}

export function createPine(size = 1, seed = 1) {
  const random = createRandom(seed * 3571);
  const tree = group();
  add(tree, cylinder(0.045, 0.08, 0.5, 7), paint("#6d4d38", { flatShading: true }), [0, 0.25, 0]);
  const needles = paint("#ffffff", { vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  const crown = group(tree, [0, 0.35, 0]);
  for (let layer = 0; layer < 5; layer += 1) {
    const radius = 0.46 - layer * 0.078;
    const geometry = new THREE.ConeGeometry(radius, 0.46, 18, 1, true);
    const position = geometry.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      if (position.getY(index) > 0) continue;
      const push = index % 2 ? 0.78 : 1.1;
      position.setXYZ(index, position.getX(index) * push, position.getY(index) - (index % 2 ? -0.05 : 0.04), position.getZ(index) * push);
    }
    geometry.computeVertexNormals();
    add(crown, shadeByHeight(geometry, "#1f5b43", "#5d9d63"), needles, [0, 0.2 + layer * 0.21, 0], [0, random() * 3, 0]);
  }
  tree.scale.setScalar(size);
  tree.userData.sway = crown;
  return tree;
}

function createFrond(length) {
  const geometry = new THREE.PlaneGeometry(0.34, length, 2, 14);
  geometry.translate(0, length / 2, 0);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index += 1) {
    const ratio = position.getY(index) / length;
    const row = Math.floor(index / 3);
    const edge = Math.abs(position.getX(index)) > 0.01;
    const width = Math.sin(Math.min(ratio * 1.25 + 0.12, 1) * Math.PI * 0.94) * (row % 2 ? 1 : 0.5);
    const along = ratio * length;
    position.setXYZ(index, position.getX(index) * width, Math.sin(ratio * 2.1) * length * 0.38 - (edge ? 0.05 : 0), along * 0.82);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createPalm(size = 1, seed = 1) {
  const random = createRandom(seed * 1289);
  const palm = group();
  const bark = paint("#9a7b57", { flatShading: true });
  let x = 0;
  for (let index = 0; index < 11; index += 1) {
    x += index * 0.0055;
    add(palm, cylinder(0.062 - index * 0.002, 0.05 - index * 0.002, 0.15, 8), bark, [x, 0.075 + index * 0.142, 0], [0, index, -index * 0.035]);
  }
  const crown = group(palm, [x + 0.02, 1.62, 0]);
  const leaf = paint("#4f9b4b", { side: THREE.DoubleSide, flatShading: true });
  for (let index = 0; index < 9; index += 1) {
    add(crown, createFrond(0.85 + random() * 0.15), leaf, [0, 0, 0], [random() * 0.25 - 0.1, (index / 9) * Math.PI * 2, 0]);
  }
  for (let index = 0; index < 3; index += 1) {
    add(crown, new THREE.SphereGeometry(0.065, 10, 8), paint("#8a9a3c"), [Math.cos(index * 2.1) * 0.08, -0.07, Math.sin(index * 2.1) * 0.08]);
  }
  palm.scale.setScalar(size);
  palm.userData.sway = crown;
  return palm;
}

export function createRock(size, seed) {
  const geometry = roughen(new THREE.IcosahedronGeometry(size, 1), 0.28, seed);
  geometry.scale(1.15, 0.72, 1);
  geometry.computeVertexNormals();
  const rock = new THREE.Mesh(geometry, paint("#8d978f", { flatShading: true, roughness: 0.95 }));
  rock.castShadow = true;
  rock.receiveShadow = true;
  rock.rotation.y = seed;
  return rock;
}

export const windTime = { value: 0 };

function grassBladeMaterial() {
  const material = paint("#ffffff", { roughness: 0.95, side: THREE.DoubleSide }).clone();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = windTime;
    shader.vertexShader = `uniform float windTime;\n${shader.vertexShader}`.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      float gust = sin(windTime * 1.9 + instanceMatrix[3].x * 1.6 + instanceMatrix[3].z * 0.9);
      transformed.x += gust * position.y * 0.34;
      transformed.z += cos(windTime * 1.4 + instanceMatrix[3].z * 2.1) * position.y * 0.16;
    `);
  };
  return material;
}

export function turfMaterial(repeat = 0.35) {
  const random = createRandom(515);
  const map = drawTexture(512, 512, (context) => {
    context.fillStyle = "#64a344";
    context.fillRect(0, 0, 512, 512);
    const tones = ["#5a963c", "#6fae4d", "#7bb957", "#528b38", "#69a848"];
    for (let index = 0; index < 5200; index += 1) {
      const x = random() * 512;
      const y = random() * 512;
      context.strokeStyle = tones[Math.floor(random() * tones.length)];
      context.globalAlpha = 0.22 + random() * 0.4;
      context.lineWidth = 1 + random() * 2.2;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + (random() - 0.5) * 12, y - 6 - random() * 13);
      context.stroke();
    }
  });
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return paint("#ffffff", { map, roughness: 0.96 });
}

export function earthMaterial(color, repeat = 0.4) {
  const random = createRandom(733);
  const map = drawTexture(512, 512, (context) => {
    context.fillStyle = "#dedede";
    context.fillRect(0, 0, 512, 512);
    for (let band = 0; band < 15; band += 1) {
      const y = random() * 512;
      const phase = random() * 6;
      context.strokeStyle = band % 3 ? "#bdbdbd" : "#f7f7f7";
      context.globalAlpha = 0.3 + random() * 0.4;
      context.lineWidth = 2 + random() * 11;
      context.beginPath();
      for (let x = -8; x <= 520; x += 8) context.lineTo(x, y + Math.sin((x / 512) * Math.PI * 4 + phase) * 7 + Math.sin((x / 512) * Math.PI * 10) * 3);
      context.stroke();
    }
    for (let index = 0; index < 1500; index += 1) {
      context.fillStyle = index % 2 ? "#a8a8a8" : "#ffffff";
      context.globalAlpha = 0.18 + random() * 0.3;
      context.beginPath();
      context.ellipse(random() * 512, random() * 512, 1 + random() * 4.5, 1 + random() * 2.4, random() * 3, 0, Math.PI * 2);
      context.fill();
    }
  });
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return paint(color, { map, roughness: 1 });
}

export function createGrass(parent, count, seed, placeAt) {
  const random = createRandom(seed);
  const blade = new THREE.ConeGeometry(0.014, 0.13, 3);
  blade.translate(0, 0.055, 0);
  const tones = ["#4f8f43", "#6ba84e", "#8bbf5b", "#3f7f42"];
  const items = [];
  for (let index = 0; index < count; index += 1) {
    const spot = placeAt(random);
    if (!spot) continue;
    for (let leaf = 0; leaf < 3; leaf += 1) {
      items.push({
        position: [spot[0] + (random() - 0.5) * 0.06, spot[1], spot[2] + (random() - 0.5) * 0.06],
        rotation: [(random() - 0.5) * 0.7, random() * 6, (random() - 0.5) * 0.7],
        scale: [1, 0.6 + random() * 0.8, 1],
        color: tones[Math.floor(random() * tones.length)]
      });
    }
  }
  const grass = instances(parent, blade, grassBladeMaterial(), items);
  grass.castShadow = false;
  return grass;
}

export function createCloud(size = 1) {
  const cloud = group();
  const material = paint("#ffffff", { roughness: 1, envMapIntensity: 0.9 });
  [[0, 0, 0, 0.42], [0.42, -0.06, 0.05, 0.32], [-0.42, -0.05, 0, 0.33], [0.2, 0.2, -0.05, 0.31], [-0.18, 0.17, 0.06, 0.29], [0.74, -0.13, 0, 0.2], [-0.72, -0.13, 0.04, 0.21]].forEach(([x, y, z, radius]) => {
    const puff = add(cloud, new THREE.IcosahedronGeometry(radius, 3), material, [x, y, z]);
    puff.scale.y = 0.82;
    puff.receiveShadow = false;
  });
  cloud.scale.setScalar(size);
  return bake(cloud);
}

export function solarTexture(columns = 6, rows = 10) {
  return drawTexture(512, 860, (context, width, height) => {
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    context.fillStyle = "#c4d0d8";
    context.fillRect(0, 0, width, height);
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = column * cellWidth + 3;
        const y = row * cellHeight + 3;
        const shade = context.createLinearGradient(x, y, x + cellWidth, y + cellHeight);
        shade.addColorStop(0, "#16346b");
        shade.addColorStop(1, (row + column) % 2 ? "#0c1f47" : "#102755");
        context.fillStyle = shade;
        context.beginPath();
        const w = cellWidth - 6;
        const h = cellHeight - 6;
        const cut = 11;
        [[cut, 0], [w - cut, 0], [w, cut], [w, h - cut], [w - cut, h], [cut, h], [0, h - cut], [0, cut]].forEach(([dx, dy]) => context.lineTo(x + dx, y + dy));
        context.closePath();
        context.fill();
        context.fillStyle = "rgba(205, 219, 232, 0.8)";
        for (let bar = 1; bar < 4; bar += 1) context.fillRect(x + (w * bar) / 4 - 1, y, 2, h);
        context.fillStyle = "rgba(170, 195, 220, 0.16)";
        for (let line = 0; line < h; line += 6) context.fillRect(x, y + line, w, 1);
      }
    }
  });
}

export function solarMaterial() {
  return new THREE.MeshPhysicalMaterial({
    map: solarTexture(), roughness: 0.24, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9
  });
}

export function createSolarPanel(width = 1, length = 1.7, surface = solarMaterial()) {
  const panel = group();
  const frame = metal("#dfe5e8", 0.35);
  const face = add(panel, new THREE.PlaneGeometry(width - 0.05, length - 0.05), surface, [0, 0.027, 0], [-Math.PI / 2, 0, 0]);
  face.castShadow = false;
  add(panel, box(width - 0.03, 0.025, length - 0.03), paint("#e9eef0"), [0, 0.008, 0]);
  [-1, 1].forEach((sideSign) => {
    add(panel, box(0.035, 0.055, length), frame, [(sideSign * (width - 0.035)) / 2, 0.01, 0]);
    add(panel, box(width, 0.055, 0.035), frame, [0, 0.01, (sideSign * (length - 0.035)) / 2]);
  });
  add(panel, roundedBox(0.16, 0.05, 0.12, 0.012), paint("#20292d"), [0, -0.03, -length * 0.36]);
  return panel;
}

function createBlade(length) {
  const sections = 18;
  const profile = [[-0.28, 0], [-0.2, 0.1], [0, 0.15], [0.3, 0.09], [0.72, 0], [0.3, -0.05], [0, -0.08], [-0.2, -0.07]];
  const vertices = [];
  const indices = [];
  for (let section = 0; section <= sections; section += 1) {
    const ratio = section / sections;
    const root = Math.min(ratio / 0.16, 1);
    const chord = length * (ratio < 0.16 ? 0.05 + root * 0.055 : 0.105 * (1 - (ratio - 0.16) * 0.92));
    const twist = (1 - ratio) * 0.5;
    const bend = ratio * ratio * length * 0.05;
    profile.forEach(([px, py], index) => {
      const angle = (index / profile.length) * Math.PI * 2 + Math.PI;
      const x = (Math.cos(angle) * 0.42 * (1 - root) + px * root) * chord;
      const z = (-Math.sin(angle) * 0.42 * (1 - root) + py * root) * chord;
      vertices.push(x * Math.cos(twist) - z * Math.sin(twist), ratio * length, x * Math.sin(twist) + z * Math.cos(twist) + bend);
    });
  }
  const count = profile.length;
  for (let section = 0; section < sections; section += 1) {
    for (let index = 0; index < count; index += 1) {
      const a = section * count + index;
      const b = section * count + ((index + 1) % count);
      indices.push(a, a + count, b, b, a + count, b + count);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createTurbine(height = 3.4, bladeLength = 1.5, openNacelle = false) {
  const turbine = group();
  const white = paint("#f3f6f5", { roughness: 0.42, envMapIntensity: 0.8 });
  const grey = paint("#b8c3c5", { roughness: 0.5 });
  const s = bladeLength / 1.5;

  add(turbine, cylinder(0.26 * s, 0.31 * s, 0.12, 28), paint("#a9b0aa"), [0, 0.06, 0]);
  add(turbine, lathe([[0.15 * s, 0], [0.128 * s, height * 0.3], [0.098 * s, height * 0.7], [0.078 * s, height]], 28), white, [0, 0.1, 0]);
  [0.33, 0.66].forEach((ratio) => add(turbine, cylinder((0.148 - ratio * 0.066) * s, (0.15 - ratio * 0.066) * s, 0.018, 28), grey, [0, 0.1 + height * ratio, 0]));
  add(turbine, roundedBox(0.1 * s, 0.24 * s, 0.03, 0.012), paint("#3f6d63"), [0, 0.1 + 0.16 * s, 0.144 * s]);
  add(turbine, box(0.15 * s, 0.03, 0.12 * s), grey, [0, 0.1, 0.2 * s]);
  for (let bolt = 0; bolt < 12; bolt += 1) {
    const angle = (bolt / 12) * Math.PI * 2;
    add(turbine, cylinder(0.012 * s, 0.012 * s, 0.03, 6), metal(), [Math.cos(angle) * 0.215 * s, 0.13, Math.sin(angle) * 0.215 * s]);
  }

  const head = group(turbine, [0, height + 0.18 * s, 0]);
  head.scale.setScalar(s);
  add(head, cylinder(0.1, 0.1, 0.09, 24), grey, [0, -0.1, 0]);
  if (openNacelle) {
    add(head, roundedBox(0.3, 0.05, 0.78, 0.02), white, [0, -0.08, -0.12]);
    const shell = add(head, roundedBox(0.34, 0.32, 0.82, 0.07), glass("#dff3f5", 0.26), [0, 0.06, -0.12]);
    shell.castShadow = false;
  } else {
    add(head, roundedBox(0.31, 0.3, 0.82, 0.08, 4), white, [0, 0.05, -0.12]);
    add(head, box(0.2, 0.012, 0.36), grey, [0, 0.205, -0.2]);
    [-1, 1].forEach((sideSign) => [0, 1, 2, 3].forEach((slot) => add(head, box(0.012, 0.015, 0.16), grey, [sideSign * 0.155, 0.02 + slot * 0.03, -0.32])));
  }
  add(head, cylinder(0.006, 0.006, 0.16, 6), grey, [0.06, 0.28, -0.42]);
  add(head, box(0.09, 0.012, 0.012), grey, [0.06, 0.35, -0.42]);
  const beacon = add(head, new THREE.SphereGeometry(0.024, 10, 8), paint("#ff4b3a", { emissive: "#ff2a1a", emissiveIntensity: 1 }), [-0.07, 0.225, -0.42]);

  const rotor = group(head, [0, 0.05, 0.36]);
  const nose = add(rotor, lathe([[0, 0.2], [0.05, 0.185], [0.095, 0.14], [0.12, 0.06], [0.12, -0.06]], 28), white, [0, 0, 0], [Math.PI / 2, 0, 0]);
  nose.material = white;
  const bladeGeometry = createBlade(1.5);
  const tipMaterial = paint("#e2513f", { roughness: 0.45 });
  for (let index = 0; index < 3; index += 1) {
    const arm = group(rotor, [0, 0, 0.02], [0, 0, (index / 3) * Math.PI * 2]);
    add(arm, cylinder(0.045, 0.05, 0.09, 16), grey, [0, 0.12, 0]);
    add(arm, bladeGeometry, white, [0, 0.12, 0]);
    add(arm, box(0.05, 0.1, 0.012), tipMaterial, [0.012, 1.46, 0.066]);
  }
  return { group: turbine, head, rotor, beacon };
}

export function waterMaterial(color = "#3f9fb5", opacity = 0.9) {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const step = (Math.PI * 2) / size;
  const heightAt = (x, y) =>
    Math.sin(x * step * 3 + Math.sin(y * step * 2) * 1.3) + Math.sin(y * step * 4 + Math.cos(x * step * 2) * 1.6) * 0.8 + Math.sin((x + y) * step * 5) * 0.45;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const normal = new THREE.Vector3(heightAt(x - 1, y) - heightAt(x + 1, y), heightAt(x, y - 1) - heightAt(x, y + 1), 0.9).normalize();
      data.set([normal.x * 127 + 128, normal.y * 127 + 128, normal.z * 127 + 128, 255], index);
    }
  }
  const normalMap = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.repeat.set(3, 3);
  normalMap.needsUpdate = true;
  return paint(color, { roughness: 0.12, metalness: 0.1, transparent: opacity < 1, opacity, normalMap, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 0.75 });
}

export function flowTexture() {
  const random = createRandom(97);
  const texture = drawTexture(128, 256, (context) => {
    context.fillStyle = "#8fd0de";
    context.fillRect(0, 0, 128, 256);
    for (let index = 0; index < 130; index += 1) {
      context.fillStyle = `rgba(255, 255, 255, ${0.15 + random() * 0.55})`;
      const x = random() * 128;
      const y = random() * 256;
      const length = 24 + random() * 70;
      context.fillRect(x, y, 1 + random() * 3, length);
      context.fillRect(x, y - 256, 1 + random() * 3, length);
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createWindow(parent, position, rotationY, width, height, glassMaterial, frameMaterial) {
  const frame = group(parent, position, [0, rotationY, 0]);
  add(frame, box(width, height, 0.02), glassMaterial);
  [-1, 1].forEach((sideSign) => {
    add(frame, box(0.035, height + 0.07, 0.06), frameMaterial, [(sideSign * width) / 2, 0, 0.01]);
    add(frame, box(width + 0.07, 0.035, 0.06), frameMaterial, [0, (sideSign * height) / 2, 0.01]);
  });
  add(frame, box(0.022, height, 0.04), frameMaterial, [0, 0, 0.01]);
  add(frame, box(width, 0.022, 0.04), frameMaterial, [0, height * 0.12, 0.01]);
  add(frame, box(width + 0.13, 0.03, 0.12), frameMaterial, [0, -height / 2 - 0.03, 0.04]);
  return frame;
}

export function createHouse({ width = 2.6, depth = 1.9, wall = 1.05, pitch = 0.5, roofColor = "#b9553c", wallColor = "#f5ecdb" } = {}) {
  const house = group();
  const random = createRandom(4021);
  const plaster = paint(wallColor, { roughness: 0.92 });
  const wood = paint("#8b5a38", { roughness: 0.7 });
  const trim = paint("#fdfaf3", { roughness: 0.6 });
  const stone = paint("#98a099", { flatShading: true });
  const windowGlass = paint("#86b8c4", { roughness: 0.08, metalness: 0.3, envMapIntensity: 1.4, emissive: "#ffab3d", emissiveIntensity: 0 });
  const front = depth / 2;
  const base = 0.12;
  const rise = front * Math.tan(pitch);
  const overhang = 0.26;

  add(house, box(width + 0.16, base, depth + 0.16), stone, [0, base / 2, 0]);
  add(house, box(width, wall, depth), plaster, [0, base + wall / 2, 0]);
  add(house, box(width + 0.03, 0.14, depth + 0.03), paint("#c9b89a"), [0, base + 0.07, 0]);

  const gable = new THREE.Shape();
  gable.moveTo(-front, 0);
  gable.lineTo(front, 0);
  gable.lineTo(0, rise);
  const gableGeometry = new THREE.ExtrudeGeometry(gable, { depth: width, bevelEnabled: false });
  gableGeometry.translate(0, 0, -width / 2);
  add(house, gableGeometry, plaster, [0, base + wall, 0], [0, Math.PI / 2, 0]);
  [-1, 1].forEach((sideSign) => {
    const vent = group(house, [sideSign * (width / 2 + 0.012), base + wall + rise * 0.42, 0], [0, (sideSign * Math.PI) / 2, 0]);
    add(vent, cylinder(0.1, 0.1, 0.03, 20), trim, [0, 0, 0], [Math.PI / 2, 0, 0]);
    [-0.04, 0, 0.04].forEach((y) => add(vent, box(0.13, 0.012, 0.03), wood, [0, y, 0.012]));
  });

  const slopeRun = front + overhang;
  const slopeLength = slopeRun / Math.cos(pitch);
  const roofWidth = width + 0.44;
  const ridgeHeight = base + wall + rise + 0.05;
  const tileMaterial = paint("#ffffff", { roughness: 0.68, side: THREE.DoubleSide });
  const tones = [roofColor, "#a94a34", "#c4634a", "#b3503a"];
  let roof;

  [0, Math.PI].forEach((turn) => {
    const half = group(house, [0, 0, 0], [0, turn, 0]);
    const slope = group(half, [0, ridgeHeight - (slopeRun * Math.tan(pitch)) / 2, slopeRun / 2], [pitch, 0, 0]);
    add(slope, box(roofWidth, 0.05, slopeLength), paint("#7d4534"), [0, 0, 0]);
    add(slope, box(roofWidth + 0.04, 0.09, 0.04), trim, [0, 0, slopeLength / 2]);
    [-1, 1].forEach((sideSign) => add(slope, box(0.04, 0.1, slopeLength), trim, [(sideSign * roofWidth) / 2, 0, 0]));

    const columns = Math.round(roofWidth / 0.125);
    const rows = Math.round(slopeLength / 0.17);
    const tile = new THREE.CylinderGeometry(0.056, 0.064, (slopeLength / rows) * 1.18, 6, 1, true, Math.PI / 2, Math.PI);
    tile.rotateX(Math.PI / 2);
    const tiles = [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        tiles.push({
          position: [(column + 0.5) * (roofWidth / columns) - roofWidth / 2, 0.026, (row + 0.5) * (slopeLength / rows) - slopeLength / 2],
          rotation: [0.05, 0, 0],
          color: tones[Math.floor(random() * tones.length)]
        });
      }
    }
    instances(slope, tile, tileMaterial, tiles);
    if (turn === 0) roof = { slope, width: roofWidth, length: slopeLength };
  });
  add(house, cylinder(0.075, 0.075, roofWidth + 0.06, 12), paint("#99422f"), [0, ridgeHeight + 0.02, 0], [0, 0, Math.PI / 2]);

  const door = group(house, [0, base, front]);
  add(door, box(0.42, 0.78, 0.05), trim, [0, 0.39, 0]);
  add(door, box(0.35, 0.73, 0.06), wood, [0, 0.365, 0.008]);
  [0.18, 0.5].forEach((y) => add(door, roundedBox(0.24, y === 0.18 ? 0.22 : 0.3, 0.03, 0.01), paint("#a06b45"), [0, y, 0.036]));
  add(door, new THREE.SphereGeometry(0.018, 10, 8), metal("#e6c36a"), [0.13, 0.36, 0.06]);
  add(door, box(0.66, 0.06, 0.3), stone, [0, -0.09, 0.2]);
  const lamp = paint("#fff1c4", { emissive: "#ffc861", emissiveIntensity: 0 });
  add(door, cylinder(0.03, 0.045, 0.09, 10), lamp, [0.31, 0.62, 0.05]);

  const windowY = base + wall * 0.55;
  [-1, 1].forEach((sideSign) => {
    const windowWidth = Math.min(width * 0.2, 0.62);
    const frame = createWindow(house, [sideSign * width * 0.32, windowY, front + 0.005], 0, windowWidth, 0.44, windowGlass, trim);
    const planter = group(frame, [0, -0.3, 0.09]);
    add(planter, box(windowWidth, 0.07, 0.09), wood);
    for (let index = 0; index < 5; index += 1) {
      add(planter, new THREE.IcosahedronGeometry(0.035, 1), paint(["#e2607a", "#f2b705", "#ffffff"][index % 3]), [(index - 2) * windowWidth * 0.2, 0.065, 0.01]);
    }
    createWindow(house, [sideSign * (width / 2 + 0.005), windowY, 0], (sideSign * Math.PI) / 2, 0.46, 0.42, windowGlass, trim);
  });
  return { group: house, roof, windowGlass, lamp };
}

export function createWaterTank() {
  const tank = group();
  const steel = metal("#8f9c9e", 0.5);
  [-1, 1].forEach((x) => [-1, 1].forEach((z) => add(tank, cylinder(0.018, 0.022, 0.95, 8), steel, [x * 0.17, 0.475, z * 0.17], [z * -0.05, 0, x * 0.05])));
  [0.3, 0.62].forEach((y) => [-1, 1].forEach((sign) => {
    add(tank, box(0.36, 0.016, 0.016), steel, [0, y, sign * 0.17]);
    add(tank, box(0.016, 0.016, 0.36), steel, [sign * 0.17, y, 0]);
  }));
  add(tank, box(0.44, 0.03, 0.44), steel, [0, 0.95, 0]);
  const orange = paint("#e8833a", { roughness: 0.5 });
  add(tank, lathe([[0, 0], [0.19, 0], [0.2, 0.03], [0.2, 0.1], [0.19, 0.115], [0.2, 0.13], [0.2, 0.22], [0.19, 0.235], [0.2, 0.25], [0.2, 0.36], [0.17, 0.42], [0.08, 0.45], [0.08, 0.48], [0, 0.48]], 28), orange, [0, 0.965, 0]);
  return tank;
}

export const crownsOf = (trees) => trees.map((tree) => tree.userData.sway).filter(Boolean);

export function animateSway(items, time, strength = 1) {
  items.forEach((item, index) => {
    const crown = item.userData.sway;
    if (!crown) return;
    crown.rotation.z = Math.sin(time * 1.3 + index * 1.7) * 0.035 * strength;
    crown.rotation.x = Math.cos(time * 1.05 + index) * 0.025 * strength;
  });
}
