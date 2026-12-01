export default function PinIcon({ color = 'var(--pin)', className = '' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <ellipse cx="17.5" cy="25" rx="6" ry="2" fill="rgba(40,25,10,.28)" />
      <path d="M16 19v9" stroke="#7a7f88" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="12" r="9" fill={color} />
      <circle cx="16" cy="12" r="9" fill="url(#pin-shade)" />
      <circle cx="12.6" cy="8.6" r="2.6" fill="#fff" opacity=".55" />
      <defs>
        <radialGradient id="pin-shade" cx=".35" cy=".3" r=".8">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </radialGradient>
      </defs>
    </svg>
  );
}