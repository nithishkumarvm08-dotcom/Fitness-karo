const STORAGE_KEY = "fitpulse-daily-state";
const ringLength = 314;

const state = loadState();

const elements = {
  waterCount: document.querySelector("#waterCount"),
  waterGoalText: document.querySelector("#waterGoalText"),
  waterStatus: document.querySelector("#waterStatus"),
  waterRing: document.querySelector("#waterRing"),
  waterPercent: document.querySelector("#waterPercent"),
  waterGoal: document.querySelector("#waterGoal"),
  waterMinus: document.querySelector("#waterMinus"),
  waterPlus: document.querySelector("#waterPlus"),
  stepCount: document.querySelector("#stepCount"),
  stepGoalText: document.querySelector("#stepGoalText"),
  stepStatus: document.querySelector("#stepStatus"),
  stepFill: document.querySelector("#stepFill"),
  stepPercent: document.querySelector("#stepPercent"),
  stepLeft: document.querySelector("#stepLeft"),
  stepInput: document.querySelector("#stepInput"),
  stepGoal: document.querySelector("#stepGoal"),
  stepMinus: document.querySelector("#stepMinus"),
  stepPlus: document.querySelector("#stepPlus"),
  resetDay: document.querySelector("#resetDay")
};

function loadState() {
  const fallback = {
    water: 0,
    waterGoal: 8,
    steps: 0,
    stepGoal: 10000
  };

  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clamp(value, min, max) {
  return Math.min(Math.max(Number(value) || 0, min), max);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

function updateWater() {
  state.waterGoal = clamp(state.waterGoal, 1, 30);
  state.water = clamp(state.water, 0, state.waterGoal);

  const percent = Math.round((state.water / state.waterGoal) * 100);
  elements.waterCount.textContent = state.water;
  elements.waterGoalText.textContent = state.waterGoal;
  elements.waterPercent.textContent = `${percent}%`;
  elements.waterGoal.value = state.waterGoal;
  elements.waterRing.style.strokeDashoffset = ringLength - (ringLength * percent) / 100;
  elements.waterStatus.textContent = percent >= 100 ? "Goal hit" : percent >= 50 ? "On pace" : "Start";
}

function updateSteps() {
  state.stepGoal = clamp(state.stepGoal, 1000, 100000);
  state.steps = clamp(state.steps, 0, 200000);

  const percent = Math.min(Math.round((state.steps / state.stepGoal) * 100), 100);
  const remaining = Math.max(state.stepGoal - state.steps, 0);

  elements.stepCount.textContent = formatNumber(state.steps);
  elements.stepGoalText.textContent = formatNumber(state.stepGoal);
  elements.stepPercent.textContent = `${percent}%`;
  elements.stepLeft.textContent = remaining === 0 ? "Goal complete" : `${formatNumber(remaining)} left`;
  elements.stepFill.style.width = `${percent}%`;
  elements.stepInput.value = state.steps;
  elements.stepGoal.value = state.stepGoal;
  elements.stepStatus.textContent = percent >= 100 ? "Complete" : percent >= 65 ? "Strong pace" : "Warm up";
}

function render() {
  updateWater();
  updateSteps();
  saveState();
}

elements.waterPlus.addEventListener("click", () => {
  state.water += 1;
  render();
});

elements.waterMinus.addEventListener("click", () => {
  state.water -= 1;
  render();
});

elements.waterGoal.addEventListener("input", (event) => {
  state.waterGoal = event.target.value;
  render();
});

elements.stepPlus.addEventListener("click", () => {
  state.steps += 500;
  render();
});

elements.stepMinus.addEventListener("click", () => {
  state.steps -= 500;
  render();
});

elements.stepInput.addEventListener("input", (event) => {
  state.steps = event.target.value;
  render();
});

elements.stepGoal.addEventListener("input", (event) => {
  state.stepGoal = event.target.value;
  render();
});

elements.resetDay.addEventListener("click", () => {
  state.water = 0;
  state.steps = 0;
  render();
});

render();
