# NeuroKids Maths

A bite-size maths trainer for neurodivergent kids aged 10 to 13. One problem per
card, instant feedback, a companion character who reacts, and short "episodes"
that end on a win.

This is a clickable prototype for testing with real kids. It runs in any phone
browser and stores progress on the device only.

## Run it

```bash
npm install
npm run dev      # local dev server; open the printed Network URL on a phone on the same Wi-Fi
npm test         # checks every generated problem has exactly one correct answer
npm run build    # writes a single self-contained dist/index.html
```

`dist/index.html` has no other files, so it can be put on any static host or
opened directly.

## How it works

- **Home** – start the next episode or resume the one in progress. The episode
  is saved after every answer, so leaving with the back arrow, switching tabs or
  closing the page loses nothing.
- **Feed** – one card at a time. A correct answer slides the next card in. A
  first miss gives a hint and a second try; a second miss shows a worked
  solution, and that card comes back a few cards later.
- **Episodes** – 5, 8 or 12 cards. Each one ends with a story beat and often an
  unlock, then offers "Next episode" or "Take a break".
- **Path** – 20 skills across six arcs (whole numbers, fractions, decimals and
  percent, negatives and powers, algebra, shapes and data). Skills open as the
  ones before them fill up. Three or so skills are "in focus" at a time so there
  is plenty of repetition, with older skills mixed in for review.
- **Buddy** – three original companions with earned gear and backdrops. Nothing
  is bought and nothing is random.
- **Comfort settings** – sound off, less motion, calm colours, night mode,
  read-aloud, episode length, break reminder.
- **Grown-ups** – press-and-hold area with per-skill accuracy and a reset.

Design rules the prototype follows: no timers, no lives, no losing progress for
a mistake, wrong answers are marked "not this one" rather than "wrong", effort
earns sparks, and one missed day does not break a streak.

## Content

Every problem is generated in code (`src/engine/generators.ts`), so there is an
endless supply and no third-party material to license. Each generator supplies
the answer, wrong answers based on common mistakes, a hint and worked steps.
The skill order follows the usual grade 5 to 8 sequence.

The characters, names and story are original to this project.

## Layout

```
src/engine/   problem generators, skill map, scheduler (no UI code; unit tested)
src/data/     companions, story, ranks and unlockable items
src/ui/       screens and the companion drawing
src/store.ts  saved state and settings
```

## Not done yet

- Real artwork: the companions are simple vector placeholders.
- App-store packaging (the web build can be wrapped with Capacitor later).
- Progress sync between devices; it is per-browser for now.
- Placement check: the starting level is chosen by the child, then adapts.
