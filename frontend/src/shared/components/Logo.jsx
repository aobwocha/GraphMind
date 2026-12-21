export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="m9 9 3.5 3.5M23 9l-3.5 3.5M9 23l3.5-3.5M23 23l-3.5-3.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <g fill="currentColor">
        <circle cx="16" cy="16" r="4" />
        <circle cx="7.3" cy="7.3" r="3.3" />
        <circle cx="24.7" cy="7.3" r="3.3" />
        <circle cx="7.3" cy="24.7" r="3.3" />
        <circle cx="24.7" cy="24.7" r="3.3" />
      </g>
    </svg>
  );
}
