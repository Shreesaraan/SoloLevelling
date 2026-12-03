(() => {
  "use strict";

  const STORAGE_KEY = "sololevelling_os_v3";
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

  function uid(prefix = "q") {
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
    return {
      profile: {
        name: "You",
        xp: 0,
        calorieTarget: 2200,
        proteinTarget: 150,
        carbsTarget: 220,
        fatTarget: 70
      },
      quests: [
        {
          id: "q_wake",
          slot: "Morning",
          title: "Wake up before 6",
          why: "Starts the day ahead of schedule with zero snooze.",
          category: "Mindset",
          xp: 30,
          logs: {}
        },
        {
          id: "q_water_am",
          slot: "Morning",
          title: "Drink 500 ml water",
          why: "Rehydrates immediately after sleep and sharpens alertness.",
          category: "Nutrition",
          xp: 15,
          logs: {}
        },
        {
          id: "q_meal1",
          slot: "Morning",
          title: "Meal 1",
          why: "Clean morning fuel for energy and training.",
          category: "Nutrition",
          xp: 15,
          logs: {}
        },
        {
          id: "q_run",
          slot: "Morning",
          title: "Run",
          why: "Builds aerobic engine, stamina, and early momentum.",
          category: "Fitness",
          xp: 40,
          logs: {}
        },
        {
          id: "q_meal2",
          slot: "Afternoon",
          title: "Meal 2",
          why: "Balanced midday nutrition to prevent afternoon crash.",
          category: "Nutrition",
          xp: 15,
          logs: {}
        },
        {
          id: "q_meal3",
          slot: "Evening",
          title: "Meal 3",
          why: "Fuel up cleanly for evening training.",
          category: "Nutrition",
          xp: 15,
          logs: {}
        },
        {
          id: "q_exercise",
          slot: "Evening",
          title: "Exercise",
          why: "Strength and conditioning rep for daily progression.",
          category: "Fitness",
          xp: 40,
          logs: {}
        },
        {
          id: "q_meal4",
          slot: "Night",
          title: "Meal 4",
          why: "Light, protein-rich dinner for overnight recovery.",
          category: "Nutrition",
          xp: 15,
          logs: {}
        },
        {
          id: "q_read",
          slot: "Night",
          title: "Read",
          why: "Wind down off screens while sharpening your mind.",
          category: "Mindset",
          xp: 25,
          logs: {}
        },
        {
          id: "q_bed11",
          slot: "Night",
          title: "Bed before 11",
          why: "Non-negotiable sleep window to hit tomorrow's 6 AM alarm.",
          category: "Mindset",
          xp: 30,
          logs: {}
        },
        {
          id: "q_nomobile",
          slot: "Night",
          title: "No mobile after 10:30",
          why: "Disconnect completely 30 minutes before sleep.",
          category: "Focus",
          xp: 30,
          logs: {}
        },
        {
          id: "q_water_2hr",
          slot: "Others",
          title: "Water reminder every 2 hr",
          why: "Steady hydration every 2 hours keeps focus and stamina steady.",
          category: "Nutrition",
          xp: 40,
          logs: {},
          subchecksTemplate: [
            { id: "g1", label: "Glass 1 • 6 AM" },
            { id: "g2", label: "Glass 2 • 8 AM" },
            { id: "g3", label: "Glass 3 • 10 AM" },
            { id: "g4", label: "Glass 4 • 12 PM" },
            { id: "g5", label: "Glass 5 • 2 PM" },
            { id: "g6", label: "Glass 6 • 4 PM" },
            { id: "g7", label: "Glass 7 • 6 PM" },
            { id: "g8", label: "Glass 8 • 8 PM" }
          ],
          subchecksByDate: {}
        },
        {
          id: "q_screentime",
          slot: "Others",
          title: "Mobile Screen time less than 4 hrs",
          why: "Keeps attention on real-world quests instead of feeds.",
          category: "Focus",
          xp: 35,
          logs: {}
        },
        {
          id: "q_steps",
          slot: "Others",
          title: "10,000 steps",
          why: "Maintains high baseline daily movement and energy burn.",
          category: "Fitness",
          xp: 35,
          logs: {}
        }
      ],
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
      workouts: []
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
      quests: [],
      goals: [],
      focusByDate: {},
      detoxLogs: [],
      mealsByDate: {},
      workouts: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDemoState();
      return normalizeState(JSON.parse(raw));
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
      quests: Array.isArray(s.quests) ? s.quests : [],
      goals: Array.isArray(s.goals) ? s.goals : [],
      focusByDate: s.focusByDate && typeof s.focusByDate === "object" ? s.focusByDate : {},
      detoxLogs: Array.isArray(s.detoxLogs) ? s.detoxLogs : [],
      mealsByDate: s.mealsByDate && typeof s.mealsByDate === "object" ? s.mealsByDate : {},
      workouts: Array.isArray(s.workouts) ? s.workouts : []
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

  function getQuestStreak(quest) {
    const logs = quest.logs || {};
    let streak = 0;
    const todayDone = Boolean(logs[localDateKey()]);
    let offset = todayDone ? 0 : 1;
    while (logs[shiftDateKey(offset)]) {
      streak++;
      offset++;
    }
    return streak;
  }

  function getDayCompletionRate(dateKey) {
    const total = state.quests.length;
    if (total === 0) return 0;
    const done = state.quests.filter((q) => q.logs && q.logs[dateKey]).length;
    return Math.round((done / total) * 100);
  }

  function getSubchecksForDate(quest, dateKey) {
    if (!Array.isArray(quest.subchecksTemplate) || !quest.subchecksTemplate.length) return null;
    if (!quest.subchecksByDate || typeof quest.subchecksByDate !== "object") {
      quest.subchecksByDate = {};
    }
    if (!quest.subchecksByDate[dateKey] || typeof quest.subchecksByDate[dateKey] !== "object") {
      quest.subchecksByDate[dateKey] = {};
    }
    const map = quest.subchecksByDate[dateKey];
    return quest.subchecksTemplate.map((t) => ({
      id: t.id,
      label: t.label,
      done: Boolean(map[t.id])
    }));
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

  const VIEW_TITLES = {
    dashboard: "Command Center",
    habits: "Streaks & Heatmaps",
    goals: "Goals & Roadmap",
    focus: "Focus & Detox",
    body: "Body & Fuel",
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

  function showQuestModal(existing = null) {
    const isEdit = Boolean(existing);
    openModal(
      isEdit ? "Edit Quest" : "Add Daily Quest",
      `
      <form id="questForm" class="stack-form">
        <div>
          <label class="field-label">Quest Title</label>
          <input class="input" name="title" required placeholder="e.g., 30m Zone 2 Run" value="${escapeHtml(existing?.title || "")}" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="field-label">Time Block</label>
            <select class="input" name="slot">
              ${SLOT_ORDER.map((s) => `<option value="${s}" ${existing?.slot === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="field-label">Category</label>
            <select class="input" name="category">
              ${["Mindset", "Fitness", "Focus", "Nutrition", "Social"]
                .map((c) => `<option value="${c}" ${existing?.category === c ? "selected" : ""}>${c}</option>`)
                .join("")}
            </select>
          </div>
        </div>
        <div>
          <label class="field-label">Why This Matters</label>
          <input class="input" name="why" placeholder="Explicit benefit to keep motivation grounded" value="${escapeHtml(existing?.why || "")}" />
        </div>
        <div>
          <label class="field-label">XP Value</label>
          <input class="input" type="number" name="xp" min="5" max="150" value="${existing?.xp || 25}" />
        </div>
        <button class="btn btn-primary" type="submit">${isEdit ? "Save Changes" : "Add Quest"}</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#questForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const payload = {
            title: fd.get("title").toString().trim(),
            slot: fd.get("slot").toString(),
            category: fd.get("category").toString(),
            why: fd.get("why").toString().trim() || "Consistent daily repetition compounds results.",
            xp: Math.max(5, Math.min(150, Number(fd.get("xp")) || 25))
          };
          if (!payload.title) return;
          if (isEdit) {
            Object.assign(existing, payload);
            toast("Quest updated");
          } else {
            state.quests.push({ id: uid("q"), ...payload, logs: {} });
            toast("Quest added to your protocol");
          }
          saveState();
          renderAll();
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

  function toggleQuestToday(questId) {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;
    if (!quest.logs) quest.logs = {};
    const today = localDateKey();

    if (Array.isArray(quest.subchecksTemplate) && quest.subchecksTemplate.length) {
      const targetDone = !Boolean(quest.logs[today]);
      const current = getSubchecksForDate(quest, today);
      const prevChecked = current.filter((s) => s.done).length;
      quest.subchecksByDate[today] = {};
      quest.subchecksTemplate.forEach((t) => {
        quest.subchecksByDate[today][t.id] = targetDone;
      });
      if (targetDone) quest.logs[today] = true;
      else delete quest.logs[today];
      const delta = (targetDone ? quest.subchecksTemplate.length - prevChecked : -prevChecked) * 5;
      if (delta !== 0) addXp(delta, targetDone ? `${quest.title} completed` : null);
    } else {
      if (quest.logs[today]) {
        delete quest.logs[today];
        addXp(-quest.xp);
      } else {
        quest.logs[today] = true;
        addXp(quest.xp, quest.title);
      }
    }
    saveState();
    renderAll();
  }

  function toggleSubcheck(questId, subId) {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest || !Array.isArray(quest.subchecksTemplate)) return;
    const today = localDateKey();
    if (!quest.logs) quest.logs = {};
    getSubchecksForDate(quest, today);
    const map = quest.subchecksByDate[today];
    map[subId] = !map[subId];
    const allDone = quest.subchecksTemplate.every((t) => Boolean(map[t.id]));
    if (allDone) quest.logs[today] = true;
    else delete quest.logs[today];
    const label = quest.subchecksTemplate.find((t) => t.id === subId)?.label || "Glass";
    addXp(map[subId] ? 5 : -5, map[subId] ? `${label} logged` : null);
    saveState();
    renderAll();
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
        addXp(Math.max(15, minsEarned * 2), `${minsEarned}m Deep Focus completed`);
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
    const bestStreak = state.quests.reduce((m, q) => Math.max(m, getQuestStreak(q)), 0);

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

    const questsDone = state.quests.filter((q) => q.logs && q.logs[today]).length;
    const focusMins = state.focusByDate[today] || 0;
    document.getElementById("heroCritiqueSummary").textContent = state.quests.length
      ? `${questsDone} of ${state.quests.length} daily quests completed today.`
      : "Add quests to start tracking your daily protocol.";

    document.getElementById("heroTasksDone").textContent = `${questsDone}/${state.quests.length}`;
    document.getElementById("heroFocusMins").textContent = `${focusMins}m`;

    const levelInfo = getLevelInfo(state.profile.xp);
    document.getElementById("kpiRank").textContent = `Lvl ${levelInfo.current.level} • ${levelInfo.current.name}`;
    document.getElementById("kpiXpToNext").textContent = levelInfo.next
      ? `${levelInfo.xpRemaining} XP to Level ${levelInfo.next.level}`
      : "Maximum Rank Achieved";

    const bestStreak = state.quests.reduce((m, q) => Math.max(m, getQuestStreak(q)), 0);
    const totalCheckins = state.quests.reduce((sum, q) => sum + Object.keys(q.logs || {}).length, 0);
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

    // Unified Daily Protocol Timeline
    const timelineEl = document.getElementById("timelineContainer");
    timelineEl.innerHTML = SLOT_ORDER.map((slot) => {
      const items = state.quests.filter((q) => q.slot === slot);
      const doneCount = items.filter((q) => q.logs && q.logs[today]).length;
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
                      const done = Boolean(item.logs && item.logs[today]);
                      const subchecks = getSubchecksForDate(item, today);
                      const subHtml = subchecks
                        ? `
                          <div class="subchecks-wrap">
                            <div class="subchecks-progress">${subchecks.filter((s) => s.done).length}/${subchecks.length} glasses logged</div>
                            <div class="subchecks-grid">
                              ${subchecks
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
                        <div class="plan-item ${done ? "done" : ""}">
                          <button class="check-btn ${done ? "checked" : ""}" data-toggle-quest="${item.id}" aria-label="Toggle ${escapeHtml(item.title)}">
                            ${done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : ""}
                          </button>
                          <div class="plan-body">
                            <div class="plan-top">
                              <span class="plan-title">${escapeHtml(item.title)}</span>
                              <button class="icon-btn" data-delete-quest="${item.id}" title="Remove">&times;</button>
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
                : `<div class="empty-state">No ${slot.toLowerCase()} quests scheduled.</div>`
            }
          </div>
        </div>
      `;
    }).join("");

    // Active Streaks Summary (read-only mirror of top streaks from protocol)
    const dashStreaksEl = document.getElementById("dashboardHabitsList");
    const topStreaks = [...state.quests]
      .sort((a, b) => getQuestStreak(b) - getQuestStreak(a))
      .slice(0, 5);
    dashStreaksEl.innerHTML = topStreaks.length
      ? topStreaks
          .map((q) => {
            const streak = getQuestStreak(q);
            const totalDays = Object.keys(q.logs || {}).length;
            return `
              <div class="habit-row">
                <div class="habit-row-info">
                  <div class="habit-row-title">${escapeHtml(q.title)}</div>
                  <div class="habit-row-sub">
                    <span class="tag tag-${escapeHtml(q.category)}">${escapeHtml(q.category)}</span>
                    <span>${escapeHtml(q.slot)}</span>
                    <span>${totalDays} total reps</span>
                  </div>
                </div>
                <span class="streak-badge">${streak}d streak</span>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state">No quests yet.</div>`;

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
    const list = state.quests.filter((q) => filter === "all" || q.category === filter);
    const el = document.getElementById("habitsFullList");

    if (!list.length) {
      el.innerHTML = `<div class="empty-state">No quests match this filter. Create one to start tracking.</div>`;
      return;
    }

    el.innerHTML = list
      .map((q) => {
        const doneToday = Boolean(q.logs && q.logs[today]);
        const streak = getQuestStreak(q);
        const cells = [];
        for (let i = 27; i >= 0; i--) {
          const dk = shiftDateKey(i);
          const isDone = Boolean(q.logs && q.logs[dk]);
          cells.push(`<div class="heat-cell ${isDone ? "done" : ""} ${i === 0 ? "today" : ""}" title="${dk}"></div>`);
        }
        return `
          <div class="habit-card">
            <div class="habit-card-top">
              <div style="display:flex; gap:10px; align-items:flex-start;">
                <button class="check-btn ${doneToday ? "checked" : ""}" data-toggle-quest="${q.id}">
                  ${doneToday ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : ""}
                </button>
                <div>
                  <div class="habit-row-title">${escapeHtml(q.title)}</div>
                  <div class="plan-meta">
                    <span class="tag tag-${escapeHtml(q.category)}">${escapeHtml(q.category)}</span>
                    <span class="xp-pill">+${q.xp} XP</span>
                    <span class="streak-badge">${streak}d streak</span>
                  </div>
                </div>
              </div>
              <div style="display:flex; gap:4px;">
                <button class="btn btn-sm btn-ghost" data-edit-quest="${q.id}">Edit</button>
                <button class="icon-btn" data-delete-quest="${q.id}" title="Delete quest">&times;</button>
              </div>
            </div>
            <div class="plan-why"><strong>${escapeHtml(q.slot)}:</strong> ${escapeHtml(q.why)}</div>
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
  }

  function renderSettings() {
    document.getElementById("settingName").value = state.profile.name || "";
    document.getElementById("settingCalories").value = state.profile.calorieTarget;
    document.getElementById("settingProtein").value = state.profile.proteinTarget;
    document.getElementById("settingCarbs").value = state.profile.carbsTarget;
    document.getElementById("settingFat").value = state.profile.fatTarget;
  }

  function renderAll() {
    renderSidebarAndHeader();
    renderDashboard();
    if (currentView === "habits") renderHabitsView();
    if (currentView === "goals") renderGoalsView();
    if (currentView === "focus") renderFocusView();
    if (currentView === "body") renderBodyView();
    if (currentView === "settings") renderSettings();
  }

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

    document.getElementById("quickAddHabitBtn").addEventListener("click", () => showQuestModal());
    document.getElementById("addHabitViewBtn").addEventListener("click", () => showQuestModal());
    document.getElementById("addPlanTaskBtn").addEventListener("click", () => showQuestModal());
    document.getElementById("addGoalBtn").addEventListener("click", showGoalModal);
    document.getElementById("addMealBtn").addEventListener("click", showMealModal);
    document.getElementById("addWorkoutBtn").addEventListener("click", showWorkoutModal);
    document.getElementById("habitCategoryFilter").addEventListener("change", renderHabitsView);

    document.body.addEventListener("click", (e) => {
      const toggleQuest = e.target.closest("[data-toggle-quest]");
      if (toggleQuest) return toggleQuestToday(toggleQuest.dataset.toggleQuest);

      const toggleSub = e.target.closest("[data-toggle-subcheck]");
      if (toggleSub) {
        const [questId, subId] = toggleSub.dataset.toggleSubcheck.split(":");
        return toggleSubcheck(questId, subId);
      }

      const editQuest = e.target.closest("[data-edit-quest]");
      if (editQuest) {
        const q = state.quests.find((x) => x.id === editQuest.dataset.editQuest);
        if (q) showQuestModal(q);
        return;
      }

      const delQuest = e.target.closest("[data-delete-quest]");
      if (delQuest) {
        state.quests = state.quests.filter((q) => q.id !== delQuest.dataset.deleteQuest);
        saveState();
        renderAll();
        toast("Quest removed");
        return;
      }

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
      toast("Starter pack reset to 0%");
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
