# Standing Waves on a Stretched String

An interactive HTML5 Canvas simulation built for the **Interactive Physics & Mathematics
Simulation Development** take-home challenge (CBSE/ISC Class 11 Physics — Waves).

**Live demo:** _add your hosted URL here after deploying (see "Deploy in 5 minutes" below)_
**Repo:** _add your public GitHub repo URL here_

No build step, no dependencies — `index.html` is the entire app (vanilla JS + Canvas).

---

## 1. Pedagogical choice

**Concept:** Standing waves on a string fixed at both ends (λₙ = 2L/n, v = √(T/μ), fₙ = v/λₙ).

**The misconception this targets:** Two, actually, both very common at this level:

1. *"A standing wave is a wave that travels back and forth."* Students watch an animation and
   describe the shape as "moving," when a true standing wave's shape is fixed in space — only
   its amplitude envelope pulses. The **"show component waves" toggle** makes the resultant
   wave's origin visible: it is literally the sum of two identical sinusoids traveling in
   *opposite* directions (`y_right = (A/2)sin(kx − ωt)`, `y_left = (A/2)sin(kx + ωt)`). Watching
   the two dashed curves slide past each other while the solid resultant stays put converts an
   abstract trig identity into something you can watch happen.

2. *"Tightening the string moves where the quiet points are."* This is the sneakier one — many
   students conflate "changing the wave" with "changing where the nodes sit," because both
   tension and length feel like they should affect "the shape." In fact node position
   `x_m = m·L/n` depends **only on geometry** (L and the harmonic number n); tension and mass
   density only set the *speed*, and therefore the *pitch* `f = v/λ`. The **"Run the demo" button**
   sweeps tension from 2 N to 48 N in real time while L and n stay locked, so the frequency
   readout visibly races up and down while the orange node dots don't move a single pixel. This
   is the deliberate "Aha!": the thing that feels like it should move, doesn't.

**Visual architecture:** the main canvas is a literal `y(x,t)` plot of the string (not a stylised
icon), so every control has an immediate, physically-labelled consequence. A synced oscilloscope
strip (Fig. 2) plots displacement-vs-time at a **draggable probe point**; parking the probe on a
node makes the trace visibly flatten to zero regardless of amplitude, which is a second,
independent confirmation of "nodes are always at rest" — this time in the time domain instead of
the space domain, which helps students who conflate the two.

---

## 2. Controls & what they do

| Control | Effect |
|---|---|
| String length **L** | Changes node/antinode spacing (`x_m = m·L/n`) |
| Harmonic number **n** | Integer only — only integer n satisfies "node at both ends" |
| Tension **T** / density **μ** | Set wave speed `v = √(T/μ)` → changes pitch, not shape |
| Visual amplitude **A** | Drawing scale only, doesn't touch λ / v / f |
| Show component waves | Toggles the two counter-propagating dashed traveling waves |
| Drag the white probe | Moves the oscilloscope's sample point along the string |
| Run the Aha demo | Scripted tension sweep proving nodes are geometry-only |

---

## 3. AI workflow & disclosure

I (the assignment owner) worked with Claude to build this end-to-end: Claude wrote the physics
functions, the canvas rendering, the control wiring, and the animation loop; I directed the topic
choice, the two specific misconceptions to target, and the visual/interaction design (the
schematic "blueprint" theme, the oscilloscope strip, the tension-sweep demo as the concrete
mechanism for the second misconception).

**What Claude actually got wrong, and how it was caught**, in the order it happened:

- **Dead CSS.** An early pass added a `.pulse` CSS class with a `@keyframes` animation intended to
  highlight the node markers during the demo — but the node markers are drawn on `<canvas>`, not
  as DOM elements, so a CSS class can never touch them. The class sat there doing nothing. This
  is exactly the kind of bug that's invisible unless you actually grep for where a class is
  *applied*, not just where it's *defined*. Fix: replaced it with a real pulse computed in the
  draw loop (`0.5 + 0.5·sin(performance.now()/170)`), drawn straight into the canvas radius/alpha,
  and gated behind `prefers-reduced-motion` so it degrades to a static (non-animated) highlight
  instead of just vanishing.
- **Accessibility regression.** Styling the range-slider thumb required `outline:none` on
  `input[type=range]` to stop a double-outline rendering artifact — but that also silently killed
  the keyboard focus indicator, so a keyboard-only user tabbing through the controls couldn't see
  which slider was active. Fix: added explicit `:focus-visible` rings on the sliders, buttons, and
  the toggle switch.
- **Physics — verified, not just eyeballed.** Rather than trust the trig by inspection, I asked
  Claude to write a small standalone script (`physics_test.js`, zero dependencies — run it with
  `node physics_test.js`) that numerically checks: the two traveling components sum to the exact
  resultant at ~30 `(x, t)` combinations; every node position evaluates to `y = 0` at five
  different times; antinodes reach exactly `±A`; and — the specific claim the demo button makes —
  node positions are bit-for-bit identical when tension is swept from 12 N to 45 N. All checks
  passed on the first run; no formula bugs turned up, but the point of running it was not to trust
  that by default.
- **Runtime smoke test.** Separately ran the actual `index.html` through `jsdom` with a mocked
  canvas context, driving every slider, the component-wave toggle, the probe drag, a window
  resize, and the Aha demo trigger, checking for thrown errors and `NaN` leaking into the
  readouts. Clean run — this is a heavier, dependency-based test and is **not** included in the
  submitted files, only `physics_test.js` (dependency-free) is.

**Honesty note for whoever reads this:** the two bugs above were genuinely caught in the course of
building this (via code review + the test scripts, not staged for the README). If you're
submitting this yourself, spend 10–15 minutes actually driving the sliders, breaking something,
and fixing or noting it — the technical walkthrough call will likely ask you to explain a specific
decision in the code, and "an AI wrote it and I read the README once" is a different conversation
than "I built this with AI and can walk you through why the node-position claim is true."

---

## 4. Known limitations / honest edge cases

- `getBoundingClientRect()` is called every animation frame for both canvases — fine at this
  scale (two small canvases, simple paths) but not the most efficient pattern; caching it and
  only re-measuring on `resize` would be the next optimization.
- The oscilloscope's 3-second window is a fixed constant; at very low harmonic/tension
  combinations (long periods) you may only see a fraction of a full cycle — intentional trade-off
  to keep the trace readable at high frequencies, not a bug, but worth knowing.
- Extreme slider corners (T → 1 N with μ → 10 g/m, or n = 8 on the shortest L) produce a very slow
  or very tightly-packed wave respectively; both are physically valid and handled (no NaN/divide-
  by-zero — see the `Math.max(..., epsilon)` guards in `waveSpeed`/`wavelength`), just visually
  extreme by design, so you can *see* the edge cases rather than have them silently clamped away.

---

## 5. Run it locally

No build step. Either:
```bash
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```
or just double-click `index.html`.

## 6. Deploy in 5 minutes (for the live demo link)

**GitHub Pages (recommended — also satisfies the "public repo" requirement in one step):**
1. Create a new **public** GitHub repo, e.g. `standing-waves-sim`.
2. Add `index.html` (and `physics_test.js` if you want to show the test) to the repo root, commit, push.
3. Repo → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `root` → Save.
4. Your live URL appears at the top of that page within ~1 minute:
   `https://<your-username>.github.io/standing-waves-sim/`

**Alternative — Netlify/Vercel drag-and-drop:** on either site's dashboard, drag the folder
containing `index.html` straight onto the "new site" drop zone — no CLI, no config needed.

**Alternative — CodePen:** paste the `<style>` contents into the CSS panel, the `<script>`
contents into the JS panel, and the rest of the `<body>` into the HTML panel. Slightly more
fiddly for a single-file app than the two options above, but works if you'd rather not touch Git.

## 7. Files in this submission

```
index.html        the whole app — HTML + CSS + JS, no dependencies
physics_test.js   standalone numeric check of the wave equations (node physics_test.js)
README.md         this file
```
