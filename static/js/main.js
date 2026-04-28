/**
 * Smart Portfolio Builder — Frontend Logic
 * =========================================
 * Handles: form state, skill tags, project entries,
 *          template/theme selection, preview, and ZIP download.
 */

// ── State ────────────────────────────────────────────────────────────────────
let skills   = [];          // Array of skill strings
let projects = [];          // Array of { title, description, link }
let selectedTemplate = "minimal";
let selectedPortfolioTheme = "light";


// ── App Theme Toggle (builder UI dark/light) ──────────────────────────────────
const appThemeToggle = document.getElementById("appThemeToggle");
const toggleIcon     = appThemeToggle.querySelector(".toggle-icon");

appThemeToggle.addEventListener("click", () => {
  const body = document.body;
  const isDark = body.getAttribute("data-theme") === "dark";
  body.setAttribute("data-theme", isDark ? "light" : "dark");
  toggleIcon.textContent = isDark ? "☾" : "☀";
});


// ── Template Selection ───────────────────────────────────────────────────────
document.querySelectorAll(".template-card").forEach(card => {
  card.addEventListener("click", () => {
    document.querySelectorAll(".template-card").forEach(c => c.classList.remove("active"));
    card.classList.add("active");
    selectedTemplate = card.dataset.value;
    card.querySelector("input").checked = true;
  });
});


// ── Portfolio Theme Selection ─────────────────────────────────────────────────
function selectTheme(theme, btn) {
  selectedPortfolioTheme = theme;
  document.querySelectorAll(".theme-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}


// ── Skills ───────────────────────────────────────────────────────────────────
const skillInput = document.getElementById("skillInput");
const skillTags  = document.getElementById("skillTags");

// Allow pressing Enter to add a skill
skillInput.addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); addSkill(); }
});

function addSkill() {
  const val = skillInput.value.trim();
  if (!val || skills.includes(val)) { skillInput.value = ""; return; }
  skills.push(val);
  skillInput.value = "";
  renderSkills();
}

function removeSkill(index) {
  skills.splice(index, 1);
  renderSkills();
}

function renderSkills() {
  skillTags.innerHTML = skills.map((s, i) => `
    <span class="skill-tag">
      ${escHtml(s)}
      <span class="remove" onclick="removeSkill(${i})">✕</span>
    </span>
  `).join("");
}


// ── Projects ─────────────────────────────────────────────────────────────────
const projectsList = document.getElementById("projectsList");

function addProject() {
  const idx = projects.length;
  projects.push({ title: "", description: "", link: "" });

  const entry = document.createElement("div");
  entry.className = "project-entry";
  entry.id = `project-${idx}`;
  entry.innerHTML = `
    <button class="project-remove" onclick="removeProject(${idx})" title="Remove">✕</button>
    <input type="text"  placeholder="Project Title"       oninput="updateProject(${idx},'title',this.value)" />
    <input type="text"  placeholder="Short Description"   oninput="updateProject(${idx},'description',this.value)" />
    <input type="url"   placeholder="Link (optional)"     oninput="updateProject(${idx},'link',this.value)" />
  `;
  projectsList.appendChild(entry);
}

function updateProject(idx, field, value) {
  if (projects[idx]) projects[idx][field] = value;
}

function removeProject(idx) {
  const el = document.getElementById(`project-${idx}`);
  if (el) el.remove();
  projects[idx] = null; // Nullify to keep indices stable
}


// ── Collect Form Data ─────────────────────────────────────────────────────────
function collectFormData() {
  return {
    name:     document.getElementById("name").value.trim(),
    bio:      document.getElementById("bio").value.trim(),
    email:    document.getElementById("email").value.trim(),
    phone:    document.getElementById("phone").value.trim(),
    github:   document.getElementById("github").value.trim(),
    linkedin: document.getElementById("linkedin").value.trim(),
    website:  document.getElementById("website").value.trim(),
    skills:   skills,
    projects: projects.filter(Boolean),   // Remove nulls
    template: selectedTemplate,
    theme:    selectedPortfolioTheme,
  };
}


// ── Preview ───────────────────────────────────────────────────────────────────
const previewFrame = document.getElementById("previewFrame");
const previewEmpty = document.getElementById("previewEmpty");

async function generatePreview() {
  const data = collectFormData();

  if (!data.name) {
    showToast("Please enter your name first.", "error");
    document.getElementById("name").focus();
    return;
  }

  showToast("Generating preview…");

  try {
    const res  = await fetch("/api/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();

    // Inject generated HTML into iframe
    previewEmpty.style.display = "none";
    previewFrame.style.display = "block";
    previewFrame.srcdoc = json.html;
    showToast("Preview updated! ✓", "success");
  } catch (err) {
    showToast("Preview failed. Is the server running?", "error");
    console.error(err);
  }
}


// ── Download ZIP ──────────────────────────────────────────────────────────────
async function downloadZip() {
  const data = collectFormData();

  if (!data.name) {
    showToast("Please enter your name first.", "error");
    document.getElementById("name").focus();
    return;
  }

  showToast("Preparing download…");

  try {
    const res = await fetch("/api/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) throw new Error("Server error");

    // Trigger browser download
    const blob     = await res.blob();
    const url      = URL.createObjectURL(blob);
    const anchor   = document.createElement("a");
    anchor.href     = url;
    anchor.download = `${data.name.replace(/\s+/g,"_").toLowerCase()}_portfolio.zip`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Download started! ✓", "success");
  } catch (err) {
    showToast("Download failed. Is the server running?", "error");
    console.error(err);
  }
}


// ── Preview Viewport Toggle ───────────────────────────────────────────────────
const previewWrap = document.getElementById("previewWrap");

function setView(mode, btn) {
  document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  previewWrap.classList.toggle("mobile-view", mode === "mobile");
}


// ── Toast Notification ────────────────────────────────────────────────────────
let toastTimer = null;
const toastEl  = document.getElementById("toast");

function showToast(message, type = "") {
  clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.className   = `toast show ${type}`;
  toastTimer = setTimeout(() => { toastEl.className = "toast"; }, 3000);
}


// ── Utility: Escape HTML ──────────────────────────────────────────────────────
function escHtml(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
