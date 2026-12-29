# lintonbasildsouza.github.io

Portfolio site, live at https://lintonbasildsouza.github.io

## Editing

The words live in the `content` folder. The page reads them from there.

- **Easiest:** sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub and open this repository. You get forms for About me, Work, Career, Industries and Kind words. Saving updates the site in about a minute.
- **By hand:** edit the JSON files in `content` on GitHub.

Photos and the CV go in the `uploads` folder. Pages CMS puts them there for you.

`.pages.yml` sets up the Pages CMS forms. If you add a new field to a content file, add it there too, or Pages CMS removes it on save.

## Previewing on your computer

Opening `index.html` directly shows an error, because the page loads its content files. Start a small web server in this folder instead:

```bash
python3 -m http.server
```

Then open http://localhost:8000.
