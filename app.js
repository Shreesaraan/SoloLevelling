(() => {
  "use strict";

  const STORAGE_KEY = "sololevelling_os_v2";
  const SLOT_ORDER = ["Morning", "Afternoon", "Evening", "Night", "Others"];

  const LEVELS = [
    { level: 1, name: "Initiate", minXp: 0 },
    { level: 2, name: "Contender", minXp: 250 },
    { level: 3, name: "Disciplined", minXp: 600 },
    { level: 4, name: "Operator", minXp: 1100 },
    { level: 5, name: "Vanguard", minXp: 1750 },
    { level: 6, name: "Relentless", minXp: 2550 },
    { level: 7, name: "Architect", minXp: 3500 },
    { level: 8, name: "Exemplar", minXp: 4650 },
    { level: 9, name: "Sovereign", minXp: 6000 },
    { level: 10, name: "Apex", minXp: 7600 }
  ];

  function localDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function shiftDateKey(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return localDateKey(d);
  }

  function uid(prefix = "id") {
    return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildDemoState() {
    const today = localDateKey();

    return {
      profile: {
        name: "You",
        xp: 0,
        calorieTarget: 2200,
        proteinTarget: 150,
        carbsTarget: 220,
        fatTarget: 70
      },
      aiSettings: {
        endpoint: "https://api.openai.com/v1/chat/completions",
        model: "gpt-4o-mini",
        apiKey: ""
      },
      habits: [
        {
          id: "h_wakeup",
          title: "Wake up before 6",
          category: "Mindset",
          slot: "Morning",
          xp: 30,
          why: "Win the first hour of the day before distractions start.",
          logs: {}
        },
        {
          id: "h_water_500",
          title: "Drink 500 ml water",
          category: "Nutrition",
          slot: "Morning",
          xp: 15,
          why: "Rehydrates immediately after sleep and sharpens alertness.",
          logs: {}
        },
        {
          id: "h_run",
          title: "Run",
          category: "Fitness",
          slot: "Morning",
          xp: 40,
          why: "Builds aerobic engine, stamina, and mental toughness.",
          logs: {}
        },
        {
          id: "h_exercise",
          title: "Exercise",
          category: "Fitness",
          slot: "Evening",
          xp: 40,
          why: "Strength and conditioning compound physical resilience.",
          logs: {}
        },
        {
          id: "h_read",
          title: "Read",
          category: "Mindset",
          slot: "Night",
          xp: 25,
          why: "Daily knowledge intake compounds clarity and focus.",
          logs: {}
        },
        {
          id: "h_bed11",
          title: "Bed before 11",
          category: "Mindset",
          slot: "Night",
          xp: 30,
          why: "Protects deep recovery so 6 AM wake-up stays effortless.",
          logs: {}
        },
        {
          id: "h_nomobile",
          title: "No mobile after 10:30",
          category: "Focus",
          slot: "Night",
          xp: 30,
          why: "Cuts blue light and late-night scrolling before sleep.",
          logs: {}
        },
        {
          id: "h_screentime",
          title: "Mobile Screen time less than 4 hrs",
          category: "Focus",
          slot: "Others",
          xp: 35,
          why: "Reclaims hours of attention for real-life leveling.",
          logs: {}
        },
        {
          id: "h_steps",
          title: "10000 steps",
          category: "Fitness",
          slot: "Others",
          xp: 35,
          why: "Maintains high baseline daily movement and energy burn.",
          logs: {}
        }
      ],
      planByDate: {
        [today]: [
          {
            id: "p_wake",
            slot: "Morning",
            title: "Wake up before 6",
            why: "Starts the day ahead of schedule with zero snooze.",
            category: "Mindset",
            xp: 30,
            done: false
          },
          {
            id: "p_water_am",
            slot: "Morning",
            title: "Drink 500 ml water",
            why: "Clears morning fog and kickstarts hydration.",
            category: "Nutrition",
            xp: 15,
            done: false
          },
          {
            id: "p_meal1",
            slot: "Morning",
            title: "Meal 1",
            why: "Clean morning fuel for energy and training.",
            category: "Nutrition",
            xp: 15,
            done: false
          },
          {
            id: "p_run",
            slot: "Morning",
            title: "Run",
            why: "Morning cardio locks in momentum early.",
            category: "Fitness",
            xp: 40,
            done: false
          },
          {
            id: "p_meal2",
            slot: "Afternoon",
            title: "Meal 2",
            why: "Balanced midday nutrition to prevent afternoon crash.",
            category: "Nutrition",
            xp: 15,
            done: false
          },
          {
            id: "p_meal3",
            slot: "Evening",
            title: "Meal 3",
            why: "Fuel up cleanly for evening training.",
            category: "Nutrition",
            xp: 15,
            done: false
          },
          {
            id: "p_exercise",
            slot: "Evening",
            title: "Exercise",
            why: "Strength and conditioning rep for daily progression.",
            category: "Fitness",
            xp: 40,
            done: false
          },
          {
            id: "p_meal4",
            slot: "Night",
            title: "Meal 4",
            why: "Light, protein-rich dinner for overnight recovery.",
            category: "Nutrition",
            xp: 15,
            done: false
          },
          {
            id: "p_read",
            slot: "Night",
            title: "Read",
            why: "Wind down off screens while sharpening your mind.",
            category: "Mindset",
            xp: 25,
            done: false
          },
          {
            id: "p_nomobile",
            slot: "Night",
            title: "No mobile after 10:30",
            why: "Disconnect completely 30 minutes before sleep.",
            category: "Focus",
            xp: 30,
            done: false
          },
          {
            id: "p_bed11",
            slot: "Night",
            title: "Bed before 11",
            why: "Non-negotiable sleep window to hit tomorrow's 6 AM alarm.",
            category: "Mindset",
            xp: 30,
            done: false
          },
          {
            id: "p_water_2hr",
            slot: "Others",
            title: "Water reminder every 2 hr",
            why: "Steady hydration every 2 hours keeps focus and stamina steady.",
            category: "Nutrition",
            xp: 40,
            done: false,
            subchecks: [
              { id: "g1", label: "Glass 1 • 6 AM", done: false },
              { id: "g2", label: "Glass 2 • 8 AM", done: false },
              { id: "g3", label: "Glass 3 • 10 AM", done: false },
              { id: "g4", label: "Glass 4 • 12 PM", done: false },
              { id: "g5", label: "Glass 5 • 2 PM", done: false },
              { id: "g6", label: "Glass 6 • 4 PM", done: false },
              { id: "g7", label: "Glass 7 • 6 PM", done: false },
              { id: "g8", label: "Glass 8 • 8 PM", done: false }
            ]
          },
          {
            id: "p_screentime",
            slot: "Others",
            title: "Mobile Screen time less than 4 hrs",
            why: "Keeps attention on real-world quests instead of feeds.",
            category: "Focus",
            xp: 35,
            done: false
          },
          {
            id: "p_steps",
            slot: "Others",
            title: "10000 steps",
            why: "Daily baseline activity target.",
            category: "Fitness",
            xp: 35,
            done: false
          }
        ]
      },
      goals: [
        {
          id: "g_1",
          title: "30-Day SoloLevelling Protocol",
          category: "Mindset",
          targetDate: shiftDateKey(-30),
          milestones: [
            { id: "m_1", text: "7 consecutive days waking up before 6 AM", done: false },
            { id: "m_2", text: "7 consecutive days under 4 hrs screen time", done: false },
            { id: "m_3", text: "Reach Level 5 (Vanguard)", done: false }
          ]
        },
        {
          id: "g_2",
          title: "10,000 Steps & Daily Training",
          category: "Fitness",
          targetDate: shiftDateKey(-60),
          milestones: [
            { id: "m_4", text: "Hit 10,000 steps for 14 days", done: false },
            { id: "m_5", text: "Complete 20 morning runs", done: false },
            { id: "m_6", text: "Hit 8 glasses of water for 14 days", done: false }
          ]
        }
      ],
      focusByDate: {},
      detoxLogs: [],
      mealsByDate: {},
      workouts: [],
      postureLogs: [],
      reflectionsByDate: {},
      coachMessages: [
        {
          role: "coach",
          text: "System initialized at Level 1 (0 XP). Your daily protocol is loaded across Morning, Afternoon, Evening, Night, and Others. Check off your first morning quest to begin."
        }
      ]
    };
  }

  function buildBlankState() {
    return {
      profile: {
        name: "You",
        xp: 0,
        calorieTarget: 2200,
        proteinTarget: 150,
        carbsTarget: 220,
        fatTarget: 70
      },
      aiSettings: {
        endpoint: "https://api.openai.com/v1/chat/completions",
        model: "gpt-4o-mini",
        apiKey: ""
      },
      habits: [],
      planByDate: { [localDateKey()]: [] },
      goals: [],
      focusByDate: {},
      detoxLogs: [],
      mealsByDate: {},
      workouts: [],
      postureLogs: [],
      reflectionsByDate: {},
      coachMessages: [
        {
          role: "coach",
          text: "Clean slate ready. Add 2–4 core habits and one 90-day goal to start generating personalized critiques and XP."
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDemoState();
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch {
      return buildDemoState();
    }
  }

  function normalizeState(s) {
    const base = buildBlankState();
    return {
      ...base,
      ...s,
      profile: { ...base.profile, ...(s.profile || {}) },
      aiSettings: { ...base.aiSettings, ...(s.aiSettings || {}) },
      habits: Array.isArray(s.habits) ? s.habits : [],
      planByDate: s.planByDate && typeof s.planByDate === "object" ? s.planByDate : {},
      goals: Array.isArray(s.goals) ? s.goals : [],
      focusByDate: s.focusByDate && typeof s.focusByDate === "object" ? s.focusByDate : {},
      detoxLogs: Array.isArray(s.detoxLogs) ? s.detoxLogs : [],
      mealsByDate: s.mealsByDate && typeof s.mealsByDate === "object" ? s.mealsByDate : {},
      workouts: Array.isArray(s.workouts) ? s.workouts : [],
      postureLogs: Array.isArray(s.postureLogs) ? s.postureLogs : [],
      reflectionsByDate: s.reflectionsByDate && typeof s.reflectionsByDate === "object" ? s.reflectionsByDate : {},
      coachMessages: Array.isArray(s.coachMessages) && s.coachMessages.length ? s.coachMessages : base.coachMessages
    };
  }

  let state = loadState();
  let currentView = "dashboard";

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getLevelInfo(xp) {
    let current = LEVELS[0];
    let next = LEVELS[1];
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].minXp) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const span = next ? next.minXp - current.minXp : 1;
    const progressPct = next ? Math.min(100, Math.round(((xp - current.minXp) / span) * 100)) : 100;
    const xpRemaining = next ? Math.max(0, next.minXp - xp) : 0;
    return { current, next, progressPct, xpRemaining };
  }

  function addXp(amount, reason) {
    const prevLevel = getLevelInfo(state.profile.xp).current.level;
    state.profile.xp = Math.max(0, state.profile.xp + amount);
    const newLevel = getLevelInfo(state.profile.xp).current;
    saveState();
    if (amount > 0 && reason) {
      toast(`+${amount} XP • ${reason}`);
    }
    if (newLevel.level > prevLevel) {
      toast(`LEVEL UP! You reached Level ${newLevel.level}: ${newLevel.name}`);
    }
  }

  function getHabitStreak(habit) {
    const logs = habit.logs || {};
    let streak = 0;
    const todayDone = Boolean(logs[localDateKey()]);
    let offset = todayDone ? 0 : 1;
    while (logs[shiftDateKey(offset)]) {
      streak++;
      offset++;
    }
    return streak;
  }

  function getTodayPlan() {
    const today = localDateKey();
    if (!Array.isArray(state.planByDate[today])) {
      // Carry template structure forward if new day has no plan yet
      const keys = Object.keys(state.planByDate).sort();
      const lastKey = keys[keys.length - 1];
      if (lastKey && Array.isArray(state.planByDate[lastKey]) && state.planByDate[lastKey].length) {
        state.planByDate[today] = state.planByDate[lastKey].map((item) => ({
          ...item,
          id: uid("p"),
          done: false,
          subchecks: Array.isArray(item.subchecks)
            ? item.subchecks.map((sc) => ({ ...sc, done: false }))
            : undefined
        }));
        saveState();
      } else {
        state.planByDate[today] = [];
      }
    }
    return state.planByDate[today];
  }

  function getDayCompletionRate(dateKey) {
    const habitsTotal = state.habits.length;
    const habitsDone = state.habits.filter((h) => h.logs && h.logs[dateKey]).length;
    const plan = state.planByDate[dateKey] || [];
    const total = habitsTotal + plan.length;
    if (total === 0) return 0;
    const done = habitsDone + plan.filter((p) => p.done).length;
    return Math.round((done / total) * 100);
  }

  function toast(message) {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  // Navigation
  const VIEW_TITLES = {
    dashboard: "Command Center",
    habits: "Habits & Streaks",
    goals: "Goals & Roadmap",
    focus: "Focus & Detox",
    body: "Body & Fuel",
    coach: "AI Coach & Critique",
    settings: "Settings & Backup"
  };

  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(`view-${view}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    document.getElementById("pageTitle").textContent = VIEW_TITLES[view] || "SoloLevelling";
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
  }

  // Modal Helper
  function openModal(title, htmlContent, onBind) {
    const backdrop = document.getElementById("modalBackdrop");
    document.getElementById("modalTitle").textContent = title;
    const body = document.getElementById("modalBody");
    body.innerHTML = htmlContent;
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    if (onBind) onBind(body, closeModal);
  }

  function closeModal() {
    const backdrop = document.getElementById("modalBackdrop");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  // Modals: New Habit / Edit Habit
  function showHabitModal(existing = null) {
    const isEdit = Boolean(existing);
    openModal(
      isEdit ? "Edit Habit" : "Create New Habit",
      `
      <form id="habitForm" class="stack-form">
        <div>
          <label class="field-label">Habit Title</label>
          <input class="input" name="title" required placeholder="e.g., 30m Zone 2 Cardio" value="${escapeHtml(existing?.title || "")}" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Category</label>
            <select class="input" name="category">
              ${["Mindset", "Fitness", "Focus", "Nutrition", "Social"]
                .map((c) => `<option value="${c}" ${existing?.category === c ? "selected" : ""}>${c}</option>`)
                .join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Preferred Slot</label>
            <select class="input" name="slot">
              ${SLOT_ORDER
                .map((s) => `<option value="${s}" ${existing?.slot === s ? "selected" : ""}>${s}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <div>
          <label class="field-label">Why This Matters (Discipline Cue)</label>
          <input class="input" name="why" placeholder="e.g., Builds cardiovascular base and clears stress" value="${escapeHtml(existing?.why || "")}" />
        </div>
        <div>
          <label class="field-label">XP Value</label>
          <input class="input" type="number" name="xp" min="5" max="150" value="${existing?.xp || 25}" />
        </div>
        <button class="btn btn-primary" type="submit">${isEdit ? "Save Changes" : "Add Habit"}</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#habitForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const payload = {
            title: fd.get("title").toString().trim(),
            category: fd.get("category").toString(),
            slot: fd.get("slot").toString(),
            why: fd.get("why").toString().trim() || "Consistent daily repetition compounds results.",
            xp: Math.max(5, Math.min(150, Number(fd.get("xp")) || 25))
          };
          if (!payload.title) return;
          if (isEdit) {
            Object.assign(existing, payload);
            toast("Habit updated");
          } else {
            state.habits.push({ id: uid("h"), ...payload, logs: {} });
            toast("Habit added to your arsenal");
          }
          saveState();
          renderAll();
          close();
        });
      }
    );
  }

  function showPlanTaskModal() {
    openModal(
      "Add Daily Protocol Slot",
      `
      <form id="planSlotForm" class="stack-form">
        <div>
          <label class="field-label">Action Title</label>
          <input class="input" name="title" required placeholder="e.g., 20m Reading Non-Fiction" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Time Block</label>
            <select class="input" name="slot">
              ${SLOT_ORDER.map((s) => `<option value="${s}">${s}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Category</label>
            <select class="input" name="category">
              <option value="Focus">Focus</option>
              <option value="Mindset">Mindset</option>
              <option value="Fitness">Fitness</option>
              <option value="Nutrition">Nutrition</option>
              <option value="Social">Social</option>
            </select>
          </div>
        </div>
        <div>
          <label class="field-label">Why This Matters</label>
          <input class="input" name="why" placeholder="Explicit benefit to keep motivation grounded" />
        </div>
        <div>
          <label class="field-label">XP Reward</label>
          <input class="input" type="number" name="xp" min="5" max="100" value="25" />
        </div>
        <button class="btn btn-primary" type="submit">Add to Today's Timeline</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#planSlotForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const plan = getTodayPlan();
          plan.push({
            id: uid("p"),
            title: fd.get("title").toString().trim(),
            slot: fd.get("slot").toString(),
            category: fd.get("category").toString(),
            why: fd.get("why").toString().trim() || "Intentional structure beats willpower.",
            xp: Math.max(5, Math.min(100, Number(fd.get("xp")) || 25)),
            done: false
          });
          saveState();
          renderAll();
          toast("Added to today's protocol");
          close();
        });
      }
    );
  }

  function showGoalModal() {
    openModal(
      "Create Goal & Milestones",
      `
      <form id="goalForm" class="stack-form">
        <div>
          <label class="field-label">Goal Outcome</label>
          <input class="input" name="title" required placeholder="e.g., Run 10K under 50 minutes" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Category</label>
            <select class="input" name="category">
              <option value="Fitness">Fitness</option>
              <option value="Focus">Focus</option>
              <option value="Mindset">Mindset</option>
              <option value="Nutrition">Nutrition</option>
              <option value="Social">Social</option>
            </select>
          </div>
          <div>
            <label class="field-label">Target Date</label>
            <input class="input" type="date" name="targetDate" value="${shiftDateKey(-60)}" />
          </div>
        </div>
        <div>
          <label class="field-label">Milestones (one per line)</label>
          <textarea class="input" name="milestones" rows="4" placeholder="Complete 5K without stopping&#10;Hit 25km weekly mileage&#10;Run sub-50m time trial"></textarea>
        </div>
        <button class="btn btn-primary" type="submit">Create Goal</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#goalForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const lines = fd
            .get("milestones")
            .toString()
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          state.goals.push({
            id: uid("g"),
            title: fd.get("title").toString().trim(),
            category: fd.get("category").toString(),
            targetDate: fd.get("targetDate").toString(),
            milestones: (lines.length ? lines : ["Define first concrete checkpoint"]).map((text) => ({
              id: uid("m"),
              text,
              done: false
            }))
          });
          saveState();
          renderAll();
          toast("Goal created");
          close();
        });
      }
    );
  }

  function showMealModal() {
    openModal(
      "Log Meal & Macros",
      `
      <form id="mealForm" class="stack-form">
        <div>
          <label class="field-label">Meal Description</label>
          <input class="input" name="name" required placeholder="e.g., Chicken bowl + rice + veggies" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Calories (kcal)</label>
            <input class="input" type="number" name="calories" min="0" required value="550" />
          </div>
          <div>
            <label class="field-label">Protein (g)</label>
            <input class="input" type="number" name="protein" min="0" required value="42" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Carbs (g)</label>
            <input class="input" type="number" name="carbs" min="0" value="55" />
          </div>
          <div>
            <label class="field-label">Fat (g)</label>
            <input class="input" type="number" name="fat" min="0" value="14" />
          </div>
        </div>
        <button class="btn btn-primary" type="submit">Log Meal (+15 XP)</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#mealForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const today = localDateKey();
          if (!Array.isArray(state.mealsByDate[today])) state.mealsByDate[today] = [];
          state.mealsByDate[today].push({
            id: uid("meal"),
            name: fd.get("name").toString().trim(),
            calories: Number(fd.get("calories")) || 0,
            protein: Number(fd.get("protein")) || 0,
            carbs: Number(fd.get("carbs")) || 0,
            fat: Number(fd.get("fat")) || 0,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          });
          addXp(15, "Meal logged");
          renderAll();
          close();
        });
      }
    );
  }

  function showWorkoutModal() {
    openModal(
      "Log Workout Session",
      `
      <form id="workoutForm" class="stack-form">
        <div>
          <label class="field-label">Session / Exercise</label>
          <input class="input" name="name" required placeholder="e.g., Upper Push — Bench + OHP + Dips" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Volume / Sets &amp; Reps</label>
            <input class="input" name="detail" required placeholder="e.g., 4x8 @ 70kg • 45m" />
          </div>
          <div>
            <label class="field-label">Intensity (1-10)</label>
            <input class="input" type="number" name="rpe" min="1" max="10" value="8" />
          </div>
        </div>
        <button class="btn btn-primary" type="submit">Log Workout (+45 XP)</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#workoutForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          state.workouts.unshift({
            id: uid("wo"),
            date: localDateKey(),
            name: fd.get("name").toString().trim(),
            detail: fd.get("detail").toString().trim(),
            rpe: Number(fd.get("rpe")) || 8
          });
          addXp(45, "Workout logged");
          renderAll();
          close();
        });
      }
    );
  }

  function showEveningCritiqueModal() {
    const today = localDateKey();
    const existing = state.reflectionsByDate[today] || { discipline: 7, win: "", friction: "" };
    openModal(
      "Evening Self-Critique",
      `
      <form id="critiqueModalForm" class="stack-form">
        <div>
          <label class="field-label">Discipline Rating Today (1-10)</label>
          <input class="input" type="number" name="discipline" min="1" max="10" value="${existing.discipline}" />
        </div>
        <div>
          <label class="field-label">Biggest Win Today</label>
          <input class="input" name="win" required placeholder="What did you execute even when you didn't feel like it?" value="${escapeHtml(existing.win)}" />
        </div>
        <div>
          <label class="field-label">Main Friction / Excuse to Eliminate Tomorrow</label>
          <input class="input" name="friction" required placeholder="Where did focus leak or discipline slip?" value="${escapeHtml(existing.friction)}" />
        </div>
        <button class="btn btn-primary" type="submit">Save Critique (+30 XP)</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#critiqueModalForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const alreadyLogged = Boolean(state.reflectionsByDate[today]);
          state.reflectionsByDate[today] = {
            discipline: Number(fd.get("discipline")) || 7,
            win: fd.get("win").toString().trim(),
            friction: fd.get("friction").toString().trim()
          };
          if (!alreadyLogged) {
            addXp(30, "Evening critique logged");
          } else {
            saveState();
            toast("Evening critique updated");
          }
          renderAll();
          close();
        });
      }
    );
  }

  // Actions: Toggle Habit & Plan
  function toggleHabitToday(habitId) {
    const habit = state.habits.find((h) => h.id === habitId);
    if (!habit) return;
    if (!habit.logs) habit.logs = {};
    const today = localDateKey();
    if (habit.logs[today]) {
      delete habit.logs[today];
      addXp(-habit.xp);
    } else {
      habit.logs[today] = true;
      addXp(habit.xp, habit.title);
    }
    saveState();
    renderAll();
  }

  function togglePlanItem(planId) {
    const plan = getTodayPlan();
    const item = plan.find((p) => p.id === planId);
    if (!item) return;
    if (Array.isArray(item.subchecks) && item.subchecks.length) {
      const targetDone = !item.done;
      const prevChecked = item.subchecks.filter((s) => s.done).length;
      item.subchecks.forEach((s) => {
        s.done = targetDone;
      });
      item.done = targetDone;
      const delta = (targetDone ? item.subchecks.length - prevChecked : -prevChecked) * 5;
      if (delta !== 0) addXp(delta, targetDone ? `${item.title} completed` : null);
    } else {
      item.done = !item.done;
      addXp(item.done ? item.xp : -item.xp, item.done ? item.title : null);
    }
    saveState();
    renderAll();
  }

  function toggleSubcheck(planId, subId) {
    const plan = getTodayPlan();
    const item = plan.find((p) => p.id === planId);
    if (!item || !Array.isArray(item.subchecks)) return;
    const sub = item.subchecks.find((s) => s.id === subId);
    if (!sub) return;
    sub.done = !sub.done;
    item.done = item.subchecks.every((s) => s.done);
    addXp(sub.done ? 5 : -5, sub.done ? `${sub.label} logged` : null);
    saveState();
    renderAll();
  }

  function deletePlanItem(planId) {
    const today = localDateKey();
    state.planByDate[today] = getTodayPlan().filter((p) => p.id !== planId);
    saveState();
    renderAll();
  }

  function regenerateAiPlan() {
    const today = localDateKey();
    const existing = getTodayPlan();
    const completed = existing.filter((p) => p.done);

    // Find weakest habit category from last 7 days
    const catScores = {};
    state.habits.forEach((h) => {
      let hits = 0;
      for (let i = 0; i < 7; i++) {
        if (h.logs && h.logs[shiftDateKey(i)]) hits++;
      }
      catScores[h.category] = (catScores[h.category] || 0) + hits;
    });
    const sortedCats = Object.entries(catScores).sort((a, b) => a[1] - b[1]);
    const focusCat = sortedCats[0]?.[0] || "Focus";

    const suggestions = [
      {
        slot: "Morning",
        title: "2-Min Posture & Cold Water Reset",
        why: "Breaks inertia immediately upon waking without relying on mood.",
        category: "Mindset",
        xp: 20
      },
      {
        slot: "Morning",
        title: `Protect 45m Sprint (${focusCat} Priority)`,
        why: `Your ${focusCat} logs trailed this week — front-loading one focused rep restores momentum.`,
        category: focusCat,
        xp: 35
      },
      {
        slot: "Afternoon",
        title: "No-Scroll Walk + Protein Check",
        why: "Prevents the 3 PM energy crash and stabilizes evening appetite.",
        category: "Nutrition",
        xp: 25
      },
      {
        slot: "Evening",
        title: "Evening Critique + Next-Day Top 1",
        why: "Eliminates tomorrow's morning ambiguity.",
        category: "Mindset",
        xp: 25
      }
    ];

    const completedTitles = new Set(completed.map((c) => c.title));
    const fresh = suggestions
      .filter((s) => !completedTitles.has(s.title))
      .map((s) => ({ id: uid("p"), ...s, done: false }));

    state.planByDate[today] = [...completed, ...fresh];
    saveState();
    renderAll();
    toast(`Daily protocol refreshed (focusing on ${focusCat})`);
  }

  // Offline Critique Engine + Optional BYOK LLM
  function buildCoachContextSummary() {
    const today = localDateKey();
    const rate = getDayCompletionRate(today);
    const levelInfo = getLevelInfo(state.profile.xp);
    const meals = state.mealsByDate[today] || [];
    const totalCal = meals.reduce((a, m) => a + m.calories, 0);
    const totalProt = meals.reduce((a, m) => a + m.protein, 0);
    const focusMins = state.focusByDate[today] || 0;
    const habitLines = state.habits.map(
      (h) => `- ${h.title} (${h.category}): streak ${getHabitStreak(h)}d, doneToday=${Boolean(h.logs?.[today])}`
    );
    return {
      today,
      rate,
      level: levelInfo.current,
      xp: state.profile.xp,
      totalCal,
      totalProt,
      focusMins,
      habitsCount: state.habits.length,
      habitLines: habitLines.join("\n"),
      latestReflection: state.reflectionsByDate[today] || null
    };
  }

  function generateOfflineAudit() {
    const ctx = buildCoachContextSummary();
    const today = ctx.today;
    const doneToday = state.habits.filter((h) => h.logs && h.logs[today]).length;
    const pendingHabits = state.habits.filter((h) => !(h.logs && h.logs[today]));
    const bestStreak = state.habits.reduce((max, h) => Math.max(max, getHabitStreak(h)), 0);

    let verdict = "";
    if (state.habits.length === 0) {
      verdict = "You currently have 0 habits configured. Pick 3 non-negotiable daily reps so consistency can be measured.";
    } else if (ctx.rate >= 80) {
      verdict = `Strong execution (${ctx.rate}% locked in today). Your best active streak is ${bestStreak} days. Don't coast—close out your evening shutdown cleanly.`;
    } else if (ctx.rate >= 40) {
      verdict = `Solid start (${ctx.rate}% today, ${doneToday}/${ctx.habitsCount} habits), but mid-day drift is still open. Pick ONE pending item and finish it in the next 20 minutes.`;
    } else {
      verdict = `Low traction so far today (${ctx.rate}%). Avoid trying to fix the whole week at once—execute one 10-minute Focus or Fitness win right now to flip momentum.`;
    }

    const leaks = [];
    if (pendingHabits.length > 0) {
      leaks.push(`Unchecked today: ${pendingHabits.slice(0, 3).map((h) => h.title).join(", ")}.`);
    }
    if (ctx.focusMins < 25) {
      leaks.push(`Only ${ctx.focusMins}m of deep focus logged today—run at least one 25m sprint.`);
    }
    if (ctx.totalProt < state.profile.proteinTarget * 0.5) {
      leaks.push(`Protein intake is at ${ctx.totalProt}g vs ${state.profile.proteinTarget}g target.`);
    }
    if (!ctx.latestReflection) {
      leaks.push("No Evening Critique logged yet today.");
    }
    if (leaks.length === 0) {
      leaks.push("No major leaks detected today. Keep protecting sleep and tomorrow's first hour.");
    }

    const nextMove = pendingHabits[0]
      ? `Execute "${pendingHabits[0].title}" right now (+${pendingHabits[0].xp} XP).`
      : ctx.focusMins < 25
      ? "Open Focus & Detox and complete one 25-minute deep work sprint."
      : "Log your Evening Critique to lock in today's lessons.";

    return { verdict, leaks, nextMove };
  }

  function generateOfflineReply(userPrompt) {
    const q = userPrompt.toLowerCase();
    const audit = generateOfflineAudit();
    const ctx = buildCoachContextSummary();

    if (q.includes("critique") || q.includes("audit") || q.includes("how am i")) {
      return `${audit.verdict}\n\nFriction points:\n• ${audit.leaks.join("\n• ")}\n\nNext move: ${audit.nextMove}`;
    }
    if (q.includes("focus") || q.includes("procrastinat") || q.includes("scroll") || q.includes("distract")) {
      return `Right now you've logged ${ctx.focusMins}m of focus today. Shrink the activation threshold: set a 10-minute timer in Focus & Detox, write one concrete deliverable, and if you feel the urge to scroll, pay the 20 push-up tax first.`;
    }
    if (q.includes("protein") || q.includes("diet") || q.includes("food") || q.includes("calor")) {
      return `Fuel check: ${ctx.totalCal} / ${state.profile.calorieTarget} kcal and ${ctx.totalProt}g / ${state.profile.proteinTarget}g protein logged today. Front-load 40g protein in your next meal to hit target effortlessly.`;
    }
    return `Level ${ctx.level.level} (${ctx.level.name}) • ${ctx.rate}% daily completion.\n\nDirect recommendation: ${audit.nextMove}\n\nIf you want full conversational LLM responses here, you can optionally paste an OpenAI-compatible API key in Settings.`;
  }

  async function handleCoachChatSubmit(text) {
    state.coachMessages.push({ role: "user", text });
    saveState();
    renderCoach();

    const { apiKey, endpoint, model } = state.aiSettings;
    if (apiKey && endpoint) {
      const ctx = buildCoachContextSummary();
      state.coachMessages.push({ role: "coach", text: "Analyzing your logs..." });
      renderCoach();
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: model || "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: `You are Critique, a direct, high-accountability personal discipline coach. Be concise, honest, and actionable. User metrics today (${ctx.today}): Level ${ctx.level.level} (${ctx.level.name}), ${ctx.xp} XP, Daily Completion ${ctx.rate}%, Focus ${ctx.focusMins}m, Fuel ${ctx.totalCal} kcal / ${ctx.totalProt}g protein.\nHabits:\n${ctx.habitLines}`
              },
              { role: "user", content: text }
            ]
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const reply = data?.choices?.[0]?.message?.content?.trim() || generateOfflineReply(text);
        state.coachMessages[state.coachMessages.length - 1] = { role: "coach", text: reply };
      } catch (err) {
        state.coachMessages[state.coachMessages.length - 1] = {
          role: "coach",
          text: `(Live AI endpoint error: ${err.message} — falling back to offline coach)\n\n${generateOfflineReply(text)}`
        };
      }
    } else {
      state.coachMessages.push({ role: "coach", text: generateOfflineReply(text) });
    }
    saveState();
    renderCoach();
  }

  // Focus Timer & Box Breathing
  let timerDurationSec = 25 * 60;
  let timerRemainingSec = 25 * 60;
  let timerInterval = null;

  function updateTimerDisplay() {
    const mins = String(Math.floor(timerRemainingSec / 60)).padStart(2, "0");
    const secs = String(timerRemainingSec % 60).padStart(2, "0");
    document.getElementById("focusTimerDisplay").textContent = `${mins}:${secs}`;
  }

  function startFocusTimer() {
    if (timerInterval) return;
    document.getElementById("startTimerBtn").disabled = true;
    document.getElementById("pauseTimerBtn").disabled = false;
    timerInterval = setInterval(() => {
      timerRemainingSec--;
      updateTimerDisplay();
      if (timerRemainingSec <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("startTimerBtn").disabled = false;
        document.getElementById("pauseTimerBtn").disabled = true;
        const minsEarned = Math.max(1, Math.round(timerDurationSec / 60));
        const today = localDateKey();
        state.focusByDate[today] = (state.focusByDate[today] || 0) + minsEarned;
        const xpEarned = Math.max(15, minsEarned * 2);
        addXp(xpEarned, `${minsEarned}m Deep Focus completed`);
        timerRemainingSec = timerDurationSec;
        updateTimerDisplay();
        renderAll();
      }
    }, 1000);
  }

  function pauseFocusTimer() {
    if (!timerInterval) return;
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById("startTimerBtn").disabled = false;
    document.getElementById("pauseTimerBtn").disabled = true;
  }

  function resetFocusTimer() {
    pauseFocusTimer();
    timerRemainingSec = timerDurationSec;
    updateTimerDisplay();
  }

  let breathInterval = null;
  let breathStep = 0;
  const BREATH_PHASES = [
    { label: "Inhale (4s)", cls: "inhale" },
    { label: "Hold (4s)", cls: "hold" },
    { label: "Exhale (4s)", cls: "exhale" },
    { label: "Hold (4s)", cls: "exhale" }
  ];

  function toggleBreathing() {
    const orb = document.getElementById("breathOrb");
    const label = document.getElementById("breathPhaseText");
    const btn = document.getElementById("toggleBreathBtn");

    if (breathInterval) {
      clearInterval(breathInterval);
      breathInterval = null;
      orb.className = "breath-orb";
      label.textContent = "Ready";
      btn.textContent = "Start Pacer";
      return;
    }

    const applyPhase = () => {
      const phase = BREATH_PHASES[breathStep % BREATH_PHASES.length];
      orb.className = `breath-orb ${phase.cls}`;
      label.textContent = phase.label;
      breathStep++;
    };
    breathStep = 0;
    applyPhase();
    btn.textContent = "Stop Pacer";
    breathInterval = setInterval(applyPhase, 4000);
  }

  // Renderers
  function renderSidebarAndHeader() {
    const levelInfo = getLevelInfo(state.profile.xp);
    const bestStreak = state.habits.reduce((m, h) => Math.max(m, getHabitStreak(h)), 0);

    document.getElementById("sidebarLevelBadge").textContent = `LVL ${levelInfo.current.level}`;
    document.getElementById("sidebarRankName").textContent = levelInfo.current.name;
    document.getElementById("sidebarXpFill").style.width = `${levelInfo.progressPct}%`;
    document.getElementById("sidebarXpText").textContent = levelInfo.next
      ? `${state.profile.xp} / ${levelInfo.next.minXp} XP`
      : `${state.profile.xp} XP (MAX)`;
    document.getElementById("sidebarStreakText").textContent = `${bestStreak}d best`;

    document.getElementById("todayDateLabel").textContent = new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  function renderDashboard() {
    const today = localDateKey();
    const rate = getDayCompletionRate(today);
    const circumference = 2 * Math.PI * 58;
    const offset = circumference - (rate / 100) * circumference;

    document.getElementById("dailyRingCircle").style.strokeDasharray = circumference.toFixed(2);
    document.getElementById("dailyRingCircle").style.strokeDashoffset = offset.toFixed(2);
    document.getElementById("dailyRingPct").textContent = `${rate}%`;

    const name = state.profile.name || "You";
    const hour = new Date().getHours();
    const salutation = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
    document.getElementById("heroGreeting").textContent = `${salutation}, ${name}. Stay locked in.`;

    const audit = generateOfflineAudit();
    document.getElementById("heroCritiqueSummary").textContent = audit.verdict;

    const habitsDone = state.habits.filter((h) => h.logs && h.logs[today]).length;
    const plan = getTodayPlan();
    const tasksDone = plan.filter((p) => p.done).length;
    const focusMins = state.focusByDate[today] || 0;

    document.getElementById("heroHabitsDone").textContent = `${habitsDone}/${state.habits.length}`;
    document.getElementById("heroTasksDone").textContent = `${tasksDone}/${plan.length}`;
    document.getElementById("heroFocusMins").textContent = `${focusMins}m`;

    const levelInfo = getLevelInfo(state.profile.xp);
    document.getElementById("kpiRank").textContent = `Lvl ${levelInfo.current.level} • ${levelInfo.current.name}`;
    document.getElementById("kpiXpToNext").textContent = levelInfo.next
      ? `${levelInfo.xpRemaining} XP to Level ${levelInfo.next.level}`
      : "Maximum Rank Achieved";

    const bestStreak = state.habits.reduce((m, h) => Math.max(m, getHabitStreak(h)), 0);
    const totalCheckins = state.habits.reduce((sum, h) => sum + Object.keys(h.logs || {}).length, 0);
    document.getElementById("kpiBestStreak").textContent = `${bestStreak} days`;
    document.getElementById("kpiTotalCheckins").textContent = `${totalCheckins} total completions`;

    const meals = state.mealsByDate[today] || [];
    const totalCal = meals.reduce((a, m) => a + m.calories, 0);
    const totalProt = meals.reduce((a, m) => a + m.protein, 0);
    document.getElementById("kpiCalories").textContent = `${totalCal} kcal`;
    document.getElementById("kpiProtein").textContent = `${totalProt}g / ${state.profile.proteinTarget}g protein`;

    let weekSum = 0;
    for (let i = 0; i < 7; i++) weekSum += getDayCompletionRate(shiftDateKey(i));
    document.getElementById("kpiWeeklyRate").textContent = `${Math.round(weekSum / 7)}%`;

    // Timeline Slots
    const timelineEl = document.getElementById("timelineContainer");
    const slots = SLOT_ORDER;
    timelineEl.innerHTML = slots
      .map((slot) => {
        const items = plan.filter((p) => p.slot === slot);
        const doneCount = items.filter((i) => i.done).length;
        return `
          <div class="slot-group">
            <div class="slot-group-header">
              <span class="slot-title">${slot}</span>
              <span class="slot-count">${doneCount}/${items.length} done</span>
            </div>
            <div class="slot-items">
              ${
                items.length
                  ? items
                      .map((item) => {
                        const subHtml =
                          Array.isArray(item.subchecks) && item.subchecks.length
                            ? `
                              <div class="subchecks-wrap">
                                <div class="subchecks-progress">${item.subchecks.filter((s) => s.done).length}/${item.subchecks.length} glasses logged</div>
                                <div class="subchecks-grid">
                                  ${item.subchecks
                                    .map(
                                      (sc) => `
                                    <button type="button" class="glass-chip ${sc.done ? "checked" : ""}" data-toggle-subcheck="${item.id}:${sc.id}">
                                      <span class="glass-box">${sc.done ? "&#10003;" : ""}</span>
                                      <span>${escapeHtml(sc.label)}</span>
                                    </button>
                                  `
                                    )
                                    .join("")}
                                </div>
                              </div>
                            `
                            : "";
                        return `
                  <div class="plan-item ${item.done ? "done" : ""}">
                    <button class="check-btn ${item.done ? "checked" : ""}" data-toggle-plan="${item.id}" aria-label="Toggle ${escapeHtml(item.title)}">
                      ${item.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : ""}
                    </button>
                    <div class="plan-body">
                      <div class="plan-top">
                        <span class="plan-title">${escapeHtml(item.title)}</span>
                        <button class="icon-btn" data-delete-plan="${item.id}" title="Remove">&times;</button>
                      </div>
                      <div class="plan-why"><strong>Why this matters:</strong> ${escapeHtml(item.why)}</div>
                      ${subHtml}
                      <div class="plan-meta">
                        <span class="tag tag-${escapeHtml(item.category)}">${escapeHtml(item.category)}</span>
                        <span class="xp-pill">+${item.xp} XP</span>
                      </div>
                    </div>
                  </div>
                `;
                      })
                      .join("")
                  : `<div class="empty-state">No ${slot.toLowerCase()} slots scheduled.</div>`
              }
            </div>
          </div>
        `;
      })
      .join("");

    // Dashboard Habits
    const dashHabitsEl = document.getElementById("dashboardHabitsList");
    dashHabitsEl.innerHTML = state.habits.length
      ? state.habits
          .map((h) => {
            const done = Boolean(h.logs && h.logs[today]);
            const streak = getHabitStreak(h);
            return `
              <div class="habit-row">
                <button class="check-btn ${done ? "checked" : ""}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHtml(h.title)}">
                  ${done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : ""}
                </button>
                <div class="habit-row-info">
                  <div class="habit-row-title">${escapeHtml(h.title)}</div>
                  <div class="habit-row-sub">
                    <span class="tag tag-${escapeHtml(h.category)}">${escapeHtml(h.category)}</span>
                    <span>+${h.xp} XP</span>
                  </div>
                </div>
                <span class="streak-badge">${streak}d</span>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state">No habits yet. Click "+ New Habit" to start.</div>`;

    // 7-Day Pulse Chart
    const pulseEl = document.getElementById("weeklyPulseChart");
    const cols = [];
    for (let i = 6; i >= 0; i--) {
      const dk = shiftDateKey(i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayLabel = d.toLocaleDateString(undefined, { weekday: "short" });
      const pct = getDayCompletionRate(dk);
      cols.push(`
        <div class="pulse-col">
          <div class="pulse-pct">${pct}%</div>
          <div class="pulse-bar-wrap">
            <div class="pulse-bar-fill" style="height: ${Math.max(4, pct)}%"></div>
          </div>
          <div class="pulse-day">${dayLabel}</div>
        </div>
      `);
    }
    pulseEl.innerHTML = cols.join("");

    // Dashboard Mini Goals
    const miniGoalsEl = document.getElementById("dashboardGoalsList");
    miniGoalsEl.innerHTML = state.goals.length
      ? state.goals
          .slice(0, 3)
          .map((g) => {
            const total = g.milestones.length || 1;
            const done = g.milestones.filter((m) => m.done).length;
            const pct = Math.round((done / total) * 100);
            return `
              <div>
                <div class="mini-goal-top">
                  <span>${escapeHtml(g.title)}</span>
                  <span>${pct}%</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state">No active goals yet.</div>`;
  }

  function renderHabitsView() {
    const filter = document.getElementById("habitCategoryFilter").value;
    const today = localDateKey();
    const list = state.habits.filter((h) => filter === "all" || h.category === filter);
    const el = document.getElementById("habitsFullList");

    if (!list.length) {
      el.innerHTML = `<div class="empty-state">No habits match this filter. Create one to build your streak.</div>`;
      return;
    }

    el.innerHTML = list
      .map((h) => {
        const doneToday = Boolean(h.logs && h.logs[today]);
        const streak = getHabitStreak(h);
        const cells = [];
        for (let i = 27; i >= 0; i--) {
          const dk = shiftDateKey(i);
          const isDone = Boolean(h.logs && h.logs[dk]);
          cells.push(`<div class="heat-cell ${isDone ? "done" : ""} ${i === 0 ? "today" : ""}" title="${dk}"></div>`);
        }
        return `
          <div class="habit-card">
            <div class="habit-card-top">
              <div style="display:flex; gap:10px; align-items:flex-start;">
                <button class="check-btn ${doneToday ? "checked" : ""}" data-toggle-habit="${h.id}">
                  ${doneToday ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : ""}
                </button>
                <div>
                  <div class="habit-row-title">${escapeHtml(h.title)}</div>
                  <div class="plan-meta">
                    <span class="tag tag-${escapeHtml(h.category)}">${escapeHtml(h.category)}</span>
                    <span class="xp-pill">+${h.xp} XP</span>
                    <span class="streak-badge">${streak}d streak</span>
                  </div>
                </div>
              </div>
              <div style="display:flex; gap:4px;">
                <button class="btn btn-sm btn-ghost" data-edit-habit="${h.id}">Edit</button>
                <button class="icon-btn" data-delete-habit="${h.id}" title="Delete habit">&times;</button>
              </div>
            </div>
            <div class="plan-why"><strong>Why:</strong> ${escapeHtml(h.why)}</div>
            <div>
              <div class="field-label" style="margin-bottom:6px;">Last 28 Days</div>
              <div class="heatmap-grid">${cells.join("")}</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderGoalsView() {
    const el = document.getElementById("goalsFullList");
    if (!state.goals.length) {
      el.innerHTML = `<div class="empty-state">No goals yet. Click "+ New Goal" to define a measurable target.</div>`;
      return;
    }

    el.innerHTML = state.goals
      .map((g) => {
        const total = g.milestones.length || 1;
        const done = g.milestones.filter((m) => m.done).length;
        const pct = Math.round((done / total) * 100);
        return `
          <div class="goal-card">
            <div class="habit-card-top">
              <div>
                <div class="habit-row-title">${escapeHtml(g.title)}</div>
                <div class="plan-meta">
                  <span class="tag tag-${escapeHtml(g.category)}">${escapeHtml(g.category)}</span>
                  <span class="log-item-sub">Target: ${escapeHtml(g.targetDate || "Open")}</span>
                </div>
              </div>
              <button class="icon-btn" data-delete-goal="${g.id}" title="Delete goal">&times;</button>
            </div>
            <div>
              <div class="mini-goal-top"><span>Milestone Progress</span><span>${done}/${total} (${pct}%)</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="goal-milestones">
              ${g.milestones
                .map(
                  (m) => `
                <label class="milestone-row ${m.done ? "done" : ""}">
                  <input type="checkbox" data-toggle-milestone="${g.id}:${m.id}" ${m.done ? "checked" : ""} />
                  <span>${escapeHtml(m.text)}</span>
                </label>
              `
                )
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderFocusView() {
    const today = localDateKey();
    const mins = state.focusByDate[today] || 0;
    document.getElementById("focusTodaySummary").textContent = `${mins} minutes locked in today`;

    const logEl = document.getElementById("detoxLogList");
    const recent = state.detoxLogs.slice(0, 6);
    logEl.innerHTML = recent.length
      ? recent
          .map(
            (d) => `
        <div class="log-item">
          <div>
            <div><strong>${escapeHtml(d.challenge)}</strong> &rarr; ${escapeHtml(d.app)}</div>
            <div class="log-item-sub">${escapeHtml(d.date)} at ${escapeHtml(d.time)}</div>
          </div>
          <span class="xp-pill">+${d.xp} XP</span>
        </div>
      `
          )
          .join("")
      : `<div class="empty-state">No detox gates logged yet. Earn your scroll or resist the urge.</div>`;
  }

  function renderBodyView() {
    const today = localDateKey();
    const meals = state.mealsByDate[today] || [];
    const totals = meals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fat: acc.fat + m.fat
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );

    const macroDefs = [
      { label: "Calories", val: totals.calories, target: state.profile.calorieTarget, unit: "kcal" },
      { label: "Protein", val: totals.protein, target: state.profile.proteinTarget, unit: "g" },
      { label: "Carbs", val: totals.carbs, target: state.profile.carbsTarget, unit: "g" },
      { label: "Fat", val: totals.fat, target: state.profile.fatTarget, unit: "g" }
    ];

    document.getElementById("macroBarsContainer").innerHTML = macroDefs
      .map((m) => {
        const pct = Math.min(100, Math.round((m.val / Math.max(1, m.target)) * 100));
        return `
          <div>
            <div class="macro-row-head">
              <span>${m.label}</span>
              <span>${m.val} / ${m.target} ${m.unit} (${pct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join("");

    document.getElementById("mealsList").innerHTML = meals.length
      ? meals
          .map(
            (m) => `
        <div class="log-item">
          <div>
            <div><strong>${escapeHtml(m.name)}</strong></div>
            <div class="log-item-sub">${m.calories} kcal • ${m.protein}g P • ${m.carbs}g C • ${m.fat}g F • ${escapeHtml(m.time)}</div>
          </div>
          <button class="icon-btn" data-delete-meal="${m.id}">&times;</button>
        </div>
      `
          )
          .join("")
      : `<div class="empty-state">No meals logged today.</div>`;

    document.getElementById("workoutsList").innerHTML = state.workouts.length
      ? state.workouts
          .slice(0, 8)
          .map(
            (w) => `
        <div class="log-item">
          <div>
            <div><strong>${escapeHtml(w.name)}</strong></div>
            <div class="log-item-sub">${escapeHtml(w.detail)} • RPE ${w.rpe}/10 • ${escapeHtml(w.date)}</div>
          </div>
          <button class="icon-btn" data-delete-workout="${w.id}">&times;</button>
        </div>
      `
          )
          .join("")
      : `<div class="empty-state">No workouts logged yet.</div>`;

    document.getElementById("postureLogsList").innerHTML = state.postureLogs
      .slice(0, 5)
      .map(
        (p) => `
        <div class="log-item">
          <div>
            <div>Posture ${p.posture}/10 • Energy ${p.energy}/10</div>
            <div class="log-item-sub">${escapeHtml(p.note || "Quick alignment check")} • ${escapeHtml(p.date)}</div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderCoach() {
    const audit = generateOfflineAudit();
    document.getElementById("coachAuditPanel").innerHTML = `
      <div class="audit-block">
        <h4>Current Discipline Verdict</h4>
        <p>${escapeHtml(audit.verdict)}</p>
      </div>
      <div class="audit-block">
        <h4>Detected Friction &amp; Blind Spots</h4>
        <ul>${audit.leaks.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
      </div>
      <div class="audit-block">
        <h4>Immediate Next Move</h4>
        <p>${escapeHtml(audit.nextMove)}</p>
      </div>
    `;

    const hasKey = Boolean(state.aiSettings.apiKey);
    document.getElementById("coachModeBadge").textContent = hasKey
      ? `Mode: Live AI (${state.aiSettings.model || "custom"})`
      : "Mode: Offline Smart Coach (optional API key in Settings)";

    const chatEl = document.getElementById("coachChatMessages");
    chatEl.innerHTML = state.coachMessages
      .map((m) => `<div class="chat-msg ${m.role === "user" ? "user" : "coach"}">${escapeHtml(m.text)}</div>`)
      .join("");
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  function renderSettings() {
    document.getElementById("settingName").value = state.profile.name || "";
    document.getElementById("settingCalories").value = state.profile.calorieTarget;
    document.getElementById("settingProtein").value = state.profile.proteinTarget;
    document.getElementById("settingCarbs").value = state.profile.carbsTarget;
    document.getElementById("settingFat").value = state.profile.fatTarget;

    document.getElementById("settingAiEndpoint").value = state.aiSettings.endpoint || "";
    document.getElementById("settingAiModel").value = state.aiSettings.model || "";
    document.getElementById("settingAiKey").value = state.aiSettings.apiKey || "";
  }

  function renderAll() {
    renderSidebarAndHeader();
    renderDashboard();
    if (currentView === "habits") renderHabitsView();
    if (currentView === "goals") renderGoalsView();
    if (currentView === "focus") renderFocusView();
    if (currentView === "body") renderBodyView();
    if (currentView === "coach") renderCoach();
    if (currentView === "settings") renderSettings();
  }

  // Event Wiring
  function bindEvents() {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.jump));
    });

    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
    document.getElementById("modalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "modalBackdrop") closeModal();
    });

    document.getElementById("quickAddHabitBtn").addEventListener("click", () => showHabitModal());
    document.getElementById("addHabitViewBtn").addEventListener("click", () => showHabitModal());
    document.getElementById("addPlanTaskBtn").addEventListener("click", showPlanTaskModal);
    document.getElementById("regenPlanBtn").addEventListener("click", regenerateAiPlan);
    document.getElementById("addGoalBtn").addEventListener("click", showGoalModal);
    document.getElementById("addMealBtn").addEventListener("click", showMealModal);
    document.getElementById("addWorkoutBtn").addEventListener("click", showWorkoutModal);
    document.getElementById("openQuickCheckinBtn").addEventListener("click", showEveningCritiqueModal);
    document.getElementById("habitCategoryFilter").addEventListener("change", renderHabitsView);

    // Delegated clicks for habits, timeline, goals, meals, workouts
    document.body.addEventListener("click", (e) => {
      const toggleHabit = e.target.closest("[data-toggle-habit]");
      if (toggleHabit) return toggleHabitToday(toggleHabit.dataset.toggleHabit);

      const editHabit = e.target.closest("[data-edit-habit]");
      if (editHabit) {
        const h = state.habits.find((x) => x.id === editHabit.dataset.editHabit);
        if (h) showHabitModal(h);
        return;
      }

      const delHabit = e.target.closest("[data-delete-habit]");
      if (delHabit) {
        state.habits = state.habits.filter((h) => h.id !== delHabit.dataset.deleteHabit);
        saveState();
        renderAll();
        toast("Habit removed");
        return;
      }

      const togglePlan = e.target.closest("[data-toggle-plan]");
      if (togglePlan) return togglePlanItem(togglePlan.dataset.togglePlan);

      const toggleSub = e.target.closest("[data-toggle-subcheck]");
      if (toggleSub) {
        const [planId, subId] = toggleSub.dataset.toggleSubcheck.split(":");
        return toggleSubcheck(planId, subId);
      }

      const delPlan = e.target.closest("[data-delete-plan]");
      if (delPlan) return deletePlanItem(delPlan.dataset.deletePlan);

      const delGoal = e.target.closest("[data-delete-goal]");
      if (delGoal) {
        state.goals = state.goals.filter((g) => g.id !== delGoal.dataset.deleteGoal);
        saveState();
        renderAll();
        toast("Goal removed");
        return;
      }

      const delMeal = e.target.closest("[data-delete-meal]");
      if (delMeal) {
        const today = localDateKey();
        state.mealsByDate[today] = (state.mealsByDate[today] || []).filter((m) => m.id !== delMeal.dataset.deleteMeal);
        saveState();
        renderAll();
        return;
      }

      const delWorkout = e.target.closest("[data-delete-workout]");
      if (delWorkout) {
        state.workouts = state.workouts.filter((w) => w.id !== delWorkout.dataset.deleteWorkout);
        saveState();
        renderAll();
        return;
      }
    });

    document.body.addEventListener("change", (e) => {
      const ms = e.target.closest("[data-toggle-milestone]");
      if (!ms) return;
      const [goalId, milestoneId] = ms.dataset.toggleMilestone.split(":");
      const goal = state.goals.find((g) => g.id === goalId);
      const item = goal?.milestones.find((m) => m.id === milestoneId);
      if (!item) return;
      item.done = !item.done;
      addXp(item.done ? 35 : -35, item.done ? "Milestone completed" : null);
      saveState();
      renderAll();
    });

    // Focus timer presets & controls
    document.querySelectorAll(".timer-presets .chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (timerInterval) return toast("Pause timer before switching duration");
        document.querySelectorAll(".timer-presets .chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        timerDurationSec = Number(chip.dataset.mins) * 60;
        timerRemainingSec = timerDurationSec;
        updateTimerDisplay();
      });
    });

    document.getElementById("startTimerBtn").addEventListener("click", startFocusTimer);
    document.getElementById("pauseTimerBtn").addEventListener("click", pauseFocusTimer);
    document.getElementById("resetTimerBtn").addEventListener("click", resetFocusTimer);
    document.getElementById("toggleBreathBtn").addEventListener("click", toggleBreathing);

    // Detox actions
    document.getElementById("completeDetoxBtn").addEventListener("click", () => {
      const app = document.getElementById("detoxAppInput").value.trim() || "Distraction App";
      const challenge = document.getElementById("detoxChallengeSelect").value;
      state.detoxLogs.unshift({
        id: uid("dx"),
        app,
        challenge,
        xp: 25,
        date: localDateKey(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
      addXp(25, `Earned unlock via ${challenge}`);
      renderAll();
    });

    document.getElementById("resistedUrgeBtn").addEventListener("click", () => {
      const app = document.getElementById("detoxAppInput").value.trim() || "Distraction App";
      state.detoxLogs.unshift({
        id: uid("dx"),
        app,
        challenge: "Resisted Urge Completely",
        xp: 40,
        date: localDateKey(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
      addXp(40, `Resisted ${app}`);
      renderAll();
    });

    // Posture check
    document.getElementById("postureCheckForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.postureLogs.unshift({
        id: uid("pos"),
        date: localDateKey(),
        posture: Number(document.getElementById("postureScoreInput").value) || 7,
        energy: Number(document.getElementById("energyScoreInput").value) || 7,
        note: document.getElementById("postureNoteInput").value.trim()
      });
      document.getElementById("postureNoteInput").value = "";
      addXp(15, "Presence check saved");
      renderAll();
    });

    // Coach
    document.getElementById("runAuditBtn").addEventListener("click", () => {
      renderCoach();
      toast("Fresh discipline audit generated");
    });

    document.getElementById("coachChatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("coachChatInput");
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      handleCoachChatSubmit(text);
    });

    // Settings
    document.getElementById("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile.name = document.getElementById("settingName").value.trim() || "You";
      state.profile.calorieTarget = Number(document.getElementById("settingCalories").value) || 2200;
      state.profile.proteinTarget = Number(document.getElementById("settingProtein").value) || 150;
      state.profile.carbsTarget = Number(document.getElementById("settingCarbs").value) || 220;
      state.profile.fatTarget = Number(document.getElementById("settingFat").value) || 70;
      saveState();
      renderAll();
      toast("Profile & targets saved");
    });

    document.getElementById("aiKeyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.aiSettings.endpoint = document.getElementById("settingAiEndpoint").value.trim();
      state.aiSettings.model = document.getElementById("settingAiModel").value.trim();
      state.aiSettings.apiKey = document.getElementById("settingAiKey").value.trim();
      saveState();
      renderAll();
      toast("AI settings saved locally");
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sololevelling-backup-${localDateKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("JSON backup downloaded");
    });

    document.getElementById("importJsonInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = normalizeState(parsed);
          saveState();
          renderAll();
          toast("Backup imported successfully");
        } catch {
          toast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("loadDemoDataBtn").addEventListener("click", () => {
      state = buildDemoState();
      saveState();
      renderAll();
      toast("Sample starter pack loaded");
    });

    document.getElementById("clearAllDataBtn").addEventListener("click", () => {
      if (!confirm("Reset everything to a completely blank personal workspace?")) return;
      state = buildBlankState();
      saveState();
      renderAll();
      toast("Workspace reset to blank");
    });
  }

  bindEvents();
  updateTimerDisplay();
  renderAll();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
