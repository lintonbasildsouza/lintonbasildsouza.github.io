const LANG=/^\/fr(\/|$)/.test(location.pathname)?"fr":"en",P=LANG==="fr"?"/fr":"";
/* The other language's address for this page, and the visitor's saved choice. */
const otherPath=()=>LANG==="fr"?(location.pathname.replace(/^\/fr(\/|$)/,"/")):"/fr"+location.pathname;
(function(){let saved="";try{saved=localStorage.getItem("lang")||""}catch(_){}
  const wants=saved||((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase().slice(0,2);
  if(!saved&&LANG==="en"&&wants==="fr"||saved&&saved!==LANG&&(saved==="fr"||saved==="en")){location.replace(otherPath()+location.search+location.hash);return}
  const sw=document.getElementById("langSw");
  if(sw){sw.dataset.cur=LANG;const to=LANG==="fr"?"en":"fr",dest=otherPath()+location.hash;
    sw.querySelectorAll("a").forEach(a=>{if(a.getAttribute("lang")!==LANG)a.href=dest;
      /* A toggle: a click anywhere on it slides the marker across, then opens the other language. */
      a.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();try{localStorage.setItem("lang",to)}catch(_){}
        sw.dataset.cur=to;setTimeout(()=>location.href=dest,matchMedia("(prefers-reduced-motion:reduce)").matches?0:180)})})}})();
(function(){const h=location.hash,m=h.match(/^#\/work\/(.+)$/);
if(m)location.replace(P+"/work/"+m[1]+"/");else if(h==="#all")location.replace(P+"/work/");else if(h==="#career")location.replace(P+"/career/")})();
let PAGE=document.body.dataset.page||"home",CID=document.body.dataset.id||"";
if(PAGE==="auto"){let m2;const p=location.pathname.replace(/^\/fr(?=\/)/,""),m=p.match(/^\/work\/([^/]+)\/?$/);
  if(m){PAGE="case";try{CID=decodeURIComponent(m[1])}catch(_){}}else if(/^\/work\/?$/.test(p))PAGE="work";else if(/^\/career\/?$/.test(p))PAGE="career";else if(/^\/articles\/?$/.test(p))PAGE="articles";else if((m2=p.match(/^\/articles\/([^/]+)\/?$/))){PAGE="article";try{CID=decodeURIComponent(m2[1])}catch(_){}}else PAGE="notfound";
  document.body.dataset.page=PAGE}

let THREADS=[],ARTICLES=[],SITE,WORK,INDUSTRIES,MARKETS,CHAPTERS,LIFE,TOOLKIT,QUOTES,CAREER,EDUCATION;
/* French text sits in content/fr/ and is laid over the English. Anything missing there stays in English. */
const merge=(en,fr)=>{if(fr==null||fr==="")return en;
  if(Array.isArray(en)){if(!Array.isArray(fr))return en;
    if(en.some(x=>x&&typeof x==="object")){const byId=en.some(x=>x&&x.id);return en.map((x,i)=>merge(x,byId?fr.find(y=>y&&y.id===x.id):fr[i]))}
    return fr.length?fr:en}
  if(en&&typeof en==="object"){if(typeof fr!=="object")return en;const o={...en};Object.keys(fr).forEach(k=>{o[k]=k in en?merge(en[k],fr[k]):fr[k]});return o}
  return typeof fr===typeof en||en==null?fr:en};
const get=(f,opt)=>fetch("/content/"+f+".json",{cache:"no-cache"}).then(r=>{if(!r.ok){if(opt)return opt;throw new Error(f)}return r.json()});
const getFr=(f,d)=>LANG==="fr"?get("fr/"+f,d).catch(()=>d):Promise.resolve(d);
let MK_EN=[],IND_EN=[];
Promise.all([...["site","work","career","industries","quotes"].map(f=>get(f)),get("threads",[]).catch(()=>[]),get("articles",[]).catch(()=>[]),
  ...["site","work","career","industries","quotes","threads","articles"].map(f=>getFr(f,null))])
.then(([site,work,career,industries,quotes,threads,articles,fs,fw,fc,fi,fq,ft,fa])=>{MK_EN=site.markets||[];IND_EN=industries||[];
  site=merge(site,fs);work=merge(work,fw);career=merge(career,fc);industries=merge(industries,fi);quotes=merge(quotes,fq);threads=merge(threads,ft);articles=merge(articles,fa);THREADS=Array.isArray(threads)?threads:[];ARTICLES=(Array.isArray(articles)?articles:[]).filter(a=>a&&a.id&&a.title).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
  SITE=site;WORK=work;INDUSTRIES=industries;MARKETS=site.markets||[];TOOLKIT=site.toolkit||[];QUOTES=quotes;
  CHAPTERS=career.chapters||[];LIFE=career.life||[];CAREER=career.jobs||[];EDUCATION=career.education||[];
  start();
})
.catch(()=>{document.getElementById("headline").textContent=T("Sorry, this page didn't load.");document.getElementById("intro").textContent=T("Please refresh to try again.")});

const mdHTML=src=>{const e=_esc,inl=t=>e(t).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,(m,a,u)=>`<a href="${u}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':""}>${a}</a>`);
  return String(src||"").replace(/\r/g,"").split(/\n{2,}/).map(b=>b.trim()).filter(Boolean).map(b=>{const L=b.split("\n");
    if(/^###\s/.test(b))return `<h3>${inl(b.replace(/^###\s+/,""))}</h3>`;if(/^##\s/.test(b))return `<h2>${inl(b.replace(/^##\s+/,""))}</h2>`;
    if(L.every(l=>/^[-*]\s/.test(l)))return `<ul>${L.map(l=>`<li>${inl(l.replace(/^[-*]\s+/,""))}</li>`).join("")}</ul>`;
    if(L.every(l=>/^\d+[.)]\s/.test(l)))return `<ol>${L.map(l=>`<li>${inl(l.replace(/^\d+[.)]\s+/,""))}</li>`).join("")}</ol>`;
    return `<p>${L.map(inl).join("<br>")}</p>`}).join("")};
const FR={"Sorry, this page didn't load.":"Désolé, cette page ne s'est pas chargée.","Please refresh to try again.":"Actualisez la page pour réessayer.",
"Where I learned it":"Où je l'ai appris","What I carried forward":"Ce que j'en ai gardé","Where I use it":"Où je m'en sers"," · now":" · aujourd'hui",
"What I brought to this":"Ce que j'y ai apporté","Knowledge carried forward from earlier roles.":"Des savoirs acquis lors de postes précédents.",
"Start a project":"Lancer un projet","View CV":"Voir mon CV"," (opens in a new tab)":" (s'ouvre dans un nouvel onglet)","(opens in a new tab)":"(s'ouvre dans un nouvel onglet)",
"Demo":"Démo","Watch the demo and read the case →":"Voir la démo et lire le cas →","Read the case →":"Lire le cas →","Connected project":"Projet lié",
"Play the demo":"Lancer la démo","Read the case":"Lire le cas","Choose a demo":"Choisir une démo","Video: ":"Vidéo : ","Demo: ":"Démo : ",
"Cases":"Études de cas","Tools":"Outils","Stands on its own.":"Projet autonome.","All":"Tout","Other work":"Autres réalisations",
"Work":"Travail","Study":"Études","Life":"Vie","Alongside work":"En parallèle du travail","Study and life":"Études et vie",
"Europe":"Europe","Middle East":"Moyen-Orient","Asia":"Asie","Americas":"Amériques","Africa":"Afrique","Oceania":"Océanie","Other":"Autres",
"Work with me on a project":"Travaillons ensemble sur un projet","Hire me for your team":"Recrutez-moi dans votre équipe","Open my CV.":"Ouvrir mon CV.",
"Email me with the problem in two lines.":"Écrivez-moi en décrivant le problème en deux lignes.","Message me on LinkedIn with the problem in two lines.":"Écrivez-moi sur LinkedIn en décrivant le problème en deux lignes.",
"Email me about the role.":"Écrivez-moi au sujet du poste.","Message me on LinkedIn about the role.":"Écrivez-moi sur LinkedIn au sujet du poste.","Email me":"M'écrire",
"A project":"Un projet","A role":"Un poste","From the work":"Extraits du projet","Redrawn from the project decks.":"Redessiné à partir des supports du projet.",
"How this connects":"Les liens avec d'autres projets","← All work":"← Toutes les réalisations","The problem":"Le problème","What I did":"Ce que j'ai fait","The result":"Le résultat",
"Built with":"Outils utilisés","Where and when":"Où et quand","Countries":"Pays","Status":"Statut","Next:":"Suivant :","Articles":"Articles",
"Notes on strategy, processes and the tools I build, from real projects.":"Notes sur la stratégie, les processus et les outils que je construis, tirées de vrais projets.",
"Read the article →":"Lire l'article →","No articles yet.":"Aucun article pour l'instant.","← All articles":"← Tous les articles","Related work":"Tiré de ces projets",
"Page not found":"Page introuvable","Research":"Étude","Strategy":"Stratégie","Consulting":"Conseil","Operations":"Opérations"};
const T=s=>LANG==="fr"&&FR[s]!=null?FR[s]:s;
/* Plurals: n("skill") gives "1 skill", "2 skills"; French words that don't just add an s are listed. */
const FRW={skill:["compétence","compétences"],project:["projet","projets"],place:["lieu","lieux"],market:["marché","marchés"],piece:["réalisation","réalisations"],result:["autre résultat","autres résultats"],demo:["démo","démos"]};
const nw=(n,w)=>LANG==="fr"?`${n} ${FRW[w][n>1?1:0]}`:`${n} ${w==="result"?"more result":w}${n===1?"":"s"}`;
const fmtDate=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString(LANG==="fr"?"fr-FR":"en-GB",{day:"numeric",month:"long",year:"numeric"}):""};
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>';
/* knowledge carried forward */
const _$=id=>document.getElementById(id);
const _esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const _href=w=>P+"/work/"+encodeURIComponent(w.id)+"/";
const _ini=n=>String(n||"").replace(/\(.*?\)/g,"").split(/[\s,]+/).filter(x=>/^[A-Za-z]/.test(x)&&!/^(of|and|the|&)$/i.test(x)).slice(0,2).map(x=>x[0].toUpperCase()).join("");
const shortPlace=p=>String(p||"").replace(/\s*\(.*?\)\s*/g," ").replace(/,.*$/,"").trim();
const placeOf=n=>[...CAREER,...EDUCATION].find(j=>j.place===n)||{};
const plogo=n=>{const j=placeOf(n);return j.logo?`<span class="tl img"><img src="${_esc(j.logo)}" alt=""></span>`:`<span class="tl">${_esc(_ini(shortPlace(n)))}</span>`};
function threadsDraw(){
  const S=THREADS.map(t=>({...t,learned:(t.learned||[]).map(l=>({...l,from:shortPlace(l.from)})),used:(t.used||[]).filter(id=>WORK.some(w=>w.id===id))}));
  const PL=[...CAREER,...EDUCATION].map(j=>({name:shortPlace(j.place),logo:j.logo,year:+j.year||+(String(j.dates||"").match(/20\d\d/)||[0])[0]}));
  const pl=n=>PL.find(p=>p.name===n)||{name:n};
  const lg=n=>{const p=pl(n);return p.logo?`<span class="tl img"><img src="${_esc(p.logo)}" alt=""></span>`:`<span class="tl">${_esc(_ini(n))}</span>`};
  const wk=id=>WORK.find(w=>w.id===id)||{id,title:id};
  const skillsOf=id=>S.map((s,i)=>s.used.includes(id)?i:-1).filter(i=>i>=0);
  const cut=(s,n)=>s.length>n?s.slice(0,n-1).trim()+"…":s;
  const used=[...new Set(S.flatMap(s=>s.learned.map(l=>l.from)))];
  const places=used.map(pl).sort((a,b)=>a.year-b.year);
  const ids=[...new Set(S.flatMap(s=>s.used))];
  const orgs=[...new Set(ids.map(id=>shortPlace(wk(id).org)))].sort((a,b)=>pl(a).year-pl(b).year);
  const now=shortPlace((CAREER[0]||{}).place);
  const first=id=>Math.min(...skillsOf(id));
  /* ---------- desktop: three-column flow ---------- */
  let proj=[];orgs.forEach(o=>{proj.push({hdr:o});ids.filter(id=>shortPlace(wk(id).org)===o).sort((a,b)=>first(a)-first(b)).forEach(id=>proj.push(wk(id)))});
  const rh=28,top=40,H=top+proj.length*rh+8,Wd=1100,c1=0,c1w=270,c2=372,c2w=296,c3=744,c3w=356;
  const sp=(n,i)=>top+(H-top-8)*(i+.5)/n,pY={},sY={},wY={};
  places.forEach((p,i)=>pY[p.name]=sp(places.length,i));S.forEach((s,i)=>sY[i]=sp(S.length,i));
  proj.forEach((w,i)=>{if(!w.hdr)wY[w.id]=top+i*rh+rh/2});
  const cv=(x1,y1,x2,y2)=>{const m=(x1+x2)/2;return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`};
  let L="";S.forEach((s,i)=>{s.learned.forEach(l=>{if(pY[l.from]!=null)L+=`<path class="lk" data-a="p:${_esc(l.from)}" data-b="s:${i}" d="${cv(c1+c1w,pY[l.from],c2,sY[i])}"/>`});
    s.used.forEach(id=>{if(wY[id]!=null)L+=`<path class="lk" data-a="s:${i}" data-b="w:${_esc(id)}" d="${cv(c2+c2w,sY[i],c3,wY[id])}"/>`})});
  let N=`<text class="colh" x="${c1}" y="16">${T("Where I learned it")}</text><text class="colh" x="${c2}" y="16">${T("What I carried forward")}</text><text class="colh" x="${c3}" y="16">${T("Where I use it")}</text>`;
  places.forEach(p=>{const y=pY[p.name];N+=`<g class="nd p" tabindex="0" role="button" aria-label="${_esc(p.name)}" data-k="p:${_esc(p.name)}"><rect x="${c1}" y="${y-18}" width="${c1w}" height="36" rx="10"/>${p.logo?`<image href="${_esc(p.logo)}" x="${c1+8}" y="${y-11}" width="22" height="22" preserveAspectRatio="xMidYMid meet"/>`:""}<text x="${c1+38}" y="${y+4.5}">${_esc(cut(p.name,34))}</text></g>`});
  S.forEach((s,i)=>{const y=sY[i];N+=`<g class="nd s" tabindex="0" role="button" aria-label="${_esc(s.name)}" data-k="s:${i}"><rect x="${c2}" y="${y-20}" width="${c2w}" height="40" rx="10"/><text x="${c2+14}" y="${y+5}">${_esc(s.name.length>34?s.name.replace(" and "," & ").replace(" et "," & "):s.name)}</text></g>`});
  proj.forEach((w,i)=>{const y=top+i*rh;if(w.hdr){N+=`<text class="colh" x="${c3+4}" y="${y+18}">${LANG==="fr"?"Chez":"At"} ${_esc(w.hdr)}${w.hdr===now?T(" · now"):""}</text>`;return}
    N+=`<a class="nd w" href="${_href(w)}" data-k="w:${_esc(w.id)}"><rect x="${c3}" y="${y+2}" width="${c3w}" height="${rh-4}" rx="8"/><text x="${c3+10}" y="${y+rh/2+4.5}">${_esc(cut(w.title,46))}</text><title>${_esc(w.title)}</title></a>`});
  const svg=_$("flowSvg");svg.setAttribute("viewBox",`0 0 ${Wd} ${H}`);svg.innerHTML=`<g>${L}</g><g>${N}</g>`;
  const info=_$("flowInfo"),base=info.textContent;
  const graph=k=>{const on=new Set([k]),lk=new Set(),t=k.split(":")[0],links=[...svg.querySelectorAll(".lk")];
    const add=el=>{on.add(el.dataset.a);on.add(el.dataset.b);lk.add(el)};
    links.forEach(el=>{const a=el.dataset.a,b=el.dataset.b;if((t==="p"&&a===k)||(t==="s"&&(a===k||b===k))||(t==="w"&&b===k))add(el)});
    if(t!=="s"){const ss=[...on].filter(x=>x.startsWith("s:"));links.forEach(el=>{if((t==="p"&&ss.includes(el.dataset.a))||(t==="w"&&ss.includes(el.dataset.b)))add(el)})}
    return {on,lk}};
  const count=(on,p)=>[...on].filter(x=>x.startsWith(p)).length,pl2=nw;
  let pinned=null;
  const show=k=>{svg.classList.toggle("lit",!!k);if(!k){svg.querySelectorAll(".on,.me").forEach(e=>e.classList.remove("on","me"));info.textContent=base;return}
    const {on,lk}=graph(k);svg.querySelectorAll(".lk").forEach(e=>e.classList.toggle("on",lk.has(e)));
    svg.querySelectorAll(".nd").forEach(e=>{e.classList.toggle("on",on.has(e.dataset.k));e.classList.toggle("me",e.dataset.k===k)});
    const [t,v]=[k.slice(0,1),k.slice(2)],nS=count(on,"s:"),nW=count(on,"w:"),nP=count(on,"p:");
    info.innerHTML=LANG==="fr"?(t==="p"?`<b>${_esc(v)}</b> m'a appris ${pl2(nS,"skill")} que j'utilise aujourd'hui dans ${pl2(nW,"project")}.`:
      t==="s"?`<b>${_esc(S[v].name)}.</b> ${_esc(S[v].carried||"")} Appris dans ${pl2(nP,"place")}, utilisé dans ${pl2(nW,"project")}.`:
      `<b>${_esc(wk(v).title)}</b> s'appuie sur ${pl2(nS,"skill")} venant de ${pl2(nP,"place")}. Cliquez pour lire le cas.`):
      t==="p"?`<b>${_esc(v)}</b> taught me ${pl2(nS,"skill")} that I now use in ${pl2(nW,"project")}.`:
      t==="s"?`<b>${_esc(S[v].name)}.</b> ${_esc(S[v].carried||"")} Learned at ${pl2(nP,"place")}, used in ${pl2(nW,"project")}.`:
      `<b>${_esc(wk(v).title)}</b> draws on ${pl2(nS,"skill")} from ${pl2(nP,"place")}. Click to read the case.`};
  svg.querySelectorAll(".nd").forEach(g=>{const k=g.dataset.k;
    g.addEventListener("mouseenter",()=>{if(!pinned)show(k)});g.addEventListener("mouseleave",()=>{if(!pinned)show(null)});
    g.addEventListener("focus",()=>show(k));g.addEventListener("blur",()=>{if(!pinned)show(null)});
    if(!k.startsWith("w:")){const tog=()=>{pinned=pinned===k?null:k;show(pinned||k)};g.addEventListener("click",tog);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tog()}})}});
  /* ---------- phone and tablet: pick a skill ---------- */
  const tabs=_$("flowTabs"),card=_$("flowM");
  tabs.innerHTML=S.map((s,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}">${_esc(s.name.length>30?s.name.replace(" and "," & ").replace(" et "," & "):s.name)}</button>`).join("");
  const draw=i=>{const s=S[i];tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.i==i));
    const byOrg=orgs.map(o=>[o,s.used.filter(id=>shortPlace(wk(id).org)===o)]).filter(x=>x[1].length);
    card.innerHTML=`<div class="fm-step"><span class="fm-l">${T("Where I learned it")}</span><ul class="fm-from">${s.learned.map(l=>`<li>${lg(l.from)}<div><b>${_esc(l.from)} <em>${_esc(l.when)}</em></b><small>${_esc(l.what)}</small></div></li>`).join("")}</ul></div>
      <div class="fm-step fm-mid"><span class="fm-l">${T("What I carried forward")}</span><h3>${_esc(s.name)}</h3><p>${_esc(s.carried||"")}</p></div>
      <div class="fm-step"><span class="fm-l">${T("Where I use it")}</span>${byOrg.map(([o,l])=>`<p class="fm-org">${LANG==="fr"?"Chez":"At"} ${_esc(o)}${o===now?T(" · now"):""}</p><ul class="fm-to">${l.map(id=>{const m=skillsOf(id).filter(j=>j!==i);
        return `<li><a href="${_href(wk(id))}">${_esc(wk(id).title)}<span class="ar">→</span></a>${m.length?`<button type="button" class="fm-also" data-i="${m[0]}">${LANG==="fr"?"Utilise aussi :":"Also uses"} ${_esc(S[m[0]].name.toLowerCase())}</button>`:""}</li>`}).join("")}</ul>`).join("")}</div>`;
    card.querySelectorAll(".fm-also").forEach(b=>b.addEventListener("click",()=>{draw(+b.dataset.i);const t=tabs.querySelector(`[data-i="${b.dataset.i}"]`);t&&t.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}))};
  tabs.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>draw(+b.dataset.i)));draw(0);
}
const carried=w=>{const ts=THREADS.filter(t=>(t.used||[]).includes(w.id));if(!ts.length)return"";
  return `<section class="carry"><h2>${T("What I brought to this")}</h2><p class="sl-intro">${T("Knowledge carried forward from earlier roles.")}</p><ul>${ts.map(t=>`<li class="card"><h3>${_esc(t.name)}</h3><p>${_esc(t.carried||"")}</p><span class="from">${(t.learned||[]).map(l=>`${plogo(l.from)}<span>${_esc(shortPlace(l.from))} · ${_esc(l.when||"")}</span>`).join("")}</span></li>`).join("")}</ul></section>`};
function start(){
const $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const href=_href;

const covers={
network(){
  const n=[[90,190],[190,90],[205,280],[320,185],[430,80],[445,290],[560,190],[680,100],[690,275],[790,185]];
  const e=[[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,6],[6,7],[6,8],[7,9],[8,9],[1,4],[2,5]];
  return e.map(([a,b])=>{const m=(n[a][0]+n[b][0])/2;return `<path class="thin" d="M${n[a]}H${m}V${n[b][1]}H${n[b][0]}"/>`}).join("")+
  n.map((p,i)=>`<circle class="${i===3||i===6?"full":i%4===1?"sea":"dot"}" cx="${p[0]}" cy="${p[1]}" r="${i===3||i===6?20:12}"/>`).join("");
},
journey(){
  let s='<path class="thin" d="M110 290H246V240H382V190H518V140H654V90H790"/>';
  for(let i=0;i<6;i++){const x=110+i*136,y=i<5?290-i*50:90;s+=`<circle class="${i===5?"full":i<3?"sea":"dot"}" cx="${x}" cy="${y}" r="${i===5?22:14}"/>`}
  return s;
},
ledger(){
  let s='<rect class="pale" x="250" y="50" width="400" height="280"/><circle class="sea" cx="310" cy="110" r="28"/><path class="thin" d="M360 100H590M360 122H500"/>';
  [180,220,260,300].forEach((y,i)=>{s+=`<path class="thin" d="M282 ${y}H618"/><rect class="${i%2?"sea":"full"}" x="282" y="${y-15}" width="${[190,120,250,90][i]}" height="9"/>`});
  return s+'<path class="thin" d="M80 110H250M80 190H250M80 270H250M650 110H820M650 190H820M650 270H820"/>'+[110,190,270].map(y=>`<circle class="dot" cx="80" cy="${y}" r="12"/><circle class="dot" cx="820" cy="${y}" r="12"/>`).join("");
},
rollout(){
  let s="";for(let r=0;r<6;r++)for(let c=0;c<15;c++){const k=c+r*.8;s+=`<circle class="${k<7?"full":k<11?"sea":"dot"}" cx="${100+c*50}" cy="${65+r*50}" r="12"/>`}return s;
}};
const cover=k=>covers[k]?`<svg viewBox="0 0 900 380" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${covers[k]()}</svg>`:"";

function player(w){
  const v=(w.video||"").trim(),t=esc(w.title);
  if(v){
    let m=v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/);
    let src=m&&"https://www.youtube-nocookie.com/embed/"+m[1];
    if(!src&&(m=v.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/)))src="https://player.vimeo.com/video/"+m[1]+(m[2]?"?h="+m[2]:"");
    if(src)return `<div class="media"><iframe src="${src}" title="${T("Video: ")}${t}" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    return `<div class="media"><video controlslist="nodownload" oncontextmenu="return false" controls playsinline preload="metadata" src="${esc(v)}"${w.poster?` poster="${esc(w.poster)}"`:""} aria-label="${T("Video: ")}${t}"></video></div>`;
  }
  return w.cover?`<div class="media cover">${cover(w.cover)}</div>`:"";
}

const mins=v=>new Promise(r=>{const el=document.createElement("video");el.preload="metadata";el.muted=true;el.onloadedmetadata=()=>{const d=Math.round(el.duration);r(isFinite(d)?Math.floor(d/60)+":"+String(d%60).padStart(2,"0"):"")};el.onerror=()=>r("");el.src=v});
$("siteName").textContent=SITE.name.replace(/ (?=\S+$)/,"\u00a0");

$("headline").textContent=SITE.headline;$("intro").textContent=SITE.intro;
if(SITE.tagline){$("tagline").textContent=SITE.tagline;$("tagline").hidden=false}
const reach=SITE.email?"mailto:"+SITE.email:SITE.linkedin;
$("ctas").innerHTML=[reach&&`<a class="btn dark" href="#contact">${T("Start a project")}</a>`,SITE.cv&&`<a class="btn light" href="${esc(SITE.cv)}" target="_blank" rel="noopener">${T("View CV")}<span class="skip">${T(" (opens in a new tab)")}</span></a>`].filter(Boolean).join("");
const hero=document.querySelector(".hero");
if(SITE.photo)hero.insertAdjacentHTML("beforeend",`<div class="photo"><img src="${esc(SITE.photo)}" alt="${LANG==="fr"?"Photo de":"Photo of"} ${esc(SITE.name)}">${SITE.available?`<span class="chip">${esc(SITE.available)}</span>`:""}</div>`);else hero.classList.add("no-photo");
const HL=SITE.highlights||[];
$("hl").innerHTML=HL.map((c,i)=>`<li class="card hlc${i===0?" now":""}"><span class="hk">${esc(c.chapter)}</span><strong class="hp">${esc(c.place)}</strong><ul>${(c.stats||[]).map(x=>`<li><span class="num">${esc(x.number)}</span><span>${esc(x.label)}</span></li>`).join("")}</ul></li>`).join("");
$("results").hidden=!HL.length;
$("allcount").textContent=LANG==="fr"?`Voir les ${WORK.length} →`:`See all ${WORK.length} →`;
const svcs=SITE.services||[];
if(svcs.length){$("services").hidden=false;$("svcs").innerHTML=svcs.map((x,i)=>`<li><div class="card svc"><span class="n" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><h3>${esc(x.title)}</h3><p>${esc(x.line)}</p>${x.proof?`<span class="proof">${esc(x.proof)}</span>`:""}</div></li>`).join("")}
const feat=WORK.filter(w=>w.featured);
$("work").hidden=!feat.length;
const fcard=(w,i,n)=>{const wide=i===0&&n%2===1&&n!==3,pic=wide&&w.poster,mini=!wide&&(w.poster||(w.cover&&covers[w.cover])),art=w.poster?`<img src="${esc(w.poster)}" alt="" loading="lazy">`:cover(w.cover),play=w.video?`<span class="pl">${PLAY}</span>`:"",mate=w.pair&&WORK.find(x=>x.id===w.pair);
  const txt=`<span class="kind">${esc(T(w.type))}${w.video?`<span class="vtag">${PLAY} ${T("Demo")}</span>`:""}</span>${w.stat?`<span class="num">${esc(w.stat)}</span>`:""}<h3>${esc(w.title)}</h3><p>${esc(mini||w.poster||mate?(w.line||w.result):(w.result||w.line))}</p><span class="more">${T(w.video?"Watch the demo and read the case →":"Read the case →")}</span>`;
  const main=`<a class="${mate?"pa case":"card case"}${pic?" has-pic":""}${mini?" has-mini":""}" href="${href(w)}">${pic?`<span class="txt">${txt}</span><span class="pic"><img src="${esc(w.poster)}" alt="" loading="lazy">${play}</span>`:mini?`<span class="mini${w.poster?"":" art cover"}">${art}${play}</span>${txt}`:txt}</a>`;
  if(!mate)return `<li${wide?' class="wide"':""}>${main}</li>`;
  return `<li${wide?' class="wide"':""}><div class="card case pair">${main}<a class="pb" href="${href(mate)}"><span class="pk">${T("Connected project")}${mate.video?`<span class="vtag">${PLAY} ${T("Demo")}</span>`:""}</span><span class="pt"><b>${esc(mate.title)}</b>${mate.stat?`<span class="ps">${esc(mate.stat)}</span>`:""}</span><span class="pl2">${esc(mate.line||mate.result||"")}</span><span class="more">${T(mate.video?"Watch the demo and read the case →":"Read the case →")}</span></a></div></li>`};
$("featured").innerHTML=feat.map((w,i)=>fcard(w,i,feat.length)).join("");
const vids=WORK.filter(w=>w.video&&w.poster&&/\.(mp4|webm|mov)$/i.test(w.video));
$("demos").hidden=!vids.length;
if(vids.length){
  $("theatre").innerHTML=`<div class="stage"><div class="scr" id="scr"><video controlslist="nodownload" oncontextmenu="return false" id="tv" controls playsinline preload="none"></video><button type="button" class="big-play" id="bp" aria-label="${T("Play the demo")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5l14 8.5-14 8.5z" fill="#0F1B2D"/></svg></button></div><div class="info"><div><h3 id="tvt"></h3><p id="tvl"></p></div><div class="acts"><a id="tvc" href="#">${T("Read the case")}</a></div></div></div><ul class="playlist" aria-label="${T("Choose a demo")}"><li class="hd">${nw(vids.length,"demo")}</li>${vids.map((w,i)=>`<li><button type="button" class="pl-item" data-i="${i}" aria-current="false"><span class="th"><img src="${esc(w.poster)}" alt=""><em id="len${i}"></em></span><span><span class="nm">${esc(w.title)}</span><span class="ln">${esc(w.line)}</span></span></button></li>`).join("")}</ul>`;
  const tv=$("tv"),items=[...document.querySelectorAll(".pl-item")];
  const pick=(i,play)=>{const w=vids[i];items.forEach((b,k)=>b.setAttribute("aria-current",k===i));tv.poster=w.poster;tv.src=w.video;tv.setAttribute("aria-label",T("Demo: ")+w.title);$("tvt").textContent=w.title;$("tvl").textContent=w.line;$("tvc").href=href(w);if(play)tv.play().catch(()=>{})};
  items.forEach((b,i)=>b.addEventListener("click",()=>{pick(i,true);if(matchMedia("(max-width:900px)").matches)tv.scrollIntoView({block:"nearest",behavior:"smooth"})}));
  $("bp").addEventListener("click",()=>tv.play().catch(()=>{}));
  tv.addEventListener("play",()=>$("scr").classList.add("playing"));
  tv.addEventListener("emptied",()=>$("scr").classList.remove("playing"));
  pick(0,false);
  vids.forEach((w,i)=>mins(w.video).then(t=>{$("len"+i).textContent=t}));
}
const tc=w=>`--tc:var(--c-${String(w.type||"").replace(/\W/g,"")},var(--blue))`;
const links=w=>WORK.filter(x=>x!==w&&((w.related||[]).includes(x.id)||(x.related||[]).includes(w.id)));
const isTool=w=>w.type==="Tools";
function netOrder(){
  let cases=WORK.filter(w=>!isTool(w)),tools=WORK.filter(isTool);
  const bary=(arr,other)=>{const pos=new Map(other.map((x,i)=>[x,i]));return arr.map((w,i)=>{const n=links(w).filter(x=>pos.has(x));return [w,n.length?n.reduce((a,x)=>a+pos.get(x),0)/n.length+i*1e-3:1e3+i]}).sort((a,b)=>a[1]-b[1]).map(a=>a[0])};
  for(let k=0;k<4;k++){cases=bary(cases,tools);tools=bary(tools,cases)}
  return [cases,tools];
}
function netDraw(el,focus){
  let [cs,ts]=netOrder();
  if(focus){const keep=new Set([focus,...links(focus)]);cs=cs.filter(x=>keep.has(x));ts=ts.filter(x=>keep.has(x))}
  const node=w=>`<a class="node${focus===w?" me":""}" data-id="${esc(w.id)}" style="${tc(w)}" href="${href(w)}"><i></i><span>${esc(w.title)}</span>${w.stat?`<b>${esc(w.stat)}</b>`:""}</a>`;
  el.innerHTML=`<svg class="edges" aria-hidden="true"></svg><div class="cols"><span class="hd">${T("Cases")}</span><span class="hd r">${T("Tools")}</span><div class="col">${cs.map(node).join("")}</div><div class="col r">${ts.map(node).join("")}</div></div>`;
  const svg=el.querySelector("svg"),N=new Map([...el.querySelectorAll(".node")].map(a=>[a.dataset.id,a]));
  const pairs=[],seen=new Set();
  [...cs,...ts].forEach(w=>links(w).forEach(x=>{if(!N.has(x.id))return;const k=[w.id,x.id].sort().join("|");if(seen.has(k))return;seen.add(k);pairs.push([w,x])}));
  let cur=null;
  const hi=id=>{cur=id;el.classList.toggle("on",!!id);const nb=new Set([id]);const col=id?getComputedStyle(N.get(id)).getPropertyValue("--tc").trim():"";
    svg.querySelectorAll("path.e").forEach(p=>{const on=!!id&&(p.dataset.a===id||p.dataset.b===id);p.classList.toggle("hi",on);if(on){nb.add(p.dataset.a);nb.add(p.dataset.b);p.style.setProperty("--ec",col)}});
    N.forEach((a,k)=>a.classList.toggle("hi",!!id&&nb.has(k)))};
  const rest=()=>hi(focus?focus.id:null);
  const draw=()=>{const R=el.getBoundingClientRect();if(!R.width)return;svg.setAttribute("viewBox",`0 0 ${R.width} ${R.height}`);
    const pt=(a,side)=>{const r=a.getBoundingClientRect();return [Math.round(side==="r"?r.right-R.left:r.left-R.left),Math.round(r.top-R.top+r.height/2)]};
    svg.innerHTML=pairs.map(([a,b])=>{
      const at=isTool(a),bt=isTool(b);let d;
      if(at!==bt){const A=at?b:a,B=at?a:b,p=pt(N.get(A.id),"r"),q=pt(N.get(B.id),"l"),m=(q[0]-p[0])/2;d=`M${p}C${p[0]+m},${p[1]} ${q[0]-m},${q[1]} ${q}`}
      else{const s=at?"r":"l",p=pt(N.get(a.id),s),q=pt(N.get(b.id),s),k=(at?1:-1)*(22+Math.abs(q[1]-p[1])*.22);d=`M${p}C${p[0]+k},${p[1]} ${q[0]+k},${q[1]} ${q}`}
      return `<path class="e" data-a="${esc(a.id)}" data-b="${esc(b.id)}" d="${d}"/>`}).join("");
    hi(cur===null?(focus?focus.id:null):cur)};
  el.addEventListener("pointerover",e=>{const a=e.target.closest(".node");if(a)hi(a.dataset.id)});
  el.addEventListener("pointerleave",rest);
  el.addEventListener("focusin",e=>{const a=e.target.closest(".node");if(a)hi(a.dataset.id)});
  el.addEventListener("focusout",rest);
  const ro=new ResizeObserver(draw);ro.observe(el);draw();
  return ro;
}
function netList(focus){
  const chip=x=>`<a href="${href(x)}" style="${tc(x)}"><i></i>${esc(x.title)}</a>`;
  if(focus)return links(focus).map(x=>`<li class="card"><a class="t" style="${tc(x)}" href="${href(x)}"><i></i>${esc(x.title)}</a><p class="none">${esc(x.line)}</p></li>`).join("");
  return WORK.filter(w=>!isTool(w)).map(w=>{const l=links(w);return `<li class="card"><a class="t" style="${tc(w)}" href="${href(w)}"><i></i>${esc(w.title)}</a>${l.length?`<div class="to">${l.map(chip).join("")}</div>`:`<p class="none">${T("Stands on its own.")}</p>`}</li>`}).join("");
}
if(WORK.some(w=>links(w).length)){
  if(THREADS.length){$("connect").hidden=false;threadsDraw()}
  if($("netkey"))$("netkey").innerHTML=[...new Set(WORK.map(w=>w.type))].map(t=>`<li style="${tc({type:t})}"><i></i>${esc(T(t))}</li>`).join("");
}

const types=["All",...new Set(WORK.map(w=>w.type))];

const ORGS=[...new Set(WORK.map(w=>w.org||T("Other work")))];
const jobOf=o=>CAREER.find(j=>String(j.place||"").toLowerCase().startsWith(String(o).toLowerCase()));
const row=w=>`<li><a class="card wr" style="${tc(w)}" href="${href(w)}"><span class="th">${w.poster?`<img src="${esc(w.poster)}" alt="" loading="lazy">${w.video?`<span class="pl">${PLAY}</span>`:""}`:(w.stat?`<b class="st${String(w.stat).length>6?" sm":""}">${esc(w.stat)}</b>`:`<b aria-hidden="true">${esc(String(w.type||"·")[0])}</b>`)}</span><span class="wb"><span class="wk"><i></i>${esc(T(w.type))}${w.where?" · "+esc(w.where):""}</span><strong>${esc(w.title)}</strong><span class="wline">${esc(w.line)}</span></span>${w.stat&&w.poster?`<span class="ws">${esc(w.stat)}</span>`:""}</a></li>`;
function list(t){
  $("filters").innerHTML=types.map(x=>`<button type="button" aria-pressed="${x===t}">${esc(T(x))}</button>`).join("");
  $("rows").innerHTML=ORGS.map(o=>{const ws=WORK.filter(w=>(w.org||T("Other work"))===o&&(t==="All"||w.type===t));if(!ws.length)return "";const j=jobOf(o);
    return `<section class="wg" aria-label="${esc(o)}"><header class="wgh">${j&&j.logo?`<span class="wlg"><img src="${esc(j.logo)}" alt=""></span>`:""}<h2>${esc(j?j.place:o)}</h2>${j?`<span>${esc([j.role,j.dates].filter(Boolean).join(" · "))}</span>`:""}<span class="wgc">${nw(ws.length,"piece")}</span></header><ul class="wl">${ws.map(row).join("")}</ul></section>`}).join("");
}
$("filters").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=[...$("filters").children].indexOf(b);list(types[i]);$("filters").children[i].focus()});
list("All");
const EXT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const initials=n=>String(n||"").replace(/\(.*?\)/g,"").split(/[\s,]+/).filter(x=>/^[A-Za-z]/.test(x)&&!/^(of|and|the|&)$/i.test(x)).slice(0,2).map(x=>x[0]).join("").toUpperCase();
const KS={work:["Work",'<path d="M4 8h16v11H4zM9 8V5h6v3"/>'],study:["Study",'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'],life:["Life",'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>']};
const kic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${KS[k][1]}</svg>`;
$("ckey").innerHTML=Object.keys(KS).map(k=>`<li class="k-${k}"><span class="lg">${kic(k)}</span>${T(KS[k][0])}</li>`).join("");
const sub=(a,b)=>[a,b].filter(Boolean).join(" · ");
const ITEMS=[
  ...CAREER.map(j=>({k:"work",name:j.place,url:j.url,logo:j.logo,mono:true,sub:sub(j.role,j.dates),line:(j.points||[])[0],more:(j.points||[]).slice(1),year:+j.year||0})),
  ...EDUCATION.map(j=>({k:"study",name:j.place,url:j.url,logo:j.logo,mono:true,sub:sub(j.role,j.dates),line:(j.points||[])[0],more:(j.points||[]).slice(1),year:+j.year||0})),
  ...LIFE.map(x=>({k:x.kind==="study"?"study":"life",name:x.name,url:x.url,sub:sub(x.year?String(x.year):"",x.kind==="study"?T("Alongside work"):""),line:x.line,year:+x.year||0}))];
const chs=[...CHAPTERS].sort((a,b)=>(+b.from||0)-(+a.from||0));
const ci=it=>{const lg=it.logo?`<span class="lg img"><img src="${esc(it.logo)}" alt="" loading="lazy"></span>`:`<span class="lg">${it.mono?esc(initials(it.name)):kic(it.k)}</span>`;
  const nm=it.url?`<a class="nm" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.name)}${EXT}<span class="skip">${T("(opens in a new tab)")}</span></a>`:`<strong class="nm">${esc(it.name)}</strong>`;
  return `<div class="ci">${lg}<div class="cb">${nm}${it.sub?`<span class="cs">${esc(it.sub)}</span>`:""}${it.line?`<p>${esc(it.line)}</p>`:""}${(it.more||[]).length?`<details><summary>${nw(it.more.length,"result")}</summary><ul>${it.more.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`:""}</div></div>`};
$("chapters").innerHTML=chs.map((c,i)=>{
  const mine=ITEMS.filter(it=>{const own=chs.find(x=>it.year>=(+x.from||0));return (own||chs[chs.length-1])===c}).sort((a,b)=>b.year-a.year);
  const rows=[];mine.forEach(it=>{const s=it.k==="work"?0:1,last=rows[rows.length-1];if(last&&last.solo&&!last[s]){last[s]=it;last.solo=false}else{const r=[null,null];r[s]=it;r.solo=true;rows.push(r)}});
  const side=(it,cls)=>`<div class="${cls}${it?" k-"+it.k:" empty"}">${it?ci(it):""}</div>`;
  const dot=r=>{const a=r[0]?r[0].k:r[1].k,b=r[1]?r[1].k:a;return `<span class="cdot" style="background:linear-gradient(90deg,var(--k-${a}) 50%,var(--k-${b}) 50%)"></span>`};
  return `<section class="chap${i===0?" now":""}" aria-label="${LANG==="fr"?"Chapitre":"Chapter"} ${chs.length-i}: ${esc(c.title)}"><header><span class="cn" aria-hidden="true">${chs.length-i}</span><div><span class="cy">${LANG==="fr"?"Chapitre":"Chapter"} ${chs.length-i}${c.years?" · "+esc(c.years):""}</span><h3>${esc(c.title)}</h3></div>${c.line?`<p>${esc(c.line)}</p>`:""}</header><div class="cbody"><div class="cols-h" aria-hidden="true"><span>${T("Work")}</span><span></span><span>${T("Study and life")}</span></div>${rows.map(r=>`<div class="crow">${side(r[0],"cl")}${dot(r)}${side(r[1],"cr")}</div>`).join("")}</div></section>`}).join("");
const IC={gear:'<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
box:'<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.2 5 2.6 5 5.8"/>',
pill:'<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
vase:'<path d="M9 3h6M10 3v3c-3 1.5-5 4-5 7.5C5 17.6 8 21 12 21s7-3.4 7-7.5C19 10 17 7.5 14 6V3"/><path d="M6 13h12"/>',
boat:'<path d="M12 3v12M12 4l6 9h-6"/><path d="M3 16h18l-2.5 4h-13z"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
plane:'<path d="M2 13l20-8-6 16-4-6z"/><path d="M12 15l4-4"/>',
truck:'<rect x="2" y="6" width="12" height="10" rx="1"/><path d="M14 9h4l3 3.5V16h-7"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'};
const icon=n=>{const s=String(n).toLowerCase();const k=[[/manufactur|industr|engineer/,"gear"],[/oil|gas|lng|energy|petro/,"drop"],[/packag/,"box"],[/staff|recruit|people|talent/,"people"],[/pharma|health|medic|life sci/,"pill"],[/ceramic|tile|glass/,"vase"],[/yacht|marine|boat|ship/,"boat"],[/luxury|skin|beauty|cosmetic|fashion/,"spark"],[/travel|airline|tourism|aviation/,"plane"],[/logistic|transport|supply|freight/,"truck"]].find(([r])=>r.test(s));return `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k?k[1]:"grid"]}</svg>`};
$("tiles").innerHTML=INDUSTRIES.map((x,i)=>`<li class="card"><span class="ic">${icon((IND_EN[i]||x).name)}</span><span><strong>${esc(x.name)}</strong>${x.where?`<span>${esc(x.where)}</span>`:""}</span></li>`).join("");
const LATAM=["Mexico","Guatemala","Belize","Honduras","El Salvador","Nicaragua","Costa Rica","Panama","Colombia","Venezuela","Ecuador","Peru","Bolivia","Brazil","Paraguay","Uruguay","Argentina","Chile","Cuba","Dominican Rep.","Haiti","Guyana","Suriname","Puerto Rico","Jamaica"];
const MK={"india":[78.9,21,"Asia"],"uae":[54.3,24,"Middle East"],"united arab emirates":[54.3,24,"Middle East"],"saudi arabia":[45,24,"Middle East"],"qatar":[51.2,25.3,"Middle East"],"oman":[57,21,"Middle East"],"france":[2.3,46.6,"Europe"],"germany":[10.4,51.1,"Europe"],"italy":[12.6,42.8,"Europe"],"spain":[-3.7,40.2,"Europe"],"switzerland":[8.2,46.8,"Europe"],"belgium":[4.5,50.6,"Europe"],"netherlands":[5.3,52.2,"Europe"],"united kingdom":[-2,53,"Europe"],"uk":[-2,53,"Europe"],"portugal":[-8,39.5,"Europe"],"austria":[14.5,47.5,"Europe"],"poland":[19,52,"Europe"],"sweden":[16,62,"Europe"],"united states":[-98,39,"Americas"],"usa":[-98,39,"Americas"],"canada":[-106,56,"Americas"],"latin america":[-60,-12,"Americas"],"brazil":[-52,-10,"Americas"],"mexico":[-102,23.6,"Americas"],"singapore":[103.8,1.35,"Asia"],"china":[104,35,"Asia"],"japan":[138,36,"Asia"],"australia":[134,-25,"Oceania"],"africa":[20,5,"Africa"]};
const AL={"uae":["United Arab Emirates"],"united states":["United States of America"],"usa":["United States of America"],"uk":["United Kingdom"],"latin america":LATAM};
const mk=MARKETS.map((m,i)=>{const k=String(MK_EN[i]||m).trim().toLowerCase(),v=MK[k];return {name:m,k,ll:v&&[v[0],v[1]],rg:v?v[2]:"Other"}});
const RG=["Europe","Middle East","Asia","Americas","Africa","Oceania","Other"].map(r=>[r,mk.filter(x=>x.rg===r)]).filter(x=>x[1].length);
$("mkcount").textContent=nw(mk.length,"market");$("rgcount").textContent=RG.length>1?(LANG==="fr"?"dans ":"in ")+RG.length+(LANG==="fr"?" régions":" regions"):"";
$("markets").innerHTML=RG.map(([r,a])=>`<li><b>${esc(T(r))}</b><span>${a.map(x=>esc(x.name)).join(" · ")}</span></li>`).join("");
fetch("/assets/world.json").then(r=>r.json()).then(W=>{
  const lower=new Map(Object.keys(W.c).map(n=>[n.toLowerCase(),n])),on=new Set();
  mk.forEach(x=>(AL[x.k]||[x.k]).forEach(n=>{const c=lower.get(String(n).toLowerCase());if(c)on.add(c)}));
  const P=n=>`M${n%W.w} ${Math.floor(n/W.w)}h0`;let base="",hot="";
  for(const [n,a] of Object.entries(W.c)){const d=a.map(P).join("");if(on.has(n))hot+=d;else base+=d}
  mk.forEach(x=>{if(!x.ll){const c=lower.get(x.k);if(c){const a=W.c[c];x.ll=[a.reduce((s,n)=>s+n%W.w,0)/a.length*1.8-170,76-a.reduce((s,n)=>s+Math.floor(n/W.w),0)/a.length*1.8]}}});
  const pins=mk.filter(x=>x.ll).map((x,i)=>{const cx=((x.ll[0]+170)/1.8).toFixed(1),cy=((76-x.ll[1])/1.8).toFixed(1);return `<g class="pin"><title>${esc(x.name)}</title><circle class="ring" cx="${cx}" cy="${cy}" r=".9" style="animation-delay:${(i*.27).toFixed(2)}s"/><circle class="dot" cx="${cx}" cy="${cy}" r=".9"/></g>`}).join("");
  $("world").innerHTML=`<path class="base" d="${base}" stroke-width=".62" stroke-linecap="round"/><path class="mk" d="${hot}" stroke-width=".7" stroke-linecap="round" opacity=".55"/>${pins}`;
}).catch(()=>{$("world").remove()});

$("avail").textContent=SITE.available||"";
$("toolkit").innerHTML=TOOLKIT.map(x=>`<li>${esc(x)}</li>`).join("");
if(QUOTES.length){$("quotes").hidden=false;$("quoteList").innerHTML=QUOTES.map(q=>`<li class="card"><blockquote>“${esc(q.quote)}”</blockquote><p>${esc(q.name)}${q.role?", "+esc(q.role):""}</p></li>`).join("")}
$("ways").innerHTML=reach?`<a class="way" href="${esc(SITE.email?reach+"?subject="+encodeURIComponent(T("A project")):reach)}"><strong>${T("Work with me on a project")}</strong><span>${T(SITE.email?"Email me with the problem in two lines.":"Message me on LinkedIn with the problem in two lines.")}</span></a><a class="way" href="${esc(SITE.cv||(SITE.email?reach+"?subject="+encodeURIComponent(T("A role")):reach))}"${SITE.cv||!SITE.email?' target="_blank" rel="noopener"':""}><strong>${T("Hire me for your team")}</strong><span>${T(SITE.cv?"Open my CV.":SITE.email?"Email me about the role.":"Message me on LinkedIn about the role.")}</span></a>`:"";
$("links").innerHTML=[SITE.email&&`<a href="mailto:${esc(SITE.email)}">${T("Email me")}</a>`,SITE.linkedin&&`<a href="${esc(SITE.linkedin)}" target="_blank" rel="noopener">LinkedIn<span class="skip">${T(" (opens in a new tab)")}</span></a>`].filter(Boolean).join("");
$("foot").textContent="© "+new Date().getFullYear()+" "+SITE.name;

const fmtN=v=>Number(v).toLocaleString(LANG==="fr"?"fr-FR":"en-US");
function slide(x){const R=x.rows||[];let b;
 if(x.kind==="split")b=`<div class="sp-bar">${R.map(r=>`<span style="flex:${+r.value||1}">${esc(r.text||r.value+"%")}</span>`).join("")}</div><ul class="sp-key">${R.map(r=>`<li><i></i>${esc(r.label)}</li>`).join("")}</ul>`;
 else if(x.kind==="stats")b=`<ul class="sl-stats">${R.map(r=>`<li><b>${esc(r.text)}</b><span>${esc(r.label)}</span></li>`).join("")}</ul>`;
 else if(x.kind==="groups")b=`<ul class="sl-groups">${R.map(r=>`<li><b>${esc(r.label)}</b><span>${esc(r.text)}</span></li>`).join("")}</ul>`;
 else{const m=Math.max(...R.map(r=>+r.value||0))||1;b=`<ul class="sl-bars">${R.map(r=>`<li><span>${esc(r.label)}</span><span class="tr"><span style="width:${Math.max(2,(+r.value||0)/m*100)}%"></span></span><b>${esc(r.text||fmtN(r.value))}</b></li>`).join("")}</ul>`}
 return `<figure class="slide card"><figcaption><h3>${esc(x.title)}</h3></figcaption>${b}${x.note?`<p class="sl-note">${esc(x.note)}</p>`:""}</figure>`}
const slides=w=>(w.slides||[]).length?`<section class="slides" aria-labelledby="slh"><h2 id="slh">${T("From the work")}</h2><p class="sl-intro">${T("Redrawn from the project decks.")}</p><div class="sl-grid">${w.slides.map(slide).join("")}</div></section>`:"";
function related(w){
  const r=links(w);
  return r.length?`<section class="related" aria-labelledby="relh"><h2 id="relh">${T("How this connects")}</h2><div class="net card" id="dnet"></div><ul class="net-list" id="dlist"></ul></section>`:"";
}
if($("navArticles"))$("navArticles").hidden=!ARTICLES.length;
document.querySelectorAll("nav a[data-p]").forEach(a=>{if(a.dataset.p===PAGE||(PAGE==="case"&&a.dataset.p==="work")||(PAGE==="article"&&a.dataset.p==="articles"))a.setAttribute("aria-current","page")});
if(PAGE==="case"){
  const i=WORK.findIndex(w=>w.id===CID),w=WORK[i];
  $("home").hidden=true;$("detail").hidden=false;
  if(w){const n=WORK[(i+1)%WORK.length];
    $("detail").innerHTML=`<a class="back" href="${P}/work/">${T("← All work")}</a><span class="kind">${esc(T(w.type))}</span><h1 tabindex="-1">${esc(w.title)}</h1><p class="sum">${esc(w.line)}</p>${w.stat?`<span class="big">${esc(w.stat)}</span>`:""}${player(w)}<dl class="facts card">${[["The problem",w.problem],["What I did",w.did],["The result",w.result],["Built with",w.built],["Where and when",w.when],["Countries",w.where],["Status",w.status]].filter(x=>x[1]).map(x=>`<div><dt>${T(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>${slides(w)}${carried(w)}${related(w)}<p class="next">${T("Next:")} <a href="${href(n)}">${esc(n.title)}</a></p>`;
    if($("dnet")){netDraw($("dnet"),w);$("dlist").innerHTML=netList(w)}
    document.title=w.seo_title||(w.title+" | "+SITE.name);
  }else PAGE="notfound";
}
if(PAGE==="articles"){$("home").hidden=true;$("detail").hidden=false;
  $("detail").innerHTML=`<h1 tabindex="-1">${T("Articles")}</h1><p class="sum">${T("Notes on strategy, processes and the tools I build, from real projects.")}</p>${ARTICLES.length?`<ul class="art-list">${ARTICLES.map(a=>`<li><a class="card" href="${P}/articles/${encodeURIComponent(a.id)}/"><span class="art-meta">${esc(fmtDate(a.date))}</span><h2>${esc(a.title)}</h2>${a.summary?`<p>${esc(a.summary)}</p>`:""}<span class="more">${T("Read the article →")}</span></a></li>`).join("")}</ul>`:`<p>${T("No articles yet.")}</p>`}`;
  document.title=T("Articles")+" | "+SITE.name}
if(PAGE==="article"){const a=ARTICLES.find(x=>x.id===CID);
  if(a){$("home").hidden=true;$("detail").hidden=false;const rel=(a.related||[]).map(id=>WORK.find(w=>w.id===id)).filter(Boolean);
    $("detail").innerHTML=`<a class="back" href="${P}/articles/">${T("← All articles")}</a><h1 tabindex="-1">${esc(a.title)}</h1>${a.summary?`<p class="sum">${esc(a.summary)}</p>`:""}<span class="art-meta">${esc(fmtDate(a.date))} · ${esc(SITE.name)}</span><div class="prose">${mdHTML(a.body)}</div>${rel.length?`<section class="art-rel" aria-labelledby="arh"><h2 id="arh">${T("Related work")}</h2><ul>${rel.map(w=>`<li><a href="${href(w)}">${esc(w.title)} →</a></li>`).join("")}</ul></section>`:""}`;
    document.title=a.seo_title||(a.title+" | "+SITE.name)}
  else PAGE="notfound"}
if(PAGE==="notfound"){$("home").hidden=true;$("detail").hidden=false;$("detail").innerHTML=LANG==="fr"?`<div class="nf"><h1>Page introuvable</h1><p>Cette page n'existe pas. <a href="/fr/work/">Voir toutes les réalisations</a> ou <a href="/fr/">revenir à l'accueil</a>.</p></div>`:`<div class="nf"><h1>Page not found</h1><p>This page doesn't exist. <a href="/work/">See all work</a> or <a href="/">go home</a>.</p></div>`;document.title=T("Page not found")+" | "+SITE.name}
if(location.hash.length>1){const t=document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>t.scrollIntoView())}
window.SITE_READY=true;document.dispatchEvent(new Event("site:ready"));
}
