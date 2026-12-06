# NeuroKids

A bite-size maths and history trainer for neurodivergent kids aged 10 to 13. One problem per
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

- **Home** – pick a subject (Maths, World History or US History), then start the next episode or
  resume the one in progress. Each subject keeps its own path and its own
  half-finished episode, so switching subject never loses anything. The episode
  is saved after every answer, so leaving with the back arrow, switching tabs or
  closing the page loses nothing.
- **Feed** – one card at a time. A correct answer slides the next card in. A
  first miss gives a hint and a second try; a second miss shows a worked
  solution, and that card comes back a few cards later.
- **Attacks** – after every 5 answers the companion plays a short attack on
  the Static (the story's villain). Each companion has their own move. With
  "Less motion" on, it shows as a still frame.
- **Episodes** – 5, 8 or 12 cards. Each one ends with a story beat and often an
  unlock, then offers "Next episode" or "Take a break".
- **Path** – Maths has 20 skills across six arcs (whole numbers, fractions, decimals and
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

Maths:

Every problem is generated in code (`src/engine/generators.ts`), so there is an
endless supply and no third-party material to license. Each generator supplies
the answer, wrong answers based on common mistakes, a hint and worked steps.
The skill order follows the usual grade 5 to 8 sequence.

History comes in two tracks, World History and US History, each a bank of 90
questions written for this app (`src/engine/history.ts` and
`src/engine/usHistory.ts`): six topics per track, 15 questions each in three
levels, every one with a clue and a short explanation. Within a topic every
question is dealt once before any comes back; only a missed card returns early,
as a comeback. The questions cover widely taught facts and should be reviewed by
an adult before wider use; add or edit questions in those two files.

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
