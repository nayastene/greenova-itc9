import { ENERGIES } from "../data/energy.js";
import { createEnergyScene } from "./scene-energy.js";
import { mountWhenNear } from "./three-utils.js";
import { formatNumber, setRangeFill } from "./ui.js";

const find = (selector) => document.querySelector(selector);
const state = { level: 0, power: 0 };
let active = ENERGIES[0];
let scene = null;

const list = (items) => items.map((item) => `<li>${item}</li>`).join("");

function renderDetail() {
  const detail = find("#energy-detail");
  detail.innerHTML = `
    <div class="steps-block">
      <h4>Alur kerja</h4>
      <ol class="steps">
        ${active.alurKerja.map(({ judul, teks }) => `<li><strong>${judul}</strong><span>${teks}</span></li>`).join("")}
      </ol>
    </div>
    <div class="facts">
      <div><h4>Kelebihan</h4><ul class="list-plus">${list(active.kelebihan)}</ul></div>
      <div><h4>Tantangan</h4><ul class="list-minus">${list(active.tantangan)}</ul></div>
      <div><h4>Di Indonesia</h4><p>${active.contohIndonesia}</p></div>
    </div>
    <p class="fun-fact"><strong>Fakta menarik.</strong> ${active.faktaMenarik}</p>
  `;
  detail.classList.remove("is-changing");
  void detail.offsetWidth;
  detail.classList.add("is-changing");
}

function renderControl() {
  const slider = find("#energy-level");
  const { kontrol } = active;
  const value = Number(slider.value);
  state.level = (value - kontrol.min) / (kontrol.max - kontrol.min);
  state.power = kontrol.hitung(value);
  const percent = Math.round(state.power * 100);
  find("#energy-value").textContent = `${formatNumber(value, kontrol.langkah < 1 ? 1 : 0)} ${kontrol.satuan}`;
  find("#energy-power").textContent = `${percent}%`;
  find("#energy-meter").style.transform = `scaleX(${state.power})`;
  find("#energy-note").textContent = kontrol.catatan(value);
  setRangeFill(slider);
}

function selectEnergy(id) {
  active = ENERGIES.find((item) => item.id === id);
  const { kontrol } = active;
  document.querySelectorAll("#energy-tabs .pill").forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.id === id)));
  document.querySelectorAll("#energy-table tr").forEach((row) => row.classList.toggle("is-active", row.dataset.id === id));

  find("#energy-name").textContent = `Energi ${active.nama}`;
  find("#energy-tagline").textContent = active.tagline;
  find("#energy-level-label").textContent = kontrol.label;
  const slider = find("#energy-level");
  Object.assign(slider, { min: kontrol.min, max: kontrol.max, step: kontrol.langkah });
  slider.value = kontrol.awal;

  renderControl();
  renderDetail();
  if (scene) scene.show(id);
}

export function initEnergy() {
  const tabs = find("#energy-tabs");
  tabs.innerHTML = ENERGIES.map(({ id, nama }) => `<button class="pill" type="button" data-id="${id}">${nama}</button>`).join("");
  find("#energy-table").innerHTML = ENERGIES.map((item) => `
    <tr data-id="${item.id}">
      <th scope="row">${item.nama}</th><td>${item.ketersediaan}</td><td>${item.skala}</td><td>${item.biayaAwal}</td><td>${item.tantanganUtama}</td>
    </tr>
  `).join("");

  tabs.addEventListener("click", (event) => {
    const tab = event.target.closest(".pill");
    if (tab) selectEnergy(tab.dataset.id);
  });
  find("#energy-level").addEventListener("input", renderControl);
  document.addEventListener("pilihenergi", (event) => selectEnergy(event.detail.id));

  selectEnergy(active.id);
  mountWhenNear(find("#energy-stage"), async (container) => {
    scene = await createEnergyScene(container, () => state);
    scene.show(active.id);
  });
}
