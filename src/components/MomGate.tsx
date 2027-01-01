import type { RevealConfig } from '../config';
import { format } from '../lib/format';
import { LockIcon } from './icons';

interface MomGateProps {
  config: RevealConfig;
  guestCount: number;
  /** Opens mom's picker. */
  onOpen: () => void;
  /** Back to the votes, in case someone still needs to guess. */
  onBack: () => void;
}

/**
 * The handover screen: a full screen with nothing on it but the count, so the
 * votes are off screen while the device changes hands. The way in is a
 * labelled button, not a hidden control.
 */
export function MomGate({ config, guestCount, onOpen, onBack }: MomGateProps) {
  const { copy } = config;
  const countLabel = format(guestCount === 1 ? copy.momCountOne : copy.momCountMany, { n: guestCount });

  return (
    <section className="screen screen-mom">
      <div className="mom-card">
        <div className="mom-lock" aria-hidden="true">
          <LockIcon />
        </div>
        <h2>{copy.momTitle}</h2>
        <p>{copy.momBody}</p>
        <span className="mom-count">{countLabel}</span>
      </div>

      <button className="back-btn" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> {copy.backToVotes}
      </button>

      {/* Same two-line control as the vote screen's handoff button. */}
      <button className="btn btn-mom" type="button" onClick={onOpen}>
        <span className="btn-mom-label">{copy.momOpenTitle}</span>
        <span className="btn-mom-sub">{copy.momOpenSub}</span>
      </button>
    </section>
  );
}
