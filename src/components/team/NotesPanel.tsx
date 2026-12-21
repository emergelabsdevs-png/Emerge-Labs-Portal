import { useEffect, useRef, useState } from 'react';
import { formatReadableDate, formatTime12h } from '../../lib/utils';
import type { Meeting } from '../../types';

interface NotesPanelProps {
  scratchpad: string;
  meetings: Meeting[];
  onSaveScratchpad: (value: string) => void;
}

type NotesSubTab = 'scratchpad' | 'meeting-notes';

export function NotesPanel({ scratchpad, meetings, onSaveScratchpad }: NotesPanelProps) {
  const [subTab, setSubTab] = useState<NotesSubTab>('scratchpad');
  const [draft, setDraft] = useState(scratchpad);
  const [savedNotice, setSavedNotice] = useState(false);
  const timerRef = useRef<number | null>(null);
  const focusedRef = useRef(false);

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(scratchpad);
    }
  }, [scratchpad]);

  const handleChange = (val: string) => {
    setDraft(val);
    onSaveScratchpad(val);
    setSavedNotice(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSavedNotice(false), 1400);
  };

  const meetingsWithNotes = meetings.filter((m) => m.notes && m.notes.trim().length > 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-emerge-navy">Notes & docs</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Auto-saved team scratchpad and archived notes from studio meetings.
          </p>
        </div>
        {subTab === 'scratchpad' && (
          <span
            className={`text-xs font-semibold text-emerald-600 transition-opacity ${
              savedNotice ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Saved
          </span>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setSubTab('scratchpad')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            subTab === 'scratchpad'
              ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
              : 'text-slate-600 hover:text-emerge-navy border border-transparent'
          }`}
        >
          Pinned scratchpad
        </button>
        <button
          type="button"
          onClick={() => setSubTab('meeting-notes')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            subTab === 'meeting-notes'
              ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
              : 'text-slate-600 hover:text-emerge-navy border border-transparent'
          }`}
        >
          <span>Meeting notes</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {meetingsWithNotes.length}
          </span>
        </button>
      </div>

      <div className="p-5 sm:p-6">
        {subTab === 'scratchpad' ? (
          <textarea
            value={draft}
            onFocus={() => {
              focusedRef.current = true;
            }}
            onBlur={() => {
              focusedRef.current = false;
            }}
            onChange={(e) => handleChange(e.target.value)}
            rows={12}
            placeholder="Shared build links, test commands, reminders, and release notes..."
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white transition-colors"
          />
        ) : meetingsWithNotes.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            No meeting notes saved yet. Add notes directly inside any meeting card under the Meetings tab.
          </p>
        ) : (
          <div className="space-y-4">
            {meetingsWithNotes.map((m) => (
              <article key={m.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    {formatReadableDate(m.date)} · {formatTime12h(m.time)}
                  </span>
                  {m.meetingType && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{m.meetingType}</span>
                    </>
                  )}
                </div>
                <h4 className="font-display font-bold text-sm text-emerge-navy mt-1">
                  {m.title}
                </h4>
                <p className="text-sm text-slate-700 whitespace-pre-wrap mt-2 leading-relaxed">
                  {m.notes}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
