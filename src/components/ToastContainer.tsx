import { AlertTriangle, CheckCircle2, Info, X, Zap } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (!toasts.length) return null;

  const iconFor = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'orange':
        return <Zap className="w-4 h-4 text-emerge-amber shrink-0" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-emerge-cyan shrink-0" />;
    }
  };

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[110] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-emerge-navy text-white border border-slate-700/80 px-4 py-3 rounded-xl shadow-xl text-xs sm:text-sm font-medium flex items-center gap-3"
        >
          {iconFor(t.type)}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white p-0.5 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
