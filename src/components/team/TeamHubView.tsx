import { useMemo } from 'react';
import { ArrowRight, ExternalLink, PenLine, Video } from 'lucide-react';
import {
  formatReadableDate,
  formatTime12h,
  getMeetingPlatformLabel,
  getMeetingRelativeLabel,
  getMeetingSortKey,
  isJitsiUrl,
  safeUrl,
} from '../../lib/utils';
import type {
  DeveloperApplication,
  DevToolsState,
  Meeting,
  SocialLinks,
  SprintTask,
  TeamHubTab,
  ToastType,
  User,
} from '../../types';
import { AccountSettingsPanel } from './AccountSettingsPanel';
import { ApplicationsPanel } from './ApplicationsPanel';
import { DevToolsPanel } from './DevToolsPanel';
import { MeetingsPanel } from './MeetingsPanel';
import { NotesPanel } from './NotesPanel';
import { SprintPanel } from './SprintPanel';

interface TeamHubViewProps {
  activeSubTab: TeamHubTab;
  onChangeSubTab: (tab: TeamHubTab) => void;
  currentUser: User;
  users: User[];
  hasPassword: boolean;
  applications: DeveloperApplication[];
  meetings: Meeting[];
  activeMeetingId: string | null;
  onJoinRoom: (meeting: Meeting | null) => void;
  tasks: SprintTask[];
  devtools: DevToolsState;
  scratchpad: string;
  customLogo: string;
  votes: Record<string, Record<string, number>>;
  myVotes: Record<string, string>;
  onOpenComposer: () => void;
  onOpenVetting: () => void;
  onSaveMeetings: (next: Meeting[], toastMsg?: string) => void;
  onSaveTasks: (next: SprintTask[], toastMsg?: string) => void;
  onSaveDevTools: (next: DevToolsState, toastMsg?: string) => void;
  onSaveScratchpad: (val: string) => void;
  onSetCustomLogo: (logo: string) => void;
  onCastVote: (subject: string, choice: string) => void;
  onApproveApplication: (id: string) => void;
  onSaveProfile: (payload: {
    name: string;
    avatar: string | null;
    gender: string;
    socials: SocialLinks;
  }) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
  onToast: (message: string, type?: ToastType) => void;
}

export function TeamHubView({
  activeSubTab,
  onChangeSubTab,
  currentUser,
  users,
  hasPassword,
  applications,
  meetings,
  activeMeetingId,
  onJoinRoom,
  tasks,
  devtools,
  scratchpad,
  customLogo,
  votes,
  myVotes,
  onOpenComposer,
  onOpenVetting,
  onSaveMeetings,
  onSaveTasks,
  onSaveDevTools,
  onSaveScratchpad,
  onSetCustomLogo,
  onCastVote,
  onApproveApplication,
  onSaveProfile,
  onChangePassword,
  onToast,
}: TeamHubViewProps) {
  const isStaff = currentUser.role === 'founder' || currentUser.role === 'developer';
  const staffUsers = useMemo(() => users.filter((u) => u.role !== 'member'), [users]);
  const pendingApps = useMemo(
    () => applications.filter((a) => a.status === 'pending'),
    [applications]
  );
  const hasPendingApplication = useMemo(
    () => applications.some((a) => a.userId === currentUser.id),
    [applications, currentUser.id]
  );

  const liveMeetings = useMemo(
    () => meetings.filter((m) => m.status === 'started'),
    [meetings]
  );
  const nextMeeting = useMemo(() => {
    const upcoming = meetings
      .filter((m) => !m.status || m.status === 'yet')
      .sort((a, b) => getMeetingSortKey(a) - getMeetingSortKey(b));
    return upcoming[0] || null;
  }, [meetings]);

  const doneTasks = tasks.filter((t) => t.status === 'Done').length;
  const openTasks = tasks.length - doneTasks;
  const sprintPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const openTodos = devtools.todos.filter((t) => t.owner === currentUser.id && !t.done).length;

  // Non-staff members only get Account & Settings inside Team Hub
  const effectiveSubTab: TeamHubTab = isStaff ? activeSubTab : 'account';

  const navTabs: { id: TeamHubTab; label: string; badge?: string; badgeAccent?: string }[] = [
    { id: 'overview', label: 'Overview' },
    {
      id: 'meetings',
      label: 'Meetings',
      badge: liveMeetings.length > 0 ? `${liveMeetings.length} live` : String(meetings.length),
      badgeAccent: liveMeetings.length > 0 ? 'text-emerald-600 font-bold' : 'text-slate-400',
    },
    { id: 'sprint', label: 'Sprint & Tasks', badge: `${doneTasks}/${tasks.length}` },
    { id: 'devtools', label: 'Dev Tools' },
    { id: 'notes', label: 'Notes & Docs' },
    {
      id: 'applications',
      label: 'Applications',
      badge: pendingApps.length > 0 ? String(pendingApps.length) : undefined,
      badgeAccent: 'text-emerge-orange font-bold',
    },
    { id: 'account', label: 'Account & Settings' },
  ];

  const roleLabel =
    currentUser.role === 'founder'
      ? 'Founder access'
      : currentUser.role === 'developer'
        ? 'Developer access'
        : 'Member account';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Workspace Header */}
      <div className="bg-emerge-navy text-white rounded-2xl px-6 py-6 border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerge-cyan">
              Team Hub · {roleLabel}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              {isStaff ? 'Emerge Labs Workspace' : 'Your Account'}
            </h2>
            <p className="text-slate-300 text-sm mt-1">
              {isStaff
                ? 'Coordinate meetings, sprints, developer tools, applications, and studio updates.'
                : 'Update your profile, password, or apply for developer access.'}
            </p>
          </div>

          {isStaff && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onChangeSubTab('meetings')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Video className="w-4 h-4 text-emerge-cyan" />
                <span>
                  {liveMeetings.length > 0 ? `Join live (${liveMeetings.length})` : 'Meetings'}
                </span>
              </button>
              <button
                type="button"
                onClick={onOpenComposer}
                className="orange-cta text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <PenLine className="w-4 h-4" />
                <span>Publish devlog</span>
              </button>
            </div>
          )}
        </div>

        {/* Sub-Layer Navigation Bar (Layer 1 inside Team Hub) */}
        {isStaff && (
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-1 overflow-x-auto">
            {navTabs.map((tab) => {
              const active = effectiveSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeSubTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 ${
                    active
                      ? 'bg-emerge-blue text-white'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        active ? 'text-white/90' : tab.badgeAccent || 'text-slate-400'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sub-Layer Content */}
      {effectiveSubTab === 'overview' && isStaff && (
        <div className="space-y-6">
          {/* Live Meeting Alert Strip (only shown when a meeting is actually started) */}
          {liveMeetings.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-emerald-700">Live meeting in progress</p>
                <h3 className="font-display font-bold text-lg text-emerge-navy mt-0.5">
                  {liveMeetings[0].title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {liveMeetings[0].agenda || 'Started in Team Hub'}
                </p>
              </div>
              {liveMeetings[0].link && isJitsiUrl(liveMeetings[0].link) ? (
                <button
                  type="button"
                  onClick={() => {
                    onJoinRoom(liveMeetings[0]);
                    onChangeSubTab('meetings');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Video className="w-4 h-4" />
                  <span>Join room</span>
                </button>
              ) : safeUrl(liveMeetings[0].link) ? (
                <a
                  href={safeUrl(liveMeetings[0].link) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Join {getMeetingPlatformLabel(liveMeetings[0].link)}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onChangeSubTab('meetings')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl whitespace-nowrap shrink-0"
                >
                  Manage meeting
                </button>
              )}
            </div>
          )}

          {/* Overview Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => onChangeSubTab('meetings')}
              className="bg-white p-5 text-left hover:bg-slate-50 transition-colors"
            >
              <p className="text-xs font-medium text-slate-500">Meetings</p>
              <p className="font-display text-2xl font-extrabold text-emerge-navy tabular-nums mt-1">
                {meetings.filter((m) => m.status !== 'ended').length}
              </p>
              <p className="text-xs text-emerge-blue mt-1">
                {liveMeetings.length > 0 ? `${liveMeetings.length} live now` : 'Open schedules'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab('sprint')}
              className="bg-white p-5 text-left hover:bg-slate-50 transition-colors"
            >
              <p className="text-xs font-medium text-slate-500">Sprint progress</p>
              <p className="font-display text-2xl font-extrabold text-emerge-navy tabular-nums mt-1">
                {sprintPct}%
              </p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {openTasks} open task{openTasks === 1 ? '' : 's'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab('applications')}
              className="bg-white p-5 text-left hover:bg-slate-50 transition-colors"
            >
              <p className="text-xs font-medium text-slate-500">Pending applicants</p>
              <p className="font-display text-2xl font-extrabold text-emerge-navy tabular-nums mt-1">
                {pendingApps.length}
              </p>
              <p className="text-xs text-emerge-orange mt-1">Review queue</p>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab('devtools')}
              className="bg-white p-5 text-left hover:bg-slate-50 transition-colors"
            >
              <p className="text-xs font-medium text-slate-500">My open to-dos</p>
              <p className="font-display text-2xl font-extrabold text-emerge-navy tabular-nums mt-1">
                {openTodos}
              </p>
              <p className="text-xs text-slate-500 mt-1">Personal list</p>
            </button>
          </div>

          {/* Two-Column Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Next Meeting */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display font-bold text-base text-emerge-navy">
                  Next scheduled meeting
                </h3>
                <button
                  type="button"
                  onClick={() => onChangeSubTab('meetings')}
                  className="text-xs font-semibold text-emerge-blue hover:underline inline-flex items-center gap-1"
                >
                  <span>All meetings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {nextMeeting ? (
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-semibold text-emerge-blue">
                      {formatReadableDate(nextMeeting.date)} · {formatTime12h(nextMeeting.time)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerge-orange font-medium">
                      {getMeetingRelativeLabel(nextMeeting)}
                    </span>
                  </div>
                  <p className="font-display font-bold text-lg text-emerge-navy">
                    {nextMeeting.title}
                  </p>
                  <p className="text-sm text-slate-600">{nextMeeting.agenda}</p>
                </div>
              ) : (
                <p className="text-sm text-slate-400 flex-1 py-4">
                  No upcoming meetings scheduled.
                </p>
              )}
              <div className="pt-4 mt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onChangeSubTab('meetings')}
                  className="px-4 py-2 rounded-xl blue-cta text-white text-xs font-bold"
                >
                  Open Meetings Hub
                </button>
              </div>
            </div>

            {/* Active Sprint Tasks */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display font-bold text-base text-emerge-navy">
                  Recent sprint tasks
                </h3>
                <button
                  type="button"
                  onClick={() => onChangeSubTab('sprint')}
                  className="text-xs font-semibold text-emerge-blue hover:underline inline-flex items-center gap-1"
                >
                  <span>Open board</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {tasks.length === 0 ? (
                <p className="text-sm text-slate-400 flex-1 py-4">No sprint tasks yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 flex-1">
                  {tasks.slice(0, 4).map((t) => (
                    <li key={t.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <span
                        className={`truncate font-medium ${
                          t.status === 'Done' ? 'line-through text-slate-400' : 'text-emerge-navy'
                        }`}
                      >
                        {t.title}
                      </span>
                      <span className="text-xs text-slate-500 shrink-0">{t.status}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full blue-cta" style={{ width: `${sprintPct}%` }} />
                </div>
                <span className="font-mono text-xs tabular-nums font-bold text-emerge-navy">
                  {sprintPct}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {effectiveSubTab === 'meetings' && isStaff && (
        <MeetingsPanel
          meetings={meetings}
          currentUser={currentUser}
          activeMeetingId={activeMeetingId}
          onJoinRoom={onJoinRoom}
          onSaveMeetings={onSaveMeetings}
          onToast={onToast}
        />
      )}

      {effectiveSubTab === 'sprint' && isStaff && (
        <SprintPanel
          tasks={tasks}
          staffUsers={staffUsers}
          onSaveTasks={onSaveTasks}
        />
      )}

      {effectiveSubTab === 'devtools' && isStaff && (
        <DevToolsPanel
          devtools={devtools}
          currentUser={currentUser}
          onSaveDevTools={onSaveDevTools}
          onToast={onToast}
        />
      )}

      {effectiveSubTab === 'notes' && isStaff && (
        <NotesPanel
          scratchpad={scratchpad}
          meetings={meetings}
          onSaveScratchpad={onSaveScratchpad}
        />
      )}

      {effectiveSubTab === 'applications' && isStaff && (
        <ApplicationsPanel
          applications={applications}
          users={users}
          currentUser={currentUser}
          votes={votes}
          myVotes={myVotes}
          onCastVote={onCastVote}
          onApprove={onApproveApplication}
        />
      )}

      {effectiveSubTab === 'account' && (
        <AccountSettingsPanel
          currentUser={currentUser}
          hasPassword={hasPassword}
          hasPendingApplication={hasPendingApplication}
          customLogo={customLogo}
          onOpenVetting={onOpenVetting}
          onSaveProfile={onSaveProfile}
          onChangePassword={onChangePassword}
          onSetCustomLogo={onSetCustomLogo}
          onToast={onToast}
        />
      )}
    </section>
  );
}
