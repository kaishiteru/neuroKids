# NeuroKids

A bite-size maths, history and science trainer for neurodivergent kids aged 10 to 16. One problem per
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

- **Home** – pick a subject (Maths, World History, US History or Science), then start the next episode or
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

### Grades and difficulty

The learner picks a grade (5 to 10) at the start, and each subject then keeps
its own grade. Home has Easier and Harder buttons, and every card has a "Too
easy" link that moves that subject up a grade and deals a harder card.

- **Maths:** the grade gives credit for earlier skills, so a ninth grader opens
  on multi-step equations, Pythagoras and slope, not times tables. Six
  high-school skills (probability, multi-step equations, Pythagoras, lines and
  slope, simultaneous equations, quadratics) sit after the original twenty.
- **History and science:** each topic has 20 questions, 15 for grades 5 to 8 and
  5 high-school ones (`src/engine/advanced.ts`). The grade decides which are
  dealt first.

### Keeping progress

Progress is saved in the browser's local storage on the device after every
answer. It survives closing the app but not clearing site data, and it does not
sync. Settings, Grown-ups has a backup code that can be copied out and pasted
back in on the same or another device.

Science is a bank of 120 questions written for this app
(`src/engine/science.ts`): eight topics across life, physical, and earth and
space science, in the same format as history.

### Where content comes from

Every question so far is original, written for this app from well-established
facts, so nothing here is copied from a textbook, exam or question set. To bring
in outside material, use only sources whose licence allows reuse, keep each
import in its own file with its licence and attribution, and credit it in the
app:

- **Fine to adapt with credit (CC BY):** OpenSciEd middle-school science units,
  OpenStax textbooks, Illustrative Mathematics.
- **Public domain:** NASA, NOAA, USGS and other US government material.
- **Share-alike (CC BY-SA):** Wikipedia and Open Trivia Database; anything built
  from them must be shared under the same licence.
- **Non-commercial only:** CK-12, Core Knowledge and Khan Academy; usable only
  while the app stays free, so best avoided.
- **Not usable:** released exam questions and research sets such as AI2's ARC
  science questions, which are marked non-commercial and not for redistribution.

Check each source's current licence before importing; the notes above are a
starting point, not legal advice.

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
