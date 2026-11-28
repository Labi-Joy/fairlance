type Props = {
  size?: number;
  className?: string;
  bg?: string;
  fg?: string;
};

/**
 * FairLance logo mark: "F⅃" — the second character is a mirrored L.
 * Letters sit centered in the circle with generous padding.
 */
export function LogoMark({
  size = 40,
  className = "",
  bg = "oklch(0.68 0.065 25)",
  fg = "oklch(0.955 0.015 85)",
}: Props) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={className}
      aria-label="FairLance"
    >
      <circle cx="20" cy="20" r="20" fill={bg} />
      {/* F — stem + two horizontal arms (smaller, centered) */}
      <rect x="14" y="14" width="2" height="12" fill={fg} rx="0.2" />
      <rect x="14" y="14" width="6.5" height="2" fill={fg} rx="0.2" />
      <rect x="14" y="19.4" width="5" height="1.8" fill={fg} rx="0.2" />
      {/* ⅃ — mirrored L */}
      <rect x="24" y="14" width="2" height="12" fill={fg} rx="0.2" />
      <rect x="19.5" y="24" width="6.5" height="2" fill={fg} rx="0.2" />
    </svg>
  );
}
