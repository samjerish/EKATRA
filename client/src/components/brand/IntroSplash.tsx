import { useEffect, useRef, useState } from 'react';
import { EkatraLogo } from './EkatraLogo';

const INTRO_SEEN_KEY = 'ekatra_intro_seen';

export function IntroSplash() {
  const [phase, setPhase] = useState<'visible' | 'docking' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    try {
      if (window.sessionStorage.getItem(INTRO_SEEN_KEY)) return 'done';
    } catch {
      return 'done';
    }
    return 'visible';
  });

  const brandBoxRef = useRef<HTMLDivElement | null>(null);
  const [dockTransform, setDockTransform] = useState<string>('translate3d(0px, 0px, 0) scale(1)');

  useEffect(() => {
    if (phase !== 'visible') return;

    const dockTimer = window.setTimeout(() => {
      const box = brandBoxRef.current;
      const target = document.querySelector('[data-ekatra-header-logo]') as HTMLElement | null;
      if (box && target) {
        const fromRect = box.getBoundingClientRect();
        const toRect = target.getBoundingClientRect();
        if (fromRect.width > 0 && toRect.width > 0) {
          const fromCx = fromRect.left + fromRect.width / 2;
          const fromCy = fromRect.top + fromRect.height / 2;
          const toCx = toRect.left + Math.min(toRect.width, 140) / 2;
          const toCy = toRect.top + toRect.height / 2;
          const dx = Math.round(toCx - fromCx);
          const dy = Math.round(toCy - fromCy);
          setDockTransform(`translate3d(${dx}px, ${dy}px, 0) scale(0.48)`);
        }
      } else {
        setDockTransform('translate3d(-32vw, -36vh, 0) scale(0.48)');
      }
      setPhase('docking');
    }, 1450);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setPhase('done');
    }, 2200);

    return () => {
      window.clearTimeout(dockTimer);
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

  const isDocking = phase === 'docking';

  return (
    <div
      onClick={dismissNow}
      role="status"
      aria-label="Welcome to EKATRA"
      style={{ colorScheme: 'light' }}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden transition-colors duration-700 ${
        isDocking ? 'pointer-events-none bg-white/0' : 'bg-white'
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
        @keyframes ekatraLoadProgress {
          0% { width: 0%; }
          45% { width: 60%; }
          85% { width: 92%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* Indian Tricolor emerging from the center logo to the top */}
      <div
        style={{
          transformOrigin: 'center',
          animation: 'ekatraTricolorFromLogo 900ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
        }}
        className={`grid h-1.5 w-full grid-cols-3 transition-opacity duration-500 ${
          isDocking ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="bg-[#FF9933]" />
        <div className="flex items-center justify-center bg-white">
          <span className="h-1.5 w-8 bg-[#12345A]" />
        </div>
        <div className="bg-[#138808]" />
      </div>

      {/* Centered Logo & Brand moving smoothly into the Home Header position */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div
          ref={brandBoxRef}
          style={{
            transform: isDocking ? dockTransform : 'translate3d(0px, 0px, 0) scale(1)',
            transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease-out',
          }}
          className={`flex flex-col items-center ${isDocking ? 'opacity-0' : 'opacity-100'}`}
        >
          <div
            style={{ animation: 'ekatraLogoPop 450ms ease-out forwards' }}
            className="flex h-24 w-24 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
          >
            <EkatraLogo size={60} showText={false} />
          </div>

          <div style={{ animation: 'ekatraTextFade 550ms 220ms ease-out both' }}>
            <h1 className="mt-4 text-3xl font-bold tracking-[0.14em] text-[#12345A] sm:text-4xl">
              EKATRA
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#174A7E]">
              एकत्र · Citizen Documentation Portal
            </p>
            <p className="mt-1.5 text-xs font-medium tracking-wide text-[#64748B]">
              Everything. Together. Simplified.
            </p>
          </div>
        </div>

        {/* Smooth Loading Bar & Spinner (fades out as brand docks) */}
        <div
          className={`mt-6 flex flex-col items-center gap-2.5 transition-opacity duration-300 ${
            isDocking ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              style={{
                animation: 'ekatraLoadProgress 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              }}
              className="h-full rounded-full bg-[#12345A]"
            />
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#12345A]" />
            <span>Loading citizen portal...</span>
          </div>
        </div>
      </div>

      {/* Bottom Institutional Note */}
      <div
        className={`pb-6 text-center text-[11px] text-[#64748B] transition-opacity duration-300 ${
          isDocking ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Tap anywhere to continue
      </div>
    </div>
  );
}
