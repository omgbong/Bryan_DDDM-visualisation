/* Mandarin Sales Assistant — front-end logic
 * - Curated preset library (instant, offline) keyed by English keywords.
 * - Date-phrase scheduler computed locally.
 * - Free-text keywords fall back to the AI endpoint (/api/generate).
 * - Pinyin is generated from Hanzi in the browser via pinyin-pro, so every
 *   response (preset or AI) shows consistent tone-marked Han Yu Pin Yin.
 */

// ----- Preset library -------------------------------------------------------
// Each preset: id, label (chip text), group, keywords (match aliases),
// hanzi, english. Pinyin is derived automatically.
const PRESETS = [
  {
    id: "intro",
    label: "Intro",
    group: "Openers",
    keywords: ["intro", "introduction", "hello", "hi", "opening", "open"],
    hanzi:
      "你好，我叫Bryan，来自Skills Development Academy，我们是一家政府认证的培训机构。现在政府为企业学习人工智能提供高达95%的补贴。",
    english:
      "Hello, my name is Bryan from Skills Development Academy, a government-certified training institute. The government currently offers up to 95% subsidy for companies to learn AI.",
  },
  {
    id: "about",
    label: "About SDA",
    group: "Openers",
    keywords: ["about", "who", "company", "sda", "what is sda", "who are you"],
    hanzi:
      "Skills Development Academy 是一家政府认证的培训机构，专注于人工智能、专业技能和软技能课程。我们与新加坡技能创前程紧密合作。",
    english:
      "Skills Development Academy is a government-certified training institute focused on AI, professional skills and soft-skills courses. We work closely with SkillsFuture Singapore.",
  },
  {
    id: "pic",
    label: "Person in charge",
    group: "Openers",
    keywords: ["pic", "person in charge", "boss", "decision maker", "manager", "hr"],
    hanzi: "请问我可以和贵公司负责培训事务的负责人通话吗？",
    english:
      "May I speak with the person in charge of training matters at your company?",
  },
  {
    id: "construction",
    label: "Construction",
    group: "Industries",
    keywords: ["construction", "建筑", "contractor", "building"],
    hanzi:
      "建筑公司同样可以利用人工智能。例如报价、电子邮件、数据管理等都可以通过人工智能来优化或自动化。",
    english:
      "Construction companies can also use AI. For example, quotations, emails, and data management can all be optimised or automated with AI.",
  },
  {
    id: "beauty",
    label: "Beauty",
    group: "Industries",
    keywords: ["beauty", "美容", "salon", "spa", "aesthetics"],
    hanzi:
      "美容行业也能从人工智能中受益。比如预约管理、客户跟进、社交媒体内容和营销，都可以借助人工智能来提升效率。",
    english:
      "The beauty industry can also benefit from AI — appointment management, customer follow-ups, social media content and marketing can all be made more efficient with AI.",
  },
  {
    id: "fnb",
    label: "Hawker / F&B",
    group: "Industries",
    keywords: ["hawker", "f&b", "fnb", "food", "restaurant", "餐饮", "cafe", "kitchen"],
    hanzi:
      "餐饮和小贩生意同样可以使用人工智能。比如库存管理、菜单定价、回复顾客评价和营销，都可以通过人工智能来简化。",
    english:
      "F&B and hawker businesses can also use AI — inventory management, menu pricing, replying to customer reviews and marketing can all be simplified with AI.",
  },
  {
    id: "retail",
    label: "Retail",
    group: "Industries",
    keywords: ["retail", "shop", "store", "零售", "ecommerce", "online store"],
    hanzi:
      "零售业可以用人工智能来管理库存、分析销售数据，并自动生成产品描述和营销内容，从而节省时间、提高销量。",
    english:
      "Retail can use AI to manage inventory, analyse sales data, and auto-generate product descriptions and marketing content — saving time and boosting sales.",
  },
  {
    id: "email",
    label: "AI for email",
    group: "Value",
    keywords: ["email", "emails", "电子邮件", "writing", "reply"],
    hanzi:
      "人工智能可以帮您快速撰写和回复电子邮件，节省时间，同时保持专业的语气。",
    english:
      "AI can help you quickly write and reply to emails — saving time while keeping a professional tone.",
  },
  {
    id: "courses",
    label: "Courses offered",
    group: "Value",
    keywords: ["courses", "course", "offer", "training", "programs", "课程"],
    hanzi:
      "我们提供人工智能、专业技能和社交软技能方面的课程，帮助企业和员工保持竞争力。",
    english:
      "We offer courses in AI, professional skills and soft social skills to help companies and staff stay competitive.",
  },
  {
    id: "subsidy",
    label: "Subsidy / funding",
    group: "Value",
    keywords: ["subsidy", "funding", "grant", "grants", "补贴", "subsidies", "support"],
    hanzi:
      "目前政府为企业人工智能培训提供高达95%的补贴。具体金额取决于贵公司的情况，我可以安排我的上级为您详细讲解。",
    english:
      "Currently the government provides up to 95% subsidy for company AI training. The exact amount depends on your company's situation — I can arrange for my senior to explain the details.",
  },
  {
    id: "cost",
    label: "Cost / is it free",
    group: "Value",
    keywords: ["cost", "price", "free", "how much", "expensive", "价格", "费用"],
    hanzi:
      "由于政府补贴，企业实际支付的费用非常低，有些情况甚至接近免费。具体费用我可以请我的上级为您详细说明。",
    english:
      "Because of the government subsidy, the actual cost to companies is very low — in some cases close to free. My senior can explain the exact cost to you.",
  },
  {
    id: "busy",
    label: "They're busy",
    group: "Objections",
    keywords: ["busy", "no time", "later", "忙", "not now"],
    hanzi:
      "我理解您现在很忙。我只需要一两分钟，之后我们可以安排一个更合适的时间详谈。",
    english:
      "I understand you're busy. I just need a minute or two, then we can arrange a more convenient time to talk in detail.",
  },
  {
    id: "skeptical",
    label: "Sounds like a scam",
    group: "Objections",
    keywords: ["scam", "real", "legit", "trust", "skeptical", "骗", "真的吗"],
    hanzi:
      "完全理解您的顾虑。我们是政府认证的培训机构，相关补贴也是由政府提供的。我可以安排面对面的会面，让您更安心地了解详情。",
    english:
      "I completely understand your concern. We are a government-certified training institute, and the subsidies come from the government. I can arrange an in-person meeting so you can learn the details with peace of mind.",
  },
  {
    id: "meeting",
    label: "Arrange meeting",
    group: "Closing",
    keywords: ["meeting", "arrange", "schedule meeting", "senior", "follow up", "next step"],
    hanzi:
      "很高兴您感兴趣。我无法在电话里详细说明所有细节，但我可以安排您与我的上级会面，让他更详细地为您介绍您可能符合哪些资助条件。",
    english:
      "I'm glad you're interested. I can't cover all the details over the phone, but I can arrange for you to meet my senior, who can explain in more detail which funding you may qualify for.",
  },
];

// ----- Pinyin ---------------------------------------------------------------
function toPinyin(hanzi) {
  try {
    // pinyin-pro exposes a global `pinyinPro` from the CDN build.
    return pinyinPro.pinyin(hanzi, { nonZh: "consecutive", toneType: "symbol" });
  } catch (e) {
    return "";
  }
}

// ----- Scheduling -----------------------------------------------------------
const CN_WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
const DAY_ALIASES = {
  sunday: 0, sun: 0, monday: 1, mon: 1, tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3, thursday: 4, thu: 4, thur: 4, thurs: 4,
  friday: 5, fri: 5, saturday: 6, sat: 6,
};

// Next future occurrence of a weekday (0=Sun..6=Sat). Same-day => next week.
function nextDateForWeekday(targetDow) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let diff = (targetDow - today.getDay() + 7) % 7;
  if (diff === 0) diff = 7;
  const d = new Date(today);
  d.setDate(today.getDate() + diff);
  return d;
}

// Parse a time string like "10am", "2pm", "2.30pm", "14:00", "10:30", "2".
function parseTime(str) {
  if (!str) return null;
  const m = str.toLowerCase().trim().match(/^(\d{1,2})[:.h]?(\d{2})?\s*(am|pm)?$/);
  if (!m) return null;
  let hour = parseInt(m[1], 10);
  const minute = m[2] ? parseInt(m[2], 10) : 0;
  const mer = m[3];
  if (hour > 23 || minute > 59) return null;
  if (mer === "pm" && hour < 12) hour += 12;
  else if (mer === "am" && hour === 12) hour = 0;
  else if (!mer && hour >= 1 && hour <= 7) hour += 12; // business-hours guess
  return { hour, minute };
}

function chineseTime(hour, minute) {
  let period;
  if (hour < 12) period = "上午";
  else if (hour === 12) period = "中午";
  else if (hour < 18) period = "下午";
  else period = "晚上";
  let h12 = hour % 12;
  if (h12 === 0) h12 = 12;
  let minPart = "";
  if (minute === 30) minPart = "半";
  else if (minute > 0) minPart = `${minute}分`;
  return `${period}${h12}点${minPart}`;
}

// Build the "are you free at..." phrase for a date + time.
function buildSchedulePhrase(date, time) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = CN_WEEKDAYS[date.getDay()];
  const timeStr = chineseTime(time.hour, time.minute);
  const hanzi = `您${month}月${day}日${weekday}${timeStr}有空吗？`;
  const enTime = formatEnglishTime(time.hour, time.minute);
  const english = `Are you free on ${month}/${day} (${weekday.replace("星期", "")}-day), at ${enTime}?`;
  return { hanzi, english, topic: "Schedule" };
}

function formatEnglishTime(hour, minute) {
  const mer = hour < 12 ? "am" : "pm";
  let h12 = hour % 12;
  if (h12 === 0) h12 = 12;
  const mm = minute === 0 ? "" : `:${String(minute).padStart(2, "0")}`;
  return `${h12}${mm}${mer}`;
}

// Try to interpret a free-text keyword as a scheduling request.
// Returns a response object, or null if it isn't one.
function tryScheduling(raw) {
  const text = raw.toLowerCase();
  const isSched = /\b(schedule|book|meet|meeting|appointment|available|free)\b/.test(text);

  let foundDay = null;
  for (const [alias, dow] of Object.entries(DAY_ALIASES)) {
    if (new RegExp(`\\b${alias}\\b`).test(text)) {
      foundDay = dow;
      break;
    }
  }
  const timeMatch = text.match(/\b(\d{1,2}([:.h]\d{2})?\s*(am|pm)?)\b/);
  let foundTime = null;
  if (timeMatch && /am|pm|[:.h]/.test(timeMatch[0])) {
    foundTime = parseTime(timeMatch[0]);
  } else if (timeMatch && foundDay !== null) {
    foundTime = parseTime(timeMatch[0]);
  }

  // Specific date phrase only when we have a concrete day.
  if (foundDay !== null) {
    const date = handleRelative(text) || nextDateForWeekday(foundDay);
    const time = foundTime || { hour: 10, minute: 0 };
    return buildSchedulePhrase(date, time);
  }

  if (text.includes("tomorrow") || text.includes("today")) {
    const date = handleRelative(text);
    const time = foundTime || { hour: 10, minute: 0 };
    return buildSchedulePhrase(date, time);
  }

  // Generic "let's arrange a meeting" — defer details to senior.
  if (isSched) {
    const p = PRESETS.find((x) => x.id === "meeting");
    return { hanzi: p.hanzi, english: p.english, topic: "Arrange meeting" };
  }
  return null;
}

function handleRelative(text) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (text.includes("tomorrow")) {
    const d = new Date(today);
    d.setDate(today.getDate() + 1);
    return d;
  }
  if (text.includes("today")) return today;
  return null;
}

// ----- Keyword matching -----------------------------------------------------
function matchPreset(raw) {
  const text = raw.toLowerCase().trim();
  // Exact alias first.
  for (const p of PRESETS) {
    if (p.keywords.some((k) => k === text)) return p;
  }
  // Substring / contained alias.
  for (const p of PRESETS) {
    if (p.keywords.some((k) => text.includes(k) || k.includes(text))) return p;
  }
  return null;
}

// ----- Rendering ------------------------------------------------------------
const els = {
  result: document.getElementById("result"),
  topic: document.getElementById("result-topic"),
  source: document.getElementById("result-source"),
  hanzi: document.getElementById("out-hanzi"),
  pinyin: document.getElementById("out-pinyin"),
  english: document.getElementById("out-english"),
  status: document.getElementById("status-msg"),
  input: document.getElementById("keyword-input"),
};

let lastHanzi = "";

function showResult({ hanzi, english, topic, source }) {
  lastHanzi = hanzi;
  els.topic.textContent = topic || "";
  els.source.textContent = source === "ai" ? "AI-generated" : "Preset";
  els.hanzi.textContent = hanzi;
  els.pinyin.textContent = toPinyin(hanzi);
  els.english.textContent = english || "";
  els.result.classList.remove("hidden");
  hideStatus();
  els.result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showStatus(msg, isError = false) {
  els.status.textContent = msg;
  els.status.classList.remove("hidden");
  els.status.classList.toggle("error", isError);
}
function hideStatus() {
  els.status.classList.add("hidden");
}

// ----- Main respond flow ----------------------------------------------------
async function respondToKeyword(raw) {
  const keyword = raw.trim();
  if (!keyword) return;

  // 1) Scheduling intent?
  const sched = tryScheduling(keyword);
  if (sched) {
    showResult({ ...sched, source: "preset" });
    return;
  }

  // 2) Preset library?
  const preset = matchPreset(keyword);
  if (preset) {
    showResult({
      hanzi: preset.hanzi,
      english: preset.english,
      topic: preset.label,
      source: "preset",
    });
    return;
  }

  // 3) AI fallback.
  els.result.classList.add("hidden");
  showStatus("Thinking");
  els.status.classList.add("loading-dots");
  try {
    const resp = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword }),
    });
    const data = await resp.json();
    els.status.classList.remove("loading-dots");
    if (!resp.ok) {
      showStatus(data.error || "Could not generate a response.", true);
      return;
    }
    if (!data.hanzi) {
      showStatus("No response generated. Try a different keyword.", true);
      return;
    }
    showResult({
      hanzi: data.hanzi,
      english: data.english,
      topic: keyword,
      source: "ai",
    });
  } catch (e) {
    els.status.classList.remove("loading-dots");
    showStatus("Network error reaching the AI service.", true);
  }
}

function respondToPreset(id) {
  const p = PRESETS.find((x) => x.id === id);
  if (p)
    showResult({ hanzi: p.hanzi, english: p.english, topic: p.label, source: "preset" });
}

// ----- Build UI -------------------------------------------------------------
function buildPresetChips() {
  const container = document.getElementById("preset-groups");
  const groups = {};
  for (const p of PRESETS) {
    (groups[p.group] = groups[p.group] || []).push(p);
  }
  for (const [groupName, items] of Object.entries(groups)) {
    const wrap = document.createElement("div");
    wrap.className = "preset-group";
    const lbl = document.createElement("p");
    lbl.className = "group-label";
    lbl.textContent = groupName;
    wrap.appendChild(lbl);
    const chips = document.createElement("div");
    chips.className = "chips";
    for (const p of items) {
      const b = document.createElement("button");
      b.className = "chip";
      b.type = "button";
      b.textContent = p.label;
      b.addEventListener("click", () => respondToPreset(p.id));
      chips.appendChild(b);
    }
    wrap.appendChild(chips);
    container.appendChild(wrap);
  }
}

function buildDayOptions() {
  const sel = document.getElementById("sched-day");
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  // Map display name -> dow (1..6,0).
  const dowFor = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6, Sunday: 0 };
  for (const d of days) {
    const date = nextDateForWeekday(dowFor[d]);
    const opt = document.createElement("option");
    opt.value = dowFor[d];
    opt.textContent = `${d} (${date.getMonth() + 1}/${date.getDate()})`;
    sel.appendChild(opt);
  }
}

// ----- Wire events ----------------------------------------------------------
document.getElementById("keyword-form").addEventListener("submit", (e) => {
  e.preventDefault();
  respondToKeyword(els.input.value);
});

document.getElementById("sched-btn").addEventListener("click", () => {
  const dow = parseInt(document.getElementById("sched-day").value, 10);
  const time = parseTime(document.getElementById("sched-time").value) || { hour: 10, minute: 0 };
  const date = nextDateForWeekday(dow);
  showResult({ ...buildSchedulePhrase(date, time), source: "preset" });
});

document.getElementById("sched-generic").addEventListener("click", () => {
  respondToPreset("meeting");
});

document.getElementById("copy-btn").addEventListener("click", async () => {
  if (!lastHanzi) return;
  try {
    await navigator.clipboard.writeText(lastHanzi);
    const btn = document.getElementById("copy-btn");
    const old = btn.textContent;
    btn.textContent = "✓";
    setTimeout(() => (btn.textContent = old), 1000);
  } catch (e) {}
});

document.getElementById("speak-btn").addEventListener("click", () => {
  if (!lastHanzi || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(lastHanzi);
  u.lang = "zh-CN";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
});

buildPresetChips();
buildDayOptions();
