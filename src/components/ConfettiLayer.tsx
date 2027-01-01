import { useEffect, useRef } from 'react';
import { attachCanvas, pause, resizeCanvas, resume, reviveOrWipe, stop } from '../lib/confetti';

/** Mounts the single confetti canvas. Drawing is driven by lib/confetti. */
export function ConfettiLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    attachCanvas(ref.current);

    const onResize = () => resizeCanvas();
    // iOS stops requestAnimationFrame while the page is hidden. Pausing here
    // and resuming on the way back keeps the loop alive instead of freezing
    // the last frame on the canvas.
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pause();
      else resume();
    };
    const onPageHide = () => stop();

    // Any touch, key or focus after the page was suspended proves the page is
    // alive again: wipe a frame the loop left behind if it died while frozen.
    const onWake = () => reviveOrWipe();

    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pointerdown', onWake, { passive: true });
    window.addEventListener('touchstart', onWake, { passive: true });
    window.addEventListener('keydown', onWake);
    window.addEventListener('focus', onWake);
    window.addEventListener('pageshow', onWake);

    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pointerdown', onWake);
      window.removeEventListener('touchstart', onWake);
      window.removeEventListener('keydown', onWake);
      window.removeEventListener('focus', onWake);
      window.removeEventListener('pageshow', onWake);
      attachCanvas(null);
    };
  }, []);

  return <canvas ref={ref} className="fx" aria-hidden="true" />;
}
