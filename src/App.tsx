import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BootScreen } from './components/BootScreen';
import { DevlogComposerModal, type ComposerPayload } from './components/DevlogComposerModal';
import { DevlogReaderModal } from './components/DevlogReaderModal';
import { DevlogsView } from './components/DevlogsView';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { RoadmapAccessView } from './components/RoadmapAccessView';
import { TeamHubView } from './components/team/TeamHubView';
import { TheatreModal } from './components/TheatreModal';
import { ToastContainer } from './components/ToastContainer';
import { LOGO_MARK } from './lib/logo';
import { isSfxEnabled, playSfx, setSfxEnabled } from './lib/sfx';
import { fetchCloudState, formatFriendlyError, getStoredToken, rpc, setStoredToken } from './lib/supabase';
import type { ParsedMediaItem } from './lib/utils';
import type {
  AuthMode,
  AuthStep,
  DeveloperApplication,
  DevlogCategory,
  DevlogPost,
  DevToolsState,
  MainTab,
  Meeting,
  SocialLinks,
  SprintTask,
  TeamHubTab,
  TeamPresenceMember,
  ToastMessage,
  ToastType,
  User,
} from './types';

const QUOTES: [string, string][] = [
  ['Imagination is more important than knowledge.', 'Albert Einstein'],
  ['The important thing is not to stop questioning.', 'Albert Einstein'],
  ['Nothing in life is to be feared, it is only to be understood.', 'Marie Curie'],
  ['If I have seen further, it is by standing on the shoulders of giants.', 'Isaac Newton'],
  ['The best way to predict the future is to invent it.', 'Alan Kay'],
  ['Genius is one percent inspiration and ninety-nine percent perspiration.', 'Thomas Edison'],
  ['Built in the open. Shipped with care.', 'Emerge Labs'],
  ['Every update starts with an idea.', 'Emerge Labs'],
  ['Small steps, shipped often.', 'Emerge Labs'],
  ['Transparent progress from Emerge Labs.', 'Emerge Labs'],
];

const EMPTY_DEVTOOLS: DevToolsState = { schedules: [], links: [], todos: [] };

export default function App() {
  // Navigation state
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [teamSubTab, setTeamSubTab] = useState<TeamHubTab>('overview');
  const [activeCategory, setActiveCategory] = useState<'All' | DevlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Auth flow state
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [authStep, setAuthStep] = useState<AuthStep>('credentials');
  const [pendingType, setPendingType] = useState<'member' | 'developer'>('member');
  const [initialAccountType, setInitialAccountType] = useState<'member' | 'developer'>('member');

  // Cloud state
  const [loading, setLoading] = useState(true);
  const [bootReady, setBootReady] = useState(false);
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [hasPassword, setHasPassword] = useState(false);
  const [applications, setApplications] = useState<DeveloperApplication[]>([]);
  const [devlogs, setDevlogs] = useState<DevlogPost[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [tasks, setTasks] = useState<SprintTask[]>([]);
  const [scratchpad, setScratchpad] = useState('');
  const [customLogo, setCustomLogo] = useState('');
  const [devtools, setDevtools] = useState<DevToolsState>(EMPTY_DEVTOOLS);
  const [votes, setVotes] = useState<Record<string, Record<string, number>>>({});
  const [myVotes, setMyVotes] = useState<Record<string, string>>({});
  const [team, setTeam] = useState<TeamPresenceMember[]>([]);

  // UI state
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [readerPostId, setReaderPostId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<DevlogPost | null>(null);
  const [theatreState, setTheatreState] = useState<{ items: ParsedMediaItem[]; index: number } | null>(null);
  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null);

  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const lastFailRef = useRef<{ msg: string; at: number }>({ msg: '', at: 0 });
  const notesDebounceRef = useRef<number | null>(null);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const isStaff = Boolean(
    currentUser && (currentUser.role === 'founder' || currentUser.role === 'developer')
  );

  const hasPendingApplication = useMemo(
    () => Boolean(currentUser && applications.some((a) => a.userId === currentUser.id)),
    [applications, currentUser]
  );

  const pendingAppsCount = useMemo(
    () => applications.filter((a) => a.status === 'pending').length,
    [applications]
  );

  const liveMeetingsCount = useMemo(
    () => meetings.filter((m) => m.status === 'started').length,
    [meetings]
  );

  const readerPost = useMemo(
    () => devlogs.find((d) => d.id === readerPostId) || null,
    [devlogs, readerPostId]
  );

  // Toast helper
  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      playSfx(type === 'error' ? 'error' : type === 'info' ? 'notify' : 'success', sfxOn);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [sfxOn]
  );

  const reportError = useCallback(
    (err: unknown) => {
      const msg = formatFriendlyError(err);
      if (msg === lastFailRef.current.msg && Date.now() - lastFailRef.current.at < 8000) return;
      lastFailRef.current = { msg, at: Date.now() };
      showToast(msg, 'error');
    },
    [showToast]
  );

  // Set browser favicon to brand mark
  useEffect(() => {
    const existing = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    if (existing) {
      existing.href = LOGO_MARK;
    } else {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.href = LOGO_MARK;
      document.head.appendChild(link);
    }
  }, []);

  // Global button click sound
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, select') && !target.closest('[aria-label*="sound"]')) {
        playSfx('click', sfxOn);
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [sfxOn]);

  const toggleSfx = () => {
    setSfxOn((prev) => {
      const next = !prev;
      setSfxEnabled(next);
      playSfx('click', next);
      return next;
    });
  };

  // Load state from Supabase
  const loadCloud = useCallback(
    async (overrideToken?: string | null, silent = false) => {
      await saveQueueRef.current;
      const activeToken = overrideToken !== undefined ? overrideToken : token;
      try {
        const state = await fetchCloudState(activeToken);
        const s = state.store || {};
        setUsers(state.users || []);
        setApplications(state.applications || []);
        setCurrentUserId(state.me || null);
        setHasPassword(Boolean(state.hasPassword));
        setVotes(state.votes || {});
        setMyVotes(state.myVotes || {});
        setTeam(state.team || []);
        setDevlogs(s.devlogs || []);
        setMeetings(s.meetings || []);
        setTasks(s.tasks || []);
        setScratchpad(s.notes || '');
        setCustomLogo(s.logo || '');
        setDevtools({
          schedules: s.devtools?.schedules || [],
          links: s.devtools?.links || [],
          todos: s.devtools?.todos || [],
        });
      } catch (err) {
        if (!silent) reportError(err);
      } finally {
        setLoading(false);
        setBootReady(true);
      }
    },
    [token, reportError]
  );

  // Initial load
  useEffect(() => {
    void loadCloud(token, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh on tab focus & heartbeat every 60s
  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) void loadCloud(undefined, true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    const interval = window.setInterval(() => {
      if (document.hidden) return;
      if (token) {
        void rpc('heartbeat', { p_token: token }).catch(() => {});
      }
      void loadCloud(undefined, true);
    }, 60000);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
  }, [token, loadCloud]);

  // Helper to persist a single key to Supabase store
  const persistKey = useCallback(
    (key: string, value: unknown) => {
      if (!token) return;
      const snapshot = JSON.parse(JSON.stringify(value));
      saveQueueRef.current = saveQueueRef.current
        .then(() => rpc('save_item', { p_token: token, p_key: key, p_value: snapshot }))
        .then(() => undefined)
        .catch((err) => {
          reportError(err);
        });
    },
    [token, reportError]
  );

  // Navigation helpers
  const switchTab = useCallback(
    (tab: MainTab) => {
      if (tab === 'team' && !currentUser) {
        showToast('Verify your email to open Team Hub.', 'orange');
        setAuthMode('login');
        setAuthStep('credentials');
        setActiveTab('roadmap');
        return;
      }
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentUser, showToast]
  );

  const openAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthStep('credentials');
    setInitialAccountType('member');
    setActiveTab('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVetting = () => {
    if (currentUser && currentUser.verified) {
      if (currentUser.role !== 'member') {
        showToast('You already have developer access.', 'info');
        return;
      }
      if (hasPendingApplication) {
        showToast('Your developer request is pending.', 'info');
        return;
      }
      setActiveTab('roadmap');
      setAuthStep('resume');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAuthMode('signup');
    setAuthStep('credentials');
    setInitialAccountType('developer');
    setActiveTab('roadmap');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auth RPC handlers
  const finishAuth = (quiet = false) => {
    setPendingType('member');
    setAuthStep('credentials');
    setActiveTab('team');
    if (!quiet) showToast('You are in.', 'success');
  };

  const handleLogin = async (email: string, password: string): Promise<string | null> => {
    try {
      const out = await rpc<{ token?: string; error?: string }>('login', {
        p_email: email,
        p_password: password,
      });
      if (out?.error) return out.error;
      if (out?.token) {
        setToken(out.token);
        setStoredToken(out.token);
        await loadCloud(out.token);
        finishAuth();
      }
      return null;
    } catch (err) {
      reportError(err);
      return null;
    }
  };

  const handleSendCode = async (
    email: string,
    type: 'member' | 'developer',
    name: string
  ): Promise<boolean> => {
    if (!email) {
      showToast('Type your email first.', 'info');
      return false;
    }
    try {
      await rpc('request_code', { p_email: email, p_type: type, p_name: name });
      setPendingType(type);
      setAuthStep('otp');
      showToast(`Verification code sent to ${email}.`, 'info');
      return true;
    } catch (err) {
      reportError(err);
      return false;
    }
  };

  const handleVerifyCode = async (email: string, code: string): Promise<string | null> => {
    try {
      const out = await rpc<{ token?: string; error?: string }>('verify_code', {
        p_email: email,
        p_code: code,
      });
      if (out?.error) return out.error;
      if (out?.token) {
        setToken(out.token);
        setStoredToken(out.token);
        await loadCloud(out.token);
        setAuthStep('password');
      }
      return null;
    } catch (err) {
      reportError(err);
      return null;
    }
  };

  const handleAfterPassword = () => {
    const waiting = Boolean(currentUser && applications.some((a) => a.userId === currentUser.id));
    if (pendingType === 'developer' && currentUser?.role === 'member' && !waiting) {
      setAuthStep('resume');
    } else {
      finishAuth();
    }
  };

  const handleSetPassword = async (password: string): Promise<string | null> => {
    try {
      await rpc('set_password', { p_token: token, p_password: password });
      await loadCloud();
      handleAfterPassword();
      return null;
    } catch (err) {
      return formatFriendlyError(err);
    }
  };

  const handleSubmitResume = async (resume: string): Promise<string | null> => {
    try {
      await rpc('apply_developer', { p_token: token, p_resume: resume });
      await loadCloud();
      showToast('Application sent. A founder will review it.', 'success');
      finishAuth(true);
      return null;
    } catch (err) {
      return formatFriendlyError(err);
    }
  };

  const handleLogout = async () => {
    await saveQueueRef.current;
    await rpc('sign_out', { p_token: token }).catch(() => {});
    setToken(null);
    setStoredToken(null);
    setActiveMeetingId(null);
    await loadCloud(null, true);
    if (activeTab === 'team') setActiveTab('devlogs');
    showToast('Signed out.', 'info');
  };

  // Profile & security handlers
  const handleSaveProfile = async (payload: {
    name: string;
    avatar: string | null;
    gender: string;
    socials: SocialLinks;
  }) => {
    const base = { p_token: token, p_name: payload.name, p_avatar: payload.avatar };
    let partial = false;
    try {
      try {
        await rpc('update_profile', {
          ...base,
          p_gender: payload.gender,
          p_socials: payload.socials,
        });
      } catch (err) {
        const msg = formatFriendlyError(err);
        if (!/function|schema cache/i.test(msg)) throw err;
        await rpc('update_profile', base);
        partial = true;
      }
      await loadCloud();
      showToast(
        partial
          ? 'Name and picture saved. Gender and links need the SQL update.'
          : 'Profile saved.',
        partial ? 'info' : 'success'
      );
    } catch (err) {
      reportError(err);
    }
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string
  ): Promise<string | null> => {
    if (!currentUser) return 'Please sign in first.';
    try {
      if (hasPassword) {
        const out = await rpc<{ token?: string; error?: string }>('login', {
          p_email: currentUser.email,
          p_password: currentPassword,
        });
        if (out?.error) return 'The current password is wrong.';
        if (out?.token) {
          void rpc('sign_out', { p_token: out.token }).catch(() => {});
        }
      }
      await rpc('set_password', { p_token: token, p_password: newPassword });
      await loadCloud();
      showToast('Password changed.', 'success');
      return null;
    } catch (err) {
      return formatFriendlyError(err);
    }
  };

  // Devlog interactions
  const handleToggleLike = async (postId: string) => {
    if (!currentUser) {
      showToast('Verify your email to upvote devlogs.', 'info');
      openAuth('login');
      return;
    }
    try {
      await saveQueueRef.current;
      await rpc('react', { p_token: token, p_post: postId, p_comment: null });
      await loadCloud();
    } catch (err) {
      reportError(err);
    }
  };

  const handleSubmitComment = async (postId: string, text: string) => {
    try {
      await saveQueueRef.current;
      await rpc('react', { p_token: token, p_post: postId, p_comment: text });
      await loadCloud();
    } catch (err) {
      reportError(err);
    }
  };

  const handleCastVote = async (subject: string, choice: string) => {
    if (!currentUser) {
      showToast('Verify your email to vote.', 'info');
      openAuth('login');
      return;
    }
    try {
      await rpc('vote', { p_token: token, p_subject: subject, p_choice: choice });
      await loadCloud();
    } catch (err) {
      reportError(err);
    }
  };

  const handleApproveApplication = async (appId: string) => {
    try {
      await rpc('approve', { p_token: token, p_id: appId });
      await loadCloud();
      showToast('Developer approved.', 'success');
    } catch (err) {
      reportError(err);
    }
  };

  const handlePublishDevlog = (payload: ComposerPayload) => {
    if (!isStaff || !currentUser) return;
    const dateLabel = new Date(`${payload.isoDate}T12:00:00`).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    let next: DevlogPost[];
    if (payload.editId) {
      next = devlogs.map((d) =>
        d.id === payload.editId
          ? {
              ...d,
              title: payload.title,
              category: payload.category,
              theme: payload.theme,
              summary: payload.summary,
              content: payload.content,
              date: dateLabel,
              isoDate: payload.isoDate,
              media: payload.media,
              poll: payload.poll,
            }
          : d
      );
      showToast('Devlog updated.', 'success');
    } else {
      const created: DevlogPost = {
        id: 'dl-' + Date.now(),
        title: payload.title,
        category: payload.category,
        theme: payload.theme,
        author: currentUser.name,
        authorRole: currentUser.role === 'founder' ? 'Founder' : 'Emerge Labs Developer',
        date: dateLabel,
        isoDate: payload.isoDate,
        summary: payload.summary,
        content: payload.content,
        media: payload.media,
        poll: payload.poll,
        likes: 1,
        likedBy: [currentUser.id],
        comments: [],
      };
      next = [created, ...devlogs];
      showToast('Published live to the Public Devlogs feed.', 'orange');
    }

    setDevlogs(next);
    persistKey('devlogs', next);
    setComposerOpen(false);
    setEditingPost(null);
    setActiveTab('devlogs');
  };

  const handleDeleteDevlog = (postId: string) => {
    if (!isStaff) return;
    const next = devlogs.filter((d) => d.id !== postId);
    setDevlogs(next);
    persistKey('devlogs', next);
    showToast('Devlog deleted.', 'info');
  };

  // Shared workspace savers
  const handleSaveMeetings = (next: Meeting[], toastMsg?: string) => {
    setMeetings(next);
    persistKey('meetings', next);
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const handleSaveTasks = (next: SprintTask[], toastMsg?: string) => {
    setTasks(next);
    persistKey('tasks', next);
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const handleSaveDevTools = (next: DevToolsState, toastMsg?: string) => {
    setDevtools(next);
    persistKey('devtools', next);
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const handleSaveScratchpad = (value: string) => {
    setScratchpad(value);
    if (notesDebounceRef.current) window.clearTimeout(notesDebounceRef.current);
    notesDebounceRef.current = window.setTimeout(() => {
      persistKey('notes', value);
    }, 350);
  };

  const handleSetCustomLogo = (logo: string) => {
    setCustomLogo(logo);
    persistKey('logo', logo);
  };

  return (
    <div className="min-h-screen flex flex-col bg-emerge-light text-emerge-navy">
      <BootScreen ready={bootReady} />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      <Navbar
        activeTab={activeTab}
        onSwitchTab={switchTab}
        currentUser={currentUser}
        customLogo={customLogo}
        onResetLogo={() => handleSetCustomLogo('')}
        pendingAppsCount={pendingAppsCount}
        liveMeetingsCount={liveMeetingsCount}
        sfxOn={sfxOn}
        onToggleSfx={toggleSfx}
        onOpenAuth={openAuth}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            onApplyDeveloper={openVetting}
            onReadDevlogs={() => switchTab('devlogs')}
          />
        )}

        {activeTab === 'devlogs' && (
          <DevlogsView
            devlogs={devlogs}
            loading={loading}
            users={users}
            team={team}
            currentUser={currentUser}
            quote={quote}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            hasPendingApplication={hasPendingApplication}
            onOpenAuth={openAuth}
            onOpenVetting={openVetting}
            onOpenComposer={(post) => {
              setEditingPost(post || null);
              setComposerOpen(true);
            }}
            onOpenReader={(id) => setReaderPostId(id)}
            onToggleLike={handleToggleLike}
            onDeleteDevlog={handleDeleteDevlog}
            onSwitchTab={switchTab}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapAccessView
            authMode={authMode}
            authStep={authStep}
            initialAccountType={initialAccountType}
            hasPassword={hasPassword}
            currentUser={currentUser}
            hasPendingApplication={hasPendingApplication}
            onChangeAuthMode={setAuthMode}
            onChangeAuthStep={setAuthStep}
            onLogin={handleLogin}
            onSendCode={handleSendCode}
            onVerifyCode={handleVerifyCode}
            onSetPassword={handleSetPassword}
            onAfterPassword={handleAfterPassword}
            onSubmitResume={handleSubmitResume}
            onFinishAuth={() => finishAuth()}
          />
        )}

        {activeTab === 'team' && currentUser && (
          <TeamHubView
            activeSubTab={teamSubTab}
            onChangeSubTab={setTeamSubTab}
            currentUser={currentUser}
            users={users}
            hasPassword={hasPassword}
            applications={applications}
            meetings={meetings}
            activeMeetingId={activeMeetingId}
            onJoinRoom={(m) => setActiveMeetingId(m ? m.id : null)}
            tasks={tasks}
            devtools={devtools}
            scratchpad={scratchpad}
            customLogo={customLogo}
            votes={votes}
            myVotes={myVotes}
            onOpenComposer={() => {
              setEditingPost(null);
              setComposerOpen(true);
            }}
            onOpenVetting={openVetting}
            onSaveMeetings={handleSaveMeetings}
            onSaveTasks={handleSaveTasks}
            onSaveDevTools={handleSaveDevTools}
            onSaveScratchpad={handleSaveScratchpad}
            onSetCustomLogo={handleSetCustomLogo}
            onCastVote={handleCastVote}
            onApproveApplication={handleApproveApplication}
            onSaveProfile={handleSaveProfile}
            onChangePassword={handleChangePassword}
            onToast={showToast}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm text-emerge-navy">Emerge Labs</span>
            <span aria-hidden="true">·</span>
            <span>@EmergeLabs</span>
          </div>
          <p>
            Automated notifications via{' '}
            <span className="font-mono text-emerge-blue">emerge.labs.dev@gmail.com</span>
          </p>
        </div>
      </footer>

      {composerOpen && (
        <DevlogComposerModal
          editingPost={editingPost}
          onClose={() => {
            setComposerOpen(false);
            setEditingPost(null);
          }}
          onSubmit={handlePublishDevlog}
        />
      )}

      {readerPost && (
        <DevlogReaderModal
          post={readerPost}
          currentUser={currentUser}
          team={team}
          votes={votes}
          myVotes={myVotes}
          onClose={() => {
            setTheatreState(null);
            setReaderPostId(null);
          }}
          onCastVote={handleCastVote}
          onSubmitComment={handleSubmitComment}
          onOpenTheatre={(items, index) => setTheatreState({ items, index })}
          onRequireAuth={() => openAuth('signup')}
        />
      )}

      {theatreState && (
        <TheatreModal
          items={theatreState.items}
          index={theatreState.index}
          onChangeIndex={(next) =>
            setTheatreState((prev) => (prev ? { ...prev, index: next } : null))
          }
          onClose={() => setTheatreState(null)}
        />
      )}
    </div>
  );
}
