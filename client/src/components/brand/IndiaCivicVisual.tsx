import { EkatraLogo } from './EkatraLogo';

export function IndiaCivicVisual() {
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded border border-[#CBD5E1] bg-white">
      {/* Tricolor Top Accent */}
      <div className="grid h-1.5 w-full grid-cols-3">
        <div className="bg-[#FF9933]" />
        <div className="bg-white" />
        <div className="bg-[#138808]" />
      </div>

      {/* Crisp Vector Civic Architecture & Ashoka-Inspired Motif */}
      <div className="border-b border-[#E8EDF2] bg-[#F8FAFC] px-4 pt-5 pb-3">
        <svg
          viewBox="0 0 320 140"
          className="h-auto w-full"
          role="img"
          aria-label="Indian civic architecture and citizen documentation emblem"
        >
          {/* Subtle sky arc & Ashoka-inspired 24-spoke wheel */}
          <circle
            cx="160"
            cy="72"
            r="44"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.2"
          />
          <circle
            cx="160"
            cy="72"
            r="34"
            fill="none"
            stroke="#174A7E"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.45"
          />
          <circle cx="160" cy="72" r="5" fill="#12345A" opacity="0.25" />

          {/* Civic Colonnade / Arch Silhouette */}
          <rect x="34" y="108" width="252" height="6" rx="1" fill="#12345A" />
          <rect x="46" y="102" width="228" height="6" fill="#174A7E" opacity="0.2" />

          {/* Left & Right Civic Pillars */}
          {[56, 76, 96, 208, 228, 248].map((x) => (
            <rect
              key={x}
              x={x}
              y="68"
              width="8"
              height="34"
              fill="#FFFFFF"
              stroke="#12345A"
              strokeWidth="1.2"
            />
          ))}
          <rect x="50" y="62" width="60" height="6" fill="#12345A" />
          <rect x="202" y="62" width="60" height="6" fill="#12345A" />

          {/* Central India-Gate-inspired Arch */}
          <path
            d="M122 108 V44 H198 V108 H178 V74 C178 62 170 55 160 55 C150 55 142 62 142 74 V108 Z"
            fill="#FFFFFF"
            stroke="#12345A"
            strokeWidth="1.6"
          />
          <rect x="116" y="38" width="88" height="6" rx="1" fill="#12345A" />
          <rect x="130" y="31" width="60" height="7" rx="1" fill="#174A7E" />

          {/* Tricolor Horizon Accent */}
          <rect x="34" y="122" width="84" height="2.5" fill="#FF9933" />
          <rect x="118" y="122" width="84" height="2.5" fill="#E2E8F0" />
          <rect x="202" y="122" width="84" height="2.5" fill="#138808" />
        </svg>
      </div>

      {/* EKATRA Civic Caption */}
      <div className="flex flex-col items-center px-5 py-4 text-center">
        <EkatraLogo size={38} showText={false} />
        <span className="mt-2.5 text-base font-bold tracking-[0.06em] text-[#12345A]">
          EKATRA · एकत्र
        </span>
        <span className="mt-0.5 text-[11px] font-medium text-[#64748B]">
          Everything. Together. Simplified.
        </span>
      </div>
    </div>
  );
}
