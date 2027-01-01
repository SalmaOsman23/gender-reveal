import { useEffect, useRef, useState } from 'react';
import type { SoundEngine } from '../lib/sound';

interface CountdownProps {
  sound: SoundEngine;
  onDone: () => void;
}

/**
 * 3, 2, 1 with a blip each, then it hands over to the reveal. Nothing else on
 * screen. About 2.3s in total, deliberately uninterruptible because the room
 * is watching it.
 */
export function Countdown({ sound, onDone }: CountdownProps) {
  const [count, setCount] = useState(3);
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    sound.beep(3);
    let value = 3;
    const id = window.setInterval(() => {
      value -= 1;
      if (value <= 0) {
        window.clearInterval(id);
        doneRef.current();
        return;
      }
      setCount(value);
      sound.beep(value);
    }, 760);
    return () => window.clearInterval(id);
  }, [sound]);

  return (
    <section className="screen screen-countdown">
      {/* key={count} restarts the pop animation on every tick */}
      <div className="cd-num" key={count}>
        {count}
      </div>
    </section>
  );
}
