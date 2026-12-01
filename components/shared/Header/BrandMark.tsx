export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 36"
      fill="none"
      className={className}
    >
      <path d="M24 28C9 27 4 16 3 6c12 2 21 9 21 22Z" fill="currentColor" />
      <path d="M24 28C39 27 44 16 45 6c-12 2-21 9-21 22Z" fill="currentColor" />
      <path
        d="M24 31V24M10 12l14 14m14-14L24 26"
        className="stroke-hero-olive"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M24 25v8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
