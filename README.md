# DTN Academy

An interactive course on **digital twin networks (DTNs)**, built from the papers in my McMaster PhD reading list. It has a dashboard with XP, levels, streaks and badges; modules with concept cards, hands-on labs, paper spotlights, tests, written explanations and boss challenges; a glossary; and spaced-repetition flashcards.

**Phase 1 (this release):** dashboard, glossary, flashcards, Module 0 (Foundations) and Module 1 (Architecture).
Modules 2–5 and the capstone come in phases 2 and 3.

## How the site is built and deployed

Every push to `main` runs the workflow in `.github/workflows/deploy.yml`:

1. **Test**: installs Playwright and runs the browser tests in `tests/` at desktop and phone widths. They check for script errors and sideways scrolling, walk through both modules' labs, tests and boss challenges, and check the glossary, flashcards and saved progress.
2. **Deploy**: only if every test passes, publishes the `site/` folder to GitHub Pages.

Pull requests run the tests but don't deploy.

## First-time setup

1. Create an empty repository on GitHub, for example `dtn-academy`. On a free GitHub account, Pages only works with a **public** repository.
2. In this folder, run:

   ```bash
   git init
   git add .
   git commit -m "DTN Academy phase 1"
   git branch -M main
   git remote add origin https://github.com/<your-username>/dtn-academy.git
   git push -u origin main
   ```

3. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and watch the run. When it finishes, the site's address is shown on the deploy job, usually `https://<your-username>.github.io/dtn-academy/`.

## Run it on your computer

```bash
npm install
npm start          # open http://127.0.0.1:4173
npx playwright install chromium
npm test
```

## Notes

- **Saving progress:** the GitHub Pages version saves progress in your browser, so it stays on that device and browser. The version hosted on claude.ai also saves to your Claude account and lets Claude grade your "Explain it back" answers; on GitHub Pages you get the self-check and model answer instead.
- **Paper PDFs are not included** in this repository. The course content summarises and points to sections of the papers in your own words; keep the PDFs themselves out of a public repo.

## Structure

```
site/index.html                 the whole app (HTML, CSS, JS, content)
tests/academy.spec.js           browser tests
tests/serve.js                  small static server for local runs and tests
playwright.config.js            desktop + phone test projects
.github/workflows/deploy.yml    test, then deploy to GitHub Pages
```
