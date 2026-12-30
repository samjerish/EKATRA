import { useEffect, useState } from 'react';
import { EkatraLogo } from './EkatraLogo';

const INTRO_SEEN_KEY = 'ekatra_intro_seen';

export function IntroSplash() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    try {
      if (window.sessionStorage.getItem(INTRO_SEEN_KEY)) return 'done';
    } catch {
      return 'done';
    }
    return 'visible';
  });

  useEffect(() => {
    if (phase !== 'visible') return;

    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, 1850);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setPhase('done');
    }, 2350);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  const dismissNow = () => {
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setPhase('done');
  };

  if (phase === 'done') return null;

  return (
    <div
      onClick={dismissNow}
      role="status"
      aria-label="Welcome to EKATRA"
      style={{ colorScheme: 'light' }}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-white text-[#12345A] transition-opacity duration-500 ${
        phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <style>{`
        @keyframes ekatraLogoPop {
          0% { opacity: 0; transform: scale(0.84); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes ekatraTricolorFromLogo {
          0% { opacity: 0; transform: translateY(42vh) scaleX(0.06); }
          35% { opacity: 1; transform: translateY(42vh) scaleX(0.22); }
          100% { opacity: 1; transform: translateY(0) scaleX(1); }
        }
        @keyframes ekatraTextFade {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Indian Tricolor emerging from the center logo to the top */}
      <div
        style={{
          transformOrigin: 'center',
          animation: 'ekatraTricolorFromLogo 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        }}
        className="grid h-1.5 w-full grid-cols-3"
      >
        <div className="bg-[#FF9933]" />
        <div className="flex items-center justify-center bg-white">
          <span className="h-1.5 w-8 bg-[#12345A]" />
        </div>
        <div className="bg-[#138808]" />
      </div>

      {/* Centered Logo & Tagline */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div
          style={{ animation: 'ekatraLogoPop 450ms ease-out forwards' }}
          className="flex h-24 w-24 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
        >
          <EkatraLogo size={60} showText={false} />
        </div>

        <div style={{ animation: 'ekatraTextFade 550ms 250ms ease-out both' }}>
          <h1 className="mt-5 text-3xl font-bold tracking-[0.14em] text-[#12345A] sm:text-4xl">
            EKATRA
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#174A7E]">
            एकत्र · Citizen Documentation Portal
          </p>
          <p className="mt-2 text-xs font-medium tracking-wide text-[#64748B]">
            Everything. Together. Simplified.
          </p>
        </div>

        {/* Subtle Loading Progress Bar */}
        <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-[#E2E8F0]">
          <div className="h-full w-full origin-left animate-[pulse_1.2s_ease-in-out_infinite] bg-[#12345A]" />
        </div>
      </div>

      {/* Bottom Institutional Note */}
      <div className="pb-6 text-center text-[11px] text-[#64748B]">
        Tap anywhere to continue
      </div>
    </div>
  );
}
