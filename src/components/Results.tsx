import { useEffect, useRef, useState } from 'react';
import type { RevealConfig } from '../config';
import type { Gender, Results as ResultsModel } from '../types';
import type { SoundEngine } from '../lib/sound';
import { format } from '../lib/format';

interface ResultsProps {
  config: RevealConfig;
  result: Gender;
  outcome: ResultsModel;
  sound: SoundEngine;
  onAgain: () => void;
  onReset: () => void;
}

/**
 * Who got it right. "More guesses" goes back to voting with the list intact;
 * "Start over" clears everything, but only after a second confirming tap.
 */
export function Results({ config, result, outcome, sound, onAgain, onReset }: ResultsProps) {
  const { copy } = config;
  const [confirmingReset, setConfirmingReset] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    sound.cheer();
    return () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, [sound]);

  const summary =
    outcome.total === 0
      ? ''
      : outcome.correctCount === 0
        ? copy.nobodyRight
        : outcome.correctCount === outcome.total
          ? copy.everyoneRight
          : format(copy.resultsSummary, { right: outcome.correctCount, total: outcome.total });

  const handleReset = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      resetTimer.current = window.setTimeout(() => setConfirmingReset(false), 3200);
      return;
    }
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    setConfirmingReset(false);
    onReset();
  };

  return (
    <section className="screen screen-results">
      <div className="res-card">
        <div className="res-head">
          <h2 className={`res-title res-${result}`}>{config.headlines[result]}</h2>
          <p className="res-sub">{summary}</p>
        </div>

        <div className="res-block">
          <span className="res-label">{format(copy.rightLabel, { n: outcome.correctCount })}</span>
          <ul className="res-list">
            {outcome.right.map((guest) => (
              <li key={guest.id} className="res-chip res-chip-win" dir="auto">
                {guest.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="res-block">
          <span className="res-label">{format(copy.wrongLabel, { n: outcome.wrong.length })}</span>
          <ul className="res-list">
            {outcome.wrong.map((guest) => (
              <li key={guest.id} className="res-chip res-chip-lose" dir="auto">
                {guest.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="res-actions">
          <button className="btn" type="button" onClick={onAgain}>
            {copy.againCta}
          </button>
          <button className="btn btn-primary" type="button" onClick={handleReset}>
            {confirmingReset ? copy.resetConfirm : copy.resetCta}
          </button>
        </div>
      </div>
    </section>
  );
}
