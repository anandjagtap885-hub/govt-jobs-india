const $=s=>document.querySelector(s);
const jobsEl=$("#jobs");
const loadMoreWrap=$("#loadMoreWrap");
const loadMoreBtn=$("#loadMoreBtn");
const PAGE_SIZE=20;

let activeCategory="All";
let currentJobs=[];
let visibleCount=PAGE_SIZE;

function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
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
    const waText=encodeURIComponent(`${j.title}\nLast Date: ${j.deadline||"Check notification"}\nDetails: ${j.link}`);
    const newBadge=isNew(j.date)?`<span class="pill" style="background:#16a34a;color:#fff;font-weight:bold;">NEW</span>`:"";
    const postsTag=j.posts?`<span class="pill" style="background:#e0f2fe;color:#0369a1;">${esc(j.posts)}</span>`:"";
    const saved=isSaved(j.id);
    return `<article class="job">
      <div>
        <h3>${newBadge} ${esc(j.title)}</h3>
        <div class="meta">
          <span class="pill">${esc(j.region)}</span>
          ${postsTag}
          <span>${esc(j.department||"Department not specified")}</span>
          <span>Published: ${fmt(j.date)}</span>
          <span><strong>Last Date:</strong> ${j.deadline?esc(j.deadline):"Check notification"}</span>
          <span>Source: ${esc(j.source||"Feed")}</span>
        </div>
        <p class="summary">${esc(j.summary).slice(0,260)}</p>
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
$("#searchBtn").addEventListener("click",load);
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter")load();});
$("#region").addEventListener("change",load);
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{$("#q").value=b.dataset.q;load();}));

setSaved(getSaved());
load();
setInterval(()=>{if(activeCategory!=="Saved")load();},5*60*1000);
