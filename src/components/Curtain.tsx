/**
 * The full-screen wipe that covers a stage change. App drives it in three
 * phases: `in` sweeps the panel up over the current screen, `out` carries it
 * on and off the top, `idle` parks it below the fold.
 *
 * It exists so moving between screens reads as one motion instead of a cut,
 * and so the handover to mom gets a beat of its own.
 */
export type CurtainPhase = 'idle' | 'in' | 'out';

interface CurtainProps {
  phase: CurtainPhase;
  label: string;
}

export function Curtain({ phase, label }: CurtainProps) {
  const className =
    phase === 'in' ? 'curtain is-in' : phase === 'out' ? 'curtain is-out' : 'curtain';

  return (
    <div className={className} aria-hidden="true">
      <span className="curtain-mark">{label}</span>
    </div>
  );
}
