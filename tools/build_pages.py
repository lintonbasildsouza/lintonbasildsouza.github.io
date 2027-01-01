"""Writes one HTML file per page from index.html and content/*.json.

Run from the repository root:  python3 tools/build_pages.py
A GitHub Action runs it after every change to content/ or index.html,
so new work items made in Pages CMS get their own page.
"""
import datetime, html, json, os, re, shutil

BASE = "https://lintonbasildsouza.github.io"
site = json.load(open("content/site.json", encoding="utf-8"))
work = json.load(open("content/work.json", encoding="utf-8"))
career = json.load(open("content/career.json", encoding="utf-8"))
try:
    articles = [a for a in json.load(open("content/articles.json", encoding="utf-8")) if a.get("id") and a.get("title")]
except (OSError, ValueError):
    articles = []
articles.sort(key=lambda a: str(a.get("date", "")), reverse=True)
name = site.get("name", "")
E = lambda v: html.escape(str(v or ""), quote=True)


def fill(src, tag_id, text):
    """Put plain text inside the element with this id, so search engines see it before the script runs."""
    return re.sub(r'(<(\w+)[^>]*\bid="%s"[^>]*>).*?(</\2>)' % tag_id, lambda m: m.group(1) + E(text) + m.group(3), src, count=1, flags=re.S)


def person():
    """Structured data that tells search engines who the site is about."""
    jobs = career.get("jobs", [])
    now = jobs[0] if jobs else {}
    d = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": name,
        "alternateName": [n for n in dict.fromkeys([name.replace(" D Souza", " D'Souza"), name.replace(" D Souza", " Dsouza"), name.replace(" Basil", "")]) if n != name],
        "url": BASE + "/",
        "jobTitle": (now.get("role") or "").split(" · ")[0],
        "description": site.get("headline", ""),
        "knowsAbout": ["Corporate strategy", "Commercial excellence", "Business planning", "Digital transformation", "Process mapping", "Account planning"],
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": e["place"].split(",")[0]} for e in career.get("education", []) if "School" in e.get("place", "") or "Institute" in e.get("place", "")],
        "sameAs": [u for u in [site.get("linkedin")] if u],
    }
    if now.get("place"):
        d["worksFor"] = {"@type": "Organization", "name": now["place"]}
    if site.get("photo"):
        d["image"] = BASE + site["photo"].replace(" ", "%20")
    return json.dumps(d, ensure_ascii=False).replace("</", "<\\/")


tpl = open("index.html", encoding="utf-8").read()
before = tpl
tpl = fill(tpl, "siteName", name)
tpl = fill(tpl, "headline", site.get("headline", ""))
tpl = fill(tpl, "intro", site.get("intro", ""))
ld = '<script type="application/ld+json" id="ld-person">' + person() + "</script>"
if 'id="ld-person"' in tpl:
    tpl = re.sub(r'<script type="application/ld\+json" id="ld-person">.*?</script>', lambda m: ld, tpl, count=1, flags=re.S)
else:
    tpl = tpl.replace("</head>", ld + "\n</head>", 1)
if '<link rel="canonical"' not in tpl:
    tpl = tpl.replace("</head>", f'<link rel="canonical" href="{BASE}/">\n<meta property="og:url" content="{BASE}/">\n</head>', 1)
nav_off = '<a href="/articles/" data-p="articles" id="navArticles" hidden>'
nav_on = '<a href="/articles/" data-p="articles" id="navArticles">'
tpl = tpl.replace(nav_off, nav_on) if articles else tpl.replace(nav_on, nav_off)
if tpl != before:
    open("index.html", "w", encoding="utf-8").write(tpl)


def page(path, kind, title, desc, image="", cid="", body=""):
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    out = re.sub(r"<title>.*?</title>", f"<title>{t}</title>", tpl, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', out, count=1)
    out = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', out, count=1)
    out = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', out, count=1)
    out = re.sub(r'<link rel="canonical"[^>]*>\n?', "", out)
    out = re.sub(r'<meta property="og:url"[^>]*>\n?', "", out)
    extra = f'<meta property="og:url" content="{BASE}/{path}">\n<link rel="canonical" href="{BASE}/{path}">\n'
    if image:
        out = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{BASE}{html.escape(image, quote=True)}">', out, count=1)
        out = re.sub(r'<meta property="og:image:(width|height|alt)"[^>]*>\n?', "", out)
    out = out.replace("</head>", extra + "</head>", 1)
    if body:
        out = re.sub(r'<article class="wrap detail" id="detail" hidden>.*?</article>', lambda m: '<article class="wrap detail" id="detail">' + body + "</article>", out, count=1, flags=re.S)
    attrs = f' data-page="{kind}"' + (f' data-id="{html.escape(cid, quote=True)}"' if cid else "")
    out = re.sub(r"<body[^>]*>", f"<body{attrs}>", out, count=1)
    file = path + "index.html" if path.endswith("/") or path == "" else path
    if os.path.dirname(file):
        os.makedirs(os.path.dirname(file), exist_ok=True)
    open(file, "w", encoding="utf-8").write(out)


# Remove case pages for work that no longer exists.
if os.path.isdir("work"):
    keep = {w["id"] for w in work}
    for d in os.listdir("work"):
        if os.path.isdir(os.path.join("work", d)) and d not in keep:
            shutil.rmtree(os.path.join("work", d))

page("work/", "work", f"Work | {name}", f"Everything {name} has built and worked on: strategy, consulting, operations and tools.")
page("career/", "career", f"Career | {name}", f"{name}'s career in three chapters: work, study and life.")
def case_body(w):
    """The case as plain HTML, so search engines read it. The script redraws it on load."""
    rows = [("The problem", w.get("problem")), ("What I did", w.get("did")), ("The result", w.get("result")), ("Built with", w.get("built")), ("Countries", w.get("where"))]
    out = f'<a class="back" href="/work/">← All work</a><span class="kind">{E(w.get("type"))}</span><h1>{E(w.get("title"))}</h1><p class="sum">{E(w.get("line"))}</p>'
    out += "".join(f"<h2>{E(k)}</h2><p>{E(v)}</p>" for k, v in rows if v)
    return out


for w in work:
    page(f"work/{w['id']}/", "case", w.get("seo_title") or f"{w['title']} | {name}", w.get("seo_desc") or w.get("line", ""), w.get("poster", ""), w["id"], case_body(w))
page("404.html", "auto", name, site.get("headline", ""))
def md(src):
    """The same small Markdown the site's script understands: ## headings, - and 1. lists, **bold**, [links](url)."""
    def inl(t):
        t = E(t)
        t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
        return re.sub(r"\[([^\]]+)\]\((https?://[^\s)]+|/[^\s)]*)\)", r'<a href="\2">\1</a>', t)
    out = []
    for blk in [b.strip() for b in re.split(r"\n{2,}", str(src or "").replace("\r", ""))]:
        if not blk:
            continue
        lines = blk.split("\n")
        if blk.startswith("### "):
            out.append(f"<h3>{inl(blk[4:])}</h3>")
        elif blk.startswith("## "):
            out.append(f"<h2>{inl(blk[3:])}</h2>")
        elif all(re.match(r"[-*]\s", l) for l in lines):
            out.append("<ul>" + "".join("<li>" + inl(re.sub(r"^[-*]\s+", "", l)) + "</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+[.)]\s", l) for l in lines):
            out.append("<ol>" + "".join("<li>" + inl(re.sub(r"^\d+[.)]\s+", "", l)) + "</li>" for l in lines) + "</ol>")
        else:
            out.append("<p>" + "<br>".join(inl(l) for l in lines) + "</p>")
    return "".join(out)


# Articles: a list page and one page per article, only once there is at least one.
if os.path.isdir("articles"):
    keep = {a["id"] for a in articles}
    for d in os.listdir("articles"):
        if os.path.isdir(os.path.join("articles", d)) and d not in keep:
            shutil.rmtree(os.path.join("articles", d))
    if not articles:
        shutil.rmtree("articles")
if articles:
    lst = '<h1>Articles</h1><p class="sum">Notes on strategy, processes and the tools I build, from real projects.</p><ul class="art-list">' + "".join(
        f'<li><a class="card" href="/articles/{E(a["id"])}/"><h2>{E(a["title"])}</h2><p>{E(a.get("summary"))}</p></a></li>' for a in articles) + "</ul>"
    page("articles/", "articles", f"Articles | {name}", "Notes on strategy, processes and the tools I build, from real projects.", body=lst)
    for a in articles:
        body = f'<a class="back" href="/articles/">← All articles</a><h1>{E(a["title"])}</h1><p class="sum">{E(a.get("summary"))}</p><div class="prose">{md(a.get("body"))}</div>'
        page(f"articles/{a['id']}/", "article", a.get("seo_title") or f"{a['title']} | {name}", a.get("summary", ""), cid=a["id"], body=body)

# Sitemap and robots.txt, so search engines find every page.
today = datetime.date.today().isoformat()
urls = ["", "work/", "career/"] + [f"work/{w['id']}/" for w in work] + (["articles/"] + [f"articles/{a['id']}/" for a in articles] if articles else [])
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{BASE}/{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n")
open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
print(f"Wrote {len(work) + 3 + (len(articles) + 1 if articles else 0)} pages")
