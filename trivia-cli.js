const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const TOTAL_GAME_TIME = 60;
const QUESTION_TIME_LIMIT = 15;

const questions = [
  {
    prompt: "Which country is home to the Eiffel Tower?",
    choices: [
      "A. Italy",
      "B. France",
      "C. Spain",
      "D. Germany",
    ],
    answer: "B",
  },
  {
    prompt: "What is the capital city of Japan?",
    choices: [
      "A. Kyoto",
      "B. Osaka",
      "C. Tokyo",
      "D. Hiroshima",
    ],
    answer: "C",
  },
  {
    prompt: "Which continent is known for the Sahara Desert?",
    choices: [
      "A. Asia",
      "B. South America",
      "C. Africa",
      "D. Australia",
    ],
    answer: "C",
  },
  {
    prompt: "What is the primary language spoken in Brazil?",
    choices: [
      "A. Spanish",
      "B. Portuguese",
      "C. French",
      "D. English",
    ],
    answer: "B",
  },
  {
    prompt: "Which city is famous for its canals and gondolas?",
    choices: [
      "A. Amsterdam",
      "B. Venice",
      "C. Bangkok",
      "D. Prague",
    ],
    answer: "B",
  },
  {
    prompt: "What type of accommodation is typically the most budget-friendly for travelers?",
    choices: [
      "A. Resort",
      "B. Hostel",
      "C. Luxury Hotel",
      "D. Villa",
    ],
    answer: "B",
  },
  {
    prompt: "Which U.S. state is known for the Grand Canyon?",
    choices: [
      "A. California",
      "B. Nevada",
      "C. Arizona",
      "D. Utah",
    ],
    answer: "C",
  },
];

let gameEnded = false;
let gameStartTime = 0;
let gameTimer = null;

function ask(questionText) {
  return new Promise((resolve) => {
    rl.question(questionText, (input) => resolve(input.trim()));
  });
}

function formatTime(seconds) {
  return seconds > 0 ? `${seconds}s` : "0s";
}

function getElapsedTimeInSeconds() {
  return Math.floor((Date.now() - gameStartTime) / 1000);
}

function getRemainingGameTime() {
  return Math.max(TOTAL_GAME_TIME - getElapsedTimeInSeconds(), 0);
}

function displayWelcomeMessage() {
  console.log("🌍 Welcome to Travel & Leisure Trivia!");
  console.log(`You have ${TOTAL_GAME_TIME} seconds to finish the game.`);
  console.log(`Each question has a ${QUESTION_TIME_LIMIT}-second limit.`);
  console.log("Type the letter of your answer (A, B, C, or D).\n");
}

function startGlobalGameTimer() {
  gameTimer = setTimeout(() => {
    gameEnded = true;
    console.log("\n Time is up for the whole game!");
  }, TOTAL_GAME_TIME * 1000);
}

function askQuestionWithTimer(question, questionNumber, totalQuestions) {
  return new Promise((resolve) => {
    if (gameEnded) {
      resolve({
        question: question.prompt,
        selectedAnswer: null,
        correctAnswer: question.answer,
        isCorrect: false,
        timedOut: true,
        skippedDueToGameEnd: true,
      });
      return;
    }

    console.log(`\nQuestion ${questionNumber} of ${totalQuestions}`);
    console.log(`Time left in game: ${formatTime(getRemainingGameTime())}`);
    console.log(question.prompt);
    question.choices.forEach((choice) => console.log(choice));

    let answered = false;

    const questionTimeout = setTimeout(() => {
      if (!answered) {
        answered = true;
        console.log("\n You ran out of time for this question.");
        resolve({
          question: question.prompt,
          selectedAnswer: null,
          correctAnswer: question.answer,
          isCorrect: false,
          timedOut: true,
          skippedDueToGameEnd: false,
        });
      }
    }, QUESTION_TIME_LIMIT * 1000);

    rl.question("\nYour answer: ", (input) => {
      if (answered || gameEnded) {
        return;
      }

      answered = true;
      clearTimeout(questionTimeout);

      const normalizedAnswer = input.trim().toUpperCase();
      const isCorrect = normalizedAnswer === question.answer;

      if (isCorrect) {
        console.log("✅ Correct!");
      } else {
        console.log(`❌ Incorrect. The correct answer was ${question.answer}.`);
      }

      resolve({
        question: question.prompt,
        selectedAnswer: normalizedAnswer,
        correctAnswer: question.answer,
        isCorrect,
        timedOut: false,
        skippedDueToGameEnd: false,
      });
    });
  });
}

function buildScoreSummary(results) {
  const correctCount = results.reduce(
    (total, result) => total + (result.isCorrect ? 1 : 0),
    0
  );

  const attemptedCount = results.filter(
    (result) => !result.timedOut && !result.skippedDueToGameEnd
  ).length;

  const timedOutCount = results.filter((result) => result.timedOut).length;

  const percentage =
    results.length > 0 ? ((correctCount / results.length) * 100).toFixed(0) : 0;

  return {
    correctCount,
    attemptedCount,
    timedOutCount,
    totalQuestions: results.length,
    percentage,
  };
}

function displayFinalResults(results) {
  const summary = buildScoreSummary(results);

  console.log("           Final Results");  
  console.log(`Correct Answers: ${summary.correctCount}`);
  console.log(`Attempted Questions: ${summary.attemptedCount}`);
  console.log(`Timed Out Questions: ${summary.timedOutCount}`);
  console.log(`Total Questions: ${summary.totalQuestions}`);
  console.log(`Score: ${summary.percentage}%`);

  console.log("\nQuestion Review:");
  results.map((result, index) => {
    console.log(`\n${index + 1}. ${result.question}`);
    console.log(`   Your Answer: ${result.selectedAnswer || "No answer"}`);
    console.log(`   Correct Answer: ${result.correctAnswer}`);
    console.log(`   Result: ${result.isCorrect ? "Correct" : "Incorrect"}`);
  });

  console.log("\nThanks for playing Trivia CLI!\n");
}

async function startGame() {
  displayWelcomeMessage();

  const startInput = await ask("Press Enter to start the quiz...");
  if (startInput !== "") {
    console.log("\nStarting anyway...\n");
  }

  gameStartTime = Date.now();
  startGlobalGameTimer();

  const results = [];

  for (let index = 0; index < questions.length; index++) {
    if (gameEnded || getRemainingGameTime() <= 0) {
      console.log("\nThe game has ended before all questions were answered.");
      break;
    }

    const result = await askQuestionWithTimer(
      questions[index],
      index + 1,
      questions.length
    );

    results.push(result);

    if (gameEnded) {
      break;
    }
  }

  clearTimeout(gameTimer);
  displayFinalResults(results);
  rl.close();
}

startGame().catch((error) => {
  console.error("\nAn unexpected error occurred:", error.message);
  rl.close();
});