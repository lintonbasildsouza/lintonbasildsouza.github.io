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


def merge(en, fr):
    """Lay the French text over the English, the same way the site's script does. Anything missing stays in English."""
    if fr is None or fr == "":
        return en
    if isinstance(en, list):
        if not isinstance(fr, list):
            return en
        if any(isinstance(x, dict) for x in en):
            by_id = any(isinstance(x, dict) and x.get("id") for x in en)
            return [merge(x, next((y for y in fr if isinstance(y, dict) and y.get("id") == x.get("id")), None) if by_id else (fr[i] if i < len(fr) else None)) for i, x in enumerate(en)]
        return fr or en
    if isinstance(en, dict):
        if not isinstance(fr, dict):
            return en
        out = dict(en)
        for k, v in fr.items():
            out[k] = merge(en[k], v) if k in en else v
        return out
    return fr if en is None or type(fr) == type(en) else en


def load_fr(f, en):
    try:
        return merge(en, json.load(open(f"content/fr/{f}.json", encoding="utf-8")))
    except (OSError, ValueError):
        return en


site_fr = load_fr("site", site)
work_fr = load_fr("work", work)
articles_fr = load_fr("articles", articles)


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


def alternates(path):
    """Tell search engines that each page exists in English and in French."""
    return (f'<link rel="alternate" hreflang="en" href="{BASE}/{path}">\n<link rel="alternate" hreflang="fr" href="{BASE}/fr/{path}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{BASE}/{path}">\n')


tpl = open("index.html", encoding="utf-8").read()
before = tpl
# Give the style and script files a version tag that changes with their content,
# so browsers fetch the new files after every update instead of keeping old copies.
import hashlib
for asset in ("site.css", "site.js", "motion.js"):
    v = hashlib.sha1(open(f"assets/{asset}", "rb").read()).hexdigest()[:8]
    tpl = re.sub(r'(/assets/%s)(\?v=[0-9a-f]+)?"' % re.escape(asset), lambda m: f'{m.group(1)}?v={v}"', tpl)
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
tpl = re.sub(r'<link rel="alternate" hreflang[^>]*>\n?', "", tpl)
tpl = re.sub(r'<meta property="og:locale[^>]*>\n?', "", tpl)
tpl = tpl.replace("</head>", alternates("") + '<meta property="og:locale" content="en_GB">\n<meta property="og:locale:alternate" content="fr_FR">\n</head>', 1)
nav_off = '<a href="/articles/" data-p="articles" id="navArticles" hidden>'
nav_on = '<a href="/articles/" data-p="articles" id="navArticles">'
tpl = tpl.replace(nav_off, nav_on) if articles else tpl.replace(nav_on, nav_off)
if tpl != before:
    open("index.html", "w", encoding="utf-8").write(tpl)

# The French template: the same page, with the fixed words in French and links into /fr/.
FR_TEXT = [
    ('<html lang="en">', '<html lang="fr">'),
    ('<meta property="og:locale" content="en_GB">\n<meta property="og:locale:alternate" content="fr_FR">', '<meta property="og:locale" content="fr_FR">\n<meta property="og:locale:alternate" content="en_GB">'),
    ('<meta property="og:image:alt" content="Linton Basil D Souza: strategy, process and tools, with screenshots of two tools from the portfolio">', '<meta property="og:image:alt" content="Linton Basil D Souza\u00a0: stratégie, processus et outils, avec des captures d\'écran de deux outils du portfolio">'),
    ('>Skip to content<', '>Aller au contenu<'),
    ('<small>Strategy · Process · Tools</small>', '<small>Stratégie · Processus · Outils</small>'),
    ('class="hide-s">Demos<', 'class="hide-s">Démos<'),
    ('data-p="work">Work<', 'data-p="work">Réalisations<'),
    ('data-p="career">Career<', 'data-p="career">Parcours<'),
    ('aria-label="Language"><a lang="en" hreflang="en" href="/" aria-current="true">EN</a><a lang="fr" hreflang="fr" href="/fr/">FR</a>', 'aria-label="Langue"><a lang="en" hreflang="en" href="/">EN</a><a lang="fr" hreflang="fr" href="/fr/" aria-current="true">FR</a>'),
    ('href="#contact">Contact me<', 'href="#contact">Me contacter<'),
    ('aria-label="Main"', 'aria-label="Menu principal"'),
    ('>Highlights<', '>Points forts<'),
    ('>Results from every chapter of my career.<', '>Des résultats à chaque étape de mon parcours.<'),
    ('>See the career →<', '>Voir le parcours →<'),
    ('>How I can help<', '>Comment je peux vous aider<'),
    ('>Three kinds of work. Each has a proof point.<', '>Trois types de missions, chacune avec une preuve.<'),
    ('>Selected work<', '>Réalisations choisies<'),
    ('>See all work →<', '>Voir toutes les réalisations →<'),
    ('>How the work connects<', '>Comment mes réalisations se relient<'),
    ('>What I learned in each role, and where I use it now.<', ">Ce que j'ai appris à chaque poste, et où je m'en sers aujourd'hui.<"),
    ('aria-label="Places, the skills I learned there, and the projects that use them"', "aria-label=\"Les lieux, les compétences que j'y ai acquises et les projets qui s'en servent\""),
    ('>Point at any place, skill or project to see everything it connects to. Click a place or skill to keep it selected.<', '>Survolez un lieu, une compétence ou un projet pour voir tout ce qui y est lié. Cliquez sur un lieu ou une compétence pour garder la sélection.<'),
    ('aria-label="Pick a skill"', 'aria-label="Choisir une compétence"'),
    ('>See the tools working<', '>Les outils en action<'),
    ('>Short demos of each tool, on made-up data. Pick one from the list.<', '>De courtes démos de chaque outil, sur des données fictives. Choisissez-en une dans la liste.<'),
    ('<h1>Work</h1>', '<h1>Réalisations</h1>'),
    (">Everything I've built and worked on, grouped by where I did it. Pick any piece to read the case.<", '>Tout ce que j\'ai construit et réalisé, regroupé par employeur. Choisissez une réalisation pour lire le cas.<'),
    ('aria-label="All work"', 'aria-label="Toutes les réalisations"'),
    ('aria-label="Filter work by type"', 'aria-label="Filtrer par type"'),
    ('>Industries and markets<', '>Secteurs et marchés<'),
    ('>Where the work has been.<', ">Là où j'ai travaillé.<"),
    ('id="mkcount">Markets<', 'id="mkcount">Marchés<'),
    ('aria-label="World map with the markets marked"', 'aria-label="Carte du monde avec les marchés indiqués"'),
    ('<h1>Career</h1>', '<h1>Parcours</h1>'),
    ('>Three chapters. In each: the work, the study, and life around it.<', '>Trois chapitres. Dans chacun\u00a0: le travail, les études et la vie autour.<'),
    ('aria-label="Career chapters"', 'aria-label="Chapitres du parcours"'),
    ('aria-label="Key"', 'aria-label="Légende"'),
    ('>Toolkit<', '>Boîte à outils<'),
    ('>Kind words<', '>Ils en parlent<'),
    (">Tell me what's slowing your team down.<", '>Dites-moi ce qui freine votre équipe.<'),
    ('>This site needs JavaScript turned on to show the work.<', '>Ce site a besoin de JavaScript pour afficher les réalisations.<'),
]
tpl_fr = tpl
for a, b in FR_TEXT:
    assert tpl_fr.count(a) == 1, a
    tpl_fr = tpl_fr.replace(a, b)
tpl_fr = re.sub(r'href="/(#demos|work/|career/|articles/)?"', lambda m: f'href="/fr/{m.group(1) or ""}"', tpl_fr)
tpl_fr = tpl_fr.replace('<a lang="en" hreflang="en" href="/fr/">EN</a>', '<a lang="en" hreflang="en" href="/">EN</a>')
tpl_fr = fill(tpl_fr, "headline", site_fr.get("headline", ""))
tpl_fr = fill(tpl_fr, "intro", site_fr.get("intro", ""))
tpl_fr = tpl_fr.replace(json.dumps(site.get("headline", ""), ensure_ascii=False)[1:-1], json.dumps(site_fr.get("headline", ""), ensure_ascii=False)[1:-1], 1)


def page(path, kind, title, desc, image="", cid="", body="", lang="en"):
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    out = re.sub(r"<title>.*?</title>", f"<title>{t}</title>", tpl_fr if lang == "fr" else tpl, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', out, count=1)
    out = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', out, count=1)
    out = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', out, count=1)
    out = re.sub(r'<link rel="canonical"[^>]*>\n?', "", out)
    out = re.sub(r'<meta property="og:url"[^>]*>\n?', "", out)
    out = re.sub(r'<link rel="alternate" hreflang[^>]*>\n?', "", out)
    # The language switch points at the same page in the other language.
    out = re.sub(r'(<a lang="en" hreflang="en" href=")[^"]*"', lambda m: m.group(1) + "/" + path + '"', out, count=1)
    out = re.sub(r'(<a lang="fr" hreflang="fr" href=")[^"]*"', lambda m: m.group(1) + "/fr/" + path + '"', out, count=1)
    full = ("fr/" if lang == "fr" else "") + path
    extra = f'<meta property="og:url" content="{BASE}/{full}">\n<link rel="canonical" href="{BASE}/{full}">\n' + (alternates(path) if kind != "auto" else "")
    if image:
        out = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{BASE}{html.escape(image, quote=True)}">', out, count=1)
        out = re.sub(r'<meta property="og:image:(width|height|alt)"[^>]*>\n?', "", out)
    out = out.replace("</head>", extra + "</head>", 1)
    if body:
        out = re.sub(r'<article class="wrap detail" id="detail" hidden>.*?</article>', lambda m: '<article class="wrap detail" id="detail">' + body + "</article>", out, count=1, flags=re.S)
    attrs = f' data-page="{kind}"' + (f' data-id="{html.escape(cid, quote=True)}"' if cid else "")
    out = re.sub(r"<body[^>]*>", f"<body{attrs}>", out, count=1)
    file = full + "index.html" if full.endswith("/") or full == "" else full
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
def case_body(w, lang="en"):
    """The case as plain HTML, so search engines read it. The script redraws it on load."""
    fr = lang == "fr"
    rows = [("The problem", w.get("problem")), ("What I did", w.get("did")), ("The result", w.get("result")), ("Built with", w.get("built")), ("Countries", w.get("where"))]
    back = '<a class="back" href="/fr/work/">← Toutes les réalisations</a>' if fr else '<a class="back" href="/work/">← All work</a>'
    out = f'{back}<span class="kind">{E(FR_TYPE.get(w.get("type"), w.get("type")) if fr else w.get("type"))}</span><h1>{E(w.get("title"))}</h1><p class="sum">{E(w.get("line"))}</p>'
    out += "".join(f"<h2>{E(FR_CASE[k] if fr else k)}</h2><p>{E(v)}</p>" for k, v in rows if v)
    return out


for w in work:
    page(f"work/{w['id']}/", "case", w.get("seo_title") or f"{w['title']} | {name}", w.get("seo_desc") or w.get("line", ""), w.get("poster", ""), w["id"], case_body(w))
page("404.html", "auto", name, site.get("headline", ""))

# French pages, at /fr/...
FR_CASE = {"The problem": "Le problème", "What I did": "Ce que j'ai fait", "The result": "Le résultat", "Built with": "Outils utilisés", "Countries": "Pays"}
FR_TYPE = {"Research": "Étude", "Strategy": "Stratégie", "Consulting": "Conseil", "Tools": "Outils", "Operations": "Opérations"}
if os.path.isdir("fr/work"):
    keep = {w["id"] for w in work}
    for d in os.listdir("fr/work"):
        if os.path.isdir(os.path.join("fr/work", d)) and d not in keep:
            shutil.rmtree(os.path.join("fr/work", d))
page("", "home", f"{name} | Consultant en stratégie et transformation",
     "Consultant en stratégie et transformation basé à Mumbai, avec plus de 5 ans d'expérience en Inde et en Europe. Études de cas et démos d'outils. Ouvert aux missions de conseil et aux postes.", lang="fr")
page("work/", "work", f"Réalisations | {name}", f"Tout ce que {name} a construit et réalisé : stratégie, conseil, opérations et outils.", lang="fr")
page("career/", "career", f"Parcours | {name}", f"Le parcours de {name} en trois chapitres : travail, études et vie.", lang="fr")
for w in work_fr:
    page(f"work/{w['id']}/", "case", w.get("seo_title") or f"{w['title']} | {name}", w.get("seo_desc") or w.get("line", ""), w.get("poster", ""), w["id"], case_body(w, "fr"), lang="fr")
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

if os.path.isdir("fr/articles"):
    keep = {a["id"] for a in articles}
    for d in os.listdir("fr/articles"):
        if os.path.isdir(os.path.join("fr/articles", d)) and d not in keep:
            shutil.rmtree(os.path.join("fr/articles", d))
    if not articles:
        shutil.rmtree("fr/articles")
if articles_fr:
    intro_fr = "Notes sur la stratégie, les processus et les outils que je construis, tirées de vrais projets."
    lst = f'<h1>Articles</h1><p class="sum">{intro_fr}</p><ul class="art-list">' + "".join(
        f'<li><a class="card" href="/fr/articles/{E(a["id"])}/"><h2>{E(a["title"])}</h2><p>{E(a.get("summary"))}</p></a></li>' for a in articles_fr) + "</ul>"
    page("articles/", "articles", f"Articles | {name}", intro_fr, body=lst, lang="fr")
    for a in articles_fr:
        body = f'<a class="back" href="/fr/articles/">← Tous les articles</a><h1>{E(a["title"])}</h1><p class="sum">{E(a.get("summary"))}</p><div class="prose">{md(a.get("body"))}</div>'
        page(f"articles/{a['id']}/", "article", a.get("seo_title") or f"{a['title']} | {name}", a.get("summary", ""), cid=a["id"], body=body, lang="fr")

# Sitemap and robots.txt, so search engines find every page.
today = datetime.date.today().isoformat()
urls = ["", "work/", "career/"] + [f"work/{w['id']}/" for w in work] + (["articles/"] + [f"articles/{a['id']}/" for a in articles] if articles else [])
alt = lambda u: f'<xhtml:link rel="alternate" hreflang="en" href="{BASE}/{u}"/><xhtml:link rel="alternate" hreflang="fr" href="{BASE}/fr/{u}"/>'
open("sitemap.xml", "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + "".join(f"  <url><loc>{BASE}/{p}{u}</loc><lastmod>{today}</lastmod>{alt(u)}</url>\n" for u in urls for p in ("", "fr/")) + "</urlset>\n")
open("robots.txt", "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n")
print(f"Wrote {2 * (len(work) + 3 + (len(articles) + 1 if articles else 0))} pages, in English and French")
