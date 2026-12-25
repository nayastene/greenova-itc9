import { WASTE_BADGES, WASTE_CATEGORIES, WASTE_GAME_ITEMS } from "../data/waste.js";
import { createWasteScene } from "./scene-waste.js";
import { mountWhenNear } from "./three-utils.js";
import { shuffle } from "./ui.js";

const POINTS = 10;
const find = (selector) => document.querySelector(selector);
const categoryName = (id) => WASTE_CATEGORIES.find((item) => item.id === id).nama;
let game = null;
let scene = null;

function setButtons(disabled) {
  document.querySelectorAll("#game-choices button").forEach((button) => { button.disabled = disabled; });
}

function showRound() {
  const item = game.items[game.round];
  game.answered = false;
  find("#game-progress").textContent = `Soal ${game.round + 1} dari ${game.items.length}`;
  find("#game-bar").style.transform = `scaleX(${game.round / game.items.length})`;
  find("#game-score").textContent = game.score;
  find("#game-item").textContent = item.nama;
  find("#game-feedback").hidden = true;
  find("#game-hint").hidden = false;
  document.querySelectorAll("#game-choices button").forEach((button) => button.classList.remove("is-correct", "is-wrong"));
  setButtons(false);
  if (scene) scene.setItem(item);
}

function answer(choice) {
  if (!game || game.answered) return;
  const item = game.items[game.round];
  const correct = choice === item.kategori;
  game.answered = true;
  if (correct) game.score += POINTS;
  else game.missed.push(item);

  setButtons(true);
  find(`#game-choices [data-kind="${item.kategori}"]`).classList.add("is-correct");
  if (!correct) find(`#game-choices [data-kind="${choice}"]`).classList.add("is-wrong");
  find("#game-score").textContent = game.score;
  find("#game-bar").style.transform = `scaleX(${(game.round + 1) / game.items.length})`;

  const feedback = find("#game-feedback");
  feedback.dataset.result = correct ? "benar" : "salah";
  find("#game-feedback-title").textContent = correct ? `Benar, ${item.nama.toLowerCase()} masuk ${categoryName(item.kategori)}` : `Belum tepat, seharusnya masuk ${categoryName(item.kategori)}`;
  find("#game-feedback-text").textContent = item.penjelasan;
  find("#game-next").textContent = game.round + 1 === game.items.length ? "Lihat hasil" : "Soal berikutnya";
  feedback.hidden = false;
  find("#game-hint").hidden = true;
  if (scene) scene.throwInto(choice, item.kategori);
}

function showResult() {
  const total = game.items.length * POINTS;
  const accuracy = Math.round((game.score / total) * 100);
  const level = WASTE_BADGES.reduce((best, badge, index) => (accuracy >= badge.minimal ? index : best), 0);
  const badge = WASTE_BADGES[level];
  const dialog = find("#game-result");
  dialog.dataset.level = level + 1;
  find("#result-badge").textContent = badge.nama;
  find("#result-message").textContent = badge.pesan;
  find("#result-score").textContent = `${game.score} dari ${total}`;
  find("#result-accuracy").textContent = `${accuracy}%`;
  find("#result-review").innerHTML = game.missed.length
    ? `<h3>Perlu diingat lagi</h3><ul>${game.missed.map((item) => `<li><strong>${item.nama}</strong> masuk ${categoryName(item.kategori)}</li>`).join("")}</ul>`
    : "";
  dialog.showModal();
}

function nextRound() {
  if (!game.answered) return;
  if (game.round + 1 === game.items.length) {
    showResult();
    return;
  }
  game.round += 1;
  showRound();
}

function startGame() {
  game = { items: shuffle(WASTE_GAME_ITEMS), round: 0, score: 0, missed: [], answered: false };
  showRound();
}

export function initGame() {
  find("#game-choices").innerHTML = WASTE_CATEGORIES.map(({ id, nama }) => `
    <button class="choice" type="button" data-kind="${id}"><span class="dot" aria-hidden="true"></span>${nama}</button>
  `).join("");

  find("#game-choices").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) answer(button.dataset.kind);
  });
  find("#game-next").addEventListener("click", nextRound);
  find("#game-again").addEventListener("click", () => {
    find("#game-result").close();
    startGame();
  });
  find("#game-close").addEventListener("click", () => find("#game-result").close());

  startGame();
  mountWhenNear(find("#game-stage"), async (container) => {
    await document.fonts.load("800 200px 'Bricolage Grotesque'", "Organik").catch(() => {});
    scene = await createWasteScene(container, WASTE_CATEGORIES, answer);
    if (!game.answered) scene.setItem(game.items[game.round]);
  });
}
