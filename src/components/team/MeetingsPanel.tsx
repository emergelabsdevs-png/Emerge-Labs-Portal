import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Copy,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  createInstantMeetingUrl,
  downloadMeetingIcs,
  formatReadableDate,
  formatTime12h,
  getMeetingPlatformLabel,
  getMeetingRelativeLabel,
  getMeetingSortKey,
  getNextHalfHourTime,
  getTodayIso,
  isJitsiUrl,
  normalizeUrl,
  safeUrl,
} from '../../lib/utils';
import type { Meeting, MeetingStatus, MeetingType, ToastType, User } from '../../types';

interface MeetingsPanelProps {
  meetings: Meeting[];
  currentUser: User;
  activeMeetingId: string | null;
  onJoinRoom: (meeting: Meeting | null) => void;
  onSaveMeetings: (next: Meeting[], toastMsg?: string) => void;
  onToast: (message: string, type?: ToastType) => void;
}

type MeetingFilter = 'upcoming' | 'live' | 'ended' | 'all';

const MEETING_TYPES: MeetingType[] = [
  'Standup',
  'Build Review',
  'Design Sync',
  'Interview',
  'General',
];

const DURATIONS = [15, 30, 45, 60, 90];

export function MeetingsPanel({
  meetings,
  currentUser,
  activeMeetingId,
  onJoinRoom,
  onSaveMeetings,
  onToast,
}: MeetingsPanelProps) {
  const [filter, setFilter] = useState<MeetingFilter>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notesOpenId, setNotesOpenId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [roomExpanded, setRoomExpanded] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState(getNextHalfHourTime());
  const [duration, setDuration] = useState(45);
  const [meetingType, setMeetingType] = useState<MeetingType>('Standup');
  const [roomMode, setRoomMode] = useState<'jitsi' | 'external'>('jitsi');
  const [linkInput, setLinkInput] = useState('');
  const [agenda, setAgenda] = useState('');

  const liveMeetings = useMemo(
    () => meetings.filter((m) => m.status === 'started'),
    [meetings]
  );
  const upcomingMeetings = useMemo(
    () =>
      meetings
        .filter((m) => !m.status || m.status === 'yet')
        .sort((a, b) => getMeetingSortKey(a) - getMeetingSortKey(b)),
    [meetings]
  );
  const endedMeetings = useMemo(
    () =>
      meetings
        .filter((m) => m.status === 'ended')
        .sort((a, b) => getMeetingSortKey(b) - getMeetingSortKey(a)),
    [meetings]
  );

  const visibleMeetings = useMemo(() => {
    if (filter === 'live') return liveMeetings;
    if (filter === 'upcoming') return upcomingMeetings;
    if (filter === 'ended') return endedMeetings;
    return [...liveMeetings, ...upcomingMeetings, ...endedMeetings];
  }, [filter, liveMeetings, upcomingMeetings, endedMeetings]);

  const activeMeeting = useMemo(
    () => meetings.find((m) => m.id === activeMeetingId) || null,
    [meetings, activeMeetingId]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDate(getTodayIso());
    setTime(getNextHalfHourTime());
    setDuration(45);
    setMeetingType('Standup');
    setRoomMode('jitsi');
    setLinkInput('');
    setAgenda('');
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (m: Meeting) => {
    setEditingId(m.id);
    setTitle(m.title);
    setDate(m.date || getTodayIso());
    setTime(m.time || getNextHalfHourTime());
    setDuration(m.duration || 45);
    setMeetingType(m.meetingType || 'General');
    const isBuiltIn = m.roomType === 'jitsi' || isJitsiUrl(m.link);
    setRoomMode(isBuiltIn ? 'jitsi' : 'external');
    setLinkInput(m.link || '');
    setAgenda(m.agenda || '');
    setShowForm(true);
  };

  const handleGenerateLink = () => {
    const url = createInstantMeetingUrl(title || 'team-sync');
    setLinkInput(url);
    setRoomMode('jitsi');
    onToast('Instant meeting room link ready.', 'info');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    let finalLink = '';
    if (roomMode === 'jitsi') {
      const normalized = normalizeUrl(linkInput);
      finalLink = normalized && isJitsiUrl(normalized) ? normalized : createInstantMeetingUrl(cleanTitle);
    } else if (linkInput.trim()) {
      const normalized = normalizeUrl(linkInput);
      if (!normalized) {
        onToast('Enter a valid meeting link (e.g., meet.google.com/abc-defg-hij).', 'error');
        return;
      }
      finalLink = normalized;
    }

    if (editingId) {
      const next = meetings.map((m) =>
        m.id === editingId
          ? {
              ...m,
              title: cleanTitle,
              date,
              time,
              duration,
              meetingType,
              roomType: roomMode,
              link: finalLink,
              agenda: agenda.trim(),
            }
          : m
      );
      onSaveMeetings(next, 'Meeting updated.');
    } else {
      const newMeeting: Meeting = {
        id: 'mt-' + Date.now(),
        title: cleanTitle,
        date,
        time,
        duration,
        meetingType,
        roomType: roomMode,
        link: finalLink,
        agenda: agenda.trim(),
        host: currentUser.name,
        status: 'yet',
        createdAt: Date.now(),
      };
      onSaveMeetings([newMeeting, ...meetings], 'Meeting scheduled.');
      if (filter === 'live' || filter === 'ended') setFilter('upcoming');
    }

    setShowForm(false);
    resetForm();
  };

  const handleInstantMeeting = () => {
    const url = createInstantMeetingUrl(`quick-sync-${currentUser.name}`);
    const instant: Meeting = {
      id: 'mt-' + Date.now(),
      title: `Quick Sync — ${currentUser.name}`,
      date: getTodayIso(),
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      duration: 30,
      meetingType: 'Standup',
      roomType: 'jitsi',
      link: url,
      agenda: 'Instant team sync launched from Team Hub.',
      host: currentUser.name,
      status: 'started',
      createdAt: Date.now(),
      startedAt: Date.now(),
    };
    onSaveMeetings([instant, ...meetings], 'Instant meeting room is live.');
    setFilter('live');
    onJoinRoom(instant);
  };

  const setMeetingStatus = (id: string, status: MeetingStatus) => {
    const target = meetings.find((m) => m.id === id);
    if (!target) return;

    // Ensure a meeting has a usable link when started if none was provided
    let link = target.link;
    let roomType = target.roomType;
    if (status === 'started' && !link) {
      link = createInstantMeetingUrl(target.title);
      roomType = 'jitsi';
    }

    const updated: Meeting = {
      ...target,
      status,
      link,
      roomType,
      startedAt: status === 'started' ? Date.now() : target.startedAt,
      endedAt: status === 'ended' ? Date.now() : target.endedAt,
    };

    const next = meetings.map((m) => (m.id === id ? updated : m));
    const msg =
      status === 'started'
        ? 'Meeting is now live.'
        : status === 'ended'
          ? 'Meeting ended.'
          : 'Meeting reopened.';
    onSaveMeetings(next, msg);

    if (status === 'ended' && activeMeetingId === id) {
      onJoinRoom(null);
    }
    if (status === 'started' && isJitsiUrl(updated.link)) {
      onJoinRoom(updated);
    }
  };

  const handleCopyLink = async (m: Meeting) => {
    const link = safeUrl(m.link);
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(m.id);
      onToast('Meeting link copied.', 'success');
      window.setTimeout(() => setCopiedId((prev) => (prev === m.id ? null : prev)), 2000);
    } catch {
      onToast('Could not copy automatically — use the Open Link button.', 'info');
    }
  };

  const handleDelete = (id: string) => {
    onSaveMeetings(
      meetings.filter((m) => m.id !== id),
      'Meeting deleted.'
    );
    if (activeMeetingId === id) onJoinRoom(null);
    setConfirmDeleteId(null);
  };

  const openNotes = (m: Meeting) => {
    if (notesOpenId === m.id) {
      setNotesOpenId(null);
      return;
    }
    setNotesOpenId(m.id);
    setNotesDraft(m.notes || '');
  };

  const saveNotes = (id: string) => {
    onSaveMeetings(
      meetings.map((m) => (m.id === id ? { ...m, notes: notesDraft } : m)),
      'Meeting notes saved.'
    );
    setNotesOpenId(null);
  };

  const subTabs: { id: MeetingFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All meetings', count: meetings.length },
    { id: 'live', label: 'Live now', count: liveMeetings.length },
    { id: 'upcoming', label: 'Upcoming', count: upcomingMeetings.length },
    { id: 'ended', label: 'Past / Ended', count: endedMeetings.length },
  ];

  return (
    <div className="space-y-6">
      {/* Embedded Live Room Panel */}
      {activeMeeting && activeMeeting.link && isJitsiUrl(activeMeeting.link) && (
        <div className="bg-emerge-deep text-white rounded-2xl border border-slate-700 overflow-hidden">
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <span>Live meeting room</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-400 font-mono tabular-nums">
                  {formatTime12h(activeMeeting.time)}
                </span>
              </div>
              <h3 className="font-display font-bold text-base truncate mt-0.5">
                {activeMeeting.title}
              </h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={safeUrl(activeMeeting.link) || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in new tab</span>
              </a>
              <button
                type="button"
                onClick={() => setRoomExpanded((x) => !x)}
                aria-label={roomExpanded ? 'Shrink meeting view' : 'Expand meeting view'}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors"
              >
                {roomExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onJoinRoom(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Leave view
              </button>
              <button
                type="button"
                onClick={() => setMeetingStatus(activeMeeting.id, 'ended')}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold transition-colors whitespace-nowrap"
              >
                End meeting
              </button>
            </div>
          </div>

          <div className={roomExpanded ? 'h-[72vh]' : 'h-[480px]'}>
            <iframe
              src={`${safeUrl(activeMeeting.link)}#config.prejoinConfig.enabled=true&userInfo.displayName=${encodeURIComponent(currentUser.name)}`}
              title={`Meeting room: ${activeMeeting.title}`}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="w-full h-full border-0 bg-black"
            />
          </div>
          <p className="px-5 py-2 text-[11px] text-slate-400 border-t border-slate-800">
            If your browser blocks camera or microphone inside the embedded view, use{' '}
            <a
              href={safeUrl(activeMeeting.link) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerge-cyan hover:underline"
            >
              Open in new tab
            </a>
            .
          </p>
        </div>
      )}

      {/* Meetings Toolbar & Sub-Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-emerge-navy">Meeting schedules</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Launch an instant built-in room or attach Zoom, Google Meet, Teams, or Discord links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleInstantMeeting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Video className="w-4 h-4" />
              <span>Start instant room</span>
            </button>
            <button
              type="button"
              onClick={() => (showForm && !editingId ? setShowForm(false) : openCreateForm())}
              className="blue-cta text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule meeting</span>
            </button>
          </div>
        </div>

        {/* Nested Sub-Tab Filter Bar */}
        <div className="px-5 sm:px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1 overflow-x-auto">
          {subTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-white text-emerge-navy border border-slate-200 shadow-xs'
                    : 'text-slate-600 hover:text-emerge-navy border border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    tab.id === 'live' && tab.count > 0
                      ? 'text-emerald-600 font-bold'
                      : 'text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Schedule / Edit Meeting Form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 bg-slate-50 border-b border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-emerge-navy">
                {editingId ? 'Edit meeting' : 'New meeting'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                aria-label="Close form"
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block text-xs font-semibold text-slate-700 md:col-span-2">
                Meeting title
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Weekly Shader & Combat Review"
                  className="mt-1 w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                />
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                Date
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-semibold text-slate-700">
                  Start time
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1 w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Duration
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                  >
                    {DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d} min
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Type
                <select
                  value={meetingType}
                  onChange={(e) => setMeetingType(e.target.value as MeetingType)}
                  className="mt-1 w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                >
                  {MEETING_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1">Room type</span>
                <div className="flex gap-1 p-1 bg-slate-200/70 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setRoomMode('jitsi')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      roomMode === 'jitsi' ? 'bg-white text-emerge-navy shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Built-in room
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoomMode('external')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      roomMode === 'external' ? 'bg-white text-emerge-navy shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    External link
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {roomMode === 'jitsi'
                    ? 'Room link (auto-generated when saved if left blank)'
                    : 'External meeting link (Zoom, Google Meet, Teams, Discord)'}
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={linkInput}
                      onChange={(e) => setLinkInput(e.target.value)}
                      placeholder={
                        roomMode === 'jitsi'
                          ? 'Auto-generated meet.jit.si room'
                          : 'meet.google.com/abc-defg-hij'
                      }
                      className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                    />
                    {roomMode === 'jitsi' && (
                      <button
                        type="button"
                        onClick={handleGenerateLink}
                        className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-emerge-navy whitespace-nowrap"
                      >
                        Generate now
                      </button>
                    )}
                  </div>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700 md:col-span-2">
                Agenda / Notes
                <input
                  type="text"
                  required
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="Review candidate interviews & next vertical slice build"
                  className="mt-1 w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerge-navy hover:bg-emerge-slate text-white text-xs font-bold transition-colors"
              >
                {editingId ? 'Save changes' : 'Save meeting'}
              </button>
            </div>
          </form>
        )}

        {/* Meetings List */}
        <div className="divide-y divide-slate-100">
          {visibleMeetings.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display font-bold text-base text-emerge-navy">
                {filter === 'live'
                  ? 'No meetings are live right now.'
                  : filter === 'upcoming'
                    ? 'No upcoming meetings scheduled.'
                    : filter === 'ended'
                      ? 'No past meetings yet.'
                      : 'No meetings scheduled yet.'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Schedule a team sync or launch an instant built-in room to get started.
              </p>
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 px-4 py-2 rounded-xl blue-cta text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Schedule first meeting</span>
              </button>
            </div>
          ) : (
            visibleMeetings.map((m) => {
              const status: MeetingStatus = m.status || 'yet';
              const validLink = safeUrl(m.link);
              const builtIn = isJitsiUrl(validLink);
              const platform = getMeetingPlatformLabel(validLink);
              const rel = getMeetingRelativeLabel(m);
              const isOpenInRoom = activeMeetingId === m.id;

              const statusText =
                status === 'started'
                  ? 'Live'
                  : status === 'ended'
                    ? 'Ended'
                    : 'Scheduled';
              const statusClass =
                status === 'started'
                  ? 'text-emerald-700 font-bold'
                  : status === 'ended'
                    ? 'text-slate-400 font-medium'
                    : 'text-emerge-blue font-semibold';

              return (
                <div key={m.id} className="p-5 sm:px-6 hover:bg-slate-50/60 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className={statusClass}>{statusText}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono tabular-nums text-emerge-navy font-semibold">
                          {formatReadableDate(m.date)} · {formatTime12h(m.time)}
                        </span>
                        {m.duration && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="text-slate-500 tabular-nums">{m.duration}m</span>
                          </>
                        )}
                        {m.meetingType && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="text-slate-500">{m.meetingType}</span>
                          </>
                        )}
                        {rel && status === 'yet' && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="text-emerge-orange font-medium">{rel}</span>
                          </>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-base text-emerge-navy mt-1.5">
                        {m.title}
                      </h4>
                      {m.agenda && (
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{m.agenda}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-2">
                        {m.host && <span>Host: {m.host}</span>}
                        {m.host && validLink && <span aria-hidden="true">·</span>}
                        {validLink && <span>{platform}</span>}
                        {m.notes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => openNotes(m)}
                              className="text-emerge-blue hover:underline font-medium"
                            >
                              Has notes
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {status === 'yet' && (
                        <button
                          type="button"
                          onClick={() => setMeetingStatus(m.id, 'started')}
                          className="blue-cta text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5" fill="currentColor" />
                          <span>Start meeting</span>
                        </button>
                      )}

                      {status === 'started' && validLink && (
                        builtIn ? (
                          <button
                            type="button"
                            onClick={() => onJoinRoom(isOpenInRoom ? null : m)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>{isOpenInRoom ? 'Hide room' : 'Join live'}</span>
                          </button>
                        ) : (
                          <a
                            href={validLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Join {platform}</span>
                          </a>
                        )
                      )}

                      {status === 'started' && (
                        <button
                          type="button"
                          onClick={() => setMeetingStatus(m.id, 'ended')}
                          className="orange-cta text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <Square className="w-3 h-3" fill="currentColor" />
                          <span>End</span>
                        </button>
                      )}

                      {status === 'ended' && (
                        <button
                          type="button"
                          onClick={() => setMeetingStatus(m.id, 'yet')}
                          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen</span>
                        </button>
                      )}

                      {validLink && status !== 'ended' && (
                        <button
                          type="button"
                          onClick={() => handleCopyLink(m)}
                          title="Copy invite link"
                          aria-label="Copy invite link"
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                        >
                          {copiedId === m.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      {status !== 'ended' && (
                        <button
                          type="button"
                          onClick={() => downloadMeetingIcs(m)}
                          title="Add to calendar (.ics)"
                          aria-label="Download calendar invite"
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openNotes(m)}
                        className="px-2.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Notes
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(m)}
                        title="Edit meeting"
                        aria-label="Edit meeting"
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === m.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDelete(m.id)}
                            className="px-2.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold whitespace-nowrap"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-2 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(m.id)}
                          title="Delete meeting"
                          aria-label="Delete meeting"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Per-meeting notes drawer */}
                  {notesOpenId === m.id && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Meeting notes & action items
                        <textarea
                          rows={4}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Capture key decisions, blockers, and follow-ups..."
                          className="mt-1.5 w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerge-blue focus:bg-white"
                        />
                      </label>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setNotesOpenId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveNotes(m.id)}
                          className="px-4 py-1.5 rounded-lg blue-cta text-white text-xs font-bold"
                        >
                          Save notes
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
