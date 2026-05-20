const STORAGE_KEY = "contentHabitTrackerData";

let data = {
  content: [],
  workouts: [],
  chat: []
};

const editState = {
  contentIndex: null,
  workoutIndex: null
};

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    data = JSON.parse(saved);
    data.content = data.content || [];
    data.workouts = data.workouts || [];
    data.chat = data.chat || [];
  }
}

function numberValue(id) {
  const value = document.getElementById(id).value;
  return value ? Number(value) : 0;
}

const WORKOUT_TEMPLATES = {
  "Day 1 - Upper Chest & Shoulders": [
    "Incline Bench Press",
    "Overhead Press",
    "Dumbbell Flyes",
    "Lateral Raises",
    "Triceps Pushdown"
  ],
  "Day 2 - Back & Biceps": [
    "Pull-Ups",
    "Barbell Rows",
    "Face Pulls",
    "Bicep Curls",
    "Hammer Curls"
  ],
  "Day 3 - Legs & Core": [
    "Squats",
    "Romanian Deadlifts",
    "Lunges",
    "Leg Press",
    "Planks"
  ],
  "Day 4 - At-Home Push/Core": [
    "Push-Ups",
    "Pike Push-Ups",
    "Dips",
    "Russian Twists",
    "Mountain Climbers"
  ],
  "Day 5 - Shoulders & Arms": [
    "Military Press",
    "Lateral Raises",
    "Front Raises",
    "Skull Crushers",
    "Cable Curls"
  ],
  "Day 6 - Chest/Back Hypertrophy": [
    "Flat Bench Press",
    "Cable Flyes",
    "Lat Pulldown",
    "Single Arm Row",
    "Chest Supported Row"
  ],
  "Rest Day": [],
  "Custom": []
};

function getWorkoutTemplateExercises(template) {
  return WORKOUT_TEMPLATES[template] || [];
}

function getExercisePool() {
  const pool = new Set();
  Object.values(WORKOUT_TEMPLATES).flat().forEach(name => {
    if (name) pool.add(name);
  });
  return Array.from(pool).sort();
}

function populateExercisePool() {
  const select = document.getElementById("exercisePool");
  if (!select) return;
  select.innerHTML = "<option value=\"\">Add exercise from pool</option>";
  getExercisePool().forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
}

function addExerciseFromPool() {
  const select = document.getElementById("exercisePool");
  const exerciseName = select.value;
  if (!exerciseName) return;
  const template = document.getElementById("workoutTemplate").value;
  if (template === "Rest Day") return;
  if (document.getElementById("workoutExerciseFields").classList.contains("hidden")) {
    renderWorkoutExerciseFields(template);
  }
  addCustomExerciseRow({ name: exerciseName });
  select.value = "";
}

function createExerciseFieldRow(name = "", exercise = {}, isReadonlyName = true) {
  const row = document.createElement("div");
  row.className = "exercise-row";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "exercise-name";
  nameInput.placeholder = isReadonlyName ? "" : "Exercise";
  nameInput.value = name;
  if (isReadonlyName) {
    nameInput.readOnly = true;
    nameInput.classList.add("readonly");
  }

  const setsInput = document.createElement("input");
  setsInput.type = "number";
  setsInput.className = "exercise-sets";
  setsInput.placeholder = "Sets";
  setsInput.min = 0;
  setsInput.value = exercise.sets || "";

  const repsInput = document.createElement("input");
  repsInput.type = "text";
  repsInput.className = "exercise-reps";
  repsInput.placeholder = "Reps";
  repsInput.value = exercise.reps || "";

  const weightInput = document.createElement("input");
  weightInput.type = "text";
  weightInput.className = "exercise-weight";
  weightInput.placeholder = "Weight";
  weightInput.value = exercise.weight || "";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove-exercise-btn secondary-btn";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => row.remove());

  row.append(nameInput, setsInput, repsInput, weightInput, removeBtn);
  return row;
}

function addCustomExerciseRow(data = {}) {
  const container = document.getElementById("workoutExerciseFields");
  if (!container) return;

  const row = createExerciseFieldRow(data.name || "", data, false);
  const addButton = document.getElementById("addExerciseBtn");
  if (addButton) {
    container.insertBefore(row, addButton);
  } else {
    container.appendChild(row);
  }
}

function renderWorkoutExerciseFields(template, exerciseData = []) {
  const container = document.getElementById("workoutExerciseFields");
  container.innerHTML = "";

  if (!template || template === "Rest Day") {
    container.classList.add("hidden");
    return;
  }

  container.classList.remove("hidden");
  const templateExercises = getWorkoutTemplateExercises(template);

  if (template === "Custom") {
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.id = "addExerciseBtn";
    addBtn.className = "secondary-btn";
    addBtn.textContent = "Add Exercise";
    addBtn.addEventListener("click", () => addCustomExerciseRow());
    container.appendChild(addBtn);

    if (exerciseData.length === 0) addCustomExerciseRow();
    exerciseData.forEach(exercise => addCustomExerciseRow(exercise));
    return;
  }

  templateExercises.forEach((name, index) => {
    const existing = exerciseData[index] || {};
    container.appendChild(createExerciseFieldRow(name, existing, true));
  });
}

function gatherWorkoutExercises() {
  return Array.from(document.querySelectorAll("#workoutExerciseFields .exercise-row")).map(row => {
    const name = row.querySelector(".exercise-name").value.trim();
    return {
      name,
      sets: row.querySelector(".exercise-sets").value,
      reps: row.querySelector(".exercise-reps").value,
      weight: row.querySelector(".exercise-weight").value
    };
  }).filter(ex => ex.name);
}

function renderContent() {
  const tbody = document.getElementById("contentTable");
  const filter = document.getElementById("platformFilter").value;
  tbody.innerHTML = "";

  const rows = data.content
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => filter === "All" || item.platform === filter);

  rows.forEach(({ item, index }) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.title}</td>
      <td>${item.platform}</td>
      <td>${item.type}</td>
      <td>${item.date}</td>
      <td>${item.views7}</td>
      <td>${item.views14}</td>
      <td>${item.views30}</td>
      <td>${item.views60}</td>
      <td>${item.views90}</td>
      <td>${item.views180}</td>
      <td>${item.views365}</td>
      <td>${item.likes}</td>
      <td>${item.comments}</td>
      <td>${item.shares}</td>
      <td>${item.notes}</td>
      <td>
        <button class="edit-btn" onclick="editContent(${index})">Edit</button>
        <button class="delete-btn" onclick="deleteContent(${index})">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderWorkouts() {
  const tbody = document.getElementById("workoutTable");
  tbody.innerHTML = "";

  data.workouts.forEach((item, index) => {
    const detailsText = item.exercises && item.exercises.length > 0
      ? item.exercises.map(ex => {
          const sets = ex.sets ? `${ex.sets}x` : "";
          const weight = ex.weight ? ` @${ex.weight}` : "";
          return `${ex.name} ${sets}${ex.reps || ""}${weight}`.trim();
        }).join("; ")
      : item.details || item.notes || "";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.date}</td>
      <td>${item.template}</td>
      <td>${item.location}</td>
      <td>${detailsText}</td>
      <td>${item.completed}</td>
      <td>${item.energy}</td>
      <td>
        <button class="edit-btn" onclick="editWorkout(${index})">Edit</button>
        <button class="delete-btn" onclick="deleteWorkout(${index})">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function renderDashboard() {
  document.getElementById("totalVideos").textContent = data.content.length;
  document.getElementById("totalWorkouts").textContent = data.workouts.length;

  const completedWorkouts = data.workouts.filter(w => w.completed === "Completed").length;
  const completionRate = data.workouts.length ? Math.round((completedWorkouts / data.workouts.length) * 100) : 0;
  document.getElementById("completionRate").textContent = `${completionRate}%`;

  const platformViews = {};
  data.content.forEach(item => {
    const bestViews = Math.max(
      item.views7 || 0,
      item.views14 || 0,
      item.views30 || 0,
      item.views60 || 0,
      item.views90 || 0,
      item.views180 || 0,
      item.views365 || 0
    );
    platformViews[item.platform] = (platformViews[item.platform] || 0) + bestViews;
  });

  let bestPlatform = "N/A";
  let bestScore = 0;

  Object.entries(platformViews).forEach(([platform, views]) => {
    if (views > bestScore) {
      bestPlatform = platform;
      bestScore = views;
    }
  });

  document.getElementById("bestPlatform").textContent = bestPlatform;

  document.getElementById("reviewText").textContent = buildTrendReview();
}

function getBestViews(item) {
  return Math.max(
    item.views7 || 0,
    item.views14 || 0,
    item.views30 || 0,
    item.views60 || 0,
    item.views90 || 0,
    item.views180 || 0,
    item.views365 || 0
  );
}

function parseDate(value) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildTrendReview() {
  const review = [];

  if (data.content.length === 0 && data.workouts.length === 0) {
    return "Add workouts and content entries to generate a performance review.";
  }

  if (data.content.length > 0) {
    const contentReview = summarizeContentTrend();
    if (contentReview) review.push(contentReview);
  }

  if (data.workouts.length > 0) {
    const workoutReview = summarizeWorkoutTrend();
    if (workoutReview) review.push(workoutReview);
  }

  const notes = analyzeNotes(data.content.concat(data.workouts));
  if (notes.summary) review.push(notes.summary);

  return review.length ? review.join(" ") : "Add more tracking data to generate stronger insights.";
}

function summarizeContentTrend(items = data.content) {
  const posts = items
    .map(item => ({
      ...item,
      dateValue: parseDate(item.date),
      bestViews: getBestViews(item)
    }))
    .filter(item => item.dateValue)
    .sort((a, b) => a.dateValue - b.dateValue);

  if (posts.length === 0) {
    return "Content entries are logged, but no valid dates are available for trend analysis.";
  }

  if (posts.length === 1) {
    return `Your first tracked content entry is ${posts[0].title || 'a new item'} on ${posts[0].date}. Keep logging to see how trends unfold.`;
  }

  const recent = posts.slice(-2);
  const previous = posts.slice(-4, -2);
  const recentAvg = recent.reduce((sum, post) => sum + post.bestViews, 0) / recent.length;
  const previousAvg = previous.length ? previous.reduce((sum, post) => sum + post.bestViews, 0) / previous.length : null;
  const growth = previousAvg ? Math.round(((recentAvg - previousAvg) / (previousAvg || 1)) * 100) : null;

  const topPlatform = posts.reduce((acc, post) => {
    acc[post.platform] = (acc[post.platform] || 0) + post.bestViews;
    return acc;
  }, {});
  const bestPlatform = Object.entries(topPlatform).sort((a, b) => b[1] - a[1])[0];
  const platformMessage = bestPlatform ? `Your strongest platform so far is ${bestPlatform[0]} with ${bestPlatform[1]} total effective views.` : "No platform is leading yet.";

  if (growth !== null) {
    if (growth >= 15) {
      return `Recent content momentum is strong: the latest posts are averaging ${Math.round(recentAvg)} views, up ${growth}% from the previous batch. ${platformMessage}`;
    }
    if (growth >= 0) {
      return `Your latest content is holding steady with an average of ${Math.round(recentAvg)} views, ${growth}% better than the previous set. ${platformMessage}`;
    }
    return `The last two posts averaged ${Math.round(recentAvg)} views, which is ${Math.abs(growth)}% lower than the previous set. ${platformMessage}`;
  }

  return `You have tracked ${posts.length} posts, with the most recent averaging ${Math.round(recentAvg)} views. ${platformMessage}`;
}

function summarizeWorkoutTrend(items = data.workouts) {
  const workouts = items
    .map(item => ({
      ...item,
      dateValue: parseDate(item.date),
      completed: item.completed === "Completed"
    }))
    .filter(item => item.dateValue)
    .sort((a, b) => a.dateValue - b.dateValue);

  if (workouts.length === 0) {
    return "Workout entries exist, but no valid dates were found for trend analysis.";
  }

  const completedWorkouts = workouts.filter(w => w.completed).length;
  const overallRate = Math.round((completedWorkouts / workouts.length) * 100);
  const recentWorkouts = workouts.slice(-5);
  const recentRate = Math.round((recentWorkouts.filter(w => w.completed).length / recentWorkouts.length) * 100);

  const energyCounts = workouts.reduce((acc, workout) => {
    acc[workout.energy] = (acc[workout.energy] || 0) + 1;
    return acc;
  }, {});
  const dominantEnergy = Object.entries(energyCounts).sort((a, b) => b[1] - a[1])[0];
  const energyMessage = dominantEnergy ? `Your typical energy level has been ${dominantEnergy[0]}.` : "Energy data is not available yet.";

  let trendMessage;
  if (recentRate >= overallRate + 10) {
    trendMessage = `Your recent workout streak is improving, with ${recentRate}% completed over the last ${recentWorkouts.length} sessions.`;
  } else if (recentRate <= overallRate - 10) {
    trendMessage = `Recent completion has dipped to ${recentRate}%, lower than your all-time rate of ${overallRate}%. Consider tightening your schedule.`;
  } else {
    trendMessage = `Your workout completion is consistent at around ${recentRate}% in recent sessions, matching your overall ${overallRate}% rate.`;
  }

  const lastWorkout = workouts[workouts.length - 1];
  const lastDate = lastWorkout.date || "your most recent workout";
  const lastStatus = lastWorkout.completed ? "completed" : "not fully completed";

  return `${trendMessage} Your last logged workout was on ${lastDate} and was ${lastStatus}. ${energyMessage}`;
}

function filterItemsByPeriod(items, period) {
  const threshold = new Date();

  if (period === "daily") threshold.setDate(threshold.getDate() - 1);
  else if (period === "weekly") threshold.setDate(threshold.getDate() - 7);
  else if (period === "monthly") threshold.setMonth(threshold.getMonth() - 1);

  return items.filter(item => {
    const dateValue = parseDate(item.date);
    return dateValue && dateValue >= threshold;
  });
}

function getPeriodLabel(period) {
  if (period === "daily") return "last day";
  if (period === "weekly") return "last 7 days";
  if (period === "monthly") return "last 30 days";
  return "selected period";
}

function analyzeNotes(items) {
  const notes = items
    .map(item => (item.notes || item.details || "").trim())
    .filter(Boolean);

  if (!notes.length) return { summary: "", themes: [] };

  const text = notes.join(" ").toLowerCase();
  const patterns = [
    { label: "low energy or fatigue", regex: /\b(low energy|tired|fatigue|sore|injury|pain)\b/ },
    { label: "schedule or time pressure", regex: /\b(busy|travel|schedule|missed|late|deadline)\b/ },
    { label: "creative planning", regex: /\b(idea|collab|script|plan|creative|brainstorm)\b/ },
    { label: "progress focus", regex: /\b(progress|better|improve|strong|momentum)\b/ },
    { label: "plateau or struggle", regex: /\b(stuck|plateau|slow|flat|difficult|hard)\b/ }
  ];

  const themes = patterns.filter(pattern => pattern.regex.test(text));
  const summary = themes.length
    ? `Notes mention themes like ${themes.map(t => t.label).join(", ")}.`
    : "Your notes are valuable; keep journaling to surface trends over time.";

  return { summary, themes: themes.map(pattern => pattern.label) };
}

function buildSuggestionText(contentItems = data.content, workoutItems = data.workouts) {
  const suggestions = [];
  const contentNotes = analyzeNotes(contentItems);
  const workoutNotes = analyzeNotes(workoutItems);

  if (contentItems.length >= 2) {
    const posts = contentItems
      .map(item => ({ ...item, dateValue: parseDate(item.date), bestViews: getBestViews(item) }))
      .filter(item => item.dateValue)
      .sort((a, b) => a.dateValue - b.dateValue);

    if (posts.length >= 2) {
      const recent = posts.slice(-2);
      const previous = posts.slice(-4, -2);
      const recentAvg = recent.reduce((sum, post) => sum + post.bestViews, 0) / recent.length;
      const previousAvg = previous.length ? previous.reduce((sum, post) => sum + post.bestViews, 0) / previous.length : null;
      const growth = previousAvg ? Math.round(((recentAvg - previousAvg) / (previousAvg || 1)) * 100) : null;

      if (growth !== null) {
        if (growth >= 20) suggestions.push("Your content is gaining momentum — double down on your best-performing formats.");
        else if (growth <= -10) suggestions.push("Consider adjusting your content hooks or platform focus to regain view growth.");
        else suggestions.push("Your content is relatively stable; continue iterating on what works while testing small changes.");
      }
    }
  }

  const workouts = workoutItems
    .map(item => ({ ...item, dateValue: parseDate(item.date), completed: item.completed === "Completed" }))
    .filter(item => item.dateValue)
    .sort((a, b) => a.dateValue - b.dateValue);

  if (workouts.length >= 2) {
    const completedWorkouts = workouts.filter(w => w.completed).length;
    const overallRate = Math.round((completedWorkouts / workouts.length) * 100);
    const recentRate = Math.round((workouts.slice(-5).filter(w => w.completed).length / Math.min(workouts.length, 5)) * 100);

    if (recentRate < 60) suggestions.push("Try setting smaller, more consistent workout targets to improve completion.");
    else suggestions.push("Your workout consistency is strong; keep the momentum and track your recovery.");

    const energyCounts = workouts.reduce((acc, workout) => {
      acc[workout.energy] = (acc[workout.energy] || 0) + 1;
      return acc;
    }, {});
    const dominantEnergy = Object.entries(energyCounts).sort((a, b) => b[1] - a[1])[0];
    if (dominantEnergy && dominantEnergy[0] === "Low Energy") {
      suggestions.push("Energy is frequently low, so prioritize rest and nutrition between sessions.");
    }
  }

  if (contentNotes.themes.length || workoutNotes.themes.length) {
    suggestions.push("Your notes are surfacing patterns; use them to shape recovery, planning, and content decisions.");
  }

  return suggestions.length
    ? suggestions.join(" ")
    : "No strong suggestions yet; keep logging workouts, content, and notes to sharpen insights.";
}

function renderPeriodReview(period) {
  const contentItems = filterItemsByPeriod(data.content, period);
  const workoutItems = filterItemsByPeriod(data.workouts, period);
  const label = getPeriodLabel(period);

  const contentReview = contentItems.length
    ? summarizeContentTrend(contentItems)
    : `No content tracked in the ${label}.`;
  const workoutReview = workoutItems.length
    ? summarizeWorkoutTrend(workoutItems)
    : `No workouts logged in the ${label}.`;
  const notes = analyzeNotes(contentItems.concat(workoutItems));

  const reviewText = [contentReview, workoutReview, notes.summary].filter(Boolean).join(" ");
  const suggestions = buildSuggestionText(contentItems, workoutItems);

  document.getElementById("reviewScopeText").textContent = `Review for the ${label}.`;
  document.getElementById("periodReviewText").textContent = reviewText;
  document.getElementById("suggestionText").textContent = suggestions;
}

function renderAll() {
  renderContent();
  renderWorkouts();
  renderDashboard();
  renderChatHistory();
}

function renderChatHistory() {
  const history = document.getElementById("chatHistory");
  if (!history) return;
  history.innerHTML = "";

  data.chat.forEach(entry => {
    const message = document.createElement("div");
    message.className = `chat-message ${entry.sender}`;
    message.innerHTML = `<strong>${entry.sender === 'user' ? 'You' : 'Assistant'}</strong>${entry.text}`;
    history.appendChild(message);
  });

  history.scrollTop = history.scrollHeight;
}

function addChatMessage(text, sender) {
  data.chat.push({ text, sender, timestamp: new Date().toISOString() });
  saveData();
  renderChatHistory();
}

function generateBotReply(prompt) {
  const query = prompt.toLowerCase();
  const contentCount = data.content.length;
  const workoutCount = data.workouts.length;

  if (/review|trend|growth|performance|platform|views/.test(query)) {
    if (contentCount || workoutCount) {
      return `Here is what I see: ${buildTrendReview()}`;
    }
    return "I need a few logged entries before I can review performance trends.";
  }

  if (/idea|suggest|topic|plan|creative|brainstorm/.test(query)) {
    return getContentIdeaResponse();
  }

  if (/video|content|post/.test(query)) {
    return getContentChatResponse();
  }

  if (/workout|exercise|training|energy|recovery|routine/.test(query)) {
    return getWorkoutChatResponse();
  }

  if (!contentCount && !workoutCount) {
    return "Start by adding a few content and workout entries, then ask me about videos, platforms, or ideas.";
  }

  return "I can help with content ideas, platform performance, and workout consistency. Try asking about your latest video performance or what you should create next.";
}

function getTopContentPlatform() {
  const platformViews = {};
  data.content.forEach(item => {
    const bestViews = getBestViews(item);
    platformViews[item.platform] = (platformViews[item.platform] || 0) + bestViews;
  });

  const bestEntry = Object.entries(platformViews).sort((a, b) => b[1] - a[1])[0];
  return bestEntry ? bestEntry[0] : null;
}

function getContentIdeaResponse() {
  if (data.content.length === 0) {
    return "Log some video entries first, and then I can suggest new angles based on what has been working.";
  }

  const bestPlatform = getTopContentPlatform();
  const types = data.content.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] || 0) + 1;
    return acc;
  }, {});
  const topType = Object.entries(types).sort((a, b) => b[1] - a[1])[0];
  const typeText = topType ? `You seem to create a lot of ${topType[0]} content.` : "";
  const platformText = bestPlatform ? `Your strongest platform so far is ${bestPlatform}.` : "";

  return `${platformText} ${typeText} Consider testing a fresh hook or format on that platform, and focus on a strong opening in the first 3 seconds.`.trim();
}

function getContentChatResponse() {
  if (data.content.length === 0) {
    return "Add a few videos first and I can help you compare platforms, content types, and ideas.";
  }

  const recent = [...data.content]
    .filter(item => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);
  const titles = recent.map(item => item.title || item.platform).join(", ");
  const bestPlatform = getTopContentPlatform();

  return `Your most recent tracked videos include: ${titles}. ${bestPlatform ? `Your top performing platform is ${bestPlatform}.` : "Keep logging performance to identify the best platform."}`;
}

function getWorkoutChatResponse() {
  if (data.workouts.length === 0) {
    return "Add workouts first and I can help you analyze cadence, energy, and consistency.";
  }

  const completedCount = data.workouts.filter(w => w.completed === "Completed").length;
  const rate = Math.round((completedCount / data.workouts.length) * 100);
  return `Your workout completion rate is ${rate}%. ${rate >= 70 ? "You're consistent — keep the routine." : "If you want to improve, try simpler, more consistent sessions first."}`;
}

function resetContentForm() {
  document.getElementById("contentForm").reset();
  document.getElementById("contentFormSubmit").textContent = "Add Content";
  document.getElementById("contentCancelBtn").classList.add("hidden");
  editState.contentIndex = null;
}

function resetWorkoutForm() {
  document.getElementById("workoutForm").reset();
  document.getElementById("workoutFormSubmit").textContent = "Add Workout";
  document.getElementById("workoutCancelBtn").classList.add("hidden");
  document.getElementById("workoutExerciseFields").innerHTML = "";
  document.getElementById("workoutExerciseFields").classList.add("hidden");
  editState.workoutIndex = null;
}

function editContent(index) {
  const item = data.content[index];
  if (!item) return;

  document.getElementById("videoTitle").value = item.title;
  document.getElementById("platform").value = item.platform;
  document.getElementById("contentType").value = item.type;
  document.getElementById("datePosted").value = item.date;
  document.getElementById("views7").value = item.views7;
  document.getElementById("views14").value = item.views14;
  document.getElementById("views30").value = item.views30;
  document.getElementById("views60").value = item.views60;
  document.getElementById("views90").value = item.views90;
  document.getElementById("views180").value = item.views180;
  document.getElementById("views365").value = item.views365;
  document.getElementById("likes").value = item.likes;
  document.getElementById("comments").value = item.comments;
  document.getElementById("shares").value = item.shares;
  document.getElementById("contentNotes").value = item.notes;

  document.getElementById("contentFormSubmit").textContent = "Save Changes";
  document.getElementById("contentCancelBtn").classList.remove("hidden");
  editState.contentIndex = index;
  document.querySelector(".tab-btn[data-tab='content']").click();
}

function editWorkout(index) {
  const item = data.workouts[index];
  if (!item) return;

  document.getElementById("workoutDate").value = item.date;
  document.getElementById("workoutTemplate").value = item.template;
  document.getElementById("workoutLocation").value = item.location;
  document.getElementById("workoutNotes").value = item.notes || item.details || "";
  document.getElementById("completed").value = item.completed;
  document.getElementById("energy").value = item.energy;
  renderWorkoutExerciseFields(item.template, item.exercises || []);

  document.getElementById("workoutFormSubmit").textContent = "Save Changes";
  document.getElementById("workoutCancelBtn").classList.remove("hidden");
  editState.workoutIndex = index;
  document.querySelector(".tab-btn[data-tab='workouts']").click();
}

function deleteContent(index) {
  data.content.splice(index, 1);
  saveData();
  resetContentForm();
  renderAll();
}

function deleteWorkout(index) {
  data.workouts.splice(index, 1);
  saveData();
  renderAll();
}

document.getElementById("contentForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const entry = {
    title: document.getElementById("videoTitle").value,
    platform: document.getElementById("platform").value,
    type: document.getElementById("contentType").value,
    date: document.getElementById("datePosted").value,
    views7: numberValue("views7"),
    views14: numberValue("views14"),
    views30: numberValue("views30"),
    views60: numberValue("views60"),
    views90: numberValue("views90"),
    views180: numberValue("views180"),
    views365: numberValue("views365"),
    likes: numberValue("likes"),
    comments: numberValue("comments"),
    shares: numberValue("shares"),
    notes: document.getElementById("contentNotes").value
  };

  if (editState.contentIndex !== null) {
    data.content[editState.contentIndex] = entry;
  } else {
    data.content.push(entry);
  }

  saveData();
  resetContentForm();
  renderAll();
});

document.getElementById("workoutForm").addEventListener("submit", function(event) {
  event.preventDefault();

  const exercises = gatherWorkoutExercises();
  const entry = {
    date: document.getElementById("workoutDate").value,
    template: document.getElementById("workoutTemplate").value,
    location: document.getElementById("workoutLocation").value,
    exercises,
    notes: document.getElementById("workoutNotes").value,
    completed: document.getElementById("completed").value,
    energy: document.getElementById("energy").value
  };

  if (editState.workoutIndex !== null) {
    data.workouts[editState.workoutIndex] = entry;
  } else {
    data.workouts.push(entry);
  }

  saveData();
  resetWorkoutForm();
  renderAll();
});

document.querySelectorAll(".tab-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    document.querySelectorAll(".tab-section").forEach(section => section.classList.remove("active"));

    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

document.getElementById("contentCancelBtn").addEventListener("click", resetContentForm);
document.getElementById("workoutCancelBtn").addEventListener("click", resetWorkoutForm);
document.getElementById("workoutTemplate").addEventListener("change", function() {
  renderWorkoutExerciseFields(this.value);
  populateExercisePool();
});
document.getElementById("addExerciseFromPoolBtn").addEventListener("click", addExerciseFromPool);
document.getElementById("dailyReviewBtn").addEventListener("click", () => renderPeriodReview("daily"));
document.getElementById("weeklyReviewBtn").addEventListener("click", () => renderPeriodReview("weekly"));
document.getElementById("monthlyReviewBtn").addEventListener("click", () => renderPeriodReview("monthly"));
document.getElementById("platformFilter").addEventListener("change", renderContent);

document.getElementById("chatForm").addEventListener("submit", function(event) {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const value = input.value.trim();
  if (!value) return;
  addChatMessage(value, "user");
  const reply = generateBotReply(value);
  addChatMessage(reply, "bot");
  input.value = "";
});

document.getElementById("exportDataBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "content-habit-tracker-data.json";
  link.click();
});

loadData();
populateExercisePool();
renderAll();
