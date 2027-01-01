import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { RevealConfig } from '../config';
import type { Gender } from '../types';
import type { AddError } from '../lib/votes';
import { FlowerIcon, RocketIcon } from './icons';

interface GuestEntryProps {
  config: RevealConfig;
  /**
   * Returns an error code when the guess was rejected, null when it landed.
   * `anchor` is where the tap happened, so the confetti can pop from the button.
   */
  onAdd: (name: string, pick: Gender, anchor?: { x: number; y: number }) => AddError | null;
}

const ERROR_COPY: Record<AddError, 'errorEmptyName' | 'errorDuplicate'> = {
  empty: 'errorEmptyName',
  duplicate: 'errorDuplicate',
};

/**
 * Name field plus the two big choices. Keys 1 and 2 vote without leaving the
 * keyboard; Enter moves focus to the choices rather than guessing for the guest.
 */
export function GuestEntry({ config, onAdd }: GuestEntryProps) {
  const { labels, copy } = config;
  const [name, setName] = useState('');
  const [error, setError] = useState<AddError | null>(null);
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef(name);

  useEffect(() => {
    nameRef.current = name;
  }, [name]);

  const reject = (code: AddError) => {
    setError(code);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 460);
    inputRef.current?.focus();
  };

  const submit = (pick: Gender, anchor?: { x: number; y: number }) => {
    const problem = onAdd(nameRef.current, pick, anchor);
    if (problem) {
      reject(problem);
      return;
    }
    setError(null);
    setName('');
    inputRef.current?.focus();
  };

  // Keys 1 and 2 vote without leaving the keyboard.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === '1') {
        event.preventDefault();
        submit('boy');
      } else if (event.key === '2') {
        event.preventDefault();
        submit('girl');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const onNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (!name.trim()) {
      reject('empty');
      return;
    }
    // Enter never guesses for the guest: it moves to the two choices.
    document.getElementById('pick-boy')?.focus();
  };

  return (
    <div className="card entry-card">
      <label className="card-label" htmlFor="guest-name">
        {copy.nameLabel}
      </label>
      <input
        id="guest-name"
        ref={inputRef}
        className={shaking ? 'shake' : undefined}
        type="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={18}
        placeholder={copy.namePlaceholder}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (error) setError(null);
        }}
        onKeyDown={onNameKeyDown}
        autoFocus
      />

      <div className="picks">
        <button
          className="pick pick-boy"
          id="pick-boy"
          type="button"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            submit('boy', { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
          }}
        >
          <kbd>1</kbd>
          <RocketIcon />
          {labels.boy}
        </button>
        <button
          className="pick pick-girl"
          id="pick-girl"
          type="button"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            submit('girl', { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
          }}
        >
          <kbd>2</kbd>
          <FlowerIcon />
          {labels.girl}
        </button>
      </div>

      {error ? (
        <p className="entry-error" role="alert">
          {copy[ERROR_COPY[error]]}
        </p>
      ) : (
        <p className="hint">{copy.entryHint}</p>
      )}
    </div>
  );
}
