export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#22553c" />
      <path
        d="M2.5 16h27M16 1.5c-4.2 4-6.3 8.8-6.3 14.5S11.8 26.5 16 30.5M16 1.5c4.2 4 6.3 8.8 6.3 14.5S20.2 26.5 16 30.5"
        stroke="#3f7d5c"
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M12.4 6.5v5.2a3.6 3.6 0 0 0 7.2 0V6.5M16 6.5v6.2M16 15.3v10.2"
        stroke="#f0b13a"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
