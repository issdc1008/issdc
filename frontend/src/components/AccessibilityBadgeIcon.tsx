/**
 * International Symbol of Access badge used by the accessibility tools
 * trigger (blue pentagon with a white figure), matching the official
 * ISRO/ISSDC accessibility widget.
 */
export function AccessibilityBadgeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#1E88E5"
        d="M30.4 3.2a3.4 3.4 0 0 1 3.2 0l21.2 12.2a3.4 3.4 0 0 1 1.7 2.9v40.5a3.3 3.3 0 0 1-3.3 3.3H10.8a3.3 3.3 0 0 1-3.3-3.3V18.3a3.4 3.4 0 0 1 1.7-2.9Z"
      />
      <g fill="#FFFFFF">
        <circle cx="32" cy="20.6" r="4.6" />
        <rect x="28.9" y="26.9" width="6.2" height="12.1" rx="1.6" />
        <rect x="16.6" y="27.3" width="30.8" height="5.4" rx="2.7" />
        <rect x="28.6" y="37.4" width="3" height="13.2" rx="1.5" />
        <rect x="32.4" y="37.4" width="3" height="13.2" rx="1.5" />
      </g>
    </svg>
  );
}
