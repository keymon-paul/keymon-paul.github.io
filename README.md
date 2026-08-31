# Aditya Paul — Portfolio (GitHub Pages static build)

This is a **static export** of the WordPress portfolio (`aditya-paul` local site), prepared for free hosting on **GitHub Pages**. The live WordPress install is untouched — this is a copy.

## What's included / survives
- All theme animations: hero-rework, motion-shim, experience-sprite, loader, typography-fix, sections-typo, lets-talk-rework (pure client-side CSS/JS).
- All content (career / selected work / skills / about) — hard-coded in the JS bundle, rendered in the browser.
- Images, fonts (Rubik woff2), favicon, icons.
- Contact: the "Send a Message" button + form use `mailto:` (opens the visitor's email app) — works with no server.
- Anchor nav (`#contact`, `#top`, `#work`) works as static.
- External links (LinkedIn, base44 portfolio).

The WordPress database is **not** used on GitHub Pages (it only held editable content, which is baked into the static build).

## Deploy to GitHub Pages (user site)
1. On GitHub, create a repo named exactly **`YOURUSERNAME.github.io`** (replace YOURUSERNAME with your GitHub username).
2. From this folder:
   ```bash
   git init
   git add -A
   git commit -m "Initial portfolio build"
   git branch -M main
   git remote add origin https://github.com/YOURUSERNAME/YOURUSERNAME.github.io.git
   git push -u origin main
   ```
3. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pick **`main`** and folder **`/ (root)`**, Save.
4. Wait ~1 minute, then open `https://YOURUSERNAME.github.io`.

`.nojekyll` is included so GitHub does not strip files during Jekyll processing.

## Custom domain (optional)
Add a `CNAME` file here containing your domain (e.g. `adityapaul.com`), set the domain in Pages settings, and point DNS (A record / CNAME) to GitHub.

## Updating the site later
Edit in the local WordPress site, re-export the rendered page + assets, replace the files here, and `git push`. (The local site stays the source of truth.)
