import { useEffect, useRef, useState } from 'react';
import type { RevealConfig } from '../config';
import type { Gender } from '../types';
import { FlowerIcon, LockIcon, RocketIcon } from './icons';

interface MomPickerProps {
  config: RevealConfig;
  /** Back to the "pass it to mom" screen. */
  onBack: () => void;
  /** Called once mom has picked and confirmed. */
  onConfirm: (pick: Gender) => void;
}

/**
 * Mom's screen: choose a side, then confirm it.
 *
 * Two steps on purpose. Both choices are styled identically and nothing on
 * screen hints at the answer; the confirm button stays disabled for half a
 * second after the choice so a double tap cannot reveal anything by accident.
 *
 * Mounted only while it is on screen, so leaving and coming back always starts
 * again at step one.
 */
export function MomPicker({ config, onBack, onConfirm }: MomPickerProps) {
  const { labels, copy } = config;
  const [picked, setPicked] = useState<Gender | null>(null);
  const [armed, setArmed] = useState(false);
  const firstChoiceRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => firstChoiceRef.current?.focus(), 120);
    return () => window.clearTimeout(id);
  }, []);

  // `armed` only ever flips inside a timer, never during render, so the
  // confirm button cannot be live on the same tick the choice was made.
  useEffect(() => {
    if (!picked) return;
    const id = window.setTimeout(() => setArmed(true), 550);
    return () => window.clearTimeout(id);
  }, [picked]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const pick = (choice: Gender) => {
    setArmed(false);
    setPicked(choice);
  };

  return (
    <section className="screen screen-pick">
      <button className="back-btn" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {copy.backToVotes}
      </button>

      <div className="pick-card">
        {picked === null ? (
          <>
            <span className="pick-lock" aria-hidden="true">
              <LockIcon />
            </span>
            <h2>{copy.modalTitle}</h2>
            <p className="m-sub">{copy.modalBody}</p>
            <div className="choices">
              <button
                ref={firstChoiceRef}
                className="choice"
                type="button"
                onClick={() => pick('boy')}
              >
                <RocketIcon />
                {labels.boy}
              </button>
              <button className="choice" type="button" onClick={() => pick('girl')}>
                <FlowerIcon />
                {labels.girl}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>{copy.confirmTitle}</h2>
            <div className="confirm-pick">
              {picked === 'boy' ? <RocketIcon /> : <FlowerIcon />}
              <span>{labels[picked]}</span>
            </div>
            <p className="m-sub">{copy.confirmBody}</p>
            <div className="confirm-actions">
              <button className="btn" type="button" onClick={() => setPicked(null)}>
                {copy.confirmNo}
              </button>
              <button
                className="btn btn-primary"
                type="button"
                disabled={!armed}
                onClick={() => onConfirm(picked)}
              >
                {copy.confirmYes}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
