import { createHeroScene, islandPower } from "./scene-hero.js";
import { mountWhenNear } from "./three-utils.js";
import { formatNumber, setRangeFill, wibHour } from "./ui.js";

const periods = [[4, "Dini hari"], [10, "Pagi"], [15, "Siang"], [18.25, "Sore"], [24, "Malam"]];

function formatClock(hour) {
  const minutes = Math.floor(hour * 60 + 0.001);
  return [Math.floor(minutes / 60), minutes % 60].map((part) => String(part).padStart(2, "0")).join(".");
}

export function initHero() {
  const slider = document.querySelector("#hero-hour");
  const clock = document.querySelector("#hero-clock");
  const power = document.querySelector("#hero-power");
  const liveButton = document.querySelector("#hero-live");
  let live = true;

  const getHour = () => (live ? wibHour() : Number(slider.value));

  const showHour = () => {
    const hour = getHour();
    const { solar, wind } = islandPower(hour);
    if (live) slider.value = hour;
    clock.textContent = `${periods.find(([end]) => hour < end)[1]}, ${formatClock(hour)}${live ? " WIB" : ""}`;
    power.innerHTML = `Panel surya <strong>${formatNumber(solar, 1)} kW</strong>, turbin angin <strong>${formatNumber(wind, 1)} kW</strong>`;
    liveButton.setAttribute("aria-pressed", String(live));
    setRangeFill(slider);
  };

  const setLive = (value) => {
    live = value;
    showHour();
  };

  slider.addEventListener("input", () => setLive(false));
  liveButton.addEventListener("click", () => setLive(true));
  setInterval(() => { if (live) showHour(); }, 5000);
  showHour();
  mountWhenNear(document.querySelector("#hero-stage"), (container) => createHeroScene(container, getHour));
}
