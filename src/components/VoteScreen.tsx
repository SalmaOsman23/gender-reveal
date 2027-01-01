import type { RevealConfig } from '../config';
import type { Gender, Guest, Tally } from '../types';
import type { AddError } from '../lib/votes';
import { GuestEntry } from './GuestEntry';
import { TallyPanel } from './TallyPanel';

interface VoteScreenProps {
  config: RevealConfig;
  guests: Guest[];
  counts: Tally;
  onAdd: (name: string, pick: Gender, anchor?: { x: number; y: number }) => AddError | null;
  onRemove: (id: string) => void;
  onUndo: () => void;
  onToMom: () => void;
}

/**
 * The room's screen: the running split, the name + guess entry, the list of
 * guesses so far, and the hand-off to mom once everyone has had a turn.
 */
export function VoteScreen({ config, guests, counts, onAdd, onRemove, onUndo, onToMom }: VoteScreenProps) {
  const { copy, labels } = config;

  return (
    <section className="screen screen-vote">
      <div className="vote-head">
        <h2 className="vote-title">{copy.voteTitle}</h2>
        <div className="split">
          <div className="split-bar" aria-hidden="true">
            <div className="split-fill split-boy" style={{ width: `${counts.boyShare * 100}%` }} />
            <div className="split-fill split-girl" style={{ width: `${counts.girlShare * 100}%` }} />
          </div>
          <div className="split-legend">
            <span className="lg lg-boy">
              <i className="dot" />
              {labels.boy} {counts.boy}
            </span>
            <span className="lg lg-girl">
              <i className="dot" />
              {labels.girl} {counts.girl}
            </span>
          </div>
        </div>
      </div>

      <div className="vote-body">
        <GuestEntry config={config} onAdd={onAdd} />
        <TallyPanel config={config} guests={guests} counts={counts} onRemove={onRemove} onUndo={onUndo} />
      </div>

      <div className="vote-foot">
        {/* The handoff is the main action of this screen, so it is a labelled
            button with a sub-line rather than a discreet control. */}
        <button
          className="btn btn-mom"
          type="button"
          onClick={onToMom}
          disabled={counts.total === 0}
        >
          <span className="btn-mom-label">{copy.toMomTitle}</span>
          <span className="btn-mom-sub">{copy.toMomSub}</span>
        </button>
      </div>
      {counts.total === 0 && <p className="hint">{copy.needVote}</p>}
    </section>
  );
}
