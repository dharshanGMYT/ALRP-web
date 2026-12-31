import {db,LOGO,esc,url,run} from "./common.js";
const $=id=>document.getElementById(id);$("l1").src=$("l2").src=LOGO;
const btn=(t,h)=>url(h)?`<a class="btn" href="${url(h)}" target="_blank" rel="noopener">${t}</a>`:`<span class="btn off">${t} (coming soon)</span>`;
const news=async()=>(await run(db.from("announcements").select().eq("published",true).order("highlight",{ascending:false}).order("publish_date",{ascending:false}).limit(5)))
 .map(a=>`<article class="card ${a.highlight?"hi":""}"><h3>${esc(a.title)}</h3><small>${esc(a.publish_date)}</small><p class="pre">${esc(a.description)}</p></article>`).join("")||"<p>No announcements yet.</p>";
const rules=async(kind,title,end)=>{const c=await run(db.from("rules").select().eq("kind",kind).order("position"));
 return `<h2>${title}</h2>`+c.map((r,i)=>`<details open><summary>${i+1}. ${esc(r.title)}</summary><ul>${r.items.split("\n").filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`).join("")+end};
const vid=v=>{const id=v.match(/(?:v=|youtu\.be\/|live\/|shorts\/)([\w-]{11})/)?.[1];return url(v)&&`<a class="card" href="${url(v)}" target="_blank" rel="noopener">${id?`<img src="https://img.youtube.com/vi/${id}/hqdefault.jpg" alt="Video thumbnail">`:""}<div>Watch video</div></a>`};
const pages={
 home:async s=>`<section class="hero" ${url(s.hero_image)?`style="background-image:linear-gradient(#090711aa,#090711dd),url('${url(s.hero_image)}')"`:""}><img src="${LOGO}" alt=""><h1>Afterlife RolePlay</h1><p>${esc(s.intro||"Welcome to the city.")}</p>${btn("Join Discord",s.discord)}${btn("Visit YouTube",s.youtube)}<a class="btn" href="#roleplay-rules">Read Rules</a></section><h2>Latest announcements</h2>${await news()}<h2>The server</h2><p class="pre">${esc(s.description||"Server details coming soon.")}</p><a href="#server">Server Information</a> | <a href="#staff">Meet the staff</a>`,
 "discord-rules":()=>rules("discord","Discord Rules","<p><b>AFTERLIFE MANAGEMENT</b><br>By remaining in the Discord server, you agree to follow all the rules above.</p>"),
 "roleplay-rules":()=>rules("roleplay","Roleplay Rules","<p><b>RESPECT THE RULES. RESPECT THE CITY.<br>AFTERLIFE ROLEPLAY</b></p>"),
 staff:async()=>{const l=await run(db.rpc("public_staff"));return "<h2>Staff Team</h2><div class='grid'>"+(l.map(m=>`<div class="card"><img class="avatar" src="${url(m.photo)||LOGO}" alt=""><h3>${esc(m.name)}</h3><div>${esc(m.role)}</div><div>${m.active?"Active":"Inactive"}</div>${m.discord_id?`<small>Discord ID: ${esc(m.discord_id)}</small>`:""}</div>`).join("")||"<p>Staff profiles coming soon.</p>")+"</div>"},
 youtube:async s=>`<h2>YouTube</h2>${btn("Official channel",s.youtube)}${btn("Subscribe",s.youtube&&s.youtube.split("?")[0]+"?sub_confirmation=1")}${btn("Live stream",s.live)}<div class="grid">${(s.videos||"").split("\n").map(v=>vid(v.trim())||"").join("")}</div>`,
 discord:async s=>`<h2>Discord</h2><p>Join the Afterlife RolePlay community for announcements, support tickets and city life.</p>${btn("Join Discord",s.discord)}`,
 server:async s=>"<h2>Server Information</h2>"+[["About","description"],["Status","status"],["How to connect","connection"],["New player guidelines","guidelines"]].map(([t,k])=>`<div class="card"><h3>${t}</h3><p class="pre">${esc(s[k]||"To be announced.")}</p></div>`).join("")
};
async function show(){const p=location.hash.slice(1),name=pages[p]?p:"home";
 document.querySelectorAll("nav a").forEach(a=>a.toggleAttribute("aria-current",a.hash==="#"+name));
 try{const s=(await run(db.from("settings").select("data").single())).data;const html=await pages[name](s);if((location.hash.slice(1)||"home")===p||!p)$("view").innerHTML=html}
 catch(e){console.error(e);$("view").textContent="Could not load this page. Please refresh in a moment."}}
addEventListener("hashchange",show);show();
