(() => {
  "use strict";

  const STORAGE_KEY = "sololevelling_os_v3";
  const SLOT_ORDER = ["Morning", "Afternoon", "Evening", "Night", "Others"];

  const RANK_TIERS = ["Initiate", "Contender", "Disciplined", "Operator", "Vanguard", "Relentless", "Architect", "Exemplar", "Sovereign", "Apex", "Mythic", "Ascendant", "Paragon", "Transcendent", "Eternal", "Celestial", "Overlord", "Legendary", "S-Rank", "Monarch"];
  const ROMAN_LEVELS = ["I", "II", "III", "IV", "V"];
  const LEVELS = Array.from({ length: 100 }, (_, index) => {
    const level = index + 1;
    let minXp;
    if (level <= 10) {
      minXp = [0, 250, 600, 1100, 1750, 2550, 3500, 4650, 6000, 7600][index];
    } else {
      const steps = level - 10;
      minXp = 7600 + steps * 900 + 15 * steps * (steps - 1) / 2;
    }
    return {
      level,
      name: `${RANK_TIERS[Math.floor(index / 5)]} ${ROMAN_LEVELS[index % 5]}`,
      minXp
    };
  });

  const DEFAULT_STREAK_MILESTONES = [
    { days: 1, label: "1 day" },
    { days: 7, label: "1 week" },
    { days: 14, label: "2 weeks" },
    { days: 30, label: "1 month" },
    { days: 60, label: "2 months" },
    { days: 90, label: "3 months" },
    { days: 180, label: "6 months" },
    { days: 365, label: "1 year" }
  ];
  const DEFAULT_RUN_GOALS = { "5K": "00:20:00", "10K": "00:45:00", "21.1K": "02:00:00", "42.2K": "04:30:00" };
  const STANDARD_RACE_DISTANCES = [
    { label: "5K", km: 5 }, { label: "6K", km: 6 }, { label: "10K", km: 10 },
    { label: "21.1K", km: 21.1 }, { label: "42.2K", km: 42.2 }, { label: "6 miles", km: 9.66 }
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

  function buildDefaultWorkoutPlan() {
    const session = (id, day, time, title, activities, note = "", optional = false) => ({
      id, day, time, title, activities, note, optional
    });
    const activity = (name, prescription, sets) => ({ name, prescription, sets });
    return [
      session("mon-am", "Monday", "Morning", "Easy Run", [
        activity("Brisk walk warm-up", "5 min", "1"),
        activity("Easy-paced run", "3–4 km", "1"),
        activity("Walking cool-down", "5 min", "1"),
        activity("Standing calf stretch", "30 sec/side", "2"),
        activity("Hip flexor stretch", "30 sec/side", "2")
      ]),
      session("mon-pm", "Monday", "Evening", "Travel & Recovery", [
        activity("Gentle neck rotations", "10 reps", "1"),
        activity("Shoulder rolls", "15 reps", "1"),
        activity("Standing hip extensions", "10/side", "1"),
        activity("Calf raises", "15 reps", "1"),
        activity("Gentle walking, if possible", "5 min", "1")
      ], "Keep this session optional. Prioritise travel and sleep.", true),
      session("tue-am", "Tuesday", "Morning", "Complete Rest", [
        activity("Sleep and recovery", "As needed", "1"),
        activity("Normal walking", "Comfortable", "—"),
        activity("Hydration", "Throughout morning", "—")
      ]),
      session("tue-pm", "Tuesday", "Evening", "Upper Body Calisthenics", [
        activity("Shoulder circles", "15 reps", "2"),
        activity("Pull-ups", "6–8 reps", "3"),
        activity("Push-ups", "12–15 reps", "3"),
        activity("Resistance band rows", "12 reps", "3"),
        activity("Pike push-ups", "6–8 reps", "2"),
        activity("Band face pulls", "15 reps", "2"),
        activity("Dead bugs", "10/side", "2")
      ], "Keep this session light if travel fatigue is high. Skip it if you're exhausted.", true),
      session("wed-am", "Wednesday", "Morning", "Mobility & Recovery", [
        activity("Cat-cow", "10 reps", "2"),
        activity("Pelvic tilts", "12 reps", "2"),
        activity("Glute bridges", "12 reps", "2"),
        activity("Bird dogs", "8/side", "2"),
        activity("Hip flexor stretch", "30 sec/side", "2"),
        activity("Gentle walking", "10–15 min", "1")
      ]),
      session("wed-pm", "Wednesday", "Evening", "Complete Rest", [
        activity("Travel recovery", "As needed", "1"),
        activity("Gentle walking, if comfortable", "5–10 min", "1"),
        activity("Hydration", "Throughout evening", "—"),
        activity("Sleep", "7–9 hours", "1")
      ]),
      session("thu-am", "Thursday", "Morning", "Running Intervals", [
        activity("Easy warm-up jog", "1 km", "1"),
        activity("Dynamic leg swings", "10/side", "2"),
        activity("Controlled faster running", "1 min", "4"),
        activity("Easy jogging / walking recovery", "2 min", "4"),
        activity("Cool-down jog", "500 m", "1"),
        activity("Walking", "5 min", "1")
      ], "Run the faster intervals at a controlled effort, not an all-out sprint. If your knee hurts, replace this with an easy walk."),
      session("thu-pm", "Thursday", "Evening", "Lower Body Strength", [
        activity("Glute bridges", "15 reps", "3"),
        activity("Supported split squats", "8/side", "2"),
        activity("Resistance band Romanian deadlifts", "12 reps", "2"),
        activity("Band hamstring curls", "12 reps", "2"),
        activity("Standing calf raises", "15 reps", "3"),
        activity("Side plank", "20–30 sec/side", "2")
      ], "Keep the resistance moderate, particularly after morning intervals. Avoid any movement that triggers knee or lower-back pain."),
      session("fri-am", "Friday", "Morning", "Recovery Run", [
        activity("Walking warm-up", "5 min", "1"),
        activity("Very easy run", "2–3 km", "1"),
        activity("Walking cool-down", "5 min", "1"),
        activity("Calf stretch", "30 sec/side", "2"),
        activity("Hamstring stretch", "30 sec/side", "2")
      ], "This run is optional. Skip it if your legs feel fatigued or your knee is uncomfortable.", true),
      session("fri-pm", "Friday", "Evening", "Upper Body Strength", [
        activity("Pull-ups", "6–8 reps", "3"),
        activity("Push-ups", "12–15 reps", "3"),
        activity("Resistance band chest press", "12 reps", "3"),
        activity("Resistance band rows", "12 reps", "3"),
        activity("Band lateral raises", "12 reps", "2"),
        activity("Band bicep curls", "12 reps", "2"),
        activity("Band tricep extensions", "12 reps", "2")
      ], "Leave 2–3 repetitions in reserve rather than training to failure."),
      session("sat-am", "Saturday", "Morning", "Long Easy Run", [
        activity("Walking warm-up", "5 min", "1"),
        activity("Easy long-distance run", "5–7 km", "1"),
        activity("Walking cool-down", "5 min", "1"),
        activity("Calf stretch", "30 sec/side", "2"),
        activity("Hip flexor stretch", "30 sec/side", "2")
      ], "Maintain a conversational pace. Increase distance gradually only when your knee remains comfortable."),
      session("sat-pm", "Saturday", "Evening", "Full Body Mobility", [
        activity("Cat-cow", "10 reps", "2"),
        activity("Thoracic rotations", "10/side", "2"),
        activity("Hip flexor stretch", "30 sec/side", "2"),
        activity("Hamstring stretch", "30 sec/side", "2"),
        activity("Glute stretch", "30 sec/side", "2"),
        activity("Ankle mobility", "15 reps/side", "2"),
        activity("Child's pose", "30 sec", "2")
      ]),
      session("sun-am", "Sunday", "Morning", "Rest & Active Recovery", [
        activity("Comfortable walking", "15–20 min", "1"),
        activity("Gentle mobility", "5–10 min", "1"),
        activity("Foam rolling, if comfortable", "5 min", "1")
      ], "No structured running or strength training."),
      session("sun-pm", "Sunday", "Evening", "Full Body Calisthenics & Core", [
        activity("Scapular pull-ups", "8–10 reps", "2"),
        activity("Pull-ups", "5–6 reps", "2"),
        activity("Push-ups", "10–12 reps", "2"),
        activity("Bodyweight squats", "10 reps", "2"),
        activity("Glute bridges", "15 reps", "2"),
        activity("Dead bugs", "10/side", "2"),
        activity("Bird dogs", "8/side", "2"),
        activity("Hollow body hold", "15–20 sec", "2")
      ], "Keep this session technique-focused rather than exhausting yourself before Monday.")
    ];
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const CHARACTERS = [
    {
      id: "shikamaru",
      name: "Shikamaru",
      role: "Shadow Tactician",
      img: "./assets/characters/shikamaru.jpg"
    },
    {
      id: "inosuke",
      name: "Inosuke",
      role: "Beast Mode Drive",
      img: "./assets/characters/inosuke.jpg"
    },
    {
      id: "ayanokoji",
      name: "Ayanokoji",
      role: "Cold Focus Strategist",
      img: "./assets/characters/ayanokoji.jpg"
    },
    {
      id: "spiderman",
      name: "Spider-Man",
      role: "Unbroken Agility",
      img: "./assets/characters/spiderman.svg"
    },
    {
      id: "sasuke",
      name: "Sasuke",
      role: "Precision & Discipline",
      img: "./assets/characters/sasuke.jpg"
    },
    {
      id: "asta",
      name: "Asta",
      role: "Relentless Will",
      img: "./assets/characters/asta.jpg"
    }
  ];

  function buildDemoState() {
    return {
      profile: {
        name: "You",
        avatar: "shikamaru",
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
            { id: "m_3", text: "Reach Level 5", done: false }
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
      books: [],
      journalEntries: [],
      todoItems: [],
      runs: [],
      races: [],
      raceDistances: [],
      upcomingRaces: [],
      runGoals: { ...DEFAULT_RUN_GOALS },
      runSummaryAdjustments: { runCount: 0, distanceKm: 0, seconds: 0, raceCount: 0 },
      gears: [],
      gearMileageAdjustments: {},
      streakMilestones: DEFAULT_STREAK_MILESTONES.map((item) => ({ ...item })),
      workoutPlan: buildDefaultWorkoutPlan()
    };
  }

  function buildBlankState() {
    return {
      profile: {
        name: "You",
        avatar: "shikamaru",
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
      workouts: [],
      books: [],
      journalEntries: [],
      todoItems: [],
      runs: [],
      races: [],
      raceDistances: [],
      upcomingRaces: [],
      runGoals: { ...DEFAULT_RUN_GOALS },
      runSummaryAdjustments: { runCount: 0, distanceKm: 0, seconds: 0, raceCount: 0 },
      gears: [],
      gearMileageAdjustments: {},
      streakMilestones: DEFAULT_STREAK_MILESTONES.map((item) => ({ ...item })),
      workoutPlan: buildDefaultWorkoutPlan()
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
    const normalized = { ...base, ...s };
    delete normalized.programStartDate;
    const { appIcon: _removedCustomIcon, ...savedProfile } = s.profile || {};
    return {
      ...normalized,
      profile: { ...base.profile, ...savedProfile },
      quests: Array.isArray(s.quests) ? s.quests : [],
      goals: Array.isArray(s.goals) ? s.goals : [],
      focusByDate: s.focusByDate && typeof s.focusByDate === "object" ? s.focusByDate : {},
      detoxLogs: Array.isArray(s.detoxLogs) ? s.detoxLogs : [],
      mealsByDate: s.mealsByDate && typeof s.mealsByDate === "object" ? s.mealsByDate : {},
      workouts: Array.isArray(s.workouts) ? s.workouts : [],
      books: Array.isArray(s.books) ? s.books : [],
      journalEntries: Array.isArray(s.journalEntries) ? s.journalEntries : [],
      todoItems: Array.isArray(s.todoItems) ? s.todoItems.map((item) => {
        const status = ["todo", "inProgress", "done"].includes(item.status) ? item.status : (item.done ? "done" : "todo");
        return { ...item, status, done: status === "done" };
      }) : [],
      runs: Array.isArray(s.runs) ? s.runs : [],
      races: Array.isArray(s.races) ? s.races : [],
      raceDistances: [...new Map([
        ...(Array.isArray(s.raceDistances) ? s.raceDistances : []),
        ...(Array.isArray(s.races) ? s.races.filter((race) => Number(race.distanceKm) > 0).map((race) => ({ label: race.distance, km: Number(race.distanceKm) })) : [])
      ].filter((item) => String(item.label || "").trim() && Number(item.km) > 0
        && !STANDARD_RACE_DISTANCES.some((standard) => standard.label.toLocaleLowerCase() === String(item.label).trim().toLocaleLowerCase()))
        .map((item) => [String(item.label).trim(), { label: String(item.label).trim(), km: Number(item.km) }]))].map(([, item]) => item),
      upcomingRaces: Array.isArray(s.upcomingRaces) ? s.upcomingRaces : [],
      runGoals: { ...DEFAULT_RUN_GOALS, ...(s.runGoals || {}) },
      runSummaryAdjustments: {
        runCount: Number(s.runSummaryAdjustments?.runCount) || 0,
        distanceKm: Number(s.runSummaryAdjustments?.distanceKm) || 0,
        seconds: Number(s.runSummaryAdjustments?.seconds) || 0,
        raceCount: Number(s.runSummaryAdjustments?.raceCount) || 0
      },
      gears: [...new Set([...(Array.isArray(s.gears) ? s.gears : []), ...(Array.isArray(s.runs) ? s.runs.map((run) => run.gear).filter(Boolean) : [])].map((gear) => String(gear).trim()).filter(Boolean))],
      gearMileageAdjustments: s.gearMileageAdjustments && typeof s.gearMileageAdjustments === "object" && !Array.isArray(s.gearMileageAdjustments)
        ? Object.fromEntries(Object.entries(s.gearMileageAdjustments).map(([gear, value]) => [gear, Number(value) || 0]))
        : {},
      streakMilestones: Array.isArray(s.streakMilestones) && s.streakMilestones.length
        ? s.streakMilestones.filter((item) => Number(item.days) > 0 && String(item.label || "").trim()).map((item) => ({ days: Number(item.days), label: String(item.label).trim() })).sort((a, b) => a.days - b.days)
        : base.streakMilestones,
      workoutPlan: Array.isArray(s.workoutPlan) ? s.workoutPlan : base.workoutPlan
    };
  }

  let state = loadState();
  let currentView = "dashboard";
  let dashboardTaskFilter = "todo";
  let todoStatusFilter = "todo";
  let lastClickPoint = null;
  let justCompletedQuestId = null;
  let justCompletedTimer = null;
  let levelUpTimer = null;

  const SLOT_ICONS = {
    Morning: `<svg viewBox="0 0 20 20" fill="none"><path d="M3 14h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path class="anim-pulse-ring" d="M6 14a4 4 0 018 0" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="1.4"/><path d="M10 4v2M4.8 6.8l1.4 1.4M15.2 6.8l-1.4 1.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    Afternoon: `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3.4" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="1.5"/><g class="anim-spin-slow" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/></g></svg>`,
    Evening: `<svg viewBox="0 0 20 20" fill="none"><path d="M3 13h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5.5 13a4.5 4.5 0 019 0" stroke="currentColor" stroke-width="1.5" opacity="0.8"/><path class="anim-pulse-ring" d="M4 16h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/></svg>`,
    Night: `<svg viewBox="0 0 20 20" fill="none"><path d="M13.8 12.9A5.5 5.5 0 017.1 6.2a5.5 5.5 0 106.7 6.7z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle class="anim-pulse-ring" cx="14.5" cy="5.5" r="1.2" fill="currentColor"/></svg>`,
    Others: `<svg viewBox="0 0 20 20" fill="none"><polygon class="anim-spin-slow" points="10,3 15.5,10 10,17 4.5,10" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="10" cy="10" r="2" fill="currentColor"/></svg>`
  };

  function streakBadgeHtml(streak) {
    const flame = streak > 0
      ? `<svg class="streak-flame-svg" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5c1.5 2.2 4 4 4 7a4 4 0 11-8 0c0-1.9.9-3.4 2.1-4.6.2 1.1.8 1.8 1.4 2.1.3-1.6.7-3 .5-4.5z" fill="currentColor"/></svg>`
      : "";
    return `<span class="streak-badge">${flame}${streak}d streak</span>`;
  }

  function glassDropletSvg(done) {
    return `<svg class="glass-drop-icon" viewBox="0 0 16 16" aria-hidden="true"><path class="${done ? "glass-drop-wave" : ""}" d="M8 2.2C5.6 5.4 4.2 7.4 4.2 9.6a3.8 3.8 0 007.6 0c0-2.2-1.4-4.2-3.8-7.4z" fill="${done ? "currentColor" : "none"}" fill-opacity="${done ? "0.9" : "0"}" stroke="currentColor" stroke-width="1.4"/></svg>`;
  }

  function emptyStateHtml(message) {
    return `
      <div class="empty-state">
        <svg class="empty-anim-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="13" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.5"/>
          <circle class="anim-pulse-ring" cx="18" cy="18" r="6" stroke="currentColor" stroke-width="1.5"/>
          <circle cx="18" cy="18" r="2" fill="currentColor"/>
        </svg>
        <span>${escapeHtml(message)}</span>
      </div>
    `;
  }

  function goalTrophyBadgeHtml() {
    return `
      <span class="goal-trophy-badge">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.8l1.8 3.7 4.1.6-3 2.9.7 4.1L8 11.2l-3.6 1.9.7-4.1-3-2.9 4.1-.6L8 1.8z" fill="currentColor"/>
        </svg>
        Cleared
      </span>
    `;
  }

  function spawnFloatingXp(amount) {
    if (!amount || amount <= 0) return;
    const layer = document.getElementById("xpFloatLayer");
    if (!layer) return;
    let x = window.innerWidth * 0.5;
    let y = 110;
    if (lastClickPoint) {
      x = lastClickPoint.x;
      y = lastClickPoint.y - 10;
    } else {
      const ring = document.getElementById("heroRingWrap");
      if (ring) {
        const rect = ring.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + 20;
      }
    }
    const el = document.createElement("div");
    el.className = "xp-float";
    el.textContent = `+${amount} XP`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 880);

    const levelCard = document.getElementById("sidebarLevelCard");
    if (levelCard) {
      levelCard.classList.remove("xp-pulse");
      void levelCard.offsetWidth;
      levelCard.classList.add("xp-pulse");
      setTimeout(() => levelCard.classList.remove("xp-pulse"), 650);
    }
  }

  function showLevelUpBanner(levelInfo) {
    const banner = document.getElementById("levelUpBanner");
    if (!banner) return;
    banner.innerHTML = `
      <svg class="levelup-banner-icon" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <circle class="anim-spin-slow" cx="18" cy="18" r="15" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
        <polygon points="18,6 28,12 28,24 18,30 8,24 8,12" fill="rgba(34,211,238,0.18)" stroke="currentColor" stroke-width="1.6"/>
        <polygon points="18,11 23,18 18,25 13,18" fill="currentColor"/>
      </svg>
      <div>
        <div class="levelup-banner-title">System Rank Up</div>
        <div class="levelup-banner-sub">Level ${levelInfo.level} &bull; ${escapeHtml(levelInfo.name)}</div>
      </div>
    `;
    banner.setAttribute("aria-hidden", "false");
    banner.classList.add("show");
    clearTimeout(levelUpTimer);
    levelUpTimer = setTimeout(() => {
      banner.classList.remove("show");
      banner.setAttribute("aria-hidden", "true");
    }, 3600);
  }

  function triggerRingCelebrate() {
    const ring = document.getElementById("heroRingWrap");
    if (!ring) return;
    ring.classList.remove("ring-pop");
    void ring.offsetWidth;
    ring.classList.add("ring-pop");
    setTimeout(() => ring.classList.remove("ring-pop"), 500);
  }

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
    if (amount > 0) {
      spawnFloatingXp(amount);
      if (reason) toast(`+${amount} XP • ${reason}`);
    }
    if (newLevel.level > prevLevel) {
      showLevelUpBanner(newLevel);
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

  function getBestQuestStreak(quest) {
    const dates = Object.keys(quest.logs || {}).filter((key) => /^\d{4}-\d{2}-\d{2}$/.test(key)).sort();
    let best = 0;
    let run = 0;
    let previousUtc = null;
    dates.forEach((key) => {
      const [year, month, day] = key.split("-").map(Number);
      const currentUtc = Date.UTC(year, month - 1, day);
      run = previousUtc !== null && currentUtc - previousUtc === 86400000 ? run + 1 : 1;
      best = Math.max(best, run);
      previousUtc = currentUtc;
    });
    return best;
  }

  function getStreakMilestones(daysToCover) {
    const milestones = [...state.streakMilestones];
    const existingDays = new Set(milestones.map((item) => item.days));
    const finalYear = Math.floor(daysToCover / 365) + 1;
    for (let year = 2; year <= finalYear; year++) {
      if (!existingDays.has(year * 365)) milestones.push({ days: year * 365, label: `${year} years` });
    }
    return milestones.sort((a, b) => a.days - b.days);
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
    dashboard: "Your Journey",
    habits: "Streaks & Heatmaps",
    goals: "Goals & Roadmap",
    focus: "Focus & Detox",
    nutrition: "Nutrition",
    workout: "Workout",
    runs: "Run Tracker",
    books: "Books",
    journal: "Journal",
    todo: "To-Do List",
    settings: "Settings"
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

  function workoutActivityRowHtml(activity = {}) {
    return `
      <div class="workout-exercise-input-row" data-exercise-editor-row>
        <input class="input" data-exercise-name value="${escapeHtml(activity.name || "")}" placeholder="Exercise" aria-label="Exercise" />
        <input class="input" data-exercise-prescription value="${escapeHtml(activity.prescription || "")}" placeholder="Duration / reps" aria-label="Duration or reps" />
        <input class="input" data-exercise-sets value="${escapeHtml(activity.sets || "")}" placeholder="Sets" aria-label="Sets" />
        <button type="button" class="icon-btn" data-remove-exercise-row aria-label="Remove exercise row">&times;</button>
      </div>
    `;
  }

  function setWorkoutActivityEditor(container, activities = []) {
    const rows = activities.length ? activities : [{}];
    container.innerHTML = `
      <div class="workout-exercise-input-header" aria-hidden="true"><span>Exercise</span><span>Duration / reps</span><span>Sets</span><span></span></div>
      <div class="workout-exercise-input-rows">${rows.map((activity) => workoutActivityRowHtml(activity)).join("")}</div>
    `;
  }

  function bindWorkoutActivityEditor(body, editorId, addButtonId, activities = []) {
    const editor = body.querySelector(`#${editorId}`);
    setWorkoutActivityEditor(editor, activities);
    body.querySelector(`#${addButtonId}`).addEventListener("click", () => {
      editor.querySelector(".workout-exercise-input-rows").insertAdjacentHTML("beforeend", workoutActivityRowHtml());
    });
    editor.addEventListener("click", (event) => {
      if (!event.target.closest("[data-remove-exercise-row]")) return;
      event.target.closest("[data-exercise-editor-row]").remove();
      if (!editor.querySelector("[data-exercise-editor-row]")) setWorkoutActivityEditor(editor);
    });
  }

  function readWorkoutActivityEditor(container) {
    return [...container.querySelectorAll("[data-exercise-editor-row]")].map((row) => ({
      name: row.querySelector("[data-exercise-name]").value.trim(),
      prescription: row.querySelector("[data-exercise-prescription]").value.trim(),
      sets: row.querySelector("[data-exercise-sets]").value.trim()
    })).filter((activity) => activity.name);
  }

  function workoutActivityTableHtml(activities) {
    return `
      <div class="workout-table-wrap">
        <table class="workout-exercise-table">
          <thead><tr><th>Exercise / Activity</th><th>Duration / Reps</th><th>Sets</th></tr></thead>
          <tbody>${activities.map((item) => `
            <tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.prescription)}</td><td>${escapeHtml(item.sets)}</td></tr>
          `).join("")}</tbody>
        </table>
      </div>
    `;
  }

  function showWorkoutModal(existing = null) {
    const existingActivities = existing?.activities || (existing?.detail ? existing.detail.split(/\r?\n/).map((line) => {
      const [name = "", prescription = "", sets = ""] = line.split(" — ");
      return name ? { name, prescription, sets } : null;
    }).filter(Boolean) : []);
    openModal(
      existing ? "Edit Logged Workout" : "Log Workout Session",
      `
      <form id="workoutForm" class="stack-form">
        <div>
          <label class="field-label" for="workoutPlanSource">Start from a planned session</label>
          <select class="input" id="workoutPlanSource" name="planSession">
            <option value="" ${!existing?.planSession ? "selected" : ""}>Custom workout</option>
            ${state.workoutPlan.map((session) => {
              const label = `${session.day} ${session.time} — ${session.title}`;
              return `<option value="${escapeHtml(session.id)}" ${existing?.planSession === label ? "selected" : ""}>${escapeHtml(label)}${session.optional ? " (Optional)" : ""}</option>`;
            }).join("")}
          </select>
        </div>
        <div>
          <label class="field-label" for="workoutNameInput">Session / Exercise</label>
          <input class="input" id="workoutNameInput" name="name" required value="${escapeHtml(existing?.name || "")}" placeholder="e.g., Upper Push — Bench + OHP + Dips" />
        </div>
        <div>
          <label class="field-label">Exercises</label>
          <div class="workout-exercise-editor" id="workoutLogExerciseEditor"></div>
          <button class="btn btn-sm btn-ghost workout-add-row" type="button" id="addWorkoutLogExerciseBtn">+ Add Exercise Row</button>
        </div>
        <div class="form-row-2">
          <div><label class="field-label" for="workoutNotesInput">Session notes</label><textarea class="input" id="workoutNotesInput" name="notes" rows="2" placeholder="Optional notes">${escapeHtml(existing?.notes || "")}</textarea></div>
          <div><label class="field-label" for="workoutRpeInput">Intensity (1-10)</label><input class="input" id="workoutRpeInput" type="number" name="rpe" min="1" max="10" value="${Number(existing?.rpe) || 8}" /></div>
        </div>
        <button class="btn btn-primary" type="submit">${existing ? "Save Workout Changes" : "Log Workout (+45 XP)"}</button>
      </form>
      `,
      (body, close) => {
        const source = body.querySelector("#workoutPlanSource");
        const editor = body.querySelector("#workoutLogExerciseEditor");
        bindWorkoutActivityEditor(body, "workoutLogExerciseEditor", "addWorkoutLogExerciseBtn", existingActivities);
        source.addEventListener("change", () => {
          const session = state.workoutPlan.find((item) => item.id === source.value);
          if (!session) {
            setWorkoutActivityEditor(editor);
            body.querySelector("#workoutNameInput").value = "";
            body.querySelector("#workoutNotesInput").value = "";
            return;
          }
          setWorkoutActivityEditor(editor, session.activities || []);
          body.querySelector("#workoutNameInput").value = session.title;
          body.querySelector("#workoutNotesInput").value = session.note || "";
        });

        body.querySelector("#workoutForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const activities = readWorkoutActivityEditor(editor);
          if (!activities.length) return toast("Add at least one exercise row");
          const plannedSession = state.workoutPlan.find((item) => item.id === fd.get("planSession"));
          const payload = {
            name: fd.get("name").toString().trim(),
            detail: activities.map((item) => `${item.name} — ${item.prescription} — ${item.sets}`).join("\n"),
            activities,
            notes: fd.get("notes").toString().trim(),
            rpe: Number(fd.get("rpe")) || 8,
            planSession: plannedSession ? `${plannedSession.day} ${plannedSession.time} — ${plannedSession.title}` : ""
          };
          if (existing) {
            Object.assign(existing, payload);
            saveState();
            toast("Workout updated");
          } else {
            state.workouts.unshift({ id: uid("wo"), date: localDateKey(), ...payload });
            addXp(45, "Workout logged");
          }
          renderAll();
          close();
        });
      }
    );
  }

  function showWorkoutSessionModal(existing = null) {
    openModal(
      existing ? "Edit Planned Session" : "Add Planned Session",
      `
      <form id="workoutPlanForm" class="stack-form">
        <div class="form-row-2">
          <label class="book-page-field">Day
            <select class="input" name="day">${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => `<option value="${day}" ${existing?.day === day ? "selected" : ""}>${day}</option>`).join("")}</select>
          </label>
          <label class="book-page-field">Time
            <select class="input" name="time"><option ${existing?.time === "Morning" ? "selected" : ""}>Morning</option><option ${existing?.time === "Evening" ? "selected" : ""}>Evening</option></select>
          </label>
        </div>
        <div>
          <label class="field-label" for="workoutPlanTitle">Session title</label>
          <input class="input" id="workoutPlanTitle" name="title" required maxlength="120" value="${escapeHtml(existing?.title || "")}" placeholder="e.g., Easy Run" />
        </div>
        <label class="book-page-field"><span><input type="checkbox" name="optional" ${existing?.optional ? "checked" : ""} /> Optional / flexible session</span></label>
        <div>
          <label class="field-label">Exercises or activities</label>
          <div class="workout-exercise-editor" id="workoutPlanExerciseEditor"></div>
          <button class="btn btn-sm btn-ghost workout-add-row" type="button" id="addWorkoutPlanExerciseBtn">+ Add Exercise Row</button>
        </div>
        <div>
          <label class="field-label" for="workoutPlanNote">Session notes</label>
          <textarea class="input" id="workoutPlanNote" name="note" rows="3" placeholder="Travel, fatigue, or form notes">${escapeHtml(existing?.note || "")}</textarea>
        </div>
        <button class="btn btn-primary" type="submit">${existing ? "Save Session" : "Add Session"}</button>
        ${existing ? `<button type="button" class="btn btn-ghost" data-delete-plan-session="${escapeHtml(existing.id)}">Remove Session</button>` : ""}
      </form>
      `,
      (body, close) => {
        bindWorkoutActivityEditor(body, "workoutPlanExerciseEditor", "addWorkoutPlanExerciseBtn", existing?.activities || []);
        body.querySelector("#workoutPlanForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const activities = readWorkoutActivityEditor(body.querySelector("#workoutPlanExerciseEditor"));
          const payload = {
            day: fd.get("day").toString(),
            time: fd.get("time").toString(),
            title: fd.get("title").toString().trim(),
            activities,
            note: fd.get("note").toString().trim(),
            optional: fd.has("optional")
          };
          if (!payload.title) return;
          if (existing) Object.assign(existing, payload);
          else state.workoutPlan.push({ id: uid("plan"), ...payload });
          saveState();
          renderAll();
          toast(existing ? "Planned session updated" : "Planned session added");
          close();
        });
      }
    );
  }

  function showBookModal() {
    openModal(
      "Add a Book",
      `
      <form id="bookForm" class="stack-form">
        <div>
          <label class="field-label" for="bookTitleInput">Book title</label>
          <input class="input" id="bookTitleInput" name="title" required maxlength="120" placeholder="e.g., Atomic Habits" />
        </div>
        <div>
          <label class="field-label" for="bookAuthorInput">Author</label>
          <input class="input" id="bookAuthorInput" name="author" maxlength="100" placeholder="e.g., James Clear" />
        </div>
        <div>
          <label class="field-label" for="bookPagesInput">Total pages</label>
          <input class="input" id="bookPagesInput" name="totalPages" type="number" min="1" max="100000" required placeholder="320" />
        </div>
        <button class="btn btn-primary" type="submit">Add to Reading List</button>
      </form>
      `,
      (body, close) => {
        body.querySelector("#bookForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const title = fd.get("title").toString().trim();
          const totalPages = Math.max(1, Number(fd.get("totalPages")) || 1);
          if (!title) return;
          state.books.unshift({
            id: uid("book"),
            title,
            author: fd.get("author").toString().trim(),
            totalPages,
            pagesRead: 0,
            status: "planned",
            addedDate: localDateKey(),
            finishedDate: ""
          });
          saveState();
          renderAll();
          toast("Book added to your reading list");
          close();
        });
      }
    );
  }

  function markJustCompleted(questId) {
    justCompletedQuestId = questId;
    clearTimeout(justCompletedTimer);
    justCompletedTimer = setTimeout(() => {
      justCompletedQuestId = null;
    }, 600);
    triggerRingCelebrate();
  }

  function toggleQuestToday(questId) {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;
    if (!quest.logs) quest.logs = {};
    const today = localDateKey();
    if (!quest.skipLogs) quest.skipLogs = {};

    if (Array.isArray(quest.subchecksTemplate) && quest.subchecksTemplate.length) {
      const targetDone = !Boolean(quest.logs[today]);
      const current = getSubchecksForDate(quest, today);
      const prevChecked = current.filter((s) => s.done).length;
      quest.subchecksByDate[today] = {};
      quest.subchecksTemplate.forEach((t) => {
        quest.subchecksByDate[today][t.id] = targetDone;
      });
      if (targetDone) {
        delete quest.skipLogs[today];
        quest.logs[today] = true;
        markJustCompleted(quest.id);
      } else {
        delete quest.logs[today];
      }
      const delta = (targetDone ? quest.subchecksTemplate.length - prevChecked : -prevChecked) * 5;
      if (delta !== 0) addXp(delta, targetDone ? `${quest.title} completed` : null);
    } else {
      if (quest.logs[today]) {
        delete quest.logs[today];
        addXp(-quest.xp);
      } else {
        delete quest.skipLogs[today];
        quest.logs[today] = true;
        markJustCompleted(quest.id);
        addXp(quest.xp, quest.title);
      }
    }
    saveState();
    renderAll();
  }

  function toggleSkipQuestToday(questId) {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;
    const today = localDateKey();
    if (!quest.logs) quest.logs = {};
    if (!quest.skipLogs) quest.skipLogs = {};
    if (quest.skipLogs[today]) {
      delete quest.skipLogs[today];
      toast("Quest returned to your to-do list");
    } else {
      delete quest.logs[today];
      if (Array.isArray(quest.subchecksTemplate) && quest.subchecksByDate?.[today]) {
        const partialCount = quest.subchecksTemplate.filter((item) => quest.subchecksByDate[today][item.id]).length;
        if (partialCount) addXp(-partialCount * 5);
        quest.subchecksByDate[today] = {};
      }
      quest.skipLogs[today] = true;
      toast("Quest skipped for today");
    }
    saveState();
    renderAll();
  }

  function toggleSubcheck(questId, subId) {
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest || !Array.isArray(quest.subchecksTemplate)) return;
    const today = localDateKey();
    if (!quest.logs) quest.logs = {};
    if (!quest.skipLogs) quest.skipLogs = {};
    getSubchecksForDate(quest, today);
    const map = quest.subchecksByDate[today];
    map[subId] = !map[subId];
    const allDone = quest.subchecksTemplate.every((t) => Boolean(map[t.id]));
    if (allDone) {
      delete quest.skipLogs[today];
      quest.logs[today] = true;
      markJustCompleted(quest.id);
    } else {
      delete quest.skipLogs[today];
      delete quest.logs[today];
    }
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

    const ring = document.getElementById("focusRingCircle");
    if (ring) {
      const circumference = 2 * Math.PI * 80;
      const ratio = timerDurationSec > 0 ? timerRemainingSec / timerDurationSec : 1;
      const offset = circumference * (1 - ratio);
      ring.style.strokeDasharray = circumference.toFixed(2);
      ring.style.strokeDashoffset = offset.toFixed(2);
    }
  }

  function setFocusRunningState(isRunning) {
    const card = document.getElementById("focusTimerCard");
    if (card) card.classList.toggle("running", isRunning);
  }

  function startFocusTimer() {
    if (timerInterval) return;
    document.getElementById("startTimerBtn").disabled = true;
    document.getElementById("pauseTimerBtn").disabled = false;
    setFocusRunningState(true);
    timerInterval = setInterval(() => {
      timerRemainingSec--;
      updateTimerDisplay();
      if (timerRemainingSec <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        setFocusRunningState(false);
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
    setFocusRunningState(false);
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
    const aura = document.getElementById("breathAura");
    const label = document.getElementById("breathPhaseText");
    const btn = document.getElementById("toggleBreathBtn");

    if (breathInterval) {
      clearInterval(breathInterval);
      breathInterval = null;
      orb.className = "breath-orb";
      if (aura) aura.classList.remove("active");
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
    if (aura) aura.classList.add("active");
    applyPhase();
    btn.textContent = "Stop Pacer";
    breathInterval = setInterval(applyPhase, 4000);
  }

  const CATEGORY_BG = {
    Mindset: "./assets/characters/shikamaru.jpg",
    Focus: "./assets/characters/ayanokoji.jpg",
    Fitness: "./assets/characters/inosuke.jpg",
    Nutrition: "./assets/characters/asta.jpg",
    Social: "./assets/characters/spiderman.svg"
  };

  const SLOT_BG = {
    Morning: "./assets/characters/shikamaru.jpg",
    Afternoon: "./assets/characters/ayanokoji.jpg",
    Evening: "./assets/characters/inosuke.jpg",
    Night: "./assets/characters/sasuke.jpg",
    Others: "./assets/characters/spiderman.svg"
  };

  const VIEW_BG = {
    habits: "./assets/characters/spiderman.svg",
    goals: "./assets/characters/shikamaru.jpg",
    focus: "./assets/characters/ayanokoji.jpg",
    body: "./assets/characters/inosuke.jpg",
    settings: "./assets/characters/sasuke.jpg"
  };

  function getCharacterOptions() {
    return state.profile.customAvatar
      ? [...CHARACTERS, { id: "custom", name: state.profile.customAvatarName || "My Image", role: "Uploaded image", img: state.profile.customAvatar }]
      : CHARACTERS;
  }

  function getActiveCharacter() {
    return getCharacterOptions().find((c) => c.id === state.profile.avatar) || CHARACTERS[0];
  }

  function setActiveCharacter(charId) {
    const chosen = getCharacterOptions().find((c) => c.id === charId);
    if (!chosen) return;
    state.profile.avatar = chosen.id;
    saveState();
    renderSidebarAndHeader();
    const heroBtn = document.getElementById("openAvatarPickerBtn");
    if (heroBtn) {
      heroBtn.classList.remove("avatar-swap");
      void heroBtn.offsetWidth;
      heroBtn.classList.add("avatar-swap");
    }
    toast(`Companion set: ${chosen.name}`);
  }

  function imageFileToDataUrl(file, size, square = false) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) return reject(new Error("Choose an image file"));
      if (file.size > 12 * 1024 * 1024) return reject(new Error("Choose an image under 12 MB"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read that image"));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Could not open that image"));
        image.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (square) {
            canvas.width = size; canvas.height = size;
            ctx.fillStyle = "#07090d";
            ctx.fillRect(0, 0, size, size);
            const scale = Math.max(size / image.width, size / image.height);
            const width = image.width * scale, height = image.height * scale;
            ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
          } else {
            const scale = Math.min(1, size / Math.max(image.width, image.height));
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);
            ctx.fillStyle = "#07090d";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          }
          resolve(canvas.toDataURL("image/jpeg", 0.86));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function showAvatarPickerModal() {
    const activeId = getActiveCharacter().id;
    openModal(
      "Choose Your Companion",
      `
      <div class="avatar-picker-grid">
        ${getCharacterOptions().map(
          (c) => `
          <button type="button" class="avatar-option-card ${c.id === activeId ? "selected" : ""}" data-select-avatar="${c.id}">
            <img src="${c.img}" alt="${escapeHtml(c.name)}" class="avatar-option-img" />
            <div class="avatar-option-name">${escapeHtml(c.name)}</div>
            <div class="avatar-option-role">${escapeHtml(c.role)}</div>
          </button>
        `
        ).join("")}
      </div>
      <div class="avatar-upload-row">
        <label class="btn btn-secondary file-btn">Upload Your Image<input type="file" id="customAvatarUpload" accept="image/*" hidden /></label>
      </div>
      ${state.profile.customAvatar ? `
        <div class="custom-avatar-manage">
          <label class="book-page-field">Uploaded character name<input class="input" id="customAvatarNameInput" maxlength="32" value="${escapeHtml(state.profile.customAvatarName || "My Image")}" /></label>
          <div class="header-actions"><button class="btn btn-sm btn-secondary" type="button" id="renameCustomAvatarBtn">Rename</button><button class="btn btn-sm btn-danger" type="button" id="deleteCustomAvatarBtn">Delete Image</button></div>
        </div>
      ` : ""}
      `,
      (body, close) => {
        body.querySelectorAll("[data-select-avatar]").forEach((btn) => {
          btn.addEventListener("click", () => {
            setActiveCharacter(btn.dataset.selectAvatar);
            close();
          });
        });
        body.querySelector("#customAvatarUpload").addEventListener("change", async (event) => {
          try {
            const image = await imageFileToDataUrl(event.target.files?.[0], 512);
            state.profile.customAvatar = image;
            state.profile.customAvatarName = "My Image";
            state.profile.avatar = "custom";
            saveState(); renderSidebarAndHeader(); close(); toast("Custom image selected");
          } catch (error) { toast(error.message); }
        });
        body.querySelector("#renameCustomAvatarBtn")?.addEventListener("click", () => {
          const name = body.querySelector("#customAvatarNameInput").value.trim();
          if (!name) return toast("Enter a name for your image");
          state.profile.customAvatarName = name;
          saveState(); renderSidebarAndHeader(); toast("Character renamed");
          showAvatarPickerModal();
        });
        body.querySelector("#deleteCustomAvatarBtn")?.addEventListener("click", () => {
          delete state.profile.customAvatar;
          delete state.profile.customAvatarName;
          if (state.profile.avatar === "custom") state.profile.avatar = CHARACTERS[0].id;
          saveState(); renderSidebarAndHeader(); toast("Uploaded image deleted");
          showAvatarPickerModal();
        });
      }
    );
  }

  // Renderers
  function renderSidebarAndHeader() {
    const levelInfo = getLevelInfo(state.profile.xp);
    const bestStreak = state.quests.reduce((m, q) => Math.max(m, getQuestStreak(q)), 0);
    const lvl = levelInfo.current.level;
    const rankTier = lvl >= 86 ? "apex" : lvl >= 51 ? "high" : lvl >= 26 ? "mid" : "low";
    const levelCard = document.getElementById("sidebarLevelCard");
    if (levelCard) levelCard.setAttribute("data-rank-tier", rankTier);

    const char = getActiveCharacter();
    const sidebarAvatar = document.getElementById("sidebarAvatarImg");
    if (sidebarAvatar) {
      sidebarAvatar.src = char.img;
      sidebarAvatar.alt = char.name;
    }
    const heroAvatar = document.getElementById("heroAvatarImg");
    if (heroAvatar) {
      heroAvatar.src = char.img;
      heroAvatar.alt = char.name;
    }
    const heroAvatarName = document.getElementById("heroAvatarName");
    if (heroAvatarName) heroAvatarName.textContent = char.name;

    const bgUrl = VIEW_BG[currentView] || char.img;
    const pageBgEl = document.getElementById("pageBackdropImg");
    if (pageBgEl) {
      const targetBg = `url("${bgUrl}")`;
      if (pageBgEl.style.backgroundImage !== targetBg) {
        pageBgEl.style.backgroundImage = targetBg;
        pageBgEl.classList.remove("backdrop-fade");
        void pageBgEl.offsetWidth;
        pageBgEl.classList.add("backdrop-fade");
      }
    }

    ["heroRingCard", "kpiRankCard", "settingsProfileCard"].forEach((id) => {
      const card = document.getElementById(id);
      if (card) card.style.setProperty("--card-bg-img", `url("${char.img}")`);
    });

    document.getElementById("sidebarLevelBadge").textContent = `LVL ${lvl}`;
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
    const activeStreak = state.quests.reduce((longest, quest) => Math.max(longest, getQuestStreak(quest)), 0);
    const bestStreakRecord = state.quests.reduce((longest, quest) => Math.max(longest, getBestQuestStreak(quest)), 0);
    const streakMilestones = getStreakMilestones(Math.max(activeStreak, bestStreakRecord));
    const nextMilestone = streakMilestones.find((item) => item.days > activeStreak) || {
      days: (Math.floor(activeStreak / 365) + 1) * 365,
      label: `${Math.floor(activeStreak / 365) + 1} years`
    };
    const previousMilestone = [...streakMilestones].reverse().find((item) => item.days <= activeStreak);
    const progressStart = previousMilestone ? previousMilestone.days : 0;
    const progressRange = nextMilestone.days - progressStart;
    const progressPct = progressRange > 0 ? Math.min(100, Math.round(((activeStreak - progressStart) / progressRange) * 100)) : 0;
    document.getElementById("resetDayNumber").textContent = activeStreak
      ? `${activeStreak}-day streak`
      : "Start your first streak";
    document.getElementById("resetJourneyMessage").textContent = activeStreak
      ? `Your longest active quest streak is ${activeStreak} day${activeStreak === 1 ? "" : "s"}. Keep it going.`
      : "Complete a quest today to earn your first streak milestone.";
    document.getElementById("resetProgressLabel").textContent = `Next goal: ${nextMilestone.label}`;
    document.getElementById("resetProgressPct").textContent = `${activeStreak} / ${nextMilestone.days} day${nextMilestone.days === 1 ? "" : "s"}`;
    document.getElementById("resetProgressFill").style.width = `${progressPct}%`;
    const doneCount = state.quests.filter((q) => q.logs && q.logs[today]).length;
    const skippedCount = state.quests.filter((q) => q.skipLogs && q.skipLogs[today]).length;
    const todoCount = Math.max(0, state.quests.length - doneCount - skippedCount);
    document.getElementById("questTodoCount").textContent = todoCount;
    document.getElementById("questDoneCount").textContent = doneCount;
    document.getElementById("questSkippedCount").textContent = skippedCount;
    document.querySelectorAll("[data-dashboard-filter]").forEach((button) => {
      const active = button.dataset.dashboardFilter === dashboardTaskFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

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
      const allItems = state.quests.filter((q) => q.slot === slot);
      const items = allItems.filter((q) => {
        const done = Boolean(q.logs && q.logs[today]);
        const skipped = Boolean(q.skipLogs && q.skipLogs[today]);
        if (dashboardTaskFilter === "done") return done;
        if (dashboardTaskFilter === "skipped") return skipped;
        return !done && !skipped;
      });
      const slotDoneCount = allItems.filter((q) => q.logs && q.logs[today]).length;
      const slotIcon = SLOT_ICONS[slot] || SLOT_ICONS.Others;
      const slotBg = SLOT_BG[slot] || CHARACTERS[0].img;
      return `
        <div class="slot-group card-themed" style="--card-bg-img: url('${slotBg}')">
          <div class="slot-group-header">
            <span class="slot-title-wrap">
              <span class="slot-anim-icon" aria-hidden="true">${slotIcon}</span>
              <span class="slot-title">${slot}</span>
            </span>
            <span class="slot-count">${slotDoneCount}/${allItems.length} done</span>
          </div>
          <div class="slot-items">
            ${
              items.length
                ? items
                    .map((item) => {
                      const done = Boolean(item.logs && item.logs[today]);
                      const skipped = Boolean(item.skipLogs && item.skipLogs[today]);
                      const isJustDone = justCompletedQuestId === item.id;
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
                                  ${glassDropletSvg(sc.done)}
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
                        <div class="plan-item ${done ? "done" : ""} ${skipped ? "skipped" : ""} ${isJustDone ? "just-completed" : ""}">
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
                              ${skipped ? `<button type="button" class="quest-action quest-undo" data-skip-quest="${item.id}">Undo skip</button>` : !done ? `<button type="button" class="quest-action" data-skip-quest="${item.id}">Skip today</button>` : ""}
                            </div>
                          </div>
                        </div>
                      `;
                    })
                    .join("")
                : emptyStateHtml(dashboardTaskFilter === "todo" ? `No ${slot.toLowerCase()} quests to do.` : dashboardTaskFilter === "done" ? `No ${slot.toLowerCase()} quests completed yet.` : `No ${slot.toLowerCase()} quests skipped.`)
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
                ${streakBadgeHtml(streak)}
              </div>
            `;
          })
          .join("")
      : emptyStateHtml("No quests yet.");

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
      : emptyStateHtml("No active goals yet.");
  }

  function renderHabitsView() {
    const filter = document.getElementById("habitCategoryFilter").value;
    const today = localDateKey();
    const list = state.quests.filter((q) => filter === "all" || q.category === filter);
    const el = document.getElementById("habitsFullList");

    if (!list.length) {
      el.innerHTML = emptyStateHtml("No quests match this filter. Create one to start tracking.");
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
        const catBg = CATEGORY_BG[q.category] || CHARACTERS[0].img;
        return `
          <div class="habit-card card-themed" style="--card-bg-img: url('${catBg}')">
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
                    ${streakBadgeHtml(streak)}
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
      el.innerHTML = emptyStateHtml('No goals yet. Click "+ New Goal" to define a measurable target.');
      return;
    }

    el.innerHTML = state.goals
      .map((g) => {
        const total = g.milestones.length || 1;
        const done = g.milestones.filter((m) => m.done).length;
        const pct = Math.round((done / total) * 100);
        const complete = pct === 100;
        const catBg = CATEGORY_BG[g.category] || CHARACTERS[0].img;
        return `
          <div class="goal-card card-themed ${complete ? "goal-complete" : ""}" style="--card-bg-img: url('${catBg}')">
            <div class="habit-card-top">
              <div>
                <div class="habit-row-title">${escapeHtml(g.title)}</div>
                <div class="plan-meta">
                  <span class="tag tag-${escapeHtml(g.category)}">${escapeHtml(g.category)}</span>
                  <span class="log-item-sub">Target: ${escapeHtml(g.targetDate || "Open")}</span>
                  ${complete ? goalTrophyBadgeHtml() : ""}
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
      : emptyStateHtml("No detox gates logged yet. Earn your scroll or resist the urge.");
  }

  function renderNutritionView() {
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
      : emptyStateHtml("No meals logged today.");

  }

  function renderWorkoutView() {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const timeOrder = { Morning: 0, Evening: 1 };
    const planList = document.getElementById("workoutPlanList");
    planList.innerHTML = state.workoutPlan.length
      ? days.map((day) => {
          const sessions = state.workoutPlan
            .filter((session) => session.day === day)
            .sort((a, b) => (timeOrder[a.time] ?? 2) - (timeOrder[b.time] ?? 2));
          if (!sessions.length) return "";
          return `
            <section class="workout-day-block">
              <h3 class="workout-day-heading">${day}</h3>
              <div class="workout-day-sessions">
                ${sessions.map((session) => `
                  <article class="workout-session-card">
                    <div class="workout-session-top">
                      <span class="workout-session-time">${escapeHtml(session.time)}</span>
                      ${session.optional ? `<span class="workout-optional">Optional</span>` : ""}
                      <button type="button" class="btn btn-sm btn-ghost" data-edit-workout-session="${escapeHtml(session.id)}">Edit</button>
                    </div>
                    <h4>${escapeHtml(session.title)}</h4>
                    <div class="workout-table-wrap">
                      <table class="workout-exercise-table">
                        <thead><tr><th>Exercise / Activity</th><th>Duration / Reps</th><th>Sets</th></tr></thead>
                        <tbody>${(Array.isArray(session.activities) ? session.activities : []).map((item) => `
                          <tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.prescription)}</td><td>${escapeHtml(item.sets)}</td></tr>
                        `).join("")}</tbody>
                      </table>
                    </div>
                    ${session.note ? `<p class="workout-session-note">${escapeHtml(session.note)}</p>` : ""}
                  </article>
                `).join("")}
              </div>
            </section>
          `;
        }).join("")
      : emptyStateHtml("No sessions in your weekly plan yet. Add one to build your schedule.");

    document.getElementById("workoutsList").innerHTML = state.workouts.length
      ? state.workouts
          .slice(0, 8)
          .map(
            (w) => `
        <div class="log-item">
          <div>
            <div><strong>${escapeHtml(w.name)}</strong></div>
            ${w.planSession ? `<div class="workout-source-label">${escapeHtml(w.planSession)}</div>` : ""}
            ${Array.isArray(w.activities) && w.activities.length ? workoutActivityTableHtml(w.activities) : `<div class="log-item-sub workout-log-detail">${escapeHtml(w.detail || "")}</div>`}
            ${w.notes ? `<div class="log-item-sub workout-session-note">${escapeHtml(w.notes)}</div>` : ""}
            <div class="log-item-sub workout-log-meta">RPE ${w.rpe}/10 • ${escapeHtml(w.date)}</div>
          </div>
          <div class="header-actions">
            <button class="btn btn-sm btn-ghost" type="button" data-edit-workout="${escapeHtml(w.id)}">Edit</button>
            <button class="icon-btn" data-delete-workout="${escapeHtml(w.id)}" aria-label="Remove workout">&times;</button>
          </div>
        </div>
      `
          )
          .join("")
      : emptyStateHtml("No workouts logged yet.");
  }

  function runTimeSeconds(timeValue) {
    if (typeof timeValue === "number") return Math.round(timeValue * 60);
    const [hours = 0, minutes = 0, seconds = 0] = String(timeValue || "").split(":").map(Number);
    return hours * 3600 + minutes * 60 + seconds;
  }

  function formatRunTime(totalSeconds) {
    const seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function formatRunPace(totalSeconds, distanceKm) {
    const distance = Number(distanceKm);
    if (!distance || !Number.isFinite(distance) || !totalSeconds) return "—";
    const paceSeconds = Math.round(totalSeconds / distance);
    return `${Math.floor(paceSeconds / 60)}:${String(paceSeconds % 60).padStart(2, "0")}/km`;
  }

  function raceDistanceKm(race) {
    const custom = state.raceDistances.find((item) => item.label === race.distance);
    if (custom) return custom.km;
    if (Number(race.distanceKm) > 0) return Number(race.distanceKm);
    return STANDARD_RACE_DISTANCES.find((item) => item.label === race.distance)?.km || 0;
  }

  function addGearRecord(name, initialMileage = 0) {
    const cleanName = String(name || "").trim();
    if (!cleanName) return { error: "Enter a gear name" };
    const existing = state.gears.find((gear) => gear.toLocaleLowerCase() === cleanName.toLocaleLowerCase());
    if (existing) return { error: `${existing} is already in your gear list` };
    state.gears.push(cleanName);
    state.gearMileageAdjustments[cleanName] = Math.max(0, Number(initialMileage) || 0);
    return { gear: cleanName };
  }

  function renameGearRecord(oldName, newName) {
    const cleanName = String(newName || "").trim();
    if (!cleanName) return { error: "Enter a gear name" };
    const duplicate = state.gears.find((gear) => gear.toLocaleLowerCase() === cleanName.toLocaleLowerCase() && gear !== oldName);
    if (duplicate) return { error: `${duplicate} is already in your gear list` };
    state.gears = state.gears.map((gear) => gear === oldName ? cleanName : gear);
    if (Object.prototype.hasOwnProperty.call(state.gearMileageAdjustments, oldName)) {
      state.gearMileageAdjustments[cleanName] = state.gearMileageAdjustments[oldName];
      delete state.gearMileageAdjustments[oldName];
    }
    state.runs = state.runs.map((run) => run.gear === oldName ? { ...run, gear: cleanName } : run);
    return { gear: cleanName };
  }

  function loggedMileageByGear() {
    return state.runs.reduce((mileage, run) => {
      const gear = String(run.gear || "").trim();
      if (!gear) return mileage;
      mileage[gear] = (mileage[gear] || 0) + (Number(run.distance) || 0);
      return mileage;
    }, {});
  }

  function runSummaryTotals() {
    const adjustments = state.runSummaryAdjustments || {};
    return {
      runCount: Math.max(0, state.runs.length + (Number(adjustments.runCount) || 0)),
      distanceKm: Math.max(0, state.runs.reduce((sum, run) => sum + (Number(run.distance) || 0), 0) + (Number(adjustments.distanceKm) || 0)),
      seconds: Math.max(0, state.runs.reduce((sum, run) => sum + runTimeSeconds(run.duration ?? run.time), 0) + (Number(adjustments.seconds) || 0)),
      raceCount: Math.max(0, state.races.length + (Number(adjustments.raceCount) || 0))
    };
  }

  function bestAttemptForDistance(distanceLabel, month = null) {
    const intervals = { "5K": [4.8, 5.2], "10K": [9.8, 10.2], "21.1K": [20.9, 21.3], "42.2K": [42, 42.4] };
    const interval = intervals[distanceLabel];
    if (!interval) return null;
    const attempts = [
      ...state.races.map((race) => ({
        id: race.id,
        date: race.date,
        distanceKm: raceDistanceKm(race),
        seconds: runTimeSeconds(race.time),
        pace: race.pace || formatRunPace(runTimeSeconds(race.time), raceDistanceKm(race)).replace(/\/km$/, ""),
        source: race.name || "Race"
      })),
      ...state.runs.map((run) => ({
        id: run.id,
        date: run.date,
        distanceKm: Number(run.distance),
        seconds: runTimeSeconds(run.duration ?? run.time),
        pace: run.pace || formatRunPace(runTimeSeconds(run.duration ?? run.time), run.distance).replace(/\/km$/, ""),
        source: `Daily run · ${run.date || "date not set"}`
      }))
    ].filter((attempt) => attempt.seconds > 0
      && attempt.distanceKm >= interval[0] && attempt.distanceKm <= interval[1]
      && (!month || attempt.date?.startsWith(month)));
    return attempts.sort((a, b) => a.seconds - b.seconds)[0] || null;
  }

  function renderRunsView() {
    const summary = runSummaryTotals();
    document.getElementById("runSummary").innerHTML = `
      <div class="run-stat"><span>Daily Runs</span><strong>${Math.round(summary.runCount)}</strong></div>
      <div class="run-stat"><span>Total Distance</span><strong>${summary.distanceKm.toFixed(1)} km</strong></div>
      <div class="run-stat"><span>Time Running</span><strong>${(summary.seconds / 3600).toFixed(1)} hr</strong></div>
      <div class="run-stat"><span>Completed Races</span><strong>${Math.round(summary.raceCount)}</strong></div>
    `;
    document.getElementById("completedRaceCount").textContent = Math.round(summary.raceCount);

    const goalDistances = ["5K", "10K", "21.1K", "42.2K"];
    document.getElementById("runPersonalBests").innerHTML = `
      <table class="run-summary-table"><thead><tr><th>Distance</th><th>Personal Best</th><th>Run / Race</th></tr></thead><tbody>
        ${goalDistances.map((distance) => {
          const best = bestAttemptForDistance(distance);
          return `<tr><td>${distance}</td><td>${best ? formatRunTime(best.seconds) : "No PB yet"}</td><td>${best ? escapeHtml(best.source) : "—"}</td></tr>`;
        }).join("")}
      </tbody></table>
    `;

    const goalsForm = document.getElementById("runGoalsForm");
    goalsForm.innerHTML = goalDistances.map((distance) => `
      <label>${distance}<input class="input" name="${distance}" type="text" inputmode="numeric" maxlength="8" pattern="[0-9]{2}:[0-5][0-9]:[0-5][0-9]" placeholder="00:00:00" value="${escapeHtml(state.runGoals[distance] || "00:00:00")}" /></label>
    `).join("") + `<button class="btn btn-sm btn-secondary" type="submit">Save Goals</button>`;

    const monthSelect = document.getElementById("runMonthSelect");
    const yearSelect = document.getElementById("runYearSelect");
    const currentDate = new Date();
    if (!monthSelect.dataset.initialized) {
      monthSelect.value = String(currentDate.getMonth() + 1).padStart(2, "0");
      monthSelect.dataset.initialized = "true";
    }
    const availableYears = new Set([currentDate.getFullYear()]);
    [...state.runs, ...state.races].forEach((item) => {
      const year = Number(String(item.date || "").slice(0, 4));
      if (Number.isInteger(year) && year > 0) availableYears.add(year);
    });
    const selectedYear = yearSelect.value || String(currentDate.getFullYear());
    yearSelect.innerHTML = [...availableYears].sort((a, b) => b - a).map((year) => `<option value="${year}">${year}</option>`).join("");
    yearSelect.value = availableYears.has(Number(selectedYear)) ? selectedYear : String(currentDate.getFullYear());
    const month = `${yearSelect.value}-${monthSelect.value}`;
    const monthRuns = state.runs.filter((run) => run.date?.startsWith(month));
    const monthDistance = monthRuns.reduce((sum, run) => sum + (Number(run.distance) || 0), 0);
    const monthlyBestRows = goalDistances.map((distance) => {
      const allTimeBest = bestAttemptForDistance(distance);
      const monthlyBest = bestAttemptForDistance(distance, month);
      const isPersonalBest = monthlyBest && allTimeBest && monthlyBest.seconds === allTimeBest.seconds;
      return `<tr><td>${distance}</td><td>${isPersonalBest ? formatRunTime(monthlyBest.seconds) : "No PB this month"}</td><td>${isPersonalBest ? escapeHtml(monthlyBest.pace) : "—"}</td></tr>`;
    }).join("");
    document.getElementById("runMonthlySummary").innerHTML = `
      <div class="run-month-total">${monthDistance.toFixed(1)} km across ${monthRuns.length} run${monthRuns.length === 1 ? "" : "s"}</div>
      <table class="run-summary-table"><thead><tr><th>Distance</th><th>Monthly Best</th><th>Pace / km</th></tr></thead><tbody>${monthlyBestRows}</tbody></table>
    `;

    const loggedMileage = loggedMileageByGear();
    const gearNames = [...new Set([...state.gears, ...Object.keys(loggedMileage)])].sort((a, b) => a.localeCompare(b));
    document.getElementById("runGearMileage").innerHTML = gearNames.length
      ? `<div class="gear-mileage-list">${gearNames.map((gear) => {
        const mileage = Math.max(0, (loggedMileage[gear] || 0) + (Number(state.gearMileageAdjustments[gear]) || 0));
        return `<div class="gear-mileage-item"><form class="gear-name-form" data-gear-name-form="${escapeHtml(gear)}"><input class="input" type="text" name="name" maxlength="80" required value="${escapeHtml(gear)}" aria-label="Gear name" /><button class="icon-btn" type="button" data-remove-gear="${escapeHtml(gear)}" aria-label="Remove ${escapeHtml(gear)}">&times;</button></form><form class="gear-mileage-form" data-gear-mileage-form="${escapeHtml(gear)}"><input class="input" type="number" name="mileage" min="0" max="1000000" step="0.1" value="${mileage.toFixed(1)}" aria-label="Mileage for ${escapeHtml(gear)} in kilometers" /><span>km</span><button class="btn btn-sm btn-secondary" type="submit">Save mileage</button></form></div>`;
      }).join("")}</div>`
      : emptyStateHtml("Add gear manually or log a run with gear to track mileage.");

    const runs = [...state.runs].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    document.getElementById("runList").innerHTML = runs.length ? `
      <table class="run-data-table"><thead><tr><th>Date</th><th>Run Type</th><th>Gear</th><th>Distance</th><th>Avg. Pace</th><th>Time</th><th>Comments</th><th></th></tr></thead><tbody>
      ${runs.map((run) => `<tr><td>${escapeHtml(run.date)}</td><td>${escapeHtml(run.type)}</td><td>${escapeHtml(run.gear || "—")}</td><td>${Number(run.distance).toFixed(2)} km</td><td>${escapeHtml(run.pace || formatRunPace(runTimeSeconds(run.duration ?? run.time), run.distance))}</td><td>${formatRunTime(runTimeSeconds(run.duration ?? run.time))}</td><td>${escapeHtml(run.notes || "")}</td><td><button class="btn btn-sm btn-ghost" type="button" data-edit-run="${escapeHtml(run.id)}">Edit</button><button class="icon-btn" type="button" data-delete-run="${escapeHtml(run.id)}" aria-label="Delete run">&times;</button></td></tr>`).join("")}
      </tbody></table>
    ` : emptyStateHtml("No daily runs logged yet.");

    const races = [...state.races].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    document.getElementById("raceList").innerHTML = races.length ? `
      <table class="run-data-table race-data-table"><thead><tr><th>S.No</th><th>Date</th><th>Race Name</th><th>Location</th><th>Distance</th><th>Pace</th><th>Time Taken</th><th></th></tr></thead><tbody>
      ${races.map((race, index) => `<tr><td>${index + 1}</td><td>${escapeHtml(race.date)}</td><td>${escapeHtml(race.name)}</td><td>${escapeHtml(race.location || "—")}</td><td>${escapeHtml(race.distance)}</td><td>${escapeHtml(race.pace || formatRunPace(runTimeSeconds(race.time), raceDistanceKm(race)))}</td><td>${formatRunTime(runTimeSeconds(race.time))}</td><td><button class="btn btn-sm btn-ghost" type="button" data-edit-race="${escapeHtml(race.id)}">Edit</button><button class="icon-btn" type="button" data-delete-race="${escapeHtml(race.id)}" aria-label="Delete race">&times;</button></td></tr>`).join("")}
      </tbody></table>
    ` : emptyStateHtml("No completed races recorded yet.");

    const upcoming = [...state.upcomingRaces].sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    document.getElementById("upcomingRaceList").innerHTML = upcoming.length ? upcoming.map((race) => `
      <article class="upcoming-race-item"><div><strong>${escapeHtml(race.name)}</strong><small>${escapeHtml(race.distance)}${race.location ? ` · ${escapeHtml(race.location)}` : ""} · ${escapeHtml(race.date)}</small></div><div class="header-actions"><button class="btn btn-sm btn-ghost" type="button" data-log-upcoming-race="${escapeHtml(race.id)}">Log Result</button><button class="icon-btn" type="button" data-delete-upcoming-race="${escapeHtml(race.id)}" aria-label="Delete upcoming race">&times;</button></div></article>
    `).join("") : emptyStateHtml("No upcoming races added.");

    const runForm = document.getElementById("runForm");
    const gearSelect = runForm.elements.gear;
    const selectedGear = gearSelect.value;
    const availableGears = [...new Set([...state.gears, ...state.runs.map((run) => run.gear).filter(Boolean)])].sort((a, b) => a.localeCompare(b));
    gearSelect.innerHTML = `<option value="">Select gear</option>${availableGears.map((gear) => `<option value="${escapeHtml(gear)}">${escapeHtml(gear)}</option>`).join("")}<option value="__add_new__">＋ Add new gear…</option>`;
    gearSelect.value = availableGears.includes(selectedGear) ? selectedGear : "";
    gearSelect.dataset.previousGear = gearSelect.value;
    if (!runForm.dataset.editId && !runForm.elements.date.value) runForm.elements.date.value = localDateKey();
    const raceForm = document.getElementById("raceForm");
    const raceDistanceSelect = raceForm.elements.distance;
    const selectedRaceDistance = raceDistanceSelect.value;
    const raceDistanceOptions = [...new Map([
      ...STANDARD_RACE_DISTANCES,
      ...state.raceDistances
    ].map((item) => [item.label.toLocaleLowerCase(), item])).values()];
    raceDistanceSelect.innerHTML = `${raceDistanceOptions.map((item) => `<option value="${escapeHtml(item.label)}">${escapeHtml(item.label)}</option>`).join("")}<option value="__add_distance__">＋ Add distance…</option>`;
    raceDistanceSelect.value = raceDistanceOptions.some((item) => item.label === selectedRaceDistance) ? selectedRaceDistance : "5K";
    raceDistanceSelect.dataset.previousDistance = raceDistanceSelect.value;
    if (!raceForm.elements.date.value) raceForm.elements.date.value = localDateKey();
  }

  function renderBooksView() {
    const reading = state.books.filter((book) => book.status === "reading").length;
    const finished = state.books.filter((book) => book.status === "finished").length;
    const planned = state.books.filter((book) => book.status === "planned").length;
    document.getElementById("bookSummary").innerHTML = `
      <span><strong>${reading}</strong> Reading</span>
      <span><strong>${planned}</strong> Want to Read</span>
      <span><strong>${finished}</strong> Finished</span>
    `;

    const list = document.getElementById("booksList");
    list.innerHTML = state.books.length
      ? state.books.map((book) => {
          const totalPages = Math.max(1, Number(book.totalPages) || 1);
          const pagesRead = Math.max(0, Math.min(totalPages, Number(book.pagesRead) || 0));
          const progress = Math.round((pagesRead / totalPages) * 100);
          const statusLabel = book.status === "finished" ? "Finished" : book.status === "reading" ? "Reading" : "Want to Read";
          return `
            <article class="book-card">
              <div class="book-card-top">
                <div class="book-cover-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 4.5A2.5 2.5 0 017.5 2H21v19H7.5A2.5 2.5 0 015 18.5zM5 4.5v14M9 7h8M9 11h8M9 15h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
                <div class="book-title-wrap">
                  <h3>${escapeHtml(book.title)}</h3>
                  <p>${escapeHtml(book.author || "Author not added")}</p>
                </div>
                <span class="book-status status-${escapeHtml(book.status)}">${statusLabel}</span>
                <button type="button" class="icon-btn" data-delete-book="${book.id}" aria-label="Remove ${escapeHtml(book.title)}">&times;</button>
              </div>
              <div class="book-progress-meta"><span>${pagesRead} of ${totalPages} pages</span><strong>${progress}%</strong></div>
              <div class="progress-track"><div class="progress-fill" style="width:${progress}%"></div></div>
              <form class="book-progress-form" data-book-progress-form="${book.id}">
                <label class="book-page-field"><span>Current page</span><input class="input" type="number" name="pagesRead" min="0" max="${totalPages}" value="${pagesRead}" ${book.status === "finished" ? "disabled" : ""} /></label>
                <button type="submit" class="btn btn-sm btn-secondary" ${book.status === "finished" ? "disabled" : ""}>Save progress</button>
                ${book.status === "finished" ? `<span class="book-finished-date">Finished ${escapeHtml(book.finishedDate || "")}</span>` : `<button type="button" class="btn btn-sm btn-ghost" data-finish-book="${book.id}">Mark finished</button>`}
              </form>
            </article>
          `;
        }).join("")
      : emptyStateHtml("Your reading list is empty. Add a book to start tracking your progress.");
  }

  function renderJournalView() {
    const list = document.getElementById("journalList");
    list.innerHTML = state.journalEntries.length ? [...state.journalEntries]
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
      .map((entry) => `
        <article class="personal-entry-card">
          <div class="personal-entry-heading"><div><h3>${escapeHtml(entry.title || "Journal entry")}</h3><small>${escapeHtml(entry.date || "")}</small></div><div class="header-actions"><button class="btn btn-sm btn-ghost" type="button" data-edit-journal="${escapeHtml(entry.id)}">Edit</button><button class="icon-btn" type="button" data-delete-journal="${escapeHtml(entry.id)}" aria-label="Delete entry">&times;</button></div></div>
          <p>${escapeHtml(entry.body).replace(/\n/g, "<br>")}</p>
        </article>
      `).join("") : emptyStateHtml("No journal entries yet. Start with a thought from today.");
  }

  function renderTodoView() {
    const list = document.getElementById("todoList");
    const statuses = [{ id: "todo", label: "Yet to do" }, { id: "inProgress", label: "In progress" }, { id: "done", label: "Done" }];
    const counts = Object.fromEntries(statuses.map(({ id }) => [id, state.todoItems.filter((task) => task.status === id).length]));
    document.querySelectorAll("[data-todo-tab]").forEach((button) => {
      const active = button.dataset.todoTab === todoStatusFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
      button.querySelector("[data-todo-count]").textContent = counts[button.dataset.todoTab] || 0;
    });
    const tasks = [...state.todoItems].filter((task) => task.status === todoStatusFilter).sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
    list.innerHTML = tasks.length ? tasks.map((task) => `
      <article class="todo-item ${task.status === "done" ? "is-done" : ""}">
        <div class="todo-task-label"><span>${escapeHtml(task.title)}</span>${task.dueDate ? `<small>${escapeHtml(task.dueDate)}</small>` : ""}</div>
        <select class="input todo-status-select" data-todo-status="${escapeHtml(task.id)}" aria-label="Status for ${escapeHtml(task.title)}">
          ${statuses.map(({ id, label }) => `<option value="${id}" ${task.status === id ? "selected" : ""}>${label}</option>`).join("")}
        </select>
        <button class="icon-btn" type="button" data-delete-todo="${escapeHtml(task.id)}" aria-label="Delete task">&times;</button>
      </article>
    `).join("") : emptyStateHtml(todoStatusFilter === "todo" ? "Nothing waiting to be done." : todoStatusFilter === "inProgress" ? "No tasks in progress." : "No completed tasks yet.");
  }

  function resetEntryForm(form, type) {
    form.reset();
    delete form.dataset.editId;
    form.querySelector('[type="submit"]').textContent = "Save Entry";
    form.querySelector(`[data-cancel-edit="${type}"]`).hidden = true;
  }

  function renderSettings() {
    document.getElementById("settingName").value = state.profile.name || "";
    document.getElementById("settingCalories").value = state.profile.calorieTarget;
    document.getElementById("settingProtein").value = state.profile.proteinTarget;
    document.getElementById("settingCarbs").value = state.profile.carbsTarget;
    document.getElementById("settingFat").value = state.profile.fatTarget;
    const summary = runSummaryTotals();
    const runSummaryForm = document.getElementById("settingsRunSummaryForm");
    runSummaryForm.elements.runCount.value = Math.round(summary.runCount);
    runSummaryForm.elements.distanceKm.value = summary.distanceKm.toFixed(1);
    runSummaryForm.elements.time.value = formatRunTime(summary.seconds);
    runSummaryForm.elements.raceCount.value = Math.round(summary.raceCount);
    document.getElementById("streakMilestoneEditor").innerHTML = state.streakMilestones.map((item) => streakMilestoneRowHtml(item)).join("");
  }

  function streakMilestoneRowHtml(item = {}) {
    return `<div class="streak-milestone-row" data-streak-milestone-row><input class="input" type="number" min="1" max="36500" data-streak-days value="${escapeHtml(item.days || "")}" placeholder="Days" aria-label="Milestone day count" /><input class="input" type="text" maxlength="40" data-streak-label value="${escapeHtml(item.label || "")}" placeholder="Goal label" aria-label="Milestone label" /><button class="icon-btn" type="button" data-remove-streak-milestone aria-label="Remove streak goal">&times;</button></div>`;
  }

  function saveStreakMilestones() {
    const entries = [...document.querySelectorAll("#streakMilestoneEditor [data-streak-milestone-row]")].map((row) => ({
      days: Number(row.querySelector("[data-streak-days]").value),
      label: row.querySelector("[data-streak-label]").value.trim()
    }));
    if (!entries.length || entries.some((item) => !Number.isInteger(item.days) || item.days < 1 || !item.label)) return toast("Each streak goal needs a day count and label");
    if (new Set(entries.map((item) => item.days)).size !== entries.length) return toast("Each streak goal needs a different day count");
    state.streakMilestones = entries.sort((a, b) => a.days - b.days);
    saveState(); renderAll(); toast("Streak goals saved");
  }

  function renderAll() {
    renderSidebarAndHeader();
    renderDashboard();
    if (currentView === "habits") renderHabitsView();
    if (currentView === "goals") renderGoalsView();
    if (currentView === "focus") renderFocusView();
    if (currentView === "nutrition") renderNutritionView();
    if (currentView === "workout") renderWorkoutView();
    if (currentView === "runs") renderRunsView();
    if (currentView === "books") renderBooksView();
    if (currentView === "journal") renderJournalView();
    if (currentView === "todo") renderTodoView();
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
    document.getElementById("addWorkoutBtn").addEventListener("click", () => showWorkoutModal());
    document.getElementById("addWorkoutSessionBtn").addEventListener("click", () => showWorkoutSessionModal());
    document.getElementById("toggleWorkoutPlanBtn").addEventListener("click", (event) => {
      const button = event.currentTarget;
      const plan = document.getElementById("workoutPlanList");
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.setAttribute("aria-label", expanded ? "Expand weekly training plan" : "Collapse weekly training plan");
      button.title = expanded ? "Expand" : "Collapse";
      button.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${expanded ? "M7.5 6l4 4-4 4" : "M6 7.5l4 4 4-4"}" /></svg>`;
      plan.hidden = expanded;
    });
    document.getElementById("restoreWorkoutPlanBtn").addEventListener("click", () => {
      if (!confirm("Restore the original weekly workout plan? Your edits to planned sessions will be replaced.")) return;
      state.workoutPlan = buildDefaultWorkoutPlan();
      saveState();
      renderAll();
      toast("Default weekly plan restored");
    });
    document.getElementById("addBookBtn").addEventListener("click", showBookModal);
    document.getElementById("habitCategoryFilter").addEventListener("change", renderHabitsView);
    document.getElementById("sidebarAvatarBtn").addEventListener("click", showAvatarPickerModal);
    document.getElementById("openAvatarPickerBtn").addEventListener("click", showAvatarPickerModal);
    document.getElementById("settingsAvatarBtn").addEventListener("click", showAvatarPickerModal);
    document.body.addEventListener("pointerdown", (e) => {
      if (e.clientX || e.clientY) {
        lastClickPoint = { x: e.clientX, y: e.clientY };
      }
    });

    document.body.addEventListener("click", (e) => {
      const todoTab = e.target.closest("[data-todo-tab]");
      if (todoTab) {
        todoStatusFilter = todoTab.dataset.todoTab;
        renderTodoView();
        return;
      }

      const editRun = e.target.closest("[data-edit-run]");
      if (editRun) {
        const run = state.runs.find((item) => item.id === editRun.dataset.editRun);
        if (!run) return;
        const form = document.getElementById("runForm");
        form.elements.date.value = run.date;
        form.elements.type.value = run.type;
        form.elements.gear.value = run.gear || "";
        form.elements.distance.value = run.distance;
        form.elements.duration.value = run.duration;
        form.elements.pace.value = run.pace || "";
        form.elements.notes.value = run.notes || "";
        form.dataset.editId = run.id;
        form.querySelector('[type="submit"]').textContent = "Save";
        document.getElementById("cancelRunEditBtn").hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        form.elements.distance.focus();
        return;
      }

      const deleteRun = e.target.closest("[data-delete-run]");
      if (deleteRun) {
        state.runs = state.runs.filter((item) => item.id !== deleteRun.dataset.deleteRun);
        saveState(); renderAll(); return;
      }

      const deleteRace = e.target.closest("[data-delete-race]");
      const editRace = e.target.closest("[data-edit-race]");
      if (editRace) {
        const race = state.races.find((item) => item.id === editRace.dataset.editRace);
        if (!race) return;
        const form = document.getElementById("raceForm");
        form.elements.date.value = race.date;
        form.elements.name.value = race.name;
        form.elements.location.value = race.location || "";
        form.elements.distance.value = race.distance;
        form.elements.pace.value = race.pace || "";
        form.elements.time.value = race.time;
        form.dataset.editId = race.id;
        form.querySelector('[type="submit"]').textContent = "Add";
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        form.elements.pace.focus();
        return;
      }
      if (deleteRace) {
        state.races = state.races.filter((item) => item.id !== deleteRace.dataset.deleteRace);
        saveState(); renderAll(); return;
      }

      const logUpcomingRace = e.target.closest("[data-log-upcoming-race]");
      if (logUpcomingRace) {
        const race = state.upcomingRaces.find((item) => item.id === logUpcomingRace.dataset.logUpcomingRace);
        if (!race) return;
        const form = document.getElementById("raceForm");
        form.elements.date.value = race.date;
        form.elements.name.value = race.name;
        form.elements.location.value = race.location || "";
        form.elements.distance.value = race.distance;
        form.dataset.upcomingRaceId = race.id;
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        form.elements.pace.focus();
        return;
      }

      const deleteUpcomingRace = e.target.closest("[data-delete-upcoming-race]");
      if (deleteUpcomingRace) {
        state.upcomingRaces = state.upcomingRaces.filter((item) => item.id !== deleteUpcomingRace.dataset.deleteUpcomingRace);
        saveState(); renderAll(); return;
      }

      const toggleQuest = e.target.closest("[data-toggle-quest]");
      if (toggleQuest) return toggleQuestToday(toggleQuest.dataset.toggleQuest);

      const skipQuest = e.target.closest("[data-skip-quest]");
      if (skipQuest) return toggleSkipQuestToday(skipQuest.dataset.skipQuest);

      const dashboardFilter = e.target.closest("[data-dashboard-filter]");
      if (dashboardFilter) {
        dashboardTaskFilter = dashboardFilter.dataset.dashboardFilter;
        return renderDashboard();
      }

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

      const editWorkout = e.target.closest("[data-edit-workout]");
      if (editWorkout) {
        const workout = state.workouts.find((item) => item.id === editWorkout.dataset.editWorkout);
        if (workout) showWorkoutModal(workout);
        return;
      }

      const editPlanSession = e.target.closest("[data-edit-workout-session]");
      if (editPlanSession) {
        const session = state.workoutPlan.find((item) => item.id === editPlanSession.dataset.editWorkoutSession);
        if (session) showWorkoutSessionModal(session);
        return;
      }

      const deletePlanSession = e.target.closest("[data-delete-plan-session]");
      if (deletePlanSession) {
        state.workoutPlan = state.workoutPlan.filter((item) => item.id !== deletePlanSession.dataset.deletePlanSession);
        saveState();
        closeModal();
        renderAll();
        toast("Planned session removed");
        return;
      }

      const finishBook = e.target.closest("[data-finish-book]");
      if (finishBook) {
        const book = state.books.find((item) => item.id === finishBook.dataset.finishBook);
        if (!book) return;
        const newlyFinished = book.status !== "finished";
        book.pagesRead = Number(book.totalPages) || 1;
        book.status = "finished";
        book.finishedDate = localDateKey();
        if (newlyFinished) addXp(50, "Book finished");
        saveState();
        renderAll();
        if (!newlyFinished) toast("Book is already finished");
        return;
      }

      const delBook = e.target.closest("[data-delete-book]");
      if (delBook) {
        state.books = state.books.filter((item) => item.id !== delBook.dataset.deleteBook);
        saveState();
        renderAll();
        return;
      }

      const editJournal = e.target.closest("[data-edit-journal]");
      if (editJournal) {
        const entry = state.journalEntries.find((item) => item.id === editJournal.dataset.editJournal);
        if (!entry) return;
        const form = document.getElementById("journalForm");
        form.elements.title.value = entry.title || "";
        form.elements.body.value = entry.body || "";
        form.dataset.editId = entry.id;
        form.querySelector('[type="submit"]').textContent = "Update Entry";
        form.querySelector('[data-cancel-edit="journal"]').hidden = false;
        form.elements.body.focus();
        return;
      }

      const delJournal = e.target.closest("[data-delete-journal]");
      if (delJournal) {
        state.journalEntries = state.journalEntries.filter((item) => item.id !== delJournal.dataset.deleteJournal);
        saveState(); renderAll(); return;
      }

      const delTodo = e.target.closest("[data-delete-todo]");
      if (delTodo) {
        state.todoItems = state.todoItems.filter((item) => item.id !== delTodo.dataset.deleteTodo);
        saveState(); renderAll(); return;
      }
    });

    document.getElementById("journalForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      const entry = { title: fd.get("title").toString().trim() || "Journal entry", body: fd.get("body").toString().trim() };
      if (form.dataset.editId) {
        const saved = state.journalEntries.find((item) => item.id === form.dataset.editId);
        if (saved) Object.assign(saved, entry);
      } else {
        state.journalEntries.unshift({ id: uid("journal"), ...entry, date: localDateKey(), createdAt: new Date().toISOString() });
      }
      resetEntryForm(form, "journal"); saveState(); renderAll(); toast("Journal entry saved");
    });

    document.getElementById("runForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      const run = {
        date: fd.get("date").toString(), type: fd.get("type").toString(), gear: fd.get("gear").toString().trim(),
        distance: Number(fd.get("distance")), duration: fd.get("duration").toString().trim(), pace: fd.get("pace").toString().trim(), notes: fd.get("notes").toString().trim()
      };
      if (form.dataset.editId) {
        const saved = state.runs.find((item) => item.id === form.dataset.editId);
        if (saved) Object.assign(saved, run);
        delete form.dataset.editId;
        form.querySelector('[type="submit"]').textContent = "Save";
        document.getElementById("cancelRunEditBtn").hidden = false;
        toast("Run updated");
      } else {
        state.runs.unshift({ id: uid("run"), ...run, createdAt: new Date().toISOString() });
        toast("Run saved");
      }
      form.reset(); saveState(); renderAll();
    });

    document.getElementById("cancelRunEditBtn").addEventListener("click", () => {
      const form = document.getElementById("runForm");
      form.reset(); delete form.dataset.editId;
      form.querySelector('[type="submit"]').textContent = "Save";
      document.getElementById("cancelRunEditBtn").hidden = false;
      form.elements.date.value = localDateKey();
    });

    document.getElementById("raceForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const fd = new FormData(form);
      const race = {
        date: fd.get("date").toString(), name: fd.get("name").toString().trim(),
        location: fd.get("location").toString().trim(), distance: fd.get("distance").toString(),
        distanceKm: state.raceDistances.find((item) => item.label === fd.get("distance").toString())?.km
          || STANDARD_RACE_DISTANCES.find((item) => item.label === fd.get("distance").toString())?.km
          || state.races.find((item) => item.id === form.dataset.editId && item.distance === fd.get("distance").toString())?.distanceKm
          || null,
        pace: fd.get("pace").toString().trim(), time: fd.get("time").toString().trim()
      };
      const wasEditing = Boolean(form.dataset.editId);
      if (wasEditing) {
        const saved = state.races.find((item) => item.id === form.dataset.editId);
        if (saved) Object.assign(saved, race);
        delete form.dataset.editId;
        form.querySelector('[type="submit"]').textContent = "Add";
      } else {
        state.races.unshift({ id: uid("race"), ...race });
      }
      if (!wasEditing && form.dataset.upcomingRaceId) {
        state.upcomingRaces = state.upcomingRaces.filter((item) => item.id !== form.dataset.upcomingRaceId);
        delete form.dataset.upcomingRaceId;
      }
      form.reset();
      saveState(); renderAll(); toast(wasEditing ? "Race updated" : "Race saved");
    });

    document.getElementById("cancelRaceEditBtn").addEventListener("click", () => {
      const form = document.getElementById("raceForm");
      form.reset(); delete form.dataset.editId; delete form.dataset.upcomingRaceId;
      form.querySelector('[type="submit"]').textContent = "Add";
      form.elements.date.value = localDateKey();
    });

    document.getElementById("upcomingRaceForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      state.upcomingRaces.push({ id: uid("upcoming"), name: fd.get("name").toString().trim(), location: fd.get("location").toString().trim(), distance: fd.get("distance").toString(), date: fd.get("date").toString() });
      e.currentTarget.reset(); saveState(); renderAll(); toast("Upcoming race added");
    });

    document.getElementById("runGoalsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      state.runGoals = Object.fromEntries(["5K", "10K", "21.1K", "42.2K"].map((distance) => [distance, fd.get(distance).toString()]));
      saveState(); toast("Run goals saved");
    });
    document.getElementById("runMonthSelect").addEventListener("change", renderRunsView);
    document.getElementById("runYearSelect").addEventListener("change", renderRunsView);
    document.getElementById("addGearForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const fd = new FormData(form);
      const result = addGearRecord(fd.get("name"), fd.get("mileage"));
      if (result.error) return toast(result.error);
      form.reset();
      form.elements.mileage.value = "0";
      saveState(); renderRunsView(); toast("Gear added");
    });
    document.getElementById("runGearMileage").addEventListener("click", (event) => {
      const removeButton = event.target.closest("[data-remove-gear]");
      if (!removeButton) return;
      const gear = removeButton.dataset.removeGear;
      openModal("Remove Gear", `
        <div class="stack-form">
          <p class="card-sub">Remove <strong>${escapeHtml(gear)}</strong>? Runs using this gear will remain saved, with their gear field cleared.</p>
          <div class="header-actions"><button class="btn btn-primary" id="confirmRemoveGearBtn" type="button">Remove Gear</button><button class="btn btn-ghost" id="cancelRemoveGearBtn" type="button">Cancel</button></div>
        </div>
      `, (body, close) => {
        body.querySelector("#confirmRemoveGearBtn").addEventListener("click", () => {
          state.gears = state.gears.filter((item) => item !== gear);
          delete state.gearMileageAdjustments[gear];
          state.runs = state.runs.map((run) => run.gear === gear ? { ...run, gear: "" } : run);
          saveState(); close(); renderRunsView(); toast("Gear removed");
        });
        body.querySelector("#cancelRemoveGearBtn").addEventListener("click", close);
      });
    });
    const commitGearName = (form) => {
      const oldName = form.dataset.gearNameForm;
      const input = form.elements.name;
      const result = renameGearRecord(oldName, input.value);
      if (result.error) {
        input.value = oldName;
        toast(result.error);
        return false;
      }
      if (result.gear === oldName) return true;
      saveState(); renderRunsView(); toast("Gear name updated");
      return true;
    };
    document.getElementById("runGearMileage").addEventListener("change", (event) => {
      const form = event.target.closest("[data-gear-name-form]");
      if (form) commitGearName(form);
    });
    document.getElementById("runGearMileage").addEventListener("submit", (event) => {
      const nameForm = event.target.closest("[data-gear-name-form]");
      if (nameForm) {
        event.preventDefault();
        commitGearName(nameForm);
        return;
      }
      const form = event.target.closest("[data-gear-mileage-form]");
      if (!form) return;
      event.preventDefault();
      const gear = form.dataset.gearMileageForm;
      const mileage = Math.max(0, Number(new FormData(form).get("mileage")) || 0);
      const loggedMileage = loggedMileageByGear();
      state.gearMileageAdjustments[gear] = mileage - (loggedMileage[gear] || 0);
      saveState(); renderRunsView(); toast(`${gear} mileage updated`);
    });
    document.getElementById("runForm").elements.gear.addEventListener("change", (event) => {
      if (event.currentTarget.value !== "__add_new__") return;
      const select = event.currentTarget;
      const previousGear = select.dataset.previousGear || "";
      openModal("Add New Gear", `
        <form class="stack-form" id="newGearForm">
          <label class="field-label" for="newGearName">Gear name</label>
          <input class="input" id="newGearName" name="gear" type="text" maxlength="80" required placeholder="e.g., Revolution 8" />
          <label class="field-label" for="newGearMileage">Starting mileage (km)</label>
          <input class="input" id="newGearMileage" name="mileage" type="number" min="0" max="1000000" step="0.1" value="0" />
          <div class="header-actions"><button class="btn btn-primary" type="submit">Add Gear</button><button class="btn btn-ghost" id="cancelNewGearBtn" type="button">Cancel</button></div>
        </form>
      `, (body, close) => {
        const form = body.querySelector("#newGearForm");
        form.addEventListener("submit", (submitEvent) => {
          submitEvent.preventDefault();
          const fd = new FormData(form);
          const result = addGearRecord(fd.get("gear"), fd.get("mileage"));
          if (result.error) return toast(result.error);
          select.value = result.gear;
          select.dataset.previousGear = result.gear;
          saveState(); close(); renderRunsView(); toast("Gear added");
        });
        body.querySelector("#cancelNewGearBtn").addEventListener("click", () => {
          select.value = previousGear;
          close();
        });
        body.querySelector("#newGearName").focus();
      });
    });
    document.getElementById("raceForm").elements.distance.addEventListener("change", (event) => {
      const select = event.currentTarget;
      if (select.value !== "__add_distance__") {
        select.dataset.previousDistance = select.value;
        return;
      }
      const previousDistance = select.dataset.previousDistance || "5K";
      openModal("Add Race Distance", `
        <form class="stack-form" id="newRaceDistanceForm">
          <label class="field-label" for="newRaceDistanceLabel">Distance label</label>
          <input class="input" id="newRaceDistanceLabel" name="label" type="text" maxlength="30" required placeholder="e.g., 8K" />
          <label class="field-label" for="newRaceDistanceKm">Distance (km)</label>
          <input class="input" id="newRaceDistanceKm" name="km" type="number" min="0.01" max="1000" step="0.01" required placeholder="8" />
          <div class="header-actions"><button class="btn btn-primary" type="submit">Add Distance</button><button class="btn btn-ghost" id="cancelNewRaceDistanceBtn" type="button">Cancel</button></div>
        </form>
      `, (body, close) => {
        const form = body.querySelector("#newRaceDistanceForm");
        form.addEventListener("submit", (submitEvent) => {
          submitEvent.preventDefault();
          const fd = new FormData(form);
          const label = fd.get("label").toString().trim();
          const km = Number(fd.get("km"));
          if (!label || !Number.isFinite(km) || km <= 0) return toast("Enter a distance label and kilometers");
          const existing = [...STANDARD_RACE_DISTANCES, ...state.raceDistances].find((item) => item.label.toLocaleLowerCase() === label.toLocaleLowerCase());
          if (existing) return toast(`${existing.label} is already in the distance list`);
          state.raceDistances.push({ label, km });
          select.value = label;
          select.dataset.previousDistance = label;
          saveState(); close(); renderRunsView();
          document.getElementById("raceForm").elements.distance.value = label;
          document.getElementById("raceForm").elements.distance.dataset.previousDistance = label;
          toast("Race distance added");
        });
        body.querySelector("#cancelNewRaceDistanceBtn").addEventListener("click", () => {
          select.value = previousDistance;
          close();
        });
        body.querySelector("#newRaceDistanceLabel").focus();
      });
    });

    document.getElementById("addStreakMilestoneBtn").addEventListener("click", () => {
      document.getElementById("streakMilestoneEditor").insertAdjacentHTML("beforeend", streakMilestoneRowHtml());
    });
    document.getElementById("streakMilestoneEditor").addEventListener("click", (e) => {
      const remove = e.target.closest("[data-remove-streak-milestone]");
      if (remove) remove.closest("[data-streak-milestone-row]").remove();
    });
    document.getElementById("saveStreakMilestonesBtn").addEventListener("click", saveStreakMilestones);

    document.querySelectorAll("[data-cancel-edit]").forEach((button) => button.addEventListener("click", () => {
      resetEntryForm(button.closest("form"), button.dataset.cancelEdit);
    }));

    document.getElementById("todoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      state.todoItems.unshift({ id: uid("todo"), title: fd.get("title").toString().trim(), dueDate: fd.get("dueDate").toString(), status: "todo", done: false, createdAt: new Date().toISOString() });
      e.currentTarget.reset(); saveState(); renderAll();
    });

    document.getElementById("booksList").addEventListener("submit", (e) => {
      const form = e.target.closest("[data-book-progress-form]");
      if (!form) return;
      e.preventDefault();
      const book = state.books.find((item) => item.id === form.dataset.bookProgressForm);
      if (!book) return;
      const previousStatus = book.status;
      const submittedPages = Number(new FormData(form).get("pagesRead")) || 0;
      const totalPages = Math.max(1, Number(book.totalPages) || 1);
      book.pagesRead = Math.max(0, Math.min(totalPages, submittedPages));
      book.status = book.pagesRead >= totalPages ? "finished" : book.pagesRead > 0 ? "reading" : "planned";
      book.finishedDate = book.status === "finished" ? localDateKey() : "";
      if (book.status === "finished" && previousStatus !== "finished") addXp(50, "Book finished");
      saveState();
      renderAll();
      if (book.status !== "finished" || previousStatus === "finished") toast("Reading progress saved");
    });

    document.body.addEventListener("change", (e) => {
      const todoStatus = e.target.closest("[data-todo-status]");
      if (todoStatus) {
        const task = state.todoItems.find((item) => item.id === todoStatus.dataset.todoStatus);
        if (task) { task.status = todoStatus.value; task.done = task.status === "done"; saveState(); renderTodoView(); }
        return;
      }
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

    document.getElementById("settingsRunSummaryForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const runCount = Number(values.get("runCount"));
      const distanceKm = Number(values.get("distanceKm"));
      const seconds = runTimeSeconds(values.get("time").toString());
      const raceCount = Number(values.get("raceCount"));
      if (![runCount, raceCount].every(Number.isInteger) || distanceKm < 0 || !Number.isFinite(distanceKm) || seconds < 0) {
        return toast("Enter valid run summary totals");
      }
      const loggedDistance = state.runs.reduce((sum, run) => sum + (Number(run.distance) || 0), 0);
      const loggedSeconds = state.runs.reduce((sum, run) => sum + runTimeSeconds(run.duration ?? run.time), 0);
      state.runSummaryAdjustments = {
        runCount: runCount - state.runs.length,
        distanceKm: distanceKm - loggedDistance,
        seconds: seconds - loggedSeconds,
        raceCount: raceCount - state.races.length
      };
      saveState();
      renderAll();
      toast("Overall run summary updated");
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

    document.getElementById("clearAllDataBtn").addEventListener("click", () => {
      if (!confirm("Reset all app data? This cannot be undone unless you have exported a backup.")) return;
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
