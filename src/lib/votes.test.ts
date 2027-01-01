import { describe, expect, it } from 'vitest';
import {
  MAX_NAME_LENGTH,
  addGuest,
  normalizeName,
  removeGuest,
  results,
  tally,
  undoLast,
} from './votes';
import type { Guest } from '../types';

const guest = (id: string, name: string, pick: 'boy' | 'girl'): Guest => ({ id, name, pick });

describe('normalizeName', () => {
  it('trims and collapses inner whitespace', () => {
    expect(normalizeName('  Mariam   Hassan  ')).toBe('Mariam Hassan');
  });

  it('caps the length', () => {
    expect(normalizeName('x'.repeat(50))).toHaveLength(MAX_NAME_LENGTH);
  });
});

describe('addGuest', () => {
  it('appends a guess without mutating the input', () => {
    const before: Guest[] = [];
    const outcome = addGuest(before, 'Omar', 'girl', 'id-1');

    expect(outcome).toEqual({ ok: true, guests: [guest('id-1', 'Omar', 'girl')] });
    expect(before).toHaveLength(0);
  });

  it('rejects an empty or whitespace-only name', () => {
    expect(addGuest([], '   ', 'boy')).toEqual({ ok: false, error: 'empty' });
  });

  it('rejects a duplicate name regardless of case or padding', () => {
    const existing = [guest('id-1', 'Mariam', 'boy')];
    expect(addGuest(existing, '  mariam ', 'girl')).toEqual({ ok: false, error: 'duplicate' });
  });

  it('allows two different people with different names', () => {
    const existing = [guest('id-1', 'Mariam', 'boy')];
    const outcome = addGuest(existing, 'Mariam H', 'girl', 'id-2');

    expect(outcome.ok).toBe(true);
    if (outcome.ok) expect(outcome.guests).toHaveLength(2);
  });
});

describe('removeGuest and undoLast', () => {
  const list = [guest('a', 'A', 'boy'), guest('b', 'B', 'girl'), guest('c', 'C', 'boy')];

  it('removes only the matching id', () => {
    expect(removeGuest(list, 'b').map((g) => g.id)).toEqual(['a', 'c']);
  });

  it('removes the last guess', () => {
    expect(undoLast(list).map((g) => g.id)).toEqual(['a', 'b']);
  });

  it('is safe on an empty list', () => {
    expect(undoLast([])).toEqual([]);
    expect(removeGuest([], 'nope')).toEqual([]);
  });
});

describe('tally', () => {
  it('counts each side and the total', () => {
    const counts = tally([
      guest('a', 'A', 'boy'),
      guest('b', 'B', 'girl'),
      guest('c', 'C', 'boy'),
    ]);

    expect(counts.boy).toBe(2);
    expect(counts.girl).toBe(1);
    expect(counts.total).toBe(3);
  });

  it('reports exact shares and rounded percentages', () => {
    const counts = tally([
      guest('a', 'A', 'boy'),
      guest('b', 'B', 'boy'),
      guest('c', 'C', 'girl'),
    ]);

    expect(counts.boyShare).toBeCloseTo(2 / 3);
    expect(counts.boyPercent).toBe(67);
    expect(counts.girlPercent).toBe(33);
  });

  it('is zero-safe with no guesses', () => {
    expect(tally([])).toMatchObject({ boy: 0, girl: 0, total: 0, boyShare: 0, girlShare: 0 });
  });
});

describe('results', () => {
  const list = [
    guest('a', 'A', 'boy'),
    guest('b', 'B', 'girl'),
    guest('c', 'C', 'boy'),
  ];

  it('splits the room around the real answer', () => {
    const outcome = results(list, 'boy');

    expect(outcome.right.map((g) => g.id)).toEqual(['a', 'c']);
    expect(outcome.wrong.map((g) => g.id)).toEqual(['b']);
    expect(outcome.correctCount).toBe(2);
    expect(outcome.total).toBe(3);
  });

  it('handles nobody being right', () => {
    const outcome = results([guest('a', 'A', 'girl')], 'boy');
    expect(outcome.correctCount).toBe(0);
    expect(outcome.wrong).toHaveLength(1);
  });

  it('handles an empty room', () => {
    expect(results([], 'girl')).toEqual({ right: [], wrong: [], total: 0, correctCount: 0 });
  });
});
