const express = require("express");
const Parser = require("rss-parser");
const path = require("path");
const fs = require("fs");
const app = express();
const parser = new Parser({timeout:12000});
const PORT = process.env.PORT || 3000;
const FEEDS_FILE = path.join(__dirname,"feeds.json");
const CACHE_FILE = path.join(__dirname,"cache.json");
app.use(express.static(__dirname));
app.use(express.json());

function readJson(file, fallback){try{return JSON.parse(fs.readFileSync(file,"utf8"))}catch{return fallback}}
let cache = readJson(CACHE_FILE, []);
let lastUpdated = null;

// Sirf last 90 din ki jobs rakhne ke liye
const MAX_AGE_DAYS = 90;

function extractDeadline(text=""){
  const match = text.match(/(?:last\s*date|apply\s*by|deadline|closes?\s*on)[:\-\s]*([0-3]?\d\s+[A-Za-z]{3,9}(?:\s+\d{4})?|[0-3]?\d[\/\-][0-1]?\d[\/\-]\d{2,4})/i);
  return match ? match[1].trim() : null;
}

function extractPosts(text=""){
  const match = text.match(/(\d{1,6}(?:,\d{3})*)\s*(?:posts?|vacanc(?:y|ies)|openings?)/i);
  return match ? match[1] + " Posts" : null;
}

function isRecent(dateStr){
  if(!dateStr) return false;
  const d = new Date(dateStr).getTime();
  if(isNaN(d)) return false;
  const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  return d >= cutoff;
}

async function refreshJobs(){
  const feeds = readJson(FEEDS_FILE, []);
  const found = [];
  for (const feed of feeds){
    try{
      const parsed = await parser.parseURL(feed.url);
      for(const item of (parsed.items||[])){
        const date = item.isoDate || item.pubDate || null;
        if(!isRecent(date)) continue; // Purani news skip karein

        const title = item.title || "Government recruitment update";
        const summary = item.contentSnippet || item.content || "";
        const link = item.link || feed.url;
        const combined = title + " " + summary;
        found.push({
          id: Buffer.from(link).toString("base64url").slice(0,24),
          title, department:feed.department, region:feed.region,
          category:feed.category || "Recruitment",
          date,
          deadline: extractDeadline(combined),
          posts: extractPosts(combined),
          qualification:"Check official notification",
          location:feed.region, summary,
          link, source:feed.name, verifiedSource:feed.official === true
        });
      }
    }catch(err){console.error("Feed failed:",feed.name,err.message)}
  }
  const unique = [...new Map(found.map(j=>[j.link,j])).values()]
    .sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  if(unique.length){cache=unique;fs.writeFileSync(CACHE_FILE,JSON.stringify(cache,null,2));}
  lastUpdated = new Date().toISOString();
  return cache;
}

app.get("/api/jobs",(req,res)=>{
  const q=(req.query.q||"").toLowerCase();
  const region=req.query.region||"All";
  const category=req.query.category||"All";
  const jobs=cache.filter(j=>
    (region==="All"||j.region===region) &&
    (category==="All"||j.category===category) &&
    (!q||[j.title,j.department,j.summary,j.qualification].join(" ").toLowerCase().includes(q))
  );
  res.json({jobs,lastUpdated,count:jobs.length,feedCount:readJson(FEEDS_FILE,[]).length});
});

app.get("/api/status",(req,res)=>res.json({lastUpdated,configuredFeeds:readJson(FEEDS_FILE,[]).length,jobs:cache.length}));

app.post("/api/refresh",async(req,res)=>{
  if(!process.env.ADMIN_KEY || req.get("x-admin-key")!==process.env.ADMIN_KEY) return res.status(401).json({error:"Unauthorized"});
  const jobs=await refreshJobs();res.json({ok:true,count:jobs.length,lastUpdated});
});

app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"index.html")));
refreshJobs().catch(console.error);
setInterval(()=>refreshJobs().catch(console.error), Number(process.env.REFRESH_MINUTES||60)*60*1000);
app.listen(PORT,()=>console.log(`Govt Jobs India running on ${PORT}`));
