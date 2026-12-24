import { ARTICLES } from "../data/knowledge.js";

const find = (selector) => document.querySelector(selector);
const CATEGORIES = ["Semua", ...new Set(ARTICLES.map(({ kategori }) => kategori))];
const filter = { text: "", category: "Semua" };
let results = ARTICLES;
let opened = null;

const normalize = (text) => text.toLowerCase().trim();
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordsOf = (text) => normalize(text).split(/\s+/).filter(Boolean);

function matches(article) {
  if (filter.category !== "Semua" && article.kategori !== filter.category) return false;
  const content = normalize([article.judul, article.ringkasan, article.kategori, ...article.isi, ...article.tags].join(" "));
  return wordsOf(filter.text).every((word) => content.includes(word));
}

function highlight(text) {
  const words = wordsOf(filter.text).map(escapeRegex);
  return words.length ? text.replace(new RegExp(`(${words.join("|")})`, "gi"), "<mark>$1</mark>") : text;
}

function renderList() {
  results = ARTICLES.filter(matches);
  find("#article-count").textContent = results.length === ARTICLES.length ? `${results.length} artikel` : `${results.length} dari ${ARTICLES.length} artikel`;
  find("#article-empty").hidden = results.length > 0;
  find("#article-list").innerHTML = results.map(({ id, judul, kategori, ringkasan, waktuBaca }) => `
    <li>
      <button class="article-row" type="button" data-id="${id}" aria-haspopup="dialog">
        <span class="article-meta">${kategori}, ${waktuBaca} menit baca</span>
        <strong>${highlight(judul)}</strong>
        <span>${highlight(ringkasan)}</span>
      </button>
    </li>
  `).join("");
  document.querySelectorAll("#article-filter .pill").forEach((pill) => pill.setAttribute("aria-pressed", String(pill.dataset.category === filter.category)));
}

function setSearch(text) {
  filter.text = text;
  find("#article-search").value = text;
  renderList();
}

function resetSearch() {
  filter.category = "Semua";
  setSearch("");
  find("#article-search").focus();
}

function nextArticle() {
  const list = results.length > 1 ? results : ARTICLES;
  return list[(list.indexOf(opened) + 1) % list.length];
}

function openArticle(id) {
  const dialog = find("#reader");
  opened = ARTICLES.find((article) => article.id === id);
  find("#reader-meta").textContent = `${opened.kategori}, ${opened.waktuBaca} menit baca`;
  find("#reader-title").textContent = opened.judul;
  find("#reader-body").innerHTML = opened.isi.map((paragraph) => `<p>${highlight(paragraph)}</p>`).join("") + (opened.sumber ? `<p class="note">Sumber data: ${opened.sumber}</p>` : "");
  find("#reader-tags").innerHTML = opened.tags.map((tag) => `<li><button type="button" data-tag="${tag}">${tag}</button></li>`).join("");
  find("#reader-next").textContent = `Berikutnya: ${nextArticle().judul}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const content = find("#reader-content");
  content.classList.remove("is-changing");
  void content.offsetWidth;
  content.classList.add("is-changing");
}

export function initKnowledge() {
  const dialog = find("#reader");
  find("#article-filter").innerHTML = CATEGORIES.map((name) => `<button class="pill" type="button" data-category="${name}">${name}</button>`).join("");

  find("#article-search").addEventListener("input", (event) => setSearch(event.target.value));
  find("#article-filter").addEventListener("click", (event) => {
    const pill = event.target.closest(".pill");
    if (!pill) return;
    filter.category = pill.dataset.category;
    renderList();
  });
  find("#article-list").addEventListener("click", (event) => {
    const row = event.target.closest(".article-row");
    if (row) openArticle(row.dataset.id);
  });
  find("#article-reset").addEventListener("click", resetSearch);
  find("#reader-next").addEventListener("click", () => openArticle(nextArticle().id));
  find("#reader-close").addEventListener("click", () => dialog.close());
  find("#reader-tags").addEventListener("click", (event) => {
    const { tag } = event.target.dataset;
    if (!tag) return;
    dialog.close();
    filter.category = "Semua";
    setSearch(tag);
  });
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close());
  renderList();
}
