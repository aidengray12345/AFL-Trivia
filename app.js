let questions = [];
let currentQuiz = [];
let currentQuestion = 0;
let score = 0;

const clubSelect = document.getElementById("clubSelect");
const startBtn = document.getElementById("startBtn");
const quiz = document.getElementById("quiz");
const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const progressEl = document.getElementById("progress");
const scoreEl = document.getElementById("score");
const nextBtn = document.getElementById("nextBtn");

fetch("questions.txt")
  .then(res => res.text())
  .then(text => {
    questions = parseQuestions(text);

    const clubs = [...new Set(questions.map(q => q.club))];

    clubs.sort().forEach(club => {
      const option = document.createElement("option");
      option.value = club;
      option.textContent = club;
      clubSelect.appendChild(option);
    });
  });

function parseQuestions(text) {
  const lines = text.split("\n");
  const data = [];
  let currentClub = "";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.includes("(") && line.includes("–")) {
      currentClub = line.split("(")[0].trim();
    }

    if (/^\d+\./.test(line)) {
  data.push({
    club: currentClub,
    question: line.replace(/^\d+\.\s*/, "").trim(),
    options: [
      lines[i + 1].replace(/^A\.\s*/, "").trim(),
      lines[i + 2].replace(/^B\.\s*/, "").trim(),
      lines[i + 3].replace(/^C\.\s*/, "").trim(),
      lines[i + 4].replace(/^D\.\s*/, "").trim()
    ],
    answer: lines[i + 5]
      .replace(/^Answer:\s*/, "")
      .replace(/^[A-D]\.\s*/, "")
      .trim()
  });
    }
  }

  return data;
}

startBtn.addEventListener("click", () => {
  const selected = clubSelect.value;

  currentQuiz = selected === "all"
    ? [...questions]
    : questions.filter(q => q.club === selected);

  currentQuiz.sort(() => Math.random() - 0.5);

  currentQuestion = 0;
  score = 0;

  quiz.classList.remove("hidden");

  showQuestion();
});

function showQuestion() {
  nextBtn.classList.add("hidden");
  answersEl.innerHTML = "";

  const q = currentQuiz[currentQuestion];

  progressEl.textContent =
    `Question ${currentQuestion + 1} of ${currentQuiz.length}`;

  scoreEl.textContent = `Score: ${score}`;

  questionEl.textContent = q.question;

  q.options.forEach(option => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = option;

    btn.onclick = () => checkAnswer(btn, option, q.answer);

    answersEl.appendChild(btn);
  });
}

function checkAnswer(button, selected, answer) {
  document.querySelectorAll(".answer-btn").forEach(btn => {
    btn.disabled = true;

    if (btn.textContent === answer) {
      btn.classList.add("correct");
    }
  });

  if (selected === answer) {
    score++;
  } else {
    button.classList.add("incorrect");
  }

  scoreEl.textContent = `Score: ${score}`;

  nextBtn.classList.remove("hidden");
}

nextBtn.addEventListener("click", () => {
  currentQuestion++;

  if (currentQuestion >= currentQuiz.length) {
    questionEl.textContent =
      `Quiz complete! Final score: ${score}/${currentQuiz.length}`;

    answersEl.innerHTML = "";
    nextBtn.classList.add("hidden");
    return;
  }

  showQuestion();
});