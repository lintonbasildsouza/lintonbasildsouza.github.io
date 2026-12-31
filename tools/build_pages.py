"""Writes one HTML file per page from index.html and content/*.json.

Run from the repository root:  python3 tools/build_pages.py
A GitHub Action runs it after every change to content/ or index.html,
so new work items made in Pages CMS get their own page.
"""
import html, json, os, re, shutil

BASE = "https://lintonbasildsouza.github.io"
tpl = open("index.html", encoding="utf-8").read()
site = json.load(open("content/site.json", encoding="utf-8"))
work = json.load(open("content/work.json", encoding="utf-8"))
name = site.get("name", "")


def page(path, kind, title, desc, image="", cid=""):
    t = html.escape(title, quote=True)
    d = html.escape(desc, quote=True)
    out = re.sub(r"<title>.*?</title>", f"<title>{t}</title>", tpl, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', out, count=1)
    out = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', out, count=1)
    out = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', out, count=1)
    extra = f'<meta property="og:url" content="{BASE}/{path}">\n<link rel="canonical" href="{BASE}/{path}">\n'
    if image:
        out = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{BASE}{html.escape(image, quote=True)}">', out, count=1)
        out = re.sub(r'<meta property="og:image:(width|height|alt)"[^>]*>\n?', "", out)
    out = out.replace("</head>", extra + "</head>", 1)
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
for w in work:
    page(f"work/{w['id']}/", "case", f"{w['title']} | {name}", w.get("line", ""), w.get("poster", ""), w["id"])
page("404.html", "auto", name, site.get("headline", ""))
print(f"Wrote {len(work) + 3} pages")
