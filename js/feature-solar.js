import { createSolarScene } from "./scene-solar.js";
import { mountWhenNear } from "./three-utils.js";
import { animateNumber, clamp, formatNumber, formatRupiah } from "./ui.js";

const PANEL_WATT = 550;
const PANEL_AREA = 2.6;
const EFFICIENCY = 0.8;
const DAYS = 30;
const LIMITS = {
  need: { min: 10, max: 5000, label: "kWh" },
  roof: { min: 3, max: 500, label: "m²" },
  price: { min: 100, max: 10000, label: "rupiah" }
};

const find = (selector) => document.querySelector(selector);
const state = { installed: 0, maximum: 1, coverage: 0, sunLevel: 0.5 };

export function calculateSolar({ need, roof, hours, price }) {
  const perPanel = (PANEL_WATT / 1000) * hours * DAYS * EFFICIENCY;
  const required = Math.ceil(need / perPanel);
  const maximum = Math.floor(roof / PANEL_AREA);
  const installed = Math.min(required, maximum);
  const production = installed * perPanel;
  const savings = Math.min(production, need) * price;
  return { required, maximum, installed, production, savings, coverage: production / need };
}

function readInput(name) {
  const input = find(`#solar-${name}`);
  const hint = find(`#solar-${name}-hint`);
  const { min, max, label } = LIMITS[name];
  const raw = Number(input.value);
  const valid = input.value !== "" && raw >= min && raw <= max;
  hint.classList.toggle("is-error", !valid);
  input.setAttribute("aria-invalid", String(!valid));
  hint.textContent = valid ? hint.dataset.text : `Isi antara ${formatNumber(min)} dan ${formatNumber(max)} ${label}. Hitungan memakai batas terdekat.`;
  return clamp(raw || min, min, max);
}

function updateSolar() {
  const need = readInput("need");
  const roof = readInput("roof");
  const price = readInput("price");
  const hours = Number(find("#solar-hours").value);
  const result = calculateSolar({ need, roof, hours, price });
  const percent = Math.round(result.coverage * 100);
  const largest = Math.max(need, result.production);

  Object.assign(state, { installed: result.installed, maximum: result.maximum, coverage: result.coverage, sunLevel: (hours - 3.5) / 2 });

  animateNumber(find("#solar-production"), result.production, (value) => formatNumber(Math.round(value)));
  animateNumber(find("#solar-coverage"), percent, (value) => `${formatNumber(Math.round(value))}%`);
  animateNumber(find("#solar-month"), result.savings, formatRupiah);
  animateNumber(find("#solar-year"), result.savings * 12, formatRupiah);
  find("#solar-panels").textContent = `${formatNumber(result.installed)} terpasang, ${formatNumber(result.required)} dibutuhkan, atap muat ${formatNumber(result.maximum)}`;

  find("#bar-need").style.transform = `scaleX(${need / largest})`;
  find("#bar-solar").style.transform = `scaleX(${result.production / largest})`;
  find("#bar-need-value").textContent = `${formatNumber(need)} kWh`;
  find("#bar-solar-value").textContent = `${formatNumber(Math.round(result.production))} kWh`;

  find("#solar-summary").textContent = result.installed < result.required
    ? `Atapnya baru cukup untuk ${percent}% kebutuhan. Coba tambah luas atap atau kurangi pemakaian listrik.`
    : "Atapnya cukup. Seluruh kebutuhan listrik bulanan bisa dipenuhi dari matahari.";
}

export function setElectricityNeed(value) {
  find("#solar-need").value = clamp(Math.round(value), LIMITS.need.min, LIMITS.need.max);
  updateSolar();
}

export function initSolar() {
  document.querySelectorAll("#solar-form input, #solar-form select").forEach((field) => field.addEventListener("input", updateSolar));
  find("#solar-form").addEventListener("submit", (event) => event.preventDefault());
  updateSolar();
  mountWhenNear(find("#solar-stage"), (container) => createSolarScene(container, () => state));
}
