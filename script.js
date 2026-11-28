const planOptions = {
  balanced: {
    hint: "A well-rounded starting point for your first few weeks.",
    workouts: [
      ["DAY 01", "Full body A", "Squat · push · row · hinge"],
      ["DAY 02", "Full body B", "Hinge · overhead press · pull · core"],
      ["DAY 03", "Full body A", "Repeat, practice, and log your progress"],
    ],
  },
  strength: {
    hint: "Keep the same simple pattern and give your main lifts extra focus.",
    workouts: [
      ["DAY 01", "Squat + push", "Squat · bench press · row · core"],
      ["DAY 02", "Hinge + pull", "Deadlift · overhead press · pulldown"],
      ["DAY 03", "Practice day", "Lighter squat · push · pull · carry"],
    ],
  },
  home: {
    hint: "Use a backpack or bands if you have them; bodyweight works too.",
    workouts: [
      ["DAY 01", "Full body A", "Chair squat · incline push-up · backpack row"],
      ["DAY 02", "Full body B", "Hip hinge · split squat · pike push-up"],
      ["DAY 03", "Full body A", "Repeat, practice, and log your progress"],
    ],
  },
};

const videoRecommendations = {
  beginner: [
    ["START HERE", "How To Build Muscle (Explained In 5 Levels)", "A clear overview of the fundamentals behind building muscle.", "Jeff Nippard", "lu_BObG6dj8"],
    ["MAKE A PLAN", "What You MUST Get Right As A Beginner Lifter", "Learn the key ideas to focus on as you start lifting.", "Renaissance Periodization", "fQiXuFbW88k"],
    ["SET EXPECTATIONS", "5 Things I Wish I Knew Before I Started Lifting", "Practical tips for getting comfortable in the gym and sticking with it.", "Megsquats", "Y6USmLJJcYg"],
  ],
  form: [
    ["SQUAT", "How To Squat Correctly (NO BACK PAIN)", "A movement walkthrough with cues for a controlled, comfortable squat.", "Squat University", "my0tLDaWyDU"],
    ["HINGE", "How To Deadlift: 5 Step Deadlift", "A step-by-step guide to practicing your deadlift setup and technique.", "Alan Thrall", "MBbyAqvTNkU"],
    ["PUSH", "How To Bench Press With Perfect Technique", "A practical, step-by-step guide to setting up and practicing the bench press.", "Jeff Nippard", "hWbUlkb5Ms4"],
  ],
  nutrition: [
    ["PROTEIN", "The Smartest Way To Use Protein To Build Muscle", "A science-focused explanation of protein and muscle building.", "Jeff Nippard", "Pok0Jg2JAkE"],
    ["MEAL BUILDING", "The Eatwell Guide", "A dietitian-led overview of food groups and balanced eating.", "Public Health Dietitians - Eating Well", "gb2iEZgf63A"],
    ["NUTRITION BASICS", "Why nutrient-dense food is so good for you", "A short, practical nutrition explainer from Mayo Clinic.", "Mayo Clinic", "qzFHuhlw-xc"],
  ],
};

const focusHints = document.querySelector("#focus-hint");
const workoutList = document.querySelector("#workout-list");
const focusButtons = [...document.querySelectorAll(".focus-button")];
const videoFocus = document.querySelector("#video-focus");
const videoGrid = document.querySelector("#video-grid");
const exerciseForm = document.querySelector("#exercise-form");
const exerciseNameInput = document.querySelector("#exercise-name");
const exerciseWeightInput = document.querySelector("#exercise-weight");
const exerciseUnitInput = document.querySelector("#exercise-unit");
const exerciseRepsInput = document.querySelector("#exercise-reps");
const trackerStatus = document.querySelector("#tracker-status");
const exerciseLog = document.querySelector("#exercise-log");
const recommendationTitle = document.querySelector("#recommendation-title");
const recommendationText = document.querySelector("#recommendation-text");
const exerciseLogKey = "build-up.exercise-log.v1";
let exerciseEntries = [];
let trackerReady = true;

function isExerciseEntry(entry) {
  return entry !== null
    && typeof entry === "object"
    && typeof entry.exercise === "string"
    && entry.exercise.trim().length > 0
    && Number.isFinite(entry.weight)
    && entry.weight >= 0
    && (entry.unit === "kg" || entry.unit === "lb")
    && Number.isInteger(entry.reps)
    && entry.reps > 0
    && entry.reps <= 100
    && typeof entry.loggedAt === "string"
    && Number.isFinite(Date.parse(entry.loggedAt));
}

function setTrackerError(message, error) {
  trackerReady = false;
  trackerStatus.textContent = message;
  trackerStatus.classList.add("is-error");
  exerciseForm.querySelectorAll("input, select, button").forEach((field) => {
    field.disabled = true;
  });
  console.error(message, error);
}

function formatLoad(weight) {
  return Number(weight).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function getProgressText(entry) {
  const previous = exerciseEntries
    .filter((item) => item !== entry && item.exercise.toLowerCase() === entry.exercise.toLowerCase())
    .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))[0];

  if (!previous) return "First logged set";
  if (previous.unit !== entry.unit) return `Previous entry used ${previous.unit}`;
  if (entry.weight !== previous.weight) {
    const change = formatLoad(Math.abs(entry.weight - previous.weight));
    return `${entry.weight > previous.weight ? "+" : "−"}${change} ${entry.unit} from last time`;
  }
  if (entry.reps !== previous.reps) {
    return `${entry.reps > previous.reps ? "+" : "−"}${Math.abs(entry.reps - previous.reps)} reps at the same load`;
  }
  return "Same load and reps as last time";
}

function renderExerciseLog() {
  exerciseLog.replaceChildren();
  const recentEntries = [...exerciseEntries]
    .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))
    .slice(0, 6);

  if (recentEntries.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "log-empty";
    emptyMessage.textContent = "Your logged sets will show up here.";
    exerciseLog.append(emptyMessage);
    return;
  }

  recentEntries.forEach((entry) => {
    const row = document.createElement("article");
    row.className = "log-row";

    const details = document.createElement("div");
    details.className = "log-details";
    const name = document.createElement("h4");
    name.textContent = entry.exercise;
    const date = document.createElement("p");
    date.textContent = new Date(entry.loggedAt).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    details.append(name, date);

    const result = document.createElement("div");
    result.className = "log-result";
    const performance = document.createElement("strong");
    performance.textContent = `${formatLoad(entry.weight)} ${entry.unit} × ${entry.reps}`;
    const progress = document.createElement("span");
    progress.textContent = getProgressText(entry);
    result.append(performance, progress);

    row.append(details, result);
    exerciseLog.append(row);
  });
}

function renderRecommendation() {
  const latest = [...exerciseEntries].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))[0];
  if (!latest) {
    recommendationTitle.textContent = "Start with a baseline.";
    recommendationText.textContent = "Log a set, then come back after your next session for a suggestion based on your training.";
    return;
  }

  const history = exerciseEntries
    .filter((entry) => entry.exercise.toLowerCase() === latest.exercise.toLowerCase())
    .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
  const previous = history[1];
  if (!previous) {
    recommendationTitle.textContent = `Your ${latest.exercise} baseline is logged.`;
    recommendationText.textContent = "Keep this load comfortable while you practice. Log another session before deciding whether to change it.";
  } else if (latest.unit !== previous.unit) {
    recommendationTitle.textContent = `Keep tracking ${latest.exercise}.`;
    recommendationText.textContent = `Your last entries use different units. Stick to ${latest.unit} next time to make a useful comparison.`;
  } else if (latest.weight > previous.weight) {
    recommendationTitle.textContent = `Hold steady on ${latest.exercise}.`;
    recommendationText.textContent = "You increased the load since your last entry. Keep this weight next time and focus on controlled reps; there is no need to add weight every session.";
  } else if (latest.weight === previous.weight && latest.reps > previous.reps) {
    recommendationTitle.textContent = `Build on your ${latest.exercise} reps.`;
    recommendationText.textContent = "You added reps at the same load. Keep the weight steady and aim for controlled reps again before considering an increase.";
  } else if (latest.weight < previous.weight) {
    recommendationTitle.textContent = `Keep practicing ${latest.exercise}.`;
    recommendationText.textContent = "A lighter load can be a useful choice. Stay with a weight you can control comfortably, then build from there.";
  } else {
    recommendationTitle.textContent = `Repeat ${latest.exercise} at a comfortable effort.`;
    recommendationText.textContent = "Try the same load again with consistent technique. If your form feels off, reduce the weight rather than forcing extra reps.";
  }
}

try {
  const savedEntries = localStorage.getItem(exerciseLogKey);
  if (savedEntries !== null) {
    const parsedEntries = JSON.parse(savedEntries);
    if (!Array.isArray(parsedEntries) || !parsedEntries.every(isExerciseEntry)) {
      throw new TypeError("Saved exercise log has an invalid format.");
    }
    exerciseEntries = parsedEntries;
  }
} catch (error) {
  setTrackerError("Your saved log could not be read. Exercise tracking is unavailable in this browser.", error);
}

function renderWorkouts(focus) {
  const option = planOptions[focus];
  if (!option) return;
  focusHints.textContent = option.hint;
  workoutList.innerHTML = option.workouts.map(([day, title, detail]) => `
    <article class="workout-row">
      <span class="day-tag">${day}</span><div><h4>${title}</h4><p>${detail}</p></div><span class="row-arrow" aria-hidden="true">↗</span>
    </article>
  `).join("");
}

function renderVideos(focus) {
  const recommendations = videoRecommendations[focus];
  if (!recommendations) return;
  videoGrid.innerHTML = recommendations.map(([tag, title, description, channel, videoId]) => {
    const url = `https://www.youtube.com/watch?v=${videoId}`;
    return `
      <article class="video-card">
        <div class="video-card-top"><span>${tag}</span><span class="video-play" aria-hidden="true">▶</span></div>
        <button class="video-preview" type="button" data-video-id="${videoId}" data-video-title="${title}" aria-label="Play video: ${title}">
          <img src="https://i.ytimg.com/vi/${videoId}/hqdefault.jpg" alt="" loading="lazy" decoding="async">
          <span class="preview-play" aria-hidden="true">▶</span>
        </button>
        <h3>${title}</h3>
        <p>${description}</p>
        <div class="video-card-foot"><span>${channel}</span><a href="${url}" target="_blank" rel="noopener noreferrer">WATCH ON YOUTUBE ↗</a></div>
      </article>
    `;
  }).join("");
}

videoGrid.addEventListener("click", (event) => {
  const preview = event.target.closest(".video-preview");
  if (!preview) return;

  const videoId = preview.dataset.videoId;
  const title = preview.dataset.videoTitle;
  const player = document.createElement("iframe");
  player.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
  player.title = title;
  player.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
  player.referrerPolicy = "origin";
  player.allowFullscreen = true;
  player.loading = "eager";
  player.className = "video-player";
  preview.replaceWith(player);
});

exerciseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!trackerReady) return;

  const exercise = exerciseNameInput.value.trim();
  const weight = Number(exerciseWeightInput.value);
  const reps = Number(exerciseRepsInput.value);
  if (!exercise || !Number.isFinite(weight) || weight < 0 || !Number.isInteger(reps) || reps < 1) {
    trackerStatus.textContent = "Enter an exercise, a valid load, and a whole number of reps.";
    trackerStatus.classList.add("is-error");
    return;
  }

  const entry = {
    exercise,
    weight,
    unit: exerciseUnitInput.value,
    reps,
    loggedAt: new Date().toISOString(),
  };
  const updatedEntries = [entry, ...exerciseEntries];
  try {
    localStorage.setItem(exerciseLogKey, JSON.stringify(updatedEntries));
  } catch (error) {
    trackerStatus.textContent = "Your set could not be saved. Check this browser's storage settings and try again.";
    trackerStatus.classList.add("is-error");
    console.error("Could not save the exercise log.", error);
    return;
  }

  exerciseEntries = updatedEntries;
  exerciseForm.reset();
  trackerStatus.textContent = "Set saved on this device.";
  trackerStatus.classList.remove("is-error");
  renderExerciseLog();
  renderRecommendation();
});

focusButtons.forEach((button) => {
  button.addEventListener("click", () => {
    focusButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderWorkouts(button.dataset.focus);
  });
});

videoFocus.addEventListener("change", (event) => renderVideos(event.target.value));
renderWorkouts("balanced");
renderVideos(videoFocus.value);
renderExerciseLog();
renderRecommendation();
