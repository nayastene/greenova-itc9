import { QUIZ_QUESTIONS } from "../data/knowledge.js";

const LETTERS = ["A", "B", "C", "D"];
const MESSAGES = [
  { minimal: 0, text: "Tidak apa-apa. Baca lagi beberapa artikel di atas, lalu coba sekali lagi." },
  { minimal: 50, text: "Lumayan. Kamu sudah paham dasarnya, tinggal menguatkan beberapa bagian." },
  { minimal: 80, text: "Hebat. Pemahamanmu soal energi dan sampah sudah kuat." },
  { minimal: 100, text: "Sempurna. Semua soal terjawab benar." }
];

const quiz = { index: 0, score: 0, answered: false };
const panel = () => document.querySelector("#quiz-panel");

function animatePanel() {
  panel().classList.remove("is-changing");
  void panel().offsetWidth;
  panel().classList.add("is-changing");
}

function setProgress(done) {
  document.querySelector("#quiz-bar").style.transform = `scaleX(${done / QUIZ_QUESTIONS.length})`;
}

function renderQuestion() {
  const { soal, opsi } = QUIZ_QUESTIONS[quiz.index];
  quiz.answered = false;
  document.querySelector("#quiz-progress").textContent = `Soal ${quiz.index + 1} dari ${QUIZ_QUESTIONS.length}`;
  document.querySelector("#quiz-score").textContent = `${quiz.score} benar`;
  setProgress(quiz.index);
  panel().innerHTML = `
    <h3 id="quiz-question" tabindex="-1">${soal}</h3>
    <div class="quiz-options" role="group" aria-labelledby="quiz-question">
      ${opsi.map((text, index) => `<button class="quiz-option" type="button" data-index="${index}"><span aria-hidden="true">${LETTERS[index]}</span>${text}</button>`).join("")}
    </div>
    <div class="quiz-answer" aria-live="polite"></div>
  `;
  animatePanel();
}

function answerQuestion(choice) {
  if (quiz.answered) return;
  quiz.answered = true;
  const { opsi, jawabanBenar, pembahasan } = QUIZ_QUESTIONS[quiz.index];
  const correct = choice === jawabanBenar;
  if (correct) quiz.score += 1;

  panel().querySelectorAll(".quiz-option").forEach((button, index) => {
    button.disabled = true;
    if (index === jawabanBenar) button.classList.add("is-correct");
    else if (index === choice) button.classList.add("is-wrong");
  });
  document.querySelector("#quiz-score").textContent = `${quiz.score} benar`;
  setProgress(quiz.index + 1);

  const isLast = quiz.index + 1 === QUIZ_QUESTIONS.length;
  panel().querySelector(".quiz-answer").innerHTML = `
    <div class="feedback" data-result="${correct ? "benar" : "salah"}">
      <div>
        <h3>${correct ? "Benar" : `Belum tepat, jawabannya ${opsi[jawabanBenar]}`}</h3>
        <p>${pembahasan}</p>
      </div>
      <button class="button" type="button" data-action="next">${isLast ? "Lihat skor" : "Soal Berikutnya"}</button>
    </div>
  `;
  panel().querySelector("[data-action]").focus({ preventScroll: true });
}

function renderResult() {
  const percent = Math.round((quiz.score / QUIZ_QUESTIONS.length) * 100);
  const message = MESSAGES.filter(({ minimal }) => percent >= minimal).pop();
  document.querySelector("#quiz-progress").textContent = "Kuis selesai";
  panel().innerHTML = `
    <div class="quiz-result">
      <p class="quiz-total"><strong>${quiz.score}/${QUIZ_QUESTIONS.length}</strong> ${percent}%</p>
      <p class="lead">${message.text}</p>
      <button class="button" type="button" data-action="restart">Ulangi Kuis</button>
    </div>
  `;
  animatePanel();
}

function startQuiz() {
  Object.assign(quiz, { index: 0, score: 0, answered: false });
  renderQuestion();
}

export function initQuiz() {
  panel().addEventListener("click", (event) => {
    const option = event.target.closest(".quiz-option");
    const action = event.target.closest("[data-action]");
    if (option) answerQuestion(Number(option.dataset.index));
    if (!action) return;
    if (action.dataset.action === "restart") {
      startQuiz();
    } else if (quiz.index + 1 === QUIZ_QUESTIONS.length) {
      renderResult();
    } else {
      quiz.index += 1;
      renderQuestion();
      document.querySelector("#quiz-question").focus({ preventScroll: true });
    }
  });
  startQuiz();
}
