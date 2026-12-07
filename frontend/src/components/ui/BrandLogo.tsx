interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const boxSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${boxSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="6" fill="#1B365D" />
        <path
          d="M8 10.5H19.5L23.5 14.5V21.5H8V10.5Z"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path d="M8 16H23.5" stroke="#5EEAD4" strokeWidth="1.75" />
        <circle cx="12" cy="21.5" r="2" fill="#FFFFFF" />
        <circle cx="19.5" cy="21.5" r="2" fill="#FFFFFF" />
      </svg>
      <span className={`${textSize} font-semibold tracking-tight text-brand-navy`}>
        LogiDesk
      </span>
    </div>
  );
}
