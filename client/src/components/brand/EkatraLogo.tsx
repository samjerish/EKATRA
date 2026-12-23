export function EkatraLogo({
  size = 30,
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
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="11" y="3" width="19" height="23" rx="2" fill="#F5F7FA" stroke="#174A7E" strokeWidth="1.4" />
        <rect x="7" y="6.5" width="19" height="23" rx="2" fill="#174A7E" />
        <rect x="3" y="10" width="19" height="23" rx="2" fill="#12345A" />
        <rect x="7" y="16" width="11" height="2" rx="0.5" fill="#FFFFFF" />
        <rect x="7" y="20.5" width="8.5" height="2" rx="0.5" fill="#CBD5E1" />
        <rect x="7" y="25" width="6" height="2" rx="0.5" fill="#FFFFFF" fillOpacity="0.8" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-[0.03em] text-[#12345A] ${textClassName || 'text-[17px]'}`}
          >
            EKATRA
          </span>
          {subtitle && (
            <span className="mt-1 text-[11px] font-medium text-[#64748B]">
              Everything. Together. Simplified.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
