import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RevealConfig } from './config';
import type { Gender, Guest, Stage } from './types';
import { addGuest, removeGuest, results as computeResults, tally, undoLast } from './lib/votes';
import type { AddError } from './lib/votes';
import { SoundEngine } from './lib/sound';
import { burst, palette } from './lib/confetti';
import { Welcome } from './components/Welcome';
import { VoteScreen } from './components/VoteScreen';
import { MomGate } from './components/MomGate';
import { MomPicker } from './components/MomPicker';
import { Countdown } from './components/Countdown';
import { Reveal } from './components/Reveal';
import { Results } from './components/Results';
import { ConfettiLayer } from './components/ConfettiLayer';
import { Curtain } from './components/Curtain';
import type { CurtainPhase } from './components/Curtain';
import { SoundOffIcon, SoundOnIcon } from './components/icons';

interface AppProps {
  config: RevealConfig;
}

const STORAGE_KEY = 'gender-reveal:guests';

/** How long each half of the screen wipe takes, in ms. */
const CURTAIN_IN = 380;
const CURTAIN_OUT = 420;

/** Votes survive an accidental refresh. Bad or missing storage just means empty. */
function loadGuests(): Guest[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Guest => {
      if (typeof item !== 'object' || item === null) return false;
      const candidate = item as Partial<Guest>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.name === 'string' &&
        (candidate.pick === 'boy' || candidate.pick === 'girl')
      );
    });
  } catch {
    return [];
  }
}

function saveGuests(guests: Guest[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
  } catch {
    /* private mode, or storage disabled: the party still works, it just forgets */
  }
}

/** Pushes the config palette into CSS variables so styles.css stays static. */
function applyTheme(config: RevealConfig): void {
  const style = document.documentElement.style;
  const { colors } = config;
  style.setProperty('--ink', colors.ink);
  style.setProperty('--ink-soft', colors.inkSoft);
  style.setProperty('--cream', colors.cream);
  style.setProperty('--paper', colors.paper);
  style.setProperty('--yellow', colors.yellow);
  for (const pick of ['boy', 'girl'] as const) {
    style.setProperty(`--${pick}-accent`, colors[pick].accent);
    style.setProperty(`--${pick}-deep`, colors[pick].deep);
    style.setProperty(`--${pick}-soft`, colors[pick].soft);
    style.setProperty(`--${pick}-glow`, colors[pick].glow);
  }
}

/**
 * The whole app: holds the guest list, the current stage, and the transition
 * between stages. Every screen below is a pure function of those three things
 * plus the config, so there is no state hidden inside the screens.
 *
 * The vote list is the only thing that survives a refresh (localStorage); the
 * stage always restarts at the welcome screen.
 */
export function App({ config }: AppProps) {
  const [stage, setStage] = useState<Stage>('welcome');
  const [guests, setGuests] = useState<Guest[]>(loadGuests);
  const [result, setResult] = useState<Gender | null>(null);
  const [muted, setMuted] = useState(!config.sound.enabled);
  const [curtain, setCurtain] = useState<CurtainPhase>('idle');
  const timers = useRef<number[]>([]);

  const sound = useMemo(() => new SoundEngine(config.sound), [config]);
  const counts = useMemo(() => tally(guests), [guests]);
  const outcome = useMemo(() => (result ? computeResults(guests, result) : null), [guests, result]);
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    applyTheme(config);
    document.title = config.eventTitle;
  }, [config]);

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted, sound]);

  useEffect(() => {
    saveGuests(guests);
  }, [guests]);

  // iOS only starts audio inside a user gesture. The first touch of any kind
  // opens the context; every later call just resumes it.
  useEffect(() => {
    const unlock = () => sound.unlock();
    const options: AddEventListenerOptions = { once: true, passive: true };
    document.addEventListener('pointerdown', unlock, options);
    document.addEventListener('touchstart', unlock, options);
    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
  }, [sound]);

  // Timers outlive a stage change, so they are cleared only on unmount.
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  /**
   * Moves to another stage behind the wipe. A second tap while the curtain is
   * moving is ignored, so a fast double click cannot skip a step. Reduced
   * motion users get the plain swap.
   */
  const goTo = useCallback(
    (next: Stage) => {
      if (reducedMotion) {
        setStage(next);
        return;
      }
      if (curtain !== 'idle') return;

      sound.whoosh();
      setCurtain('in');
      timers.current.push(
        window.setTimeout(() => {
          setStage(next);
          setCurtain('out');
          timers.current.push(window.setTimeout(() => setCurtain('idle'), CURTAIN_OUT));
        }, CURTAIN_IN),
      );
    },
    [curtain, reducedMotion, sound],
  );

  const handleAdd = useCallback(
    (name: string, pick: Gender, anchor?: { x: number; y: number }): AddError | null => {
      const attempt = addGuest(guests, name, pick);
      if (!attempt.ok) return attempt.error;

      setGuests(attempt.guests);
      sound.vote(pick);
      if (anchor) {
        burst(anchor.x, anchor.y, { colors: palette(pick), count: 24, power: 480, size: 7 });
      }
      return null;
    },
    [guests, sound],
  );

  const handleRemove = useCallback(
    (id: string) => {
      setGuests((current) => removeGuest(current, id));
      sound.undo();
    },
    [sound],
  );

  const handleUndo = useCallback(() => {
    setGuests((current) => undoLast(current));
    sound.undo();
  }, [sound]);

  const handleConfirm = useCallback(
    (pick: Gender) => {
      setResult(pick);
      sound.pick();
      goTo('countdown');
    },
    [goTo, sound],
  );

  const handleReset = useCallback(() => {
    setGuests([]);
    setResult(null);
    goTo('welcome');
  }, [goTo]);

  return (
    <div className="app">
      <div className="bg" aria-hidden="true">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>
      <ConfettiLayer />

      <div className="topbar">
        <button
          className="icon-btn"
          type="button"
          aria-label={muted ? config.copy.soundOff : config.copy.soundOn}
          onClick={() => {
            setMuted((value) => {
              const next = !value;
              if (!next) sound.pop();
              return next;
            });
          }}
        >
          {muted ? <SoundOffIcon /> : <SoundOnIcon />}
        </button>
      </div>

      <main>
        {stage === 'welcome' && (
          <Welcome
            config={config}
            onStart={() => {
              sound.unlock();
              sound.click();
              goTo('vote');
            }}
          />
        )}

        {stage === 'vote' && (
          <VoteScreen
            config={config}
            guests={guests}
            counts={counts}
            onAdd={handleAdd}
            onRemove={handleRemove}
            onUndo={handleUndo}
            onToMom={() => {
              sound.click();
              goTo('mom');
            }}
          />
        )}

        {stage === 'mom' && (
          <MomGate
            config={config}
            guestCount={counts.total}
            onOpen={() => {
              sound.click();
              goTo('pick');
            }}
            onBack={() => {
              sound.click();
              goTo('vote');
            }}
          />
        )}

        {stage === 'pick' && (
          <MomPicker
            config={config}
            onBack={() => {
              sound.click();
              goTo('mom');
            }}
            onConfirm={handleConfirm}
          />
        )}

        {/* No wipe into the reveal: the confetti burst is the transition. */}
        {stage === 'countdown' && (
          <Countdown sound={sound} onDone={() => setStage('reveal')} />
        )}

        {stage === 'reveal' && result && (
          <Reveal config={config} result={result} sound={sound} onNext={() => goTo('results')} />
        )}

        {stage === 'results' && result && outcome && (
          <Results
            config={config}
            result={result}
            outcome={outcome}
            sound={sound}
            onAgain={() => {
              setResult(null);
              sound.click();
              goTo('vote');
            }}
            onReset={handleReset}
          />
        )}
      </main>

      <Curtain phase={curtain} label={config.eventTitle} />
    </div>
  );
}
