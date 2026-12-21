import { useEffect, useState } from 'react';
import { LOGO_MARK } from '../lib/logo';

interface BootScreenProps {
  ready: boolean;
}

export function BootScreen({ ready }: BootScreenProps) {
  const [phase, setPhase] = useState<'visible' | 'out' | 'gone'>(() => {
    try {
      return sessionStorage.getItem('emerge_booted') ? 'gone' : 'visible';
    } catch {
      return 'gone';
    }
  });
  const [minElapsed, setMinElapsed] = useState(false);

  const dismiss = () => {
    setPhase((prev) => (prev === 'visible' ? 'out' : prev));
    try {
      sessionStorage.setItem('emerge_booted', '1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (phase === 'gone') return;
    const minTimer = window.setTimeout(() => setMinElapsed(true), 2400);
    const maxTimer = window.setTimeout(dismiss, 5500);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'visible' && minElapsed && ready) {
      dismiss();
    }
  }, [phase, minElapsed, ready]);

  useEffect(() => {
    if (phase === 'out') {
      const t = window.setTimeout(() => setPhase('gone'), 650);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      onClick={dismiss}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') dismiss();
      }}
      aria-label="Loading Emerge Labs — click to skip"
      className={`fixed inset-0 z-[100] bg-emerge-deep flex items-center justify-center cursor-pointer transition-opacity duration-500 ${
        phase === 'out' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-center">
        <img src={LOGO_MARK} alt="Emerge Labs" className="boot-mark" />
        <div className="boot-text">
          <span className="boot-text-inner font-display">
            <strong className="font-extrabold">Emerge</strong>{' '}
            <span className="font-light text-emerge-cyan">Labs</span>
          </span>
        </div>
      </div>
      <div className="absolute bottom-[12vh] left-1/2 -translate-x-1/2 w-[min(60vw,240px)] h-[2px] bg-white/10 overflow-hidden">
        <div className="boot-bar h-full w-full">
          <i />
        </div>
      </div>
    </div>
  );
}
