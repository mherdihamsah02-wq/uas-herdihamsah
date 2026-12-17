export default function Logo({ size = 34 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 37V19a15 15 0 0 1 30 0v18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="currentColor">
        <ellipse cx="20" cy="27.5" rx="5.4" ry="4.4" />
        <ellipse cx="12.6" cy="21.8" rx="2.1" ry="2.8" />
        <ellipse cx="17.2" cy="17.6" rx="2.1" ry="2.9" />
        <ellipse cx="22.8" cy="17.6" rx="2.1" ry="2.9" />
        <ellipse cx="27.4" cy="21.8" rx="2.1" ry="2.8" />
      </g>
    </svg>
  );
}
