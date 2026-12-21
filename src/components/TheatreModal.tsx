import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ParsedMediaItem } from '../lib/utils';

interface TheatreModalProps {
  items: ParsedMediaItem[];
  index: number;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}

export function TheatreModal({ items, index, onChangeIndex, onClose }: TheatreModalProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((index - 1 + items.length) % items.length);
      }
      if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((index + 1) % items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onChangeIndex, onClose]);

  const item = items[index];
  if (!item) return null;

  const requestFull = () => {
    const el = rootRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    if (el.requestFullscreen) void el.requestFullscreen();
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    }
    onClose();
  };

  return (
    <div ref={rootRef} className="fixed inset-0 z-[90] bg-black flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white border-b border-white/10">
        <span className="text-sm font-semibold truncate">
          {item.label}
          {items.length > 1 && (
            <span className="ml-2 text-xs text-slate-400 font-mono tabular-nums">
              {index + 1} / {items.length}
            </span>
          )}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
                aria-label="Previous media"
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((index + 1) % items.length)}
                aria-label="Next media"
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={requestFull}
            className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Full screen</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="px-3 py-2 rounded-lg bg-emerge-orange hover:bg-orange-600 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center p-4">
        {item.type === 'video' && item.yt ? (
          <iframe
            className="w-full max-w-[1440px] aspect-video max-h-full rounded-lg bg-black"
            src={`https://www.youtube-nocookie.com/embed/${item.yt}?autoplay=1&rel=0`}
            title={item.label}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <img
            src={item.url}
            alt={item.label}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-full object-contain rounded-lg"
          />
        )}
      </div>
    </div>
  );
}
