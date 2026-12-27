const $=s=>document.querySelector(s);
const jobsEl=$("#jobs");
const loadMoreWrap=$("#loadMoreWrap");
const loadMoreBtn=$("#loadMoreBtn");
const PAGE_SIZE=20;

let activeCategory="All";
let currentJobs=[];
let visibleCount=PAGE_SIZE;

function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

// Doosri websites ke naam (Adda247, Jagran Josh, Careers360, etc.) hatane ke liye
function cleanText(text=""){
  return String(text)
    .replace(/\s*[-–|]\s*(Adda247|Jagran Josh|Careers360|Times of India|The Times of India|The Indian Express|Indian Express|NDTV|India Today|Hindustan Times|LiveMint|Livemint|FreeJobAlert|Sarkari Result|SarkariResult|KollegeApply News|KollegeApply|IMTS Institute|The Better India|Shiksha|Collegedunia|ABP News|Zee News|News18|Business Standard|Financial Express|Economic Times|The Hindu|Testbook|Physics Wallah|BYJU'S|Unacademy|Oliveboard|Bankersadda|SSCAdda|Prabhat Khabar|Dainik Bhaskar|Amar Ujala|Navbharat Times|Loksatta|Maharashtra Times|Sakal|ABP Majha|TV9|OneIndia|Goodreturns|CNBC|Deccan Herald|Telangana Today|India TV|Republic World|Firstpost|DNA India).*$/i, "")
    .replace(/\s*[-–|]\s*[A-Za-z0-9\s.&]+$/, (match) => {
      // Agar aakhir mein sirf chhota site naam ho (3 words ya kam) to hata de
      const words = match.replace(/^[\s\-–|]+/, "").trim().split(/\s+/);
      return words.length <= 3 ? "" : match;
    })
    .trim();
}

function fmt(d){if(!d)return "Date not provided";const x=new Date(d);return isNaN(x)?"Date not provided":x.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
function isNew(d){if(!d)return false;const diff=(Date.now()-new Date(d).getTime())/(1000*60*60);return diff>=0 && diff<=48;}

function getSaved(){try{return JSON.parse(localStorage.getItem("savedJobs")||"[]");}catch{return [];}}
function setSaved(list){localStorage.setItem("savedJobs",JSON.stringify(list));$("#savedCount").textContent=list.length;}
function isSaved(id){return getSaved().some(j=>j.id===id);}

function toggleSave(job){
  let list=getSaved();
  if(list.some(j=>j.id===job.id)){
    list=list.filter(j=>j.id!==job.id);
  }else{
    list.unshift(job);
  }
  setSaved(list);
  if(activeCategory==="Saved"){currentJobs=list;render();}
  else{render();}
}

function render(){
  if(!currentJobs.length){
    jobsEl.innerHTML=activeCategory==="Saved"
      ?'<div class="empty">No saved jobs yet. Tap "☆ Save" on any job to bookmark it here.</div>'
      :'<div class="empty">No matching updates found. Try another search or check back after sources are configured.</div>';
    loadMoreWrap.style.display="none";
    return;
  }
  const slice=currentJobs.slice(0,visibleCount);
  jobsEl.innerHTML=slice.map(j=>{
    const cleanTitle = cleanText(j.title);
    let cleanSummary = cleanText(j.summary);
    // Agar summary bilkul title jaisi hi repeat ho rahi ho to use khali kar dein
    if(cleanSummary.toLowerCase().startsWith(cleanTitle.toLowerCase().slice(0, 35))){
      cleanSummary = "";
    }

    const waText=encodeURIComponent(`${cleanTitle}\nLast Date: ${j.deadline||"Check notification"}\nDetails: ${j.link}`);
    const newBadge=isNew(j.date)?`<span class="pill" style="background:#16a34a;color:#fff;font-weight:bold;">NEW</span>`:"";
    const postsTag=j.posts?`<span class="pill" style="background:#e0f2fe;color:#0369a1;font-weight:600;">${esc(j.posts)}</span>`:"";
    const saved=isSaved(j.id);

    return `<article class="job" style="border-left:4px solid #1d4ed8;">
      <div>
        <h3 style="font-size:1.12rem;font-weight:800;color:#0f172a;line-height:1.4;margin:0 0 8px 0;">
          ${newBadge} ${esc(cleanTitle)}
        </h3>
        <div class="meta" style="font-size:0.86rem;font-weight:400;color:#475569;margin-bottom:8px;">
          <span class="pill" style="font-weight:600;">${esc(j.region)}</span>
          ${postsTag}
          <span>${esc(j.department||"Government Department")}</span>
          <span>Published: ${fmt(j.date)}</span>
          <span><strong style="color:#b91c1c;">Last Date:</strong> ${j.deadline?esc(j.deadline):"Check notification"}</span>
        </div>
        ${cleanSummary ? `<p class="summary" style="font-size:0.9rem;font-weight:400;color:#64748b;line-height:1.5;margin:0 0 12px 0;">${esc(cleanSummary).slice(0,220)}</p>` : ""}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <a class="apply" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Read & Apply ↗</a>
        <a class="apply" style="background:#25D366;color:#fff;border-color:#25D366;" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer">Share 📲</a>
        <button class="save-btn ${saved?"saved":""}" data-id="${esc(j.id)}">${saved?"★ Saved":"☆ Save"}</button>
      </div>
    </article>`;
  }).join("");

  jobsEl.querySelectorAll(".save-btn").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const job=currentJobs.find(x=>x.id===btn.dataset.id);
      if(job)toggleSave(job);
    });
  });

  if(currentJobs.length>visibleCount){
    loadMoreWrap.style.display="block";
    loadMoreBtn.textContent=`Load More Jobs (${currentJobs.length-visibleCount} left)`;
  }else{
    loadMoreWrap.style.display="none";
  }
}

async function load(){
  visibleCount=PAGE_SIZE;
  if(activeCategory==="Saved"){
    currentJobs=getSaved();
    $("#jobCount").textContent=currentJobs.length;
    render();
    return;
  }
  jobsEl.innerHTML='<div class="empty">Loading jobs…</div>';
  loadMoreWrap.style.display="none";
  const p=new URLSearchParams({q:$("#q").value,region:$("#region").value,category:activeCategory});
  try{
    const r=await fetch("/api/jobs?"+p);
    const data=await r.json();
    currentJobs=data.jobs||[];
    $("#jobCount").textContent=data.count;
    $("#feedCount").textContent=data.feedCount;
    $("#updated").textContent=data.lastUpdated?"Last feed check: "+new Date(data.lastUpdated).toLocaleString("en-IN"):"No successful feed check yet";
    render();
  }catch(e){
    jobsEl.innerHTML='<div class="empty">Could not load updates. Check the server and configured feeds.</div>';
  }
}

document.querySelectorAll("#categoryTabs .tab-btn").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll("#categoryTabs .tab-btn").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory=btn.dataset.cat;
    load();
  });
});

loadMoreBtn.addEventListener("click",()=>{visibleCount+=PAGE_SIZE;render();});
$("#searchBtn").addEventListener("click",()=>{load();$("#jobs").scrollIntoView({behavior:"smooth"});});
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter"){load();$("#jobs").scrollIntoView({behavior:"smooth"});}});
$("#region").addEventListener("change",load);
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{$("#q").value=b.dataset.q;load();$("#jobs").scrollIntoView({behavior:"smooth"});}));

setSaved(getSaved());
load();
setInterval(()=>{if(activeCategory!=="Saved")load();},5*60*1000);
