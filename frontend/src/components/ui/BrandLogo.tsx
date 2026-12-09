interface BrandLogoProps {
  size?: 'sm' | 'md';
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ size = 'md', variant = 'light', compact = false }: BrandLogoProps) {
  const isDark = variant === 'dark';

  const svgSizeClass = compact
    ? 'h-[28px] w-[46px]'
    : size === 'sm'
      ? 'h-[34px] w-[56px]'
      : 'h-[42px] w-[69px]';

  const textSizeClass = size === 'sm' ? 'text-[15.5px]' : 'text-[19px]';

  // Synced 1:1 with design-system/logidesk/MASTER.md
  const strokeMain = isDark ? '#F8FAFC' : '#1B365D';
  const bodyFill = isDark ? '#0F172A' : '#FFFFFF';
  const glassFill = isDark ? '#2DD4BF' : '#1B365D';
  const grilleFill = isDark ? '#CBD5E1' : '#1B365D';
  const accentFill = isDark ? '#2DD4BF' : '#0F766E';
  const shadowFill = isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(27, 54, 93, 0.22)';

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg
        viewBox="0 0 184 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${svgSizeClass} shrink-0`}
        role="img"
        aria-label="LogiDesk TIR loqosu"
      >
        <title>LogiDesk TIR</title>

        {/* Ground Perspective Shadow */}
        <path
          d="M12 79.5L170 86.2L147 89.2L12 80.8Z"
          fill={shadowFill}
        />

        {/* Dynamic Forward Perspective Road Arrow (Teal Accent) */}
        <path
          d="M32 84.2L115.5 93.2L118.8 89.2L133 97.6L102.5 101.2L107.8 96.8L32 85.4Z"
          fill={accentFill}
        />

        {/* Far-side Front Right Wheel peeking under bumper */}
        <ellipse cx="152.5" cy="82.2" rx="7.5" ry="4.6" fill={strokeMain} />

        {/* Rear Trailer Undercarriage & Chassis Rail */}
        <path
          d="M23 67.5L109 64.5V74.5L23 73.5Z"
          fill={strokeMain}
        />
        {/* Side Underrun Guard Bar (between rear axles and drive axle) */}
        <path
          d="M48.5 69.8L68.5 69.2V74.6L48.5 74.4Z"
          fill={bodyFill}
          stroke={strokeMain}
          strokeWidth="1.4"
        />

        {/* Semi-Trailer Box (Receding 3/4 Perspective) */}
        <path
          d="M23.5 37.5L100.5 15.2L108.5 16.8V65.5L100.5 65.8L23.5 68.2V37.5Z"
          fill={strokeMain}
        />
        {/* Crisp Trailer Side Panel */}
        <path
          d="M26.2 39.6L98.2 19.2V62.6L26.2 65.5V39.6Z"
          fill={bodyFill}
        />
        {/* Trailer Lower Speed Accent Stripe */}
        <path
          d="M30 62.6L94.5 58.6V61.4L30 64.5V62.6Z"
          fill={accentFill}
        />

        {/* Top Aerodynamic Roof Spoiler (Fairing) */}
        <path
          d="M108 13.5C124 14.2 142 17.5 152 24.5L110 22.8L108 13.5Z"
          fill={bodyFill}
          stroke={strokeMain}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M113 17.4C124 18 134 19.8 142 22.6"
          stroke={accentFill}
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* European Cab-Over Tractor Body (3/4 Front Perspective) */}
        <path
          d="M107.5 21.8C118 20.6 144 22.4 156 26.8C161.2 28.8 164.8 32.2 166.2 37.2L168.4 49.5C170.2 52.8 170.5 58.8 169.2 63.5L170 73.5C170.2 77.2 167.8 79.8 164 80.3L136.5 81.2C133.2 81.3 130.5 79.2 130.2 76.2L129.5 72C128.5 67 125.2 64.5 121 64.5C116.5 64.5 113 67.5 112 73L111.5 77.2L91.5 76.5V66.5L107.5 64.5V21.8Z"
          fill={bodyFill}
          stroke={strokeMain}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Cab Side Skirt & Door Character Line */}
        <path
          d="M112.5 56.5L136.5 59.5"
          stroke={strokeMain}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M95 70.5L101 75H109"
          stroke={strokeMain}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Side Driver Window + Wing Mirror */}
        <path
          d="M121.5 34.5L131.5 32.8L133 45.8L121.5 44.8V34.5Z"
          fill={glassFill}
        />
        <rect
          x="131.2"
          y="34.8"
          width="3.6"
          height="9.4"
          rx="1.2"
          fill={strokeMain}
          stroke={bodyFill}
          strokeWidth="1"
        />

        {/* Panoramic Front Windshield (3/4 Euro-Truck Face) */}
        <path
          d="M136.5 31.2C146.5 31.6 158 33.4 165.4 36.4L167.6 48.6C159.5 49.6 146.5 49.4 138.8 47.6L136.5 31.2Z"
          fill={glassFill}
        />
        {/* Windshield Sun-Visor Strip */}
        <path
          d="M136.5 31.2C146.5 31.6 158 33.4 165.4 36.4L165.8 39.2C158.2 36.6 146.8 34.8 136.9 34.4L136.5 31.2Z"
          fill={strokeMain}
          fillOpacity={isDark ? '0.28' : '0.18'}
        />

        {/* Iconic Trapezoidal Euro-TIR Front Grille */}
        <path
          d="M142.8 54.4L166.2 55.6L164.6 68.4C159.8 70.6 149.8 70.6 145.2 68.4L142.8 54.4Z"
          fill={grilleFill}
        />
        {/* Grille Horizontal Slats */}
        <path
          d="M145.2 59.2H164.2M146.2 63.8H163.2"
          stroke={bodyFill}
          strokeWidth="1.25"
          strokeLinecap="round"
        />

        {/* Sculpted Angled Headlights */}
        <path
          d="M137.8 64.8L144.8 68.6L145.4 72.4L137.8 70.2V64.8Z"
          fill={accentFill}
        />
        <path
          d="M164.5 68.6L168.8 66V70.2L164 72.2L164.5 68.6Z"
          fill={accentFill}
        />

        {/* Lower Front Bumper Contour */}
        <path
          d="M137 76.2L167.5 75.6"
          stroke={strokeMain}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Wheel 1: Rear Trailer Axle 1 (Smallest — Perspective Depth) */}
        <ellipse cx="34.2" cy="74.2" rx="4.2" ry="6.2" fill={strokeMain} />
        <ellipse cx="34.2" cy="74.2" rx="1.9" ry="3.2" fill={bodyFill} />

        {/* Wheel 2: Rear Trailer Axle 2 */}
        <ellipse cx="42.8" cy="74.8" rx="4.5" ry="6.7" fill={strokeMain} />
        <ellipse cx="42.8" cy="74.8" rx="2.1" ry="3.5" fill={bodyFill} />

        {/* Wheel 3: Tractor Drive Axle */}
        <ellipse cx="82.5" cy="76.2" rx="6.6" ry="9.4" fill={strokeMain} />
        <ellipse cx="82.5" cy="76.2" rx="3.4" ry="5.3" fill={bodyFill} />
        <ellipse cx="82.5" cy="76.2" rx="1.4" ry="2.2" fill={strokeMain} />

        {/* Wheel 4: Tractor Front Steer Wheel (Foreground Hero) */}
        <ellipse cx="121.2" cy="77.2" rx="7.8" ry="10.8" fill={strokeMain} />
        <ellipse cx="121.2" cy="77.2" rx="4.1" ry="6.1" fill={bodyFill} />
        <ellipse cx="121.2" cy="77.2" rx="1.7" ry="2.6" fill={accentFill} />
      </svg>

      {!compact && (
        <span
          className={`${textSizeClass} font-semibold tracking-[-0.025em] ${
            isDark ? 'text-white' : 'text-ink'
          }`}
        >
          LogiDesk
        </span>
      )}
    </div>
  );
}
