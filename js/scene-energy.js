import { createStage, damp } from "./three-utils.js";
import { createCloud, group, linear } from "./models.js";
import { buildSolar } from "./energy/surya.js";
import { buildWind } from "./energy/angin.js";
import { buildHydro } from "./energy/hidro.js";
import { buildBiomass } from "./energy/biomassa.js";
import { buildGeothermal } from "./energy/geotermal.js";

const builders = {
  surya: { build: buildSolar, lift: -1.35, scale: 1.12 },
  angin: { build: buildWind, lift: -2.35, scale: 1.12 },
  hidro: { build: buildHydro, lift: -1.62, scale: 1.12, maxYaw: 0.95 },
  biomassa: { build: buildBiomass, lift: -1.2, scale: 1.08 },
  geotermal: { build: buildGeothermal, lift: 0.35, scale: 1.12, maxYaw: 1.2 }
};

export async function createEnergyScene(container, getState) {
  const models = {};
  let current = null;
  let nextId = null;
  let size = 0;
  let level = 0;
  let power = 0;

  const stage = createStage(container, {
    label: "Model 3D sumber energi. Geser untuk memutar.",
    position: [0, 4.2, 15.5],
    target: [0, 0, 0],
    fov: 32,
    aspect: 1.22,
    shadow: 6,
    onFrame: update
  });

  await stage.breathe();
  const glow = new THREE.PointLight(0xffffff, 0, 3.4, 2);
  stage.root.add(glow);

  const clouds = [[-4.6, 3.1, -4, 0.85], [4.4, 3.6, -5, 1]].map(([x, y, z, scale]) => {
    const cloud = createCloud(scale);
    cloud.position.set(x, y, z);
    stage.scene.add(cloud);
    return { cloud, x };
  });

  function getModel(id) {
    if (models[id]) return models[id];
    const { build, lift, scale } = builders[id];
    const holder = group(stage.root, [0, lift, 0]);
    const model = build(holder);
    model.pins.forEach((pin) => { pin.anchor = group(holder, pin.at); });
    models[id] = { ...model, holder, lift, scale };
    stage.prepare();
    return models[id];
  }

  function swapModel() {
    if (current) current.holder.visible = false;
    current = getModel(nextId);
    stage.setMaxYaw(builders[nextId].maxYaw);
    nextId = null;
    size = 0;
    level = 0;
    power = 0;
    current.holder.visible = true;
    current.holder.scale.setScalar(0.001);
    if (current.glow) {
      const [x, y, z] = current.glow.at;
      glow.position.set(x, y + current.lift, z);
      glow.color.copy(linear(current.glow.color));
    }
    current.pins.forEach(({ anchor, title, text }) => stage.addPin(anchor, { title, text }));
  }

  function show(id) {
    nextId = id;
    stage.clearPins();
    if (!current) swapModel();
  }

  function update(delta, time, realDelta) {
    if (nextId) {
      size = Math.max(size - realDelta * 6, 0);
      if (size === 0) swapModel();
    } else {
      size = Math.min(size + realDelta * 1.2, 1);
    }
    const eased = nextId ? size : 1 - (1 - size) ** 4;
    current.holder.scale.setScalar(Math.max(eased * current.scale, 0.001));
    current.holder.rotation.y = nextId ? 0 : (1 - eased) * -1.1;

    const state = getState();
    level = damp(level, state.level, 4, realDelta);
    power = Math.abs(power - state.power) < 0.004 ? state.power : damp(power, state.power, 4, realDelta);
    current.update({ delta, time, level, power });
    glow.intensity = current.glow ? current.glow.strength(level, time) : 0;
    clouds.forEach(({ cloud, x }, index) => { cloud.position.x = x + Math.sin(time * 0.1 + index * 2) * 0.7; });
  }

  stage.finish();
  return { show };
}
