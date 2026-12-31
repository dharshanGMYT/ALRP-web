import {db,esc,run} from "./common.js";
const V=document.getElementById("view");
const T={
 staff:["Staff",[["name"],["discord_id"],["role","select",["Owner","Co-Owner","Head Admin","Admin","Moderator","Support Team"]],["photo","file"],["active","checkbox"],["position","number"]]],
 discord:["Discord Rules",[["title"],["items","textarea"],["position","number"]]],
 roleplay:["Roleplay Rules",[["title"],["items","textarea"],["position","number"]]],
 announcements:["Announcements",[["title"],["description","textarea"],["publish_date","date"],["published","checkbox"],["highlight","checkbox"]]]};
const S=[["intro","textarea"],["discord","url"],["youtube","url"],["live","url"],["videos","textarea"],["hero_image","url"],["description","textarea"],["status"],["connection","textarea"],["guidelines","textarea"],["show_ids","checkbox"]];
const field=([k,t="text",o],v)=>{const n=k.replace("_"," ");
 if(t==="checkbox")return `<label><input type="checkbox" name="${k}" ${v?"checked":""}>${n}</label><br>`;
 const c=t==="textarea"?`<textarea name="${k}" rows="5">${esc(v)}</textarea>`:t==="select"?`<select name="${k}">${o.map(x=>`<option ${x===v?"selected":""}>${x}</option>`).join("")}</select>`:t==="file"?`<input type="file" name="${k}" accept="image/png,image/jpeg,image/webp">`:`<input name="${k}" type="${t}" value="${esc(v)}" ${["name","title"].includes(k)?"required":""}>`;
 return `<label>${n}${c}</label>`};
const read=async(f,defs,old={})=>{const o={};for(const [k,t] of defs){const el=f.elements[k];
 if(t==="checkbox")o[k]=el.checked;else if(t==="number")o[k]=+el.value||0;
 else if(t==="file"){const x=el.files[0];o[k]=old[k]||null;if(x){if(x.size>2e6||!/^image\/(png|jpeg|webp)$/.test(x.type))throw Error("Photo must be PNG, JPG or WebP under 2 MB.");const p=crypto.randomUUID();await run(db.storage.from("staff").upload(p,x));o[k]=db.storage.from("staff").getPublicUrl(p).data.publicUrl}}
 else{o[k]=el.value.trim();if(t==="url"&&o[k]&&!o[k].startsWith("https://"))throw Error(k+" must start with https://")}}return o};
const submit=(f,fn)=>f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;try{await fn()}catch(x){alert(x.message)}b.disabled=false};
let tab="overview";
async function render(){
 const {data:{session}}=await db.auth.getSession();
 if(!session){V.innerHTML=`<h2>Admin Login</h2><form><label>Email<input name="e" type="email" required></label><label>Password<input name="p" type="password" required></label><button>Log in</button></form><a href="index.html">Back to site</a>`;
  const f=V.querySelector("form");submit(f,async()=>{await run(db.auth.signInWithPassword({email:f.e.value,password:f.p.value}));await render()});return}
 if(!await run(db.rpc("is_admin"))){await db.auth.signOut();V.textContent="This account is not an authorized administrator.";return}
 V.innerHTML=`<h2>Dashboard</h2>${["overview",...Object.keys(T),"settings"].map(k=>`<button data-t="${k}">${T[k]?.[0]||k}</button>`).join("")}<button data-t="out">Log out</button><div id="box"></div>`;
 V.querySelectorAll("[data-t]").forEach(b=>b.onclick=async()=>{if(b.dataset.t==="out")await db.auth.signOut();else tab=b.dataset.t;render()});
 const box=V.querySelector("#box");
 if(tab==="overview"){const n=await Promise.all(["staff","rules","announcements"].map(async t=>`<div class="card"><h3>${t}</h3>${(await db.from(t).select("*",{count:"exact",head:true})).count??"?"} records</div>`));box.innerHTML=`<div class="grid">${n.join("")}</div>`;return}
 if(tab==="settings"){const d=(await run(db.from("settings").select("data").single())).data;box.innerHTML=`<form>${S.map(x=>field(x,d[x[0]])).join("")}<button>Save settings</button></form>`;
  const f=box.querySelector("form");submit(f,async()=>{await run(db.from("settings").update({data:await read(f,S)}).eq("id",1));alert("Settings saved.")});return}
 const isRule=tab==="discord"||tab==="roleplay",table=isRule?"rules":tab,defs=T[tab][1];
 let q=db.from(table).select();if(isRule)q=q.eq("kind",tab);
 const rows=await run(q.order(table==="announcements"?"publish_date":"position"));
 box.innerHTML=`<input id="q" placeholder="Search or filter by name, position, title" aria-label="Search"><button id="add">Add new</button><div id="form"></div>${rows.map(r=>`<div class="card row">${esc(r.name||r.title)} ${esc(r.role||"")} ${table==="staff"?(r.active?"Active":"Inactive"):""}<br><button data-e="${r.id}">Edit</button><button data-d="${r.id}">Delete</button></div>`).join("")}`;
 box.querySelector("#q").oninput=e=>box.querySelectorAll(".row").forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
 const edit=(r={active:true,position:rows.length+1,publish_date:new Date().toISOString().slice(0,10)})=>{const w=box.querySelector("#form");w.innerHTML=`<form class="card">${defs.map(x=>field(x,r[x[0]])).join("")}<button>Save</button></form>`;w.scrollIntoView();
  const f=w.firstChild;submit(f,async()=>{const o=await read(f,defs,r);if(isRule)o.kind=tab;await run(r.id?db.from(table).update(o).eq("id",r.id):db.from(table).insert(o));await render()})};
 box.querySelector("#add").onclick=()=>edit();
 box.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>edit(rows.find(r=>r.id==b.dataset.e)));
 box.querySelectorAll("[data-d]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this record?"))return;try{await run(db.from(table).delete().eq("id",b.dataset.d));render()}catch(x){alert(x.message)}});
}
render().catch(e=>V.textContent="Error: "+e.message);
