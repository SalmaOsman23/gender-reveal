/**
 * ---------------------------------------------------------------------------
 * THE ONLY FILE YOU NEED TO EDIT TO REUSE THIS APP
 * ---------------------------------------------------------------------------
 * Everything a host would want to change lives here: the wording, the two
 * labels, the palette, the mom button, and whether sound is on.
 *
 * Templates in `copy` use {placeholders} filled by `format()` in lib/format.ts.
 * Colours are plain CSS colour strings and are pushed into CSS variables by App.
 */
import type { Gender } from './types';

export interface GenderTheme {
  /** Main fill: the vote button, the bar segment, the reveal background. */
  accent: string;
  /** Darker shade for text on cream. */
  deep: string;
  /** Pale tint for card backgrounds. */
  soft: string;
  /** Vivid light shade at the top of the reveal gradient. */
  glow: string;
}

export interface RevealConfig {
  eventTitle: string;
  tagline: string;
  /** What each answer is called on screen. */
  labels: Record<Gender, string>;
  /** The big word on the celebration screen. */
  headlines: Record<Gender, string>;
  /** Who holds the answer. Used for the corner control and the gate screen. */
  momName: string;
  sound: {
    enabled: boolean;
    /** 0..1 */
    volume: number;
  };
  colors: {
    ink: string;
    inkSoft: string;
    cream: string;
    paper: string;
    yellow: string;
    boy: GenderTheme;
    girl: GenderTheme;
  };
  copy: {
    welcomeCta: string;
    welcomeHint: string;
    voteTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    entryHint: string;
    tallyTitle: string;
    undo: string;
    emptyTally: string;
    toMomTitle: string;
    toMomSub: string;
    needVote: string;
    momTitle: string;
    momBody: string;
    momButton: string;
    momOpenTitle: string;
    momOpenSub: string;
    backToVotes: string;
    momCountOne: string;
    momCountMany: string;
    modalTitle: string;
    modalBody: string;
    confirmTitle: string;
    confirmBody: string;
    confirmYes: string;
    confirmNo: string;
    revealLine: string;
    resultsCta: string;
    rightLabel: string;
    wrongLabel: string;
    resultsSummary: string;
    nobodyRight: string;
    everyoneRight: string;
    againCta: string;
    resetCta: string;
    resetConfirm: string;
    errorEmptyName: string;
    errorDuplicate: string;
    soundOn: string;
    soundOff: string;
  };
}

export const config: RevealConfig = {
  eventTitle: 'Boy or Girl?',
  tagline: 'Everyone saves a guess, then mom tells us the truth. No hints, no peeking.',
  labels: { boy: 'Boy', girl: 'Girl' },
  headlines: { boy: 'Boy!', girl: 'Girl!' },
  momName: 'Mom',
  sound: { enabled: true, volume: 0.85 },
  colors: {
    ink: '#241C36',
    inkSoft: '#5A5170',
    cream: '#FFF7EC',
    paper: '#FFFFFF',
    yellow: '#FFC93C',
    boy: { accent: '#37A6EE', deep: '#1673B8', soft: '#D6ECFF', glow: '#49B4F7' },
    girl: { accent: '#FF5C8A', deep: '#D6316A', soft: '#FFD9E4', glow: '#FF7FAE' },
  },
  copy: {
    welcomeCta: "Let's start",
    welcomeHint: 'One screen, passed around the room, one guess each.',
    voteTitle: "What's your guess?",
    nameLabel: 'Your name',
    namePlaceholder: 'Type your name',
    entryHint: 'Type your name, then tap your guess. Keys 1 and 2 work too.',
    tallyTitle: 'Guesses so far',
    undo: 'Undo last',
    emptyTally: 'No guesses yet. Who is going first?',
    toMomTitle: "Mom's turn",
    toMomSub: 'Hand the screen to mom',
    needVote: 'At least one guess first.',
    momTitle: 'The moment of truth',
    momBody: 'Hand the screen to mom. Nobody else looks at it from here.',
    momButton: 'Mom',
    momOpenTitle: "I'm the mom",
    momOpenSub: "Let's reveal the gender",
    backToVotes: 'Back to the votes',
    momCountOne: '1 guess in',
    momCountMany: '{n} guesses in',
    modalTitle: 'Which is it?',
    modalBody: 'Nobody can see the screen but you.',
    confirmTitle: 'Are you sure?',
    confirmBody: 'This is what everyone will see.',
    confirmYes: 'Yes, show it',
    confirmNo: 'No, go back',
    revealLine: 'Congratulations!',
    resultsCta: 'Who got it right?',
    rightLabel: 'Got it right ({n})',
    wrongLabel: 'Guessed wrong ({n})',
    resultsSummary: '{right} of {total} got it right',
    nobodyRight: 'Nobody got it right!',
    everyoneRight: 'Everyone got it right!',
    againCta: 'More guesses',
    resetCta: 'Start over',
    resetConfirm: 'Tap again to clear',
    errorEmptyName: 'Type your name first.',
    errorDuplicate: 'That name is already in. If it is someone else, add a letter.',
    soundOn: 'Mute sound',
    soundOff: 'Unmute sound',
  },
};
