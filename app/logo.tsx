import { useId } from "react";

// fusion mark: a sphere shading from light (left) to black (right), crossed by white diagonal stripes.
// Fixed colors, so it reads the same on light and dark backgrounds.
export default function Logo({ size = 32, className }: { size?: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ""); // unique per instance; safe inside url(#...)
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="16" cy="16" r="15" />
        </clipPath>
        <linearGradient id={`${id}bg`} x1="0" y1="0.3" x2="1" y2="0.7">
          <stop offset="0" stopColor="#e5e5e5" />
          <stop offset="0.75" stopColor="#0a0a0a" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width="32" height="32" fill={`url(#${id}bg)`} />
        <g transform="rotate(-45 16 16)" fill="#fff">
          {[-13.5, -9, -4.5, 0, 4.5, 9, 13.5].map((x) => (
            <rect key={x} x={15 + x} y="-8" width="2" height="48" />
          ))}
        </g>
      </g>
      <circle cx="16" cy="16" r="15" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="0.75" />
    </svg>
  );
}
