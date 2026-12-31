(function(){const h=location.hash,m=h.match(/^#\/work\/(.+)$/);
if(m)location.replace("/work/"+m[1]+"/");else if(h==="#all")location.replace("/work/");else if(h==="#career")location.replace("/career/")})();
let PAGE=document.body.dataset.page||"home",CID=document.body.dataset.id||"";
if(PAGE==="auto"){const p=location.pathname,m=p.match(/^\/work\/([^/]+)\/?$/);
  if(m){PAGE="case";try{CID=decodeURIComponent(m[1])}catch(_){}}else if(/^\/work\/?$/.test(p))PAGE="work";else if(/^\/career\/?$/.test(p))PAGE="career";else PAGE="notfound";
  document.body.dataset.page=PAGE}

let THREADS=[],SITE,WORK,INDUSTRIES,MARKETS,CHAPTERS,LIFE,TOOLKIT,QUOTES,CAREER,EDUCATION;
Promise.all([...["site","work","career","industries","quotes"].map(f=>fetch("/content/"+f+".json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(f);return r.json()})),fetch("/content/threads.json",{cache:"no-cache"}).then(r=>r.ok?r.json():[]).catch(()=>[])])
.then(([site,work,career,industries,quotes,threads])=>{THREADS=Array.isArray(threads)?threads:[];
  SITE=site;WORK=work;INDUSTRIES=industries;MARKETS=site.markets||[];TOOLKIT=site.toolkit||[];QUOTES=quotes;
  CHAPTERS=career.chapters||[];LIFE=career.life||[];CAREER=career.jobs||[];EDUCATION=career.education||[];
  start();
})
.catch(()=>{document.getElementById("headline").textContent="Sorry, this page didn't load.";document.getElementById("intro").textContent="Please refresh to try again."});

const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>';
/* knowledge carried forward */
const _$=id=>document.getElementById(id);
const _esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const _href=w=>"/work/"+encodeURIComponent(w.id)+"/";
const _ini=n=>String(n||"").replace(/\(.*?\)/g,"").split(/[\s,]+/).filter(x=>/^[A-Za-z]/.test(x)&&!/^(of|and|the|&)$/i.test(x)).slice(0,2).map(x=>x[0].toUpperCase()).join("");
const shortPlace=p=>String(p||"").replace(/\s*\(.*?\)\s*/g," ").replace(/,.*$/,"").trim();
const placeOf=n=>[...CAREER,...EDUCATION].find(j=>j.place===n)||{};
const plogo=n=>{const j=placeOf(n);return j.logo?`<span class="tl img"><img src="${_esc(j.logo)}" alt=""></span>`:`<span class="tl">${_esc(_ini(shortPlace(n)))}</span>`};
function threadsDraw(){
  const order=[...CAREER,...EDUCATION].filter(j=>THREADS.some(t=>(t.learned||[]).some(l=>l.from===j.place))).sort((a,b)=>(a.year||parseInt(String(a.dates).match(/\d{4}/))||0)-(b.year||parseInt(String(b.dates).match(/\d{4}/))||0));
  _$("cfFrom").innerHTML=`<button type="button" aria-pressed="true" data-f="">All</button>`+order.map(j=>`<button type="button" aria-pressed="false" data-f="${_esc(j.place)}">${plogo(j.place)}${_esc(shortPlace(j.place))}</button>`).join("");
  const byId=Object.fromEntries(WORK.map(w=>[w.id,w]));
  _$("threads").innerHTML=THREADS.map((t,i)=>`<li class="thr card" data-from="${_esc((t.learned||[]).map(l=>l.from).join("|"))}">
    <div class="thf"><span class="thl">Learned at</span><ul>${(t.learned||[]).map(l=>`<li>${plogo(l.from)}<span><b>${_esc(shortPlace(l.from))}</b> <em>${_esc(l.when||"")}</em><small>${_esc(l.what||"")}</small></span></li>`).join("")}</ul></div>
    <div class="thm"><span class="thn">${String(i+1).padStart(2,"0")}</span><h3>${_esc(t.name)}</h3><p>${_esc(t.carried||"")}</p></div>
    <div class="tht"><span class="thl">Used in</span><ul>${(t.used||[]).filter(id=>byId[id]).map(id=>`<li><a href="${_href(byId[id])}">${_esc(byId[id].title)}<span class="ar" aria-hidden="true">→</span></a></li>`).join("")}</ul></div></li>`).join("");
  _$("cfFrom").onclick=e=>{const b=e.target.closest("button");if(!b)return;const f=b.dataset.f;
    _$("cfFrom").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    _$("threads").classList.toggle("filtered",!!f);
    _$("threads").querySelectorAll(".thr").forEach(li=>li.classList.toggle("match",!!f&&li.dataset.from.split("|").includes(f)));
    _$("cfNote").textContent=f?`${_$("threads").querySelectorAll(".thr.match").length} threads started at ${shortPlace(f)}.`:"";};
}
const carried=w=>{const ts=THREADS.filter(t=>(t.used||[]).includes(w.id));if(!ts.length)return"";
  return `<section class="carry"><h2>What I brought to this</h2><p class="sl-intro">Knowledge carried forward from earlier roles.</p><ul>${ts.map(t=>`<li class="card"><h3>${_esc(t.name)}</h3><p>${_esc(t.carried||"")}</p><span class="from">${(t.learned||[]).map(l=>`${plogo(l.from)}<span>${_esc(shortPlace(l.from))} · ${_esc(l.when||"")}</span>`).join("")}</span></li>`).join("")}</ul></section>`};
function start(){
const $=id=>document.getElementById(id);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const href=w=>"/work/"+encodeURIComponent(w.id)+"/";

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
    if(src)return `<div class="media"><iframe src="${src}" title="Video: ${t}" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    return `<div class="media"><video controls playsinline preload="metadata" src="${esc(v)}"${w.poster?` poster="${esc(w.poster)}"`:""} aria-label="Video: ${t}"></video></div><a class="dl" href="${esc(v)}" download>Download the video</a>`;
  }
  return w.cover?`<div class="media cover">${cover(w.cover)}</div>`:"";
}

const mins=v=>new Promise(r=>{const el=document.createElement("video");el.preload="metadata";el.muted=true;el.onloadedmetadata=()=>{const d=Math.round(el.duration);r(isFinite(d)?Math.floor(d/60)+":"+String(d%60).padStart(2,"0"):"")};el.onerror=()=>r("");el.src=v});
$("siteName").textContent=SITE.name;

$("headline").textContent=SITE.headline;$("intro").textContent=SITE.intro;
if(SITE.tagline){$("tagline").textContent=SITE.tagline;$("tagline").hidden=false}
const reach=SITE.email?"mailto:"+SITE.email:SITE.linkedin;
$("ctas").innerHTML=[reach&&`<a class="btn dark" href="#contact">Start a project</a>`,SITE.cv&&`<a class="btn light" href="${esc(SITE.cv)}" download>Download CV</a>`].filter(Boolean).join("");
const hero=document.querySelector(".hero");
if(SITE.photo)hero.insertAdjacentHTML("beforeend",`<div class="photo"><img src="${esc(SITE.photo)}" alt="Photo of ${esc(SITE.name)}">${SITE.available?`<span class="chip">${esc(SITE.available)}</span>`:""}</div>`);else hero.classList.add("no-photo");
const HL=SITE.highlights||[];
$("hl").innerHTML=HL.map((c,i)=>`<li class="card hlc${i===0?" now":""}"><span class="hk">${esc(c.chapter)}</span><strong class="hp">${esc(c.place)}</strong><ul>${(c.stats||[]).map(x=>`<li><span class="num">${esc(x.number)}</span><span>${esc(x.label)}</span></li>`).join("")}</ul></li>`).join("");
$("results").hidden=!HL.length;
$("allcount").textContent=`See all ${WORK.length} →`;
const svcs=SITE.services||[];
if(svcs.length){$("services").hidden=false;$("svcs").innerHTML=svcs.map((x,i)=>`<li><div class="card svc"><span class="n" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><h3>${esc(x.title)}</h3><p>${esc(x.line)}</p>${x.proof?`<span class="proof">${esc(x.proof)}</span>`:""}</div></li>`).join("")}
const feat=WORK.filter(w=>w.featured);
$("work").hidden=!feat.length;
$("featured").innerHTML=feat.map((w,i)=>{const wide=i===0&&feat.length%2===1,pic=wide&&w.poster;const mini=!wide&&w.poster;const play=w.video?`<span class="pl">${PLAY}</span>`:"";const txt=`<span class="kind">${esc(w.type)}${w.video?`<span class="vtag">${PLAY} Demo</span>`:""}</span>${w.stat?`<span class="num">${esc(w.stat)}</span>`:""}<h3>${esc(w.title)}</h3><p>${esc(w.poster?(w.line||w.result):(w.result||w.line))}</p><span class="more">${w.video?"Watch the demo and read the case →":"Read the case →"}</span>`;return `<li${wide?' class="wide"':""}><a class="card case${pic?" has-pic":""}${mini?" has-mini":""}" href="${href(w)}">${pic?`<span class="txt">${txt}</span><span class="pic"><img src="${esc(w.poster)}" alt="" loading="lazy">${play}</span>`:mini?`<span class="mini"><img src="${esc(w.poster)}" alt="" loading="lazy">${play}</span>${txt}`:txt}</a></li>`}).join("");
const vids=WORK.filter(w=>w.video&&w.poster&&/\.(mp4|webm|mov)$/i.test(w.video));
$("demos").hidden=!vids.length;
if(vids.length){
  $("theatre").innerHTML=`<div class="stage"><div class="scr" id="scr"><video id="tv" controls playsinline preload="none"></video><button type="button" class="big-play" id="bp" aria-label="Play the demo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5l14 8.5-14 8.5z" fill="#0F1B2D"/></svg></button></div><div class="info"><div><h3 id="tvt"></h3><p id="tvl"></p></div><div class="acts"><a id="tvc" href="#">Read the case</a><a class="ghost" id="tvd" href="#" download>Download</a></div></div></div><ul class="playlist" aria-label="Choose a demo"><li class="hd">${vids.length} demos</li>${vids.map((w,i)=>`<li><button type="button" class="pl-item" data-i="${i}" aria-current="false"><span class="th"><img src="${esc(w.poster)}" alt=""><em id="len${i}"></em></span><span><span class="nm">${esc(w.title)}</span><span class="ln">${esc(w.line)}</span></span></button></li>`).join("")}</ul>`;
  const tv=$("tv"),items=[...document.querySelectorAll(".pl-item")];
  const pick=(i,play)=>{const w=vids[i];items.forEach((b,k)=>b.setAttribute("aria-current",k===i));tv.poster=w.poster;tv.src=w.video;tv.setAttribute("aria-label","Demo: "+w.title);$("tvt").textContent=w.title;$("tvl").textContent=w.line;$("tvc").href=href(w);$("tvd").href=w.video;if(play)tv.play().catch(()=>{})};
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
  el.innerHTML=`<svg class="edges" aria-hidden="true"></svg><div class="cols"><span class="hd">Cases</span><span class="hd r">Tools</span><div class="col">${cs.map(node).join("")}</div><div class="col r">${ts.map(node).join("")}</div></div>`;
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
  return WORK.filter(w=>!isTool(w)).map(w=>{const l=links(w);return `<li class="card"><a class="t" style="${tc(w)}" href="${href(w)}"><i></i>${esc(w.title)}</a>${l.length?`<div class="to">${l.map(chip).join("")}</div>`:`<p class="none">Stands on its own.</p>`}</li>`}).join("");
}
if(WORK.some(w=>links(w).length)){
  if(THREADS.length){$("connect").hidden=false;threadsDraw()}
  if($("netkey"))$("netkey").innerHTML=[...new Set(WORK.map(w=>w.type))].map(t=>`<li style="${tc({type:t})}"><i></i>${esc(t)}</li>`).join("");
}

const types=["All",...new Set(WORK.map(w=>w.type))];

const ORGS=[...new Set(WORK.map(w=>w.org||"Other work"))];
const jobOf=o=>CAREER.find(j=>String(j.place||"").toLowerCase().startsWith(String(o).toLowerCase()));
const row=w=>`<li><a class="card wr" style="${tc(w)}" href="${href(w)}"><span class="th">${w.poster?`<img src="${esc(w.poster)}" alt="" loading="lazy">${w.video?`<span class="pl">${PLAY}</span>`:""}`:(w.stat?`<b class="st${String(w.stat).length>6?" sm":""}">${esc(w.stat)}</b>`:`<b aria-hidden="true">${esc(String(w.type||"·")[0])}</b>`)}</span><span class="wb"><span class="wk"><i></i>${esc(w.type)}${w.where?" · "+esc(w.where):""}</span><strong>${esc(w.title)}</strong><span class="wline">${esc(w.line)}</span></span>${w.stat&&w.poster?`<span class="ws">${esc(w.stat)}</span>`:""}</a></li>`;
function list(t){
  $("filters").innerHTML=types.map(x=>`<button type="button" aria-pressed="${x===t}">${esc(x)}</button>`).join("");
  $("rows").innerHTML=ORGS.map(o=>{const ws=WORK.filter(w=>(w.org||"Other work")===o&&(t==="All"||w.type===t));if(!ws.length)return "";const j=jobOf(o);
    return `<section class="wg" aria-label="${esc(o)}"><header class="wgh">${j&&j.logo?`<span class="wlg"><img src="${esc(j.logo)}" alt=""></span>`:""}<h2>${esc(j?j.place:o)}</h2>${j?`<span>${esc([j.role,j.dates].filter(Boolean).join(" · "))}</span>`:""}<span class="wgc">${ws.length} ${ws.length>1?"pieces":"piece"}</span></header><ul class="wl">${ws.map(row).join("")}</ul></section>`}).join("");
}
$("filters").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=[...$("filters").children].indexOf(b);list(types[i]);$("filters").children[i].focus()});
list("All");
const EXT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
const initials=n=>String(n||"").replace(/\(.*?\)/g,"").split(/[\s,]+/).filter(x=>/^[A-Za-z]/.test(x)&&!/^(of|and|the|&)$/i.test(x)).slice(0,2).map(x=>x[0]).join("").toUpperCase();
const KS={work:["Work",'<path d="M4 8h16v11H4zM9 8V5h6v3"/>'],study:["Study",'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'],life:["Life",'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>']};
const kic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${KS[k][1]}</svg>`;
$("ckey").innerHTML=Object.keys(KS).map(k=>`<li class="k-${k}"><span class="lg">${kic(k)}</span>${KS[k][0]}</li>`).join("");
const sub=(a,b)=>[a,b].filter(Boolean).join(" · ");
const ITEMS=[
  ...CAREER.map(j=>({k:"work",name:j.place,url:j.url,logo:j.logo,mono:true,sub:sub(j.role,j.dates),line:(j.points||[])[0],more:(j.points||[]).slice(1),year:+j.year||0})),
  ...EDUCATION.map(j=>({k:"study",name:j.place,url:j.url,logo:j.logo,mono:true,sub:sub(j.role,j.dates),year:+j.year||0})),
  ...LIFE.map(x=>({k:x.kind==="study"?"study":"life",name:x.name,url:x.url,sub:sub(x.year?String(x.year):"",x.kind==="study"?"Alongside work":""),line:x.line,year:+x.year||0}))];
const chs=[...CHAPTERS].sort((a,b)=>(+b.from||0)-(+a.from||0));
const ci=it=>{const lg=it.logo?`<span class="lg img"><img src="${esc(it.logo)}" alt="" loading="lazy"></span>`:`<span class="lg">${it.mono?esc(initials(it.name)):kic(it.k)}</span>`;
  const nm=it.url?`<a class="nm" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.name)}${EXT}<span class="skip">(opens in a new tab)</span></a>`:`<strong class="nm">${esc(it.name)}</strong>`;
  return `<div class="ci">${lg}<div class="cb">${nm}${it.sub?`<span class="cs">${esc(it.sub)}</span>`:""}${it.line?`<p>${esc(it.line)}</p>`:""}${(it.more||[]).length?`<details><summary>${it.more.length} more result${it.more.length>1?"s":""}</summary><ul>${it.more.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`:""}</div></div>`};
$("chapters").innerHTML=chs.map((c,i)=>{
  const mine=ITEMS.filter(it=>{const own=chs.find(x=>it.year>=(+x.from||0));return (own||chs[chs.length-1])===c}).sort((a,b)=>b.year-a.year);
  const rows=[];mine.forEach(it=>{const s=it.k==="work"?0:1,last=rows[rows.length-1];if(last&&last.solo&&!last[s]){last[s]=it;last.solo=false}else{const r=[null,null];r[s]=it;r.solo=true;rows.push(r)}});
  const side=(it,cls)=>`<div class="${cls}${it?" k-"+it.k:" empty"}">${it?ci(it):""}</div>`;
  const dot=r=>{const a=r[0]?r[0].k:r[1].k,b=r[1]?r[1].k:a;return `<span class="cdot" style="background:linear-gradient(90deg,var(--k-${a}) 50%,var(--k-${b}) 50%)"></span>`};
  return `<section class="chap${i===0?" now":""}" aria-label="Chapter ${chs.length-i}: ${esc(c.title)}"><header><span class="cn" aria-hidden="true">${chs.length-i}</span><div><span class="cy">Chapter ${chs.length-i}${c.years?" · "+esc(c.years):""}</span><h3>${esc(c.title)}</h3></div>${c.line?`<p>${esc(c.line)}</p>`:""}</header><div class="cbody"><div class="cols-h" aria-hidden="true"><span>Work</span><span></span><span>Study and life</span></div>${rows.map(r=>`<div class="crow">${side(r[0],"cl")}${dot(r)}${side(r[1],"cr")}</div>`).join("")}</div></section>`}).join("");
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
$("tiles").innerHTML=INDUSTRIES.map(x=>`<li class="card"><span class="ic">${icon(x.name)}</span><span><strong>${esc(x.name)}</strong>${x.where?`<span>${esc(x.where)}</span>`:""}</span></li>`).join("");
const LATAM=["Mexico","Guatemala","Belize","Honduras","El Salvador","Nicaragua","Costa Rica","Panama","Colombia","Venezuela","Ecuador","Peru","Bolivia","Brazil","Paraguay","Uruguay","Argentina","Chile","Cuba","Dominican Rep.","Haiti","Guyana","Suriname","Puerto Rico","Jamaica"];
const MK={"india":[78.9,21,"Asia"],"uae":[54.3,24,"Middle East"],"united arab emirates":[54.3,24,"Middle East"],"saudi arabia":[45,24,"Middle East"],"qatar":[51.2,25.3,"Middle East"],"oman":[57,21,"Middle East"],"france":[2.3,46.6,"Europe"],"germany":[10.4,51.1,"Europe"],"italy":[12.6,42.8,"Europe"],"spain":[-3.7,40.2,"Europe"],"switzerland":[8.2,46.8,"Europe"],"belgium":[4.5,50.6,"Europe"],"netherlands":[5.3,52.2,"Europe"],"united kingdom":[-2,53,"Europe"],"uk":[-2,53,"Europe"],"portugal":[-8,39.5,"Europe"],"austria":[14.5,47.5,"Europe"],"poland":[19,52,"Europe"],"sweden":[16,62,"Europe"],"united states":[-98,39,"Americas"],"usa":[-98,39,"Americas"],"canada":[-106,56,"Americas"],"latin america":[-60,-12,"Americas"],"brazil":[-52,-10,"Americas"],"mexico":[-102,23.6,"Americas"],"singapore":[103.8,1.35,"Asia"],"china":[104,35,"Asia"],"japan":[138,36,"Asia"],"australia":[134,-25,"Oceania"],"africa":[20,5,"Africa"]};
const AL={"uae":["United Arab Emirates"],"united states":["United States of America"],"usa":["United States of America"],"uk":["United Kingdom"],"latin america":LATAM};
const mk=MARKETS.map(m=>{const k=String(m).trim().toLowerCase(),v=MK[k];return {name:m,k,ll:v&&[v[0],v[1]],rg:v?v[2]:"Other"}});
const RG=["Europe","Middle East","Asia","Americas","Africa","Oceania","Other"].map(r=>[r,mk.filter(x=>x.rg===r)]).filter(x=>x[1].length);
$("mkcount").textContent=mk.length+" market"+(mk.length===1?"":"s");$("rgcount").textContent=RG.length>1?"in "+RG.length+" regions":"";
$("markets").innerHTML=RG.map(([r,a])=>`<li><b>${esc(r)}</b><span>${a.map(x=>esc(x.name)).join(" · ")}</span></li>`).join("");
fetch("/assets/world.json").then(r=>r.json()).then(W=>{
  const lower=new Map(Object.keys(W.c).map(n=>[n.toLowerCase(),n])),on=new Set();
  mk.forEach(x=>(AL[x.k]||[x.name]).forEach(n=>{const c=lower.get(String(n).toLowerCase());if(c)on.add(c)}));
  const P=n=>`M${n%W.w} ${Math.floor(n/W.w)}h0`;let base="",hot="";
  for(const [n,a] of Object.entries(W.c)){const d=a.map(P).join("");if(on.has(n))hot+=d;else base+=d}
  mk.forEach(x=>{if(!x.ll){const c=lower.get(x.k);if(c){const a=W.c[c];x.ll=[a.reduce((s,n)=>s+n%W.w,0)/a.length*1.8-170,76-a.reduce((s,n)=>s+Math.floor(n/W.w),0)/a.length*1.8]}}});
  const pins=mk.filter(x=>x.ll).map((x,i)=>{const cx=((x.ll[0]+170)/1.8).toFixed(1),cy=((76-x.ll[1])/1.8).toFixed(1);return `<g class="pin"><title>${esc(x.name)}</title><circle class="ring" cx="${cx}" cy="${cy}" r=".9" style="animation-delay:${(i*.27).toFixed(2)}s"/><circle class="dot" cx="${cx}" cy="${cy}" r=".9"/></g>`}).join("");
  $("world").innerHTML=`<path class="base" d="${base}" stroke-width=".62" stroke-linecap="round"/><path class="mk" d="${hot}" stroke-width=".7" stroke-linecap="round" opacity=".55"/>${pins}`;
}).catch(()=>{$("world").remove()});

$("avail").textContent=SITE.available||"";
$("toolkit").innerHTML=TOOLKIT.map(x=>`<li>${esc(x)}</li>`).join("");
if(QUOTES.length){$("quotes").hidden=false;$("quoteList").innerHTML=QUOTES.map(q=>`<li class="card"><blockquote>“${esc(q.quote)}”</blockquote><p>${esc(q.name)}${q.role?", "+esc(q.role):""}</p></li>`).join("")}
$("ways").innerHTML=reach?`<a class="way" href="${esc(SITE.email?reach+"?subject="+encodeURIComponent("A project"):reach)}"><strong>Work with me on a project</strong><span>${SITE.email?"Email me":"Message me on LinkedIn"} with the problem in two lines.</span></a><a class="way" href="${esc(SITE.cv||(SITE.email?reach+"?subject="+encodeURIComponent("A role"):reach))}"><strong>Hire me for your team</strong><span>${SITE.cv?"Download my CV.":SITE.email?"Email me about the role.":"Message me on LinkedIn about the role."}</span></a>`:"";
$("links").innerHTML=[SITE.email&&`<a href="mailto:${esc(SITE.email)}">Email me</a>`,SITE.linkedin&&`<a href="${esc(SITE.linkedin)}">LinkedIn</a>`].filter(Boolean).join("");
$("foot").textContent="© "+new Date().getFullYear()+" "+SITE.name;

const fmtN=v=>Number(v).toLocaleString("en-US");
function slide(x){const R=x.rows||[];let b;
 if(x.kind==="split")b=`<div class="sp-bar">${R.map(r=>`<span style="flex:${+r.value||1}">${esc(r.text||r.value+"%")}</span>`).join("")}</div><ul class="sp-key">${R.map(r=>`<li><i></i>${esc(r.label)}</li>`).join("")}</ul>`;
 else if(x.kind==="stats")b=`<ul class="sl-stats">${R.map(r=>`<li><b>${esc(r.text)}</b><span>${esc(r.label)}</span></li>`).join("")}</ul>`;
 else if(x.kind==="groups")b=`<ul class="sl-groups">${R.map(r=>`<li><b>${esc(r.label)}</b><span>${esc(r.text)}</span></li>`).join("")}</ul>`;
 else{const m=Math.max(...R.map(r=>+r.value||0))||1;b=`<ul class="sl-bars">${R.map(r=>`<li><span>${esc(r.label)}</span><span class="tr"><span style="width:${Math.max(2,(+r.value||0)/m*100)}%"></span></span><b>${esc(r.text||fmtN(r.value))}</b></li>`).join("")}</ul>`}
 return `<figure class="slide card"><figcaption><h3>${esc(x.title)}</h3></figcaption>${b}${x.note?`<p class="sl-note">${esc(x.note)}</p>`:""}</figure>`}
const slides=w=>(w.slides||[]).length?`<section class="slides" aria-labelledby="slh"><h2 id="slh">From the work</h2><p class="sl-intro">Redrawn from the project decks.</p><div class="sl-grid">${w.slides.map(slide).join("")}</div></section>`:"";
function related(w){
  const r=links(w);
  return r.length?`<section class="related" aria-labelledby="relh"><h2 id="relh">How this connects</h2><div class="net card" id="dnet"></div><ul class="net-list" id="dlist"></ul></section>`:"";
}
document.querySelectorAll("nav a[data-p]").forEach(a=>{if(a.dataset.p===PAGE||(PAGE==="case"&&a.dataset.p==="work"))a.setAttribute("aria-current","page")});
if(PAGE==="case"){
  const i=WORK.findIndex(w=>w.id===CID),w=WORK[i];
  $("home").hidden=true;$("detail").hidden=false;
  if(w){const n=WORK[(i+1)%WORK.length];
    $("detail").innerHTML=`<a class="back" href="/work/">← All work</a><span class="kind">${esc(w.type)}</span><h1 tabindex="-1">${esc(w.title)}</h1><p class="sum">${esc(w.line)}</p>${w.stat?`<span class="big">${esc(w.stat)}</span>`:""}${player(w)}<dl class="facts card">${[["The problem",w.problem],["What I did",w.did],["The result",w.result],["Built with",w.built],["Where and when",w.when],["Countries",w.where],["Status",w.status]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>${slides(w)}${carried(w)}${related(w)}<p class="next">Next: <a href="${href(n)}">${esc(n.title)}</a></p>`;
    if($("dnet")){netDraw($("dnet"),w);$("dlist").innerHTML=netList(w)}
    document.title=w.title+" | "+SITE.name;
  }else PAGE="notfound";
}
if(PAGE==="notfound"){$("home").hidden=true;$("detail").hidden=false;$("detail").innerHTML=`<div class="nf"><h1>Page not found</h1><p>This page doesn't exist. <a href="/work/">See all work</a> or <a href="/">go home</a>.</p></div>`;document.title="Page not found | "+SITE.name}
if(location.hash.length>1){const t=document.getElementById(location.hash.slice(1));if(t)requestAnimationFrame(()=>t.scrollIntoView())}
window.SITE_READY=true;document.dispatchEvent(new Event("site:ready"));
}
