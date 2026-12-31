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

## Design system

The tokens live at the top of the "design system v2" block in `assets/site.css`.

- **Grid:** 8-point, with a 4px half step for tight spots. Layout columns: 4 on phones, 8 on tablets, 12 on laptops. Page margins are 16 / 32 / 48px and section gaps 64 / 80 / 96px.
- **Type scale (px):** 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56. Headings use the `--t-*` tokens, set in fixed steps per screen: phone (<640), tablet (640–1023), laptop (1024–1599) and large (1600+). Laptop: display 48, h1 40, h2 32, numbers 36.
- **Colour:** one accent, blue `#1F4FD8`, with lighter and darker shades of the same blue. Everything else is neutral slate. Numbers and data are dark ink; blue marks things you can click and the current state. Every text colour passes WCAG AA.
- **Motion** (`assets/motion.js`): a WebGL dot field in the hero, a staggered reveal as sections scroll in, a sticky header that gains an edge, a reading progress bar on case pages, and press feedback on everything you can tap. All of it eases off when the visitor asks for reduced motion.
