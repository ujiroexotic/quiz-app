const questionElement = document.getElementById("question");
const answerContainer = document.getElementById("answers");
const nextbtn = document.getElementById("next-btn");
const currentQuestionText = document.getElementById("current-question");
const timerElement = document.getElementById("timer");

const quizBox = document.getElementById("quiz-box");
const resultBox = document.getElementById("result-box");
const scoreText = document.getElementById("score-text");
const restartBtn = document.getElementById("restart-btn");

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;

// Fetch Questions
async function startQuiz() {
  const difficulty = document.getElementById("difficulty").value;
  const category = document.getElementById("category").value;
  const apiUrl = `https://opentdb.com/api.php?amount=15&difficulty=${difficulty}&category=${category}&type=multiple`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    questions = data.results;
    currentQuestionIndex = 0;
    score = 0;
    showQuestion();
    loadHighScore();
  } catch (error) {
    questionElement.innerText = "Failed to load questions.";
    console.log(error);
  }
}

// Show Question
function showQuestion() {
  resetState();
  startTimer();

  const currentQuestion = questions[currentQuestionIndex];
  currentQuestionText.innerText = currentQuestionIndex + 1;
  questionElement.innerHTML = decodeHTML(currentQuestion.question);

  const answers = [...currentQuestion.incorrect_answers, currentQuestion.correct_answer];
  answers.sort(() => Math.random() - 0.5);

  answers.forEach(answer => {
    const button = document.createElement("button");
    button.innerHTML = decodeHTML(answer);
    button.classList.add("answer-btn");
    if (answer === currentQuestion.correct_answer) {
      button.dataset.correct = "true";
    }
    button.addEventListener("click", selectAnswer);
    answerContainer.appendChild(button);
  });
}

function resetState() {
  nextbtn.style.display = "none";
  answerContainer.innerHTML = "";
  clearInterval(timer);
}

// Timer
function startTimer() {
  timeLeft = 15;
  timerElement.innerText = `Time Left: ${timeLeft}s`;
  timer = setInterval(() => {
    timeLeft--;
    timerElement.innerText = `Time Left: ${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      disableAnswers();
      showCorrectAnswer();
      nextbtn.style.display = "block";
    }
  }, 1000);
}

// Select Answer
function selectAnswer(e) {
  clearInterval(timer);
  const selectBtn = e.target;
  const isCorrect = selectBtn.dataset.correct === "true";

  if (isCorrect) {
    score++;
    selectBtn.classList.add("correct");
  } else {
    selectBtn.classList.add("wrong");
  }

  Array.from(answerContainer.children).forEach(button => {
    if (button.dataset.correct === "true") {
      button.classList.add("correct");
    }
    button.disabled = true;
  });

  nextbtn.style.display = "block";
  scoreText.innerText = `${score}/${questions.length}`;
}

// Disable Answers
function disableAnswers() {
  Array.from(answerContainer.children).forEach(btn => btn.disabled = true);
}

// Show Correct Answer
function showCorrectAnswer() {
  const q = questions[currentQuestionIndex];
  Array.from(answerContainer.children).forEach(btn => {
    if (btn.innerHTML === decodeHTML(q.correct_answer)) {
      btn.classList.add("correct");
    }
  });
}

// Next Question
nextbtn.addEventListener("click", () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
});

// Show Result
function showResult() {
  quizBox.classList.add("hide");
  resultBox.classList.remove("hide");
  scoreText.innerText = `${score}/${questions.length}`;
  saveHighScore();
}

// Restart Quiz
restartBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  resultBox.classList.add("hide");
  quizBox.classList.remove("hide");
  startQuiz();
});

// Decode HTML entities
function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

// Dark Mode
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

// High Score
function saveHighScore() {
  let highScore = localStorage.getItem("highScore") || 0;
  if (score > highScore) {
    localStorage.setItem("highScore", score);
  }
  loadHighScore();
}

function loadHighScore() {
  let highScore = localStorage.getItem("highScore") || 0;
  document.getElementById("highScore").innerText = `High Score: ${highScore}`;
}
