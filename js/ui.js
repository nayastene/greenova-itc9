export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export const formatNumber = (value, digits = 0) =>
  value.toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatRupiah = (value) => `Rp${formatNumber(Math.round(value))}`;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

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
