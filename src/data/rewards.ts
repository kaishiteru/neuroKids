export const RANKS: { letter: string; xp: number }[] = [
  { letter: 'E', xp: 0 },
  { letter: 'D', xp: 250 },
  { letter: 'C', xp: 700 },
  { letter: 'B', xp: 1500 },
  { letter: 'A', xp: 3000 },
  { letter: 'S', xp: 6000 },
];

export function rankFor(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const next = RANKS[i + 1];
  return {
    letter: RANKS[i].letter,
    index: i,
    next: next?.letter,
    /** 0..1 progress towards the next rank; 1 at the top rank. */
    fill: next ? (xp - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1,
    toGo: next ? next.xp - xp : 0,
  };
}

export type ItemKind = 'gear' | 'backdrop';

export interface Item {
  id: string;
  name: string;
  kind: ItemKind;
  /** Episodes that must be finished to earn it. */
  at: number;
}

/** Everything is earned by finishing episodes. Nothing is bought and nothing is random. */
export const ITEMS: Item[] = [
  { id: 'headband', name: 'Training Headband', kind: 'gear', at: 1 },
  { id: 'glasses', name: 'Round Glasses', kind: 'gear', at: 2 },
  { id: 'dots', name: 'Halftone Backdrop', kind: 'backdrop', at: 3 },
  { id: 'catears', name: 'Cat Ears', kind: 'gear', at: 4 },
  { id: 'headphones', name: 'Headphones', kind: 'gear', at: 6 },
  { id: 'stars', name: 'Starfield Backdrop', kind: 'backdrop', at: 8 },
  { id: 'star', name: 'Star Pin', kind: 'gear', at: 10 },
  { id: 'scarf', name: 'Hero Scarf', kind: 'gear', at: 13 },
  { id: 'sunset', name: 'Sunset Backdrop', kind: 'backdrop', at: 16 },
  { id: 'crown', name: 'Champion Crown', kind: 'gear', at: 20 },
];

export const itemsEarned = (episodes: number) => ITEMS.filter((i) => i.at <= episodes);
export const nextItem = (episodes: number) => ITEMS.find((i) => i.at > episodes);

/** One story beat per finished episode. `{name}` is the companion's name. */
export const STORY: string[] = [
  'A strange static has scrambled every number in Kazu City. The clock tower says it is 25 o’clock. You and {name} just fixed your first street sign.',
  'The noodle shop menu was charging 0 coins for everything. The owner is thrilled you fixed it. Mostly thrilled.',
  'The timetable on Platform 3 is back in order. The 8:15 no longer leaves at 8:75.',
  'You track the static to the old arcade. Every high score in there reads 999,999. Suspicious.',
  'Inside the arcade, a flickering figure made of static bolts for the roof. It drops a coin stamped with a ÷ sign.',
  'The coin fits a slot in the clock tower door. Behind it: a staircase with exactly 144 steps. {name} counted. Twice.',
  'Halfway up, the stairs loop back on themselves. A pattern on the wall is the key, and you crack it.',
  'At the top sits the tower’s number engine, jammed with tangled static. Every spark you earn shakes a little loose.',
  'The static figure is back, and it is no villain. It is Glitch, a lost calculator spirit who only wanted to count again.',
  'Glitch explains: someone took the engine’s zero gear. Without zero, every number in the city slipped out of place.',
  'You and {name} find the zero gear in the station’s lost property office. It was filed under “nothing”.',
  'The gear clicks in. The clock strikes twelve, properly this time. Kazu City is back, and Glitch joins the team.',
];

export const STORY_AFTER = [
  'The city is safe, but Glitch keeps finding new puzzles for you. It says this is “for fun”.',
  '{name} pins another spark to the clock tower wall. The collection is getting ridiculous.',
  'Glitch tried to count the stars tonight. It lost track at 4,096 and wants a rematch.',
];

export function storyBeat(episodesDone: number, name: string) {
  const text =
    episodesDone <= STORY.length
      ? STORY[episodesDone - 1]
      : STORY_AFTER[(episodesDone - STORY.length - 1) % STORY_AFTER.length];
  return text.replace(/\{name\}/g, name);
}
