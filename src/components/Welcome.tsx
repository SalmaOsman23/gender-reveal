import type { RevealConfig } from '../config';
import { FlowerIcon, RocketIcon } from './icons';

interface WelcomeProps {
  config: RevealConfig;
  onStart: () => void;
}

/** First screen: the title, the two illustrated cards, and the way in. */
export function Welcome({ config, onStart }: WelcomeProps) {
  const { labels } = config;

  return (
    <section className="screen screen-welcome">
      <div className="welcome-art" aria-hidden="true">
        <div className="art-card art-boy">
          <RocketIcon />
        </div>
        <div className="art-card art-girl">
          <FlowerIcon />
        </div>
        <div className="art-q">?</div>
      </div>

      <h1 className="title">
        <span className="tw-boy">{labels.boy}</span>
        <span className="tw-or">or</span>
        <span className="tw-girl">{labels.girl}?</span>
      </h1>
      <p className="sub">{config.tagline}</p>
      <button className="btn btn-primary" type="button" onClick={onStart}>
        {config.copy.welcomeCta}
      </button>
      <p className="hint">{config.copy.welcomeHint}</p>
    </section>
  );
}
