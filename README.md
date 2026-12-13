# DS Lab: Data Science, Step by Step

> Learn data science by playing with it. Short lessons, moving diagrams, Pakistani examples, in English and Roman Urdu.

DS Lab is a free, interactive data science course that runs entirely in the browser. No backend, no sign-up, no tracking: all the maths is plain JavaScript and progress is saved on your own device.

![Home page](docs/screenshots/home.png)

## What makes it different

- **Bilingual.** Every lesson, caption, quiz explanation and button is available in English and Roman Urdu. Switch any time with the EN | UR toggle in the header. Technical terms stay in English on purpose.
- **Local.** Lessons use small, clearly labelled _illustrative_ datasets that feel familiar: Lahore-style smog through the year, PSL-style innings, house prices in marla and crore, petrol prices and bus fares, study hours and marks.
- **Playful.** 30 **Break It** challenges (make the algorithm fail on purpose, then learn why) and 3 **Beat the Machine** games (fit a line, place centroids or set weights by hand, then compare your error with the optimal one). Badges and a learning streak keep score.
- **Honest.** Every chapter has a **Common Mistakes** gallery: 3 classic beginner mistakes, each with a live demo you can flip between the mistake and the fix.

| Lesson (English)                                            | Lesson (Roman Urdu, dark mode)                                             |
| ----------------------------------------------------------- | -------------------------------------------------------------------------- |
| ![Decision boundary lesson](docs/screenshots/lesson-en.png) | ![Least squares lesson in Roman Urdu](docs/screenshots/lesson-ur-dark.png) |

| Playground                                     | Break It challenge                         | Common Mistakes                                   |
| ---------------------------------------------- | ------------------------------------------ | ------------------------------------------------- |
| ![Playground](docs/screenshots/playground.png) | ![Break It](docs/screenshots/break-it.png) | ![Common mistakes](docs/screenshots/mistakes.png) |

<img src="docs/screenshots/mobile-lesson.png" alt="A lesson on a phone" width="260" />

## Course

15 chapters, 67 lessons, 15 quizzes, 49 practice questions and 31 hard problems.

| Chapter                              | Lessons                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| 1. Regression                        | Line fit, measuring error, least squares, outliers, R²                                |
| 2. Clustering                        | What clustering is, picking K, assign, move centroids, converge                       |
| 3. Neural Network                    | A neuron, weights, forward pass, loss, training                                       |
| 4. Big-O                             | Counting steps, O(1), O(n), O(n log n), O(n²), the race                               |
| 5. Classification                    | Sigmoid and logistic regression, decision boundary, k-NN, choosing k                  |
| 6. Model Evaluation                  | Train/test split, under- and overfitting, confusion matrix, precision and recall      |
| 7. Python & R for Data               | Vectors not loops, data frames, group by and summarise, ggplot2 and matplotlib        |
| 8. Data Preparation                  | Missing values, feature scaling, encoding categories, feature engineering             |
| 9. Statistics & Maths                | Describing data, samples and the CLT, Bayes, hypothesis testing, vectors and matrices |
| 10. Machine Learning                 | Decision tree split, growing a tree, random forests, ridge and lasso, PCA             |
| 11. Deep Learning                    | Convolution, ReLU and pooling, momentum and Adam, overfitting and dropout             |
| 12. Databases & SQL                  | SELECT/WHERE/ORDER BY, GROUP BY and HAVING, JOINs, indexes                            |
| 13. Big Data & Distributed Computing | MapReduce, partitions and skew, Amdahl's law, replication and fault tolerance         |
| 14. Data Visualization & BI          | Choosing a chart, misleading axes, Simpson's paradox, dashboards and KPIs             |
| 15. Data Ethics, Privacy & Security  | Unequal error rates, k-anonymity, differential privacy, hashing and salting           |

Every lesson has:

- an animated SVG diagram that fits one screen, with Back / Next / Play / Replay and keyboard control (← → steps, Space play/pause, R replay)
- a side panel with tabs: **Step**, **Try it** (sliders, dragging, clicking), **Code** (Python with the lines for the current step highlighted; chapters 7–15 also show the same idea in **R** and, for databases, **SQL**, switchable side by side), **About** (intro plus a real-world “Why it matters” example) and **Quiz**
- a collapsible **Show the maths** box with the formula and the current numbers plugged in
- glossary words underlined in the text: hover or focus them for a short definition in your language

**Practice and Hard Problems.** After the course, a **Practice** page has 49 mixed multiple-choice questions across all 15 chapters (filter by chapter, shuffle, explanation for every answer), and a **Hard Problems** page has 31 multi-step problems (at least 2 per topic): type your number, check it, then reveal a worked solution. Both count towards progress and badges.

Also: a **Glossary** page (128 terms in both languages), a **Playground** (pick a dataset or import a CSV, choose linear regression, K-Means, k-NN or a small neural network, tune it, watch a live loss/accuracy chart and save the chart as a PNG), chapter quizzes with shuffled options, an explanation for every wrong answer, “retry only the ones I missed” and an end-of-chapter summary, a score card with badges and streak, a printable certificate, “Continue where you left off” on the home page, shareable links to any step (`#/regression/3/2`), light/dark mode, offline support (PWA) and a mobile layout.

## Run locally

Requires Node 20 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # static site in dist/
npm run preview      # serve the built site
```

## Test and check

```bash
npm run lint         # ESLint (React, hooks, accessibility rules)
npm run format       # Prettier
npm test             # Vitest unit tests: every function in src/lib/math.js, plus content and i18n checks
npm run test:e2e     # Playwright: open a lesson, step through, switch language, quiz, progress, Break It, Practice, Hard Problems, 404
npm run check        # lint + unit tests + build
```

The first time you run the end-to-end tests, install a browser with `npx playwright install chromium` (or use an installed Chrome: `CHROME_PATH=/path/to/chrome npm run test:e2e`).

## Deploy

The build is a static folder (`dist/`) with relative paths, and hash routing means no server rewrites are needed.

**Vercel (set up in CI).** `.github/workflows/ci.yml` runs lint, unit tests, the build and the end-to-end tests on every push and pull request. On a push to `main` it then deploys to Vercel, once you add three repository secrets (Settings → Secrets and variables → Actions):

- `VERCEL_TOKEN`: create one at vercel.com → Account Settings → Tokens
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`: run `npx vercel link` once in this folder and copy them from `.vercel/project.json`

Without the secrets the deploy step is skipped and everything else still runs. You can also simply import the repo on vercel.com (framework preset: Vite).

**Social previews.** `index.html` has Open Graph and Twitter tags using `public/og.png`. On Vercel the absolute URL is filled in automatically; elsewhere build with `SITE_URL=https://your-site.example npm run build`.

**GitHub Pages or Netlify.** `.github/workflows/pages.yml` publishes to GitHub Pages when you run it by hand from the Actions tab (Settings → Pages → Source: GitHub Actions). For Netlify, use build command `npm run build` and publish directory `dist`, or drag `dist/` onto app.netlify.com/drop.

## Project structure

```
src/
  App.jsx                    header, routes, error boundary, page transitions
  data/
    chapters.js              chapters 1–4 (English), imports chapters 5–15
    chapters/*.js            chapters 5–15, written as { en, ur } pairs (with code, codeR, codeSQL)
    practice.js, hard.js     practice questions and hard problems (en + ur)
    extras/depth.js          "Why it matters", Python code and takeaways for chapters 1–4
    stepMeta.js              step names, tags and tips for chapters 1–4
    datasets/*.js            the illustrative datasets, one file each
    glossary.js              glossary terms (en + ur)
    challenges*.js           Break It and Beat the Machine text
    mistakes*.js             Common Mistakes text (V5 demos are data-driven)
    badges.js                badge list
  i18n/
    LangContext.jsx          language state, t(), tx(), L()
    ui.js                    every interface string in English and Roman Urdu
    course.js                merges translations onto course content
    ur/*.js                  Roman Urdu for chapters 1–4
  diagrams/*.jsx             one lazy-loaded diagram per chapter
  challenges/*.jsx           Break It, Beat the Machine and Common Mistakes demos
  pages/*.jsx                Home, Chapter, Lesson, Quiz, Practice, Hard, Score, Certificate, Glossary, Playground, Challenges…
  lib/
    math.js                  all the maths in plain JavaScript (no libraries)
    progress.jsx             progress, badges, streak, last position (localStorage)
    csv.js, exportPng.js     Playground helpers
tests/unit                   Vitest
tests/e2e                    Playwright
public/                      og.png, icons, manifest, service worker
```

## Editing content

- **Translations.** Interface text lives in `src/i18n/ui.js` (an `en` and a `ur` block with the same keys; a missing Urdu key falls back to English). Chapters 1–4 are English in `src/data/chapters.js` with Roman Urdu in `src/i18n/ur/chapters.ur.js`, same shape. Newer content is written inline as `{ en: '…', ur: '…' }`.
- **Datasets.** Each file in `src/data/datasets/` says how it was made. To use real figures, keep the same keys and replace `rows`. All built-in data is illustrative and labelled as such in the interface.
- **Progress** is stored under the `dslab-progress-v1` key in `localStorage`, compatible with earlier versions.

## Tech

React 18, Vite 5, React Router 6 (`HashRouter`), Framer Motion for animation, Chart.js only for loss charts. Diagrams are hand-written SVG. Heavy libraries are split into their own cached chunks and every chapter's diagram is lazy-loaded. Lighthouse on the production build: performance 94–96, accessibility 100, best practices 100, SEO 100.

Dev tooling: ESLint (+ react, react-hooks, jsx-a11y), Prettier, Vitest and Playwright. No new runtime dependencies.
