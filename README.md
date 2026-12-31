# lintonbasildsouza.github.io

Portfolio site, live at https://lintonbasildsouza.github.io

## Editing

The words live in the `content` folder. The page reads them from there.

- **Easiest:** sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub and open this repository. You get forms for About me, Work, Career, Industries and Kind words. Saving updates the site in about a minute.
- **By hand:** edit the JSON files in `content` on GitHub.

Photos and the CV go in the `uploads` folder. Pages CMS puts them there for you.

`.pages.yml` sets up the Pages CMS forms. If you add a new field to a content file, add it there too, or Pages CMS removes it on save.

## Pages

The site has separate pages: home (`index.html`), Work (`work/`), Career (`career/`) and one page per work item (`work/<id>/`). Style and script are shared in `assets/site.css` and `assets/site.js`.

The page files are made from `index.html` by `tools/build_pages.py`. A GitHub Action runs it after each change to the content, so a new work item saved in Pages CMS gets its own page within a minute or two. Until then, `404.html` still shows it.

## Previewing on your computer

Opening `index.html` directly shows an error, because the page loads its content files. Start a small web server in this folder instead:

```bash
python3 -m http.server
```

Then open http://localhost:8000.
