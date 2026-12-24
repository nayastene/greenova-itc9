import { CLEAN_GUIDES, WASTE_CATEGORIES } from "../data/waste.js";

const icons = {
  organik: '<path d="M12 21c0-8 3-13 9-16-1 9-4 13-9 13M12 21c0-5-2-8-8-10 0 6 3 9 8 9"/>',
  "daur-ulang": '<path d="m8 5 2-2.6a2.4 2.4 0 0 1 4 .2L16.5 7M18.5 3.5 16.7 7.2l-4-.7M19.5 11l2 3.5a2.4 2.4 0 0 1-2 3.5H15M17 14.8 14.5 18l2.5 3.2M9 18H4.5a2.4 2.4 0 0 1-2-3.5L5 10M2 11.2l3.3-1.6L7 13.2"/>',
  residu: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7.2 21h9.6L18 6.5M10 10.5v6.5M14 10.5v6.5"/>',
  b3: '<path d="M12 3 2.5 20h19L12 3ZM12 9.5v5M12 17.2v.1"/>'
};

function renderCategories() {
  document.querySelector("#waste-categories").innerHTML = WASTE_CATEGORIES.map((item) => `
    <article class="waste-card reveal" data-kind="${item.id}">
      <header>
        <svg viewBox="0 0 24 24" aria-hidden="true">${icons[item.id]}</svg>
        <h3>${item.nama}</h3>
      </header>
      <div class="waste-body">
        <p>${item.deskripsi}</p>
        <ul class="tags" aria-label="Contoh sampah">${item.contoh.map((name) => `<li>${name}</li>`).join("")}</ul>
        <dl>
          <dt>Cara membuang</dt><dd>${item.caraBuang}</dd>
          <dt>Setelah itu</dt><dd>${item.daurUlang}</dd>
        </dl>
      </div>
    </article>
  `).join("");
}

function renderGuides() {
  document.querySelector("#clean-guides").innerHTML = CLEAN_GUIDES.map(({ judul, isi, langkah }, index) => `
    <details ${index === 0 ? "open" : ""}>
      <summary>${judul}</summary>
      <div class="guide-body">
        <p>${isi}</p>
        <ol class="numbered">${langkah.map((step) => `<li>${step}</li>`).join("")}</ol>
      </div>
    </details>
  `).join("");
}

export function initWaste() {
  renderCategories();
  renderGuides();
}
