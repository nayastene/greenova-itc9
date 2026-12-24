export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export const formatNumber = (value, digits = 0) =>
  value.toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatRupiah = (value) => `Rp${formatNumber(Math.round(value))}`;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const wibHour = () => (Date.now() / 3600000 + 7) % 24;

export const isNightInWib = () => wibHour() < 5.75 || wibHour() >= 18;

export function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

export function setRangeFill(slider) {
  const ratio = (slider.value - slider.min) / (slider.max - slider.min);
  slider.style.setProperty("--fill", `${ratio * 100}%`);
}

export function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function animateNumber(element, target, format) {
  const from = Number(element.dataset.value || 0);
  const start = performance.now();
  const duration = reducedMotion.matches ? 1 : 520;
  element.dataset.value = target;
  cancelAnimationFrame(Number(element.dataset.frame));

  const step = (now) => {
    const ratio = clamp((now - start) / duration, 0, 1);
    element.textContent = format(from + (target - from) * (1 - (1 - ratio) ** 3));
    if (ratio < 1) element.dataset.frame = requestAnimationFrame(step);
  };
  element.dataset.frame = requestAnimationFrame(step);
}

let toastTimer = 0;

export function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}
