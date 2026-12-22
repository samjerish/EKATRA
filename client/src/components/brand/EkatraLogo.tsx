export function EkatraLogo({
  size = 28,
  showText = true,
  subtitle = false,
  className = '',
  textClassName = '',
}: {
  size?: number;
  showText?: boolean;
  subtitle?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="11" y="3" width="19" height="23" rx="2.5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.3" />
        <rect x="7" y="6.5" width="19" height="23" rx="2.5" fill="#2563EB" />
        <rect x="3" y="10" width="19" height="23" rx="2.5" fill="#0A0A0A" />
        <rect x="7" y="16" width="11" height="2" rx="1" fill="#FFFFFF" />
        <rect x="7" y="20.5" width="8.5" height="2" rx="1" fill="#93C5FD" />
        <rect x="7" y="25" width="6" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.75" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-[0.02em] text-[#0A0A0A] ${textClassName || 'text-[17px]'}`}
          >
            EKATRA
          </span>
          {subtitle && (
            <span className="mt-1 text-[11px] font-medium text-neutral-500">
              Everything. Together. Simplified.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
