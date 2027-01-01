/**
 * The whole vote model: pure functions over an immutable guest list.
 * No React, no DOM, no storage here, which is why it is the part that is tested.
 */
import type { Gender, Guest, Results, Tally } from '../types';

/** Long names break the chip layout, so they are cut here rather than in the UI. */
export const MAX_NAME_LENGTH = 18;

export type AddError = 'empty' | 'duplicate';

export type AddOutcome = { ok: true; guests: Guest[] } | { ok: false; error: AddError };

/** Falls back for browsers without crypto.randomUUID (older Safari, http origins). */
export function createId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID();
  return Math.random().toString(36).slice(2, 10);
}

/** Trims, collapses inner whitespace, and caps the length. */
export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
}

/**
 * Adds a guess. Names are compared case-insensitively so "Mariam" and "mariam"
 * cannot both get in, and the input array is never mutated.
 */
export function addGuest(
  guests: Guest[],
  rawName: string,
  pick: Gender,
  id: string = createId(),
): AddOutcome {
  const name = normalizeName(rawName);
  if (!name) return { ok: false, error: 'empty' };

  const taken = guests.some((guest) => guest.name.toLowerCase() === name.toLowerCase());
  if (taken) return { ok: false, error: 'duplicate' };

  return { ok: true, guests: [...guests, { id, name, pick }] };
}

export function removeGuest(guests: Guest[], id: string): Guest[] {
  return guests.filter((guest) => guest.id !== id);
}

export function undoLast(guests: Guest[]): Guest[] {
  return guests.slice(0, -1);
}

export function tally(guests: Guest[]): Tally {
  const boy = guests.filter((guest) => guest.pick === 'boy').length;
  const total = guests.length;
  const girl = total - boy;
  const share = (count: number) => (total === 0 ? 0 : count / total);

  return {
    boy,
    girl,
    total,
    boyShare: share(boy),
    girlShare: share(girl),
    boyPercent: Math.round(share(boy) * 100),
    girlPercent: Math.round(share(girl) * 100),
  };
}

export function results(guests: Guest[], actual: Gender): Results {
  const right = guests.filter((guest) => guest.pick === actual);
  const wrong = guests.filter((guest) => guest.pick !== actual);

  return { right, wrong, total: guests.length, correctCount: right.length };
}
