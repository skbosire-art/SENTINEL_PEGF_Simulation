# THRESHOLD: An Emerging Tech Decision Simulation

A comic-book-style browser simulation, set in the original "Vanguard Universe", about deciding
**whether, how and for whom** a powerful new technology should exist. Built for ASU's Principled
Engineering Graduate Fellows program. Inspired by
[Data Center Genesis](https://sunburnedship.github.io/Responsible-Data-Center-Genesis/).

> **v2.** v2 narrows the game to one technology, SENTINEL Grid, and adds the hidden story
> of the people who train it. The plan is in [`docs/v2-brief.md`](docs/v2-brief.md). For a full
> description written for evaluators, see [`GUIDE.md`](GUIDE.md). v1 is preserved, still playable,
> in [`archive/v1/`](archive/v1/).

Players are the CTO of Helix Forge Industries and take SENTINEL Grid, an autonomous AI defense
network, through four phases in Meridian City:

| Phase | What happens |
|---|---|
| **PH-I Design** | Listen to three of six groups first. Then set the rollout speed, choose safeguards, set the Port Haven reviewer contract, and write one or two tripwires. |
| **PH-II Oversight** | Stakeholders react. Regulators set a review delay and fine based on your worst open risk. Choose pivots or retrofit safeguards at 1.5× cost. |
| **PH-III Rollout** | Five years, each with one story event (The Backlog, Port Haven at 2:47 a.m., The Exit, The Ruling, Every City Wants One) and one public event. Incidents come from the risks you left open, once SENTINEL has launched. Options are shuffled. Secrets can come back, tripwires fire, and floors bite: Legitimacy at 0 grounds SENTINEL, and investor patience below 0 ends the game. |
| **PH-IV Debrief** | An Issue #5 epilogue, letter grades for Public Safety, Reviewer Welfare, Trust, Legitimacy and Business, a Principled Innovation map built from your choices, your own reflections, three strong paths (from the second playthrough), a plain real-world section, discussion questions, certificate and results export. |

Plan on about 20 minutes.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

Progress auto-saves to `localStorage`. **Restart** clears it.

## Deploy to GitHub Pages

Push this folder to a GitHub repo, then go to **Settings → Pages → Deploy from branch → `main` / root**.

## Project layout

```
index.html        page shell
styles.css        comic-book design system (Bangers / Inter / Space Mono)
js/data.js        ALL content: SENTINEL, rollout speeds, safeguards, pivots, events, lessons, copy
js/engine.js      simulation model (pure functions, seeded RNG, grading)
js/ui.js          rendering, interactions, certificate (canvas → PNG), .txt export
tools/            developer scripts (not needed to run the game)
docs/             architecture map and the v2 build brief
archive/          content removed during the v2 rebuild (see archive/README.md)
```

### Editing content

Most changes only touch `js/data.js`. SENTINEL has a hidden risk profile across three concerns
(safety, misuse, privacy). Safeguards and pivots reduce specific concerns. Story events live in
`ARC` (one per year) and `POOL` (public events with conditions), and choices that come back later
live in `ECHOES`. Every event has three options, a `register` (`public` or `quiet`) and one option
tagged `kindest`. Every card is text only: a sound word (`sfx`), a caption box from `place` and
`time`, the title and the story. The register picks the style: public cards are loud comic panels
with a tilted sound word on a starburst in yellow and red; quiet cards (Port Haven and Amani) use the
same comic frame in blue: a sky-blue card, a cyan burst (its shade set by `tone`), a yellow place
caption and speech balloons. The blue scheme is in the `.panel.quiet` rules in `styles.css`. How the model works is described in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### Checking after edits

Before a release, run the playtest. It plays 500 games per scripted strategy, prints a summary
table and runs every release check from the brief (including a full run in headless Chrome):

```sh
node tests/playtest.js        # add a game count, or --no-browser to skip the Chrome run
```

During development:

```sh
node tools/fuzz.js 3000       # thousands of random games: invariants, GPA spread, incident rates
node tests/systems.test.js    # Listen First, tripwires, echoes, floors and spill-over
node tests/events.test.js     # the five-year arc, the event pool, variants, shuffled options, "best option" share
node tests/scoring.test.js    # grades, target GPAs per strategy, strong paths, PI map, real-world placeholder
node tools/tune.js 400        # GPA by scripted strategy against the brief's targets
node tools/smoke.mjs          # full playthrough in headless Chrome, screenshots in /tmp/threshold-shots
node tools/shots.mjs          # every event at 1280px and 390px, quiet-style and WCAG contrast checks
```

## Content notes

All characters, companies and places are original. Nothing uses Marvel or other third-party IP.
The model's numbers are simplified for teaching and are not forecasts. The real-world cases in the
debrief (autonomous weapons talks at the UN, the EU AI Act, San Francisco's facial recognition ban,
and the Collingridge dilemma) are summarized in `js/data.js` under `LESSONS`. The main real-world
case (`COPY.debrief.realWorld`) is a placeholder until the author supplies it.
