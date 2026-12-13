import { useId } from 'react';

export function HeroPattern({
  variant = 'page',
  tone = 'dark',
}: {
  variant?: 'home' | 'page';
  tone?: 'dark' | 'light';
}) {
  const patternId = useId();
  const gridId = `${patternId}-grid`;
  const maskId = `${patternId}-mask`;

  const isLight = tone === 'light';

  const lineStroke = isLight
    ? 'rgba(29, 78, 216, 0.08)'
    : 'rgba(147, 197, 253, 0.09)';
  const courseStroke = isLight
    ? 'rgba(29, 78, 216, 0.06)'
    : 'rgba(147, 197, 253, 0.07)';
  const diamondStroke = isLight
    ? 'rgba(29, 78, 216, 0.11)'
    : 'rgba(191, 219, 254, 0.11)';
  const redDotFill = isLight
    ? 'rgba(220, 38, 38, 0.25)'
    : 'rgba(248, 113, 113, 0.36)';
  const blueDotFill = isLight
    ? 'rgba(29, 78, 216, 0.20)'
    : 'rgba(147, 197, 253, 0.26)';

  const radialBackground = isLight
    ? 'radial-gradient(58% 90% at 92% 10%, rgba(29, 78, 216, 0.08) 0%, transparent 72%), radial-gradient(42% 65% at 8% 92%, rgba(220, 38, 38, 0.05) 0%, transparent 74%)'
    : variant === 'home'
      ? 'radial-gradient(62% 85% at 88% 12%, rgba(29, 78, 216, 0.38) 0%, transparent 70%), radial-gradient(45% 65% at 14% 92%, rgba(220, 38, 38, 0.18) 0%, transparent 72%)'
      : 'radial-gradient(55% 95% at 90% 15%, rgba(29, 78, 216, 0.34) 0%, transparent 72%), radial-gradient(38% 70% at 12% 95%, rgba(220, 38, 38, 0.14) 0%, transparent 75%)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute inset-0" style={{ background: radialBackground }} />

      <svg
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={gridId}
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M16 0V64M32 0V64M48 0V64M64 0V64"
              stroke={lineStroke}
              strokeWidth="1"
            />
            <path
              d="M0 32H64M0 64H64"
              stroke={courseStroke}
              strokeWidth="1"
            />
            <path
              d="M32 16L48 32L32 48L16 32Z"
              fill="none"
              stroke={diamondStroke}
              strokeWidth="1"
            />
            <circle cx="32" cy="32" r="1.5" fill={redDotFill} />
            <circle cx="0" cy="0" r="1.25" fill={blueDotFill} />
            <circle cx="64" cy="0" r="1.25" fill={blueDotFill} />
            <circle cx="0" cy="64" r="1.25" fill={blueDotFill} />
            <circle cx="64" cy="64" r="1.25" fill={blueDotFill} />
          </pattern>

          <radialGradient id={maskId} cx="75%" cy="35%" r="82%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="60%" stopColor="white" stopOpacity="0.65" />
            <stop offset="100%" stopColor="white" stopOpacity="0.22" />
          </radialGradient>

          <mask id={`${maskId}-alpha`}>
            <rect width="100%" height="100%" fill={`url(#${maskId})`} />
          </mask>
        </defs>

        <rect
          width="100%"
          height="100%"
          fill={`url(#${gridId})`}
          mask={`url(#${maskId}-alpha)`}
        />
      </svg>

      <div
        className={`hidden md:block absolute right-12 top-0 bottom-0 w-px bg-gradient-to-b from-transparent ${
          isLight ? 'via-blue-600/15' : 'via-blue-300/20'
        } to-transparent`}
      />
      <div
        className={`hidden md:block absolute right-24 top-0 bottom-0 w-px bg-gradient-to-b from-transparent ${
          isLight ? 'via-red-500/15' : 'via-red-400/20'
        } to-transparent`}
      />
      <div
        className={`hidden lg:block absolute right-36 top-0 bottom-0 w-px bg-gradient-to-b from-transparent ${
          isLight ? 'via-blue-600/10' : 'via-blue-300/15'
        } to-transparent`}
      />
    </div>
  );
}
