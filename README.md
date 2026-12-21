# Mark O'Brien personal site

Static site (HTML, CSS, vanilla JS). No build step, no dependencies, no cookies.

```
index.html  privacy.html  terms.html  404.html
css/styles.css   js/main.js
assets/          fonts (self-hosted), icons, og-image.png (social preview)
favicon.ico  site.webmanifest  robots.txt  sitemap.xml  .nojekyll
scripts/         set_domain.py, optimize_photo.py
photo.jpg        <- you add this
```

## Go-live checklist (about 10 minutes)

1. **Add your photo.** Put `photo.jpg` in the repo root, then shrink it:
   `pip install pillow && python3 scripts/optimize_photo.py photo.jpg`
2. **Set your domain.** Replaces the `YOUR-DOMAIN.example` placeholder in canonical tags, social preview, sitemap, robots and the 404 page:
   `python3 scripts/set_domain.py https://your-domain.com`
   (For a project site use `https://username.github.io/repo-name`.)
3. **Turn on the contact form.** Get a free access key at <https://web3forms.com> and paste it into `web3formsAccessKey` at the top of `js/main.js`. The key is public by design, so it is safe in the repo. Until you do, the form opens the visitor's email app instead. In the Web3Forms dashboard, also restrict the key to your domain.
4. **Turn on analytics (optional).** Create a free site at <https://www.goatcounter.com> and paste its code into `goatcounterCode` in `js/main.js`. It is cookie-free, so no consent banner is needed.
5. **Deploy.** GitHub repo → Settings → Pages → deploy from `main` / root. Then tick **Enforce HTTPS**.
6. **After it is live,** run <https://pagespeed.web.dev>, test the social preview at <https://www.opengraph.xyz>, and submit `sitemap.xml` in Google Search Console.

If you skip steps 3–4, edit `privacy.html` so it only describes what you actually use.

## How the 19 website needs are covered

| # | Need | Status |
|---|------|--------|
| 1–2 | Privacy Policy, Terms | `privacy.html`, `terms.html`, linked from every footer and the form |
| 3 | No exposed API keys/secrets | None in the repo. The only keys are public by design (step 3–4) |
| 4 | HTTPS | Enforced by GitHub Pages (step 5). The CSP also upgrades insecure requests |
| 5 | Cookie banner | Not needed: no cookies, no local storage, no third-party trackers |
| 6 | Title + description per page | Unique on all four pages |
| 7 | Social preview | `assets/og-image.png` (1200×630) plus Open Graph and Twitter tags |
| 8 | Sitemap + robots.txt | Included; 404 page is `noindex` |
| 9 | Alt text | Every image has it; decorative icons are hidden from screen readers |
| 10 | Compressed images | Fonts self-hosted as WOFF2; `optimize_photo.py` compresses your portrait |
| 11 | Load speed | Lighthouse 100/100/100/100 (mobile and desktop) in testing |
| 12 | Color contrast | WCAG AA passed (axe-core, 0 violations on all pages and sizes) |
| 13 | Custom 404 | `404.html` |
| 14 | Broken links | All internal links and anchors verified. External: customerxlab.net, GoatCounter and Web3Forms confirmed; Amazon and LinkedIn block automated checks, so click-test them once live |
| 15 | Form validation | Inline, accessible errors; email/length checks; works without a mouse |
| 16 | Spam protection | Honeypot field, human-timing check, Web3Forms server-side filtering |
| 17 | Analytics | GoatCounter, cookie-free, respects Do Not Track |
| 18 | Browser icon | SVG + ICO favicon, Apple touch icon, manifest icons |
| 19 | CTA above the fold | "Work With Me" (orange) and "See My Work" in the hero |

## Security notes

A Content-Security-Policy is set with a `<meta>` tag in each page head (GitHub Pages cannot send custom headers). It only allows this site's own files plus the two optional services. If you ever add a new script, font, or embed, update the policy in all four pages.

## Before you rely on it

The privacy policy and terms are plain-language drafts written for how this site works today. Have them reviewed before relying on them, and re-read your employer's outside-activities and social media policies, since the site names The Cleveland Foundation and advertises paid consulting.
