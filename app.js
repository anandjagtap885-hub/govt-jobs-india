let allJobs = [];
let currentCategory = "All";
let visibleCount = 15;
const SAVED_KEY = "gji_saved_jobs";

function getSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch { return []; }
}
function saveJobsList(list) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  updateSavedCount();
}
function updateSavedCount() {
  const el = document.getElementById("savedCount");
  if (el) el.textContent = getSaved().length;
}
function isSaved(id) {
  return getSaved().some(j => j.id === id);
}
function toggleSave(job) {
  let list = getSaved();
  if (list.some(j => j.id === job.id)) {
    list = list.filter(j => j.id !== job.id);
  } else {
    list.unshift(job);
  }
  saveJobsList(list);
  renderJobs();
}

function cleanText(text = "") {
  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/\s*[-|–—:]?\s*\b(Adda247|Jagran Josh|Testbook|FreeJobAlert\.com|FreeJobAlert|Sarkari Result|Oliveboard|Career Power|Careers360|Education Times|Drishti IAS|Bhaskar English|theopenpress\.in|NDTV|Times of India|Hindustan Times|Live Hindustan|Amar Ujala|India Today|BankersAdda|FreshersNow|IndGovtJobs|SarkariExam)\b\s*$/gi, "")
    .replace(/\s*[-|–—]\s*[A-Za-z0-9.\s]+(Times|News|IAS|Josh|Alert|Press|Result|Express|Today|Bhaskar|360|247)\s*$/gi, "")
    .replace(/\s*Blogs Home\s*$/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDate(d) {
  if (!d) return "Recent";
  const dt = new Date(d);
  if (isNaN(dt)) return "Recent";
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function ensureJobModal() {
  if (document.getElementById("jobDetailModal")) return;
  const modal = document.createElement("div");
  modal.id = "jobDetailModal";
  modal.className = "job-modal";
  modal.innerHTML = `
    <div class="job-modal-box">
      <button type="button" class="job-modal-close" id="closeJobModal">×</button>
      <div class="job-modal-badge" id="jmCategory">Recruitment</div>
      <h2 id="jmTitle">Job Title</h2>
      <table class="job-detail-table">
        <tr><th>Department / Board</th><td id="jmDept">—</td></tr>
        <tr><th>Region / State</th><td id="jmRegion">—</td></tr>
        <tr><th>Qualification</th><td id="jmQual">—</td></tr>
        <tr><th>Age Limit</th><td id="jmAge">—</td></tr>
        <tr><th>Salary / Pay Scale</th><td id="jmSalary">—</td></tr>
        <tr><th>Total Posts</th><td id="jmPosts">—</td></tr>
        <tr><th>Last Date</th><td id="jmDeadline" class="deadline-text">—</td></tr>
        <tr><th>Published On</th><td id="jmDate">—</td></tr>
      </table>
      <p class="job-modal-summary" id="jmSummary"></p>
      <div class="job-modal-actions">
        <a id="jmApplyLink" href="#" target="_blank" rel="noopener noreferrer" class="apply-btn">Open Official Notification ↗</a>
        <button type="button" id="jmSaveBtn" class="save-btn">☆ Save Job</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
  document.getElementById("closeJobModal").addEventListener("click", () => modal.style.display = "none");
}

function openJobDetails(job) {
  ensureJobModal();
  document.getElementById("jmCategory").textContent = job.category || "Recruitment";
  document.getElementById("jmTitle").textContent = cleanText(job.title);
  document.getElementById("jmDept").textContent = job.department || "Government Department";
  document.getElementById("jmRegion").textContent = job.region || "All India";
  document.getElementById("jmQual").textContent = job.qualification || "Check official notification";
  document.getElementById("jmAge").textContent = job.ageLimit || "Check official notification";
  document.getElementById("jmSalary").textContent = job.salary || "Check official notification";
  document.getElementById("jmPosts").textContent = job.posts || "Check official notification";
  document.getElementById("jmDeadline").textContent = job.deadline || "Check official notification";
  document.getElementById("jmDate").textContent = formatDate(job.date);

  const summary = cleanText(job.summary);
  const titleClean = cleanText(job.title);
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  document.getElementById("jmSummary").textContent =
    (summary && norm(summary) !== norm(titleClean) && !summary.toLowerCase().startsWith(titleClean.toLowerCase().slice(0, 35)))
      ? summary
      : "Click the button below to view the complete official notification, exam pattern, application fee, and apply link.";

  document.getElementById("jmApplyLink").href = job.link || "#";

  const saveBtn = document.getElementById("jmSaveBtn");
  const updateModalSave = () => {
    const saved = isSaved(job.id);
    saveBtn.textContent = saved ? "★ Saved" : "☆ Save Job";
    saveBtn.className = saved ? "save-btn saved" : "save-btn";
  };
  updateModalSave();
  saveBtn.onclick = () => {
    toggleSave(job);
    updateModalSave();
  };

  document.getElementById("jobDetailModal").style.display = "flex";
}

function renderJobs() {
  const container = document.getElementById("jobs");
  const loadMoreWrap = document.getElementById("loadMoreWrap");
  if (!container) return;

  let list = currentCategory === "Saved" ? getSaved() : allJobs;
  document.getElementById("jobCount").textContent = list.length;

  if (!list.length) {
    container.innerHTML = `<div class="empty">${
      currentCategory === "Saved"
        ? "No saved jobs yet. Tap ☆ Save on any job to bookmark it."
        : "No matching jobs found. Try another keyword or filter."
    }</div>`;
    if (loadMoreWrap) loadMoreWrap.style.display = "none";
    return;
  }

  const slice = list.slice(0, visibleCount);
  container.innerHTML = "";
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");

  for (const job of slice) {
    const card = document.createElement("article");
    card.className = "job";

    const title = cleanText(job.title);
    const rawSummary = cleanText(job.summary);
    const showSummary = rawSummary &&
      norm(rawSummary) !== norm(title) &&
      !rawSummary.toLowerCase().startsWith(title.toLowerCase().slice(0, 35));
    const saved = isSaved(job.id);

    card.innerHTML = `
      <h3>${title}</h3>
      <div class="meta">
        <span>${job.region || "India"}</span>
        <span>${job.department || "Govt"}</span>
        ${job.posts ? `<span><b>${job.posts}</b></span>` : ""}
        ${job.qualification && job.qualification !== "Check official notification" ? `<span>🎓 ${job.qualification}</span>` : ""}
        <span>${formatDate(job.date)}</span>
        ${job.deadline ? `<span style="color:#dc2626;font-weight:700;">Last Date: ${job.deadline}</span>` : ""}
      </div>
      ${showSummary ? `<p class="summary">${rawSummary.slice(0, 180)}${rawSummary.length > 180 ? "…" : ""}</p>` : ""}
      <div class="job-actions">
        <button type="button" class="details-btn">View Details</button>
        <a href="${job.link}" target="_blank" rel="noopener noreferrer" class="apply-link">Apply / Official ↗</a>
        <button type="button" class="save-btn ${saved ? "saved" : ""}">${saved ? "★ Saved" : "☆ Save"}</button>
      </div>
    `;

    card.querySelector(".details-btn").addEventListener("click", () => openJobDetails(job));
    card.querySelector(".save-btn").addEventListener("click", () => toggleSave(job));
    container.appendChild(card);
  }

  if (loadMoreWrap) {
    loadMoreWrap.style.display = list.length > visibleCount ? "block" : "none";
  }
}

async function fetchJobs() {
  const q = document.getElementById("q")?.value.trim() || "";
  const qual = document.getElementById("qualification")?.value || "All";
  const finalQuery = qual !== "All" ? (q ? q + " " + qual : qual) : q;
  const region = document.getElementById("region")?.value || "All";
  const category = currentCategory === "Saved" ? "All" : currentCategory;

  const url = `/api/jobs?q=${encodeURIComponent(finalQuery)}&region=${encodeURIComponent(region)}&category=${encodeURIComponent(category)}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    allJobs = data.jobs || [];
    visibleCount = 15;
    document.getElementById("feedCount").textContent = data.feedCount ?? "—";
    const updatedEl = document.getElementById("updated");
    if (updatedEl) {
      updatedEl.textContent = data.lastUpdated
        ? `Updated: ${new Date(data.lastUpdated).toLocaleString("en-IN")}`
        : "Live feed updates active";
    }
    renderJobs();
  } catch (err) {
    document.getElementById("jobs").innerHTML = `<div class="empty">Unable to load jobs right now. Please refresh.</div>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateSavedCount();
  fetchJobs();

  document.getElementById("searchBtn")?.addEventListener("click", fetchJobs);
  document.getElementById("q")?.addEventListener("keydown", e => { if (e.key === "Enter") fetchJobs(); });
  document.getElementById("region")?.addEventListener("change", fetchJobs);
  document.getElementById("qualification")?.addEventListener("change", fetchJobs);
  document.getElementById("loadMoreBtn")?.addEventListener("click", () => {
    visibleCount += 15;
    renderJobs();
  });

  document.querySelectorAll("[data-q]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("q").value = btn.getAttribute("data-q");
      currentCategory = "All";
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.cat === "All"));
      fetchJobs();
      document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.dataset.cat;
      visibleCount = 15;
      if (currentCategory === "Saved") renderJobs();
      else fetchJobs();
    });
  });
});
