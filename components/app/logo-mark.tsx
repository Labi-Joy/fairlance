type Props = {
  size?: number;
  className?: string;
  bg?: string;
  fg?: string;
};

/**
 * FairLance logo mark: "F⅃" — the second character is a mirrored L, so the
 * two letters together read as a small geometric sigil (F facing one way,
 * reversed L facing the other). Rendered as SVG for consistent cross-font
 * appearance.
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
      {/* F — stem + two horizontal arms */}
      <rect x="11" y="11" width="2.6" height="18" fill={fg} rx="0.3" />
      <rect x="11" y="11" width="9" height="2.6" fill={fg} rx="0.3" />
      <rect x="11" y="18.7" width="6.5" height="2.3" fill={fg} rx="0.3" />
      {/* ⅃ — mirrored L */}
      <rect x="26.4" y="11" width="2.6" height="18" fill={fg} rx="0.3" />
      <rect x="20" y="26.4" width="9" height="2.6" fill={fg} rx="0.3" />
    </svg>
  );
}
