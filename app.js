const $=s=>document.querySelector(s);
const jobsEl=$("#jobs");
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmt(d){if(!d)return "Date not provided";const x=new Date(d);return isNaN(x)?"Date not provided":x.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
function isNew(d){if(!d)return false;const diff=(Date.now()-new Date(d).getTime())/(1000*60*60);return diff>=0 && diff<=48;}

async function load(){
  jobsEl.innerHTML='<div class="empty">Loading jobs…</div>';
  const p=new URLSearchParams({q:$("#q").value,region:$("#region").value,category:$("#category").value});
  try{
    const r=await fetch("/api/jobs?"+p);const data=await r.json();
    $("#jobCount").textContent=data.count;$("#feedCount").textContent=data.feedCount;
    $("#updated").textContent=data.lastUpdated?"Last feed check: "+new Date(data.lastUpdated).toLocaleString("en-IN"):"No successful feed check yet";
    if(!data.jobs.length){jobsEl.innerHTML='<div class="empty">No matching updates found. Try another search or check back after sources are configured.</div>';return;}
    jobsEl.innerHTML=data.jobs.map(j=>{
      const waText = encodeURIComponent(`${j.title}\nLast Date: ${j.deadline||"Check notification"}\nDetails: ${j.link}`);
      const newBadge = isNew(j.date) ? `<span class="pill" style="background:#16a34a;color:#fff;font-weight:bold;">NEW</span>` : "";
      const postsTag = j.posts ? `<span class="pill" style="background:#e0f2fe;color:#0369a1;">${esc(j.posts)}</span>` : "";
      return `<article class="job"><div><h3>${newBadge} ${esc(j.title)}</h3><div class="meta"><span class="pill">${esc(j.region)}</span>${postsTag}<span>${esc(j.department||"Department not specified")}</span><span>Published: ${fmt(j.date)}</span><span><strong>Last Date:</strong> ${j.deadline?esc(j.deadline):"Check notification"}</span><span>Source: ${esc(j.source||"Feed")}</span></div><p class="summary">${esc(j.summary).slice(0,260)}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;"><a class="apply" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Read & Apply ↗</a><a class="apply" style="background:#25D366;color:#fff;border-color:#25D366;" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer">Share 📲</a></div></article>`;
    }).join("");
  }catch(e){jobsEl.innerHTML='<div class="empty">Could not load updates. Check the server and configured feeds.</div>';}
}
$("#searchBtn").addEventListener("click",load);
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter")load()});
$("#region").addEventListener("change",load);$("#category").addEventListener("change",load);
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{$("#q").value=b.dataset.q;load()}));
load();setInterval(load,5*60*1000);
