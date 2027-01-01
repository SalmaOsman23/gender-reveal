/** The two possible answers. Everything else in the app is keyed off this. */
export type Gender = 'boy' | 'girl';

/** One guest's guess. `id` is only used to remove the right chip from the list. */
export interface Guest {
  id: string;
  name: string;
  pick: Gender;
}

/** Vote counts plus the shares the tally bar is drawn from. */
export interface Tally {
  boy: number;
  girl: number;
  total: number;
  /** 0..1, exact, used for the bar widths. */
  boyShare: number;
  girlShare: number;
  /** Rounded for display. */
  boyPercent: number;
  girlPercent: number;
}

/** The split after mom has told us the answer. */
export interface Results {
  right: Guest[];
  wrong: Guest[];
  total: number;
  correctCount: number;
}

/** The screens the app moves through, in order. */
export type Stage = 'welcome' | 'vote' | 'mom' | 'pick' | 'countdown' | 'reveal' | 'results';
