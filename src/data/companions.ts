export type CompanionId = 'ren' | 'aoi' | 'miko';
export type HairStyle = 'spiky' | 'long' | 'buns';

export interface Lines {
  greet: string[];
  correct: string[];
  /** `{n}` is replaced by the combo count. */
  combo: string[];
  hint: string[];
  reveal: string[];
  comeback: string[];
  episode: string[];
  rest: string[];
}

export interface CompanionDef {
  id: CompanionId;
  name: string;
  title: string;
  vibe: string;
  /** Name of the attack that plays every few answers. */
  move: string;
  accent: string;
  hair: string;
  eyes: string;
  skin: string;
  style: HairStyle;
  lines: Lines;
}

/** Original characters made for this app. */
export const COMPANIONS: CompanionDef[] = [
  {
    id: 'ren',
    name: 'Ren',
    title: 'The Hothead',
    vibe: 'Loud, loyal and always up for one more round.',
    move: 'Blaze Cutter',
    accent: '#ee4226',
    hair: '#e2572b',
    eyes: '#c9820a',
    skin: '#f1c49c',
    style: 'spiky',
    lines: {
      greet: ["Finally! Warm-up's over. Let's train.", "You're here! I saved the good ones for you."],
      correct: ['Clean hit!', "That's the stuff!", 'Boom. Next.', 'Nailed it.', 'Too easy for you.', 'Right on target!'],
      combo: ["{n} in a row! Don't stop now!", "Combo ×{n}! You're on fire!"],
      hint: ['Close. Try it this way:', 'Hold up. Think about this:', "Not yet. Here's a tip:"],
      reveal: ["That one's tricky. Watch how it works.", 'No sweat, I missed this kind too. Look:'],
      comeback: ['Revenge complete!', "Told you you'd get it back."],
      episode: ['Episode clear! That was awesome.', 'Another one down. We make a good team.'],
      rest: ['Even I need a breather. Stretch, grab some water, then come back swinging.'],
    },
  },
  {
    id: 'aoi',
    name: 'Aoi',
    title: 'The Strategist',
    vibe: 'Calm, precise and quietly funny.',
    move: 'Tidal Arrow',
    accent: '#2563d9',
    hair: '#2b3a8f',
    eyes: '#12a3a8',
    skin: '#f6dcc6',
    style: 'long',
    lines: {
      greet: ['Good timing. I saved you a seat.', "Ready when you are. There's no rush."],
      correct: ['Precise.', 'Exactly right.', 'Well reasoned.', 'Smooth.', 'As expected of you.', 'Correct. Nicely done.'],
      combo: ["{n} in a row. I'm keeping count.", 'A streak of {n}. Impressive focus.'],
      hint: ['Not quite. Consider this:', "Let's slow down for a second:", 'Almost. A small clue:'],
      reveal: ["This one trips up a lot of people. Here's the method.", "Let's walk through it together."],
      comeback: ['You remembered. Excellent.', "That's how it sticks for good."],
      episode: ['Episode complete. A tidy piece of work.', 'Done. I knew you had it.'],
      rest: ['Rest is part of training. Take five, then find me here.'],
    },
  },
  {
    id: 'miko',
    name: 'Miko',
    title: 'The Inventor',
    vibe: 'Cheerful tinkerer with a gadget for everything.',
    move: 'Volt Wrench',
    accent: '#d62f7c',
    hair: '#f27aa9',
    eyes: '#7b3fd1',
    skin: '#c98e68',
    style: 'buns',
    lines: {
      greet: ['You made it! My gadgets missed you.', 'Hi hi! Ready to crack some questions?'],
      correct: ['Ding ding ding!', 'Yes! Brain power!', 'Ooh, nice one!', "That's a keeper!", 'Genius alert!', 'Spot on!'],
      combo: ['{n} in a row! My combo meter is beeping!', 'Combo ×{n}! The meter is off the chart!'],
      hint: ['Not yet! Try this:', 'Hmm, let me tinker... here:', 'So close! Clue time:'],
      reveal: ["This one's sneaky. Let me show you the trick!", 'No worries! Check out how it works:'],
      comeback: ['You got it this time! High five!', "Second time's the charm!"],
      episode: ['Episode clear! I knew my lucky wrench was working.', 'We did it! Logging this one in my notebook.'],
      rest: ['Break time! Wiggle your arms, sip some water, then come find me.'],
    },
  },
];

export const COMPANION_BY_ID = Object.fromEntries(COMPANIONS.map((c) => [c.id, c])) as Record<
  CompanionId,
  CompanionDef
>;

export const HAIR_COLOURS = ['#e2572b', '#2b3a8f', '#f27aa9', '#2a2530', '#7a4a2a', '#e8c64a', '#3fa66b', '#8b5fd6', '#dfe3ea'];
export const SKIN_TONES = ['#f6dcc6', '#f1c49c', '#dba878', '#c98e68', '#9a6644', '#6f452c'];
