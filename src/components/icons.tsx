/** Inline SVG icons. No icon package, no network requests. */
interface IconProps {
  className?: string;
}

/** Inline icon used for the boy side. */
export function RocketIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="#241C36" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M32 5c6.6 5.2 10 12.8 10 21v18H22V26C22 17.8 25.4 10.2 32 5Z" fill="#fff" />
      <circle cx="32" cy="24" r="5.2" fill="var(--boy-accent)" />
      <path d="M22 33.5c-4.2 3-6.6 7.6-7 13 3.1-.7 5.7-2 7.6-3.8" fill="#fff" />
      <path d="M42 33.5c4.2 3 6.6 7.6 7 13-3.1-.7-5.7-2-7.6-3.8" fill="#fff" />
      <path d="M28.5 44c0 5.2 1.7 8.8 3.5 10.5 1.8-1.7 3.5-5.3 3.5-10.5" />
    </svg>
  );
}

/** Inline icon used for the girl side. */
export function FlowerIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" stroke="#241C36" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="32" cy="17" r="9" fill="#fff" />
      <circle cx="32" cy="47" r="9" fill="#fff" />
      <circle cx="17" cy="32" r="9" fill="#fff" />
      <circle cx="47" cy="32" r="9" fill="#fff" />
      <circle cx="32" cy="32" r="8.5" fill="var(--girl-accent)" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function StarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 4l7.6 18.4L60 24.6 44.6 38.2 49 58 32 47.6 15 58l4.4-19.8L4 24.6l20.4-2.2z" fill="var(--yellow)" stroke="#241C36" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function HeartIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 56S8 41.5 8 25.5C8 16.4 15 10 22.5 10c4.6 0 8 2.2 9.5 5.4C33.5 12.2 36.9 10 41.5 10 49 10 56 16.4 56 25.5 56 41.5 32 56 32 56Z" fill="#fff" stroke="#241C36" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function SparkleIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 6l5.6 18.4L56 30l-18.4 5.6L32 54l-5.6-18.4L8 30l18.4-5.6z" fill="#fff" stroke="#241C36" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function BoltIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M36 4L14 36h14l-4 24 24-34H34z" fill="var(--yellow)" stroke="#241C36" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function BallIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#fff" stroke="#241C36" strokeWidth="3.2" />
      <path d="M32 6c8 8 8 44 0 52M6 32c8-8 44-8 52 0" fill="none" stroke="#241C36" strokeWidth="3.2" />
    </svg>
  );
}

/** Inline icon used for celebration. */
export function CloudIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M18 48a12 12 0 0 1-1-24 16 16 0 0 1 30-4 11 11 0 0 1 1 22z" fill="#fff" stroke="#241C36" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Inline icon used for the mom gate. */
export function LockIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="#241C36" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10.5" rx="3" fill="#fff" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
      <circle cx="12" cy="15.2" r="1.5" fill="#241C36" stroke="none" />
    </svg>
  );
}

/** Inline icon used for the sound toggle. */
export function SoundOnIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" />
      <path d="M15.6 9.2a4 4 0 0 1 0 5.6" />
      <path d="M18.4 6.6a7.6 7.6 0 0 1 0 10.8" />
    </svg>
  );
}

/** Inline icon used for the sound toggle. */
export function SoundOffIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" />
      <path d="M15.6 9.4l4.8 5.2M20.4 9.4l-4.8 5.2" />
    </svg>
  );
}
