import { useEffect, useMemo } from 'react';
import type { RevealConfig } from '../config';
import type { Gender } from '../types';
import type { SoundEngine } from '../lib/sound';
import { burst, palette, rain, stop } from '../lib/confetti';
import { createRandom } from '../lib/seededRandom';
import {
  BallIcon,
  BoltIcon,
  CloudIcon,
  FlowerIcon,
  HeartIcon,
  RocketIcon,
  SparkleIcon,
  StarIcon,
} from './icons';

interface RevealProps {
  config: RevealConfig;
  result: Gender;
  sound: SoundEngine;
  onNext: () => void;
}

const ICONS = {
  boy: [RocketIcon, StarIcon, BoltIcon, BallIcon, CloudIcon, SparkleIcon],
  girl: [HeartIcon, FlowerIcon, SparkleIcon, StarIcon, CloudIcon, HeartIcon],
};

interface Floater {
  id: number;
  Icon: (typeof ICONS)['boy'][number];
  left: number;
  size: number;
  duration: number;
  delay: number;
}

/** Full-screen celebration. Boy and girl get different colours, icons and music. */
export function Reveal({ config, result, sound, onNext }: RevealProps) {
  // Seeded so the render stays pure: same result, same scatter every time.
  const floaters = useMemo<Floater[]>(() => {
    const icons = ICONS[result];
    const random = createRandom(result === 'boy' ? 1 : 2);
    return Array.from({ length: 16 }, (_, index) => ({
      id: index,
      Icon: icons[Math.floor(random() * icons.length)],
      left: random() * 94,
      size: 26 + random() * 44,
      duration: 6 + random() * 5,
      delay: random() * 2.4,
    }));
  }, [result]);

  useEffect(() => {
    const colors = palette(result);
    sound.reveal(result);

    burst(window.innerWidth * 0.5, window.innerHeight * 0.52, {
      colors,
      count: 110,
      power: 1150,
      spread: 2.5,
      size: 11,
    });
    rain(colors, 90);

    const timers = [
      window.setTimeout(() => {
        burst(window.innerWidth * 0.1, window.innerHeight * 0.95, {
          colors,
          count: 70,
          power: 1250,
          spread: 1,
          size: 10,
        });
      }, 170),
      window.setTimeout(() => {
        burst(window.innerWidth * 0.9, window.innerHeight * 0.95, {
          colors,
          count: 70,
          power: 1250,
          spread: 1,
          size: 10,
        });
      }, 300),
      window.setTimeout(() => rain(colors, 70), 1500),
      window.setTimeout(() => rain(colors, 50), 3000),
    ];

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      // Leaving the reveal ends the celebration; nothing keeps falling over
      // the results screen.
      stop();
    };
  }, [result, sound]);

  return (
    <section className={`screen screen-reveal theme-${result}`}>
      <div className="rays" aria-hidden="true" />
      <div className="floaters" aria-hidden="true">
        {floaters.map(({ id, Icon, left, size, duration, delay }) => (
          <div
            key={id}
            className="floater"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          >
            <Icon />
          </div>
        ))}
      </div>

      <h2 className="reveal-word">{config.headlines[result]}</h2>
      <p className="reveal-sub">{config.copy.revealLine}</p>

      <div className="reveal-actions">
        <button className="btn btn-ghost" type="button" onClick={onNext}>
          {config.copy.resultsCta}
        </button>
      </div>
    </section>
  );
}
