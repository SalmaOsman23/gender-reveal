import type { RevealConfig } from '../config';
import type { Guest, Tally } from '../types';

interface TallyPanelProps {
  config: RevealConfig;
  guests: Guest[];
  counts: Tally;
  onRemove: (id: string) => void;
  onUndo: () => void;
}

/** The running list of guesses, with a way to take a wrong entry back out. */
export function TallyPanel({ config, guests, counts, onRemove, onUndo }: TallyPanelProps) {
  const { copy, labels } = config;

  return (
    <div className="card tally-card">
      <div className="guests-head">
        <span className="card-label">{copy.tallyTitle}</span>
        <button className="link-btn" type="button" onClick={onUndo} disabled={counts.total === 0}>
          {copy.undo}
        </button>
      </div>

      <ul className="guest-list">
        {guests.map((guest) => (
          <li key={guest.id} className={`guest guest-${guest.pick}`}>
            <i className="gdot" aria-hidden="true" />
            <span className="gname" dir="auto">
              {guest.name}
            </span>
            <button
              className="gdel"
              type="button"
              aria-label={`Remove ${guest.name}`}
              onClick={() => onRemove(guest.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {counts.total === 0 && <p className="empty">{copy.emptyTally}</p>}

      <p className="sr-only" aria-live="polite">
        {labels.boy}: {counts.boy}, {labels.girl}: {counts.girl}
      </p>
    </div>
  );
}
