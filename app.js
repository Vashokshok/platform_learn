const exercises = [
  {
    topic: "Наука и космос",
    title: "Проверь ответ про Плутон",
    prompt: "Нейросеть ответила на вопрос: «Сколько планет в Солнечной системе?»",
    claims: [
      "В Солнечной системе восемь планет.",
      "Плутон относится к карликовым планетам.",
      "В 2016 году Международный астрономический союз вернул Плутону статус планеты."
    ],
    incorrect: 2,
    hint: "Проверь не только сам факт, но и дату: когда именно астрономы приняли решение о классификации Плутона?",
    explanation: "Плутон не вернули в список планет. В 2006 году Международный астрономический союз определил отдельную категорию карликовых планет, к которой относится Плутон.",
    sourceTerms: ["союз", "официаль", "астроном", "источник", "сайт", "2006", "провер", "классификац", "учё", "учен", "энциклопед", "nasa", "насa", "книга"]
  },
  {
    topic: "Цифровая грамотность",
    title: "Можно ли доверять замочку?",
    prompt: "Нейросеть объясняет, как понять, безопасен ли сайт.",
    claims: [
      "HTTPS защищает соединение между браузером и сайтом.",
      "Значок замка гарантирует, что сайт честный и не украдёт ваши данные.",
      "Перед вводом личных данных полезно проверить адрес сайта."
    ],
    incorrect: 1,
    hint: "Подумай, что именно шифрует HTTPS — и говорит ли этот протокол о намерениях владельца сайта?",
    explanation: "HTTPS шифрует соединение, но не подтверждает, что сайт добросовестный. Мошеннические сайты тоже могут использовать HTTPS.",
    sourceTerms: ["адрес", "домен", "официаль", "браузер", "сертификат", "источник", "провер", "служб", "сайт", "организац", "поддержк"]
  },
  {
    topic: "Здоровье и наука",
    title: "Проверь факт о воде",
    prompt: "Нейросеть отвечает на вопрос: «При какой температуре кипит вода?»",
    claims: [
      "При нормальном атмосферном давлении вода кипит примерно при 100 °C.",
      "На большой высоте вода может закипать при температуре ниже 100 °C.",
      "Вода всегда кипит ровно при 100 °C — высота и давление не имеют значения."
    ],
    incorrect: 2,
    hint: "Зависит ли температура кипения от условий вокруг? Вспомни, что меняется высоко в горах.",
    explanation: "Температура кипения зависит от давления. На высоте атмосферное давление ниже, поэтому вода закипает при температуре меньше 100 °C.",
    sourceTerms: ["учебник", "физик", "давлен", "науч", "источник", "провер", "университет", "энциклопед", "метео", "книга", "эксперимент"]
  }
];

const storageKey = "sverka-progress-v1";
const claimsContainer = document.querySelector("#claims");
const sourceInput = document.querySelector("#source-input");
const feedback = document.querySelector("#feedback");
const checkButton = document.querySelector("#check-button");
const nextButton = document.querySelector("#next-button");
const hintButton = document.querySelector("#hint-button");
const taskCount = document.querySelector("#task-count");
const completedCount = document.querySelector("#completed-count");
const progressFill = document.querySelector("#progress-fill");
const charCount = document.querySelector("#char-count");
let currentIndex = 0;
let selectedClaim = null;
let progress = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return [...new Set(saved.filter((index) => Number.isInteger(index) && index >= 0 && index < exercises.length))];
  } catch (error) {
    console.warn("Не удалось загрузить прогресс из хранилища браузера.", error);
    return [];
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch (error) {
    console.warn("Не удалось сохранить прогресс в хранилище браузера.", error);
  }
}

function renderExercise() {
  const exercise = exercises[currentIndex];
  selectedClaim = null;
  document.querySelector("#task-topic").textContent = exercise.topic;
  document.querySelector("#task-title").textContent = exercise.title;
  document.querySelector("#task-prompt").textContent = exercise.prompt;
  taskCount.textContent = `Задание ${currentIndex + 1} из ${exercises.length}`;
  claimsContainer.replaceChildren(...exercise.claims.map((claim, index) => {
    const button = document.createElement("button");
    button.className = "claim";
    button.type = "button";
    button.textContent = claim;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => selectClaim(index));
    return button;
  }));
  sourceInput.value = "";
  charCount.textContent = "0 / 300";
  feedback.hidden = true;
  feedback.className = "feedback";
  const isCompleted = progress.includes(currentIndex);
  checkButton.disabled = isCompleted;
  checkButton.innerHTML = isCompleted
    ? 'Задание пройдено <span aria-hidden="true">✓</span>'
    : 'Проверить ответ <span aria-hidden="true">→</span>';
  nextButton.hidden = !isCompleted;
  nextButton.innerHTML = currentIndex === exercises.length - 1
    ? 'Начать сначала <span aria-hidden="true">↻</span>'
    : 'Следующее задание <span aria-hidden="true">→</span>';
}

function selectClaim(index) {
  selectedClaim = index;
  [...claimsContainer.children].forEach((button, buttonIndex) => {
    button.setAttribute("aria-pressed", String(buttonIndex === index));
  });
  feedback.hidden = true;
}

function showFeedback(type, title, message) {
  feedback.className = `feedback ${type}`;
  feedback.replaceChildren();
  const heading = document.createElement("strong");
  heading.textContent = title;
  const body = document.createElement("span");
  body.textContent = message;
  feedback.append(heading, body);
  feedback.hidden = false;
}

function checkAnswer() {
  const exercise = exercises[currentIndex];
  if (selectedClaim === null) {
    showFeedback("try-again", "Сначала выбери утверждение", "Нажми на фразу в ответе нейросети, которая кажется тебе неверной.");
    return;
  }

  if (selectedClaim !== exercise.incorrect) {
    showFeedback("try-again", "Пока не оно — попробуй ещё", "Сверь каждую фразу с вопросом и подумай, какая из них звучит слишком категорично или содержит конкретную дату.");
    return;
  }

  const reflection = sourceInput.value.trim().toLocaleLowerCase("ru");
  const hasVerificationIdea = exercise.sourceTerms.some((term) => reflection.includes(term));
  if (!hasVerificationIdea) {
    showFeedback("success", "Ошибка найдена!", `${exercise.explanation} А теперь добавь в поле выше, где или как ты бы проверил этот факт, чтобы закрепить навык.`);
    return;
  }

  if (!progress.includes(currentIndex)) {
    progress.push(currentIndex);
    saveProgress();
  }
  updateProgress();
  checkButton.disabled = true;
  checkButton.innerHTML = 'Задание пройдено <span aria-hidden="true">✓</span>';
  nextButton.hidden = false;
  showFeedback("success", "Отличная проверка!", `${exercise.explanation} Хороший план — свериться с надёжным источником и проверить контекст.`);
}

function updateProgress() {
  completedCount.textContent = String(progress.length);
  progressFill.style.width = `${(progress.length / exercises.length) * 100}%`;
  progressFill.parentElement.setAttribute("aria-valuenow", String(progress.length));
  progressFill.parentElement.setAttribute("aria-valuemin", "0");
  progressFill.parentElement.setAttribute("aria-valuemax", String(exercises.length));
}

sourceInput.addEventListener("input", () => {
  charCount.textContent = `${sourceInput.value.length} / 300`;
});

checkButton.addEventListener("click", checkAnswer);
hintButton.addEventListener("click", () => {
  showFeedback("try-again", "Подсказка", exercises[currentIndex].hint);
});
nextButton.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % exercises.length;
  renderExercise();
});

document.querySelector(".nav-link[href='#progress']").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#progress").scrollIntoView({ behavior: "smooth", block: "start" });
});

updateProgress();
renderExercise();
