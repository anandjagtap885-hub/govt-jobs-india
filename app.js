const $=s=>document.querySelector(s);
const jobsEl=$("#jobs");
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmt(d){if(!d)return "Date not provided";const x=new Date(d);return isNaN(x)?"Date not provided":x.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});}
async function load(){
  jobsEl.innerHTML='<div class="empty">Loading jobs…</div>';
  const p=new URLSearchParams({q:$("#q").value,region:$("#region").value,category:$("#category").value});
  try{
    const r=await fetch("/api/jobs?"+p);const data=await r.json();
    $("#jobCount").textContent=data.count;$("#feedCount").textContent=data.feedCount;
    $("#updated").textContent=data.lastUpdated?"Last feed check: "+new Date(data.lastUpdated).toLocaleString("en-IN"):"No successful feed check yet";
    if(!data.jobs.length){jobsEl.innerHTML='<div class="empty">No matching updates found. Try another search or check back after sources are configured.</div>';return;}
    jobsEl.innerHTML=data.jobs.map(j=>`<article class="job"><div><h3>${esc(j.title)}</h3><div class="meta"><span class="pill">${esc(j.region)}</span><span>${esc(j.department||"Department not specified")}</span><span>Published: ${fmt(j.date)}</span><span>Source: ${esc(j.source||"Feed")}</span></div><p class="summary">${esc(j.summary).slice(0,260)}</p></div><a class="apply" href="${esc(j.link)}" target="_blank" rel="noopener noreferrer">Open source ↗</a></article>`).join("");
  }catch(e){jobsEl.innerHTML='<div class="empty">Could not load updates. Check the server and configured feeds.</div>';}
}
$("#searchBtn").addEventListener("click",load);
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter")load()});
$("#region").addEventListener("change",load);$("#category").addEventListener("change",load);
document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{$("#q").value=b.dataset.q;load()}));
load();setInterval(load,5*60*1000);