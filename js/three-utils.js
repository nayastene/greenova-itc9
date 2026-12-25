import { windTime } from "./models.js";
import { clamp, reducedMotion } from "./ui.js";

export const damp = (from, to, speed, delta) => from + (to - from) * (1 - Math.exp(-speed * delta));

const qualityLevels = [
  { ratio: 2, shadowEvery: 1 },
  { ratio: 1.5, shadowEvery: 2 },
  { ratio: 1.25, shadowEvery: 3 }
];
const isTouch = matchMedia("(pointer: coarse)").matches;
const SLOW_FRAME = 1 / 45;
let quality = isTouch ? 1 : 0;

export const isDark = () => document.documentElement.dataset.theme === "dark";

function createEnvironment(renderer) {
  const room = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 12),
    new THREE.MeshBasicMaterial({ color: 0x9fbcc4, side: THREE.BackSide })
  );
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(20, 24),
    new THREE.MeshBasicMaterial({ color: 0x46604a })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  room.add(dome, floor);

  [[-8, 10, 6, 7], [9, 8, -4, 5], [2, 13, -8, 6]].forEach(([x, y, z, size]) => {
    const lamp = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    lamp.material.color.multiplyScalar(5);
    lamp.position.set(x, y, z);
    lamp.lookAt(0, 0, 0);
    room.add(lamp);
  });

  const generator = new THREE.PMREMGenerator(renderer);
  const texture = generator.fromScene(room, 0.035).texture;
  generator.dispose();
  disposeObject(room);
  return texture;
}

export function disposeObject(object) {
  object.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    [node.material].flat().filter(Boolean).forEach((material) => {
      Object.values(material).forEach((value) => value && value.isTexture && value.dispose());
      material.dispose();
    });
    if (node.isInstancedMesh) node.dispose();
  });
}

export function createStage(container, options) {
  const { label, position, target = [0, 0, 0], fov = 32, aspect = 1.2, shadow = 8, canRotate = true, onFrame } = options;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, qualityLevels[quality].ratio));
  renderer.debug.checkShaderErrors = false;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = isTouch ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
  container.prepend(canvas);

  const scene = new THREE.Scene();
  scene.environment = createEnvironment(renderer);

  const root = new THREE.Group();
  scene.add(root);

  const lookAt = new THREE.Vector3(...target);
  const offset = new THREE.Vector3(...position).sub(lookAt);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);

  const sky = new THREE.HemisphereLight(0xe3f4ff, 0x6f8a5c, 0.55);
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.1);
  sun.position.set(6, 10, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isTouch ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 0.5, far: 50 });
  scene.add(sky, sun, sun.target);

  const stage = { container, canvas, renderer, scene, root, camera, sky, sun, lookAt, offset, time: 0 };
  const pins = [];
  const drag = { active: false, moved: 0, x: 0, y: 0 };
  const view = { yaw: 0, speed: 0, pitch: 0, targetPitch: 0 };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const projected = new THREE.Vector3();
  let zoomOut = 1;
  let frame = 0;
  let previous = 0;
  let isWarm = false;
  let stageQuality = quality;
  let frameCount = 0;
  let slowTime = 0;
  let waiting = null;
  let nightAmount = isDark() ? 1 : 0;
  let intro = 0;
  let focus = 0;
  let focusAnchor = null;
  const focusPoint = new THREE.Vector3();
  const viewCenter = new THREE.Vector3();

  stage.getPointerRay = (event) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return raycaster;
  };

  stage.pick = (event) => {
    const hit = stage.getPointerRay(event).intersectObject(root, true).find((item) => item.object.visible);
    let node = hit ? hit.object : null;
    while (node && !node.userData.onPick) node = node.parent;
    return node;
  };

  stage.addPin = (anchor, content) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stage-pin";
    button.setAttribute("aria-label", content.title);
    button.addEventListener("click", () => {
      openPopup(stage, button, content);
      if (stage.hasPopup) focusAnchor = anchor;
    });
    container.append(button);
    pins.push({ anchor, button });
  };

  stage.clearPins = () => {
    pins.splice(0).forEach(({ button }) => button.remove());
    closePopup(stage);
    focusAnchor = null;
  };

  canvas.addEventListener("pointerdown", (event) => {
    Object.assign(drag, { active: true, moved: 0, x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    container.classList.add("is-dragging");
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!drag.active) {
      if (event.pointerType === "mouse") {
        const node = stage.pick(event);
        container.classList.toggle("is-pointing", Boolean(node));
        if (stage.onHover) stage.onHover(node);
      }
      return;
    }
    const moveX = event.clientX - drag.x;
    const moveY = event.clientY - drag.y;
    drag.moved += Math.abs(moveX) + Math.abs(moveY);
    Object.assign(drag, { x: event.clientX, y: event.clientY });
    if (!canRotate) return;
    turn(moveX * 0.007);
    view.speed = moveX * 0.007;
    view.targetPitch = clamp(view.targetPitch + moveY * 0.003, -0.16, 0.34);
  });

  const endDrag = (event) => {
    if (!drag.active) return;
    drag.active = false;
    container.classList.remove("is-dragging");
    if (event.type !== "pointerup" || drag.moved > 8) return;
    const node = stage.pick(event);
    if (node) node.userData.onPick(node);
    else closePopup(stage);
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => {
    container.classList.remove("is-pointing");
    if (stage.onHover) stage.onHover(null);
  });

  canvas.addEventListener("keydown", (event) => {
    if (!canRotate || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    view.speed = event.key === "ArrowLeft" ? -0.06 : 0.06;
  });

  function turn(amount) {
    const limit = stage.maxYaw || Infinity;
    view.yaw = clamp(view.yaw + amount, -limit, limit);
  }

  stage.setMaxYaw = (limit) => {
    stage.maxYaw = limit;
    view.speed = 0;
    if (limit) view.yaw = 0;
  };

  container.addEventListener("keydown", (event) => {
    const opened = container.querySelector(".stage-pin.is-open");
    if (event.key !== "Escape" || !opened) return;
    closePopup(stage);
    opened.focus();
  });

  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(up, offset).normalize();
  const cameraOffset = new THREE.Vector3();

  function placeCamera(delta = 0) {
    intro = Math.min(intro + delta / 1.8, 1);
    focus = damp(focus, stage.hasPopup ? 1 : 0, 3.2, delta);
    if (focusAnchor) focusAnchor.getWorldPosition(focusPoint);
    const arrive = (1 - intro) ** 3;
    const zoom = zoomOut * (1 + arrive * 0.3) * (1 - focus * 0.42);
    viewCenter.copy(lookAt);
    if (focusAnchor) viewCenter.lerp(focusPoint, focus * 0.82);
    cameraOffset.copy(offset).applyAxisAngle(side, -view.pitch - arrive * 0.14).multiplyScalar(zoom);
    camera.position.copy(viewCenter).add(cameraOffset);
    camera.lookAt(viewCenter);
  }

  function placePins() {
    pins.forEach(({ anchor, button }) => {
      anchor.getWorldPosition(projected).project(camera);
      const x = (projected.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-projected.y * 0.5 + 0.5) * container.clientHeight;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  function applyNight(delta) {
    if (stage.manualLight) return;
    nightAmount = damp(nightAmount, isDark() ? 1 : 0, 4, delta);
    sun.intensity = 1.95 - nightAmount * 1.2;
    sun.color.setRGB(1 - nightAmount * 0.32, 0.9 - nightAmount * 0.1, 0.72 + nightAmount * 0.28);
    sky.intensity = 0.4 - nightAmount * 0.12;
    renderer.toneMappingExposure = 0.8 - nightAmount * 0.2;
  }

  function warmUp() {
    if (!waiting) {
      const materials = new Map();
      scene.traverse((node) => {
        if (!node.material || !node.visible) return;
        node.visible = false;
        materials.set(node.material, [...(materials.get(node.material) || []), node]);
      });
      waiting = [...materials.values()];
    }
    const start = performance.now();
    placeCamera();
    while (waiting.length && performance.now() - start < 14) {
      waiting.shift().forEach((node) => { node.visible = true; });
      renderer.render(scene, camera);
    }
    if (waiting.length) return false;
    waiting = null;
    isWarm = true;
    container.classList.add("is-ready");
    return true;
  }

  stage.prepare = () => {
    isWarm = false;
    renderer.shadowMap.autoUpdate = true;
  };

  stage.breathe = () => {
    stage.isBuilding = true;
    return new Promise((resolve) => setTimeout(resolve, 16));
  };

  stage.finish = () => {
    stage.isBuilding = false;
  };

  function adaptQuality(gap) {
    slowTime = clamp(slowTime + (gap > SLOW_FRAME ? gap : -gap), 0, 2);
    if (slowTime > 1.2 && quality < qualityLevels.length - 1) {
      quality += 1;
      slowTime = 0;
    }
    if (stageQuality !== quality) {
      stageQuality = quality;
      renderer.setPixelRatio(Math.min(devicePixelRatio, qualityLevels[quality].ratio));
    }
    const isTurning = drag.active || Math.abs(view.speed) > 0.002 || intro < 1;
    frameCount += 1;
    renderer.shadowMap.autoUpdate = isTurning || frameCount % qualityLevels[quality].shadowEvery === 0;
  }

  function render(now) {
    frame = requestAnimationFrame(render);
    if (stage.isBuilding || (!isWarm && !warmUp())) {
      previous = now;
      return;
    }
    const gap = (now - previous) / 1000;
    const delta = clamp(gap, 0, 0.05);
    previous = now;
    const motion = reducedMotion.matches ? 0.15 : 1;
    stage.time += delta * motion;

    if (canRotate) {
      if (!drag.active) {
        turn(view.speed);
        view.speed = damp(view.speed, 0, 5, delta);
      }
      view.pitch = damp(view.pitch, view.targetPitch, 8, delta);
      root.rotation.y = view.yaw + Math.sin(stage.time * 0.22) * 0.12 * (1 - focus) - (1 - intro) ** 3 * 0.9;
    }

    adaptQuality(gap);
    applyNight(delta);
    placeCamera(delta);
    windTime.value = stage.time;
    onFrame(delta * motion, stage.time, delta);
    renderer.render(scene, camera);
    placePins();
  }

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    zoomOut = Math.max(1, aspect / camera.aspect);
    camera.updateProjectionMatrix();
    placeCamera();
    if (isWarm) renderer.render(scene, camera);
  }).observe(container);

  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    stage.isRunning = entry.isIntersecting;
    if (!entry.isIntersecting) return;
    previous = performance.now();
    frame = requestAnimationFrame(render);
  }).observe(container);

  return stage;
}

export function closePopup(stage) {
  const { container } = stage;
  const popup = container.querySelector(".stage-popup");
  stage.hasPopup = false;
  if (!popup) return;
  container.querySelectorAll(".stage-pin").forEach((pin) => pin.classList.remove("is-open"));
  popup.remove();
}

function openPopup(stage, button, content) {
  const wasOpen = button.classList.contains("is-open");
  closePopup(stage);
  if (wasOpen) return;
  stage.hasPopup = true;

  button.classList.add("is-open");
  const popup = document.createElement("div");
  popup.className = "stage-popup";
  popup.setAttribute("role", "status");
  popup.innerHTML = `
    <h3>${content.title}</h3>
    <p>${content.text}</p>
    ${content.link ? `<a href="${content.link.href}">${content.link.label}</a>` : ""}
    <button class="popup-close" type="button" aria-label="Tutup penjelasan"></button>
  `;
  popup.querySelector(".popup-close").addEventListener("click", () => {
    closePopup(stage);
    button.focus();
  });
  if (content.link && content.link.onClick) popup.querySelector("a").addEventListener("click", content.link.onClick);
  stage.container.append(popup);
}

export function mountWhenNear(container, build) {
  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    try {
      await build(container);
    } catch (error) {
      console.warn("Scene 3D tidak dapat dimuat:", error);
      const message = container.querySelector(".stage-message");
      if (message) message.textContent = "Model 3D tidak bisa ditampilkan di perangkat ini. Materi lain tetap bisa dipakai.";
    }
  }, { rootMargin: "500px 0px" });
  observer.observe(container);
}
