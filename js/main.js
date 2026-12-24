import { initReveal, reducedMotion } from "./ui.js";
import { initHero } from "./feature-hero.js";
import { initEnergy } from "./feature-energy.js";
import { initWaste } from "./feature-waste.js";
import { initGame } from "./feature-game.js";
import { initSolar } from "./feature-solar.js";
import { initCalculator } from "./feature-calc.js";
import { initKnowledge } from "./feature-knowledge.js";
import { initQuiz } from "./feature-quiz.js";

const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const navbar = document.querySelector(".navbar");
const menu = document.querySelector(".nav-links");
const menuButton = document.querySelector(".menu-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-label", theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap");
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
}

function toggleTheme() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("greenova-theme", next);

  if (!document.startViewTransition || reducedMotion.matches) {
    applyTheme(next);
    return;
  }

  const box = themeButton.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  document.startViewTransition(() => applyTheme(next)).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
}

function initTheme() {
  const saved = localStorage.getItem("greenova-theme");
  applyTheme(saved || (systemDark.matches ? "dark" : "light"));
  themeButton.addEventListener("click", toggleTheme);
  systemDark.addEventListener("change", (event) => {
    if (!localStorage.getItem("greenova-theme")) applyTheme(event.matches ? "dark" : "light");
  });
}

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
}

function initNavigation() {
  const marker = document.querySelector(".nav-marker");
  const links = [...menu.querySelectorAll("a")];

  const activate = (id) => {
    links.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.setAttribute("aria-current", String(active));
      if (!active) return;
      marker.style.transform = `translateX(${link.offsetLeft + 16}px) scaleX(${(link.offsetWidth - 32) / 100})`;
    });
    marker.style.opacity = links.some((link) => link.hash === `#${id}`) ? 1 : 0;
  };

  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => activate(entry.target.id));
  }, { rootMargin: "-40% 0px -55% 0px" });

  document.querySelectorAll("#beranda, [data-nav]").forEach((section) => observer.observe(section));

  menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (event) => event.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (event) => event.key === "Escape" && setMenu(false));

  const markScrolled = () => navbar.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", markScrolled, { passive: true });
  markScrolled();
}

initTheme();
initNavigation();
initHero();
initEnergy();
initWaste();
initGame();
initSolar();
initCalculator();
initKnowledge();
initQuiz();
initReveal();
