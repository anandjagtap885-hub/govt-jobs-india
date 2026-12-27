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

function getOfficialUrl(job) {
  if (job.officialDirect && job.link) return job.link;
  const text = ((job.title || "") + " " + (job.department || "") + " " + (job.summary || "")).toLowerCase();

  if (/\bssc\b|staff selection/.test(text)) return "https://ssc.gov.in/";
  if (/\bupsc\b|union public service|\bias\b|\bips\b|\bnda\b|\bcds\b/.test(text)) return "https://upsc.gov.in/";
  if (/\bnta\b|national testing/.test(text)) return "https://nta.ac.in/";
  if (/\brrb\b|\brailway\b|indian railways|\brrc\b|\balp\b|\bntpc\b|\bgroup d\b/.test(text)) return "https://indianrailways.gov.in/";
  if (/\bibps\b/.test(text)) return "https://www.ibps.in/";
  if (/\bsbi\b|state bank/.test(text)) return "https://sbi.co.in/web/careers";
  if (/\brbi\b|reserve bank/.test(text)) return "https://opportunities.rbi.org.in/";
  if (/\bnabard\b/.test(text)) return "https://www.nabard.org/careers-notices1.aspx";
  if (/\blic\b|lic hfl/.test(text)) return "https://licindia.in/careers";
  if (/\buiic\b|united india/.test(text)) return "https://uiic.co.in/en/careers";
  if (/\bniacl\b|new india assurance/.test(text)) return "https://www.newindia.co.in/portal/readMore/Careers";
  if (/\bindian army\b|\bagniveer\b/.test(text)) return "https://joinindianarmy.nic.in/";
  if (/\bindian navy\b/.test(text)) return "https://www.joinindiannavy.gov.in/";
  if (/\bair force\b|\bafcat\b|\biat\b/.test(text)) return "https://afcat.cdac.in/";
  if (/\bcoast guard\b|\bicg\b/.test(text)) return "https://joinindiancoastguard.cdac.in/";
  if (/\bdrdo\b/.test(text)) return "https://www.drdo.gov.in/drdo/careers";
  if (/\bisro\b/.test(text)) return "https://www.isro.gov.in/Careers.html";
  if (/\bcrpf\b/.test(text)) return "https://rect.crpf.gov.in/";
  if (/\bbsf\b/.test(text)) return "https://rectt.bsf.gov.in/";
  if (/\bcisf\b/.test(text)) return "https://cisfrectt.cisf.gov.in/";
  if (/\bpost office\b|\bgds\b|\bindia post\b/.test(text)) return "https://indiapostgdsonline.gov.in/";
  if (/\bfci\b|food corporation/.test(text)) return "https://fci.gov.in/";
  if (/\bbhel\b/.test(text)) return "https://careers.bhel.in/";
  if (/\bongc\b/.test(text)) return "https://ongcindia.com/web/eng/career";
  if (/\bntpc\b/.test(text) && !/\brailway\b|\brrb\b/.test(text)) return "https://careers.ntpc.co.in/";
  if (/\baai\b|airports authority/.test(text)) return "https://www.aai.aero/en/careers/recruitment";
  if (/\bctet\b/.test(text)) return "https://ctet.nic.in/";
  if (/\bkvs\b|kendriya vidyalaya/.test(text)) return "https://kvsangathan.nic.in/";
  if (/\bnvs\b|navodaya/.test(text)) return "https://navodaya.gov.in/";
  if (/\baiims\b/.test(text)) return "https://www.aiimsexams.ac.in/";
  if (/\bmpsc\b|maharashtra/.test(text)) return "https://mpsc.gov.in/";
  if (/\buppsc\b/.test(text)) return "https://uppsc.up.nic.in/";
  if (/\bupsssc\b/.test(text)) return "https://upsssc.gov.in/";
  if (/\bmppsc\b/.test(text)) return "https://mppsc.mp.gov.in/";
  if (/\bbpsc\b/.test(text)) return "https://bpsc.bihar.gov.in/";
  if (/\brpsc\b/.test(text)) return "https://rpsc.rajasthan.gov.in/";
  if (/\bhpsc\b/.test(text)) return "https://hpsc.gov.in/";
  if (/\bhssc\b/.test(text)) return "https://hssc.gov.in/";
  if (/\bgpsc\b/.test(text)) return "https://gpsc.gujarat.gov.in/";
  if (/\bkpsc\b|karnataka/.test(text)) return "https://kpsc.kar.nic.in/";
  if (/\btnpsc\b/.test(text)) return "https://www.tnpsc.gov.in/";
  if (/\bappsc\b|andhra/.test(text)) return "https://psc.ap.gov.in/";
  if (/\btspsc\b|tgpsc\b|telangana/.test(text)) return "https://www.tgpsc.gov.in/";
  if (/\bwbpsc\b|west bengal/.test(text)) return "https://psc.wb.gov.in/";
  if (/\bopsc\b|odisha/.test(text)) return "https://www.opsc.gov.in/";
  if (/\bdsssb\b/.test(text)) return "https://dsssb.delhi.gov.in/";
  return null;
}

function getApplySteps(job, isDirect) {
  const cat = (job.category || "Recruitment").toLowerCase();
  if (cat.includes("admit")) {
    return [
      "Neeche diye gaye button se official website open karein.",
      "Website par 'Admit Card' ya 'Download Hall Ticket' section par click karein.",
      "Apna Registration Number / Roll Number aur Date of Birth enter karein.",
      "Admit card download karke uska print out nikal lein."
    ];
  }
  if (cat.includes("result")) {
    return [
      "Neeche diye gaye button se official website open karein.",
      "Website par 'Result' ya 'Merit List' section mein apni exam ka link chunein.",
      "PDF file download karein ya apna Roll Number daal kar result check karein.",
      "Aage ke process ke liye result copy save rakhein."
    ];
  }
  if (isDirect) {
    return [
      "Neeche 'Apply on Official Site' button par click karein.",
      "New Registration (ya OTR) complete karein, agar pehle se account hai to Login karein.",
      "Apni personal, education details bharein aur photo/signature upload karein.",
      "Application fee online pay karein (agar lagu ho) aur form submit karke printout save karein."
    ];
  }
  return [
    "Neeche diye gaye button se official website / notice open karein.",
    "Website ke 'Recruitment / Careers / Notice' section mein jaakar is vacancy ka PDF padhein.",
    "'Apply Online' link par click karke New Registration / Login karein.",
    "Saari details bharein, documents upload karein, fee pay karein aur final form submit karein."
  ];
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
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:16px;">
        <div style="font-size:0.88rem;font-weight:800;color:#0f172a;margin-bottom:6px;">How to Apply (Step-by-Step)</div>
        <ol id="jmSteps" style="margin:0;padding-left:18px;font-size:0.86rem;color:#334155;line-height:1.6;"></ol>
      </div>
      <div class="job-modal-actions">
        <a id="jmApplyLink" href="#" target="_blank" rel="noopener noreferrer" class="apply-btn">Apply on Official Site ↗</a>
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
  document.getElementById("jmCategory").textContent = job.featured ? "★ Featured Official" : (job.category || "Recruitment");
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
      : "Apply karne se pehle official notification mein eligibility, age relaxation, aur fee check kar lein.";

  const officialUrl = getOfficialUrl(job);
  const stepsList = getApplySteps(job, Boolean(job.officialDirect));
  const stepsEl = document.getElementById("jmSteps");
  stepsEl.innerHTML = stepsList.map(s => `<li>${s}</li>`).join("");

  const applyBtn = document.getElementById("jmApplyLink");
  applyBtn.href = officialUrl || job.link || "#";
  applyBtn.textContent = officialUrl ? "Apply on Official Site ↗" : "View Full Notice ↗";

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
    if (job.featured) card.style.borderLeftColor = "#16a34a";

    const title = cleanText(job.title);
    const rawSummary = cleanText(job.summary);
    const showSummary = rawSummary &&
      norm(rawSummary) !== norm(title) &&
      !rawSummary.toLowerCase().startsWith(title.toLowerCase().slice(0, 35));
    const saved = isSaved(job.id);

    const officialUrl = getOfficialUrl(job);
    const targetUrl = officialUrl || job.link;
    const btnLabel = officialUrl ? "Official Site ↗" : "Read Notice ↗";

    card.innerHTML = `
      ${job.featured ? `<div style="display:inline-block;background:#dcfce7;color:#166534;font-size:0.75rem;font-weight:700;padding:3px 10px;border-radius:999px;margin-bottom:8px;">★ Official Direct Portal</div>` : ""}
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
        <button type="button" class="details-btn">View Details & Apply Steps</button>
        <a href="${targetUrl}" target="_blank" rel="noopener noreferrer" class="apply-link">${btnLabel}</a>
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
