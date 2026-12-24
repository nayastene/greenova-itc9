import { createHeroScene, islandPower } from "./scene-hero.js";
import { isDark, mountWhenNear } from "./three-utils.js";
import { formatNumber, setRangeFill } from "./ui.js";

const DAY_HOUR = 9.5;
const NIGHT_HOUR = 20;

export function initHero() {
  const slider = document.querySelector("#hero-hour");
  const clock = document.querySelector("#hero-clock");
  const power = document.querySelector("#hero-power");

  const showHour = () => {
    const hour = Number(slider.value);
    const { solar, wind } = islandPower(hour);
    clock.textContent = `${String(Math.floor(hour)).padStart(2, "0")}.${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;
    power.innerHTML = `Panel surya <strong>${formatNumber(solar, 1)} kW</strong>, turbin angin <strong>${formatNumber(wind, 1)} kW</strong>`;
    setRangeFill(slider);
  };

  const followTheme = () => {
    slider.value = isDark() ? NIGHT_HOUR : DAY_HOUR;
    showHour();
  };

  slider.addEventListener("input", showHour);
  document.addEventListener("themechange", followTheme);
  followTheme();
  mountWhenNear(document.querySelector("#hero-stage"), (container) => createHeroScene(container, () => Number(slider.value)));
}
